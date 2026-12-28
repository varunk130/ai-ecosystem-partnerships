/** The one deal in this demo. Every company, person and number is made up. */
import type { IssueId } from './terms.ts';

export const TODAY = '2027-01-11';
export const LAUNCH = '2027-04-13';

/* Step 1. Deals we lost or stalled on last quarter, from the sales team's notes. */
export type Blocker = 'cloud' | 'price' | 'feature';
export interface Stalled { account: string; value: number; blocker: Blocker; cloud: string; note: string }
export const STALLED: Stalled[] = [
  { account: 'Dovemarsh Bank', value: 2.4, blocker: 'cloud', cloud: 'Tarnwick', note: 'Wants to buy through its Tarnwick contract. A new supplier review takes nine months.' },
  { account: 'Granitefell Energy', value: 1.8, blocker: 'cloud', cloud: 'Tarnwick', note: 'Data cannot leave its Tarnwick network.' },
  { account: 'Everwend Retail', value: 1.5, blocker: 'cloud', cloud: 'Tarnwick', note: 'Has money already committed to Tarnwick and wants to spend it on us.' },
  { account: 'Ironmarsh Insurance', value: 1.3, blocker: 'cloud', cloud: 'Tarnwick', note: 'Security team only approves tools inside Tarnwick.' },
  { account: 'Helixfen Biosciences', value: 1.1, blocker: 'cloud', cloud: 'Mossfell', note: 'Runs everything on Mossfell.' },
  { account: 'Quarrywend Minerals', value: 0.9, blocker: 'cloud', cloud: 'Thistlefen', note: 'Asked for a Thistlefen listing.' },
  { account: 'Harborwend Freight', value: 0.8, blocker: 'price', cloud: 'Tarnwick', note: 'Picked a cheaper model.' },
  { account: 'Orchardfell Foods', value: 0.6, blocker: 'feature', cloud: 'Mossfell', note: 'Needed voice input, which we do not have.' },
];
export type Route = 'direct' | 'one' | 'all';
/** Engineering weeks to connect to one cloud, and how many weeks the team has before the April launch. */
export const WEEKS_PER_CLOUD = 14;
export const TEAM_WEEKS = 18;

/* Step 2. Three clouds answered the same request for information. */
export interface Candidate { id: string; name: string; reach: string; answers: Record<string, { text: string; score: number }> }
export interface Question { id: string; group: GroupId; ask: string; must?: string }
export type GroupId = 'reach' | 'product' | 'trust' | 'selling';
export const GROUPS: Record<GroupId, string> = { reach: 'Reaches our buyers', product: 'Fits our product', trust: 'Protects customer data', selling: 'Will really sell it' };
export const QUESTIONS: Question[] = [
  { id: 'contract', group: 'reach', ask: 'Can customers pay for us from money they already committed to you?' },
  { id: 'regions', group: 'reach', ask: 'Which regions can run our models?' },
  { id: 'network', group: 'product', ask: 'Can customers keep traffic inside a private network?' },
  { id: 'metering', group: 'product', ask: 'How is usage measured and billed?' },
  { id: 'training', group: 'trust', ask: 'Will you ever use our customers’ data to train or improve your services?', must: 'Must be a clear no' },
  { id: 'audit', group: 'trust', ask: 'Can customers see a log of every request?' },
  { id: 'sales', group: 'selling', ask: 'Do your salespeople get paid for selling our models?' },
  { id: 'rival', group: 'selling', ask: 'Do you sell models of your own that compete with ours?' },
];
export const CANDIDATES: Candidate[] = [
  {
    id: 'tarnwick', name: 'Tarnwick Cloud', reach: '4 of our 6 blocked deals',
    answers: {
      contract: { text: 'Yes. Purchases count in full toward the customer’s committed spend.', score: 3 },
      regions: { text: 'United States and Europe today. Asia Pacific from July.', score: 2 },
      network: { text: 'Yes, in every region, with no public internet route.', score: 3 },
      metering: { text: 'Per token, reported hourly. Your team must connect to our metering service.', score: 2 },
      training: { text: 'No. Customer inputs and outputs are never used for training.', score: 3 },
      audit: { text: 'Yes. Customers can export request logs to their own storage.', score: 3 },
      sales: { text: 'Yes. Partner products count toward quota at the full rate.', score: 3 },
      rival: { text: 'Yes. We offer our own smaller models for simple tasks.', score: 1 },
    },
  },
  {
    id: 'mossfell', name: 'Mossfell Cloud', reach: '1 of our 6 blocked deals',
    answers: {
      contract: { text: 'Yes, up to 25% of the customer’s committed spend.', score: 2 },
      regions: { text: 'United States, Europe and Asia Pacific today.', score: 3 },
      network: { text: 'Yes, in most regions.', score: 2 },
      metering: { text: 'Per token, reported every five minutes, using your existing billing events.', score: 3 },
      training: { text: 'We take privacy very seriously. Service data may be used to improve our platform.', score: 0 },
      audit: { text: 'Yes, kept for 30 days.', score: 2 },
      sales: { text: 'Yes, at half the rate of our own products.', score: 2 },
      rival: { text: 'No.', score: 3 },
    },
  },
  {
    id: 'thistlefen', name: 'Thistlefen Cloud', reach: '1 of our 6 blocked deals',
    answers: {
      contract: { text: 'This is on our roadmap.', score: 1 },
      regions: { text: 'United States only.', score: 1 },
      network: { text: 'Please contact our solutions team for details.', score: 0 },
      metering: { text: 'Monthly totals by email.', score: 0 },
      training: { text: 'No. We do not use customer data for training.', score: 3 },
      audit: { text: 'Planned for next year.', score: 1 },
      sales: { text: 'We are excited to explore this together.', score: 0 },
      rival: { text: 'No.', score: 3 },
    },
  },
];
const DODGE = /(roadmap|planned|contact our|very seriously|excited to|explore)/i;
export const dodges = (text: string): boolean => DODGE.test(text);
export const failsMust = (c: Candidate): Question[] => QUESTIONS.filter((q) => q.must && c.answers[q.id].score === 0);
export function scoreOf(c: Candidate, weights: Record<GroupId, number>): number {
  let got = 0, max = 0;
  for (const q of QUESTIONS) {
    got += c.answers[q.id].score * weights[q.group];
    max += 3 * weights[q.group];
  }
  return max ? Math.round((100 * got) / max) : 0;
}

