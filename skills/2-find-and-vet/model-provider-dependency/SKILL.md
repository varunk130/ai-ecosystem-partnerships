---
name: model-provider-dependency
description: 'Assesses and reduces dependence on the foundation-model or AI API provider a product or agent is built on: an exposure map, change and deprecation risks, a portability test on your own evals, a fallback design, the contract terms that cut lock-in, and switch triggers with owners. Use when: model provider dependency, foundation model vendor, LLM vendor lock-in, model deprecation notice, model price change, multi-model fallback, switch model providers, AI supplier concentration, model provider building a competing feature.'
---

# Model Provider Dependency

Know what breaks, and how fast you can move, when the model provider your product runs on changes a model, a price, or its strategy.

## When to Use

- Your product or agent calls a third-party model, and one provider carries most of the traffic
- A provider announces a deprecation, forced upgrade, price change, rate-limit change, or new terms
- You are negotiating committed spend, capacity, or enterprise terms with a model provider
- The provider ships a feature that overlaps what you sell on top of its model
- Annual review of AI supplier concentration, or before a customer audit asks about it

## What You'll Need

**Critical inputs (ask if not provided):**

- Each provider, model, and pinned version in use, and which features or agent steps call it
- Monthly calls and spend per model
- Current terms: deprecation notice, data use, rate limits, service-level agreement (SLA), and term end date

**Nice-to-have:**

- An eval set built from your own tasks, with pass criteria
- An inventory of prompts, tool schemas, and provider-specific features you rely on
- Incident and outage history with the provider
- Customer contracts or data processing agreements (DPAs) that name a provider, sub-processor, or region

## Process

### Step 1: Map exposure

List every place a model is called. Revenue at risk is what stops working, not what the calls cost.

| Feature or agent step | Provider | Model and version | Share of calls | Revenue at risk | Visible to customers if it fails? | Alternate tested? |
|-----------------------|----------|-------------------|----------------|-----------------|-----------------------------------|-------------------|
| Clause extraction | Corvenmoor Labs | corvenmoor-3 (pinned) | 70% | Core product | Yes | No |

### Step 2: Rate the change risks

| Risk | Early signal | What breaks |
|------|-------------|-------------|
| Deprecation or forced upgrade | Deprecation notice, new default model | Prompts tuned to the old model, eval scores |
| Behavior change on the same name | Unpinned alias, eval drift with no code change | Output format, tool-call reliability |
| Price change | Pricing page or renewal quote | Gross margin per task |
| Capacity or rate limits | Throttling at peak, waitlists for new models | Latency, failed agent runs |
| Terms change | Updated data-use or acceptable-use policy | Customer commitments on training and residency |
| Outage | Status history, incident reports | Every dependent feature at once |
| Provider moves up the stack | Launches, roadmap talks, hiring | Your differentiation and the partnership itself |

Rate each high, medium, or low on likelihood over the next 12 months and on impact, with one line of evidence.

### Step 3: Test portability on your own evals

Run the eval set against one or two alternates: another provider, or an open-weight model you host. Public benchmark scores are not your tasks.

| Alternate | Eval pass rate vs current | p95 latency | Cost per task | Rework needed | Data terms allow customer data? |
|-----------|---------------------------|-------------|---------------|---------------|-------------------------------|

### Step 4: Design the fallback

| Tier | Meaning | Fits |
|------|---------|------|
| Hot | Routed automatically on error or timeout | Customer-visible steps with a passing alternate |
| Warm | Tested; switch by config within a day | Most production steps |
| Cold | Documented and evaluated once; weeks to switch | Low-revenue or internal steps |

Whatever the tier: pin model versions, call providers through one internal interface, keep the eval set current, and list provider-specific features (structured output, tool calling, long context) that an alternate must match.

### Step 5: Negotiate the terms that cut lock-in

| Term | Ask | Why |
|------|-----|-----|
| Deprecation notice | At least 6-12 months, with old and new versions running in parallel | Time to re-tune and re-evaluate |
| Version pinning | Named versions stay stable; changes ship as new versions | Stops silent behavior change |
| Price protection | Caps on increases over the term | Protects margin per task |
| Capacity | Committed throughput for your peak, in writing | Prevents throttling at launch |
| Data use | No training on your inputs or outputs; retention stated | Your customer commitments depend on it |
| Change notice | Notice of safety-filter or policy changes that alter outputs | Avoids surprise refusals in production |
| Roadmap notice | Notice before launching a feature in your category | Time to adjust the partnership |
| Exit assistance | Data return, deletion certificate, overlap period at term end | Makes switching a plan, not an incident |

### Step 6: Set switch triggers and owners

Name the events that start a review or a switch, and who decides. Examples: eval pass rate drops more than 3 points, a price rise above 15%, a deprecation notice shorter than 6 months, an outage over 4 hours in a quarter, or the provider launching a competing feature.

## Output Format

```markdown
## Model Provider Dependency Plan: [product], [date]
Providers in scope: [list] | Owner: [name] | Next review: [date]

**Overall exposure:** [High / Medium / Low] - [one sentence on the biggest single point of failure]

### Exposure map
| Feature or agent step | Provider | Model and version | Share of calls | Revenue at risk | Customer-visible | Alternate tested |

### Risk register
| Risk | Likelihood | Impact | Evidence | Mitigation | Owner |

### Portability results
| Alternate | Eval pass rate vs current | p95 latency | Cost per task | Rework | Data terms OK |

### Fallback design
| Feature or agent step | Tier | Alternate | Ready by |

### Terms to negotiate
| Term | Current | Ask | Mark (must-have / tradeable) |

### Switch triggers
| Trigger | Threshold | Decision owner | Action |

### Decision needed
[e.g. fund warm fallback for clause extraction by [date]; approve renewal ask list]
```

## Guardrails

- Do not quote provider prices, rate limits, deprecation dates, or terms from memory. Check the provider's current documentation and your contract.
- Never call an alternate a drop-in replacement without running your own eval set on it.
- Route customer data to an alternate provider only where customer contracts, DPAs, and residency commitments allow it. Check before enabling a hot fallback.
- A second provider costs engineering time and eval upkeep. Recommend it where exposure justifies the cost, not by default.
- This is not legal or procurement advice; counsel and procurement own the contract terms.
- Synthetic examples only.

## Related

- [partner-due-diligence](../partner-due-diligence/SKILL.md): the AI-specific checks before you first commit to a provider
- [ecosystem-landscape-map](../../1-strategy/ecosystem-landscape-map/SKILL.md): a provider can be both your supplier and a distribution channel; the map flags the coopetition
- [term-sheet-builder](../../3-deal/term-sheet-builder/SKILL.md): carry the lock-in terms into the deal
- [agentic-trust-agreement](../../3-deal/agentic-trust-agreement/SKILL.md): model change notice and eval evidence when the model drives an agent acting in a partner's systems
- [partnership-renewal-review](../../5-operate/partnership-renewal-review/SKILL.md): revisit the plan before the provider contract renews
