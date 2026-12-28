import type { StepId } from './state.ts';
import type { Role } from './terms.ts';

export interface Step { id: StepId; phase: string; title: string; now: string; lead: Role; agent: string; skill: string; came: string; prepared: string; decide: string; button: string; passes: string }

export const STEPS: Step[] = [
  { id: 'need', phase: 'Partner', title: 'Prove the need', lead: 'Product manager', agent: 'Demand analyst', skill: 'product-partnership-evaluator',
    now: 'Sales keeps losing deals for the same reason. Before anyone calls a partner, product and go-to-market check whether a partner is the answer.',
    came: 'Eight lost or stalled deals, with the sales team’s notes', prepared: 'Sorted the reasons and compared three ways to fix it', decide: 'Which way to go', button: 'Approve this route', passes: 'the blocked deals and the route' },
  { id: 'partner', phase: 'Partner', title: 'Choose the partner', lead: 'Partnerships manager', agent: 'Partner researcher', skill: 'partner-due-diligence',
    now: 'We sent the same request for information (RFI) to three cloud providers. All three replied.',
    came: 'Three sets of answers to eight questions', prepared: 'Lined up the answers, scored them and marked the ones that dodge', decide: 'Who to work with', button: 'Go with Tarnwick Cloud', passes: 'the chosen partner and its answers' },
  { id: 'meeting', phase: 'Partner', title: 'Meet the executives', lead: 'Partnerships manager', agent: 'Meeting analyst', skill: 'partner-exec-briefing',
    now: 'Our chief executive met Tarnwick’s head of AI. Both sides sounded keen. The work now is to separate promises from polite ideas.',
    came: 'Notes from the first meeting', prepared: 'A one-page brief before it, and a list of who promised what after it', decide: 'What was really agreed', button: 'Send the follow-up', passes: 'dates, promises and the open question on exclusivity' },
  { id: 'models', phase: 'Product', title: 'Choose models and toolkits', lead: 'Product manager', agent: 'Model tester', skill: 'model-and-toolkit-plan',
    now: 'We have three models and time to check two of them on Tarnwick before launch. Their customers’ developers also need tools to build with.',
    came: 'Four customer jobs, with examples to test on', prepared: 'Tested every model on every job, and counted who asked for each toolkit', decide: 'Which models and toolkits to launch', button: 'Launch with these', passes: 'the models and toolkits' },
  { id: 'questions', phase: 'Product', title: 'Answer their security questions', lead: 'Security', agent: 'Answer drafter', skill: 'rfi-response',
    now: 'Tarnwick’s security team will not go further until we answer eight questions. We promised them by January 22.',
    came: 'Eight questions from Tarnwick', prepared: 'Drafts from answers we have already approved, each with its source', decide: 'What we are willing to state', button: 'Send the answers', passes: 'our security answers and two updated entries' },
  { id: 'scope', phase: 'Product', title: 'Agree what to build', lead: 'Product manager', agent: 'Scope planner', skill: 'integration-launch-plan',
    now: 'Both product teams want everything in the first release. We have 12 engineering weeks before April 13.',
    came: 'The launch models, six requested features and the four blocked deals', prepared: 'Matched each feature to the deals that need it', decide: 'What ships first', button: 'Lock the first release', passes: 'the feature list and the launch date' },
  { id: 'price', phase: 'Pricing', title: 'Set the price', lead: 'Finance', agent: 'Price modeler', skill: 'partner-pricing',
    now: 'At the first meeting, Tarnwick asked who owns pricing. We need an answer that works for their customers and still pays for running the models.',
    came: 'The launch models, what they cost to run and what customers asked for', prepared: 'Compared three ways to charge and worked out what each discount costs', decide: 'What customers pay', button: 'Set these prices', passes: 'the price list and the discount limit' },
  { id: 'split', phase: 'Pricing', title: 'Split the revenue', lead: 'Partnerships manager', agent: 'Revenue modeler', skill: 'deal-structure-designer',
    now: 'Tarnwick sells and bills. We run the models. Both companies need to earn enough to keep selling, whoever found the customer.',
    came: 'The prices and the list of blocked deals', prepared: 'Followed $100 of sales through each kind of deal', decide: 'What share to propose', button: 'Propose this split', passes: 'the revenue share and the rule for deals we bring' },
  { id: 'terms', phase: 'Pricing', title: 'Set terms and draft agreements', lead: 'Partnerships manager', agent: 'Agreement drafter', skill: 'agreement-drafting',
    now: 'The agent has filled in the prices and the split. Choose the remaining terms, and all six documents change to match.',
    came: 'The scope, prices, revenue split and our deal policy', prepared: 'A term sheet, master services agreement (MSA) and four linked documents', decide: 'What we propose', button: 'Send our proposal', passes: 'our proposed terms' },
  { id: 'contract', phase: 'Agreement', title: 'Review their contract', lead: 'Legal', agent: 'Contract reader', skill: 'contract-review',
    now: 'Tarnwick sent back its own draft in place of ours. It looks friendly, and several clauses are not what the executives discussed.',
    came: 'Tarnwick’s 14-clause draft', prepared: 'Read every clause and compared it with our proposal and policy', decide: 'What to accept and what to hold', button: 'Send our response', passes: 'settled wording and the points for the meeting' },
  { id: 'negotiate', phase: 'Agreement', title: 'Negotiate the open points', lead: 'Partnerships manager', agent: 'Negotiation preparer', skill: 'negotiation-prep',
    now: 'The lawyers settled the wording. The big commercial points are left for you and Tarnwick’s partnerships lead. You make every offer.',
    came: 'The points still open', prepared: 'What they asked for, what each point is worth to us and what we could trade', decide: 'What to offer', button: 'Take the agreed terms to approval', passes: 'the agreed terms' },
  { id: 'approve', phase: 'Agreement', title: 'Approve and sign', lead: 'Chief executive', agent: 'Approval router', skill: 'partnership-business-case',
    now: 'Anything beyond our standard terms needs a yes from the person who owns that risk.',
    came: 'The agreed terms and the scope', prepared: 'Worked out who must approve, and why', decide: 'Whether we sign', button: 'Sign the agreements', passes: 'signed agreements and their dates' },
  { id: 'market', phase: 'Launch', title: 'Set up the marketplace', lead: 'Go-to-market lead', agent: 'Listing checker', skill: 'cloud-marketplace-gtm',
    now: 'The agreement is signed, and nobody can buy yet. The listing, prices, billing and support all have to work on the first day.',
    came: 'The signed terms, prices and models', prepared: 'Matched each kind of buyer to an offer and ran a test purchase', decide: 'When the listing goes live', button: 'Publish the listing', passes: 'a live listing that customers can buy from' },
  { id: 'launch', phase: 'Launch', title: 'Launch together', lead: 'Go-to-market lead', agent: 'Claim checker', skill: 'marketing-terms',
    now: 'Marketing wrote the announcement. Every line has to be true, allowed by the agreement and approved by Tarnwick.',
    came: 'The live listing, a draft announcement and the marketing terms', prepared: 'Checked each line and suggested safer wording', decide: 'What we publish', button: 'Approve the announcement', passes: 'approved wording for both sales teams' },
  { id: 'sell', phase: 'Launch', title: 'Sell together', lead: 'Go-to-market lead', agent: 'Account mapper', skill: 'co-sell-account-mapping',
    now: 'Both sales teams have lists. Starting with every account at once means nobody follows up.',
    came: 'Two account lists', prepared: 'Found the overlap and gave each account a first move', decide: 'Which accounts to start with', button: 'Start with these accounts', passes: 'named accounts, owners and expected revenue' },
  { id: 'renew', phase: 'Launch', title: 'Review and renew', lead: 'Partnerships manager', agent: 'Renewal analyst', skill: 'partnership-renewal-review',
    now: 'Nine months in. The quarterly business review (QBR) asks one thing: is this working as the agreement says it should?',
    came: 'Sales, usage and incidents against the signed terms', prepared: 'Compared results with commitments and worked out the dates that matter', decide: 'Grow it, fix it or leave', button: 'Record the decision', passes: 'the next year’s plan' },
];
export const stepOf = (id: string) => STEPS.find((s) => s.id === id);
/** The number people see, so text never points at the wrong step. */
export const numberOf = (id: StepId) => STEPS.findIndex((s) => s.id === id) + 1;
export const PHASES = [...new Set(STEPS.map((s) => s.phase))];

