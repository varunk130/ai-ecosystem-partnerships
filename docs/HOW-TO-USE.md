# How to Use

- [Install](#install)
- [Commands](#commands)
- [Input files](#input-files)
- [Using the skills](#using-the-skills)
- [Running the tests](#running-the-tests)

## Install

The toolkit has no third-party dependencies. Python 3.10 or newer is enough.

```bash
git clone https://github.com/varunk130/ai-ecosystem-partnerships.git
cd ai-ecosystem-partnerships
python -m partner_ecosystem score data/partners.csv
```

To get the `partner-eco` command on your path:

```bash
pip install -e .
partner-eco score data/partners.csv
```

## Commands

| Command | Input | Answers |
|---------|-------|---------|
| `score <partners.csv>` | Partner portfolio | Which partners deserve investment, and what holds each back |
| `overlap <ours.csv> <theirs.csv>` | Two account lists | Which shared accounts to work, and how |
| `attribution <opportunities.csv>` | Opportunity export | What partners sourced and influenced, and whether attached deals win more |
| `report [data folder]` | All four CSVs in one folder | Everything above on one page, with a ranked action list |

### The executive report

`report` runs every analysis and writes one self-contained HTML page: headline numbers, what to do this quarter, the portfolio by tier, co-sell plays on shared accounts, and what partners delivered. It works offline and prints cleanly.

```text
$ python -m partner_ecosystem report data --out review.html
Wrote review.html
```

The folder must hold `partners.csv`, `our_accounts.csv`, `partner_accounts.csv`, and `opportunities.csv`. `report` takes `--out`, `--weights`, and `--title`.

### Sample output

Shared accounts with one partner, ranked by play and open amount:

```text
$ python -m partner_ecosystem overlap data/our_accounts.csv data/partner_accounts.csv --opportunities data/opportunities.csv --partner "Halcyon Cloud"
partner        account               ours      theirs    play             open_amount
-------------  --------------------  --------  --------  ---------------  -----------
Halcyon Cloud  Dovetail Bank         open_opp  customer  co-sell          410000
Halcyon Cloud  Harborline Logistics  open_opp  prospect  joint pursuit    275000
Halcyon Cloud  Granite Energy        prospect  customer  intro request    0
Halcyon Cloud  Everstone Retail      customer  customer  joint expansion  0

Give/ask balance
  Halcyon Cloud: 2 asks, 0 gives
```

Revenue by partner, with the sample size behind each win rate:

```text
$ python -m partner_ecosystem attribution data/opportunities.csv
partner                sourced_won  influenced_won  open_pipeline  win_rate
---------------------  -----------  --------------  -------------  ----------
Halcyon Cloud          150,000      320,000         410,000        67% (2/3)
Northwind Data         380,000      0               240,000        67% (2/3)
Brightline Consulting  0            130,000         275,000        100% (1/1)

Win rate with a partner attached: 71% | without: 40%
```

### Options

| Option | Commands | Effect |
|--------|----------|--------|
| `--format table\|json\|csv` | all except `report` | Output format; `table` is the default |
| `--json` | all except `report` | Shorthand for `--format json` |
| `--partner NAME` | all except `report` | Show one partner only, matched case-insensitively |
| `--weights FILE` | `score`, `report` | Score with custom weights from a JSON file |
| `--out FILE` | `report` | Where to write the page; `report.html` is the default |
| `--title TEXT` | `report` | Title at the top of the page; `Partner ecosystem review` is the default |
| `--opportunities FILE` | `overlap` | Rank each partner's plays by priority and open amount, and add an `open_amount` column |

A weights file names all five dimensions and sums to 1. See `data/weights.pipeline-heavy.json` for an example.

Run `python -m partner_ecosystem --version` to see the installed version.

### Errors

A missing file, a missing column, an invalid value, or an unknown partner name prints one line to stderr and exits with code 2.

## Input files

### partners.csv

| Column | Type | Meaning |
|--------|------|---------|
| `name` | text | Partner name |
| `partner_type` | `isv`, `si`, `reseller`, `cloud`, `agency` | Kind of partner |
| `region` | text | Free-form label, such as `NA` or `EMEA` |
| `icp_overlap` | 0-1 | Share of their customers inside your ICP |
| `integration_depth` | 0-3 | 0 none, 1 listed, 2 certified, 3 embedded |
| `joint_customers` | integer | Customers you share today |
| `pipeline_sourced` | number | Trailing-12-month pipeline the partner originated |
| `pipeline_influenced` | number | Trailing-12-month pipeline the partner helped on |
| `exec_sponsor` | `yes` / `no` | A named executive owns the relationship on their side |
| `certified_people` | integer | Their people trained on your product |

### Our accounts and partner accounts

- Ours: `domain,name,status` with status `customer`, `open_opp`, or `prospect`
- Theirs: `partner,domain,status` with status `customer` or `prospect`

Domains may be full URLs; scheme, `www.`, port, path, and case are ignored when matching.

### opportunities.csv

`opp_id,account,amount,stage,partner,role,domain`

- `stage` is `open`, `won`, or `lost`
- `role` is `sourced`, `influenced`, or `none`
- Leave `partner` empty when `role` is `none`; any other combination is rejected
- `domain` is optional. When present, it joins opportunities to the account lists for `overlap --opportunities`

## Using the skills

Each folder under `skills/` is a self-contained skill.

| Skill | Ask for it with |
|-------|-----------------|
| `ecosystem-review` | "Run an ecosystem review on our partner data" |
| `partner-research` | "Research Arbor Robotics as a partner" |
| `partner-fit-scorecard` | "Score my partner portfolio" |
| `co-sell-account-mapping` | "Map our accounts against this partner's list" |
| `partner-qbr-brief` | "Prepare a QBR brief for Northwind Data" |
| `product-partnership-evaluator` | "Should we build this, buy it, or partner for it?" |
| `joint-business-plan` | "Draft a joint business plan with Halcyon Cloud" |
| `integration-launch-plan` | "Plan the launch of our integration with Kestrel AI" |

The [playbooks](../playbooks/README.md) explain the reasoning behind each one.

**Claude Code**

```bash
cp -r skills/partner-fit-scorecard ~/.claude/skills/
```

**GitHub Copilot**: copy the folder into `.github/skills/` in your repository.

Then ask in plain language, for example "score my partner portfolio" or "prepare a QBR brief for Northwind Data".

## Running the tests

```bash
python -m unittest discover -v
```
