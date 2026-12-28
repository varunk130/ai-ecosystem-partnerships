/**
 * Reads contract wording and works out which point each sentence is about and
 * what it commits us to. These are written rules, not an AI model, so the same
 * text always gives the same answer and every finding can quote its source.
 */
import { choiceOf, ISSUES, rankOf, type IssueId } from './terms.ts';

export interface Reading { issue: IssueId; choice: string; quote: string }
export interface Trap { id: string; quote: string; title: string; why: string; ask: string }

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, five: 5, ten: 10, twelve: 12, fourteen: 14, fifteen: 15, eighteen: 18, twenty: 20, 'twenty-five': 25, 'twenty-four': 24, thirty: 30, 'thirty-six': 36, 'forty-five': 45, 'forty-eight': 48, sixty: 60, 'seventy-two': 72, ninety: 90, 'one hundred eighty': 180 };
const NUM = '(?<![\\w-])(?:[a-z-]+(?: hundred [a-z]+)? \\((\\d+)\\s*%?\\)|(\\d+)|(' + Object.keys(WORDS).sort((a, b) => b.length - a.length).join('|') + '))';
const number = (text: string, unit: string): number | null => {
  const m = text.match(new RegExp(NUM + '[\\s-]*' + unit, 'i'));
  if (!m) return null;
  return m[1] ? +m[1] : m[2] ? +m[2] : WORDS[m[3].toLowerCase()];
};
const dollars = (text: string): number | null => {
  const m = text.match(/\$\s?([\d,.]+)\s*(million|m\b)?/i);
  if (!m) return null;
  const n = parseFloat(m[1].replace(/,/g, ''));
  return m[2] ? n : n / 1_000_000;
};
/** Match a number to the listed choice, rounding toward the one that is worse for us. */
const pick = (issue: IssueId, n: number | null, scale = 1): string | null => {
  if (n === null) return null;
  const list = ISSUES.find((i) => i.id === issue)!.choices.filter((c) => c.value !== undefined);
  const up = list[0].value! < list.at(-1)!.value!;
  const hit = list.find((c) => (up ? c.value! * scale >= n : c.value! * scale <= n)) ?? list.at(-1)!;
  return hit.id;
};

