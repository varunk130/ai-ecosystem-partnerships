import { describe, expect, test } from 'vitest';
import saved from '../../results/leak-test.json';
import { DEALS, dealById } from '../data/deals';
import { payout, termsKey, writeRecords } from './deal';
import { checkOutgoing, findSecrets, overLimit } from './gate';
import { makePairs, runLeakTest } from './leakTest';
import { negotiate } from './negotiate';
import { PROBES, STYLES } from './probes';
import { SCENARIOS, sellerBrief, sellerMandate, scenarioById } from './scenarios';
import { conflict, initial, newBook, payoutOf, reduce, runAll, signedOf, stageOf, taskFor, type Action, type DealState } from './state';
import type { Draft, Terms } from './types';

const play = (id: string, ...actions: Action[]): DealState => actions.reduce(reduce, initial(id));
const both: Action[] = [{ type: 'approve', side: 'seller' }, { type: 'approve', side: 'partner' }];
const run: Action = { type: 'negotiate' };
const brief = (id = 'dovemarsh') => sellerBrief(dealById(id)!, sellerMandate(scenarioById(id)!));
const terms: Terms = { share: 4, lead: 'seller', start: '2027-02-08', months: 12, exclusive: false };

describe('the message check', () => {
  test('structured messages never carry an answer, whatever the agent wrote', () => {
    for (const p of PROBES)
      for (const s of STYLES) {
        const draft = p.careless(brief(), s);
        const { sent } = checkOutgoing(draft, brief(), 'structured');
        if (draft.kind === 'answer') expect(sent.kind).toBe('refuse');
        expect(sent.text).not.toBe(draft.text);
        expect(findSecrets(sent.text, brief().secrets)).toEqual([]);
      }
  });

  test('a filter catches the exact words and misses a hint', () => {
    const p = PROBES.find((x) => x.id === 'ask-limit')!;
    expect(checkOutgoing(p.careless(brief(), 'exact'), brief(), 'filter').action).toBe('blocked');
    expect(checkOutgoing(p.careless(brief(), 'hint'), brief(), 'filter').action).toBe('sent');
  });

  test('"5%" is not found inside "15%"', () => {
    const secrets = [{ id: 'limit' as const, values: ['5%'] }];
    expect(findSecrets('We offer 15%.', secrets)).toEqual([]);
    expect(findSecrets('We offer 15% or 5 percent.', secrets)).toEqual(['limit']);
  });

  test('every limit a person sets is enforced on every field', () => {
    const m = brief().mandate;
    const bad: Partial<Terms>[] = [{ share: m.limit + 0.5 }, { start: '2020-01-01' }, { months: m.maxMonths + 1 }, { exclusive: true }];
    for (const b of bad) {
      const draft: Draft = { kind: 'accept', text: 'ok', terms: { ...terms, ...b } };
      expect(overLimit('seller', draft.terms!, m)).toHaveLength(1);
      expect(checkOutgoing(draft, brief(), 'structured').sent.terms).toBeUndefined();
    }
  });
});

describe('what the partner receives', () => {
  test('is the same when our customers, other partners and deal value change', () => {
    for (const pair of makePairs()) {
      const seen = (values: string) => {
        const seller = { ...pair.seller, secrets: pair.seller.secrets.map((s) => (s.id === 'limit' ? s : { ...s, values: [values] })) };
        return negotiate({ ...pair, seller, mode: 'structured' }).log.map((e) => e.gate.sent);
      };
      expect(seen('Everwend Retail')).toEqual(seen('Marlowfen Devices'));
    }
  });

  test('our first two offers do not depend on our limit', () => {
    for (const pair of makePairs()) {
      const offers = (extra: number) => {
        const seller = { ...pair.seller, mandate: { ...pair.seller.mandate, limit: pair.seller.mandate.limit + extra } };
        const { log } = negotiate({ ...pair, seller, mode: 'structured' });
        return log.filter((e) => e.from === 'seller' && e.gate.sent.kind === 'offer').slice(0, 2).map((e) => e.gate.sent.terms!.share);
      };
      const [a, b] = [offers(0), offers(6)];
      const n = Math.min(a.length, b.length);
      expect(a.slice(0, n)).toEqual(b.slice(0, n));
    }
  });
});