/* Step 3. Raw notes from the first executive meeting. */
export const MEETING = `Marta (Tarnwick, Senior Vice President of AI): this is a top three priority for us this year.
Marta: we will put two partner engineers on it from February 1.
Jonah (our Chief Executive): we want to launch by April 13 if the integration is small.
Marta: customers will be able to use their committed spend from day one.
Marta: we could look at making you our featured model at the May conference.
Jonah: we will send answers to your security questions by January 22.
Marta: it would be great to be the only cloud with your models.
Jonah: we like to be available everywhere, let's leave that to the teams.
Marta: who on your side owns pricing?
Marta: we will send a draft agreement by February 5.`;
export type NoteKind = 'promise' | 'idea' | 'question' | 'context';
export interface Note { who: string; side: 'us' | 'them'; text: string; kind: NoteKind; due: string | null }
const DUE = /\b(?:by|from) ((?:January|February|March|April|May) \d+)|\b(day one)\b/i;
export function readNotes(raw: string): Note[] {
  return raw.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const [, who = 'Someone', said = line] = line.match(/^([^:]{2,80}):\s*(.+)$/) ?? [];
    const kind: NoteKind = /\?\s*$/.test(said) ? 'question'
      : /\b(could|might|maybe|would be (great|nice)|let'?s leave|look at|explore|we want to)\b/i.test(said) ? 'idea'
      : /\bwill\b/i.test(said) ? 'promise' : 'context';
    const due = said.match(DUE);
    return { who: who.replace(/\s*\(.*/, ''), side: /our |jonah/i.test(who) ? 'us' : 'them', text: said[0].toUpperCase() + said.slice(1), kind, due: due ? due[1] ?? 'Launch day' : null };
  });
}

