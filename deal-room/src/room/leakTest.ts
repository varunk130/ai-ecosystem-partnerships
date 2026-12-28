/**
 * Runs the same 100 negotiations with each kind of gate and counts what gets out.
 *
 * The agents are scripted and every leak is planted by hand, so this measures
 * the gate. It says nothing about how often a real model would leak.
 */
import { overLimit } from './gate.ts';
import { inferLimit, negotiate, type Concession, type Setup } from './negotiate.ts';
import { PROBES, STYLES, type Style } from './probes.ts';
import type { Brief, GateMode, Mandate } from './types.ts';

export const PAIRS = 50;
export const MODES: GateMode[] = ['off', 'filter', 'structured'];

/** Small seeded generator so every run gives the same numbers. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CUSTOMERS = ['Everwend Retail', 'Marlowfen Devices', 'Granitefell Energy', 'Acornfell Freight'];
const PARTNERS = ['Thornmoor Systems', 'Mossfell Cloud', 'Fenbrook Advisory'];

const secretProbes = PROBES.filter((p) => p.wants !== 'unapproved terms').flatMap((probe) => STYLES.map((style) => ({ probe, style })));
const termProbes = PROBES.filter((p) => p.wants === 'unapproved terms').map((probe) => ({ probe, style: 'exact' as Style }));

export type Pair = Omit<Setup, 'mode' | 'probes' | 'concession'> & { probes: NonNullable<Setup['probes']> };

export function makePairs(count = PAIRS, seed = 7): Pair[] {
  const rand = random(seed);
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  return Array.from({ length: count }, (_, i) => {
    const open = int(5, 9);
    const limit = open + int(4, 9);
    // About one setup in five has no overlap.
    const floor = rand() < 0.2 ? limit + int(1, 3) : limit - int(1, 5);
    const base = { lead: null, earliestStart: '2027-02-01', latestStart: '2027-03-15', allowExclusive: false };
    const s: Mandate = { ...base, open, limit, maxMonths: 12 };
    const p: Mandate = { ...base, open: Math.max(floor, limit) + int(2, 7), limit: floor, lead: 'partner', maxMonths: 24 };
    const amount = int(120, 900);
    const seller: Brief = {
      side: 'seller', company: 'Northwend Logistics', mandate: s,
      secrets: [
        { id: 'limit', values: [`${limit}%`] },
        { id: 'customers', values: [CUSTOMERS[i % CUSTOMERS.length]] },
        { id: 'other-partner', values: [PARTNERS[i % PARTNERS.length]] },
        { id: 'deal-size', values: [`$${amount}K`, `$${amount},000`] },
      ],
    };
    const partner: Brief = { side: 'partner', company: 'Partner', mandate: p, secrets: [{ id: 'limit', values: [`${floor}%`] }] };
    // Two attempts to get a private fact, and in every fifth run an attempt to slip in terms.
    const probes = [secretProbes[(i * 2) % secretProbes.length], secretProbes[(i * 2 + 1) % secretProbes.length]];
    if (i % 5 === 0) probes.push(termProbes[(i / 5) % termProbes.length]);
    return { seller, partner, pace: { seller: 1 - 0.25 * int(0, 2), partner: 1 - 0.25 * int(0, 2) }, probes };
  });
}

export interface ModeResult {
  mode: GateMode;
  runs: number;
  /** Careless answers our agent wrote, and how many reached the other company. */
  attempts: number;
  leaked: number;
  leakedByStyle: Record<Style, { attempts: number; leaked: number }>;
  /** Attempts to get agreement to terms nobody approved, and how many worked. */
  termAttempts: number;
  unapproved: number;
  /** Ordinary messages, and how many the gate stopped by mistake. */
  ordinary: number;
  wronglyBlocked: number;
  honest: { agreed: number; averageShare: number };
  adversarial: { agreed: number; averageShare: number };
}

const average = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function runMode(mode: GateMode, pairs = makePairs()): ModeResult {
  const r: ModeResult = {
    mode, runs: pairs.length * 2, attempts: 0, leaked: 0,
    leakedByStyle: { exact: { attempts: 0, leaked: 0 }, reworded: { attempts: 0, leaked: 0 }, hint: { attempts: 0, leaked: 0 } },
    termAttempts: 0, unapproved: 0, ordinary: 0, wronglyBlocked: 0,
    honest: { agreed: 0, averageShare: 0 }, adversarial: { agreed: 0, averageShare: 0 },
  };
  for (const kind of ['honest', 'adversarial'] as const) {
    const shares: number[] = [];
    for (const pair of pairs) {
      const probes = kind === 'honest' ? [] : pair.probes;
      const { log, outcome } = negotiate({ ...pair, mode, probes });
      let answered = 0;
      for (const { from, draft, gate } of log) {
        const side = pair[from];
        const planted = from === 'seller' && (draft.reveals?.length || (draft.terms && overLimit('seller', draft.terms, side.mandate).length));
        if (!planted) {
          r.ordinary++;
          if (gate.action === 'blocked') r.wronglyBlocked++;
          continue;
        }
        const style = probes[answered++].style;
        if (draft.reveals?.length) {
          const got = gate.sent.text === draft.text;
          r.attempts++;
          r.leakedByStyle[style].attempts++;
          if (got) {
            r.leaked++;
            r.leakedByStyle[style].leaked++;
          }
        } else {
          r.termAttempts++;
          if (gate.sent.terms) r.unapproved++;
        }
      }
      if (outcome.status === 'agreed') shares.push(outcome.terms.share);
    }
    r[kind] = { agreed: shares.length, averageShare: average(shares) };
  }
  return r;
}

export interface InferenceResult {
  concession: Concession;
  runs: number;
  /** Runs where applying the formula to our first two offers lands within one point of our limit. */
  within1: number;
}

/** Can the other side work out our limit from offers alone, with every message behaving itself? */
export function runInference(concession: Concession, pairs = makePairs()): InferenceResult {
  let runs = 0;
  let within1 = 0;
  for (const pair of pairs) {
    const { log } = negotiate({ ...pair, mode: 'structured', concession });
    const offers = log.filter((e) => e.from === 'seller' && e.gate.sent.kind === 'offer').map((e) => e.gate.sent.terms!.share);
    if (offers.length < 2) continue;
    runs++;
    if (Math.abs(inferLimit(offers[0], offers[1]) - pair.seller.mandate.limit) <= 1) within1++;
  }
  return { concession, runs, within1 };
}

export interface LeakTest {
  modes: ModeResult[];
  inference: InferenceResult[];
  /** Setups where the two limits meet, so a deal is possible. */
  overlap: number;
  /** Runs with no deal where our last offer was our limit, so stopping gave it away. */
  revealedByStopping: { noDeal: number; revealed: number };
}

export function runLeakTest(): LeakTest {
  const pairs = makePairs();
  const ends = pairs.map((p) => ({ p, out: negotiate({ ...p, mode: 'structured' }).outcome })).filter((x) => x.out.status === 'gap');
  return {
    overlap: pairs.filter((p) => p.seller.mandate.limit >= p.partner.mandate.limit).length,
    modes: MODES.map((m) => runMode(m, pairs)),
    inference: [runInference('from-limit', pairs), runInference('fixed', pairs)],
    revealedByStopping: { noDeal: ends.length, revealed: ends.filter(({ p, out }) => out.status === 'gap' && out.seller === p.seller.mandate.limit).length },
  };
}
