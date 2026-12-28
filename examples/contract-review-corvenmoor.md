# Example: Contract Review of Tarnwick Cloud's Draft

Skill: [contract-review](../skills/3-deal/contract-review/SKILL.md). All companies and numbers are synthetic. This is step 10 of the [live demo](https://varunk130.github.io/ai-ecosystem-partnerships/#/step/contract).

## The prompt

> We're Corvenmoor Labs. We proposed a non-exclusive two-year agreement at a 15% share, with an $8M sales commitment, a $5M computing commitment, liability capped at 12 months of fees and no training on customer data. Tarnwick sent back its own draft. Here are six of its clauses. Our limits: share up to 20%, liability up to 24 months of fees, term up to 3 years. Never exclusive, never training. What do I tell our lawyer?

## The output

```markdown
## Contract review: Model Distribution Agreement, Tarnwick draft 1, 2027-02-01
Reviewed against: our proposal v1 | For: [name of lawyer] | Not read: the other clauses and all schedules

**In short:** a definition lets Tarnwick use our customers' prompts, we would be locked to one cloud, and
the liability cap protects Tarnwick but not us.

| Clause | What it says (quoted) | What it means for us | Our position | Grade | Who decides |
|--------|-----------------------|----------------------|--------------|-------|-------------|
| 1.4 | "including prompts and completions, which Tarnwick may use to provide and improve its products" | They may learn from our customers' data | Never | Outside limits | Security |
| 2.1 | "Corvenmoor shall not make the Models available through any other cloud service provider" | One cloud only | Not exclusive | Outside limits | Chief executive |
| 3.1 | "Tarnwick shall retain twenty-five percent (25%) of Net Revenue" | 10 points more than we proposed | 15% | Outside limits | Finance |
| 3.4 | "makes no minimum sales commitment" | They can list us and never sell | $8M a year | Outside limits | Partnerships manager |
| 10.1 | "The limitations in this Section shall not apply to Corvenmoor." | We have no cap. They do | 12 months of fees | Outside limits | Legal |
| 12.1 | "initial term of five (5) years ... shall automatically renew for successive two-year terms" | Five years, then two more unless we act | 2 years, renewal in writing | Outside limits | Legal |

### Hidden or easy to miss
- 1.4 is a definition, so it is easy to skip. It is the only place this right appears in what I read.
- 10.1 starts with a cap for both sides. The next sentence removes ours.
- 12.1 does not say how much notice stops the renewal.

### Missing from the draft
- A clause that forbids training on customer data
- What happens to the computing commitment if sales are low

### Reply to the partner (for a lawyer to check)
| Clause | Requested wording | Reason we will share |
|--------|-------------------|----------------------|
| 1.4 | "Neither party may use customer inputs or outputs to train or improve any model or service." | We promise every customer this. Your answers to our questions said the same. |
| 10.1 | "Each party's total liability is limited to the fees paid under this agreement in the 12 months before the claim." | The limit should protect both companies equally. |
| 12.1 | "It renews only if both parties agree in writing." | Prices and models change quickly, so both sides should choose to renew. |

Take 2.1, 3.1, 3.4 and the length in 12.1 to the negotiation together. They trade against each other.

### Internal only
| Clause | Fallback | Approver |
|--------|----------|----------|
| 3.1 | Up to 20% | Finance |
| 10.1 | 24 months of fees, for both sides | Legal |
| 12.1 | 3 years | Legal |
| 1.4, 2.1 | None | |
```

## What to notice

Tarnwick told us in writing that it never trains on customer data. The contract says otherwise. The review uses the earlier answer as the reason, which is easier to accept than a complaint.
