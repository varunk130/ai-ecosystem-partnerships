"""Tests for scripts/validate_skills.py. Standard library only."""

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import validate_skills as v

SECTIONS = "".join(f"\n{s}\n\ntext\n" for s in v.REQUIRED_SECTIONS)


def skill(description: str, body: str = SECTIONS) -> str:
    return f"---\nname: demo-skill\ndescription: {description}\n---\n\n# Demo\n{body}"


class ParseFrontmatterTests(unittest.TestCase):
    def test_unescapes_single_quoted_value(self):
        fm = v.parse_frontmatter(skill("'One company''s agent. Use when: x.'"))
        self.assertEqual(fm["description"], "One company's agent. Use when: x.")

    def test_keeps_inner_quotes_of_double_quoted_value(self):
        fm = v.parse_frontmatter(skill("\"Say 'hi'. Use when: x.\""))
        self.assertEqual(fm["description"], "Say 'hi'. Use when: x.")

    def test_accepts_crlf(self):
        fm = v.parse_frontmatter(skill("'Use when: x.'").replace("\n", "\r\n"))
        self.assertEqual(fm["name"], "demo-skill")

    def test_accepts_byte_order_mark(self):
        fm = v.parse_frontmatter("\ufeff" + skill("'Use when: x.'"))
        self.assertEqual(fm["name"], "demo-skill")

    def test_closing_delimiter_must_be_three_dashes(self):
        self.assertIsNone(v.parse_frontmatter("---\nname: x\n----\n# Body\n"))

    def test_closing_delimiter_may_have_trailing_spaces(self):
        fm = v.parse_frontmatter("---\nname: demo\n---  \n# Body\n")
        self.assertEqual(fm, {"name": "demo"})

    def test_missing_frontmatter(self):
        self.assertIsNone(v.parse_frontmatter("# No frontmatter\n"))