export interface Job { name: string; ask: string; steps: StepId[]; parts: Partial<Record<StepId, string>> }
const job = (name: string, ask: string, parts: Job['parts']): Job => ({ name, ask, parts, steps: STEPS.filter((s) => parts[s.id]).map((s) => s.id) });
/** The three jobs this demo speaks to: the steps where each one has the most to do, and its part in them. */
export const JOBS: Record<string, Job> = {
  partnerships: job('Partnerships', 'Choose the partner, split the revenue, negotiate and keep it working.', {
    partner: 'Compare the three partners and pick one to meet.',
    split: 'Propose a share that both companies can live with.',
    terms: 'Choose the terms. The documents follow.',
    contract: 'See which points come to you and which stay with the lawyers.',
    negotiate: 'Make each offer and decide what to trade.',
    renew: 'Judge the partnership against what was signed.',
  }),
  product: job('Product', 'Prove the need, choose models and toolkits, and decide what ships first.', {
    need: 'Check that a partner solves this better than a new feature would.',
    models: 'Match models and toolkits to customer jobs in the time you have.',
    questions: 'Make sure we only promise what the product does today.',
    scope: 'Fit the first release into 12 engineering weeks.',
    price: 'Check that the price fits how customers use the models.',
    contract: 'Look for promises about new models and customer data that you would have to keep.',
  }),
  market: job('Go-to-market', 'Set the price, open the marketplace, launch honestly and sell together.', {
    need: 'See which customers cannot buy, and what they are worth.',
    price: 'Agree a discount limit that sellers can use.',
    market: 'Give each kind of buyer an offer it can use.',
    launch: 'Publish only lines that are true and approved.',
    sell: 'Pick the first accounts and who owns each one.',
    renew: 'See whether sales met the commitment.',
  }),
};
/** The steps before and after this one, following the chosen role when there is one. */
export function around(id: StepId, role = '') {
  const path = STEPS.filter((s) => s.id === id || !role || JOBS[role].steps.includes(s.id));
  const at = path.findIndex((s) => s.id === id);
  return { back: path[at - 1] as Step | undefined, next: path[at + 1] as Step | undefined };
}
