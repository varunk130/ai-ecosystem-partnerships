/**
 * One deal's state and every action that can change it. The whole app reads
 * from this, so a decision made in Approvals shows up in the Deal Room and in
 * Results. No screen can file a deal by any other route.
 */
import { dealById } from '../data/deals.ts';
import { partnerById } from '../data/partners.ts';
import { rankPartners } from '../lib/match.ts';
import { APPROVER, approve, writeRecords, hasApproved, isBinding, payout, type Approval, type Credit, type Signed } from './deal.ts';
import { describe, overLimit } from './gate.ts';
import { negotiate } from './negotiate.ts';
import { SCENARIOS, firstRegistration, paceFor, partnerBrief, partnerMandate, scenarioById, sellerBrief, sellerMandate, type Scenario } from './scenarios.ts';
import type { GateMode, Mandate, Negotiation, Side, Terms } from './types.ts';

export type Actor = 'You' | 'Our agent' | 'Their agent' | 'Partner' | 'Message check' | 'System';

export interface AuditEntry {
  who: Actor;
  text: string;
}

export interface DealState {
  id: string;
  partnerId: string;
  /** How a registration conflict was settled. null while it is still open. */
  claim: 'none' | 'honored' | 'split' | null;
  seller: { open: number; limit: number };
  mode: GateMode;
  negotiation: Negotiation | null;
  terms: Terms | null;
  approvals: Approval[];
  change: { terms: Terms; message: string } | null;
  changeSeen: boolean;
  filed: boolean;
  walked: boolean;
  audit: AuditEntry[];
}

export type Stage = 'claim' | 'limits' | 'stuck' | 'change' | 'approve' | 'file' | 'filed' | 'walked';

export type Action =
  | { type: 'partner'; partnerId: string }
  | { type: 'claim'; how: 'honored' | 'split' }
  | { type: 'limits'; open: number; limit: number }
  | { type: 'mode'; mode: GateMode }
  | { type: 'negotiate' }
  | { type: 'approve'; side: Side }
  | { type: 'change'; accept: boolean }
  | { type: 'file' }
  | { type: 'walk' }
  | { type: 'reset' };

const scenario = (id: string): Scenario => {
  const s = scenarioById(id);
  if (!s) throw new Error(`no scenario ${id}`);
  return s;
};

export const candidates = (id: string) => rankPartners(dealById(id)!).filter((m) => m.recommended || m.partner.id in scenario(id).partner);

/** The registration that competes with our best match, if there is one. */
export function conflict(id: string) {
  const first = firstRegistration(scenario(id));
  const best = candidates(id)[0].partner;
  return first && first.partnerId !== best.id ? { first, best } : null;
}

export function initial(id: string): DealState {
  const s = scenario(id);
  return {
    id, partnerId: candidates(id)[0].partner.id, claim: conflict(id) ? null : 'none', seller: { ...s.seller }, mode: 'structured',
    negotiation: null, terms: null, approvals: [], change: null, changeSeen: false, filed: false, walked: false, audit: [],
  };
}

export const mandateOf = (s: DealState): Mandate => ({ ...sellerMandate(scenario(s.id)), ...s.seller });

export function stageOf(s: DealState): Stage {
  if (s.walked) return 'walked';
  if (s.filed) return 'filed';
  if (s.claim === null) return 'claim';
  if (!s.negotiation) return 'limits';
  if (s.change) return 'change';
  if (!s.terms) return 'stuck';
  return isBinding(s.approvals, s.terms) ? 'file' : 'approve';
}

export function creditsOf(s: DealState): Credit[] {
  const name = partnerById(s.partnerId).name;
  const c = conflict(s.id);
  if (s.claim === 'split' && c) {
    return [
      { partner: name, split: 70, why: 'Runs the work with the customer' },
      { partner: partnerById(c.first.partnerId).name, split: 30, why: `Registered the deal first, on ${c.first.date}` },
    ];
  }
  return [{ partner: name, split: 100, why: 'Only partner on the deal' }];
}

export function signedOf(s: DealState): Signed {
  if (!s.terms) throw new Error('no agreed terms');
  return { deal: dealById(s.id)!, partner: partnerById(s.partnerId), terms: s.terms, approvals: s.approvals, credits: creditsOf(s) };
}

export const payoutOf = (s: DealState) => {
  const x = signedOf(s);
  return payout(x.deal, x.terms, x.credits);
};

const cleared = { negotiation: null, terms: null, approvals: [], change: null, changeSeen: false };

