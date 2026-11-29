"""Meaningful transport-invariant checks; these never test mathematical truth."""

import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

try:
    from jsonschema import Draft202012Validator
except ImportError:
    Draft202012Validator = None

spec = importlib.util.spec_from_file_location("contribution", Path(__file__).resolve().parents[1] / "contribution.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


def patterned_fields(schema, location="schema"):
    """Collect the actual public identifier/hash constraints, including nested ones."""
    if "pattern" in schema:
        yield location, schema
    for name, value in schema.get("properties", {}).items():
        yield from patterned_fields(value, location + "." + name)
    if "items" in schema:
        yield from patterned_fields(schema["items"], location + "[]")


def format_cases(schema):
    if schema.get("maxLength") == 64:
        return [("0" * 64, True), ("abcdef0123456789" * 4, True),
                ("a" * 63, False), ("a" * 65, False), ("A" * 64, False),
                ("prefix-" + "a" * 64, False), ("a" * 64 + "-suffix", False),
                (" " + "a" * 64, False), ("a" * 64 + "\n", False),
                ("a" * 64 + "\r\n", False), ("a" * 63 + "\n", False),
                ("a" * 64 + "\u2028", False)]
    return [("A", True), ("project-id", True), ("TASK.2:trial_1", True),
            ("A" * 128, True), ("", False), ("_bad", False),
            ("/task", False), ("task/", False), ("task name", False),
            (" task", False), ("task ", False), ("A" * 129, False),
            ("task\n", False), ("task\r\n", False), ("task\u2028", False)]


class SchemaFormatChecks(unittest.TestCase):
    def public_schemas(self):
        for filename in ("contribution.schema.json", "review.schema.json"):
            yield filename, m.load_json(m.HERE / "assets" / filename)

    def local_accepts(self, value, schema):
        try:
            m.check_schema(value, schema)
        except ValueError:
            return False
        return True

    def test_published_identifiers_and_hashes_use_whole_strings(self):
        for filename, schema in self.public_schemas():
            for location, field in patterned_fields(schema):
                if "[0-9a-f]" in field["pattern"]:
                    self.assertEqual((field.get("minLength"), field.get("maxLength")), (64, 64))
                for value, accepted in format_cases(field):
                    with self.subTest(schema=filename, field=location, value=value):
                        self.assertEqual(self.local_accepts(value, field), accepted)

    def test_schema_pattern_search_and_length_semantics(self):
        # Schema pattern means substring search; complete matches belong in the schema.
        self.assertTrue(self.local_accepts("prefix-abc-suffix", {"type": "string", "pattern": "abc"}))
        self.assertFalse(self.local_accepts("no match", {"type": "string", "pattern": "abc"}))
        length = {"type": "string", "minLength": 2, "maxLength": 3}
        for value, accepted in (("a", False), ("ab", True), ("abc", True), ("abcd", False)):
            with self.subTest(value=value):
                self.assertEqual(self.local_accepts(value, length), accepted)

    @unittest.skipIf(Draft202012Validator is None, "optional jsonschema test dependency is unavailable")
    def test_published_format_constraints_match_standard_json_schema(self):
        for filename, schema in self.public_schemas():
            Draft202012Validator.check_schema(schema)
            for location, field in patterned_fields(schema):
                validator = Draft202012Validator(field)
                for value, accepted in format_cases(field):
                    with self.subTest(schema=filename, field=location, value=value):
                        self.assertEqual(validator.is_valid(value), accepted)
                        self.assertEqual(self.local_accepts(value, field), validator.is_valid(value))


class ContributionChecks(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "sources").mkdir()
        (self.root / "work").mkdir()
        (self.root / "sources/target.md").write_text("Supplied source for a synthetic transport example.\n")
        (self.root / "work/findings.md").write_text("A scoped audit, with no claim of theorem acceptance.\n")
        self.packet = m.init("example", "EXAMPLE-1")
        self.packet["baseline"].update(edition="fixture-v1", source_revision="fixture-immutable-v1",
                                     dependency_scope="This synthetic transport example has no mathematical dependencies.")
        self.packet["baseline"]["sources"][0].update(source_url="https://example.org/source", locator="supplied fixture")
        self.packet["claim"].update(statement="Inspect the supplied fixture.", scope="Transport example only.",
                                   acceptance_criteria=["Preserve source and evidence bytes."])
        self.packet["downstream_use"]["explanation"] = "Exercise a reproducible research handoff."
        self.packet["contribution"].update(summary="Prepared a source audit.", limitations=["No mathematical result."],
                                          next_action="Have a reviewer inspect the selected evidence.")
        self.packet["provenance"]["contributor"] = "example-author"
        self.packet = self.seal(self.packet)

    def tearDown(self):
        self.temp.cleanup()

    def seal(self, packet):
        packet = copy.deepcopy(packet)
        m.selected_files(packet, self.root, sealing=True)
        packet["task_sha256"] = m.task_hash(packet)
        packet["package_sha256"] = m.package_hash(packet)
        m.validate(packet, self.root)
        return packet

    def review(self):
        r = m.review_template(self.packet)
        r.update(review_scope="Review the supplied audit only.", evidence_read=["sources/target.md", "work/findings.md"],
                 findings=[], limitations=["Synthetic fixture."], recommendation="recommend_accept")
        r["reviewer"].update(identity="example-reviewer", relationship="independent",
                              independence_evidence="Separate reviewer identity in this synthetic fixture.")
        return r

    def test_round_trip_draft_and_review(self):
        m.validate(self.packet, self.root)
        rendered = m.render(self.packet)
        self.assertIn("has not been sent or accepted", rendered)
        self.assertIn(self.packet["task_sha256"], rendered)
        m.validate_review(self.review(), self.packet)

    def test_modified_source_and_argument_detected(self):
        for relative in ("sources/target.md", "work/findings.md"):
            p = self.root / relative
            old = p.read_bytes()
            p.write_bytes(old + b"changed")
            with self.assertRaisesRegex(ValueError, "hash mismatch"):
                m.validate(self.packet, self.root)
            p.write_bytes(old)

    def test_statement_and_dependency_mutations_invalidate_contract(self):
        p = copy.deepcopy(self.packet)
        p["claim"]["statement"] = "A different statement."
        with self.assertRaisesRegex(ValueError, "contract changed"):
            m.validate(p, self.root)
        p = copy.deepcopy(self.packet)
        p["baseline"]["dependencies"].append({"project_id":"another", "object_id":"D1", "edition":"v1",
            "source_url":"https://example.org/dep", "sha256":"a"*64, "relation":"proof-input"})
        with self.assertRaisesRegex(ValueError, "contract changed"):
            m.validate(p, self.root)

    def test_promoting_truth_or_publication_rejected_even_if_rehashed(self):
        for axis, value in (("mathematics", "proved"), ("review", "accepted"), ("publication", "published")):
            p = copy.deepcopy(self.packet)
            p["status"][axis] = value
            with self.assertRaises(ValueError):
                self.seal(p)

    def test_path_traversal_and_symlinks_rejected(self):
        for value in ("../outside", "/etc/passwd", "work/../sources/target.md", "C:/private"):
            with self.assertRaises(ValueError):
                m.relative_file(self.root, value)
        link = self.root / "work/link.md"
        link.symlink_to(self.root / "sources/target.md")
        with self.assertRaisesRegex(ValueError, "symlink"):
            m.relative_file(self.root, "work/link.md")

    def test_duplicate_json_and_nonfinite_rejected(self):
        path = self.root / "bad.json"
        for content in ('{"x":1,"x":2}', '{"x":NaN}'):
            path.write_text(content)
            with self.assertRaises(ValueError):
                m.load_json(path)

    def test_application_rules_reject_blank_text_and_template_markers(self):
        for value in ("   ", "\n\t", "An unresolved __REQUIRED__ field."):
            with self.subTest(value=value):
                p = copy.deepcopy(self.packet)
                p["claim"]["statement"] = value
                with self.assertRaises(ValueError):
                    self.seal(p)

    def test_review_binding_and_author_independence(self):
        r = self.review()
        r["package_sha256"] = "a"*64
        with self.assertRaisesRegex(ValueError, "different package"):
            m.validate_review(r, self.packet)
        r = self.review()
        r["reviewer"]["identity"] = "example-author"
        with self.assertRaisesRegex(ValueError, "independent reviewer"):
            m.validate_review(r, self.packet)

    def test_resealing_cannot_preserve_old_review(self):
        r = self.review()
        (self.root / "work/findings.md").write_text("Revised argument.\n")
        p = self.seal(self.packet)
        self.assertNotEqual(p["package_sha256"], self.packet["package_sha256"])
        with self.assertRaisesRegex(ValueError, "different package"):
            m.validate_review(r, p)

    def test_accept_recommendation_cannot_ignore_error_or_gap(self):
        for severity in ("error", "gap"):
            r = self.review()
            r["findings"] = [{"severity": severity, "location":"argument", "reason":"Unresolved.", "evidence":"Selected source."}]
            with self.assertRaisesRegex(ValueError, "unresolved"):
                m.validate_review(r, self.packet)

    def test_credit_formal_evidence_and_no_overwrite(self):
        p = copy.deepcopy(self.packet)
        p["provenance"]["credit"].update(mode="named", display_name="Someone")
        with self.assertRaisesRegex(ValueError, "consent"):
            self.seal(p)
        p = copy.deepcopy(self.packet)
        p["status"]["formal"] = "self_reported_pass"
        with self.assertRaisesRegex(ValueError, "formal-evidence"):
            self.seal(p)
        path = self.root / "output.md"
        m.new_output(path, "original")
        with self.assertRaises(FileExistsError):
            m.new_output(path, "replacement")
        self.assertEqual(path.read_text(), "original")


if __name__ == "__main__":
    unittest.main()
