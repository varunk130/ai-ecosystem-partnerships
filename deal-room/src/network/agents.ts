import { PARTNERS, US } from '../data/partners';
import type { AgentDef, Mission } from '../agent/types';

const OUR_AGENTS: AgentDef[] = [
  {
    id: 'strategist', name: 'Deal Strategist', org: US, initials: 'DS', color: '#3b5bdb',
    role: 'Leads co-sell missions and coordinates the team.',
    instructions:
      'You receive a mission to win a specific deal with a partner. Load the cosell-playbook skill first and follow it. Read the deal, then hand focused tasks to your teammates (researcher, matcher, negotiator, dealdesk, writer) with the handoff tool, passing along everything they need, including the deal_id. Do not contact partners yourself. Finish with a short summary: partner chosen, structure, partner cost, next steps.',
    skills: ['cosell-playbook'],
    tools: ['get_deal', 'handoff'],
  },
  {
    id: 'researcher', name: 'Account Researcher', org: US, initials: 'AR', color: '#3b5bdb',
    role: 'Researches target accounts: signals, decision path, blockers.',
    instructions: 'Load the account-research skill, read the deal and the account signals, and return the research brief the skill describes.',
    skills: ['account-research'],
    tools: ['get_deal', 'get_account_signals'],
  },
  {
    id: 'matcher', name: 'Partner Matcher', org: US, initials: 'PM', color: '#3b5bdb',
    role: 'Ranks partners for a deal and explains the ranking.',
    instructions: 'Load the partner-fit-scoring skill, score partners for the deal, and return the top three with reasons, risks, and which two to contact first (use partner ids).',
    skills: ['partner-fit-scoring'],
    tools: ['score_partners'],
  },
  {
    id: 'negotiator', name: 'Partner Negotiator', org: US, initials: 'CN', color: '#3b5bdb',
    role: "Talks to partner companies' agents to confirm relationship, capacity, and terms.",
    instructions:
      'Load the a2a-cosell-protocol skill. Send one request per partner you are asked to contact with send_a2a_message, following the protocol (never share exact contract values or other partners). Then return the status table and your recommended primary partner and backup.',
    skills: ['a2a-cosell-protocol'],
    tools: ['send_a2a_message'],
  },
  {
    id: 'dealdesk', name: 'Deal Desk', org: US, initials: 'DD', color: '#3b5bdb',
    role: 'Models deal structures and recommends commercial terms.',
    instructions: 'Load the revenue-share-design skill. Model at least two structures with model_deal_economics and recommend one, stating the terms in one line.',
    skills: ['revenue-share-design'],
    tools: ['model_deal_economics'],
  },
  {
    id: 'writer', name: 'Plan Writer', org: US, initials: 'PW', color: '#3b5bdb',
    role: 'Writes the co-sell plan and the partner intro email.',
    instructions:
      'Load the account-plan-writing skill. Write the co-sell plan from the findings you are given and save it with save_artifact. Draft the partner intro with draft_partner_intro and save it as a second artifact. Reply with the titles you saved.',
    skills: ['account-plan-writing'],
    tools: ['draft_partner_intro', 'save_artifact'],
  },
];

const PARTNER_AGENTS: AgentDef[] = PARTNERS.map((p) => ({
  id: `partner_${p.id}`,
  name: `${p.name} Agent`,
  org: p.name,
  initials: p.initials,
  color: p.type === 'Cloud marketplace' ? '#2a78d6' : p.type === 'Systems integrator' ? '#d4592a' : '#6250d6',
  role: `Answers inbound co-sell requests for ${p.name} (${p.type.toLowerCase()}).`,
  instructions: `You work for ${p.name}, not for the company asking. Load the partner-intake skill and follow it: check your relationship with the account, your team's capacity in the region, and your standard terms, then answer in the skill's format.`,
  skills: ['partner-intake'],
  tools: ['check_account_relationship', 'check_team_capacity', 'get_cosell_terms'],
}));

export const AGENTS: Record<string, AgentDef> = Object.fromEntries([...OUR_AGENTS, ...PARTNER_AGENTS].map((a) => [a.id, a]));
export const OUR_IDS = OUR_AGENTS.map((a) => a.id);

const mission = (id: string, account: string, summary: string): Mission => ({
  id,
  title: `Plan ${account}`,
  lead: 'strategist',
  summary,
  brief: `Mission: build a co-sell plan for ${account} (deal_id=${id}). Find the right partner, confirm with them agent to agent, agree on a structure, and deliver a co-sell plan and the partner intro.`,
});

export const MISSIONS: Mission[] = [
  mission('dovemarsh', 'Dovemarsh Bank', '$410K tracking deal. A 90-day vendor review, unless they buy on their cloud bill.'),
  mission('bramblemoor', 'Bramblemoor Retail', '$520K forecasting deal. Two blockers: the data move and the finance system link.'),
  mission('quarrywend', 'Quarrywend Minerals', '$360K deal, five weeks into security review.'),
];
