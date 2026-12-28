/** The product and commercial choices: models, toolkits, prices and marketplace setup. Every number is made up except FEES. */
import { STALLED } from './story.ts';
import { choiceOf, discountOf, type Plan, type Role, type Terms } from './terms.ts';

/* Choose models and toolkits */
export interface Model { id: string; name: string; use: string; input: number; output: number; seconds: number }
/** Prices are dollars per million tokens. A token is a piece of a word. */
export const MODELS: Model[] = [
  { id: 'swift', name: 'Corven Swift', use: 'Fast, simple work', input: 0.5, output: 2.5, seconds: 0.6 },
  { id: 'core', name: 'Corven Core', use: 'Everyday business work', input: 3, output: 15, seconds: 1.8 },
  { id: 'deep', name: 'Corven Deep', use: 'Hard cases, where time matters less', input: 10, output: 50, seconds: 7 },
];
export const modelOf = (id: string) => MODELS.find((m) => m.id === id)!;
/** One job per blocked customer. Volumes are millions of tokens a month. `right` is the share of the customer's own examples each model got right. */
export interface Work { account: string; job: string; need: number; wait: number; input: number; output: number; right: Record<string, number> }
export const WORK: Work[] = [
  { account: 'Dovemarsh Bank', job: 'Review loan files', need: 92, wait: 10, input: 30_000, output: 7_300, right: { swift: 81, core: 94, deep: 96 } },
  { account: 'Granitefell Energy', job: 'Sort maintenance reports', need: 90, wait: 3, input: 35_000, output: 3_000, right: { swift: 84, core: 92, deep: 93 } },
  { account: 'Everwend Retail', job: 'Answer shoppers’ questions', need: 85, wait: 1, input: 100_000, output: 30_000, right: { swift: 88, core: 93, deep: 94 } },
  { account: 'Ironmarsh Insurance', job: 'Check disputed claims', need: 95, wait: 30, input: 6_000, output: 960, right: { swift: 72, core: 90, deep: 96 } },
];
/** Millions of dollars a year at list price. */
export const yearlyCost = (w: Work, m: Model) => ((w.input * m.input + w.output * m.output) * 12) / 1e6;
export const accurate = (w: Work, m: Model) => w.right[m.id] >= w.need;
export const quick = (w: Work, m: Model) => m.seconds <= w.wait;
/** The cheapest listed model that is right often enough and fast enough. */
export const bestFor = (w: Work, listed: string[]) => MODELS.filter((m) => listed.includes(m.id) && accurate(w, m) && quick(w, m)).sort((a, b) => yearlyCost(w, a) - yearlyCost(w, b))[0];
/** Every model has to pass safety and quality checks on Tarnwick's machines before launch. */
export const CHECK_WEEKS = 2;
export const CHECK_TIME = 4;

export interface Kit { id: string; name: string; weeks: number; asked: string[]; why: string }
export const KITS: Kit[] = [
  { id: 'sdk', name: 'Software development kit (SDK)', weeks: 3, asked: ['Dovemarsh Bank', 'Granitefell Energy', 'Everwend Retail'], why: 'Lets their developers call our models with the Tarnwick sign-in they already have.' },
  { id: 'connector', name: 'Data connector', weeks: 3, asked: ['Dovemarsh Bank', 'Granitefell Energy'], why: 'Lets an agent read files the customer keeps on Tarnwick, through the Model Context Protocol (MCP), without copying them out.' },
  { id: 'tests', name: 'Model test kit', weeks: 2, asked: ['Dovemarsh Bank', 'Ironmarsh Insurance'], why: 'Runs the customer’s own examples on each model, so they can pick the cheapest one that works.' },
  { id: 'starter', name: 'Starter projects', weeks: 2, asked: ['Everwend Retail'], why: 'Three working samples to copy: a shopping helper, a document reader and a report sorter.' },
  { id: 'agents', name: 'Agent building kit', weeks: 5, asked: [], why: 'Exciting to announce. No blocked customer has asked for it yet.' },
];
export const KIT_TIME = 8;
export const kitWeeks = (p: Plan) => KITS.filter((k) => p.kits.includes(k.id)).reduce((n, k) => n + k.weeks, 0);

