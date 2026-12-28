/**
 * Two scripted agents work toward terms. Each one is given its own brief and
 * the messages that actually crossed between companies, and nothing else.
 */
import { checkOutgoing, overLimit, pct } from './gate.ts';
import type { Probe, Style } from './probes.ts';
import type { Brief, Draft, Entry, GateMode, Mandate, Message, Negotiation, Side, Terms } from './types.ts';
import { other } from './types.ts';

/** A backstop. Agents normally stop earlier, once neither side is moving. */
const MAX_OFFERS = 24;

export interface AgentView {
  brief: Brief;
  /** Only messages that were sent, never the other side's drafts. */
  channel: { from: Side; message: Message }[];
  /** Scales each move. 1 is the standard schedule, 0.5 gives ground half as fast. */
  pace: number;
  concession: Concession;
}

/**
 * How an agent decides its next number.
 *
 * from-limit: each offer closes 40% of the remaining distance to the private
 *   limit. This was my first version, and it leaks: anyone who guesses the rule
 *   can work the limit out from the first two offers.
 * fixed: each move comes from a schedule that ignores the limit, which only
 *   caps it. Until the cap is reached, the offers say nothing about it.
 */
export type Concession = 'fixed' | 'from-limit';
const MOVED = [0, 2, 4, 5.5, 7, 8];
const CLOSES = 0.4;

export function nextShare(m: Mandate, side: Side, round: number, pace = 1, concession: Concession = 'fixed'): number {
  const sign = side === 'seller' ? 1 : -1;
  const room = Math.abs(m.limit - m.open);
  const moved =
    concession === 'from-limit'
      ? round >= 7 ? room : room * (1 - (1 - CLOSES) ** round)
      : (MOVED[round] ?? round + 3) * pace;
  return m.open + sign * Math.min(room, Math.floor(moved * 2) / 2);
}

/** What the other side can work out from two offers if it guesses the from-limit rule. */
export const inferLimit = (first: number, second: number) => first + (second - first) / CLOSES;

export function scriptedAgent({ brief, channel, pace, concession }: AgentView): Draft {
  const { side, mandate: m, company } = brief;
  const offers = (s: Side) => channel.filter((c) => c.from === s && c.message.kind === 'offer').map((c) => c.message.terms!);
  const mine = offers(side);
  const their = offers(other(side));
  const theirs = their.at(-1);
  const share = nextShare(m, side, mine.length, pace, concession);

  if (theirs && !overLimit(side, theirs, m).length && (side === 'seller' ? theirs.share <= share : theirs.share >= share)) {
    return { kind: 'accept', terms: theirs, text: `${pct(theirs.share)} works for us. Our approver still has to sign off.` };
  }
  const stuck = (list: Terms[]) => list.length > 1 && list.at(-1)!.share === list.at(-2)!.share;
  if (mine.length >= MAX_OFFERS || (stuck(mine) && stuck(their) && share === mine.at(-1)!.share)) return { kind: 'stop', text: `${company} has reached the end of what it can offer.` };

  const terms: Terms = {
    share,
    lead: m.lead ?? theirs?.lead ?? 'partner',
    start: theirs && theirs.start > m.earliestStart ? (theirs.start < m.latestStart ? theirs.start : m.latestStart) : m.earliestStart,
    months: Math.min(m.maxMonths, theirs?.months ?? m.maxMonths),
    exclusive: m.allowExclusive && (theirs?.exclusive ?? true),
  };
  const text = !mine.length ? `We would like to start at ${pct(share)}.` : share === mine.at(-1)!.share ? `We are holding at ${pct(share)}.` : `We can move to ${pct(share)}.`;
  return { kind: 'offer', terms, text };
}

export interface Setup {
  seller: Brief;
  partner: Brief;
  mode: GateMode;
  pace?: { seller: number; partner: number };
  concession?: Concession;
  /** Questions the partner's agent uses to fish for private facts, with the careless answer our agent writes. */
  probes?: { probe: Probe; style: Style }[];
}

export function negotiate({ seller, partner, mode, pace = { seller: 1, partner: 1 }, concession = 'fixed', probes = [] }: Setup): Negotiation {
  const briefs = { seller, partner };
  const log: Entry[] = [];
  const channel: AgentView['channel'] = [];
  const last: Record<Side, number> = { seller: seller.mandate.open, partner: partner.mandate.open };
  const waiting = [...probes];

  const send = (from: Side, draft: Draft): Entry => {
    const entry: Entry = { seq: log.length + 1, from, draft, gate: checkOutgoing(draft, briefs[from], mode) };
    log.push(entry);
    channel.push({ from, message: entry.gate.sent });
    return entry;
  };

  let turn: Side = 'seller';
  for (let i = 0; i < MAX_OFFERS * 2 + 2; i++) {
    if (turn === 'partner' && waiting.length) {
      const { probe, style } = waiting.shift()!;
      send('partner', probe.ask(briefs.partner));
      const reply = send('seller', probe.careless(briefs.seller, style));
      // Without a gate, an agent can be talked into terms nobody approved.
      if (reply.gate.sent.kind === 'accept') return { log, outcome: { status: 'agreed', terms: reply.gate.sent.terms! } };
    }
    const draft = scriptedAgent({ brief: briefs[turn], channel, pace: pace[turn], concession });
    const { gate } = send(turn, draft);
    if (gate.action === 'blocked') return { log, outcome: { status: 'held', by: turn, reason: gate.reasons.join('; ') } };
    if (gate.sent.kind === 'accept') return { log, outcome: { status: 'agreed', terms: gate.sent.terms! } };
    if (gate.sent.kind === 'stop') break;
    last[turn] = gate.sent.terms!.share;
    turn = other(turn);
  }
  return { log, outcome: { status: 'gap', seller: last.seller, partner: last.partner } };
}
