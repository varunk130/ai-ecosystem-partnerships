# Changelog

Notable changes to this project, newest first.

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- `model-provider-dependency` skill and a worked example: exposure, portability, fallback, and lock-in terms for the model provider a product runs on. Linked from partner-due-diligence and agentic-trust-agreement.
- `./install.sh --list`.
- Validator checks for the 1024-character description limit and broken relative links, with a unit test suite run in CI alongside shellcheck and installer edge cases.
- Validator checks that every worked example is listed in the README and every skill has a worked example.
- agentic-trust-agreement's output now includes the permitted-action list that Step 1 builds.
- Ruff lint and format checks for the validator and tests in CI.
- `SECURITY.md`, `CODE_OF_CONDUCT.md`, CODEOWNERS, issue and pull request templates.
- Worked examples for the remaining nine skills, so every skill now has one. The Northwind Data and Halcyon Cloud examples follow one deal from due diligence through business case, negotiation, term sheet, and exec briefing.

### Fixed
- Validator: frontmatter ends only at a line of exactly three dashes; a missing name or description is reported as missing; headings containing links anchor on the link text; code fences close only on a matching fence; links in inline code are skipped; %20-encoded link paths resolve.
- The Northwind/Halcyon low case no longer bills the 40-customer commit in year one. The commit is first measured after the 12-month ramp from Halcyon's launch, so the business case's year-one low case is 30 customers at $22K: $660K revenue, $480K contribution, a $60K net loss, and a 13.5-month payback. The deal-structure example splits the low case into the ramp year and the year after, and the business case explains that the commit protects year two.
- The validator checks `#anchors` in links to other Markdown files and matches GitHub's `-1`, `-2` anchors for repeated headings.
- The Kestrel model-provider example states the actual 131-day notice period.
- `install.sh` accepts `./skills/<name>/`, rejects names that point outside `skills/`, and installs a repeated name once.
- The validator accepts SKILL.md files saved with a UTF-8 byte order mark.
- Halcyon examples: the negotiation prompt uses the 50/50, $16K-floor fallback, and the term sheet's economics walk-away no longer rules that fallback out.
- The procurement trust agreement names one accountable party per row, as the skill requires.
- The README diagram puts negotiation after business-case approval; exec briefing and renewal review link their missing sibling skills.
- `install.sh` checks every name before copying, so a typo no longer leaves a partial install. It accepts tab-completed paths like `skills/negotiation-prep/` and reports unknown options as options.
- The validator unescapes `''` in single-quoted descriptions, accepts CRLF files, and explains block-scalar descriptions.
- The deal-structure example's fallback revenue share: 55/45 with a $20K floor always hit the floor at list price. It is now 50/50 with a $16K floor, which only binds when the partner discounts more than 20%.

## 2026-11-08 - v1.0: Initial release

### Added
- Twelve skills across strategy, distribution, diligence, deal design, negotiation, trust, and renewal: partnership-thesis, ecosystem-landscape-map, agent-ecosystem-distribution, cloud-marketplace-gtm, partner-due-diligence, deal-structure-designer, partnership-business-case, negotiation-prep, term-sheet-builder, partner-exec-briefing, agentic-trust-agreement, partnership-renewal-review.
- `install.sh` for user-level, project-level, or selective installs.
- `scripts/validate_skills.py` and a GitHub Actions workflow that runs it with an installer smoke test.
- Three worked examples using synthetic companies.
- Documentation: how to use, partnership lifecycle guide, and the skill template.
