import { FOR_MEETING, lawyersSettle, replyTo, SETTLED, suggest, theirTerms, type Decision, type Reply } from './bargain.ts';
import { ANNOUNCEMENT, BUILD_WEEKS, FEATURES, LAUNCH, MEETING, SHARED, type GroupId, type NoteKind, type Outcome, type Route } from './story.ts';
import { CHECK_TIME, CHECK_WEEKS, type Offer } from './offer.ts';
import { ISSUES, OPENING, PLAN, stamp, type IssueId, type Plan, type Role, type Terms } from './terms.ts';

export type StepId = 'need' | 'partner' | 'meeting' | 'models' | 'questions' | 'scope' | 'price' | 'split' | 'terms' | 'contract' | 'negotiate' | 'approve' | 'market' | 'launch' | 'sell' | 'renew';

export interface Deal {
  route: Route;
  win: number;
  weights: Record<GroupId, number>;
  notes: string;
  kinds: Record<string, NoteKind>;
  asked: Record<string, 'asked' | 'approved'>;
  scope: string[];
  plan: Plan;
  offers: Record<string, Offer>;
  setup: string[];
  terms: Terms;
  review: Partial<Record<IssueId, Decision>>;
  keptTraps: string[];
  sent: boolean;
  offer: Partial<Terms>;
  replies: Reply[];
  agreed: Terms | null;
  approvals: Partial<Record<Role, string>>;
  signed: string | null;
  copy: Record<string, 'original' | 'fixed'>;
  accounts: string[];
  outcome: Outcome;
  done: StepId[];
}

export const START: Deal = {
  route: 'one', win: 50, weights: { reach: 2, product: 2, trust: 2, selling: 2 }, notes: MEETING, kinds: {}, asked: {},
  scope: FEATURES.filter((f) => f.id !== 'tuning' && f.id !== 'batch').map((f) => f.id), plan: PLAN, offers: {}, setup: [], terms: OPENING, review: {}, keptTraps: [], sent: false,
  offer: {}, replies: [], agreed: null, approvals: {}, signed: null, copy: {}, accounts: SHARED.filter((s) => s.ok).slice(0, 3).map((s) => s.account), outcome: 'mixed', done: [],
};

export type Action =
  | { type: 'set'; patch: Partial<Deal> }
  | { type: 'done'; step: StepId }
  | { type: 'send-review' }
  | { type: 'offer' }
  | { type: 'approve'; role: Role }
  | { type: 'change'; issue: IssueId; choice: string }
  | { type: 'reset' };

/** Points where Tarnwick's draft differs from what we proposed. */
export const changed = (d: Deal): { issue: IssueId; theirs: string }[] => {
  const theirs = theirTerms(d.terms);
  return ISSUES.filter((i) => theirs[i.id] !== d.terms[i.id]).map((i) => ({ issue: i.id, theirs: theirs[i.id] }));
};
export const decisionOn = (d: Deal, id: IssueId, theirs: string): Decision => d.review[id] ?? suggest(id, theirs);

/** The terms once the lawyers have settled the wording. Points held for the meeting stay at our proposal. */
export function afterReview(d: Deal): { terms: Terms; open: IssueId[] } {
  const terms = { ...d.terms };
  const open: IssueId[] = [];
  for (const { issue, theirs } of changed(d)) {
    if (decisionOn(d, issue, theirs) === 'accept') terms[issue] = theirs;
    else if (FOR_MEETING.includes(issue)) open.push(issue);
    else terms[issue] = lawyersSettle(issue, d.terms[issue]);
  }
  return { terms, open };
}

/** The deal as it stands. A visitor who jumps ahead gets a sample settlement, and the page says so. */
export const finalTerms = (d: Deal): Terms => d.agreed ?? SETTLED;

export const weeksOf = (scope: string[]) => FEATURES.filter((f) => scope.includes(f.id)).reduce((n, f) => n + f.weeks, 0);
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86_400_000).toISOString().slice(0, 10);
/** Building and checking happen side by side, so the slower one sets the date. */
export const launchOf = (scope: string[], models: string[] = PLAN.models) => addDays(LAUNCH, 7 * Math.max(0, weeksOf(scope) - BUILD_WEEKS, models.length * CHECK_WEEKS - CHECK_TIME));
export const mark = (d: Deal) => stamp(finalTerms(d), JSON.stringify([d.scope, d.plan]));