class CheckSkillTests(unittest.TestCase):
    def check(self, text: str) -> list[str]:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "skills" / "demo-skill" / "SKILL.md"
            path.parent.mkdir(parents=True)
            path.write_text(text, encoding="utf-8")
            old_root, v.ROOT = v.ROOT, Path(tmp)
            try:
                return v.check_skill(path, "skills/demo-skill/SKILL.md")
            finally:
                v.ROOT = old_root

    def test_valid_skill(self):
        self.assertEqual(self.check(skill("'Does a thing. Use when: x.'")), [])

    def test_valid_skill_with_byte_order_mark(self):
        self.assertEqual(self.check("\ufeff" + skill("'Does a thing. Use when: x.'")), [])

    def test_missing_name_is_one_clear_error(self):
        errors = self.check(skill("'Use when: x.'").replace("name: demo-skill\n", ""))
        self.assertEqual(errors, ["skills/demo-skill/SKILL.md: frontmatter has no name"])

    def test_missing_description(self):
        errors = self.check("---\nname: demo-skill\n---\n\n# Demo\n" + SECTIONS)
        self.assertEqual(errors, ["skills/demo-skill/SKILL.md: frontmatter has no description"])

    def test_block_scalar_description(self):
        errors = self.check(skill(">"))
        self.assertTrue(any("block scalars" in e for e in errors), errors)

    def test_description_too_long(self):
        errors = self.check(skill("'Use when: " + "x" * 1100 + "'"))
        self.assertTrue(any("max 1024" in e for e in errors), errors)

    def test_broken_relative_link(self):
        body = SECTIONS + "\n- [gone](../missing-skill/SKILL.md)\n"
        errors = self.check(skill("'Use when: x.'", body))
        self.assertTrue(any("broken link" in e for e in errors), errors)

    def test_external_and_anchor_links_are_ignored(self):
        body = SECTIONS + "\n[a](https://example.com/x) [b](#process)\n"
        self.assertEqual(self.check(skill("'Use when: x.'", body)), [])

    def test_section_inside_code_block_does_not_count(self):
        sections = [s for s in v.REQUIRED_SECTIONS if s != "## Related"]
        body = "".join(f"\n{s}\n\ntext\n" for s in sections)
        body = body.replace("## Guardrails", "```markdown\n## Related\n```\n\n## Guardrails")
        errors = self.check(skill("'Use when: x.'", body))
        self.assertIn("skills/demo-skill/SKILL.md: missing section '## Related'", errors)

    def test_links_inside_code_block_are_ignored(self):
        body = SECTIONS + "\n```markdown\n[template](../placeholder/SKILL.md)\n```\n"
        self.assertEqual(self.check(skill("'Use when: x.'", body)), [])

    def test_shorter_or_other_fence_inside_block_does_not_close_it(self):
        body = SECTIONS + "\n````markdown\n```\n~~~\n[template](../placeholder/SKILL.md)\n````\n"
        self.assertEqual(self.check(skill("'Use when: x.'", body)), [])
        body = SECTIONS + "\n````markdown\n```\n[template](../placeholder/SKILL.md)\n````\n"
        self.assertEqual(self.check(skill("'Use when: x.'", body)), [])

    def test_links_inside_inline_code_are_ignored(self):
        body = SECTIONS + "\nWrite links as `[name](../other-skill/SKILL.md)` or ``[a](#b)``.\n"
        self.assertEqual(self.check(skill("'Use when: x.'", body)), [])

    def test_broken_anchor(self):
        body = SECTIONS + "\n[a](#process) [b](#what-youll-need) [c](#no-such-heading)\n"
        errors = self.check(skill("'Use when: x.'", body))
        self.assertEqual(errors, ["skills/demo-skill/SKILL.md: broken anchor #no-such-heading"])

    def test_repeated_heading_anchor_gets_suffix(self):
        body = SECTIONS + "\n### Notes\n\n### Notes\n\n[a](#notes) [b](#notes-1) [c](#notes-2)\n"
        errors = self.check(skill("'Use when: x.'", body))
        self.assertEqual(errors, ["skills/demo-skill/SKILL.md: broken anchor #notes-2"])

    def test_heading_with_link_anchors_on_link_text(self):
        body = SECTIONS + "\n### See [the guide](https://example.com)\n\n[a](#see-the-guide)\n"
        self.assertEqual(self.check(skill("'Use when: x.'", body)), [])

    def test_sections_out_of_order(self):
        body = "".join(f"\n{s}\n\ntext\n" for s in reversed(v.REQUIRED_SECTIONS))
        errors = self.check(skill("'Use when: x.'", body))
        self.assertTrue(any("out of order" in e for e in errors), errors)

    def test_doc_links_are_checked(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "examples" / "demo.md"
            path.parent.mkdir()
            path.write_text("# Demo\n\n[skill](../skills/gone/SKILL.md) [top](#demo)\n", encoding="utf-8")
            old_root, v.ROOT = v.ROOT, Path(tmp)
            try:
                errors = v.check_links(path, path.read_text(encoding="utf-8"))
            finally:
                v.ROOT = old_root
        self.assertEqual(errors, ["examples/demo.md: broken link to ../skills/gone/SKILL.md"])

    def test_percent_encoded_link_resolves(self):
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "Team Notes.md").write_text("# Notes\n\n## Owners\n", encoding="utf-8")
            path = Path(tmp) / "index.md"
            path.write_text("[a](Team%20Notes.md) [b](Team%20Notes.md#owners)\n", encoding="utf-8")
            old_root, v.ROOT = v.ROOT, Path(tmp)
            try:
                errors = v.check_links(path, path.read_text(encoding="utf-8"))
            finally:
                v.ROOT = old_root
        self.assertEqual(errors, [])

    def test_anchor_in_another_file_is_checked(self):
        with tempfile.TemporaryDirectory() as tmp:
            docs = Path(tmp) / "docs"
            docs.mkdir()
            (docs / "guide.md").write_text("# Guide\n\n## Install\n", encoding="utf-8")
            path = docs / "index.md"
            path.write_text("[ok](guide.md#install) [bad](guide.md#uninstall)\n", encoding="utf-8")
            old_root, v.ROOT = v.ROOT, Path(tmp)
            try:
                errors = v.check_links(path, path.read_text(encoding="utf-8"))
            finally:
                v.ROOT = old_root
        self.assertEqual(errors, ["docs/index.md: broken anchor guide.md#uninstall"])

    def test_repository_docs_have_no_broken_links(self):
        for pattern in v.DOC_GLOBS:
            for path in sorted(v.ROOT.glob(pattern)):
                self.assertEqual(v.check_links(path, path.read_text(encoding="utf-8")), [], path)

    def test_skill_missing_from_bug_template(self):
        template = "options:\n        - partnership-thesis\n"
        errors = v.check_bug_template(["partnership-thesis", "new-skill"], template)
        self.assertEqual(len(errors), 1)
        self.assertIn("'new-skill'", errors[0])

    def test_repository_bug_template_lists_every_skill(self):
        names = [p.parent.name for p in v.SKILLS.glob("*/*/SKILL.md")]
        template = (v.ROOT / v.BUG_TEMPLATE).read_text(encoding="utf-8")
        self.assertEqual(v.check_bug_template(names, template), [])

    def test_example_missing_from_readme(self):
        readme = "- [Listed](examples/listed.md)\n"
        files = [Path("examples/listed.md"), Path("examples/unlisted.md")]
        self.assertEqual(
            v.check_examples_listed(files, readme),
            ["examples/unlisted.md: not listed in README.md"],
        )

    def test_repository_examples_are_listed(self):
        readme = (v.ROOT / "README.md").read_text(encoding="utf-8")
        examples = sorted((v.ROOT / "examples").glob("*.md"))
        self.assertEqual(v.check_examples_listed(examples, readme), [])

    def test_skill_without_example(self):
        example = "# Example\n\nSkill: [covered](../skills/3-deal/covered/SKILL.md). Synthetic.\n"
        later_link = "See [other](../skills/3-deal/other/SKILL.md) next.\n"
        self.assertEqual(
            v.check_skills_have_examples(["covered", "other"], [example + later_link]),
            ["other: no worked example in examples/"],
        )

    def test_repository_skills_have_examples(self):
        names = [p.parent.name for p in v.SKILLS.glob("*/*/SKILL.md")]
        texts = [p.read_text(encoding="utf-8") for p in (v.ROOT / "examples").glob("*.md")]
        self.assertEqual(v.check_skills_have_examples(names, texts), [])

    def test_repository_skills_are_valid(self):
        readme = (v.ROOT / "README.md").read_text(encoding="utf-8")
        for path in sorted(v.SKILLS.glob("*/*/SKILL.md")):
            self.assertEqual(v.check_skill(path, readme), [], path)


if __name__ == "__main__":
    unittest.main()
