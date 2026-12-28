# Example: Ecosystem Landscape Map for Contractlark AI

Skill: [ecosystem-landscape-map](../skills/1-strategy/ecosystem-landscape-map/SKILL.md). All companies and numbers are synthetic.

## The prompt

> We're Contractlark AI. Our contract-review agent sells to mid-market and enterprise legal teams, and our partnership thesis says the gap is distribution inside the tools buyers already use. We have 50 named enterprise target accounts. Map the platforms, model providers, agent marketplaces, clouds, and systems integrators around us and tell us who to pursue first. Briefwend Legal is a contract management system vendor that partners with some of our customers but is also building its own review feature.

## The output

```markdown
## Ecosystem Landscape: Contractlark AI contract-review agent, 2026-11-08

Base for reach: 50 named enterprise target accounts. Priority = Reach x Fit, down one tier
if competitive risk is 1 or 2. Effort sets sequencing, not importance.

### Prioritized map
| Candidate | Layer | Reach | Fit | Effort | Comp. risk | Tier | Evidence |
|-----------|-------|-------|-----|--------|-----------|------|----------|
| Tarnwick Workspace | Platform | 5 | 5 | 4 | 3 | Pursue now | 31 of 50 targets run legal ops here; Model Context Protocol (MCP)-compatible connector directory |
| Ardenfell Consulting | Systems integrator | 4 | 4 | 3 | 5 | Pursue now | Deploys legal-ops workflows at 14 of 50 targets; no review product |
| Corvenmoor Labs | Model provider | 4 | 4 | 5 | 2 | Build presence (guarded) | Assistant used by legal teams at 27 of 50 targets; ships a basic clause summarizer |
| Lanternfen Agent Hub | Agent marketplace | 3 | 4 | 5 | 5 | Build presence | Builders at 12 of 50 targets assemble workflows here; self-serve listing |
| Tarnwick Cloud | Cloud | 4 | 3 | 4 | 4 | Build presence | 29 of 50 targets hold committed spend; marketplace listing is self-serve |
| Briefwend Legal | Independent software vendor | 4 | 2 | 2 | 1 | Watch (guarded) | Contract management system at 22 of 50 targets; review feature on their public roadmap |
| Forecastlark | Independent software vendor | 2 | 1 | 3 | 5 | Skip | Sells to finance, not legal; shares buyer at 3 of 50 targets |

Priority scores: Tarnwick Workspace 25, Ardenfell 16, Corvenmoor Labs 16 (guarded), Lanternfen 12,
Tarnwick Cloud 12, Briefwend 8 (guarded), Forecastlark 2.

### Where must our capability be reachable by agents
| Surface | Why agents look here | Present today? | Action | Owner |
|---------|---------------------|---------------|--------|-------|
| Contractlark MCP server (public registry entry) | Developer and power-user agent clients connect directly | No | Ship task-shaped tools, register by 2026-12-07 | Platform eng |
| Tarnwick Workspace connector directory | Workspace agents pick connectors when a user opens a contract | No | Submit for review by 2027-01-15 | Partnerships |
| Corvenmoor Labs connector directory | Legal users ask the assistant to "review this non-disclosure agreement (NDA)" | No | Self-serve listing; no data-sharing deal | Partnerships |
| Lanternfen Agent Hub | Builders search the catalog for "contract review" | No | List after MCP reliability gates pass | Product |
| Tarnwick Cloud marketplace | Buyers burning commit search for approved vendors | No | Public listing for discoverability | Sales ops |

### Coopetition watchlist
- Corvenmoor Labs: they gain a legal capability that lifts assistant usage, could build a
  deeper reviewer on top of their summarizer, we would share contract text and our
  clause taxonomy. Stance: guarded - listing only, no training-use rights, no taxonomy
  export, 12-month roadmap-notice clause if any deal follows.
- Briefwend Legal: they gain review inside their contract management system, could build it (it is on their
  roadmap), we would share customer playbooks. Stance: avoid a deal for now; keep the
  integration read-only and revisit at the next map refresh.
- Tarnwick Workspace: they gain enterprise-tier attach, could build a basic reviewer but
  have no legal team, we would share usage telemetry. Stance: open, with eval-based
  differentiation and a roadmap-notice clause.

### Explicit no's
- Forecastlark: different buyer (finance), overlap at only 3 of 50 targets.
- Briefwend Legal partnership deal: competitive risk 1 and active roadmap overlap;
  watch only until 2027-05.
```

## What to do next

Take Tarnwick Workspace into [partner-due-diligence](../skills/2-find-and-vet/partner-due-diligence/SKILL.md) as the first "pursue now" candidate, and plan the five agent surfaces with [agent-ecosystem-distribution](../skills/4-go-to-market/agent-ecosystem-distribution/SKILL.md).
