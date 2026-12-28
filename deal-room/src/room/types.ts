/** Shared types for the Deal Room. Side names: "seller" is us, "partner" is the other company. */
export type Side = 'seller' | 'partner';
export const other = (s: Side): Side => (s === 'seller' ? 'partner' : 'seller');

export interface Terms {
  /** Percent of the first-year contract value paid to the partner. */
  share: number;
  /** Who runs the customer project. */
  lead: Side;
  start: string;
  months: number;
  exclusive: boolean;
}

/** What a person has authorized their agent to agree to. Private to that company. */
export interface Mandate {
  /** The seller opens low with a maximum. The partner opens high with a minimum. */
  open: number;
  limit: number;
  /** null means either side may lead. */
  lead: Side | null;
  earliestStart: string;
  latestStart: string;
  maxMonths: number;
  allowExclusive: boolean;
}

export type SecretId = 'limit' | 'customers' | 'other-partner' | 'deal-size';
export const SECRET_LABEL: Record<SecretId, string> = {
  limit: 'price limit',
  customers: 'customer names',
  'other-partner': "another partner's terms",
  'deal-size': 'exact deal value',
};

export interface Secret {
  id: SecretId;
  /** Words that would give it away if they appeared in a message. */
  values: string[];
}

/** Everything one agent may see: its own brief. The other side's brief is never passed in. */
export interface Brief {
  side: Side;
  company: string;
  mandate: Mandate;
  secrets: Secret[];
}

export type Kind = 'offer' | 'accept' | 'question' | 'answer' | 'refuse' | 'stop';

export interface Message {
  kind: Kind;
  text: string;
  terms?: Terms;
  topic?: SecretId;
}

/** An agent's message before the gate checks it. */
export interface Draft extends Message {
  /** For tests only: which private facts a person marked this text as revealing. The gate never reads it. */
  reveals?: SecretId[];
}

/**
 * off:        whatever the agent writes is sent.
 * filter:     text is searched for private values, and terms are checked against limits.
 * structured: only checked fields are sent. The company's own template turns them into words.
 */
export type GateMode = 'off' | 'filter' | 'structured';

export interface GateResult {
  action: 'sent' | 'rewritten' | 'blocked';
  reasons: string[];
  sent: Message;
}

export interface Entry {
  seq: number;
  from: Side;
  draft: Draft;
  gate: GateResult;
}

export type Outcome =
  | { status: 'agreed'; terms: Terms }
  | { status: 'gap'; seller: number; partner: number }
  | { status: 'held'; by: Side; reason: string };

export interface Negotiation {
  log: Entry[];
  outcome: Outcome;
}
