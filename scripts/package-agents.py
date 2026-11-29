#!/usr/bin/env python3
"""Freeze public mathematical skills from a registry; never deploy or edit skills."""
import argparse
import hashlib
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "public" / "agents"
REGISTRY = ROOT / "content" / "agent-registry.json"
LEGACY_SKILLS = {
    "math-project-maintainer": ["SKILL.md", "references/logic-diagrams.md", "scripts/logic_map.py", "scripts/logicmap_render.py"],
    "math-research-publisher": ["SKILL.md", "references/logic-diagrams.md"],
    "math-writing-editor": ["SKILL.md", "references/logic-diagrams.md"],
}
RELEASE = re.compile(r"^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]{3,60}$")
SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
PRIVACY = re.compile(
    rb"dongkaicheng|kaicheng-math-atlas|/home/agent|/workspace/(?:sites|scratch|library-files)|"
    rb"appgprj_|spectacularsheep\.chatgpt\.site|BEGIN PRIVATE KEY", re.IGNORECASE,
)
PUBLIC_BINDING = b"""# Site selection for public distribution

This distributable intentionally contains no owner's private Site IDs,
authentication details, or workspace paths. Follow the user's explicit site
URL and the actual repository's publication instructions. Inspect the host's
current tools, preserve audience, and check before updating. Do not assume
that an unrelated site is the user's target or that deployment is automatic.
"""

def require(condition, message):
    if not condition:
        raise ValueError(message)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def safe_path(value):
    require(isinstance(value, str) and bool(value), "Missing archive/source path")
    p = PurePosixPath(value)
    require(bool(p.parts) and not p.is_absolute() and "\\" not in value
            and p.as_posix() == value and all(x not in {"", ".", ".."} for x in p.parts),
            f"Unsafe archive/source path: {value}")
    return value

def check_privacy(data, locator):
    # The exact public repository address is intentional routing, not a private
    # owner binding. All other content retains the established privacy screen.
    screened = re.sub(
        rb"https://github\.com/DongKaicheng/math-research-atlas(?=$|[/#?\s\"'<>])",
        b"https://github.com/public-atlas/research", data,
    )
    require(not PRIVACY.search(screened), f"Potential private site binding in {locator}")

def load_registry(data):
    registry = json.loads(data)
    require(registry.get("schema") == "math-agent-registry/v1", "Invalid agent registry schema")
    agents = registry.get("agents")
    require(isinstance(agents, list) and bool(agents), "Empty agent registry")
    ids = set()
    for entry in agents:
        slug = entry.get("id", "")
        require(bool(SLUG.fullmatch(slug)) and slug not in ids, f"Invalid/duplicate agent: {slug}")
        ids.add(slug)
        require(all(isinstance(entry.get(k), str) and entry[k].strip()
                    for k in ["title", "role", "summary"]), f"Incomplete agent metadata: {slug}")
        required = entry.get("requiredPaths")
        require(isinstance(required, list) and "SKILL.md" in required, f"Missing required source paths: {slug}")
        for relative in required:
            safe_path(relative)
        inherited = entry.get("preserveFrom")
        if inherited:
            require(bool(RELEASE.fullmatch(inherited)), f"Invalid inherited release: {slug}")
            require("license" not in entry and not entry.get("publishSource"),
                    f"Preserved archive cannot be relicensed or regenerated: {slug}")
        else:
            require(entry.get("license") == "MIT" and entry.get("publishSource") is True,
                    f"New distributions require an explicit supported license and source: {slug}")
            require({"LICENSE", "NOTICE"} <= set(required), f"Missing license requirements: {slug}")
    return registry

def source_files(directory):
    require((directory / "SKILL.md").is_file(), f"Missing SKILL.md: {directory}")
    for p in sorted(directory.rglob("*")):
        require(not p.is_symlink(), f"Symlink in skill distribution: {p}")
        if not p.is_file():
            continue
        relative = p.relative_to(directory)
        if any(x.startswith(".") for x in relative.parts) or "__pycache__" in relative.parts or p.suffix in {".pyc", ".pyo"}:
            continue
        if relative.parts[0] not in {"agents", "assets", "references", "scripts"} and relative.as_posix() not in {"SKILL.md", "LICENSE", "NOTICE"}:
            continue
        data = PUBLIC_BINDING if relative.as_posix() == "references/site-binding.md" else p.read_bytes()
        check_privacy(data, relative)
        yield relative.as_posix(), data