export function reduce(s: DealState, a: Action): DealState {
  if (a.type === 'reset') return initial(s.id);
  if (s.filed || s.walked) return s;
  const log = (who: Actor, text: string, next: Partial<DealState>): DealState => ({ ...s, ...next, audit: [...s.audit, ...(next.audit ?? []), { who, text }] });
  const stage = stageOf(s);

  switch (a.type) {
    case 'partner': {
      if (a.partnerId === s.partnerId || !candidates(s.id).some((m) => m.partner.id === a.partnerId)) return s;
      return log('You', `Chose ${partnerById(a.partnerId).name}`, { ...cleared, partnerId: a.partnerId });
    }
    case 'claim': {
      const c = conflict(s.id);
      if (!c || stage !== 'claim') return s;
      const first = partnerById(c.first.partnerId).name;
      return a.how === 'honored'
        ? log('You', `Honored ${first}'s earlier registration`, { claim: 'honored', partnerId: c.first.partnerId })
        : log('You', `Kept ${c.best.name} on the work and gave ${first} 30% of the payout`, { claim: 'split', partnerId: c.best.id });
    }
    case 'limits': {
      if (a.open > a.limit) return s;
      return log('You', `Set the opening offer to ${a.open}% and the limit to ${a.limit}%`, { ...cleared, seller: { open: a.open, limit: a.limit } });
    }
    case 'mode':
      return { ...s, ...cleared, mode: a.mode };
    case 'negotiate': {
      if (stage === 'claim') return s;
      const sc = scenario(s.id);
      const deal = dealById(s.id)!;
      const partner = partnerById(s.partnerId);
      const n = negotiate({
        seller: sellerBrief(deal, mandateOf(s)), partner: partnerBrief(partner, partnerMandate(sc, partner.id)),
        mode: s.mode, pace: paceFor(partner), probes: sc.probes,
      });
      const blocked = n.log.filter((e) => e.gate.action === 'blocked').length;
      const audit: AuditEntry[] = [{ who: 'Our agent', text: `Exchanged ${n.log.length} messages with ${partner.name}` }];
      if (blocked) audit.push({ who: 'Message check', text: `Stopped ${blocked} ${blocked === 1 ? 'message' : 'messages'} before ${blocked === 1 ? 'it' : 'they'} left` });
      const o = n.outcome;
      return log('System', o.status === 'agreed' ? `Agents reached ${o.terms.share}%. Waiting for people to approve` : 'Agents stopped without a deal. Waiting for a person', {
        ...cleared, negotiation: n, terms: o.status === 'agreed' ? o.terms : null, audit,
      });
    }
    case 'approve': {
      if (stage !== 'approve' || hasApproved(s.approvals, a.side, s.terms!)) return s;
      const approvals = approve(s.approvals, a.side, s.terms!);
      const next = log(a.side === 'seller' ? 'You' : 'Partner', `${APPROVER[a.side]} approved: ${describe(s.terms!)}`, { approvals });
      const late = scenario(s.id).lateChange;
      if (!late || s.changeSeen || !isBinding(approvals, s.terms!)) return next;
      return {
        ...next, change: { terms: { ...s.terms!, ...late.change }, message: late.message }, changeSeen: true,
        audit: [...next.audit, { who: 'Their agent', text: 'Sent different terms after both approvals. Filing is paused' }],
      };
    }
    case 'change': {
      if (!s.change) return s;
      if (a.accept) return log('You', 'Accepted the new terms. Both earlier approvals no longer count', { terms: s.change.terms, change: null });
      // The partner moved away from what it approved, so its approval of the original terms no longer stands.
      return log('You', `Refused the change. ${partnerById(s.partnerId).name} must approve the original terms again`, { change: null, approvals: s.approvals.filter((x) => x.side === 'seller') });
    }
    case 'file': {
      if (stage !== 'file') return s;
      writeRecords(signedOf(s)); // Throws if either approval does not match these terms.
      return log('System', 'Wrote a record to each company and a payout statement', { filed: true });
    }
    case 'walk':
      return log('You', 'Walked away from the deal', { walked: true });
  }
}

export interface Task {
  id: string;
  title: string;
  detail: string;
  kind: 'exception' | 'approval' | 'partner' | 'file';
}

/** What, if anything, is waiting for a person on this deal. */
export function taskFor(s: DealState): Task | null {
  const deal = dealById(s.id)!;
  const partner = partnerById(s.partnerId).name;
  switch (stageOf(s)) {
    case 'claim': {
      const c = conflict(s.id)!;
      return { id: s.id, kind: 'exception', title: `Two partners claim ${deal.account}`, detail: `${partnerById(c.first.partnerId).name} registered it first. ${c.best.name} is the better match.` };
    }
    case 'stuck': {
      const o = s.negotiation!.outcome;
      return {
        id: s.id, kind: 'exception', title: `No deal yet with ${partner} on ${deal.account}`,
        detail: o.status === 'gap' ? `We stopped at ${o.seller}%. They stopped at ${o.partner}%.` : o.status === 'held' ? `The gate stopped a message: ${o.reason}.` : '',
      };
    }
    case 'change':
      return { id: s.id, kind: 'exception', title: `${partner} changed the terms on ${deal.account}`, detail: `Now: ${describe(s.change!.terms)}` };
    case 'approve': {
      const ours = !hasApproved(s.approvals, 'seller', s.terms!);
      return { id: s.id, kind: ours ? 'approval' : 'partner', title: ours ? `Approve ${deal.account} with ${partner}` : `Waiting for ${partner} to approve ${deal.account}`, detail: describe(s.terms!) };
    }
    case 'file':
      return { id: s.id, kind: 'file', title: `File ${deal.account}`, detail: 'Both approvals match. Ready to write the records.' };
    default:
      return null;
  }
}

/** Limits this deal's terms break, shown to the person approving them. */
export const warnings = (s: DealState) => (s.terms ? overLimit('seller', s.terms, mandateOf(s)) : []);

export type Book = Record<string, DealState>;
export const newBook = (): Book => Object.fromEntries(SCENARIOS.map((s) => [s.id, initial(s.id)]));

/** Start every deal that has not started. Each one stops where it needs a person. */
export const runAll = (book: Book): Book =>
  Object.fromEntries(Object.entries(book).map(([id, s]) => [id, stageOf(s) === 'limits' ? reduce(s, { type: 'negotiate' }) : s]));

/**
 * What a leaked limit would cost: the partner could hold out for our limit
 * instead of the share the agents agreed.
 */
export function costOfLeakedLimit(s: DealState): number {
  const agreed = s.terms?.share;
  return agreed === undefined ? 0 : Math.round((dealById(s.id)!.amount * Math.max(0, s.seller.limit - agreed)) / 100);
}
