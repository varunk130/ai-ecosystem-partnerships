/**
 * The eight partners in data/partners.csv that have an agent in the demo.
 * Scores and tiers come from the Python toolkit. The rest of each profile is
 * made up, like every company here.
 */
import { portfolioFor } from './portfolio.ts';

export const US = 'Northwend Logistics';

export type PartnerType = 'Cloud marketplace' | 'Systems integrator' | 'Software partner';
export type Region = 'North America' | 'Europe' | 'Asia Pacific' | 'Latin America';
export type Industry = 'Life sciences' | 'Financial services' | 'Freight' | 'Food' | 'Mining' | 'Retail';

/** What is standing between the deal and a signature. Partners solve different blockers. */
export type Blocker = 'marketplace-procurement' | 'migration-capacity' | 'security-review' | 'sales-integration' | 'finance-integration';

export const BLOCKER_LABEL: Record<Blocker, string> = {
  'marketplace-procurement': 'Wants to buy through a cloud marketplace',
  'migration-capacity': 'No in-house team to move old data',
  'security-review': 'Stuck in security review',
  'sales-integration': 'Needs shipment status inside their sales system',
  'finance-integration': 'Needs shipment records inside their finance system',
};

export interface Partner {
  id: string;
  name: string;
  type: PartnerType;
  initials: string;
  contact: string;
  solves: Blocker[];
  industries: Industry[] | 'all';
  regions: Region[];
  /** Portfolio score from the toolkit, 0 to 100. */
  portfolioScore: number;
  tier: string;
  /** Days to a first meeting with the customer. */
  responseDays: number;
  /** Share of the partner team's time already booked this quarter. */
  load: number;
  pitch: string;
}

type Profile = Omit<Partner, 'portfolioScore' | 'tier' | 'contact'>;

const PROFILES: Profile[] = [
  {
    id: 'tarnwick', name: 'Tarnwick Cloud', type: 'Cloud marketplace', initials: 'TC', solves: ['marketplace-procurement'], industries: 'all',
    regions: ['North America', 'Europe', 'Asia Pacific', 'Latin America'], responseDays: 3, load: 0.55, pitch: 'Customers can buy on their existing cloud bill.',
  },
  {
    id: 'mossfell', name: 'Mossfell Cloud', type: 'Cloud marketplace', initials: 'MC', solves: ['marketplace-procurement'], industries: 'all',
    regions: ['North America', 'Europe'], responseDays: 5, load: 0.4, pitch: 'Private offers through the Mossfell marketplace.',
  },
  {
    id: 'fenbrook', name: 'Fenbrook Advisory', type: 'Systems integrator', initials: 'FA', solves: ['migration-capacity'], industries: ['Freight', 'Financial services'],
    regions: ['Europe'], responseDays: 6, load: 0.6, pitch: 'Moves freight companies off old transport systems.',
  },
  {
    id: 'pellwright', name: 'Pellwright Integrators', type: 'Systems integrator', initials: 'PI', solves: ['migration-capacity', 'finance-integration', 'sales-integration'],
    industries: ['Retail', 'Food', 'Mining'], regions: ['North America', 'Europe'], responseDays: 4, load: 0.5, pitch: 'Integrates retail and food supply chains.',
  },
  {
    id: 'thornmoor', name: 'Thornmoor Systems', type: 'Systems integrator', initials: 'TS', solves: ['migration-capacity', 'security-review'], industries: ['Mining', 'Financial services'],
    regions: ['Asia Pacific'], responseDays: 9, load: 0.35, pitch: 'Runs regulated technology projects across Asia Pacific.',
  },
  {
    id: 'pipelark', name: 'Pipelark Sales', type: 'Software partner', initials: 'PS', solves: ['sales-integration'], industries: 'all',
    regions: ['North America', 'Europe', 'Asia Pacific', 'Latin America'], responseDays: 2, load: 0.3, pitch: 'Shows shipment status inside the customer record.',
  },
  {
    id: 'ledgermoor', name: 'Ledgermoor Finance', type: 'Software partner', initials: 'LF', solves: ['finance-integration'], industries: ['Life sciences', 'Retail', 'Food', 'Financial services'],
    regions: ['North America', 'Europe'], responseDays: 4, load: 0.45, pitch: 'Feeds shipment and batch records straight into the finance system.',
  },
  {
    id: 'wardenmoor', name: 'Wardenmoor Security', type: 'Software partner', initials: 'WS', solves: ['security-review'], industries: 'all',
    regions: ['North America', 'Europe', 'Asia Pacific'], responseDays: 3, load: 0.6, pitch: 'Supplies security evidence that review teams already accept.',
  },
];

export const PARTNERS: Partner[] = PROFILES.map((p) => {
  const { score, tier } = portfolioFor(p.name);
  return { ...p, portfolioScore: score, tier, contact: `partners@${p.id}.example` };
});

export const partnerById = (id: string): Partner => {
  const p = PARTNERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown partner ${id}`);
  return p;
};
