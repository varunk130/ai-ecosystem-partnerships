# Example: Agentic Trust Agreement for a Procurement Agent

Skill: [agentic-trust-agreement](../skills/3-deal/agentic-trust-agreement/SKILL.md). All companies and numbers are synthetic.

## The prompt

> Ardenfell Procurement runs a purchasing agent for its enterprise customers. Pellfen Supply wants Ardenfell's agent to place and track orders directly in the Forecastlark supplier portal instead of emailing PDFs. The agent would read the catalog and prices, create purchase orders, and check order status. Draft the trust terms we need before turning this on.

## The output

```markdown
# Agentic Trust Agreement: Ardenfell Procurement x Pellfen Supply
Agents in scope: Ardenfell purchasing agent v3 | Systems: Forecastlark supplier portal (catalog,
orders, order status APIs) | Status: draft for security and legal review

## Permitted actions
| Action | Allowed | Limit | Human approval |
|--------|---------|-------|----------------|
| Read catalog and contract prices | Yes | Customer's contracted items only | No |
| Create purchase order | Yes | Up to $25K per order, $100K per day per customer | Above limit: customer buyer approves |
| Cancel purchase order | Yes | Within 2 hours of creation, before fulfilment | No |
| Change shipping address | No | - | - |
| Modify prices or terms | No | - | - |
| Anything not listed | No | Denied by default | - |

## Responsibilities matrix
| Area | Us (Ardenfell) | Partner (Forecastlark) | Joint | Accountable |
|------|-------------|---------------------|-------|-------------|
| Permitted action list | Propose | Enforce in API scopes | Approve | Forecastlark |
| Agent identity and credentials | Request per-customer credentials | Issue and scope them | | Forecastlark |
| Credential revocation | Revoke on customer offboarding | Revoke on misuse within 15 min | Test quarterly | Forecastlark |
| Data flows and retention | Keep order data 7 years for customer audit | Keep agent logs 1 year | | Ardenfell |
| Training-use restrictions | No Forecastlark pricing used to train models | No customer order data used to train models | | Ardenfell |
| Human approval enforcement | Route over-limit orders to the customer buyer | Reject over-limit orders without an approval token | | Forecastlark (hard stop) |
| Audit log storage and access | Log every agent decision with reason | Log every API call | Shared read access | Ardenfell |
| Incident detection | Monitor agent behavior and error rates | Monitor API anomalies | | Ardenfell |
| Agent pause / kill switch | Pause per customer | Block agent credentials | Either side acts without notice | Forecastlark |
| Customer notification | Notify affected customers within 24 hours | Provide incident details within 12 hours | | Ardenfell |
| Model/version change notice | 30 days notice of agent model changes | 30 days notice of API changes | | Ardenfell |
| Evaluation evidence | Share order-accuracy evals quarterly | Share API reliability metrics | Review together | Ardenfell |

## Readiness checklist
- [x] Every agent action listed; unlisted actions denied
- [x] Each agent has its own identity and scoped credentials
- [ ] Revocation tested end to end
- [x] Data retention and training use agreed in writing
- [ ] Approval thresholds enforced in code, not policy alone
- [ ] Shared audit log live and inspectable by both sides
- [x] Incident runbook with named contacts and notice windows
- [x] Model change notice period agreed: 30 days
- [ ] Baseline evaluation evidence exchanged
- [ ] Security and legal sign-off recorded

## Open issues
| Issue | Owner | Due |
|-------|-------|-----|
| Forecastlark API cannot yet reject over-limit orders without an approval token | Forecastlark platform team | 2026-12-15 |
| Shared audit log format not agreed | Both security leads | 2026-12-01 |
| Revocation drill not yet run | Ardenfell security | 2026-12-08 |
```

## What to do next

Do not switch the agent on until the open issues close and both security and legal sign-offs are recorded. The approval-token check is the gate: until Forecastlark enforces it, the spending limit exists only in policy.
