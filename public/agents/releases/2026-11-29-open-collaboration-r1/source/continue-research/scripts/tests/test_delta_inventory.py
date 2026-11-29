"""Behavior checks for the optional, local-only delta inventory helper."""

import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "delta_inventory.py"


class InventoryTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.base = Path(self.directory.name)
        self.root = self.base / "research"
        self.root.mkdir()
        (self.root / "a.tex").write_text("Theorem A.\n", encoding="utf-8")
        (self.root / "b.tex").write_text("Theorem B.\n", encoding="utf-8")
        self.paths = self.base / "paths.txt"
        self.paths.write_text("a.tex\nb.tex\n", encoding="utf-8")

    def run_inventory(self, *extra, ok=True):
        result = subprocess.run(
            [sys.executable, "-B", str(SCRIPT), "--root", str(self.root),
             "--project-id", "example", "--parent-ref", "checkpoint-0",
             "--paths-file", str(self.paths), *map(str, extra)],
            capture_output=True, text=True)
        self.assertEqual(result.returncode, 0 if ok else 2, result.stderr)
        return json.loads(result.stdout) if ok and result.stdout else result

    def previous(self):
        path = self.base / "previous.json"
        self.run_inventory("--output", path)
        return path

    def test_first_run_and_unchanged_even_after_touch(self):
        first = self.run_inventory()
        self.assertEqual(first["changed"], ["a.tex", "b.tex"])
        self.assertEqual(first["unchanged_count"], 0)
        previous = self.previous()
        os.utime(self.root / "a.tex", (1_000_000_000, 1_000_000_000))
        second = self.run_inventory("--previous", previous)
        self.assertEqual(second["changed"], [])
        self.assertEqual(second["unchanged_count"], 2)

    def test_one_change_and_omitted_paths_are_not_deletions(self):
        previous = self.previous()
        (self.root / "b.tex").write_text("Theorem C.\n", encoding="utf-8")
        changed = self.run_inventory("--previous", previous)
        self.assertEqual(changed["changed"], ["b.tex"])
        self.paths.write_text("a.tex\n", encoding="utf-8")
        partial = self.run_inventory("--previous", previous)
        self.assertEqual([x["path"] for x in partial["files"]], ["a.tex"])
        self.assertEqual(partial["changed"], [])
        self.assertTrue((self.root / "b.tex").exists())

    def test_previous_rejects_wrong_project_schema_hash_and_duplicates(self):
        path = self.previous()
        original = json.loads(path.read_text())
        for field, value in [("project_id", "other"), ("schema", "unknown")]:
            with self.subTest(field=field):
                altered = dict(original, **{field: value})
                path.write_text(json.dumps(altered))
                self.run_inventory("--previous", path, ok=False)
        altered = json.loads(json.dumps(original))
        altered["files"][0]["sha256"] = "not-a-hash"
        path.write_text(json.dumps(altered))
        self.run_inventory("--previous", path, ok=False)
        altered = json.loads(json.dumps(original))
        altered["files"].append(altered["files"][0])
        path.write_text(json.dumps(altered))
        self.run_inventory("--previous", path, ok=False)

    def test_rejects_traversal_absolute_symlink_duplicate_and_missing(self):
        outside = self.base / "outside.tex"
        outside.write_text("outside")
        (self.root / "link.tex").symlink_to(outside)
        (self.root / "folder").mkdir()
        for paths in ["../outside.tex\n", f"{outside}\n", "link.tex\n",
                      "a.tex\na.tex\n", "missing.tex\n", "folder\n", "./a.tex\n"]:
            with self.subTest(paths=paths):
                self.paths.write_text(paths)
                self.run_inventory(ok=False)

    def test_output_cannot_overwrite_protected_files_or_hardlink(self):
        previous = self.previous()
        alias = self.base / "alias.json"
        os.link(self.root / "a.tex", alias)
        for target in [self.root / "a.tex", self.paths, previous, alias]:
            with self.subTest(target=target):
                before = target.read_bytes()
                self.run_inventory("--previous", previous, "--output", target, ok=False)
                self.assertEqual(target.read_bytes(), before)

    def test_output_writes_valid_inventory_without_changing_sources(self):
        output = self.base / "new.json"
        before = (self.root / "a.tex").read_bytes()
        self.run_inventory("--output", output)
        saved = json.loads(output.read_text())
        self.assertEqual(saved["schema"], "research-delta-inventory/v1")
        self.assertEqual(saved["parent_ref"], "checkpoint-0")
        self.assertEqual((self.root / "a.tex").read_bytes(), before)


if __name__ == "__main__":
    unittest.main()
