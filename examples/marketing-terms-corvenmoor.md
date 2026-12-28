# Example: Marketing Terms for the Corvenmoor and Tarnwick Launch

Skill: [marketing-terms](../skills/4-go-to-market/marketing-terms/SKILL.md). All companies and numbers are synthetic. This is step 10 of the [live demo](https://varunk130.github.io/ai-ecosystem-partnerships/#/step/launch).

## The prompt

> We're Corvenmoor Labs. We launch on Tarnwick Cloud on Tuesday 2027-04-13. The signed terms: the other company approves any use of its name within 5 working days, or it counts as approved. The agreement is not exclusive. Neither side trains on customer data. We put in $500K a year for joint marketing, against a plan both sides approve. Check this announcement. We have no benchmark report and no written permission from any customer.

## The output

```markdown
## Marketing rules: Corvenmoor Labs and Tarnwick Cloud
| Topic | Rule | Source clause |
|-------|------|---------------|
| Names and logos | Written approval before each new use | Joint marketing terms |
| Approval | 5 working days. Silence counts as yes, but we confirm in writing for the launch | Joint marketing terms |
| Claims | Comparisons need published evidence that both companies checked | Not in the agreement. Suggested rule |
| Customer names | Written permission from the customer for each use | Not in the agreement. Suggested rule |
| Joint budget | $500,000 a year, spent only on a plan both sides approve | Joint marketing terms |

## Copy check: launch announcement
| # | Line | Result | Why | Suggested line |
|---|------|--------|-----|----------------|
| 1 | Corvenmoor's models are now available on Tarnwick Cloud. | Pass on April 13 | True only once the listing is live | |
| 2 | It is the most accurate AI on any cloud. | Fail | A comparison with no published evidence | Teams can compare it with other models in Tarnwick's own test tool. |
| 3 | Customers can pay for it from money they have already committed to Tarnwick. | Pass | Tarnwick confirmed it in writing | |
| 4 | It is available exclusively on Tarnwick Cloud. | Fail | The agreement is not exclusive | Tarnwick customers can use it inside their existing private network. |
| 5 | Dovemarsh Bank has already cut review time by 40%. | Fail | No customer permission, and no source for the number | Banks and insurers can keep a full log of every request. |
| 6 | Customer data is never used to train models. | Pass | Matches the data terms and our security answers | |

Ready: 3 of 6 | Send to Tarnwick by: 2027-04-05

### Evidence to attach
- Line 3: Tarnwick's written answer on committed spend
- Line 6: Data protection terms, clause 1
- Suggested lines 2, 4 and 5: product manager confirms each feature is in the first release
```

## What to notice

- Five working days before April 13 is April 6. The skill gives April 5 to leave a day for one correction.
- The replacements describe features, and the product manager still has to confirm that each one ships. A safer sentence can also be wrong.
