import { describe, expect, test } from 'vitest';
import { DEALS, dealById } from '../data/deals';
import { PARTNERS } from '../data/partners';
import { bestMatch, factorsFor, introEmail, rankPartners, scoreOf } from './match';

const deal = (id: string) => dealById(id)!;
const partner = (id: string) => PARTNERS.find((p) => p.id === id)!;

describe('factors', () => {
  test('all factors stay between 0 and 1', () => {
    for (const d of DEALS)
      for (const p of PARTNERS)
        for (const v of Object.values(factorsFor(d, p))) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
        }
  });

  test('a marketplace only helps if the customer buys on that cloud', () => {
    expect(factorsFor(deal('dovemarsh'), partner('tarnwick')).blocker).toBe(1);
    expect(factorsFor(deal('dovemarsh'), partner('mossfell')).blocker).toBe(0);
    expect(factorsFor(deal('dovemarsh'), partner('mossfell')).commit).toBe(0);
  });

  test('score is a weighted sum out of 100', () => {
    expect(scoreOf({ blocker: 1, relationship: 1, commit: 1, industry: 1, region: 1, portfolio: 1 })).toBe(100);
    expect(scoreOf({ blocker: 0, relationship: 0, commit: 0, industry: 0, region: 0, portfolio: 0 })).toBe(0);
  });
});

describe('ranking', () => {
  test('picks the partner that solves the main blocker', () => {
    const best = Object.fromEntries(DEALS.map((d) => [d.id, bestMatch(d)?.partner.id]));
    expect(best).toEqual({
      helixfen: 'ledgermoor', dovemarsh: 'tarnwick', harborwend: 'fenbrook', orchardfell: 'pipelark', quarrywend: 'wardenmoor', bramblemoor: 'pellwright',
    });
  });

  test('is sorted by score, and recommended partners cover the region and solve a blocker', () => {
    for (const d of DEALS) {
      const r = rankPartners(d);
      for (let i = 1; i < r.length; i++) expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score);
      for (const m of r.filter((x) => x.recommended)) {
        expect(m.factors.region).toBe(1);
        expect(m.factors.blocker).toBeGreaterThan(0);
      }
    }
  });
});

test('the intro email names the customer and never the deal value', () => {
  for (const d of DEALS) {
    const e = introEmail(d, bestMatch(d)!);
    expect(e.subject + e.body).toContain(d.account);
    for (const v of [`$${d.amount / 1000}K`, d.amount.toLocaleString('en-US')]) expect(e.body).not.toContain(v);
  }
});
