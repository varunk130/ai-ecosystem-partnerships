/** What happens after the agents agree: approvals, records in each company's own system, credit and payout. */
import type { Deal } from '../data/deals.ts';
import { sizeBand } from '../data/deals.ts';
import { US, type Partner } from '../data/partners.ts';
import { describe } from './gate.ts';
import type { Side, Terms } from './types.ts';

/** Two sets of terms are the same only if every field matches. */
export const termsKey = (t: Terms) => [t.share, t.lead, t.start, t.months, t.exclusive].join('|');

export interface Approval {
  side: Side;
  /** Role of the person who approved. */
  by: string;
  /** The exact terms they saw. */
  key: string;
}

export const APPROVER: Record<Side, string> = { seller: 'Head of Partnerships', partner: 'Alliance Director' };

export function approve(list: Approval[], side: Side, terms: Terms): Approval[] {
  return [...list.filter((a) => a.side !== side), { side, by: APPROVER[side], key: termsKey(terms) }];
}

/** An approval counts only for the exact terms the person saw. */
export const hasApproved = (list: Approval[], side: Side, terms: Terms) => list.some((a) => a.side === side && a.key === termsKey(terms));

export const isBinding = (list: Approval[], terms: Terms) => hasApproved(list, 'seller', terms) && hasApproved(list, 'partner', terms);

export interface Credit {
  partner: string;
  /** Percent of the partner payout. All credits add up to 100. */
  split: number;
  why: string;
}

export interface PayoutLine extends Credit {
  amount: number;
}

/** Split the payout in whole dollars so the lines always add up to the total. */
export function payout(deal: Deal, terms: Terms, credits: Credit[]): { total: number; lines: PayoutLine[] } {
  if (credits.reduce((s, c) => s + c.split, 0) !== 100) throw new Error('credit must add up to 100%');
  const total = Math.round((deal.amount * terms.share) / 100);
  let left = total;
  const lines = credits.map((c, i) => {
    const amount = i === credits.length - 1 ? left : Math.round((total * c.split) / 100);
    left -= amount;
    return { ...c, amount };
  });
  return { total, lines };
}

export type CompanyRecord = Record<string, string>;

export interface Signed {
  deal: Deal;
  partner: Partner;
  terms: Terms;
  approvals: Approval[];
  credits: Credit[];
}

/** Refuses to write anything until both people have approved these exact terms. */
export function writeRecords({ deal, partner, terms, approvals, credits }: Signed): Record<Side, CompanyRecord> {
  if (!isBinding(approvals, terms)) throw new Error('both sides must approve these exact terms first');
  const shared = { account: deal.account, terms: describe(terms), approved_by: `${APPROVER.seller} and ${APPROVER.partner}` };
  return {
    seller: {
      opportunity: deal.oppId,
      ...shared,
      partner: partner.name,
      amount: `$${deal.amount.toLocaleString('en-US')}`,
      expected_payout: `$${payout(deal, terms, credits).total.toLocaleString('en-US')}`,
      credit: credits.map((c) => `${c.partner} ${c.split}%`).join(', '),
    },
    // The partner's copy is built from what it is allowed to know, not by hiding fields from ours.
    partner: { opportunity: `${partner.initials}-${deal.oppId.slice(2)}`, ...shared, vendor: US, deal_size: sizeBand(deal.amount) },
  };
}

/** One row the Python toolkit can read back in, so this deal counts in the next portfolio review. */
export function opportunityRow({ deal, partner, credits }: Signed): string {
  const role = credits[0].partner === partner.name && credits.length === 1 ? 'sourced' : 'influenced';
  return ['opp_id,account,amount,stage,partner,role,domain', [deal.oppId, deal.account, deal.amount, 'open', partner.name, role, deal.domain].join(',')].join('\n') + '\n';
}

const longDate = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const plus = (iso: string, days: number) => longDate(new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10));

/** The joint plan is shared with both companies, so it holds nothing private to either one. */
export function jointPlan({ deal, partner, terms }: Signed): string {
  const lead = terms.lead === 'partner' ? partner.name : US;
  return [
    `# Joint plan: ${deal.account}`,
    `Shared by ${US} and ${partner.name}. All companies and numbers are made up.`,
    `## What we are solving`,
    deal.note,
    `## What we agreed`,
    describe(terms),
    `## First 60 days`,
    `| When | Who | What |\n|---|---|---|\n| ${longDate(terms.start)} | ${lead} | Kickoff with the ${deal.champion} |\n| ${plus(terms.start, 14)} | ${partner.name} | ${partner.pitch.replace(/\.$/, '')}: plan confirmed |\n| ${plus(terms.start, 30)} | ${US} | ${deal.product} running for the first site |\n| ${plus(terms.start, 60)} | Both | Review results and decide on the rollout |`,
  ].join('\n\n');
}
