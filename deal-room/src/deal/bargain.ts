/** The negotiation. A person makes every offer. Tarnwick's reply follows the stances in story.ts. */
import { DRAFT, STANCES } from './story.ts';
import { readClause } from './reader.ts';
import { choiceOf, ISSUES, issueOf, rankOf, type IssueId, type Terms } from './terms.ts';

/** What a set of clauses would commit us to, read from the text. Points it does not mention stay as we proposed. */
export function theirTerms(ours: Terms, clauses = DRAFT.map((d) => d.text)): Terms {
  const t = { ...ours };
  for (const text of clauses) for (const r of readClause(text).readings) t[r.issue] = r.choice;
  return t;
}

/** The big commercial points go to the meeting. The lawyers settle the rest in writing. */
export const FOR_MEETING: IssueId[] = ['share', 'commit', 'compute', 'exclusive', 'parity', 'term', 'fund'];

export type Decision = 'accept' | 'hold';
/** Suggested answer to each change: accept it when our policy allows it, hold it when it does not. */
export const suggest = (id: IssueId, theirs: string): Decision => (choiceOf(id, theirs).grade === 'outside' ? 'hold' : 'accept');

/** Where the lawyers land on a point we held: our wording, or the least Tarnwick's lawyers will accept. */
export function lawyersSettle(id: IssueId, ours: string): string {
  const floor = STANCES[id]?.floor ?? ours;
  return rankOf(id, floor) > rankOf(id, ours) ? floor : ours;
}

export interface Line { issue: IssueId; ok: boolean; text: string }
export interface Reply { offer: Partial<Terms>; lines: Line[]; agreed: boolean }

export function replyTo(offer: Partial<Terms>, all: Terms): Reply {
  const lines = (Object.keys(offer) as IssueId[]).map((id): Line => {
    const s = STANCES[id];
    const pick = offer[id]!;
    if (!s) return { issue: id, ok: true, text: 'That works.' };
    const moved = s.moves && s.moves.is.includes(({ ...all, ...offer } as Terms)[s.moves.when]);
    const floor = moved ? s.moves!.floor : s.floor;
    if (rankOf(id, pick) >= rankOf(id, floor)) return { issue: id, ok: true, text: rankOf(id, pick) >= rankOf(id, s.ask) ? 'Agreed.' : `We can live with ${lower(choiceOf(id, pick).label)}.` };
    return { issue: id, ok: false, text: `${s.because} ${s.moves && !moved ? s.moves.line : `We could accept ${lower(choiceOf(id, floor).label)}.`}` };
  });
  return { offer, lines, agreed: lines.every((l) => l.ok) };
}
const lower = (s: string) => (/^(We|Tarnwick|\$|\d)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

/** What they want, what they need, and what we could give for it. */
export function prep(open: IssueId[]) {
  return ISSUES.filter((i) => open.includes(i.id) && STANCES[i.id]).map((i) => ({ issue: i, stance: STANCES[i.id]! }));
}
/** "1 point goes", "3 points go", "No points go". */
export const toMeeting = (n: number) => `${n || 'No'} commercial ${n === 1 ? 'point goes' : 'points go'} to the meeting.`;
export const nameOf = (id: IssueId) => issueOf(id).name;

/** A final set that both sides accept. Used when a visitor jumps ahead of the negotiation. */
export const SETTLED: Terms = {
  share: '18', commit: '8', compute: '10', exclusive: 'early', parity: '14', training: 'never', breach: '48',
  liability: '2', term: '3', exit: '180', brand: '5', fund: '500', pay: '60', support: 'them',
};
