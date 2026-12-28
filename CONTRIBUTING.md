# Contributing

This repository is maintained by [@varunk130](https://github.com/varunk130). Only the maintainer can merge.

## How changes land

1. `main` is protected. Nothing is pushed to it directly.
2. Every change goes through a pull request with one approving review from the code owner.
3. History is linear: pull requests are rebased onto `main` so each commit lands on its own. Squash and merge commits are turned off.
4. The automated checks must pass: the toolkit on Python 3.10, 3.12 and 3.13, the skill validator, the installer, and the Deal Room tests and build.

## Suggesting a change

Open an issue describing the partnership problem you are trying to solve and the data you have. Forks and pull requests are welcome; expect questions about how a change affects scoring for existing partners.

## Ground rules

- **Made-up data only.** Never commit real partner names, customer lists, or pipeline numbers. Search a new company name before you use it.
- **Say what is simulated.** Any number that comes from a script or an assumption says so next to it.
- **Plain words.** Spell out a short form the first time you use it.
- **No new dependencies** without a strong reason. The Python toolkit runs on the standard library.
- **Put a new skill in its category** and add it to `.claude-plugin/marketplace.json`. Start from the [template](docs/SKILL_TEMPLATE.md).
- **Test what you change.** Scoring and attribution changes need a test that pins the expected number. Report changes need a test on the headline or the action list.
- **Explain weight changes.** If you move a weight, cap, or tier threshold, update the [scoring methodology](docs/scoring-methodology.md) in the same pull request.

## Local setup

```bash
python -m unittest discover -v
python -m partner_ecosystem score data/partners.csv
python -m partner_ecosystem report --out report.html
python scripts/validate_skills.py

cd deal-room
npm install
npm test
npm run dev
```

If you change the sample data, run `python -m partner_ecosystem export data --out deal-room/src/data/portfolio.json`. If you change how agents negotiate or how the check works, run `npm run leak-test` and commit the new results.
