# Example: Model and Toolkit Plan for Corvenmoor on Tarnwick Cloud

Skill: [model-and-toolkit-plan](../skills/4-go-to-market/model-and-toolkit-plan/SKILL.md). All companies and numbers are synthetic. This is step 4 of the [live demo](https://varunk130.github.io/ai-ecosystem-partnerships/#/step/models).

## The prompt

> We're Corvenmoor Labs, launching on Tarnwick Cloud on 2027-04-13. We have three models: Swift (0.6 seconds), Core (1.8) and Deep (7). Each needs 2 weeks of checks on Tarnwick and we have 4. Four customers are waiting. Dovemarsh Bank, loan files, 92% right within 10 seconds: Swift 81%, Core 94%, Deep 96%. Granitefell Energy, maintenance reports, 90% within 3 seconds: 84, 92, 93. Everwend Retail, shopper questions, 85% within 1 second: 88, 93, 94. Ironmarsh Insurance, disputed claims, 95% within 30 seconds: 72, 90, 96. Yearly cost on the best fit is $2.4M, $1.8M, $1.5M and $1.3M. The toolkit team has 8 weeks: SDK 3, data connector 3, model test kit 2, starter projects 2, agent kit 5. Requests: SDK three customers, connector two, test kit two, starter one, agent kit none.

## The output

```markdown
## Model and toolkit plan: Corvenmoor Labs on Tarnwick Cloud, launch 2027-04-13

**Launch models:** Swift and Core | **Later:** Deep, because a third model needs 2 more weeks of checks
**Launch toolkits:** SDK, data connector, model test kit | **Time used:** 8 of 8 weeks

### Jobs and models
| Job | Customer | Needs | Swift | Core | Deep | Pick | Cost a year |
|-----|----------|-------|-------|------|------|------|-------------|
| Loan files | Dovemarsh Bank | 92%, 10 seconds | 81%, fails | 94%, passes | 96%, passes | Core | $2.4M |
| Maintenance reports | Granitefell Energy | 90%, 3 seconds | 84%, fails | 92%, passes | 93%, too slow | Core | $1.8M |
| Shopper questions | Everwend Retail | 85%, 1 second | 88%, passes | 93%, too slow | 94%, too slow | Swift | $1.5M |
| Disputed claims | Ironmarsh Insurance | 95%, 30 seconds | 72%, fails | 90%, fails | 96%, passes | Deep | $1.3M |

### Customers who have to wait
- Ironmarsh Insurance: only Deep is accurate enough. Give them a date for the second release: [blank, product manager to set]

### Toolkits
| Toolkit | Weeks | Asked for by | Decision |
|---------|-------|--------------|----------|
| SDK | 3 | 3 customers | Launch |
| Data connector | 3 | 2 customers | Launch |
| Model test kit | 2 | 2 customers | Launch |
| Starter projects | 2 | 1 customer | Second release |
| Agent building kit | 5 | None | Wait until a customer asks |

### Not tested
- The number of examples behind each percentage: [blank]
- Speed when many customers use the models at once
```

## What to notice

- Deep has the best accuracy on every job, and it is the right choice for only one.
- The agent kit would make the best announcement. Nobody has asked for it, so it waits.