def source_commit(source_root):
    try:
        return subprocess.check_output(["git", "-C", str(source_root), "rev-parse", "HEAD"], text=True, stderr=subprocess.DEVNULL).strip()
    except (OSError, subprocess.CalledProcessError):
        return None

def find_skill(source_root, slug):
    candidates = []
    for skill in sorted(source_root.glob("*/SKILL.md")):
        data = skill.read_bytes()
        if not data.startswith(b"---"):
            continue
        parts = data.split(b"---", 2)
        if len(parts) == 3 and re.search(rb"(?m)^name:\s*[\"']?" + re.escape(slug.encode()) + rb"[\"']?\s*$", parts[1]):
            candidates.append(skill.parent)
    require(len(candidates) == 1, f"Expected one installed source for {slug}; found {len(candidates)}")
    return candidates[0]

def make_zip(slug, files):
    readme = (
        f"# {slug}\n\nPublic, fixed-date distribution of the mathematical skill.\n"
        "Extract the single top-level folder into your agent's skills directory, "
        "then follow SKILL.md. LICENSE and NOTICE define this package's reuse terms.\n"
        "The skill runs in your chosen assistant; it does not include a hosted model, "
        "a background service, a proof certificate or OpenMath management credentials.\n"
    ).encode("utf-8")
    members = dict([("README.md", readme), *files])
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for relative, data in sorted(members.items()):
            info = zipfile.ZipInfo(f"{slug}/{relative}", date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    return buf.getvalue(), members

def verify_directory(directory, selected):
    manifest = json.loads((directory / "manifest.json").read_text("utf-8"))
    version = manifest.get("schema")
    require(version in {"math-agent-release/v1", "math-agent-release/v2"}, "Invalid agent manifest schema")
    require(manifest.get("release") == selected, "Agent manifest release mismatch")
    require(isinstance(manifest.get("agents"), dict), "Missing manifest agents")
    if version == "math-agent-release/v2":
        require(manifest.get("registry") == "registry.json", "Invalid registry path")
        raw_registry = (directory / "registry.json").read_bytes()
        require(digest(raw_registry) == manifest.get("registrySha256"), "Frozen registry hash mismatch")
        registry = {x["id"]: x for x in load_registry(raw_registry)["agents"]}
        require(set(manifest["agents"]) == set(registry), "Incomplete registered agent release")
    else:
        require(set(manifest["agents"]) == set(LEGACY_SKILLS), "Incomplete legacy release")
        registry = {slug: {"requiredPaths": paths} for slug, paths in LEGACY_SKILLS.items()}
    for slug, entry in manifest["agents"].items():
        require(bool(SLUG.fullmatch(slug)) and entry.get("file") == slug + ".zip", f"Invalid archive name: {slug}")
        data = (directory / entry["file"]).read_bytes()
        require(len(data) == entry.get("bytes") and digest(data) == entry.get("sha256"), f"Archive hash/size mismatch: {slug}")
        spec = registry[slug]
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            require(z.testzip() is None, f"Corrupt ZIP: {slug}")
            names = z.namelist()
            require(len(names) == entry.get("files") and len(names) == len(set(names)), f"Archive member count/duplicates: {slug}")
            required = set(spec["requiredPaths"]) | set(LEGACY_SKILLS.get(slug, []))
            require(all(f"{slug}/{p}" in names for p in required), f"Missing required source: {slug}")
            members = {}
            for name in names:
                safe_path(name)
                require(name.startswith(slug + "/") and not name.endswith("/"), f"Unsafe ZIP member: {name}")
                content = z.read(name)
                check_privacy(content, name)
                members[name[len(slug) + 1:]] = content
        if version == "math-agent-release/v1":
            continue
        inherited = spec.get("preserveFrom")
        if inherited:
            require(entry.get("originRelease") == inherited, f"Missing preserved archive provenance: {slug}")
            old_directory = DEST / "releases" / inherited
            old = json.loads((old_directory / "manifest.json").read_text("utf-8"))["agents"][slug]
            require(all(entry.get(k) == old.get(k) for k in ["file", "bytes", "sha256", "files"]), f"Preserved metadata changed: {slug}")
            require(data == (old_directory / old["file"]).read_bytes(), f"Preserved archive bytes changed: {slug}")
            require(not any(k in entry for k in ["license", "fileHashes", "source"]), f"Preserved archive gained new license/source metadata: {slug}")
        else:
            require(entry.get("license") == "MIT", f"Missing MIT license metadata: {slug}")
            require(b"MIT License" in members["LICENSE"] and bool(members["NOTICE"].strip()), f"Missing license or notice: {slug}")
            expected = {name: digest(content) for name, content in sorted(members.items())}
            require(entry.get("fileHashes") == expected, f"Archive member hash mismatch: {slug}")
            require(entry.get("source") == f"source/{slug}/", f"Invalid plaintext source root: {slug}")
            source = directory / "source" / slug
            actual_paths = set()
            for p in source.rglob("*"):
                require(not p.is_symlink(), f"Symlink in public sources: {p}")
                if p.is_file():
                    relative = p.relative_to(source).as_posix()
                    actual_paths.add(relative)
                    require(digest(p.read_bytes()) == expected.get(relative), f"Public source hash mismatch: {slug}/{relative}")
            require(actual_paths == set(expected), f"Incomplete or extra public sources: {slug}")
    return manifest

def verify(release=None):
    selected = release or json.loads((DEST / "current.json").read_text("utf-8"))["release"]
    require(bool(RELEASE.fullmatch(selected)), "Invalid release name")
    manifest = verify_directory(DEST / "releases" / selected, selected)
    for slug, entry in manifest["agents"].items():
        print(f"Verified {slug}: {entry['files']} files, {entry['sha256'][:16]}…")
    return manifest

def publish(source_root, release):
    require(bool(RELEASE.fullmatch(release)), "Release should be YYYY-MM-DD-short-slug")
    target = DEST / "releases" / release
    require(not target.exists(), f"Immutable release already exists: {target}")
    raw_registry = REGISTRY.read_bytes()
    registry = load_registry(raw_registry)
    manifest = {"schema": "math-agent-release/v2", "release": release,
                "sourceCommit": source_commit(source_root), "registry": "registry.json",
                "registrySha256": digest(raw_registry), "agents": {}}
    candidates = {"registry.json": raw_registry}
    checked_releases = {}
    for spec in registry["agents"]:
        slug, inherited = spec["id"], spec.get("preserveFrom")
        if inherited:
            if inherited not in checked_releases:
                checked_releases[inherited] = verify(inherited)
            old = checked_releases[inherited]["agents"][slug]
            candidates[old["file"]] = (DEST / "releases" / inherited / old["file"]).read_bytes()
            manifest["agents"][slug] = {**old, "originRelease": inherited}
            continue
        files = list(source_files(find_skill(source_root, slug)))
        require(set(spec["requiredPaths"]) <= {relative for relative, _ in files}, f"Required source missing: {slug}")
        data, members = make_zip(slug, files)
        candidates[slug + ".zip"] = data
        for relative, content in members.items():
            candidates[f"source/{slug}/{relative}"] = content
        manifest["agents"][slug] = {
            "file": slug + ".zip", "bytes": len(data), "sha256": digest(data), "files": len(members),
            "license": spec["license"], "source": f"source/{slug}/",
            "fileHashes": {relative: digest(content) for relative, content in sorted(members.items())},
        }
    candidates["manifest.json"] = (json.dumps(manifest, indent=2) + "\n").encode()
    target.parent.mkdir(parents=True, exist_ok=True)
    temporary = Path(tempfile.mkdtemp(prefix=".agent-candidate-", dir=target.parent))
    try:
        for relative, data in candidates.items():
            safe_path(relative)
            output = temporary / relative
            output.parent.mkdir(parents=True, exist_ok=True)
            output.write_bytes(data)
        verify_directory(temporary, release)
        require(not target.exists(), f"Immutable release appeared while packaging: {target}")
        temporary.rename(target)
        pointer = DEST / ".current-candidate.json"
        pointer.write_text(json.dumps({"release": release}, indent=2) + "\n", "utf-8")
        pointer.replace(DEST / "current.json")
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)
    verify(release)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-root", type=Path, help="Installed skills parent; resolve each exact frontmatter name")
    parser.add_argument("--release", help="Immutable release identifier")
    parser.add_argument("--verify", action="store_true", help="Check archives and plaintext sources without changing files")
    args = parser.parse_args()
    try:
        if args.verify:
            verify(args.release)
        else:
            if not args.source_root or not args.release:
                parser.error("--source-root and --release are required when packaging")
            publish(args.source_root, args.release)
    except (ValueError, KeyError, TypeError, OSError, zipfile.BadZipFile) as exc:
        print(f"Agent release failed: {exc}", file=sys.stderr)
        sys.exit(1)
