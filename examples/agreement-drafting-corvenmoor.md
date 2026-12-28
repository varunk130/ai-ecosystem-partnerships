# Example: Agreement Drafting for Corvenmoor Labs and Tarnwick Cloud

Skill: [agreement-drafting](../skills/3-deal/agreement-drafting/SKILL.md). All companies and numbers are synthetic. The clauses are sample wording, not legal advice. This is step 9 of the [live demo](https://varunk130.github.io/ai-ecosystem-partnerships/#/step/terms).

## The prompt

> We're Corvenmoor Labs. Turn these terms into a first draft for our lawyer: Tarnwick keeps 15%, commits to $8M of sales a year, we buy $5M of computing a year, not exclusive, 2 years, 90 days' notice to leave, payment in 45 days, liability capped at 12 months of fees, no training on customer data. Our approved clause wording is attached. We have no approved wording for warranties or governing law.

## The output

```markdown
## Draft agreement set: Corvenmoor Labs and Tarnwick Cloud
Version: 1 | Date: 2027-01-25 | Based on: term sheet v1 | For review by: [name of lawyer]

### Where each term lives
| Term | Decided value | Document and clause | Approved by |
|------|---------------|---------------------|-------------|
| Liability limit | 12 months of fees | Master services agreement, 4 | Standard |
| Length | 2 years, no automatic renewal | Master services agreement, 5 | Standard |
| Notice to leave | 90 days | Master services agreement, 6 | Standard |
| Exclusivity | None | Distribution agreement, 2 | Standard |
| Tarnwick's share | 15% of net revenue | Distribution agreement, 3 | Standard |
| Payment | 45 days after month end | Distribution agreement, 4 | Standard |
| Sales commitment | $8 million a year | Distribution agreement, 5 | Standard |
| Computing commitment | $5 million a year | Distribution agreement, 6 | Standard |
| Training on customer data | Never | Data protection terms, 1 | Standard |

### Master services agreement (MSA)
1. What this covers
   This agreement sets the general terms between Corvenmoor Labs and Tarnwick Cloud. The distribution
   agreement and data protection terms are part of it. If they conflict, this agreement wins, except on
   data, where the data terms win.
2. Ownership
   Each party keeps what it owned before. Corvenmoor owns the Models and any improvement to them.
   Tarnwick owns its platform.
3. Confidential information
   Each party protects the other's confidential information as carefully as its own and uses it only for
   this partnership.
4. Limit of liability
   Each party's total liability is limited to the fees paid under this agreement in the 12 months before
   the claim.
5. Length
   This agreement lasts 2 years from its effective date. It renews only if both parties agree in writing.
6. Leaving early
   Either party may end this agreement for any reason with 90 days' written notice. Customers keep access
   for 12 months after it ends.
7. [For our lawyers to write: warranties and indemnities]
8. [For our lawyers to write: governing law and disputes]

### Distribution agreement
1. Appointment
   Corvenmoor appoints Tarnwick to offer the Models to its customers through its model catalog.
2. Exclusivity
   This agreement is not exclusive. Corvenmoor may offer the Models directly and through any other company.
3. Revenue share
   Tarnwick keeps 15% of the net revenue it collects from customers for the Models and pays the rest to
   Corvenmoor.
4. Payment
   Tarnwick will pay Corvenmoor within 45 days of the end of the month in which it bills the customer.
5. Sales commitment
   Tarnwick commits to at least $8 million of Model sales in each contract year. If it sells less, it pays
   Corvenmoor's share of the shortfall.
6. Computing commitment
   Corvenmoor will buy at least $5 million of computing capacity from Tarnwick in each contract year.

### Data protection terms
1. Training
   Neither party may use customer inputs or outputs to train or improve any model or service.

### Consistency check
- Passed: every decided term appears once, and the numbers match the term sheet.
- Flag: customers keep access for 12 months after the agreement ends, but nothing says how revenue is shared
  in those months.
- Flag: either party can leave with 90 days' notice, which weakens both yearly commitments. Say what is
  owed if someone leaves mid-year.

### Still open
| Item | Who decides | Needed by |
|------|-------------|-----------|
| Definition of net revenue: refunds, taxes, credits | Finance | Before sending |
| Revenue share after the agreement ends | Partnerships manager | Before sending |
| Commitments if someone leaves mid-year | Finance and Legal | Before sending |
| Warranties, indemnities, governing law | Legal | Before sending |
```

## What to notice

The two flags come from reading the clauses together. Each clause is fine alone. The skill raises the gap and leaves the answer to a person.
