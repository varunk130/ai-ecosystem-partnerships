/**
 * Northwend's six open deals. Account and amount come from
 * data/opportunities.csv through the toolkit's export. Everything is made up.
 */
import type { Blocker, Industry, Region } from './partners.ts';
import { opportunityFor } from './portfolio.ts';

export type Stage = 'Discovery' | 'Evaluation' | 'Proposal' | 'Negotiation';
export type Relationship = 'active-project' | 'customer';

interface DealDetail {
  id: string;
  oppId: string;
  industry: Industry;
  region: Region;
  stage: Stage;
  closeDate: string;
  product: 'Shipment tracking' | 'Tracking and compliance' | 'Demand forecasting';
  /** Ordered: the first blocker is the one holding the deal up most. */
  blockers: Blocker[];
  cloud: 'tarnwick' | 'mossfell' | null;
  /** Unused committed spend on the customer's cloud contract, in dollars. */
  commitRemaining: number;
  /** Partners already working with the account. */
  relationships: Partial<Record<string, Relationship>>;
  note: string;
  /** Job title of our main contact. No names, on purpose. */
  champion: string;
}

export interface Deal extends DealDetail {
  account: string;
  amount: number;
  domain: string;
}

const DETAILS: DealDetail[] = [
  {
    id: 'helixfen', oppId: 'O-1002', industry: 'Life sciences', region: 'North America', stage: 'Proposal', closeDate: '2027-02-26', product: 'Tracking and compliance',
    blockers: ['finance-integration'], cloud: null, commitRemaining: 0, relationships: { ledgermoor: 'customer' },
    note: 'Quality team needs temperature records attached to each batch in Ledgermoor before they can release it.', champion: 'Head of Quality Operations',
  },
  {
    id: 'dovemarsh', oppId: 'O-1004', industry: 'Financial services', region: 'North America', stage: 'Negotiation', closeDate: '2027-01-29', product: 'Shipment tracking',
    blockers: ['marketplace-procurement'], cloud: 'tarnwick', commitRemaining: 1_200_000, relationships: { tarnwick: 'customer' },
    note: 'They track card and cash deliveries to branches. Buying on the Tarnwick bill skips a 90-day vendor review.', champion: 'Head of Branch Operations',
  },
  {
    id: 'harborwend', oppId: 'O-1007', industry: 'Freight', region: 'Europe', stage: 'Evaluation', closeDate: '2027-03-19', product: 'Shipment tracking',
    blockers: ['migration-capacity'], cloud: null, commitRemaining: 0, relationships: { fenbrook: 'active-project' },
    note: 'Eleven years of shipment history sits in an old transport system. Four people look after it.', champion: 'Director of Operations',
  },
  {
    id: 'orchardfell', oppId: 'O-1015', industry: 'Food', region: 'North America', stage: 'Negotiation', closeDate: '2027-01-22', product: 'Shipment tracking',
    blockers: ['sales-integration'], cloud: null, commitRemaining: 0, relationships: { pipelark: 'customer' },
    note: 'Account managers want delivery status in Pipelark. They will not open another dashboard.', champion: 'Commercial Director',
  },
  {
    id: 'quarrywend', oppId: 'O-1017', industry: 'Mining', region: 'Asia Pacific', stage: 'Proposal', closeDate: '2027-02-12', product: 'Tracking and compliance',
    blockers: ['security-review'], cloud: null, commitRemaining: 0, relationships: { wardenmoor: 'customer' },
    note: 'The security questionnaire has been with their risk team for five weeks.', champion: 'Logistics Systems Manager',
  },
  {
    id: 'bramblemoor', oppId: 'O-1018', industry: 'Retail', region: 'North America', stage: 'Evaluation', closeDate: '2027-03-31', product: 'Demand forecasting',
    blockers: ['migration-capacity', 'finance-integration'], cloud: 'mossfell', commitRemaining: 300_000, relationships: { pellwright: 'active-project' },
    note: 'Pellwright is already on site for a warehouse project and could take the data move.', champion: 'Head of Supply Chain',
  },
];

export const DEALS: Deal[] = DETAILS.map((d) => {
  const o = opportunityFor(d.oppId);
  return { ...d, account: o.account, amount: o.amount, domain: o.domain };
});

export const dealById = (id: string): Deal | undefined => DEALS.find((d) => d.id === id);

export const sizeBand = (n: number) => (n < 250_000 ? 'under $250K' : n < 500_000 ? '$250K to $500K' : n < 1_000_000 ? '$500K to $1M' : 'over $1M');
