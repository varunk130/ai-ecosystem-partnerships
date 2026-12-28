# Example: RFI Response from Corvenmoor Labs to Tarnwick Cloud

Skill: [rfi-response](../skills/3-deal/rfi-response/SKILL.md). All companies and numbers are synthetic. This is step 4 of the [live demo](https://varunk130.github.io/ai-ecosystem-partnerships/#/step/questions).

## The prompt

> We're Corvenmoor Labs, an AI model company. Tarnwick Cloud's security team sent eight questions and will not go further without answers. We promised them by 2027-01-22. Today is 2027-01-11. Here are the questions and our approved answers, with sources and the date each was last checked. Our age limit is 180 days. The Security lead sends the final version.

## The output

```markdown
## Response to Tarnwick Cloud: security questions
Due: 2027-01-22 | Sent by: Security lead | Status: 5 ready, 1 old, 1 partial, 1 missing

| # | Question | Draft answer | Status | Source and date | Owner |
|---|----------|--------------|--------|-----------------|-------|
| 1 | Do you train on customer inputs or outputs? | No. We never train our models on customer inputs or outputs. | Ready | Customer data policy, section 2 (2026-11-20) | Privacy lead |
| 2 | How long do you keep prompts and responses? | Inputs and outputs are deleted within 30 days. Customers can ask for none to be kept. | Ready | Customer data policy, section 4 (2026-11-20) | Privacy lead |
| 3 | Is customer data encrypted in transit and at rest? | Yes. TLS 1.2 or newer in transit and AES-256 at rest. | Ready | Security overview, page 3 (2026-10-02) | Security lead |
| 4 | Has an independent auditor certified your security controls? | An independent auditor tests our controls every year (System and Organization Controls 2, Type 2). We share the report under a confidentiality agreement. | Ready | Audit report (2026-09-14) | Security lead |
| 5 | When did an outside firm last run a penetration attack test? | [no draft: last checked 280 days ago] | Old | Test summary (2026-04-06) | Security lead |
| 6 | What availability do you commit to? | Our target is 99.9% availability each month. Past months are on our public status page. | Partial | Service description (2026-12-01) | Product manager |
| 7 | How much notice do customers get before an old model is retired? | At least 6 months. | Ready | Model lifecycle policy (2026-12-01) | Product manager |
| 8 | Can customers choose to process requests only in Europe? | [no draft: no approved source] | Missing | None | Product manager |

### Needs a person
| Question | Owner | Why we cannot answer yet | Needed by |
|----------|-------|--------------------------|-----------|
| 5 | Security lead | The saved answer says March 2026. Tests run twice a year, so a newer one should exist. | 2027-01-15 |
| 6 | Product manager, then Legal | They asked for a commitment. Our source gives a target. | 2027-01-15 |
| 8 | Product manager | Nothing approved covers processing location. | 2027-01-15 |

### Conflicts
- None between these answers. Question 1 must match the data clause in the distribution agreement, which is not drafted yet.

### Add to the approved answers
- Questions 5 and 8, once their owners approve them
- Correct the wording in question 4 if Tarnwick needs the word "certified". This audit is a report, not a certificate.
```

## What to notice

- Question 6 looks answered. The skill marks it partial because a target is weaker than the commitment Tarnwick asked for.
- Question 8 has no draft at all, even though a hopeful "yes" would be easy to write.
