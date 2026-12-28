---
name: partner-pricing
description: 'Sets prices for a product sold through a partner: compares ways to charge, checks the price against your direct price, works out what each discount really costs, and sets who may approve one. Use when: price this for a partner, partner pricing, marketplace pricing, usage-based pricing, how big a discount can we give, committed-use discount, should the partner price match our direct price, break-even on a discount.'
---

# Partner Pricing

Set a price the partner can sell, the customer can predict and your company can afford.

## When to Use

- You are about to sell through a cloud provider, marketplace or reseller
- The partner asks who owns pricing, or asks for a discount
- Usage-based costs mean a popular product can still lose money

## What You'll Need

**Critical inputs (ask if not provided):**

- Your direct list price and what one unit costs you to serve
- The partner's share or fee, for deals it brings and deals you bring
- How the target customers buy today: pay as they go, yearly, or per person

**Nice-to-have:**

- Discounts already given to direct customers
- Any best-price promise in an existing contract
- The marketplace's supported billing options

## Process

### Step 1: Compare ways to charge

| Way to charge | Works when | Watch for |
|---------------|------------|-----------|
| Pay for use | Customers start small and usage varies | Revenue moves every month |
| Pay for use, with a yearly option | Large customers have a budget to commit | Discounts need a limit and an owner |
| Price per person | One person uses it in a predictable way | Heavy users can cost more than they pay |

Test each one against real customer jobs. Drop any that fits none of them.

### Step 2: Decide whether the partner price matches direct

Start with the same price. If you charge more through the partner, write the reason down and expect buyers to compare. Check every contract for a best-price clause before choosing either.

### Step 3: Work out what a discount costs

For $100 at list price, with running cost R and partner share S:

- Left at list price: `100 x (1 - S) - R`
- Left after discount D: `100 x (1 - S) x (1 - D) - R`
- Extra use needed to break even: `left at list / left after discount - 1`

Running cost follows use, not price, so it does not shrink with the discount. If the second line is zero or less, no amount of extra use pays the discount back.

### Step 4: Set limits and owners

State the largest discount a seller can give alone, who approves more, and what the customer gives in return, such as a yearly commitment.

### Step 5: Check the whole first year

Run a slow, expected and strong year. Show the assumptions next to the result.

## Output Format

```markdown
## Partner pricing: [product] through [partner], [date]

**Way to charge:** [choice], because [reason]
**Partner price:** [same as direct, or different with a reason]
**Largest discount without approval:** [x]% for [what the customer commits to]

### Price list
| Product | Unit | Direct | Through partner |
|---------|------|--------|-----------------|

### What a discount costs (for each $100 at list price)
| Discount | Left for us | Extra use to break even | Who approves |
|----------|-------------|-------------------------|--------------|

### First year
| Case | Sales at list price | Left for us |
|------|---------------------|-------------|

### Assumptions
- [assumption, and where it came from]
```

## Guardrails

- Finance owns the final price. This skill prepares options and never changes a live price.
- Never show the partner your running cost or margin.
- Do not discuss resale prices with competing partners. Ask a lawyer before you set or suggest what a reseller charges.
- Mark every assumption. A break-even is arithmetic, not a forecast that customers will use more.

## Related

- [model-and-toolkit-plan](../../4-go-to-market/model-and-toolkit-plan/SKILL.md): which models the price list covers
- [deal-structure-designer](../deal-structure-designer/SKILL.md): how the revenue is split
- [cloud-marketplace-gtm](../../4-go-to-market/cloud-marketplace-gtm/SKILL.md): loading prices into a marketplace
- [negotiation-prep](../negotiation-prep/SKILL.md): when the partner asks for a better price
