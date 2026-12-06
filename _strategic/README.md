# AI Strategic Partnerships Skills

[![Validate skills](https://github.com/varunk130/ai-strategic-partnerships-skills/actions/workflows/validate.yml/badge.svg)](https://github.com/varunk130/ai-strategic-partnerships-skills/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Thirteen Claude Code skills for the deal side of strategic partnerships and business development in the agentic AI era: deciding whether to partner, finding where your capability has to be reachable by agents, structuring and negotiating the deal, and deciding what happens at renewal.

When an agent picks your capability on a user's behalf and runs it inside another company's workflow, the integration is the product experience. These skills treat partnerships with the same rigor as a core product: a thesis, owners, economics both sides can live with, evaluations, and clear trust terms.

**Created and maintained by [Varun Kulkarni](https://github.com/varunk130)**

> All examples in this repository use synthetic companies.

### What the output looks like

From the [model-provider-dependency example](examples/model-provider-dependency-kestrel-ai.md), where Kestrel AI's model provider retires the model its contract-review agent runs on:

> **Overall exposure:** High - one provider serves 100% of calls, the current model retires in under four months, and the same provider ships an overlapping feature.
>
> | Alternate | Eval pass rate vs current | Cost per review | Rework |
> |-----------|---------------------------|-----------------|--------|
> | corvid-4 | 372/400 = 93.0% (-1.0 pt) | $0.72 | 1 week: prompt re-tune |
> | sable-2 (Sable Labs) | 364/400 = 91.0% (-3.0 pts) | $0.55 | 3 weeks: tool schemas and output parser |
> | Open-weight on Halcyon Cloud | 340/400 = 85.0% (-9.0 pts) | $0.41 plus one engineer | 8 weeks, plus fine-tuning |
>
> **Decision needed:** Fund 3 engineer-weeks for a sable-2 warm fallback on the three core steps by 2027-02-28, start sub-processor approvals with the six enterprise customers, and approve the Corvid renewal ask list.

Every skill produces a decision-ready artifact like this: owners, numbers that reconcile, and a specific ask.

## Contents

- [How the skills fit together](#how-the-skills-fit-together)
- [Skills](#skills)
- [Quickstart](#quickstart)
- [Worked examples](#worked-examples)
- [Documentation](#documentation)
- [Related work](#related-work)
- [License](#license)

## How the skills fit together

```mermaid
flowchart LR
    T[Partnership thesis] --> M[Ecosystem landscape map]
    M --> A[Agent ecosystem distribution]
    M --> C[Cloud marketplace GTM]
    T --> D[Partner due diligence]
    D --> S[Deal structure designer]
    D --> MP[Model provider dependency]
    S --> B[Partnership business case]
    S --> N[Negotiation prep]
    N --> TS[Term sheet builder]
    TS --> TR[Agentic trust agreement]
    N --> E[Partner exec briefing]
    TR --> R[Partnership renewal review]
```

Start with a thesis, decide where to show up, check the partner, design and approve the deal, negotiate it, set the trust terms for agents acting across both companies, and review it honestly at term end. The [partnership lifecycle guide](docs/partnership-lifecycle.md) walks through each stage.

## Skills

| Stage | Skill | Use it for |
|-------|-------|-----------|
| Strategy | [partnership-thesis](skills/partnership-thesis/SKILL.md) | The one-page case for why a partnership, with whom, and how you will know it worked |
| Strategy | [ecosystem-landscape-map](skills/ecosystem-landscape-map/SKILL.md) | Mapping platforms, model providers, marketplaces, clouds, SIs, and ISVs by reach, fit, and risk |
| Distribution | [agent-ecosystem-distribution](skills/agent-ecosystem-distribution/SKILL.md) | Getting a capability discovered and selected by agents through MCP, connector directories, and agent marketplaces |
| Distribution | [cloud-marketplace-gtm](skills/cloud-marketplace-gtm/SKILL.md) | Listing, private offers, committed-spend drawdown, and co-sell through cloud marketplaces |
| Diligence | [partner-due-diligence](skills/partner-due-diligence/SKILL.md) | Strategic, technical, AI, security, financial, and reputational checks before committing |
| Diligence | [model-provider-dependency](skills/model-provider-dependency/SKILL.md) | Exposure, portability, fallback, and lock-in terms for the model provider your product runs on |
| Deal design | [deal-structure-designer](skills/deal-structure-designer/SKILL.md) | Comparing referral, resell, revenue share, OEM, and commit structures on two-sided economics |
| Deal design | [partnership-business-case](skills/partnership-business-case/SKILL.md) | The internal approval memo: investment, scenarios, leading indicators, and kill criteria |
| Negotiation | [negotiation-prep](skills/negotiation-prep/SKILL.md) | Interests, BATNA, ZOPA, give-get trades, and walk-away triggers |
| Negotiation | [term-sheet-builder](skills/term-sheet-builder/SKILL.md) | A non-binding term sheet with each term marked must-have, tradeable, or walk-away |
| Negotiation | [partner-exec-briefing](skills/partner-exec-briefing/SKILL.md) | A one-page brief for an exec-to-exec meeting and a post-meeting capture |
| Trust | [agentic-trust-agreement](skills/agentic-trust-agreement/SKILL.md) | Shared-responsibility terms when one company's agent acts inside another's systems |
| Renewal | [partnership-renewal-review](skills/partnership-renewal-review/SKILL.md) | Renew, expand, renegotiate, or sunset, judged against the original thesis |

## Quickstart

```bash
git clone https://github.com/varunk130/ai-strategic-partnerships-skills.git
cd ai-strategic-partnerships-skills
./install.sh                      # all skills to ~/.claude/skills
./install.sh negotiation-prep     # or only the ones you need
./install.sh --project            # or into this project's .claude/skills
./install.sh --list               # see what is available
```

Then ask Claude Code in plain language, for example:

> Draft a partnership thesis for distributing our contract-review agent through a large enterprise platform.

> Prep me for Thursday's negotiation with Halcyon Cloud. Here are their last two emails and our target terms.

## Worked examples

Each example follows one synthetic company through a skill, showing the input and the finished output.

- [Partnership thesis: Kestrel AI and an enterprise workflow platform](examples/partnership-thesis-kestrel-ai.md)
- [Deal structure: Halcyon Cloud embedding Northwind Data's forecasting API](examples/deal-structure-northwind-data.md)
- [Agentic trust agreement: a procurement agent acting in a supplier portal](examples/agentic-trust-agreement-procurement.md)
- [Ecosystem landscape map: where Kestrel AI must be reachable](examples/ecosystem-landscape-map-kestrel-ai.md)
- [Agent ecosystem distribution: Kestrel AI's MCP server and listings](examples/agent-ecosystem-distribution-kestrel-ai.md)
- [Cloud marketplace GTM: Northwind Data's first marketplace listings](examples/cloud-marketplace-gtm-northwind-data.md)
- [Partner due diligence: Northwind Data vetting Halcyon Cloud](examples/partner-due-diligence-halcyon-cloud.md)
- [Model provider dependency: Kestrel AI's plan when its model is retired](examples/model-provider-dependency-kestrel-ai.md)
- [Partnership business case: approving the Halcyon OEM deal](examples/partnership-business-case-northwind-data.md)
- [Negotiation prep: countering Halcyon's revenue-share proposal](examples/negotiation-prep-halcyon-cloud.md)
- [Term sheet: Northwind Data and Halcyon Cloud](examples/term-sheet-builder-halcyon-cloud.md)
- [Partner exec briefing: CEO meeting with Halcyon](examples/partner-exec-briefing-halcyon-cloud.md)
- [Partnership renewal review: Ardent Procurement and Northwind Supply](examples/partnership-renewal-review-ardent.md)

## Documentation

- [How to use](docs/HOW-TO-USE.md): installing, invoking, and chaining skills
- [Partnership lifecycle](docs/partnership-lifecycle.md): which skill to use at each stage of a deal
- [Skill template](docs/SKILL_TEMPLATE.md): the format every skill follows
- [Contributing](CONTRIBUTING.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)

## Related work

- [ai-ecosystem-partnerships](https://github.com/varunk130/ai-ecosystem-partnerships): run an existing partner portfolio on evidence: scoring, tiering, co-sell account mapping, attribution, QBRs, and joint business plans
- [partner-research](https://github.com/varunk130/ai-ecosystem-partnerships/blob/main/skills/partner-research/SKILL.md): research any ISV or partner from its public site (formerly ai-partner-ecosystem-analysis, now archived)
- [ai-gtm-skill-library](https://github.com/varunk130/ai-gtm-skill-library): 37 opinionated GTM skills across the full discover to renew lifecycle
- [ai-revops](https://github.com/varunk130/ai-revops): multi-agent runtime across GTM, Partnerships, and RevOps
- [claude-code-skills](https://github.com/varunk130/claude-code-skills): 42 production-grade skills across AI UX, AI marketing, finance, product, strategy, and game theory

## License

[MIT](LICENSE)
