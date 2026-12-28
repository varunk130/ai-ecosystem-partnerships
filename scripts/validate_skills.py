#!/usr/bin/env python3
"""Validate every SKILL.md in skills/<category>/ against docs/SKILL_TEMPLATE.md.

Checks:
  - YAML frontmatter with `name` and `description`
  - `name` is kebab-case and matches the skill's folder name
  - `description` includes explicit "Use when:" triggers and fits in 1024 chars
  - the six required sections are present, in order
  - relative links point at files that exist, in skills and in the
    README, docs, and examples; #anchors (in-page or in another file) match a heading;
    links shown in code blocks or inline code are skipped, and %20-style paths are decoded
  - every skill is listed in the root README and the bug report template
  - every worked example in examples/ is listed in the root README
  - every skill has a worked example whose "Skill:" line links to it, except the ones in NO_EXAMPLE_YET

Exit code is 1 if any check fails. Standard library only.
"""

from __future__ import annotations

import functools
import re
import sys
from pathlib import Path
from urllib.parse import unquote as url_unquote

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / "skills"
REQUIRED_SECTIONS = [
    "## When to Use",
    "## What You'll Need",
    "## Process",
    "## Output Format",
    "## Guardrails",
    "## Related",
]
# These came from the original toolkit without a worked example. Remove a name when you add one.
NO_EXAMPLE_YET = {
    "co-sell-account-mapping",
    "ecosystem-review",
    "integration-launch-plan",
    "joint-business-plan",
    "partner-fit-scorecard",
    "partner-qbr-brief",
    "partner-research",
    "product-partnership-evaluator",
}
MAX_DESCRIPTION = 1024  # Claude Code's limit for a skill description
KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
LOCAL_LINK = re.compile(r"\]\((?!https?://|#|mailto:)([^)#\s]+)")
ANCHOR_LINK = re.compile(r"\]\(#([^)\s]+)\)")
FILE_ANCHOR_LINK = re.compile(r"\]\((?!https?://|mailto:)([^)#\s]+\.md)#([^)\s]+)\)")
FENCE = re.compile(r"\s*(`{3,}|~{3,})")
INLINE_CODE = re.compile(r"(`+)(?!`).*?(?<!`)\1(?!`)")
HEADING = re.compile(r"^#{1,6}\s+(.+?)\s*#*$", re.MULTILINE)
BUG_TEMPLATE = ".github/ISSUE_TEMPLATE/bug_report.yml"
DOC_GLOBS = [
    "README.md",
    "CONTRIBUTING.md",
    "docs/*.md",
    "examples/*.md",
    "playbooks/*.md",
    "data/*.md",
    "deal-room/*.md",
]


def unquote(value: str) -> str:
    """Strip one pair of YAML quotes; '' inside single quotes is an escaped quote."""
    if len(value) >= 2 and value[0] == value[-1] == "'":
        return value[1:-1].replace("''", "'")
    if len(value) >= 2 and value[0] == value[-1] == '"':
        return value[1:-1]
    return value


def strip_code_blocks(text: str) -> str:
    """Blank out fenced code blocks so headings in output templates are not read as sections."""
    lines: list[str] = []
    fence = ""  # the opening fence while inside a block
    for line in text.split("\n"):
        marker = FENCE.match(line)
        if marker and not fence:
            fence = marker.group(1)
            lines.append("")
        elif fence and line.strip() and set(line.strip()) == {fence[0]} and len(line.strip()) >= len(fence):
            fence = ""  # CommonMark: same character, at least as long, nothing after it
            lines.append("")
        else:
            lines.append("" if fence else line)
    return "\n".join(lines)


def parse_frontmatter(text: str) -> dict[str, str] | None:
    # Editors on Windows often save UTF-8 with a byte order mark; it is not content.
    text = text.removeprefix("\ufeff").replace("\r\n", "\n")
    if not text.startswith("---\n"):
        return None
    # The closing delimiter is a line of exactly three dashes, not a "----" rule.
    match = re.search(r"^---[ \t]*$", text[4:], re.MULTILINE)
    if match is None:
        return None
    end = 4 + match.start() - 1
    fields = {}
    for line in text[4:end].splitlines():
        if ":" in line and not line.startswith((" ", "\t")):
            key, value = line.split(":", 1)
            fields[key.strip()] = unquote(value.strip())
    return fields


def slugify(heading: str) -> str:
    """GitHub's anchor for a heading: lowercase, punctuation dropped, spaces to hyphens."""
    heading = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", heading)  # a link counts by its text
    return re.sub(r"[^\w\- ]", "", heading.strip().lower()).replace(" ", "-")


def heading_anchors(text: str) -> set[str]:
    """Every anchor GitHub generates for a document, including -1, -2 for repeated headings."""
    anchors: set[str] = set()
    seen: dict[str, int] = {}
    for heading in HEADING.findall(text):
        slug = slugify(heading)
        count = seen.get(slug, 0)
        anchors.add(f"{slug}-{count}" if count else slug)
        seen[slug] = count + 1
    return anchors


@functools.cache
def file_anchors(path: Path) -> frozenset[str]:
    """Anchors of a Markdown file, read once per run however many links point at it.

    Only .md targets are checked: anchors into other file types are not GitHub headings.
    """
    text = strip_code_blocks(path.read_text(encoding="utf-8").replace("\r\n", "\n"))
    return frozenset(heading_anchors(text))


