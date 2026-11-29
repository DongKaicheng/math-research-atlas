#!/usr/bin/env python3
"""Inventory explicitly selected files; never publish, delete, or accept research.

The previous inventory is caller-supplied comparison data, not proof that its
files were durably saved. Omitted paths are outside this selection, not deleted.
"""

import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import sys
import tempfile

SCHEMA = "research-delta-inventory/v1"


def relative_path(value):
    if not isinstance(value, str) or not value or "\\" in value:
        raise ValueError("paths must be nonempty POSIX relative paths")
    path = PurePosixPath(value)
    if (path.is_absolute() or value != str(path) or value == "."
            or ".." in path.parts or re.match(r"^[A-Za-z]:", value)):
        raise ValueError(f"unsafe or noncanonical relative path: {value!r}")
    return value


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key: {key!r}")
        result[key] = value
    return result


def previous_files(path, project_id):
    if path is None:
        return {}
    with path.open(encoding="utf-8") as stream:
        data = json.load(stream, object_pairs_hook=unique_keys)
    if not isinstance(data, dict) or data.get("schema") != SCHEMA:
        raise ValueError("previous inventory has an unsupported schema")
    if data.get("project_id") != project_id:
        raise ValueError("previous inventory belongs to a different project")
    if not isinstance(data.get("parent_ref"), str) or not data["parent_ref"].strip():
        raise ValueError("previous inventory is missing its parent reference")
    if not isinstance(data.get("files"), list):
        raise ValueError("previous inventory files must be a list")
    result = {}
    for item in data["files"]:
        if not isinstance(item, dict):
            raise ValueError("previous inventory contains a malformed file entry")
        name = relative_path(item.get("path"))
        size, digest = item.get("size_bytes"), item.get("sha256")
        if type(size) is not int or size < 0:
            raise ValueError(f"invalid previous size: {name}")
        if not isinstance(digest, str) or not re.fullmatch(r"[0-9a-f]{64}", digest):
            raise ValueError(f"invalid previous SHA-256: {name}")
        if name in result:
            raise ValueError(f"duplicate previous path: {name}")
        result[name] = item
    return result


def selected_files(root, paths_file):
    result, names, targets = [], set(), set()
    for line in paths_file.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        name = relative_path(line)
        if name in names:
            raise ValueError(f"duplicate selected path: {name}")
        names.add(name)
        target = (root / name).resolve(strict=True)
        if not target.is_relative_to(root):
            raise ValueError(f"selected path escapes root: {name}")
        if not target.is_file():
            raise ValueError(f"selected path is not a regular file: {name}")
        if target in targets:
            raise ValueError(f"selected paths alias the same file: {name}")
        targets.add(target)
        result.append((name, target))
    if not result:
        raise ValueError("paths file contains no selected files")
    return result


def file_record(name, target):
    digest, size = hashlib.sha256(), 0
    with target.open("rb") as stream:
        before = os.fstat(stream.fileno())
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
            size += len(block)
        after = os.fstat(stream.fileno())
    current = target.stat()
    fields = ("st_dev", "st_ino", "st_size", "st_mtime_ns", "st_ctime_ns")
    if size != before.st_size or any(getattr(before, x) != getattr(other, x)
                                     for other in (after, current) for x in fields):
        raise ValueError(f"file changed while reading: {name}; retry after writes finish")
    return {"path": name, "size_bytes": size, "sha256": digest.hexdigest()}


def check_output(output, protected):
    if output.is_symlink():
        raise ValueError("output must not be a symbolic link")
    resolved = output.resolve()
    for source in protected:
        if resolved == source.resolve() or (output.exists() and os.path.samefile(output, source)):
            raise ValueError("output would overwrite source, previous inventory, or paths file")
    if output.exists() and not output.is_file():
        raise ValueError("output must be a regular file")
    if not output.parent.is_dir():
        raise ValueError("output parent directory does not exist")


def write_output(output, text):
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent,
                                         prefix=".delta-", delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(text)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, output)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--project-id", required=True)
    parser.add_argument("--parent-ref", required=True)
    parser.add_argument("--paths-file", type=Path, required=True)
    parser.add_argument("--previous", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args(argv)
    try:
        if not args.project_id.strip() or not args.parent_ref.strip():
            raise ValueError("project ID and parent reference must be nonempty")
        root = args.root.resolve(strict=True)
        if not root.is_dir():
            raise ValueError("root must be a directory")
        selected = selected_files(root, args.paths_file)
        previous = previous_files(args.previous, args.project_id)
        protected = [target for _, target in selected] + [args.paths_file, Path(__file__)]
        if args.previous is not None:
            protected.append(args.previous)
        if args.output is not None:
            check_output(args.output, protected)
        files = [file_record(name, target) for name, target in selected]
        changed = [item["path"] for item in files
                   if item["path"] not in previous
                   or any(item[key] != previous[item["path"]][key]
                          for key in ("sha256", "size_bytes"))]
        result = {"schema": SCHEMA, "project_id": args.project_id,
                  "parent_ref": args.parent_ref, "files": files,
                  "changed": changed, "unchanged_count": len(files) - len(changed)}
        text = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
        if args.output is None:
            sys.stdout.write(text)
        else:
            check_output(args.output, protected)
            write_output(args.output, text)
        return 0
    except (OSError, ValueError) as error:
        print(f"delta inventory error: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
