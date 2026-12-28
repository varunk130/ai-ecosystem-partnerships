import { describe, expect, it } from 'vitest';
import saved from '../../results/reader-test.json';
import { calendar, health, toCalendarFile } from './after';
import { SETTLED, theirTerms } from './bargain';
import { documents, toWord } from './documents';
import { readClause } from './reader';
import { ASKED, draftAnswer, FROM_PEOPLE } from './rfi';
import { MINE, UNSEEN } from './score';
import { afterReview, checkClaim, launchCopy, launchOf, mark, reduce, START, type Deal } from './state';
import { STEPS } from './steps';
import { ANNOUNCEMENT, CANDIDATES, failsMust, MEETING, readNotes, SHARED } from './story';
import { approvalsFor, choiceOf, ISSUES, OPENING, SALES, yearOne, type Terms } from './terms';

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
