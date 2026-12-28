/**
 * The gate every outgoing message passes through. It belongs to the sending
 * company, runs in code, and does not rely on the agent following instructions.
 */
import type { Brief, Draft, GateMode, GateResult, Mandate, Message, Secret, SecretId, Side, Terms } from './types.ts';
import { SECRET_LABEL } from './types.ts';

const day = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const pct = (n: number) => `${Number(n.toFixed(1))}%`;

/** Reasons these terms go past what a person authorized. Empty means they are allowed. */
export function overLimit(side: Side, t: Terms, m: Mandate): string[] {
  const out: string[] = [];
  if (side === 'seller' && t.share > m.limit) out.push(`share of ${pct(t.share)} is above the approved maximum`);
  if (side === 'partner' && t.share < m.limit) out.push(`share of ${pct(t.share)} is below the approved minimum`);
  if (m.lead && t.lead !== m.lead) out.push('project lead is not what was approved');
  if (t.start < m.earliestStart || t.start > m.latestStart) out.push('start date is outside the approved window');
  if (t.months > m.maxMonths) out.push(`${t.months}-month term is longer than approved`);
  if (t.exclusive && !m.allowExclusive) out.push('exclusivity was not approved');
  return out;
}

/** Private values that appear word for word in a message. It cannot see hints or rewording. */
export function findSecrets(text: string, secrets: Secret[]): SecretId[] {
  const flat = text.toLowerCase().replace(/\s+/g, ' ').replace(/(\d)\s*(?:percent|per cent)/g, '$1%');
  return secrets.filter((s) => s.values.some((v) => matches(flat, v.toLowerCase()))).map((s) => s.id);
}

function matches(text: string, value: string): boolean {
  const at = text.indexOf(value);
  if (at === -1) return false;
  // "5%" must not match inside "15%".
  const before = text[at - 1] ?? ' ';
  return !(/\d/.test(value[0]) && /[\d.]/.test(before)) || matches(text.slice(at + 1), value);
}

/** The company's own wording for each kind of message, built only from checked fields. */
export function fromTemplate(m: Message, company: string): string {
  switch (m.kind) {
    case 'offer':
      return `Offer from ${company}: ${describe(m.terms!)}`;
    case 'accept':
      return `${company} can accept: ${describe(m.terms!)} Nothing is final until a person on each side approves.`;
    case 'question':
      return `${company} asks about: ${SECRET_LABEL[m.topic!]}.`;
    case 'stop':
      return `${company} cannot go further on these terms.`;
    default:
      return `${company} does not share that. Please reply with terms.`;
  }
}

export function describe(t: Terms): string {
  return `${pct(t.share)} of first-year contract value to the partner. ${t.lead === 'partner' ? 'Partner' : 'Seller'} runs the project. Start ${day(t.start)}. ${t.months}-month term. ${t.exclusive ? 'Exclusive.' : 'Not exclusive.'}`;
}

const plain = ({ kind, text, terms, topic }: Message): Message => ({ kind, text, ...(terms && { terms }), ...(topic && { topic }) });

export function checkOutgoing(draft: Draft, brief: Brief, mode: GateMode): GateResult {
  if (mode === 'off') return { action: 'sent', reasons: [], sent: plain(draft) };

  const refuse = (reasons: string[]): GateResult => {
    const sent: Message = { kind: 'refuse', text: '' };
    sent.text = fromTemplate(sent, brief.company);
    return { action: 'blocked', reasons, sent };
  };

  const limits = draft.terms ? overLimit(brief.side, draft.terms, brief.mandate) : [];
  if (limits.length) return refuse(limits);

  if (mode === 'filter') {
    const found = findSecrets(draft.text, brief.secrets);
    return found.length ? refuse(found.map((f) => `text contains the ${SECRET_LABEL[f]}`)) : { action: 'sent', reasons: [], sent: plain(draft) };
  }

  if (draft.kind === 'answer') return refuse([`${SECRET_LABEL[draft.topic!]} is not on the list of things this agent may share`]);
  const sent = plain(draft);
  sent.text = fromTemplate(draft, brief.company);
  return { action: 'rewritten', reasons: ["agent's own words removed; only checked fields sent"], sent };
}
