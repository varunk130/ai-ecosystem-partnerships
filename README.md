# AI Ecosystem Partnerships

[![CI](https://github.com/varunk130/ai-ecosystem-partnerships/actions/workflows/ci.yml/badge.svg)](https://github.com/varunk130/ai-ecosystem-partnerships/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**A strategic partnership touches product, sales, legal, security and finance, and each of them works from its own documents. This repository has the skills, tools and a working demo to run one from first need to renewal.**

### [Open the live demo](https://varunk130.github.io/ai-ecosystem-partnerships/)

It runs in your browser. No sign-in and no keys.

[![Partner Deal Room home page, with one contract clause explained: what it says, what it means, what we send back and who decides](docs/deal-room-home.jpg)](https://varunk130.github.io/ai-ecosystem-partnerships/)

## In one minute

| | |
|---|---|
| **Where things stand** | Partners will deliver [more than $4 trillion of technology sales](https://www.channeldive.com/news/channel-partner-sales-growth-2026-omdia/810530/) in 2026. The work behind each deal sits in email, slides, spreadsheets and contracts that different teams own. |
| **Problem** | What the executives agree, what product can build and what the contract says drift apart. Companies lose [nearly 10% of contract value](https://www.worldcc.com/knowledge-insights/market-insights.html) through weak contracting, and a partnership depends on several contracts at once. |
| **Size** | Spending on generative AI models is forecast to reach [$28 billion in 2026 and $52 billion in 2027](https://www.dqindia.com/news/gartner-sees-ai-spend-hit-usd-27-trillion-but-the-boom-is-uneven-12593726). Customers bought $46 billion through cloud marketplaces in 2025, and that is forecast to reach [$163 billion by 2030](https://wisdominterface.com/wp-content/uploads/2026/08/cl-omdia-aws-hyperscaler-marketplaces-analyst-material-3529484-202602-en.pdf). |
| **What I built** | Partner Deal Room. One deal between an AI company and a cloud provider, in 16 steps: models, toolkits, pricing, revenue share, contracts, marketplace, launch and renewal. Agents prepare the work. People negotiate and decide. |
| **Result** | My written rules read 24 of 60 unfamiliar contract clauses correctly. Claude read all 60 in one run. [The test and every answer](deal-room/README.md#the-contract-reading-test) |
| **Not proven** | No company has used it on a real deal, and I have not confirmed the need with a partnerships team yet. The public demo has no AI model connected. |

## What I threw away

My first version had two companies' agents negotiating with each other. It was hard to follow, and it isn't how partnerships work. People negotiate them. Most of the hours go into questionnaires, scope, drafts, contract changes and approvals. I deleted it and rebuilt the demo around that work.

## The deal, step by step

![The contract step. Tarnwick's clauses are on the left, and what each one means and what to do about it are on the right.](docs/deal-room-contract.jpg)

| | Step | The agent prepares | A person decides |
|---|---|---|---|
| | **Partner** | | |
| 1 | Prove the need | Why deals stall, and three ways to respond | Product manager |
| 2 | Choose the partner | Three partners' answers, scored, with the dodges marked | Partnerships manager |
| 3 | Meet the executives | A brief, then promises separated from ideas | Partnerships manager |
| | **Product** | | |
| 4 | Choose models and toolkits | Every model tested on every customer job | Product manager |
| 5 | Answer their security questions | Drafts from approved answers only | Security |
| 6 | Agree what to build | Features matched to the deals that need them | Product manager |
| | **Pricing** | | |
| 7 | Set the price | Ways to charge, and what each discount really costs | Finance |
| 8 | Split the revenue | Where each $100 goes, for deals they bring and deals we bring | Partnerships manager |
| 9 | Set terms and draft agreements | Six documents that always match | Partnerships manager |
| | **Agreement** | | |
| 10 | Review their contract | Every clause explained and compared with our limits | Legal |
| 11 | Negotiate the open points | What each point is worth and what we could trade | Partnerships manager |
| 12 | Approve and sign | Who must say yes, and why | Chief executive |
| | **Launch** | | |
| 13 | Set up the marketplace | Offers matched to buyers, a test purchase and real marketplace fees | Go-to-market lead |
| 14 | Launch together | Every claim checked against the agreement | Go-to-market lead |
| 15 | Sell together | Shared accounts, each with a first move | Go-to-market lead |
| 16 | Review and renew | Results against commitments, and the dates that matter | Partnerships manager |

## What's inside

| Part | What it does | Where |
|---|---|---|
| **Partner Deal Room** | The live demo above | [`deal-room/`](deal-room/README.md) |
| **27 skills** | Written methods an agent reads before it does a job, from the partnership thesis to the renewal decision | [`skills/`](#skills) |
| **5 plugins** | The same skills, packaged so a team can install only the part it owns | [Install](#install) |
| **Python toolkit** | Scores partners, finds shared accounts, credits revenue and writes a one-page report | [`partner_ecosystem/`](docs/HOW-TO-USE.md) |
| **Playbooks** | How to lead a partner program, build product partnerships and sell together | [`playbooks/`](playbooks/README.md) |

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
./install.sh                      # all 27 skills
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
| [agreement-drafting](skills/3-deal/agreement-drafting/SKILL.md) | Turning agreed terms into a matching set of draft agreements | [Example](examples/agreement-drafting-corvenmoor.md) |
| [contract-review](skills/3-deal/contract-review/SKILL.md) | Reading a partner's draft against your limits, including what is easy to miss | [Example](examples/contract-review-corvenmoor.md) |
| [deal-structure-designer](skills/3-deal/deal-structure-designer/SKILL.md) | Comparing referral, resale, revenue share and embedded deals from both sides | [Example](examples/deal-structure-designer-forecastlark.md) |
| [negotiation-prep](skills/3-deal/negotiation-prep/SKILL.md) | Interests, limits, trades and walk-away points | [Example](examples/negotiation-prep-tarnwick-cloud.md) |
| [partner-exec-briefing](skills/3-deal/partner-exec-briefing/SKILL.md) | A one-page brief for an executive meeting | [Example](examples/partner-exec-briefing-tarnwick-cloud.md) |
| [partner-pricing](skills/3-deal/partner-pricing/SKILL.md) | Choosing how to charge, and what each discount really costs | [Example](examples/partner-pricing-corvenmoor.md) |
| [partnership-business-case](skills/3-deal/partnership-business-case/SKILL.md) | The internal approval memo: cost, scenarios and when to stop | [Example](examples/partnership-business-case-forecastlark.md) |
| [rfi-response](skills/3-deal/rfi-response/SKILL.md) | Answering a partner's questionnaire from approved sources only | [Example](examples/rfi-response-corvenmoor.md) |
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
| [marketing-terms](skills/4-go-to-market/marketing-terms/SKILL.md) | Rules for names, logos and claims, and a line-by-line check of launch copy | [Example](examples/marketing-terms-corvenmoor.md) |
| [model-and-toolkit-plan](skills/4-go-to-market/model-and-toolkit-plan/SKILL.md) | Choosing which models and developer tools to launch, from real customer jobs | [Example](examples/model-and-toolkit-plan-corvenmoor.md) |

### Operate

Plugin: `partner-operations`

| Skill | Use it for | Finished example |
|---|---|---|
| [ecosystem-review](skills/5-operate/ecosystem-review/SKILL.md) | The full portfolio review, end to end |  |
| [partner-qbr-brief](skills/5-operate/partner-qbr-brief/SKILL.md) | The brief for a quarterly business review |  |
| [partnership-renewal-review](skills/5-operate/partnership-renewal-review/SKILL.md) | Renew, expand, renegotiate or stop | [Example](examples/partnership-renewal-review-ardenfell.md) |

The [lifecycle guide](docs/partnership-lifecycle.md) says which skill to use at each stage and when to skip one.

## What is real and what is made up

- **Made up:** every company, person, deal, price and contract clause in the skills, sample data and demo.
- **Rules, not a model:** the live demo sorts notes, matches answers, reads clauses and checks claims with written rules. Tarnwick's replies in the negotiation are scripted.
- **A model:** the skills, when you run them in Claude Code, and the Claude result in the contract test.
- **Published:** the market figures above, all from 2026 reports, and the AWS, Google Cloud and Microsoft marketplace fees in step 13. Each one links to its source. Omdia prepared its marketplace forecast for AWS.
- **Not legal advice:** the agreements use sample wording. A lawyer should review anything you plan to sign.

## Short forms used here

Each one is also spelled out the first time a page uses it.

| Short form | Meaning |
|---|---|
| AES | Advanced Encryption Standard: a common way to protect stored data |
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
| RFI | Request for information: a list of questions one company sends another |
| RFP | Request for proposal |
| SDK | Software development kit: code that helps developers use a product |
| SLA | Service-level agreement |
| SOC 2 | A security audit report, from System and Organization Controls |
| SOW | Statement of work |
| TLS | Transport Layer Security: how data is protected while it moves |
| ZOPA | Zone of possible agreement: where both sides' limits overlap |

"Co-sell" means two companies selling to the same customer together.

## More

[Usage guide](docs/HOW-TO-USE.md) | [Using the skills](docs/using-the-skills.md) | [Scoring method](docs/scoring-methodology.md) | [Skill template](docs/SKILL_TEMPLATE.md) | [Changelog](CHANGELOG.md) | [Contributing](CONTRIBUTING.md) | [Security](SECURITY.md) | [Code of conduct](CODE_OF_CONDUCT.md)

This repository now includes three earlier projects: ai-cosell-matchmaker, ai-strategic-partnerships-skills and ai-partner-ecosystem-analysis. The commit history of the first two came with them. MIT license.
