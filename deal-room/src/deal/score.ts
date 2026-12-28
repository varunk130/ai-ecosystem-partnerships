import { BLIND } from './reader.blind.ts';
import { CASES } from './reader.cases.ts';
import { readClause } from './reader.ts';

export interface Scored { text: string; expected: string; got: string; right: boolean }
/** Right means it found the point, read the choice correctly, and claimed nothing else. */
export function score(set: typeof CASES): Scored[] {
  return set.map(([text, issue, choice]) => {
    const got = readClause(text).readings.map((r) => `${r.issue}: ${r.choice}`).join(', ') || 'nothing';
    const expected = issue ? `${issue}: ${choice}` : 'nothing';
    return { text, expected, got, right: got === expected };
  });
}
export const MINE = () => score(CASES);
export const UNSEEN = () => score(BLIND);
