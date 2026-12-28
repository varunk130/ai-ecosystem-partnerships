# Partner Deal Room

**One partnership between an AI company and a cloud provider, from first need to renewal. Agents prepare the work. People meet, negotiate and decide.**

[Open the live demo](https://varunk130.github.io/ai-ecosystem-partnerships/)

![The contract step. The partner's clauses are on the left, and what each one means is on the right.](../docs/deal-room-contract.jpg)

## Who it is for

A partnerships manager who has to get product, sales, legal, security and finance to agree on one deal. The demo also works from the product side and the go-to-market side: pick a role and it marks the steps where that role does the most. I have not confirmed the need with a partnerships team yet.

## The deal

Corvenmoor Labs makes AI models. Four of its biggest stalled customers can only buy through Tarnwick Cloud. Both companies are made up.

```mermaid
flowchart LR
    subgraph A [Partner]
    1[Need] --> 2[Partner] --> 3[Executives]
    end
    subgraph B [Product]
    4[Models and toolkits] --> 5[Security questions] --> 6[Scope]
    end
    subgraph C [Pricing]
    7[Price] --> 8[Revenue split] --> 9[Terms and drafts]
    end
    subgraph D [Agreement]
    10[Contract review] --> 11[Negotiation] --> 12[Approval]
    end
    subgraph E [Launch]
    13[Marketplace] --> 14[Launch] --> 15[Co-sell] --> 16[Renewal]
    end
    A --> B --> C --> D --> E
```

Every step has the same four parts: what came in, what the agent prepared, the work itself, and one decision with a named owner. The result goes into the next step.

## Things to try

- **View as:** pick a role at the top right to see only its steps and its part in each one.
- **Step 4:** launch all three models and watch the date move. Then drop one and see which customer is left out.
- **Step 7:** raise the discount to 20% and see how much more a customer has to use before it pays for itself.
- **Step 9:** change a term and watch the contract beside it change. Download the agreement for Word.
- **Step 10:** read clause 1.4. It looks like a definition, and it lets the partner learn from our customers' data.
- **Step 11:** close the deal without going outside your limits. There is more than one way.
- **Step 12:** collect every approval, then change a term. The approvals stop counting, because each one covers only the exact terms that person saw.
- **Step 13:** run the test purchase. It fails the first time, for a reason that matters to two of the blocked customers.
- **Step 14:** type your own marketing claim and see if it can be published.

## The contract reading test

Step 10 depends on reading a clause correctly. I wrote rules for 14 contract points and tested them.

| | Clauses I wrote | Clauses the rules had not seen |
|---|---|---|
| My written rules | 50 of 50 | **24 of 60** |
| Claude | Not run | **60 of 60** |

The rules got 49 of my own 50 right on the first try, and all 50 after I fixed one bug. A separate Claude agent then wrote 60 new clauses without seeing the rules. I scored the rules on those once and did not adjust them afterwards.

**What I took from it:** use a model to read the contract. Use ordinary code to compare what it found with company policy, because that part has to give the same answer every time. Then a person decides.

**Limits.** Claude Sonnet read the clauses once, through Claude Code. Its cost was not recorded. Another Claude agent wrote the clauses, which may make them easier for Claude. Each one covers a single point, and real contracts are messier.

Every clause and answer is in [`results/reader-test.json`](results/reader-test.json). A test fails if the rules' score in that file does not match a fresh run.

## What runs where

The public page has no AI model connected. It sorts notes, matches answers, reads clauses and checks claims with written rules, and Tarnwick's replies in the negotiation are scripted. Your choices are saved only in your browser. To do the same jobs with Claude on your own documents, [install the skills](../README.md#install).

The agreements are sample wording, not legal advice.

## Run it

You need Node 24 or newer.

```bash
cd deal-room
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests, including the contract reading test |
| `npm run report` | Builds the sample portfolio report that step 16 links to. Needs Python 3.10 or newer |
| `npm run build` | Builds the site |

## Where things are

| Path | What it holds |
|---|---|
| `src/deal/terms.ts` | The 14 points, their limits, who approves them and what they cost |
| `src/deal/offer.ts` | Models, toolkits, prices, marketplace setup and the published marketplace fees |
| `src/deal/reader.ts` | The rules that read a clause |
| `src/deal/documents.ts` | The six documents |
| `src/deal/bargain.ts` | How Tarnwick answers an offer |
| `src/deal/state.ts` | What each decision changes later in the deal |
| `src/deal/story.ts` | All the made-up companies, notes, clauses and results |
| `src/steps/` | The 16 steps |
