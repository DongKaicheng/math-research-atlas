#!/usr/bin/env python3
"""Prepare local, source-bound mathematical contributions; never send or certify.

Python 3.10+, standard library only. The schema checker intentionally implements
only the JSON Schema vocabulary used by this package's two fixed schemas.
"""

import argparse
import copy
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import sys
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent.parent
MAX_JSON = 2 * 1024 * 1024
MAX_FILE = 20 * 1024 * 1024
SCHEMA = "openmath-contribution/v1"
CONTRACT = ("project_id", "task_id", "task_kind", "baseline", "claim", "downstream_use")


def fail(message):
    raise ValueError(message)


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            fail(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def load_json(path):
    with Path(path).open("rb") as stream:
        raw = stream.read(MAX_JSON + 1)
    if len(raw) > MAX_JSON:
        fail("JSON envelope exceeds 2 MiB")
    return json.loads(raw.decode("utf-8"), object_pairs_hook=unique_keys,
                      parse_constant=lambda value: fail(f"non-finite JSON number: {value}"))


def canonical(value):
    return json.dumps(value, sort_keys=True, ensure_ascii=False,
                      separators=(",", ":"), allow_nan=False).encode("utf-8")


def digest(value):
    return hashlib.sha256(canonical(value)).hexdigest()


def text(value, label):
    if not isinstance(value, str) or not value.strip():
        fail(f"{label}: expected nonempty text")
    if "__REQUIRED__" in value:
        fail(f"{label}: unresolved template placeholder")


def check_schema(value, schema, whole=None, label="packet"):
    whole = whole or schema
    if "$ref" in schema:
        key = schema["$ref"].removeprefix("#/$defs/")
        return check_schema(value, whole["$defs"][key], whole, label)
    types = {"object": dict, "array": list, "string": str, "boolean": bool,
             "integer": int, "null": type(None)}
    expected = schema.get("type")
    if expected:
        names = expected if isinstance(expected, list) else [expected]
        if not any(type(value) is types[n] for n in names):
            fail(f"{label}: expected {expected}")
    if "const" in schema and value != schema["const"]:
        fail(f"{label}: must be {schema['const']!r}")
    if "enum" in schema and value not in schema["enum"]:
        fail(f"{label}: unsupported value {value!r}")
    if isinstance(value, str):
        if len(value) < schema.get("minLength", 0):
            fail(f"{label}: string too short")
        if "maxLength" in schema and len(value) > schema["maxLength"]:
            fail(f"{label}: string too long")
        # JSON Schema patterns search; the fixed schemas anchor entire IDs/hashes.
        if "pattern" in schema and re.search(schema["pattern"], value) is None:
            fail(f"{label}: invalid format")
        # Draft application rules are stricter than structural schema validation.
        if schema.get("minLength", 0):
            text(value, label)
        if "__REQUIRED__" in value:
            fail(f"{label}: unresolved template placeholder")
    if isinstance(value, list):
        if len(value) < schema.get("minItems", 0):
            fail(f"{label}: too few items")
        if schema.get("uniqueItems") and len({canonical(v) for v in value}) != len(value):
            fail(f"{label}: repeated item")
        for i, item in enumerate(value):
            check_schema(item, schema.get("items", {}), whole, f"{label}[{i}]")
    if isinstance(value, dict):
        for key in schema.get("required", []):
            if key not in value:
                fail(f"{label}: missing {key}")
        props = schema.get("properties", {})
        if schema.get("additionalProperties") is False and set(value) - set(props):
            fail(f"{label}: unsupported fields {sorted(set(value) - set(props))}")
        for key, item in value.items():
            if key in props:
                check_schema(item, props[key], whole, f"{label}.{key}")


def safe_url(value):
    text(value, "source_url")
    parsed = urlsplit(value)
    if (parsed.scheme != "https" or not parsed.netloc or parsed.username or
            parsed.password or any(c.isspace() for c in value)):
        fail("source_url must be an HTTPS locator without credentials or whitespace")
    if re.search(r"[?&](access_token|api_key|token|secret|password)=", value, re.I):
        fail("source_url must not carry a secret")


def relative_file(root, value):
    text(value, "path")
    path = PurePosixPath(value)
    if (path.is_absolute() or str(path) != value or value == "." or
            ".." in path.parts or "\\" in value or re.match(r"^[A-Za-z]:", value)):
        fail(f"unsafe or noncanonical relative path: {value!r}")
    target = root
    for part in path.parts:
        target = target / part
        if target.is_symlink():
            fail(f"symlink is not a packet source: {value}")
    resolved = target.resolve(strict=True)
    if not resolved.is_relative_to(root):
        fail(f"path escapes packet root: {value}")
    if not stat.S_ISREG(resolved.stat().st_mode):
        fail(f"not a regular file: {value}")
    return resolved


def file_hash(path):
    h, size = hashlib.sha256(), 0
    with path.open("rb") as stream:
        before = os.fstat(stream.fileno())
        if before.st_size > MAX_FILE:
            fail(f"selected file exceeds 20 MiB: {path.name}")
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            size += len(chunk)
            if size > MAX_FILE:
                fail("selected file grew past 20 MiB")
            h.update(chunk)
        after = os.fstat(stream.fileno())
    now = path.stat()
    fields = ("st_dev", "st_ino", "st_size", "st_mtime_ns", "st_ctime_ns")
    if size != before.st_size or any(getattr(before, key) != getattr(other, key)
                                    for other in (after, now) for key in fields):
        fail(f"file changed during hashing: {path.name}")
    return h.hexdigest(), (before.st_dev, before.st_ino)


def selected_files(packet, root, sealing=False):
    root = Path(root).resolve(strict=True)
    if not root.is_dir():
        fail("packet root is not a directory")
    names, identities = set(), set()
    for record in packet["baseline"]["sources"] + packet["contribution"]["artifacts"]:
        name = record["path"]
        if name in names:
            fail(f"duplicate selected path: {name}")
        names.add(name)
        actual, identity = file_hash(relative_file(root, name))
        if identity in identities:
            fail(f"selected files alias one another: {name}")
        identities.add(identity)
        if sealing:
            record["sha256"] = actual
        elif record["sha256"] != actual:
            fail(f"source or artifact hash mismatch: {name}")


def task_hash(packet):
    return digest({key: packet[key] for key in CONTRACT})


def package_hash(packet):
    return digest({key: value for key, value in packet.items() if key != "package_sha256"})


def metadata(packet):
    check_schema(packet, load_json(HERE / "assets/contribution.schema.json"))
    for record in packet["baseline"]["sources"] + packet["baseline"]["dependencies"]:
        safe_url(record["source_url"])
    credit = packet["provenance"]["credit"]
    if credit["mode"] == "unattributed":
        if credit["display_name"] is not None:
            fail("unattributed credit must not include a display name")
    else:
        text(credit["display_name"], "credit.display_name")
        text(credit["consent_evidence"], "credit.consent_evidence")
    if packet["status"]["formal"] != "not_run":
        if not any(a["role"] == "formal-evidence" for a in packet["contribution"]["artifacts"]):
            fail("a self-reported formal outcome requires a formal-evidence artifact")


def validate(packet, root):
    metadata(packet)
    if packet["task_sha256"] != task_hash(packet):
        fail("task contract changed since sealing")
    if packet["package_sha256"] != package_hash(packet):
        fail("contribution changed since sealing")
    selected_files(packet, root)


def new_output(path, value):
    path = Path(path)
    if not path.parent.is_dir():
        fail("output parent does not exist")
    data = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    with path.open("x", encoding="utf-8") as stream:
        stream.write(data)


def init(project, task):
    data = load_json(HERE / "assets/contribution-template.json")
    data["project_id"], data["task_id"] = project, task
    return data


def render(packet):
    lines = [f"# Contribution draft: {packet['task_id']}", "",
             "Unreviewed contribution. This document has not been sent or accepted.", "",
             f"Project: {packet['project_id']}  ", f"Work type: {packet['task_kind']}  ",
             f"Edition: {packet['baseline']['edition']}  ",
             f"Source revision: {packet['baseline']['source_revision']}", "",
             "## Exact task", "", packet["claim"]["statement"], "",
             "Scope: " + packet["claim"]["scope"], "", "### Hypotheses", ""]
    lines += [f"- {x}" for x in packet["claim"]["hypotheses"]] or ["No additional hypotheses declared."]
    lines += ["", "### Acceptance criteria", ""]
    lines += [f"- {x}" for x in packet["claim"]["acceptance_criteria"]]
    lines += ["", "## Work and downstream use", "", packet["contribution"]["summary"], "",
              packet["downstream_use"]["explanation"], "", "## Source evidence", ""]
    lines += [f"- {s['source_url']} — {s['locator']}; local file `{s['path']}`; SHA-256 `{s['sha256']}`."
              for s in packet["baseline"]["sources"]]
    lines += ["", "Dependency scope: " + packet["baseline"]["dependency_scope"], ""]
    for d in packet["baseline"]["dependencies"]:
        lines.append(f"- {d['project_id']} / {d['object_id']} / {d['edition']} ({d['relation']}): {d['source_url']}; SHA-256 `{d['sha256']}`.")
    lines += ["", "## Contribution artifacts", ""]
    lines += [f"- `{a['path']}` ({a['role']}): SHA-256 `{a['sha256']}`."
              for a in packet["contribution"]["artifacts"]]
    lines += ["", "## Limits and next action", ""]
    lines += [f"- {x}" for x in packet["contribution"]["limitations"]] or ["No limitations declared; this is the contributor's statement, not verification."]
    lines += ["", packet["contribution"]["next_action"], "", "## Status and permission", ""]
    lines += [f"- {key}: {value}" for key, value in packet["status"].items()]
    credit = packet["provenance"]["credit"]
    lines += [f"- Public credit: {credit['mode']}." + (f" Display name: {credit['display_name']}" if credit["display_name"] else ""),
              f"- Reuse: {packet['provenance']['reuse_permission']['license']}.",
              f"- Permission evidence: {packet['provenance']['reuse_permission']['evidence']}",
              f"- Model (self-reported): {packet['provenance']['model'] or 'unknown'}.",
              "", f"Task SHA-256: `{packet['task_sha256']}`  ",
              f"Package SHA-256: `{packet['package_sha256']}`", "",
              "Byte and schema checks do not certify mathematical correctness, novelty or authorship.", ""]
    return "\n".join(lines)


def review_template(packet):
    return {"schema": "openmath-review/v1", "project_id": packet["project_id"],
            "task_sha256": packet["task_sha256"], "package_sha256": packet["package_sha256"],
            "reviewer": {"identity": "__REQUIRED__", "kind": "ai", "relationship": "unknown",
                         "independence_evidence": "__REQUIRED__"},
            "review_scope": "__REQUIRED__", "evidence_read": ["__REQUIRED__"],
            "findings": [{"severity": "question", "location": "__REQUIRED__",
                          "reason": "__REQUIRED__", "evidence": "__REQUIRED__"}],
            "recommendation": "inconclusive", "limitations": ["__REQUIRED__"],
            "canonical_effect": "none"}


def validate_review(review, packet):
    check_schema(review, load_json(HERE / "assets/review.schema.json"))
    for key in ("project_id", "task_sha256", "package_sha256"):
        if review[key] != packet[key]:
            fail(f"review is bound to a different {key}")
    author = packet["provenance"]["contributor"].strip().casefold()
    reviewer = review["reviewer"]
    if reviewer["relationship"] == "independent" and reviewer["identity"].strip().casefold() == author:
        fail("packet author cannot be recorded as an independent reviewer")
    selected = {a["path"] for a in packet["baseline"]["sources"] + packet["contribution"]["artifacts"]}
    if not set(review["evidence_read"]).issubset(selected):
        fail("review evidence_read must name selected packet source or artifact paths")
    if review["recommendation"] == "recommend_accept" and any(f["severity"] in {"error", "gap"} for f in review["findings"]):
        fail("recommend_accept conflicts with an unresolved error or gap finding")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    p = commands.add_parser("init", help="create an incomplete local draft")
    p.add_argument("--project", required=True)
    p.add_argument("--task", required=True)
    p.add_argument("--out", type=Path, required=True)
    for name in ("seal", "validate", "render", "review-template"):
        p = commands.add_parser(name)
        p.add_argument("packet", type=Path)
        p.add_argument("--root", type=Path, required=True)
        if name != "validate":
            p.add_argument("--out", type=Path, required=True)
    p = commands.add_parser("validate-review")
    p.add_argument("review", type=Path)
    p.add_argument("--packet", type=Path, required=True)
    p.add_argument("--root", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        if args.command == "init":
            for value in (args.project, args.task):
                if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}", value):
                    fail("project and task IDs must be portable identifiers")
            new_output(args.out, init(args.project, args.task))
            print("Created an incomplete draft; fill metadata and selected files before sealing.")
            return 0
        packet = load_json(args.packet)
        if args.command == "seal":
            packet = copy.deepcopy(packet)
            selected_files(packet, args.root, sealing=True)
            packet["task_sha256"] = task_hash(packet)
            packet["package_sha256"] = package_hash(packet)
            validate(packet, args.root)
            new_output(args.out, packet)
            print("Sealed local source and artifact bytes. Mathematical status: unreviewed.")
        else:
            validate(packet, args.root)
            if args.command == "render":
                new_output(args.out, render(packet))
                print("Prepared a submission draft; nothing was sent.")
            elif args.command == "review-template":
                new_output(args.out, review_template(packet))
                print("Prepared an incomplete advisory review bound to this packet.")
            elif args.command == "validate-review":
                validate_review(load_json(args.review), packet)
                print("Review binding and metadata valid. No canonical status changed.")
            else:
                print("Packet structure and selected bytes valid. No mathematical certification.")
        return 0
    except (OSError, ValueError, TypeError, KeyError, RecursionError) as exc:
        print(f"Contribution check failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