/** What a step decided, once that step's inputs change later, has to be looked at again. */
const AFTER: StepId[] = ['terms', 'contract', 'negotiate', 'approve'];
const DECIDED_IN: Record<keyof Plan, StepId> = { models: 'models', kits: 'models', pay: 'price', discount: 'price', match: 'price', own: 'split' };

export function reduce(d: Deal, a: Action): Deal {
  switch (a.type) {
    case 'set': {
      const next = { ...d, ...a.patch };
      if (a.patch.terms) return { ...next, review: {}, keptTraps: [], sent: false, offer: {}, replies: [], agreed: null, signed: null, done: d.done.filter((s) => !AFTER.includes(s) && (s !== 'split' || a.patch.terms!.share === d.terms.share)) };
      if (a.patch.plan) {
        const moved = (Object.keys(DECIDED_IN) as (keyof Plan)[]).filter((k) => a.patch.plan![k] !== d.plan[k]).map((k) => DECIDED_IN[k]);
        return { ...next, setup: [], signed: null, done: d.done.filter((s) => !moved.includes(s) && s !== 'approve' && s !== 'market') };
      }
      if (a.patch.scope) return { ...next, signed: null, done: d.done.filter((s) => s !== 'scope' && s !== 'approve') };
      return next;
    }
    case 'done':
      return d.done.includes(a.step) ? d : { ...d, done: [...d.done, a.step] };
    case 'send-review': {
      const { terms, open } = afterReview(d);
      const offer = Object.fromEntries(open.map((i) => [i, terms[i]])) as Partial<Terms>;
      return { ...d, sent: true, offer, replies: [], agreed: open.length ? null : terms, approvals: {}, signed: null, done: [...d.done.filter((s) => !['contract', 'negotiate', 'approve'].includes(s)), 'contract'] };
    }
    case 'offer': {
      const base = afterReview(d).terms;
      const reply = replyTo(d.offer, base);
      return { ...d, replies: [...d.replies, reply], agreed: reply.agreed ? { ...base, ...d.offer } : null, signed: null };
    }
    case 'approve':
      return { ...d, approvals: { ...d.approvals, [a.role]: mark(d) } };
    case 'change':
      return { ...d, agreed: { ...finalTerms(d), [a.issue]: a.choice }, signed: null, done: d.done.filter((s) => s !== 'approve') };
    case 'reset':
      return START;
  }
}

/** Checks one sentence of marketing copy against the agreement and the evidence we hold. */
export interface Check { ok: boolean; why: string }
const CUSTOMERS = SHARED.map((s) => s.account);
export function checkClaim(text: string, t: Terms): Check {
  const named = CUSTOMERS.find((c) => text.includes(c));
  if (named) return { ok: false, why: `We need ${named}’s written permission before we name it. We do not have it.` };
  if (/exclusiv|only (on|available)|nowhere else/i.test(text)) return t.exclusive === 'only' ? { ok: true, why: 'Matches the exclusivity in the agreement.' } : { ok: false, why: 'Not true. The agreement lets us sell through any cloud.' };
  if (/\b(most|best|fastest|leading|smartest|safest|better than|number one|#1)\b/i.test(text)) return { ok: false, why: 'A comparison needs published evidence that both companies have checked. There is none.' };
  if (/\d+ ?%|\d+x\b/i.test(text)) return { ok: false, why: 'A number needs a source. None is attached.' };
  if (/train/i.test(text)) return t.training === 'never' ? { ok: true, why: 'Matches the data protection terms.' } : { ok: false, why: 'The data terms allow some training, so “never” would be false.' };
  if (/committed/i.test(text)) return { ok: true, why: 'Tarnwick confirmed this in its answers.' };
  return { ok: true, why: 'No claim that needs evidence.' };
}
export const launchCopy = (d: Deal) => ANNOUNCEMENT.map((c) => {
  const original = checkClaim(c.text, finalTerms(d));
  const useFix = (d.copy[c.id] ?? 'original') === 'fixed';
  return { ...c, original, now: useFix ? c.fix : c.text, check: useFix ? checkClaim(c.fix, finalTerms(d)) : original, useFix };
});
