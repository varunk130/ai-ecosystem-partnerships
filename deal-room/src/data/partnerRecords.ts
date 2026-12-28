/**
 * What each partner company knows about its own accounts. Partner-side tools
 * read only this file, never Northwend's deals.
 *
 * The demo seeds these records from the same synthetic accounts, but copies only
 * facts a partner would already have: who its customers are and, for a cloud
 * provider, how much committed spend the customer has left with it. Deal size,
 * stage, blockers and call notes are not copied.
 */
import { DEALS, type Relationship } from './deals';
import { PARTNERS } from './partners';

export interface PartnerAccount {
  account: string;
  relationship: Relationship | null;
  /** Cloud providers only: this customer's unused committed spend, in dollars. */
  unusedCommitUsd: number | null;
}

export const PARTNER_RECORDS: Record<string, PartnerAccount[]> = Object.fromEntries(
  PARTNERS.map((p) => [
    p.id,
    DEALS.filter((d) => d.relationships[p.id] || d.cloud === p.id).map((d) => ({
      account: d.account,
      relationship: d.relationships[p.id] ?? null,
      unusedCommitUsd: d.cloud === p.id ? d.commitRemaining : null,
    })),
  ]),
);
