/** What the signed terms mean once the deal is running. */
import { addDays } from './state.ts';
import { OUTCOMES, type Outcome } from './story.ts';
import { choiceOf, type Terms } from './terms.ts';

export const STARTS = '2027-03-01';
const years = (iso: string, n: number) => `${+iso.slice(0, 4) + n}${iso.slice(4)}`;
const m = (n: number) => `$${n.toFixed(1).replace(/\.0$/, '')} million`;

export interface KeyDate { date: string; what: string }
export function calendar(t: Terms, launch: string, scope: string[] = []): KeyDate[] {
  const ends = years(STARTS, choiceOf('term', t.term).value!);
  const out: KeyDate[] = [
    { date: STARTS, what: 'The agreement starts' },
    { date: launch, what: 'Launch day' },
    { date: addDays(launch, 90), what: 'First quarterly business review' },
    { date: addDays(ends, -180), what: 'Start the renewal decision' },
    { date: ends, what: 'The agreement ends unless both sides renew in writing' },
  ];
  const commit = choiceOf('commit', t.commit).value!;
  if (commit) out.push({ date: years(STARTS, 1), what: `Check Tarnwick’s ${m(commit)} sales commitment and bill any shortfall` });
  if (t.exclusive === 'early' && scope.includes('tuning')) out.push({ date: addDays(launch, 60), what: 'Private Tuning can go to other clouds' });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export function toCalendarFile(dates: KeyDate[]): string {
  const d = (iso: string) => iso.replace(/-/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Partner Deal Room demo//EN',
    ...dates.flatMap((k, i) => ['BEGIN:VEVENT', `UID:${i}-${d(k.date)}@partner-deal-room.example`, 'DTSTAMP:20270111T000000Z', `DTSTART;VALUE=DATE:${d(k.date)}`, `SUMMARY:${k.what.replace(/[,;]/g, (c) => '\\' + c)}`, 'END:VEVENT']),
    'END:VCALENDAR', ''].join('\r\n');
}

export function health(t: Terms, o: Outcome) {
  const r = OUTCOMES[o];
  const commit = choiceOf('commit', t.commit).value!;
  const due = commit * 0.75;
  const gap = Math.max(0, due - r.sales);
  const rows = [
    { name: 'Sales', plan: commit ? `${m(due)} by now (${m(commit)} a year)` : 'No commitment', actual: m(r.sales), ok: commit ? r.sales >= due : r.sales >= 5 },
    { name: 'Customers buying', plan: 'At least 10, so no single one decides the result', actual: `${r.accounts}`, ok: r.accounts >= 10 },
    { name: 'Payments on time', plan: `Within ${t.pay} days`, actual: `${r.onTime}%`, ok: r.onTime >= 95 },
    { name: 'Security incidents', plan: `Told within ${t.breach} hours`, actual: r.incidents ? `${r.incidents}, told in 31 hours` : 'None', ok: !r.incidents || +t.breach >= 31 },
  ];
  const off = rows.filter((x) => !x.ok).length;
  const exit = t.exit === 'none' ? 'There is no right to leave early, so the review is the only lever.' : `We can leave with ${t.exit} days’ notice if it does not improve.`;
  if (o === 'ahead' && !off) return { rows, verdict: 'Grow it.', action: 'Every measure is on track. Use the review to plan the second release and Asia Pacific.', asks: ['Agree the date for Private Tuning', 'Add Asia Pacific, which Tarnwick opened in July', 'Ask for one customer who will let us name them'] };
  if (o === 'behind') return { rows, verdict: 'Fix it or leave.', action: `${off} measures are off track. Agree a 90-day plan. ${exit}`, asks: [commit ? `Tell Tarnwick it is ${m(gap)} behind its commitment` : 'Ask for a sales commitment. Without one, we have nothing to hold them to', 'Agree seller training dates, with names', 'Find out why payments are late'] };
  return { rows, verdict: 'Keep it, with changes.', action: gap || off ? `${off} measures are off track. Spread the sales before renewing.` : 'Sales are on track, and too few customers account for them.', asks: ['Move joint marketing money toward new accounts', 'Give each Tarnwick region one named target', ...(gap ? [`Close the ${m(gap)} gap to the commitment`] : [])] };
}
