---
name: agreement-drafting
description: 'Turns agreed business terms into a consistent set of first-draft partnership documents: master services agreement (MSA), distribution or reseller agreement, statement of work (SOW), marketing terms and data terms, with every clause traced to a decision. Use when: draft an MSA, draft a partnership agreement, service agreement, statement of work, turn this term sheet into a contract, reseller agreement draft.'
---

# Agreement Drafting

Give the lawyers a complete, consistent first draft that says exactly what the business agreed.

## When to Use

- The term sheet is agreed and someone has to turn it into contracts
- Several documents share the same terms and must not contradict each other
- One term changed late and you need to know every document it touches

## What You'll Need

**Critical inputs (ask if not provided):**

- The agreed terms, ideally from [term-sheet-builder](../term-sheet-builder/SKILL.md)
- Your own approved clause wording or templates. Without them, produce a clause outline and leave the wording to a lawyer
- Legal names of both companies, and who signs for each

**Nice-to-have:**

- Approval limits: which terms are standard, which need approval, which are not allowed
- The product scope and launch date
- Answers already given in security questionnaires

## Process

### Step 1: Choose the documents

Use the fewest that keep different owners and different rates of change apart.

| Document | Holds | Changes |
|----------|-------|---------|
| Master services agreement (MSA) | Ownership, confidentiality, liability, length, ending | Rarely |
| Distribution or reseller agreement | Share, commitments, exclusivity, payment | At renewal |
| Statement of work (SOW) | Deliverables, dates, acceptance, support | Every project |
| Joint marketing terms | Names, logos, claims, joint budget | Every campaign |
| Data protection terms | Use of data, training, security incidents | When the law or product changes |

### Step 2: Give every term one home

List each term and the one document that owns it. Other documents refer to that clause and do not repeat it.

### Step 3: Define the words first

Agree on Models, Net Revenue, End Customer, Customer Data and Effective Date before drafting clauses that use them. Never put a right or a duty inside a definition.

### Step 4: Draft from approved wording

For each term, insert the approved clause and fill in the decided value. Where there is none, write `[For our lawyers to write: topic]`. Do not invent legal wording to fill the space.

### Step 5: Check the whole set

- Every decided term appears once, with the same number everywhere it is mentioned
- Terms work together: length against commitments, exclusivity against what sales already promised, payment timing against cash
- An order of precedence says which document wins
- Nothing renews or changes automatically unless someone chose that

### Step 6: List what still needs a decision

Show approvals still missing, blanks, and places where the business decision was unclear.

## Output Format

```markdown
## Draft agreement set: [Our company] and [Partner]
Version: [n] | Date: [date] | Based on: [term sheet version] | For review by: [lawyer]

### Where each term lives
| Term | Decided value | Document and clause | Approved by |
|------|---------------|---------------------|-------------|

### [Document name]
1. [Clause title]
   [Approved wording with the value filled in]
2. [For our lawyers to write: topic]

### Consistency check
- [Passed, or the mismatch and where it is]

### Still open
| Item | Who decides | Needed by |
|------|-------------|-----------|
```

## Guardrails

- This produces a working draft, not legal advice. A qualified lawyer reviews it before it goes to the partner.
- Never send, sign or upload a draft for signature. A named person does that.
- Never fill a missing decision with a typical market value. Leave a visible blank.
- Mark every sample clause as sample wording until the company's lawyers approve it.
- Do not reuse another partner's contract text. It may be confidential.

## Related

- [term-sheet-builder](../term-sheet-builder/SKILL.md): settles the terms this skill drafts from
- [agentic-trust-agreement](../agentic-trust-agreement/SKILL.md): adds terms for agents acting on both sides
- [contract-review](../contract-review/SKILL.md): compares the partner's changes with this draft
- [marketing-terms](../../4-go-to-market/marketing-terms/SKILL.md): turns the marketing clause into working rules
