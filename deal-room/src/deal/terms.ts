/**
 * The commercial and legal points in the deal. Each one is a short list of
 * choices, ordered from best for us to worst for us, with the contract wording
 * for each. Documents, contract review, negotiation and approvals all read this
 * one list, so a term can never say two different things in two places.
 */
export const US = 'Corvenmoor Labs';
export const THEM = 'Tarnwick Cloud';

export type Grade = 'standard' | 'fallback' | 'outside';
export type Role = 'Partnerships manager' | 'Product manager' | 'Go-to-market lead' | 'Legal' | 'Security' | 'Finance' | 'Marketing' | 'Chief executive';

export interface Choice { id: string; label: string; grade: Grade; text: string; value?: number }
export interface Issue { id: IssueId; name: string; owner: Role; why: string; choices: Choice[] }
export type IssueId = 'share' | 'commit' | 'compute' | 'exclusive' | 'parity' | 'training' | 'breach' | 'liability' | 'term' | 'exit' | 'brand' | 'fund' | 'pay' | 'support';
export type Terms = Record<IssueId, string>;

const M = (n: number) => `$${n} million`;
const S: Grade = 'standard', F: Grade = 'fallback', O: Grade = 'outside';

export const ISSUES: Issue[] = [
  {
    id: 'share', name: 'Tarnwick’s share of each sale', owner: 'Finance', why: 'Every point comes straight out of our margin.',
    choices: ([[12, S], [15, S], [18, F], [20, O], [25, O]] as const).map(([n, grade]) => ({ id: `${n}`, value: n, label: `${n}%`, grade, text: `Tarnwick keeps ${n}% of the net revenue it collects from customers for the Models and pays the rest to Corvenmoor.` })),
  },
  {
    id: 'commit', name: 'Sales Tarnwick commits to each year', owner: 'Finance', why: 'Without a commitment, a listing can sit in a catalog and nobody sells it.',
    choices: [
      ...([[12, S], [8, S], [5, F]] as const).map(([n, grade]) => ({ id: `${n}`, value: n, label: M(n), grade, text: `Tarnwick commits to at least ${M(n)} of Model sales in each contract year. If it sells less, it pays Corvenmoor’s share of the shortfall.` })),
      { id: 'none', value: 0, label: 'No commitment', grade: O, text: 'Tarnwick will use reasonable efforts to sell the Models and makes no commitment to any amount of sales.' },
    ],
  },
  {
    id: 'compute', name: 'Computing we commit to buy each year', owner: 'Finance', why: 'It is real money, and it ties our costs to one supplier.',
    choices: [
      { id: 'none', value: 0, label: 'None', grade: S, text: 'Corvenmoor has no obligation to buy computing capacity from Tarnwick.' },
      ...([[5, S], [10, F], [20, O]] as const).map(([n, grade]) => ({ id: `${n}`, value: n, label: M(n), grade, text: `Corvenmoor will buy at least ${M(n)} of computing capacity from Tarnwick in each contract year.` })),
    ],
  },
  {
    id: 'exclusive', name: 'Exclusivity', owner: 'Chief executive', why: 'Our customers use more than one cloud. Locking to one closes the others.',
    choices: [
      { id: 'none', label: 'None', grade: S, text: 'This agreement is not exclusive. Corvenmoor may offer the Models directly and through any other company.' },
      { id: 'early', label: 'One feature, 60 days early', grade: F, text: 'Tarnwick will be the only cloud provider to offer the Private Tuning feature for its first 60 days. Everything else is not exclusive.' },
      { id: 'only', label: 'Tarnwick is the only cloud', grade: O, text: 'Tarnwick will be the only cloud provider that offers the Models for the length of this agreement.' },
    ],
  },
  {
    id: 'parity', name: 'When new models reach Tarnwick', owner: 'Product manager', why: 'Same-day launches mean product and engineering plan every release around the partner.',
    choices: [
      { id: '30', value: 30, label: 'Within 30 days', grade: S, text: 'Corvenmoor will make each new Model available through Tarnwick within 30 days of its public release.' },
      { id: '14', value: 14, label: 'Within 14 days', grade: F, text: 'Corvenmoor will make each new Model available through Tarnwick within 14 days of its public release.' },
      { id: '0', value: 0, label: 'Same day', grade: F, text: 'Corvenmoor will make each new Model available through Tarnwick on the same day as its public release.' },
    ],
  },
  {
    id: 'training', name: 'Use of customer data to train models', owner: 'Security', why: 'We promise every customer that nobody trains on their data.',
    choices: [
      { id: 'never', label: 'Never', grade: S, text: 'Neither party may use customer inputs or outputs to train or improve any model or service.' },
      { id: 'optin', label: 'Only with the customer’s written consent', grade: F, text: 'A party may use customer inputs or outputs to train a model only with that customer’s written consent.' },
      { id: 'improve', label: 'Tarnwick may use it to improve services', grade: O, text: 'Tarnwick may use customer inputs and outputs to operate and improve its services.' },
    ],
  },
  {
    id: 'breach', name: 'Notice after a security incident', owner: 'Security', why: 'We have our own customers and regulators to tell.',
    choices: [
      { id: '24', value: 24, label: '24 hours', grade: S, text: 'Each party will tell the other about a security incident affecting customer data within 24 hours of confirming it.' },
      { id: '48', value: 48, label: '48 hours', grade: F, text: 'Each party will tell the other about a security incident affecting customer data within 48 hours of confirming it.' },
      { id: '72', value: 72, label: '72 hours or no set time', grade: O, text: 'Each party will tell the other about a security incident affecting customer data within 72 hours of confirming it.' },
    ],
  },
  {
    id: 'liability', name: 'Limit on what we can owe', owner: 'Legal', why: 'One claim should not be able to cost more than the deal is worth.',
    choices: [
      { id: '1', value: 1, label: '1 year of fees', grade: S, text: 'Each party’s total liability is limited to the fees paid under this agreement in the 12 months before the claim.' },
      { id: '2', value: 2, label: '2 years of fees', grade: F, text: 'Each party’s total liability is limited to the fees paid under this agreement in the 24 months before the claim.' },
      { id: 'unlimited', label: 'No limit', grade: O, text: 'There is no limit on Corvenmoor’s liability under this agreement.' },
    ],
  },
  {
    id: 'term', name: 'Length of the agreement', owner: 'Legal', why: 'Prices and models change fast. A long term locks today’s guess in.',
    choices: ([[2, S], [3, F], [5, O]] as const).map(([n, grade]) => ({ id: `${n}`, value: n, label: `${n} years`, grade, text: `This agreement lasts ${n} years from its effective date. It renews only if both parties agree in writing.` })),
  },
  {
    id: 'exit', name: 'Notice to leave without a reason', owner: 'Legal', why: 'We need a way out if the partnership is not working.',
    choices: [
      ...([[90, S], [180, F]] as const).map(([n, grade]) => ({ id: `${n}`, value: n, label: `${n} days`, grade, text: `Either party may end this agreement for any reason with ${n} days’ written notice. Customers keep access for 12 months after it ends.` })),
      { id: 'none', label: 'No right to leave early', grade: O, text: 'Neither party may end this agreement for convenience. Either may end it if the other breaks it and does not fix the problem within 30 days.' },
    ],
  },
  {
    id: 'brand', name: 'Use of our name and claims about us', owner: 'Marketing', why: 'A wrong claim about an AI model is our problem, whoever published it.',
    choices: [
      { id: '10', value: 10, label: 'We approve within 10 working days', grade: S, text: 'Each party must get the other’s written approval before using its name or making claims about its products. Approval takes up to 10 working days.' },
      { id: '5', value: 5, label: 'We approve within 5 working days, or it counts as approved', grade: F, text: 'Each party must ask before using the other’s name or making claims about its products. A request about a name or claims counts as approved if there is no reply within 5 working days.' },
      { id: 'free', label: 'No approval needed', grade: O, text: 'Tarnwick may use Corvenmoor’s name and describe the Models in its marketing without asking first.' },
    ],
  },
  {
    id: 'fund', name: 'What we pay into joint marketing each year', owner: 'Go-to-market lead', why: 'It should pay for named activities, with results we can see.',
    choices: ([[250, S], [500, F], [1000, O]] as const).map(([n, grade]) => ({ id: `${n}`, value: n / 1000, label: n === 1000 ? '$1 million' : `$${n},000`, grade, text: `Corvenmoor will pay ${n === 1000 ? '$1,000,000' : `$${n},000`} into a joint marketing fund in each contract year. Both parties approve how it is spent.` })),
  },
  {
    id: 'pay', name: 'How soon Tarnwick pays us', owner: 'Finance', why: 'They collect from the customer. We wait.',
    choices: ([[45, S], [60, F], [90, O]] as const).map(([n, grade]) => ({ id: `${n}`, value: n, label: `${n} days`, grade, text: `Tarnwick will pay Corvenmoor within ${n} days of the end of the month in which it bills the customer.` })),
  },
  {
    id: 'support', name: 'Who answers customers first', owner: 'Product manager', why: 'They hold the customer’s contract, so they should take the first call.',
    choices: [
      { id: 'them', label: 'Tarnwick first, then us', grade: S, text: 'Tarnwick answers customer questions first. Corvenmoor helps with questions about how the Models behave.' },
      { id: 'us', label: 'We answer everything', grade: O, text: 'Corvenmoor answers all customer questions about the Models.' },
    ],
  },
];