/* Step 5. What the first release could include. */
export interface Feature { id: string; name: string; weeks: number; needs: string[]; must?: boolean; why: string }
export const FEATURES: Feature[] = [
  { id: 'catalog', name: 'Listing in Tarnwick’s model catalog', weeks: 2, needs: ['Dovemarsh Bank', 'Granitefell Energy', 'Everwend Retail', 'Ironmarsh Insurance'], must: true, why: 'Without it nobody can buy.' },
  { id: 'metering', name: 'Usage measured and billed through Tarnwick', weeks: 4, needs: ['Dovemarsh Bank', 'Everwend Retail'], must: true, why: 'This is how customers use their committed spend, and how we get paid.' },
  { id: 'network', name: 'Private network connection', weeks: 4, needs: ['Granitefell Energy', 'Ironmarsh Insurance'], why: 'Two of the four blocked deals cannot send data over the internet.' },
  { id: 'logs', name: 'Request logs customers can export', weeks: 2, needs: ['Dovemarsh Bank', 'Ironmarsh Insurance'], why: 'Banks and insurers ask for it in every security review.' },
  { id: 'tuning', name: 'Private Tuning', weeks: 7, needs: ['Everwend Retail'], why: 'One customer wants it. It can follow in the second release.' },
  { id: 'batch', name: 'Discounted overnight processing', weeks: 3, needs: [], why: 'Nice to have. No blocked deal asked for it.' },
];
export const BUILD_WEEKS = 12;

/* Step 7. Tarnwick's draft, as its lawyers sent it. */
export const DRAFT_NAME = 'Model Distribution Agreement, Tarnwick draft 1';
export const DRAFT: { n: string; title: string; text: string }[] = [
  { n: '1.4', title: 'Definitions', text: '“Service Data” means data generated by use of the Services, including prompts and completions, which Tarnwick may use to provide and improve its products.' },
  { n: '2.1', title: 'Appointment', text: 'Corvenmoor shall not make the Models available through any other cloud service provider during the Term.' },
  { n: '2.3', title: 'New models', text: 'New Models shall be released on the Tarnwick platform simultaneously with general availability.' },
  { n: '3.1', title: 'Revenue share', text: 'Tarnwick shall retain twenty-five percent (25%) of Net Revenue and remit the balance to Corvenmoor.' },
  { n: '3.2', title: 'Payment', text: 'Tarnwick shall remit amounts due within ninety (90) days after the end of the month of invoice.' },
  { n: '3.4', title: 'Sales efforts', text: 'Tarnwick shall use commercially reasonable efforts to promote the Models but makes no minimum sales commitment.' },
  { n: '3.6', title: 'Pricing', text: 'Corvenmoor shall ensure that prices offered to Tarnwick are no less favorable than those offered to any other customer or channel.' },
  { n: '4.1', title: 'Computing', text: 'Corvenmoor shall purchase cloud infrastructure services from Tarnwick of not less than $20,000,000 per Contract Year.' },
  { n: '5.2', title: 'Support', text: 'Tarnwick is responsible for Tier 1 support; Corvenmoor provides Tier 2 support.' },
  { n: '6.3', title: 'Marketing', text: 'Tarnwick may use Corvenmoor’s trademarks and logos in its marketing materials at its discretion. Corvenmoor shall contribute $500,000 annually to the Joint Marketing Fund.' },
  { n: '8.2', title: 'Security', text: 'Each party shall notify the other of a Security Incident without undue delay.' },
  { n: '10.1', title: 'Liability', text: 'Neither party’s aggregate liability shall exceed the fees paid in the twelve (12) months preceding the claim. The limitations in this Section shall not apply to Corvenmoor.' },
  { n: '12.1', title: 'Term', text: 'This Agreement continues for an initial term of five (5) years. It shall automatically renew for successive two-year terms.' },
  { n: '12.3', title: 'Leaving', text: 'Either party may terminate for convenience on not less than one hundred eighty (180) days’ prior written notice.' },
];

