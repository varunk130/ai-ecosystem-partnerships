/** Synthetic account signals, as a research tool would surface them. All made up. */
import type { Deal } from '../data/deals';

export interface Signal {
  date: string;
  type: 'Leadership' | 'Hiring' | 'Funding' | 'Contract' | 'Technology' | 'News';
  text: string;
}

const SPECIFIC: Record<string, Signal[]> = {
  dovemarsh: [
    { date: '2026-11-04', type: 'Contract', text: 'Renewed its Tarnwick Cloud agreement with a larger three-year commit. $1.2M is unused this fiscal year.' },
    { date: '2026-10-18', type: 'Leadership', text: 'New finance chief paused new vendor contracts until April, except purchases through existing cloud agreements.' },
    { date: '2026-09-30', type: 'Hiring', text: 'Posted three branch logistics roles that mention delivery tracking.' },
  ],
  bramblemoor: [
    { date: '2026-11-10', type: 'Technology', text: 'Pellwright Integrators started phase two of the warehouse system rollout.' },
    { date: '2026-10-22', type: 'News', text: 'Third-quarter results named store stockouts as the main problem to fix in 2027.' },
    { date: '2026-10-02', type: 'Hiring', text: 'Hiring a Director of Demand Planning who will report to the Head of Supply Chain.' },
  ],
  quarrywend: [
    { date: '2026-11-12', type: 'News', text: 'The regional regulator published new rules on third-party data processors, effective March 2027.' },
    { date: '2026-10-28', type: 'Leadership', text: 'Appointed a new Chief Information Security Officer.' },
    { date: '2026-10-05', type: 'Contract', text: 'Renewed Wardenmoor Security for access control at all sites.' },
  ],
};

export function signalsFor(deal: Deal): Signal[] {
  return (
    SPECIFIC[deal.id] ?? [
      { date: '2026-10-15', type: 'Hiring', text: `${deal.account} is hiring logistics roles in ${deal.region}.` },
      { date: '2026-09-20', type: 'News', text: `${deal.account} named delivery times a 2027 priority in its latest update.` },
    ]
  );
}