export const issueOf = (id: IssueId): Issue => ISSUES.find((i) => i.id === id)!;
export const choiceOf = (id: IssueId, choice: string): Choice => issueOf(id).choices.find((c) => c.id === choice)!;
export const rankOf = (id: IssueId, choice: string): number => issueOf(id).choices.findIndex((c) => c.id === choice);

/** What we would like to sign, before anyone talks to Tarnwick. */
export const OPENING: Terms = {
  share: '15', commit: '8', compute: '5', exclusive: 'none', parity: '30', training: 'never', breach: '24',
  liability: '1', term: '2', exit: '90', brand: '10', fund: '250', pay: '45', support: 'them',
};

/** Share of sales it costs us to run the models for a customer. Made up, like every number here. */
export const RUN_COST = 0.38;
export const SALES = { low: 6, base: 14, high: 24 };

/** What product and go-to-market decide before the contract: what to sell, at what price, and who earns what. */
export interface Plan {
  models: string[];
  kits: string[];
  pay: 'use' | 'both' | 'seat';
  discount: number;
  match: 'same' | 'higher';
  own: 'same' | 'half' | 'fee';
}
export const PLAN: Plan = { models: ['swift', 'core'], kits: ['sdk', 'connector', 'tests'], pay: 'both', discount: 10, match: 'same', own: 'half' };
/** Assumptions behind the money. Made up, and shown on the page wherever they are used. */
export const YEARLY_PART = 0.6;
export const OWN_PART = 0.4;
export const MARKUP = 0.05;
export const BILLING_FEE = 3;
/** The largest discount a seller can give without asking finance. */
export const DISCOUNT_LIMIT = 10;