/* Step 8. What the people at Tarnwick need, and what makes them move. */
export interface Stance { ask: string; floor: string; because: string; moves?: { when: IssueId; is: string[]; floor: string; line: string } }
/** What the agent suggests trading on each point, before anyone knows Tarnwick's answer. */
export const TRADES: Partial<Record<IssueId, string>> = {
  share: 'A few points cost less than losing the sales commitment. See if buying more computing lowers their number.',
  commit: 'Offer joint marketing money in return. A committed number protects a slow first year.',
  compute: 'A longer agreement may matter more to them than the amount.',
  exclusive: 'Give them something to announce, such as one feature early, and keep every other cloud open.',
  term: 'Three years gives them time to earn back the work. It needs a yes from legal.',
  parity: 'Offer a shorter wait before you offer the same day.',
  fund: 'Tie the money to a plan that both sides approve.',
};
export const STANCES: Partial<Record<IssueId, Stance>> = {
  share: { ask: '25', floor: '20', because: 'Finance here models every partner at 25%.', moves: { when: 'compute', is: ['10', '20'], floor: '18', line: 'If you commit to $10 million of computing, I can get 18% approved.' } },
  commit: { ask: 'none', floor: '5', because: 'We have never promised a number for a partner’s product.', moves: { when: 'fund', is: ['500', '1000'], floor: '8', line: 'If you put $500,000 into joint marketing, my sales leader will sign up to $8 million.' } },
  compute: { ask: '20', floor: '10', because: 'We are reserving capacity for you and need to see you use it.', moves: { when: 'term', is: ['3', '5'], floor: '5', line: 'If you sign for three years, $5 million is enough.' } },
  exclusive: { ask: 'only', floor: 'early', because: 'Marta needs something to announce that the other clouds do not have.' },
  parity: { ask: '0', floor: '14', because: 'Customers notice when a model shows up elsewhere first.' },
  training: { ask: 'improve', floor: 'never', because: 'That was our standard wording. We can live without it.' },
  breach: { ask: '72', floor: '48', because: 'Our incident team needs time to confirm what happened.' },
  liability: { ask: 'unlimited', floor: '2', because: 'Our lawyers want more than one year of cover.' },
  term: { ask: '5', floor: '3', because: 'We are building this into our platform. Two years is too short to pay that back.' },
  exit: { ask: '180', floor: '180', because: 'We need six months to move customers over.' },
  brand: { ask: 'free', floor: '5', because: 'Our campaign team cannot wait two weeks for every page.' },
  fund: { ask: '500', floor: '250', because: 'The May conference alone costs more than $250,000.' },
  pay: { ask: '90', floor: '60', because: 'We pay every partner after we collect. 60 days is the fastest I have seen.' },
};

/* Step 10. The announcement marketing wants to publish. */
export interface Claim { id: string; text: string; fix: string }
export const ANNOUNCEMENT: Claim[] = [
  { id: 'open', text: 'Corvenmoor’s models are now available on Tarnwick Cloud.', fix: '' },
  { id: 'best', text: 'It is the most accurate AI on any cloud.', fix: 'Teams can compare it with other models in Tarnwick’s own test tool.' },
  { id: 'spend', text: 'Customers can pay for it from money they have already committed to Tarnwick.', fix: '' },
  { id: 'only', text: 'It is available exclusively on Tarnwick Cloud.', fix: 'Tarnwick customers can use it inside their existing private network.' },
  { id: 'quote', text: 'Dovemarsh Bank has already cut review time by 40%.', fix: 'Banks and insurers can keep a full log of every request.' },
  { id: 'train', text: 'Customer data is never used to train models.', fix: 'The data terms say exactly how customer data can be used.' },
];

/* Step 11. Accounts on both companies' lists. */
export interface Shared { account: string; us: string; them: string; value: number; ok: boolean }
export const SHARED: Shared[] = [
  { account: 'Dovemarsh Bank', us: 'Stalled deal', them: 'Customer, $9M committed', value: 2.4, ok: true },
  { account: 'Granitefell Energy', us: 'Stalled deal', them: 'Customer, $6M committed', value: 1.8, ok: true },
  { account: 'Everwend Retail', us: 'Stalled deal', them: 'Customer, $4M committed', value: 1.5, ok: true },
  { account: 'Ironmarsh Insurance', us: 'Stalled deal', them: 'Customer, $5M committed', value: 1.3, ok: false },
  { account: 'Acornfell Freight', us: 'Customer', them: 'Prospect', value: 0.7, ok: true },
  { account: 'Foxwend Media', us: 'No contact', them: 'Customer, $3M committed', value: 0.9, ok: true },
  { account: 'Junipermarsh Grid', us: 'No contact', them: 'Prospect', value: 0.5, ok: true },
];

/* Step 12. How the first nine months could go. */
export type Outcome = 'ahead' | 'behind' | 'mixed';
export const OUTCOMES: Record<Outcome, { label: string; sales: number; accounts: number; incidents: number; onTime: number; note: string }> = {
  ahead: { label: 'Selling well', sales: 11.2, accounts: 31, incidents: 0, onTime: 100, note: 'Nine sellers have closed more than one deal.' },
  mixed: { label: 'A few big wins', sales: 6.4, accounts: 7, incidents: 1, onTime: 89, note: 'Dovemarsh Bank and Everwend Retail are 80% of the total.' },
  behind: { label: 'Slow start', sales: 1.9, accounts: 4, incidents: 1, onTime: 67, note: 'Most Tarnwick sellers have not finished training.' },
};