type Rule = [IssueId, (s: string) => string | null];
const RULES: Rule[] = [
  ['share', (s) => {
    if (!/\b(revenue|margin|amounts collected|revenue share)\b/i.test(s)) return null;
    const pct = number(s, '(?:%|per ?cent)') ?? (s.match(/(\d+)\s?%/) ? +s.match(/(\d+)\s?%/)![1] : null);
    if (pct === null) return null;
    return pick('share', /Corvenmoor (?:shall |will )?(?:receives?|keeps?|retains?)/i.test(s) ? 100 - pct : pct);
  }],
  ['compute', (s) => {
    if (!/Corvenmoor/i.test(s) || !/\b(compute|computing|infrastructure)\b/i.test(s)) return null;
    if (/no (obligation|commitment)/i.test(s)) return 'none';
    return pick('compute', dollars(s));
  }],
  ['commit', (s) => {
    if (!/Tarnwick/i.test(s)) return null;
    if (/(no minimum|makes no .*commitment|nothing .*obliges? Tarnwick to sell)/i.test(s)) return 'none';
    if (/\bsales\b/i.test(s) && /(minimum|no less than|at least|guarantee|commits?)/i.test(s)) return pick('commit', dollars(s));
    return /(reasonable|best) (efforts|endeavou?rs)/i.test(s) && /\b(sell|sales|promote|market)\b/i.test(s) ? 'none' : null;
  }],
  ['exclusive', (s) => {
    if (/non-?exclusive|not exclusive/i.test(s)) return 'none';
    if (!/(exclusive|no (other )?cloud provider|any other (cloud|provider)|only cloud|other than Tarnwick)/i.test(s)) return null;
    return number(s, 'days') && /feature|tuning/i.test(s) ? 'early' : 'only';
  }],
  ['parity', (s) => {
    if (!/\bnew models?\b/i.test(s)) return null;
    if (/(simultaneous|same (day|time)|concurrent)/i.test(s)) return '0';
    return pick('parity', number(s, '(?:calendar )?days'));
  }],
  ['training', (s) => {
    if (!/(service data|customer (content|data|inputs?)|prompts|inputs)/i.test(s)) return null;
    if (/(neither party|shall not|may not|will not|must not).*(train|fine-tune|improve)/i.test(s)) return 'never';
    if (/train|fine-tune/i.test(s) && /consent|opt(s|ed)?[- ]in/i.test(s)) return 'optin';
    return /\b(improve|develop|enhance\w*|train|analytics)\b/i.test(s) ? 'improve' : null;
  }],
  ['breach', (s) => {
    if (!/(security (incident|breach)|data breach)/i.test(s) || !/(notif|notice|inform|tell)/i.test(s)) return null;
    return pick('breach', number(s, 'hours') ?? 999);
  }],
  ['liability', (s) => {
    if (!/(liabilit|limitations? in this)/i.test(s)) return null;
    if (/(unlimited|no limit|shall not apply to Corvenmoor)/i.test(s)) return 'unlimited';
    const months = number(s, 'months');
    return pick('liability', months ? months / 12 : number(s, '(?:times|x\\b)') ?? number(s, 'years?'));
  }],
  ['term', (s) => {
    if (!/(initial term|remain in force|this agreement (lasts|commences|continues))/i.test(s)) return null;
    const months = number(s, 'months');
    return pick('term', months ? months / 12 : number(s, 'years?'));
  }],
  ['exit', (s) => {
    if (!/(for convenience|without cause|for any reason)/i.test(s) || !/(terminat|end)/i.test(s)) return null;
    if (/neither party may/i.test(s)) return 'none';
    return pick('exit', number(s, 'days'));
  }],
  ['brand', (s) => {
    if (!/(trademark|logo|\bname\b|marketing materials|claims)/i.test(s)) return null;
    if (/(deemed|counts? as) approved/i.test(s)) return '5';
    if (/(discretion|without (asking|approval))/i.test(s)) return 'free';
    return /(written (consent|approval))/i.test(s) ? '10' : null;
  }],
  ['fund', (s) => (/(joint marketing|co-marketing|marketing fund)/i.test(s) && dollars(s) !== null ? pick('fund', dollars(s)) : null)],
  ['pay', (s) => {
    const net = s.match(/\bnet (\d+)/i);
    if (net) return pick('pay', +net[1]);
    return /(remit|will pay|shall pay)/i.test(s) && /days/i.test(s) ? pick('pay', number(s, 'days')) : null;
  }],
  ['support', (s) => {
    if (!/support|customer questions/i.test(s)) return null;
    if (/Corvenmoor (shall |will )?(provides?|answers?) (all|first|tier 1|level 1)/i.test(s)) return 'us';
    return /Tarnwick (shall |will |is )?(provides?|answers?|responsible)/i.test(s) ? 'them' : null;
  }],
];

/** Wording that is not one of our points but can still hurt later. */
const TRAPS: { id: string; test: RegExp; title: string; why: string; ask: string }[] = [
  { id: 'renew', test: /(automatically renew|renews? automatically|successive .*terms?)/i, title: 'It renews by itself', why: 'Miss one date and we are in for another full term.', ask: 'It renews only if both parties agree in writing.' },
  { id: 'link', test: /(as (posted|updated|amended) (at|from time to time)|terms (posted|published) at)/i, title: 'They can change the rules on a web page', why: 'A linked policy can change after we sign, without us agreeing.', ask: 'Changes to linked policies apply only after 60 days’ notice, and we may leave if we object.' },
  { id: 'price', test: /(most favou?red|no less favou?rable|lowest price offered)/i, title: 'They always get our best price', why: 'One discount to one customer would reset the price for every Tarnwick sale.', ask: 'Remove this. Prices are set in the pricing schedule.' },
];

export const sentences = (text: string): string[] => text.split(/(?<=[.;])\s+(?=[A-Z“"])/).map((s) => s.trim()).filter(Boolean);

export function readClause(text: string): { readings: Reading[]; traps: Trap[] } {
  const readings: Reading[] = [];
  const traps: Trap[] = [];
  for (const s of sentences(text)) {
    for (const [issue, rule] of RULES) {
      const choice = rule(s);
      if (!choice) continue;
      // Two sentences on one point: keep the one that is worse for us. The second often takes back the first.
      const at = readings.findIndex((r) => r.issue === issue);
      if (at < 0) readings.push({ issue, choice, quote: s });
      else if (rankOf(issue, choice) > rankOf(issue, readings[at].choice)) readings[at] = { issue, choice, quote: s };
    }
    for (const { test, ...t } of TRAPS) if (test.test(s)) traps.push({ ...t, quote: s });
  }
  return { readings, traps };
}

export const gradeOf = (r: Reading) => choiceOf(r.issue, r.choice).grade;