export const discountOf = (p: Plan) => (p.pay === 'both' ? p.discount : 0);
/** Average price paid for each dollar of list price. */
export const priceLevel = (p: Plan) => (p.match === 'higher' ? 1 + MARKUP : 1) * (1 - (YEARLY_PART * discountOf(p)) / 100);
/** Tarnwick's share, in percent, on a deal that we brought. */
export const ownShare = (share: number, own: Plan['own']) => (own === 'same' ? share : own === 'half' ? share / 2 : Math.min(share, BILLING_FEE));
/** Tarnwick's average share across the deals it brings and the deals we bring. */
export const averageShare = (t: Terms, p: Plan) => { const s = choiceOf('share', t.share).value!; return s * (1 - OWN_PART) + ownShare(s, p.own) * OWN_PART; };
/** How much more a customer must use before a discount leaves us the same money. Null when it never does. */
export function breakEven(share: number, discount: number): number | null {
  const keep = 1 - share / 100;
  const after = keep * (1 - discount / 100) - RUN_COST;
  return after <= 0 ? null : (keep - RUN_COST) / after - 1;
}

/** Year one in millions of dollars. `sales` is usage at list price. The commitment only matters when sales fall short of it. */
export function yearOne(t: Terms, atList: number, p: Plan = PLAN) {
  const keep = 1 - averageShare(t, p) / 100;
  const sales = atList * priceLevel(p);
  const committed = choiceOf('commit', t.commit).value!;
  const fund = choiceOf('fund', t.fund).value!;
  const received = sales * keep;
  const shortfall = Math.max(0, committed - sales) * keep;
  const running = atList * RUN_COST;
  return { sales, received, shortfall, running, fund, left: received + shortfall - running - fund };
}

/** Two terms that are each acceptable can still be a bad deal together. */
export function clashes(t: Terms): { issues: IssueId[]; text: string }[] {
  const out: { issues: IssueId[]; text: string }[] = [];
  if (t.exclusive === 'only' && t.commit === 'none') out.push({ issues: ['exclusive', 'commit'], text: 'We would be locked to one cloud that has promised to sell nothing.' });
  if (choiceOf('compute', t.compute).value! > choiceOf('commit', t.commit).value!) out.push({ issues: ['compute', 'commit'], text: 'We would commit to buy more from Tarnwick than it commits to sell for us.' });
  if (t.term !== '2' && t.exit === 'none') out.push({ issues: ['term', 'exit'], text: `A ${choiceOf('term', t.term).label.replace('years', 'year')} agreement with no way to leave early.` });
  return out;
}

export interface Approval { role: Role; reasons: string[] }

/** Who has to say yes, worked out from the terms. Standard terms need nobody extra. */
export function approvalsFor(t: Terms, p: Plan = PLAN): Approval[] {
  const need = new Map<Role, string[]>([['Legal', ['Reads the final wording of every agreement']], ['Chief executive', ['Signs for Corvenmoor']]]);
  const add = (role: Role, reason: string) => need.set(role, [...(need.get(role) ?? []), reason]);
  for (const issue of ISSUES) {
    const c = choiceOf(issue.id, t[issue.id]);
    if (c.grade === 'standard') continue;
    const line = `${issue.name}: ${c.label}`;
    if (issue.owner !== 'Chief executive') add(issue.owner, line);
    if (c.grade === 'outside' || issue.owner === 'Chief executive') add('Chief executive', `${line}${c.grade === 'outside' ? ' (outside our limits)' : ''}`);
  }
  if (discountOf(p) > DISCOUNT_LIMIT) add('Finance', `Discounts of up to ${p.discount}%, above the ${DISCOUNT_LIMIT}% limit`);
  for (const c of clashes(t)) add('Chief executive', c.text);
  return [...need].map(([role, reasons]) => ({ role, reasons })).sort((a, b) => +(a.role === 'Chief executive') - +(b.role === 'Chief executive'));
}

/** Approvals belong to these exact terms. Change one and the approval no longer counts. */
export const stamp = (t: Terms, extra = ''): string => ISSUES.map((i) => t[i.id]).join('|') + extra;
