import { describe, expect, it } from 'vitest';
import saved from '../../results/reader-test.json';
import { calendar, health, toCalendarFile } from './after';
import { SETTLED, theirTerms } from './bargain';
import { documents, toWord } from './documents';
import { BUYERS, bestFor, FEES, KIT_TIME, KITS, kitWeeks, MODELS, setup, WORK, yearlyCost } from './offer';
import { readClause } from './reader';
import { ASKED, draftAnswer, FROM_PEOPLE } from './rfi';
import { MINE, UNSEEN } from './score';
import { afterReview, checkClaim, launchCopy, launchOf, mark, reduce, START, type Deal } from './state';
import { around, JOBS, STEPS } from './steps';
import { ANNOUNCEMENT, CANDIDATES, failsMust, FEATURES, MEETING, readNotes, SHARED, STALLED } from './story';
import { approvalsFor, averageShare, breakEven, choiceOf, ISSUES, OPENING, PLAN, SALES, yearOne, type Terms } from './terms';

const play = (...steps: Parameters<typeof reduce>[1][]): Deal => steps.reduce(reduce, START);
const offer = (o: Partial<Terms>) => [{ type: 'set', patch: { offer: o } }, { type: 'offer' }] as const;
const DEAL = { share: '18', commit: '8', compute: '10', exclusive: 'early', term: '3' } as const;

describe('reading a contract', () => {
  it('reads all 50 of my own clauses', () => expect(MINE().filter((r) => !r.right)).toEqual([]));
  it('reports the saved score on the unseen clauses, and nobody has quietly tuned it', () => {
    const now = UNSEEN();
    expect(now.filter((r) => r.right).length).toBe(saved.rules.right);
    expect(saved.rows.map((r) => r.rules)).toEqual(now.map((r) => r.got));
    expect(saved.rows.filter((r) => r.modelRight).length).toBe(saved.claude.right);
    expect(saved.rows.every((r) => r.modelRight === (r.model === r.expected))).toBe(true);
  });
  it('keeps the worse of two sentences on one point', () => {
    const t = 'Each party’s total liability is limited to the fees paid in the twelve months before the claim. This limit does not apply to Corvenmoor’s obligations, for which its liability is unlimited.';
    expect(readClause(t).readings.map((r) => r.choice)).toEqual(['unlimited']);
  });
  it('finds what Tarnwick’s draft really asks for', () => {
    expect(theirTerms(OPENING)).toMatchObject({ training: 'improve', exclusive: 'only', liability: 'unlimited', share: '25', commit: 'none' });
  });
});

describe('earlier steps', () => {
  it('rules out a partner that dodges the must-have, whatever its score', () => expect(CANDIDATES.filter((c) => failsMust(c).length).map((c) => c.id)).toEqual(['mossfell']));
  it('does not treat a polite idea as a promise', () => {
    const notes = readNotes(MEETING);
    expect(notes.find((n) => n.text.includes('only cloud'))?.kind).toBe('idea');
    expect(notes.filter((n) => n.kind === 'promise').every((n) => /\bwill\b/i.test(n.text))).toBe(true);
  });
  it('never guesses at a security answer', () => {
    const s = ASKED.map((a) => [a.id, draftAnswer(a.text).status] as const).filter(([, x]) => x !== 'ready');
    expect(s.map(([, x]) => x).sort()).toEqual(['missing', 'old']);
    expect(s.every(([id]) => FROM_PEOPLE[id])).toBe(true);
    expect(draftAnswer('What is your favourite colour?').status).toBe('missing');
  });
  it('moves the launch when the scope is too big', () => {
    expect(launchOf(START.scope)).toBe('2027-04-13');
    expect(launchOf([...START.scope, 'tuning'])).toBe('2027-06-01');
  });
});

