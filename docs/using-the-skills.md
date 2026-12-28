# Using the Skills

## Install

In Claude Code, add this repository once and install the plugins you need. The five plugins are `partner-strategy`, `partner-vetting`, `partner-deals`, `partner-go-to-market` and `partner-operations`.

```text
/plugin marketplace add varunk130/ai-ecosystem-partnerships
/plugin install partner-deals@ai-ecosystem-partnerships
```

The skills are plain text folders, so you can also install them with the script or copy them by hand.

```bash
./install.sh                         # all skills, user level (~/.claude/skills)
./install.sh --project               # all skills, current project (.claude/skills)
./install.sh partnership-thesis      # only the named skills
./install.sh --list                  # list the available skills
cp -r skills/3-deal/negotiation-prep ~/.claude/skills/   # manual install
```

Names are checked before anything is copied, so a typo installs nothing. Tab-completed paths such as `skills/3-deal/negotiation-prep/` work too.

For GitHub Copilot or another agent that reads instruction files, point it at the `SKILL.md` you want, or paste its contents into the agent's custom instructions.

## Invoke

You do not need to name the skill. Each `description` lists its triggers after `Use when:`, and Claude Code loads the skill when your request matches. Naming it still works:

> Use the deal-structure-designer skill to compare a revenue share against a referral fee for the Tarnwick Cloud deal.

Every skill opens by asking for its critical inputs if you have not given them. Give it what you have; it will say what is missing rather than guess.

## Chain skills

The output of one skill is written to be the input of the next. A typical new-partnership sequence:

1. `partnership-thesis` produces the thesis and success test.
2. `ecosystem-landscape-map` confirms the partner is the right one to approach first.
3. `partner-due-diligence` checks them before you invest time.
4. `model-and-toolkit-plan` and `partner-pricing` choose what to sell and at what price, and `deal-structure-designer` splits the revenue.
5. `partnership-business-case` gets internal approval with that model.
6. `rfi-response` answers the partner's security and product questions.
7. `partner-exec-briefing` and `term-sheet-builder` set the terms, and `agreement-drafting` turns them into documents.
8. `contract-review` reads what comes back, and `negotiation-prep` plans the open points.
9. `agentic-trust-agreement` sets the operating terms if agents act across both companies.
10. `cloud-marketplace-gtm`, `integration-launch-plan` and `marketing-terms` prepare the listing and the launch, and `co-sell-account-mapping` picks the first accounts.
11. `partnership-renewal-review` closes the loop at term end, against the original thesis.

If your product runs on a third-party model, add `model-provider-dependency` after step 3 and again whenever the provider announces a deprecation or price change.

See [partnership-lifecycle.md](partnership-lifecycle.md) for when to skip steps.

## What the skills will not do

- Give legal advice. Term sheets, agreements and contract reviews are drafts for your counsel and security teams.
- Invent market data. Where a number is needed and not given, the skill marks it as an assumption.
- Name real companies in examples. Bring your own data; keep it out of public forks.

## All 27 skills

The [README](../README.md#skills) lists every skill with a finished example. Three need the Python toolkit and the files described in [HOW-TO-USE.md](HOW-TO-USE.md): `partner-fit-scorecard`, `co-sell-account-mapping` and `ecosystem-review`.
