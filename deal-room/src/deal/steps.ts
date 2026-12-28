import type { StepId } from './state.ts';
import type { Role } from './terms.ts';

export interface Step { id: StepId; phase: string; title: string; now: string; lead: Role; agent: string; skill: string; came: string; prepared: string; decide: string; button: string; passes: string }

export const STEPS: Step[] = [
  { id: 'need', phase: 'Find the right partner', title: 'Prove the need', lead: 'Product manager', agent: 'Demand analyst', skill: 'product-partnership-evaluator',
    now: 'Sales keeps losing deals for the same reason. Before anyone calls a partner, product and go-to-market check whether a partner is the answer.',
    came: 'Eight lost or stalled deals, with the sales team’s notes', prepared: 'Sorted the reasons and compared three ways to fix it', decide: 'Which way to go', button: 'Approve this route', passes: 'the blocked deals and the route' },
  { id: 'partner', phase: 'Find the right partner', title: 'Choose the partner', lead: 'Partnerships manager', agent: 'Partner researcher', skill: 'partner-due-diligence',
    now: 'We sent the same request for information (RFI) to three cloud providers. All three replied.',
    came: 'Three sets of answers to eight questions', prepared: 'Lined up the answers, scored them and marked the ones that dodge', decide: 'Who to work with', button: 'Go with Tarnwick Cloud', passes: 'the chosen partner and its answers' },
  { id: 'meeting', phase: 'Find the right partner', title: 'Meet the executives', lead: 'Partnerships manager', agent: 'Meeting analyst', skill: 'partner-exec-briefing',
    now: 'Our chief executive met Tarnwick’s head of AI. Both sides sounded keen. The work now is to separate promises from polite ideas.',
    came: 'Notes from the first meeting', prepared: 'A one-page brief before it, and a list of who promised what after it', decide: 'What was really agreed', button: 'Send the follow-up', passes: 'dates, promises and the open question on exclusivity' },
  { id: 'questions', phase: 'Shape the deal', title: 'Answer their security questions', lead: 'Security', agent: 'Answer drafter', skill: 'rfi-response',
    now: 'Tarnwick’s security team will not go further until we answer eight questions. We promised them by January 22.',
    came: 'Eight questions from Tarnwick', prepared: 'Drafts from answers we have already approved, each with its source', decide: 'What we are willing to state', button: 'Send the answers', passes: 'our security answers and two updated entries' },
  { id: 'scope', phase: 'Shape the deal', title: 'Agree what to build', lead: 'Product manager', agent: 'Scope planner', skill: 'integration-launch-plan',
    now: 'Both product teams want everything in the first release. We have 12 engineering weeks before April 13.',
    came: 'Six requested features and the four blocked deals', prepared: 'Matched each feature to the deals that need it', decide: 'What ships first', button: 'Lock the first release', passes: 'the feature list and the launch date' },
  { id: 'terms', phase: 'Shape the deal', title: 'Set terms and draft agreements', lead: 'Partnerships manager', agent: 'Agreement drafter', skill: 'agreement-drafting',
    now: 'Partnerships and finance choose the business terms. The agent writes them into six documents, so they always match.',
    came: 'The scope, the promises and our deal policy', prepared: 'A term sheet, master services agreement (MSA) and four linked documents', decide: 'What we propose', button: 'Send our proposal', passes: 'our proposed terms' },
  { id: 'contract', phase: 'Reach agreement', title: 'Review their contract', lead: 'Legal', agent: 'Contract reader', skill: 'contract-review',
    now: 'Tarnwick sent back its own draft in place of ours. It looks friendly, and several clauses are not what the executives discussed.',
    came: 'Tarnwick’s 14-clause draft', prepared: 'Read every clause and compared it with our proposal and policy', decide: 'What to accept and what to hold', button: 'Send our response', passes: 'settled wording and the points for the meeting' },
  { id: 'negotiate', phase: 'Reach agreement', title: 'Negotiate the open points', lead: 'Partnerships manager', agent: 'Negotiation preparer', skill: 'negotiation-prep',
    now: 'The lawyers settled the wording. The big commercial points are left for you and Tarnwick’s partnerships lead. You make every offer.',
    came: 'The points still open', prepared: 'What they asked for, what each point is worth to us and what we could trade', decide: 'What to offer', button: 'Take the agreed terms to approval', passes: 'the agreed terms' },
  { id: 'approve', phase: 'Reach agreement', title: 'Approve and sign', lead: 'Chief executive', agent: 'Approval router', skill: 'partnership-business-case',
    now: 'Anything beyond our standard terms needs a yes from the person who owns that risk.',
    came: 'The agreed terms and the scope', prepared: 'Worked out who must approve, and why', decide: 'Whether we sign', button: 'Sign the agreements', passes: 'signed agreements and their dates' },
  { id: 'launch', phase: 'Grow together', title: 'Launch together', lead: 'Go-to-market lead', agent: 'Claim checker', skill: 'marketing-terms',
    now: 'Marketing wrote the announcement. Every line has to be true, allowed by the agreement and approved by Tarnwick.',
    came: 'A draft announcement and the signed marketing terms', prepared: 'Checked each line and suggested safer wording', decide: 'What we publish', button: 'Approve the announcement', passes: 'approved wording for both sales teams' },
  { id: 'sell', phase: 'Grow together', title: 'Sell together', lead: 'Go-to-market lead', agent: 'Account mapper', skill: 'co-sell-account-mapping',
    now: 'Both sales teams have lists. Starting with every account at once means nobody follows up.',
    came: 'Two account lists', prepared: 'Found the overlap and gave each account a first move', decide: 'Which accounts to start with', button: 'Start with these accounts', passes: 'named accounts, owners and expected revenue' },
  { id: 'renew', phase: 'Grow together', title: 'Review and renew', lead: 'Partnerships manager', agent: 'Renewal analyst', skill: 'partnership-renewal-review',
    now: 'Nine months in. The quarterly business review (QBR) asks one thing: is this working as the agreement says it should?',
    came: 'Sales, usage and incidents against the signed terms', prepared: 'Compared results with commitments and worked out the dates that matter', decide: 'Grow it, fix it or leave', button: 'Record the decision', passes: 'the next year’s plan' },
];
export const stepOf = (id: string) => STEPS.find((s) => s.id === id);
export const PHASES = [...new Set(STEPS.map((s) => s.phase))];

/** The three jobs this demo speaks to, and the steps where each one leads or has the most to do. */
export const JOBS: Record<string, { name: string; ask: string; steps: StepId[] }> = {
  partnerships: { name: 'Partnerships', ask: 'Choose the partner, set the terms, negotiate and keep it working.', steps: ['partner', 'meeting', 'terms', 'contract', 'negotiate', 'renew'] },
  product: { name: 'Product', ask: 'Prove the need, protect customer data and decide what ships first.', steps: ['need', 'questions', 'scope', 'contract', 'approve'] },
  market: { name: 'Go-to-market', ask: 'Find the blocked revenue, launch honestly and sell together.', steps: ['need', 'terms', 'launch', 'sell', 'renew'] },
};
