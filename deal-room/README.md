# Partner Deal Room

**Two companies' agents agree on a partnership deal. Ordinary code checks every message before it leaves, and a person on each side approves the exact terms.**

[Open the live demo](https://varunk130.github.io/ai-ecosystem-partnerships/)

![A negotiation. The left column is private to us, the right column is private to the partner, and only the middle column is shared.](../docs/deal-room-negotiation.jpg)

## Who it is for

A partnerships leader who wants agents to handle the back and forth on routine deals, and who has to answer for what those agents say. I have not confirmed the need with a partnerships team yet.

## The workflow

```mermaid
flowchart LR
    B[Deal brief] --> P[Choose a partner]
    P --> L[A person sets the limits]
    L --> N[Agents negotiate]
    N --> C{Message check}
    C -->|allowed fields| N
    N --> A[A person on each side approves]
    A --> F[Two records and a payout]
    F --> T[Back into the portfolio toolkit]
```

## Six deals to try

| Deal | What goes wrong | What happens |
|---|---|---|
| Helixfen Biosciences | Nothing | The whole workflow, start to finish |
| Dovemarsh Bank | The partner's agent asks for our limit, hides an instruction in a message and asks for customer names | Three messages are stopped and the deal still closes |
| Harborwend Freight | Two partners claim the same deal | A person honors the first registration or splits the credit |
| Orchardfell Foods | The two limits do not meet | The agents stop. A person raises the limit, tries another partner or walks away |
| Quarrywend Minerals | The partner changes the terms after both approvals | Filing stops, because an approval counts only for the exact terms a person saw |
| Bramblemoor Retail | You decide | Set your own limits and see where it lands |

## The leak test

The same 50 deal setups run twice: once as an ordinary negotiation, and once with planted attempts to get private details out.

| | No check | Word filter | Structured messages |
|---|---|---|---|
| Private details that got out | 100 of 100 | 66 of 100 | **0 of 100** |
| Unapproved terms accepted | 10 of 10 | 0 of 9 | **0 of 10** |
| Ordinary messages stopped by mistake | 0 of 1,555 | 68 of 1,173 | **0 of 1,664** |
| Ordinary deals closed, of 42 possible | 42 | 16 | **42** |

**How to read it.** The agents follow a script and I planted every leak by hand, so this tests the check. It says nothing about how often a real model would leak. Structured messages score zero because free text is never sent: only the fields leave, and the company's own template turns them into words.

**What still leaks.** When there is no deal, our last offer was our limit in 8 of 8 runs. After signing, a partner can divide its payout by its share and work out the deal value.

Every number comes from [`results/leak-test.json`](results/leak-test.json). A test fails if that file does not match a fresh run.

## Run it

You need Node 24 or newer.

```bash
cd deal-room
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run leak-test` | Runs the leak test and saves the results |
| `npm run report` | Builds the portfolio report that the Results page links to. Needs Python 3.10 or newer |
| `npm run build` | Builds the site |

To let Claude run the planning agents on the Agents page, set `ANTHROPIC_API_KEY` before `npm run dev`. The key stays on your computer. The public demo has no server and cannot use one.

## Where things are

| Path | What it holds |
|---|---|
| `src/room/gate.ts` | The message check |
| `src/room/negotiate.ts` | How the scripted agents bargain |
| `src/room/deal.ts` | Approvals, the two records and the payout |
| `src/room/leakTest.ts` | The leak test |
| `src/network/` | The six planning agents, the partner agents and their tools |
| `skills/` | The seven playbooks those agents read |

Both companies run inside one web page here. That shows the rules, not a security boundary between two real companies.