describe('models, prices and the marketplace', () => {
  const all = MODELS.map((m) => m.id);
  it('needs a different model for different jobs, and never picks a dearer one', () => {
    expect(WORK.map((w) => bestFor(w, all).id)).toEqual(['core', 'core', 'swift', 'deep']);
    expect(WORK.map((w) => bestFor(w, PLAN.models)?.id)).toEqual(['core', 'core', 'swift', undefined]);
  });
  it('prices each job at the value of the deal sales lost', () => {
    for (const w of WORK) expect(yearlyCost(w, bestFor(w, all)), w.account).toBeCloseTo(STALLED.find((s) => s.account === w.account)!.value, 1);
  });
  it('moves the launch for a third model, and fits the suggested toolkits', () => {
    expect(launchOf(START.scope, all)).toBe('2027-04-27');
    expect(kitWeeks(PLAN)).toBeLessThanOrEqual(KIT_TIME);
    expect(KITS.filter((k) => PLAN.kits.includes(k.id)).every((k) => k.asked.length >= 2)).toBe(true);
  });
  it('only suggests selling to customers the first release can serve', () => {
    const blocked = (a: string) => !bestFor(WORK.find((w) => w.account === a)!, PLAN.models) || FEATURES.some((f) => f.needs.includes(a) && !START.scope.includes(f.id));
    expect(START.accounts.filter((a) => WORK.some((w) => w.account === a) && blocked(a))).toEqual([]);
  });
  it('works out what a discount costs', () => {
    expect(averageShare(OPENING, PLAN)).toBeCloseTo(12);
    expect([10, 20, 30].map((d) => Math.round(breakEven(12, d)! * 100))).toEqual([21, 54, 112]);
    expect(breakEven(12, 0)).toBe(0);
    expect(breakEven(50, 30)).toBeNull();
    expect(yearOne(OPENING, 14, { ...PLAN, discount: 20 }).left).toBeLessThan(yearOne(OPENING, 14).left);
    expect(yearOne(OPENING, 14, { ...PLAN, pay: 'use', discount: 20 }).left).toBeGreaterThan(yearOne(OPENING, 14).left);
  });
  it('sends a large discount to finance, and drops approvals when the price changes', () => {
    expect(approvalsFor(OPENING).some((a) => a.role === 'Finance')).toBe(false);
    expect(approvalsFor(OPENING, { ...PLAN, discount: 20 }).find((a) => a.role === 'Finance')?.reasons[0]).toContain('20%');
    const d = play({ type: 'approve', role: 'Legal' });
    expect(d.approvals.Legal).toBe(mark(d));
    expect(d.approvals.Legal).not.toBe(mark(reduce(d, { type: 'set', patch: { plan: { ...PLAN, own: 'fee' } } })));
  });
  it('reopens only the step whose choice changed, plus approval and the listing', () => {
    const d = play({ type: 'done', step: 'models' }, { type: 'done', step: 'price' }, { type: 'done', step: 'market' }, { type: 'set', patch: { plan: { ...PLAN, discount: 5 } } });
    expect(d.done).toEqual(['models']);
  });
  it('puts the models, prices and deal rule into the agreement', () => {
    const text = (own: 'same' | 'half' | 'fee') => documents(OPENING, START.scope, '2027-04-13', { ...PLAN, own }).find((d) => d.id === 'distribution')!.sections.map((s) => s.text).join(' ');
    expect(text('half')).toContain('Corven Swift, Corven Core');
    expect(text('half')).toContain('up to 10% off');
    expect(text('half')).toContain('7.5%');
    expect(text('same')).toContain('The same share applies');
  });
  it('uses the published fee bands', () => {
    const at = (m: number, renewal = false) => FEES.map((f) => f.rate(m, renewal));
    expect(at(0.25)).toEqual([3, 3, 3]);
    expect(at(1)).toEqual([2, 2, 3]);
    expect(at(10)).toEqual([1.5, 1.5, 3]);
    expect(at(0.25, true)).toEqual([1.5, 1.5, 1.5]);
  });
  it('blocks the listing on the committed spend test', () => {
    expect(setup(PLAN, SETTLED).filter((c) => c.fail).map((c) => c.id)).toEqual(['spend']);
    expect(BUYERS.map((b) => b.fit)).toEqual(['public', 'private', 'reseller']);
  });
});

describe('view as a role', () => {
  it('gives every role its own steps, each with a part to play', () => {
    for (const j of Object.values(JOBS)) for (const s of j.steps) expect(j.parts[s], `${j.name} ${s}`).toBeTruthy();
  });
  it('moves back and next through that role’s steps only', () => {
    expect(around('partner').next?.id).toBe('meeting');
    expect(around('partner', 'partnerships').next?.id).toBe('split');
    expect(around('launch', 'product').back?.id).toBe('contract');
    expect(around('renew', 'market').next).toBeUndefined();
  });
});

