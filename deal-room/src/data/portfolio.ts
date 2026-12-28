/** Portfolio results written by the Python toolkit: python -m partner_ecosystem export */
import data from './portfolio.json' with { type: 'json' };

export interface PortfolioPartner {
  name: string; type: string; region: string; score: number; tier: string; borderline: boolean; weakest: string; motion: string;
}
export interface OpenOpportunity {
  opp_id: string; account: string; amount: number; partner: string | null; role: string; domain: string;
}
export interface Attribution {
  partner: string; sourced_won: number; influenced_won: number; won: number; lost: number;
}

export const PORTFOLIO = data.partners as PortfolioPartner[];
export const OPEN_OPPORTUNITIES = data.open_opportunities as OpenOpportunity[];
export const ATTRIBUTION = data.attribution as Attribution[];

export function portfolioFor(name: string): PortfolioPartner {
  const p = PORTFOLIO.find((x) => x.name === name);
  if (!p) throw new Error(`${name} is not in data/partners.csv`);
  return p;
}

export function opportunityFor(oppId: string): OpenOpportunity {
  const o = OPEN_OPPORTUNITIES.find((x) => x.opp_id === oppId);
  if (!o) throw new Error(`${oppId} is not an open opportunity in data/opportunities.csv`);
  return o;
}
