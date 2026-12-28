# Example: Model Provider Dependency for Contractlark AI

Skill: [model-provider-dependency](../skills/2-find-and-vet/model-provider-dependency/SKILL.md). All companies and numbers are synthetic.

## The prompt

> We're Contractlark AI. Every step of our contract-review agent runs on Corvenmoor Labs' corvenmoor-3 model, pinned. We run about 80,000 reviews a month at roughly $0.60 each, so about $48K a month. On 2026-11-20 Corvenmoor gave notice that corvenmoor-3 retires on 2027-03-31; its successor, corvenmoor-4, lists 20% higher per review. Corvenmoor also ships a clause summarizer in its own assistant, and we list in their connector directory. We ran our 400-contract eval set against corvenmoor-4, Sablefen Labs' sablefen-2, and an open-weight model we could host on Tarnwick Cloud. Our contract with Corvenmoor renews 2027-06-30. Build the dependency plan.

## The output

```markdown
## Model Provider Dependency Plan: Contractlark contract-review agent, 2026-12-04
Providers in scope: Corvenmoor Labs (current), Sablefen Labs and self-hosted open-weight (alternates) |
Owner: Vice President of Engineering, with Head of Partnerships | Next review: 2027-03-01

**Overall exposure:** High - one provider serves 100% of calls, the current model retires in
under four months, and the same provider ships an overlapping feature.

### Exposure map
| Feature or agent step | Provider | Model and version | Share of calls | Revenue at risk | Customer-visible | Alternate tested |
|-----------------------|----------|-------------------|----------------|-----------------|------------------|------------------|
| Extract clauses | Corvenmoor Labs | corvenmoor-3 (pinned) | 35% | Core: every review | Yes | Yes, 2026-12-02 |
| Flag risky terms | Corvenmoor Labs | corvenmoor-3 (pinned) | 30% | Core: every review | Yes | Yes, 2026-12-02 |
| Compare to playbook | Corvenmoor Labs | corvenmoor-3 (pinned) | 25% | Enterprise tier | Yes | Yes, 2026-12-02 |
| Summarize for approver | Corvenmoor Labs | corvenmoor-3 (pinned) | 10% | Low; nice-to-have | Yes | No |

### Risk register
| Risk | Likelihood | Impact | Evidence | Mitigation | Owner |
|------|-----------|--------|----------|------------|-------|
| Deprecation | High | High | Retirement notice: 2026-11-20 for 2027-03-31, about 4 months | Re-tune for corvenmoor-4 now; ask for parallel running to 2027-06-30 | Vice President of Engineering |
| Price change | High | Medium | corvenmoor-4 list is 20% higher: $0.72 vs $0.60 per review, about $9.6K more a month | Price cap in the renewal; warm fallback as leverage | Head of Partnerships |
| Provider moves up the stack | Medium | High | Clause summarizer shipped in Corvenmoor's assistant; job posts for "legal workflows" | Roadmap-notice clause; win on playbook comparison, which Corvenmoor lacks | Head of Partnerships |
| Outage | Medium | High | Two incidents over 2 hours in 2026, one at quarter end | Warm fallback for the two core steps | Platform eng |
| Terms change | Low | High | Current terms: no training on inputs or outputs | Keep the no-training term as a must-have at renewal | Counsel |
| Capacity | Low | Medium | No throttling seen at 80,000 reviews a month | Committed throughput for a 2x peak in the renewal | Platform eng |

### Portability results
400-contract eval set; a review passes when every extracted clause and risk flag matches the
reviewer's answer. corvenmoor-3 baseline: 376/400 = 94.0%, p95 6.2s, $0.60 per review.
| Alternate | Eval pass rate vs current | p95 latency | Cost per review | Rework | Data terms OK |
|-----------|---------------------------|-------------|-----------------|--------|---------------|
| corvenmoor-4 | 372/400 = 93.0% (-1.0 pt) | 5.8s | $0.72 | 1 week: prompt re-tune | Yes, same contract |
| sablefen-2 (Sablefen Labs) | 364/400 = 91.0% (-3.0 pts) | 7.4s | $0.55 | 3 weeks: tool schemas and output parser | Yes: data processing agreement (DPA) has no-training term, US and EU regions |
| Open-weight on Tarnwick Cloud | 340/400 = 85.0% (-9.0 pts) | 9.0s | $0.41 plus one engineer to run it | 8 weeks, plus fine-tuning | Yes: data stays in our account |

### Fallback design
| Feature or agent step | Tier | Alternate | Ready by |
|-----------------------|------|-----------|----------|
| Extract clauses | Warm | sablefen-2 | 2027-01-31 |
| Flag risky terms | Warm | sablefen-2 | 2027-01-31 |
| Compare to playbook | Warm | sablefen-2 | 2027-02-28 |
| Summarize for approver | Cold | sablefen-2, documented only | 2027-03-31 |
Not Hot: sablefen-2 is 3 points below the current pass rate, and six enterprise customers
must approve Sablefen Labs as a sub-processor before their data can be routed to it.

### Terms to negotiate (Corvenmoor renewal, 2027-06-30)
| Term | Current | Ask | Mark (must-have / tradeable) |
|------|---------|-----|------------------------------|
| Deprecation notice | 131 days (this notice) | 12 months, with old and new versions in parallel for 3 months | Must-have |
| Version pinning | Pinned versions until retired | Keep; changes ship only as new versions | Must-have |
| Price protection | None | corvenmoor-4 at the corvenmoor-3 price through 2027; increases capped at 10% a year | Tradeable for a 2-year term |
| Capacity | Best effort | Committed throughput for 2x current peak | Tradeable |
| Data use | No training on inputs or outputs | Keep | Must-have |
| Roadmap notice | None | 6 months before a contract-review feature beyond summaries | Must-have |
| Exit assistance | None | 90-day overlap and deletion certificate at term end | Tradeable |

### Switch triggers
| Trigger | Threshold | Decision owner | Action |
|---------|-----------|----------------|--------|
| Eval drift | Pass rate more than 3 points below 94.0% | Vice President of Engineering | Move affected steps to the warm alternate |
| Price | Effective increase above 15% | Chief Financial Officer | Open a provider switch review |
| Deprecation | Notice under 6 months | Vice President of Engineering | Start re-tune and alternate eval the same week |
| Outage | Over 4 hours in a quarter | Platform eng | Promote core steps to Hot once sub-processor approvals are in |
| Competing feature | Corvenmoor ships risk flagging or playbook comparison | CEO | Re-run the ecosystem map; reconsider the connector listing |

### Decision needed
Fund 3 engineer-weeks for a sablefen-2 warm fallback on the three core steps by 2027-02-28, start
sub-processor approvals with the six enterprise customers, and approve the Corvenmoor renewal ask
list above.
```

## What to do next

Two triggers have already fired: the notice of about 4 months is under 6, and corvenmoor-4 is 20% more
per review. The re-tune for corvenmoor-4 and the sablefen-2 fallback both start this week, so the
renewal talk with Corvenmoor happens with a working alternative in hand.

Carry the must-have terms into [term-sheet-builder](../skills/3-deal/term-sheet-builder/SKILL.md) for the renewal, and re-check Corvenmoor's tier and stance in the [ecosystem landscape map](ecosystem-landscape-map-contractlark-ai.md), since it is now both a supplier and a channel.
