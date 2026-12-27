# PartnerFit

**AI agents that find the right partner for every B2B deal, and agree terms directly with that partner's own agent.**

![PartnerFit case study](docs/case-study.png)

## In one minute

| | |
|---|---|
| **Problem** | Sellers often pick partners by territory, and confirming fit, capacity, and terms takes days of email between companies. |
| **Opportunity** | Software sold through cloud marketplaces grows from $16B to **$85B by 2028**, more than half of it through partners ([Canalys](https://canalys.com/newsroom/hyperscaler-cloud-marketplace)). |
| **Solution** | A team of six AI agents researches the deal, picks the partner that removes the blocker, confirms with the partner's own agent, prices the deal, and writes the plan. |
| **What the demo shows** | One run goes from a deal to a chosen partner, agreed terms, a co-sell plan and an intro email, with every step visible. |
| **What it doesn't show** | That partner matching raises win rates. The rates in the app (21% with no partner, 25% with a poor fit, 41% with a good fit) are assumptions typed into [`src/lib/history.ts`](src/lib/history.ts). The $1.3M lift follows from them. |

## Executive summary

- **Why we built it.** Partner selling is moving onto cloud marketplaces, and companies are starting to expose their own AI agents. That makes it possible to automate the slowest part of a co-sell deal: finding the right partner and getting them committed.
- **What we built.** Six specialist agents for the seller, plus an agent for each partner company. Our negotiator agent talks directly to the partner's agent. The partner sees a deal size band, never the amount, and its tools read only its own account records.
- **Why it matters.** It picks the partner by what blocks the deal instead of by territory, and turns the back-and-forth into one run with a written plan. Testing whether that wins more deals needs real deal history.
- **What it demonstrates.** Agents from two companies can work a deal with an audit trail: figures come from tools, every step is in the trace, and the playbooks are plain files the business owns. Both sides run inside one app here, so this shows the data rules, not a security boundary between real companies.

## How it works

**Research → Match → Confirm with the partner's agent → Price → Deliver.** Each company's agent uses only its own data. Every agent follows a short written playbook (a "skill") that the business owns. Every step is visible in a live trace.

![Agents working a deal](docs/agent-network.png)

## See it

```bash
npm install
npm run dev
```

Open the app and click through four tabs: **Case study** (the story), **Agent network** (live demo), **Use cases**, and **Impact**.

It runs offline on sample data, using scripted agent decisions and real tool calls. Add `ANTHROPIC_API_KEY` to run the same agents live on Claude.

---

<sub>Built with React and TypeScript, a custom agent runtime with Agent Skills and agent-to-agent messaging, and the Anthropic API for live mode. All companies and figures in the demo are fictional. MIT license.</sub>