describe('documents', () => {
  it('carry every chosen term, in the exact wording', () => {
    for (const t of [OPENING, SETTLED]) {
      const text = documents(t, START.scope, '2027-04-13').flatMap((d) => d.sections.map((s) => s.text)).join('\n');
      for (const i of ISSUES) expect(text, i.id).toContain(choiceOf(i.id, t[i.id]).text);
    }
  });
  it('read back as the terms they were drafted from', () => {
    for (const t of [OPENING, SETTLED]) {
      const clauses = documents(t, START.scope, '2027-04-13').filter((d) => d.id !== 'terms').flatMap((d) => d.sections.filter((s) => s.issue).map((s) => s.text));
      expect(theirTerms(t, clauses)).toEqual(t);
    }
  });
  it('read back correctly for every single choice', () => {
    for (const i of ISSUES) for (const c of i.choices) expect(readClause(c.text).readings.find((r) => r.issue === i.id)?.choice, `${i.id} ${c.id}`).toBe(c.id);
  });
  it('escape text in the Word file', () => {
    const d = documents(OPENING, START.scope, '2027-04-13')[0];
    expect(toWord({ ...d, sections: [{ ...d.sections[0], text: '<script>x</script>' }] })).not.toContain('<script>x');
  });
});

describe('negotiation and approval', () => {
  it('cannot be won by repeating the opening offer', () => {
    const d = play({ type: 'send-review' }, { type: 'offer' });
    expect(d.agreed).toBeNull();
    expect(d.replies).toHaveLength(1);
  });
  it('has more than one way to a deal', () => {
    expect(play({ type: 'send-review' }, ...offer(DEAL)).agreed).toMatchObject({ share: '18', compute: '10' });
    expect(play({ type: 'send-review' }, ...offer({ ...DEAL, share: '20', compute: '5' })).agreed).toMatchObject({ share: '20', compute: '5' });
    expect(play({ type: 'send-review' }, ...offer({ ...DEAL, compute: '5' })).agreed).toBeNull();
  });
  it('keeps points we held out of the settled terms', () => {
    const { terms, open } = afterReview(START);
    expect(terms.training).toBe('never');
    expect(open).toContain('exclusive');
    expect(terms.exclusive).toBe(OPENING.exclusive);
  });
  it('drops every approval when a term changes', () => {
    let d = play({ type: 'send-review' }, ...offer(DEAL));
    for (const a of approvalsFor(d.agreed!)) d = reduce(d, { type: 'approve', role: a.role });
    const all = (x: Deal) => approvalsFor(x.agreed!).filter((a) => x.approvals[a.role] === mark(x)).length;
    expect(all(d)).toBe(approvalsFor(d.agreed!).length);
    expect(all(reduce(d, { type: 'change', issue: 'pay', choice: '90' }))).toBe(0);
  });
  it('reopens later decisions when the proposal changes', () => {
    const d = play({ type: 'send-review' }, ...offer(DEAL), { type: 'done', step: 'negotiate' }, { type: 'set', patch: { terms: { ...OPENING, share: '12' } } });
    expect(d.agreed).toBeNull();
    expect(d.done).toEqual([]);
  });
  it('never leaves us more by accepting their draft', () => {
    for (const s of Object.values(SALES)) expect(yearOne(theirTerms(OPENING), s).left).toBeLessThan(yearOne(SETTLED, s).left);
  });
});

describe('launch, selling and renewal', () => {
  it('always offers a line that can be published, even on their terms', () => {
    const d = { ...START, agreed: theirTerms(OPENING) };
    for (const l of launchCopy(d).filter((x) => !x.check.ok)) expect(checkClaim(l.fix, d.agreed).ok && l.fix.length > 0, l.id).toBe(true);
  });
  it('blocks claims that are false or unproven, and every suggestion passes', () => {
    expect(launchCopy(START).filter((l) => !l.check.ok).map((l) => l.id)).toEqual(['best', 'only', 'quote']);
    for (const c of ANNOUNCEMENT.filter((x) => x.fix)) expect(checkClaim(c.fix, SETTLED).ok, c.fix).toBe(true);
    expect(checkClaim('Never used to train models.', { ...SETTLED, training: 'optin' }).ok).toBe(false);
  });
  it('starts only with accounts that agreed to be shared', () => expect(START.accounts.every((a) => SHARED.find((s) => s.account === a)?.ok)).toBe(true));
  it('gives three different answers at the review', () => expect(new Set((['ahead', 'mixed', 'behind'] as const).map((o) => health(SETTLED, o).verdict)).size).toBe(3));
  it('puts the dates in order and in the calendar file', () => {
    const dates = calendar(SETTLED, '2027-04-13');
    expect(dates.map((d) => d.date)).toEqual([...dates.map((d) => d.date)].sort());
    expect(toCalendarFile(dates).match(/BEGIN:VEVENT/g)).toHaveLength(dates.length);
  });
});

it('every step names a skill that exists', () => {
  const skills = Object.keys(import.meta.glob('../../../skills/*/*/SKILL.md')).map((p) => p.split('/').at(-2));
  for (const s of STEPS) expect(skills, s.id).toContain(s.skill);
});