def check_links(path: Path, text: str) -> list[str]:
    """Report relative links to missing files and #anchors with no matching heading."""
    rel = path.relative_to(ROOT)
    text = strip_code_blocks(text.replace("\r\n", "\n"))
    prose = INLINE_CODE.sub("", text)  # `[x](y)` in a code span is not a link
    errors = [
        f"{rel}: broken link to {target}"
        for target in LOCAL_LINK.findall(prose)
        if not (path.parent / url_unquote(target)).exists()
    ]
    anchors = heading_anchors(text)
    errors += [
        f"{rel}: broken anchor #{anchor}" for anchor in ANCHOR_LINK.findall(prose) if anchor not in anchors
    ]
    for target, anchor in FILE_ANCHOR_LINK.findall(prose):
        target_path = path.parent / url_unquote(target)
        if not target_path.exists():
            continue  # already reported as a broken link
        if anchor not in file_anchors(target_path.resolve()):
            errors.append(f"{rel}: broken anchor {target}#{anchor}")
    return errors


def check_skill(path: Path, root_readme: str) -> list[str]:
    rel = path.relative_to(ROOT)
    text = path.read_text(encoding="utf-8")
    fm = parse_frontmatter(text)
    text = strip_code_blocks(text.replace("\r\n", "\n"))
    if fm is None:
        return [f"{rel}: missing or malformed YAML frontmatter"]

    errors = []
    name = fm.get("name", "")
    if not name:
        errors.append(f"{rel}: frontmatter has no name")
    elif not KEBAB.match(name):
        errors.append(f"{rel}: name '{name}' is not kebab-case")
    elif name != path.parent.name:
        errors.append(f"{rel}: name '{name}' does not match folder '{path.parent.name}'")
    description = fm.get("description", "")
    if not description:
        errors.append(f"{rel}: frontmatter has no description")
    elif description[:1] in (">", "|"):
        errors.append(f"{rel}: write description on one line; block scalars are not supported")
    elif "Use when:" not in description:
        errors.append(f"{rel}: description has no 'Use when:' triggers")
    if len(description) > MAX_DESCRIPTION:
        errors.append(f"{rel}: description is {len(description)} chars (max {MAX_DESCRIPTION})")

    positions = [text.find(f"\n{s}\n") for s in REQUIRED_SECTIONS]
    for section, pos in zip(REQUIRED_SECTIONS, positions, strict=True):
        if pos == -1:
            errors.append(f"{rel}: missing section '{section}'")
    found = [p for p in positions if p != -1]
    if found != sorted(found):
        errors.append(f"{rel}: sections are out of order")

    errors += check_links(path, text)

    if path.relative_to(ROOT).as_posix() not in root_readme:
        errors.append(f"{rel}: not listed in README.md")
    return errors


def check_bug_template(skill_names: list[str], template: str) -> list[str]:
    """Every skill must be an option in the bug report's Skill dropdown."""
    options = set(re.findall(r"^\s*-\s+([a-z0-9-]+)\s*$", template, re.MULTILINE))
    return [f"{BUG_TEMPLATE}: skill '{n}' missing from the dropdown" for n in skill_names if n not in options]


def check_examples_listed(example_files: list[Path], root_readme: str) -> list[str]:
    """Every worked example must be linked from the README's example list."""
    return [
        f"examples/{p.name}: not listed in README.md"
        for p in example_files
        if f"(examples/{p.name})" not in root_readme
    ]


EXAMPLE_SKILL = re.compile(
    r"^Skill: \[[^\]]*\]\(\.\./skills/[a-z0-9-]+/([a-z0-9-]+)/SKILL\.md\)", re.MULTILINE
)


def check_skills_have_examples(skill_names: list[str], example_texts: list[str]) -> list[str]:
    """Every skill needs an example that names it on its "Skill:" line."""
    covered = {name for text in example_texts for name in EXAMPLE_SKILL.findall(text)}
    return [f"{n}: no worked example in examples/" for n in skill_names if n not in covered | NO_EXAMPLE_YET]


def main() -> int:
    root_readme = (ROOT / "README.md").read_text(encoding="utf-8")
    skill_files = sorted(SKILLS.glob("*/*/SKILL.md"))
    errors = [e for path in skill_files for e in check_skill(path, root_readme)]
    bug_template = ROOT / BUG_TEMPLATE
    if bug_template.exists():
        names = [p.parent.name for p in skill_files]
        errors += check_bug_template(names, bug_template.read_text(encoding="utf-8"))
    example_files = sorted((ROOT / "examples").glob("*.md"))
    errors += check_examples_listed(example_files, root_readme)
    errors += check_skills_have_examples(
        [p.parent.name for p in skill_files],
        [p.read_text(encoding="utf-8") for p in example_files],
    )
    doc_files = sorted(f for pattern in DOC_GLOBS for f in ROOT.glob(pattern))
    errors += [e for path in doc_files for e in check_links(path, path.read_text(encoding="utf-8"))]

    for error in errors:
        print(f"FAIL {error}")
    print(f"{len(skill_files)} skills and {len(doc_files)} docs checked, {len(errors)} problems")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
