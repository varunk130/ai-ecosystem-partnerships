# Example: Partner Pricing for Corvenmoor on Tarnwick Cloud

Skill: [partner-pricing](../skills/3-deal/partner-pricing/SKILL.md). All companies and numbers are synthetic. This is step 7 of the [live demo](https://varunk130.github.io/ai-ecosystem-partnerships/#/step/price).

## The prompt

> Price our models for Tarnwick Cloud. Direct list price per million tokens: Swift $0.50 in and $2.50 out, Core $3 in and $15 out. Running them costs 38% of list price. Tarnwick keeps 15% on deals it brings and 7.5% on deals we bring, and we expect 60% and 40% of sales from each. Two large customers want to use money they have already committed to Tarnwick. Sellers can give 10% alone. Show me 10%, 20% and 30%.

## The output

```markdown
## Partner pricing: Corvenmoor models through Tarnwick Cloud, 2027-01-11

**Way to charge:** Pay for use, with a yearly option, because two large customers have committed budgets and smaller teams want to start without one
**Partner price:** Same as direct
**Largest discount without approval:** 10% for a one-year commitment

### Price list
| Product | Unit | Direct | Through partner |
|---------|------|--------|-----------------|
| Swift | 1 million tokens in / out | $0.50 / $2.50 | $0.50 / $2.50 |
| Core | 1 million tokens in / out | $3.00 / $15.00 | $3.00 / $15.00 |

### What a discount costs (for each $100 at list price)
| Discount | Left for us | Extra use to break even | Who approves |
|----------|-------------|-------------------------|--------------|
| None | $50 | | Nobody |
| 10% | $41 | 21% | Seller |
| 20% | $32 | 54% | Finance |
| 30% | $24 | 112% | Finance |

### First year
| Case | Sales at list price | Left for us |
|------|---------------------|-------------|
| Slow | [blank] | [blank] |
| Expected | [blank] | [blank] |
| Strong | [blank] | [blank] |

### Assumptions
- Tarnwick keeps 12% on average: 60% of sales at 15% and 40% at 7.5%
- Running cost follows use, so a discount does not reduce it
- No best-price promise exists in other contracts: [blank, legal to confirm]
```

## What to notice

- A 20% discount sounds modest. The customer has to use 54% more before we are back where we started.
- The skill leaves the first year blank because the prompt has no sales estimate.
