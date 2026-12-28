# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.5.0] - 2026-12-28

### Added
- A new Partner Deal Room: one deal in 16 steps, from first need to renewal, with views for partnerships, product and go-to-market. Agents prepare the work and people decide
- Six skills with worked examples: `rfi-response`, `agreement-drafting`, `contract-review`, `marketing-terms`, `model-and-toolkit-plan` and `partner-pricing`
- Published seller fees for three real cloud marketplaces, with links, in the marketplace step
- Market figures from 2026 reports
- A contract reading test on 60 unseen clauses. Written rules read 24 and Claude read 60

### Removed
- The first Deal Room, where two companies' agents negotiated with each other, along with its leak test. People negotiate partnerships, and most of the work is documents, reviews and approvals
- The `export` command, which only fed that version

## [0.4.0] - 2026-12-28

### Added
- Partner Deal Room: a live demo in which two companies' agents negotiate a deal, a check reads every message, and people approve the exact terms. Six scenarios, a leak test and three guided tours
- Thirteen skills for strategy, deals and renewals, merged with their history from ai-strategic-partnerships-skills
- The agent app from ai-cosell-matchmaker, merged with its history and rebuilt as the Deal Room's Agents page
- Five plugins for Claude Code in `.claude-plugin/marketplace.json`, and `install.sh`
- `export` command: portfolio results as JSON for the Deal Room
- Skill validator that also checks links, the README tables, the playbooks and the docs

### Changed
- Skills now sit in five categories, from `skills/1-strategy` to `skills/5-operate`. The old paths no longer work
- Every sample company has a new made-up name
- Short forms are spelled out on first use, and the README lists them
- The report uses the Deal Room's colors, and its headline no longer says partners raised the win rate. Twelve closed sample deals cannot show that
- Market figures updated to October 2025 and January 2026 sources

### Removed
- The Impact and Case study pages from ai-cosell-matchmaker. Their win rates were assumptions typed into the code, not results

### Fixed
- The introduction email to a partner no longer includes the exact deal value or our internal score

### Added earlier, first released here
- `--version` flag
- The report declares light and dark color schemes and labels its headline numbers for screen readers

## [0.3.0] - 2026-11-26

### Added
- `report` command: one self-contained HTML page with headline numbers, a ranked action list, the portfolio by tier, co-sell plays, and attribution charts, in light and dark mode
- `ecosystem-review` skill to run the full cycle end to end
- `partner-research` skill, merged from the former ai-partner-ecosystem-analysis repository and adapted to produce a draft `partners.csv` row
- `SECURITY.md` and `CODE_OF_CONDUCT.md`
- Link to ai-strategic-partnerships-skills for the deal side of partnerships

### Changed
- README rewritten as a one-minute executive overview

## [0.2.0] - 2026-10-10

### Added
- `--weights` option on `score` for custom scoring weights from a JSON file
- `borderline` column on `score` for partners within three points of a tier threshold
- `--partner` filter and `--format table|json|csv` on every command
- Give/ask balance per partner under the `overlap` table
- `--opportunities` option on `overlap` to rank plays by priority and open amount
- Closed-deal counts next to win rate in `attribution`
- Guidance on estimating `icp_overlap`
- Playbooks on product partnerships, leading a partner ecosystem, and co-sell
- Three skills: `product-partnership-evaluator`, `joint-business-plan`, `integration-launch-plan`
- Sample data guide, issue templates, and CI on Python 3.13

### Fixed
- Bad input now prints a one-line error and exits 2 instead of a traceback

### Changed
- Standardized on American spelling across code, docs, and skills
- Added tables of contents to the README and usage guide
- Added docstrings to the CLI handlers and the opportunity loader

## [0.1.0] - 2026-10-05

### Added
- Partner data model with validation and CSV loading
- Weighted fit scoring across ICP fit, pipeline, integration, traction, and commitment
- Tiering into Strategic, Growth, Emerging, and Watchlist with a motion per tier
- Account overlap mapping with a suggested play for each shared account
- Sourced vs influenced attribution and partner-attached win-rate lift
- `partner-eco` CLI with `score`, `overlap`, and `attribution` commands and `--json` output
- Three skills: `partner-fit-scorecard`, `co-sell-account-mapping`, `partner-qbr-brief`
- Synthetic sample data, usage guide, and scoring methodology
- CI on Python 3.10 and 3.12, code owners, and a pull request template
