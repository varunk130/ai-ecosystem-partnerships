import { describe, expect, test } from 'vitest';
import { ReplayDriver } from '../agent/drivers';
import { runMission } from '../agent/runtime';
import { SKILLS, parseSkill } from '../agent/skills';
import type { TraceEvent } from '../agent/types';
import { DEALS, dealById } from '../data/deals';
import { PARTNER_RECORDS } from '../data/partnerRecords';
import { AGENTS, MISSIONS, OUR_IDS } from './agents';
import { POLICIES } from './policies';
import { TOOLS } from './tools';

const network = { agents: AGENTS, tools: TOOLS };

async function replay(missionId: string) {
  const m = MISSIONS.find((x) => x.id === missionId)!;
  const events: TraceEvent[] = [];
  const res = await runMission(m.lead, m.brief, { network, driver: new ReplayDriver(POLICIES), onEvent: (e) => events.push(e) });
  return { ...res, events };
}

test('every skill and tool an agent lists exists', () => {
  for (const a of Object.values(AGENTS)) {
    for (const s of a.skills) expect(SKILLS[s], `${a.id} -> ${s}`).toBeDefined();
    for (const t of a.tools) expect(TOOLS[t], `${a.id} -> ${t}`).toBeDefined();
  }
  expect(() => parseSkill('# no frontmatter')).toThrow();
});

test('partner agents have no tool that reads our records', () => {
  const theirs = new Set(Object.values(AGENTS).filter((a) => !OUR_IDS.includes(a.id)).flatMap((a) => a.tools));
  for (const t of ['get_deal', 'score_partners']) expect(theirs).not.toContain(t);
});

test("a partner's records hold only its own accounts and none of our deal data", () => {
  for (const [id, rows] of Object.entries(PARTNER_RECORDS)) {
    for (const r of rows) {
      expect(Object.keys(r).sort()).toEqual(['account', 'relationship', 'unusedCommitUsd']);
      const d = DEALS.find((x) => x.account === r.account)!;
      expect(Boolean(d.relationships[id]) || d.cloud === id).toBe(true);
    }
  }
});

test("a partner's answer does not change when our deal size changes", async () => {
  const d = dealById('dovemarsh')!;
  const original = d.amount;
  const ask = () => TOOLS.check_account_relationship.run({ account: d.account }, { agent: AGENTS.partner_tarnwick } as never);
  try {
    d.amount = 1;
    const small = await ask();
    d.amount = 50_000_000;
    expect(await ask()).toEqual(small);
  } finally {
    d.amount = original;
  }
});

describe.each(MISSIONS.map((m) => m.id))('the agents plan %s', (id) => {
  test('from research to a saved plan and an introduction, with no errors', async () => {
    const { state, events } = await replay(id);
    const artifacts = state.artifacts as { title: string; body: string }[];
    expect(artifacts).toHaveLength(2);
    expect(artifacts[0].body).toMatch(/## Next steps/);
    expect(events.filter((e) => e.kind === 'error' || (e.kind === 'tool_result' && e.isError))).toEqual([]);
    const started = new Set(events.flatMap((e) => (e.kind === 'agent_start' ? [e.agent] : [])));
    const loaded = new Set(events.flatMap((e) => (e.kind === 'skill' ? [e.agent] : [])));
    expect(started.size).toBe(8); // six of ours, two partners
    expect([...started].filter((a) => !loaded.has(a))).toEqual([]);
  });

  test('and tell partners a size band, never the exact value', async () => {
    const { amount } = dealById(id)!;
    const { events } = await replay(id);
    const sent = events.flatMap((e) => (e.kind === 'a2a' && e.direction === 'request' ? [e.text] : []));
    expect(sent).toHaveLength(2);
    for (const text of sent) {
      expect(text).toMatch(/Deal size band: /);
      for (const v of [`$${Math.round(amount / 1000)}K`, amount.toLocaleString('en-US'), String(amount)]) expect(text).not.toContain(v);
    }
  });
});
