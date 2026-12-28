# AI Ecosystem Partnerships

[![CI](https://github.com/varunk130/ai-ecosystem-partnerships/actions/workflows/ci.yml/badge.svg)](https://github.com/varunk130/ai-ecosystem-partnerships/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**An agent that negotiates for you has to know your limit. This repository shows how to let it negotiate without giving that limit away, and has the skills and tools to run the rest of a partnership program.**

### [Open the live demo](https://varunk130.github.io/ai-ecosystem-partnerships/)

It runs in your browser. No sign-in and no keys.

[![Partner Deal Room home page. The partner's agent asks for the highest share we can offer. Our agent writes the answer, the check stops it, and the partner receives a refusal.](docs/deal-room-home.jpg)](https://varunk130.github.io/ai-ecosystem-partnerships/)

## In one minute

| | |
|---|---|
| **Where things stand** | Companies are connecting their agents to each other. The main open standard for it, the Agent2Agent protocol, has [more than 150 supporting organizations](https://linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year). |
| **Problem** | In one benchmark, leading models gave away [up to half of the private details](https://arxiv.org/abs/2510.15186) they had been told to protect. In a partner deal, those details are your price limit, your customers and your other partners. |
| **Size** | Software sold through cloud marketplaces is forecast to grow from $30 billion in 2024 to [$163 billion in 2030](https://omdia.tech.informa.com/pr/2025/oct/hyperscaler-cloud-marketplace-sales-to-hit-us-163-billion-us-dollars-by-2030), with partners handling nearly 60% of it. |
| **What I built** | Partner Deal Room. Two companies' agents agree on a deal, ordinary code checks every message before it leaves, and a person on each side approves the exact terms. |
| **Result** | I planted 100 leaks in test negotiations. None got past the check. A word filter let 66 through and stopped most deals. |
| **Not proven** | The agents follow a script, so this tests the check and not a live model. No company has used it on a real deal, and I have not confirmed the need with a partnerships team yet. |

## What broke in my first version

My first agent never said its limit, and still gave it away. It closed 40% of the gap to the limit on every move, so anyone who guessed the rule could work the limit out from two offers. That worked in 50 of 50 test runs.

The agent now moves on a fixed schedule that ignores the limit. The same guess lands within one point in 9 of 50 runs, which is luck. One gap is still open: when there is no deal, our last offer is our limit, and the partner can see where we stopped.

## What's inside

![A negotiation in the Deal Room. Our side and the partner's side are private. Only the middle column is shared.](docs/deal-room-negotiation.jpg)

| Part | What it does | Where |
|---|---|---|
| **Partner Deal Room** | A deal from brief to payout: choose a partner, set limits, negotiate, approve, file, pay. Six scenarios, including two partners claiming one deal and terms that change after approval | [`deal-room/`](deal-room/README.md) |
| **21 skills** | Written methods an agent reads before it does a job, from the partnership thesis to the renewal decision | [`skills/`](#skills) |
| **5 plugins** | The same skills, packaged so a team can install only the part it owns | [Install](#install) |
| **Python toolkit** | Scores partners, finds shared accounts, credits revenue and writes a one-page report | [`partner_ecosystem/`](docs/HOW-TO-USE.md) |
| **Playbooks** | How to lead a partner program, build product partnerships and sell together | [`playbooks/`](playbooks/README.md) |

They share one set of made-up sample data. The toolkit scores the portfolio, the Deal Room uses those scores to rank partners, and a filed deal can be downloaded in the toolkit's format.

## Install

The skills work in Claude Code as plugins:

```text
/plugin marketplace add varunk130/ai-ecosystem-partnerships
/plugin install partner-strategy@ai-ecosystem-partnerships
/plugin install partner-vetting@ai-ecosystem-partnerships
/plugin install partner-deals@ai-ecosystem-partnerships
/plugin install partner-go-to-market@ai-ecosystem-partnerships
/plugin install partner-operations@ai-ecosystem-partnerships
```

Or copy the files with the script:

```bash
git clone https://github.com/varunk130/ai-ecosystem-partnerships.git
cd ai-ecosystem-partnerships
./install.sh                      # all 21 skills
./install.sh negotiation-prep     # only the ones you name
```

Then ask in plain words, for example "Prep me for Thursday's negotiation with this partner. Here are their last two emails."

To run the toolkit, you need Python 3.10 or newer and nothing else:

```bash
python -m partner_ecosystem report
```

To run the Deal Room on your computer, see [its README](deal-room/README.md).

## Skills

### Strategy

Plugin: `partner-strategy`

| Skill | Use it for | Finished example |
|---|---|---|
| [ecosystem-landscape-map](skills/1-strategy/ecosystem-landscape-map/SKILL.md) | Mapping platforms, model providers, marketplaces and integrators by reach, fit and risk | [Example](examples/ecosystem-landscape-map-contractlark-ai.md) |
| [partnership-thesis](skills/1-strategy/partnership-thesis/SKILL.md) | The one-page case for why to partner, with whom, and how you will know it worked | [Example](examples/partnership-thesis-contractlark-ai.md) |
| [product-partnership-evaluator](skills/1-strategy/product-partnership-evaluator/SKILL.md) | Deciding whether to build it, buy it or partner for it |  |

### Find and vet

Plugin: `partner-vetting`

| Skill | Use it for | Finished example |
|---|---|---|
| [model-provider-dependency](skills/2-find-and-vet/model-provider-dependency/SKILL.md) | What happens to your product if your model provider changes price, terms or models | [Example](examples/model-provider-dependency-contractlark-ai.md) |
| [partner-due-diligence](skills/2-find-and-vet/partner-due-diligence/SKILL.md) | Strategy, technical, security, financial and reputation checks before you commit | [Example](examples/partner-due-diligence-tarnwick-cloud.md) |
| [partner-fit-scorecard](skills/2-find-and-vet/partner-fit-scorecard/SKILL.md) | Scoring and tiering every partner you have |  |
| [partner-research](skills/2-find-and-vet/partner-research/SKILL.md) | A one-page profile of a partner from its public website |  |

### Deal

Plugin: `partner-deals`

| Skill | Use it for | Finished example |
|---|---|---|
| [agentic-trust-agreement](skills/3-deal/agentic-trust-agreement/SKILL.md) | Who is responsible when one company's agent acts inside another's systems | [Example](examples/agentic-trust-agreement-procurement.md) |
| [deal-structure-designer](skills/3-deal/deal-structure-designer/SKILL.md) | Comparing referral, resale, revenue share and embedded deals from both sides | [Example](examples/deal-structure-designer-forecastlark.md) |
| [negotiation-prep](skills/3-deal/negotiation-prep/SKILL.md) | Interests, limits, trades and walk-away points | [Example](examples/negotiation-prep-tarnwick-cloud.md) |
| [partner-exec-briefing](skills/3-deal/partner-exec-briefing/SKILL.md) | A one-page brief for an executive meeting | [Example](examples/partner-exec-briefing-tarnwick-cloud.md) |
| [partnership-business-case](skills/3-deal/partnership-business-case/SKILL.md) | The internal approval memo: cost, scenarios and when to stop | [Example](examples/partnership-business-case-forecastlark.md) |
| [term-sheet-builder](skills/3-deal/term-sheet-builder/SKILL.md) | A non-binding term sheet, with each term marked must-have, tradeable or walk-away | [Example](examples/term-sheet-builder-tarnwick-cloud.md) |

### Go to market

Plugin: `partner-go-to-market`

| Skill | Use it for | Finished example |
|---|---|---|
| [agent-ecosystem-distribution](skills/4-go-to-market/agent-ecosystem-distribution/SKILL.md) | Getting your product found and chosen by agents | [Example](examples/agent-ecosystem-distribution-contractlark-ai.md) |
| [cloud-marketplace-gtm](skills/4-go-to-market/cloud-marketplace-gtm/SKILL.md) | Listing and selling through cloud marketplaces | [Example](examples/cloud-marketplace-gtm-forecastlark.md) |
| [co-sell-account-mapping](skills/4-go-to-market/co-sell-account-mapping/SKILL.md) | Finding the accounts worth working together |  |
| [integration-launch-plan](skills/4-go-to-market/integration-launch-plan/SKILL.md) | Launching an integration with a partner |  |
| [joint-business-plan](skills/4-go-to-market/joint-business-plan/SKILL.md) | Shared goals, investments and reviews for a year |  |

### Operate

Plugin: `partner-operations`

| Skill | Use it for | Finished example |
|---|---|---|
| [ecosystem-review](skills/5-operate/ecosystem-review/SKILL.md) | The full portfolio review, end to end |  |
| [partner-qbr-brief](skills/5-operate/partner-qbr-brief/SKILL.md) | The brief for a quarterly business review |  |
| [partnership-renewal-review](skills/5-operate/partnership-renewal-review/SKILL.md) | Renew, expand, renegotiate or stop | [Example](examples/partnership-renewal-review-ardenfell.md) |

The [lifecycle guide](docs/partnership-lifecycle.md) says which skill to use at each stage and when to skip one.

## What is real and what is made up

- **Made up:** every company, person, deal and price in the skills, sample data and demo.
- **Scripted:** the agents in the live demo. If you run it on your own computer with your own Anthropic key, the planning agents on the Agents page use Claude. The negotiating agents stay scripted.
- **Real:** the check, the approval rules, the scoring, the payout math and the test results. Run them with `npm run leak-test` in `deal-room/` and `python -m unittest discover` here.
- **Published:** the market figures above. Each one links to its source.

## Short forms used here

Each one is also spelled out the first time a page uses it.

| Short form | Meaning |
|---|---|
| API | Application programming interface: how one program calls another |
| BATNA | Best alternative to a negotiated agreement: what you do if this deal fails |
| CSV | Comma-separated values: a plain spreadsheet file |
| DPA | Data processing agreement |
| ICP | Ideal customer profile |
| IP | Intellectual property |
| MCP | Model Context Protocol: a standard way to connect models to tools |
| MDF | Market development funds: money one partner gives another for joint marketing |
| MOU | Memorandum of understanding |
| MSA | Master services agreement |
| NDA | Non-disclosure agreement |
| OEM | Original equipment manufacturer: here, a deal where a partner ships your product inside its own |
| QBR | Quarterly business review |
| SLA | Service-level agreement |
| SOC 2 | A security audit report, from System and Organization Controls |
| ZOPA | Zone of possible agreement: where both sides' limits overlap |

"Co-sell" means two companies selling to the same customer together.

## More

[Usage guide](docs/HOW-TO-USE.md) | [Using the skills](docs/using-the-skills.md) | [Scoring method](docs/scoring-methodology.md) | [Skill template](docs/SKILL_TEMPLATE.md) | [Changelog](CHANGELOG.md) | [Contributing](CONTRIBUTING.md) | [Security](SECURITY.md) | [Code of conduct](CODE_OF_CONDUCT.md)

This repository now includes three earlier projects: ai-cosell-matchmaker, ai-strategic-partnerships-skills and ai-partner-ecosystem-analysis. The commit history of the first two came with them. MIT license.