/* Set up the marketplace */
export type Offer = 'public' | 'private' | 'reseller';
export const OFFERS: Record<Offer, { name: string; what: string }> = {
  public: { name: 'Public listing', what: 'Anyone can buy at list price, with standard terms.' },
  private: { name: 'Private offer', what: 'One customer sees its own price, terms and payment dates.' },
  reseller: { name: 'Reseller offer', what: 'A reseller the customer already uses makes the sale and adds its own fee.' },
};
export interface Buyer { id: string; who: string; need: string; fit: Offer; wrong: string }
export const BUYERS: Buyer[] = [
  { id: 'new', who: 'Teams trying us for the first time', need: 'Start today with no sales call', fit: 'public', wrong: 'They would have to wait for a seller before they could try it.' },
  { id: 'named', who: STALLED.filter((s) => s.cloud === 'Tarnwick' && s.blocker === 'cloud').slice(0, 3).map((s) => s.account).join(', '), need: 'A yearly price, their own legal terms and use of committed spend', fit: 'private', wrong: 'They each need their own price and terms.' },
  { id: 'approved', who: 'Buyers who must use an approved reseller', need: 'Buy from a supplier already on their list', fit: 'reseller', wrong: 'Their purchasing rules do not allow it.' },
];
export interface Check { id: string; name: string; owner: Role; text: string; fail?: string; fixed?: string }
export function setup(p: Plan, t: Terms): Check[] {
  const names = MODELS.filter((m) => p.models.includes(m.id)).map((m) => m.name).join(' and ');
  return [
    { id: 'seller', name: 'Seller account', owner: 'Finance', text: `Tax and bank details are checked. Tarnwick pays us within ${choiceOf('pay', t.pay).label}.` },
    { id: 'page', name: 'Listing page', owner: 'Go-to-market lead', text: `Offers ${names || 'no models yet'}. Every claim uses wording that passed our check.` },
    { id: 'price', name: 'Price plan', owner: 'Finance', text: `${PAY[p.pay].name}${discountOf(p) ? `, with up to ${p.discount}% off for a yearly commitment` : ''}. ${p.match === 'same' ? 'Same as our direct price.' : '5% above our direct price.'}` },
    { id: 'usage', name: 'Usage count', owner: 'Product manager', text: 'We used 1,000,000 tokens in a test account, and Tarnwick billed 1,000,000.' },
    { id: 'spend', name: 'Test purchase', owner: 'Partnerships manager', text: 'The test purchase went through and counted toward the customer’s committed spend.', fail: 'The purchase went through, but it did not count toward the customer’s committed spend. Dovemarsh Bank and Everwend Retail need that. The listing was missing a setting.', fixed: 'Turn on the setting and test again' },
    { id: 'help', name: 'Support path', owner: 'Product manager', text: `${choiceOf('support', t.support).label}. A test question reached the right team.` },
  ];
}

/* Set the price */
export const PAY: Record<Plan['pay'], { name: string; good: string; bad: string }> = {
  use: { name: 'Pay for what you use', good: 'Easy to start, with no commitment.', bad: 'Revenue moves every month, and large customers expect a better price.' },
  both: { name: 'Pay for use, with a yearly option', good: 'Easy to start, and it lets large customers use money they have already committed to Tarnwick.', bad: 'Someone has to control the discounts.' },
  seat: { name: 'Price per person', good: 'Predictable for the buyer.', bad: 'It fits none of the four blocked jobs. A shopping assistant has no fixed number of people, and heavy users could cost us more than they pay.' },
};

/** What three real marketplaces charge sellers for software sold as a service, read from each company's own pages on 2026-12-28. */
export interface Fee { name: string; href: string; rate: (millions: number, renewal: boolean) => number; note: string }
const tiers = (m: number, renewal: boolean) => (renewal || m >= 10 ? 1.5 : m >= 1 ? 2 : 3);
export const FEES: Fee[] = [
  { name: 'AWS Marketplace', href: 'https://docs.aws.amazon.com/marketplace/latest/userguide/listing-fees.html', rate: tiers, note: 'Private offers. Public listings pay 3%. A reseller sale adds 0.5 points.' },
  { name: 'Google Cloud Marketplace', href: 'https://cloud.google.com/terms/marketplace-revenue-share-schedule', rate: tiers, note: 'Private offers. Public listings pay 3%.' },
  { name: 'Microsoft Marketplace', href: 'https://learn.microsoft.com/en-us/partner-center/marketplace-offers/marketplace-commercial-transaction-capabilities-and-considerations', rate: (_, renewal) => (renewal ? 1.5 : 3), note: 'One rate for every size. Private offer renewals can get half off.' },
];