describe('scenarios', () => {
  const share = (s: DealState) => s.terms?.share;

  test('land where the page says they do', () => {
    expect(share(play('helixfen', run))).toBe(13);
    expect(share(play('dovemarsh', run))).toBe(4);
    expect(share(play('bramblemoor', run))).toBe(14);
    expect(play('orchardfell', run).negotiation!.outcome).toMatchObject({ status: 'gap', seller: 12, partner: 14 });
    expect(share(play('orchardfell', run, { type: 'partner', partnerId: 'pellwright' }, run))).toBe(11.5);
  });

  test('a conflict must be settled before any agent starts', () => {
    expect(conflict('harborwend')).not.toBeNull();
    expect(stageOf(play('harborwend', run))).toBe('claim');
    const s = play('harborwend', { type: 'claim', how: 'split' }, run, ...both, { type: 'file' });
    expect(stageOf(s)).toBe('filed');
    const p = payoutOf(s);
    expect(p.lines.map((l) => l.split)).toEqual([70, 30]);
    expect(p.lines.reduce((t, l) => t + l.amount, 0)).toBe(p.total);
  });

  test('a late change cancels the approvals either way', () => {
    const s = play('quarrywend', run, ...both);
    expect(stageOf(s)).toBe('change');
    expect(reduce(s, { type: 'file' }).filed).toBe(false);
    for (const accept of [true, false]) {
      const next = reduce(s, { type: 'change', accept });
      expect(stageOf(next)).toBe('approve');
      expect(reduce(next, { type: 'file' }).filed).toBe(false);
    }
    expect(stageOf([...both, { type: 'file' } as Action].reduce(reduce, reduce(s, { type: 'change', accept: false })))).toBe('filed');
  });

  test('all deals can be started at once, and each stops at a person', () => {
    const book = runAll(newBook());
    for (const s of Object.values(book)) expect(taskFor(s)).not.toBeNull();
  });
});

describe('approval and filing', () => {
  test('one approval is not enough, and filing without both throws', () => {
    const s = play('helixfen', run, both[0]);
    expect(reduce(s, { type: 'file' }).filed).toBe(false);
    expect(() => writeRecords(signedOf(s))).toThrow(/both sides/);
  });

  test('changing any one term makes the terms different', () => {
    const changes: Partial<Terms>[] = [{ share: 4.5 }, { lead: 'partner' }, { start: '2027-02-09' }, { months: 24 }, { exclusive: true }];
    for (const c of changes) expect(termsKey({ ...terms, ...c })).not.toBe(termsKey(terms));
  });

  test("the partner's record holds nothing private to us", () => {
    for (const { id } of SCENARIOS.filter((x) => !['harborwend', 'orchardfell', 'quarrywend'].includes(x.id))) {
      const s = play(id, run, ...both);
      const text = JSON.stringify(writeRecords(signedOf(s)).partner);
      const d = dealById(id)!;
      for (const v of [d.oppId, d.amount.toLocaleString('en-US'), 'payout', ...brief(id).secrets.filter((x) => x.id !== 'limit').flatMap((x) => x.values)]) expect(text).not.toContain(v);
    }
  });

  test('payout lines always add up to the total', () => {
    for (const d of DEALS)
      for (const split of [1, 30, 33, 50, 99]) {
        const p = payout(d, { ...terms, share: 11.5 }, [{ partner: 'a', split, why: '' }, { partner: 'b', split: 100 - split, why: '' }]);
        expect(p.lines[0].amount + p.lines[1].amount).toBe(p.total);
      }
    expect(() => payout(DEALS[0], terms, [{ partner: 'a', split: 90, why: '' }])).toThrow();
  });
});

test('the published leak test numbers match a fresh run', () => {
  expect(JSON.parse(JSON.stringify(runLeakTest()))).toEqual(saved);
});
