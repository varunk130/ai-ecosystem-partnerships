---
name: model-and-toolkit-plan
description: 'Chooses which AI models and developer toolkits to launch through a partner: matches each customer job to the cheapest model that is accurate and fast enough, compares toolkits by who asked for them, and fits both into the time available. Use when: which models should we launch, choose a model for this customer, model selection, which toolkit or software development kit (SDK) should we build, developer tools for a partner launch, what should developers get on day one.'
---

# Model and Toolkit Plan

Decide which models and which developer tools go live with a partner, based on real customer jobs and the time your team has.

## When to Use

- You are launching AI models through a cloud provider or another platform
- A customer asks which model to use, and the largest one is not an obvious answer
- Developer tools compete for the same few weeks before a launch

## What You'll Need

**Critical inputs (ask if not provided):**

- The customer jobs the launch must serve, each with a minimum accuracy and a maximum wait
- Test results for each model on examples the customer agreed to share, or permission to run them
- Price and expected monthly use for each job
- How many weeks each model check and each toolkit takes, and how many you have

**Nice-to-have:**

- Requests from the partner's developers, with the name of who asked
- What customers already use to build, so a toolkit fits in

## Process

### Step 1: Write down each job and its limits

One line per job: the task, how often the answer must be right, how long a person or system can wait, and how much text goes in and out. Get the limits from the customer, not from the test results.

### Step 2: Test every model on every job

Use the same examples for each model. Record the share it got right, the wait and the yearly cost. Note how many examples you used. Fewer than 50 is a hint, not a result.

### Step 3: Pick the cheapest model that passes

A model passes only if it meets both limits. Among those, choose the cheapest. A bigger model that is slightly more accurate can cost many times more and still be too slow.

### Step 4: Choose the launch set

| Question | Why it matters |
|----------|----------------|
| Which jobs stay blocked without this model? | A model earns its place by the customers it serves |
| How long do its safety and quality checks take on the partner's systems? | Each extra model can move the launch |
| What happens to a customer whose model waits for the second release? | They need a date and an honest message |

### Step 5: Rank toolkits by who asked

| Toolkit | Helps developers to |
|---------|---------------------|
| Software development kit (SDK) | Call the models with the partner's own sign-in |
| Data connector, for example through the Model Context Protocol (MCP) | Let an agent read data where it already lives |
| Model test kit | Compare models on their own examples |
| Starter projects | Copy something that already works |
| Agent building kit | Build agents that take several steps |

Count named customers who asked. Build what fits the time and say what waits.

## Output Format

```markdown
## Model and toolkit plan: [our company] on [partner], launch [date]

**Launch models:** [names] | **Later:** [names, with a reason]
**Launch toolkits:** [names] | **Time used:** [x] of [y] weeks

### Jobs and models
| Job | Customer | Needs | [Model A] | [Model B] | Pick | Cost a year |
|-----|----------|-------|-----------|-----------|------|-------------|

### Customers who have to wait
- [customer]: [what is missing, and when it comes]

### Toolkits
| Toolkit | Weeks | Asked for by | Decision |
|---------|-------|--------------|----------|

### Not tested
- [what these results do not show]
```

## Guardrails

- Never test on a customer's data without written permission.
- Never invent a test result. Leave a [blank] and say who can run the test.
- Say how many examples stand behind each percentage.
- A product manager chooses the launch set. This skill prepares the choice.
- Model names, prices and speeds change. Check the provider's current page before you quote one.

## Related

- [product-partnership-evaluator](../../1-strategy/product-partnership-evaluator/SKILL.md): the customer need behind these jobs
- [model-provider-dependency](../../2-find-and-vet/model-provider-dependency/SKILL.md): the same choice when you buy models from someone else
- [partner-pricing](../../3-deal/partner-pricing/SKILL.md): turns the launch models into a price list
- [integration-launch-plan](../integration-launch-plan/SKILL.md): the work to connect and launch
