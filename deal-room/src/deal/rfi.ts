/** Tarnwick's questions to us, and the approved answers we already have. */
import { TODAY } from './story.ts';

export interface Approved { id: string; topic: string; answer: string; owner: string; checked: string; source: string; words: string[] }
export const LIBRARY_ANSWERS: Approved[] = [
  { id: 'train', topic: 'Training on customer data', answer: 'No. We never train our models on customer inputs or outputs.', owner: 'Privacy lead', checked: '2026-11-20', source: 'Customer data policy, section 2', words: ['train', 'training', 'inputs', 'outputs', 'learn'] },
  { id: 'keep', topic: 'How long data is kept', answer: 'Inputs and outputs are deleted within 30 days. Customers can ask for none to be kept.', owner: 'Privacy lead', checked: '2026-11-20', source: 'Customer data policy, section 4', words: ['long', 'keep', 'retain', 'retention', 'delete', 'stored', 'store'] },
  { id: 'encrypt', topic: 'Encryption', answer: 'Data is encrypted when it moves (TLS 1.2 or newer) and when it is stored (AES-256).', owner: 'Security lead', checked: '2026-10-02', source: 'Security overview, page 3', words: ['encrypt', 'encrypted', 'encryption', 'transit', 'rest'] },
  { id: 'audit', topic: 'Independent security audit', answer: 'An independent auditor tests our security controls every year (System and Organization Controls 2, Type 2). We share the report under a confidentiality agreement.', owner: 'Security lead', checked: '2026-09-14', source: 'Audit report, August 2026', words: ['audit', 'audited', 'auditor', 'certified', 'certification', 'independent', 'soc'] },
  { id: 'attack', topic: 'Outside attack testing', answer: 'An outside firm tries to break in twice a year. The last test was in March 2026.', owner: 'Security lead', checked: '2026-04-06', source: 'Test summary, March 2026', words: ['penetration', 'attack', 'break', 'tested', 'hackers'] },
  { id: 'uptime', topic: 'Reliability', answer: 'Our target is 99.9% availability each month. Past months are on our public status page.', owner: 'Product manager', checked: '2026-12-01', source: 'Service description', words: ['uptime', 'availability', 'available', 'reliable', 'reliability', 'outage'] },
  { id: 'retire', topic: 'Retiring old models', answer: 'We give at least 6 months’ notice before a model is switched off.', owner: 'Product manager', checked: '2026-12-01', source: 'Model lifecycle policy', words: ['retire', 'retired', 'old', 'deprecate', 'switched', 'notice'] },
  { id: 'harm', topic: 'Harmful use', answer: 'Every request is checked against our usage policy. Repeat misuse leads to suspension.', owner: 'Safety lead', checked: '2026-11-03', source: 'Usage policy', words: ['harmful', 'misuse', 'abuse', 'policy', 'unsafe', 'safety'] },
];

export interface Asked { id: string; text: string }
export const ASKED: Asked[] = [
  { id: 'a1', text: 'Do you train on customer inputs or outputs?' },
  { id: 'a2', text: 'How long do you keep prompts and responses?' },
  { id: 'a3', text: 'Is customer data encrypted in transit and at rest?' },
  { id: 'a4', text: 'Has an independent auditor certified your security controls?' },
  { id: 'a5', text: 'When did an outside firm last run a penetration attack test?' },
  { id: 'a6', text: 'What availability do you commit to?' },
  { id: 'a7', text: 'How much notice do customers get before an old model is retired?' },
  { id: 'a8', text: 'Can customers choose to process requests only in Europe?' },
];
/** The answers people give when the library has none, or has one that is out of date. */
export const FROM_PEOPLE: Record<string, { who: string; answer: string }> = {
  a5: { who: 'Security lead', answer: 'An outside firm tests us twice a year. The last test was in October 2026 and every serious finding is fixed.' },
  a8: { who: 'Product manager', answer: 'Yes. Customers can choose Europe, and requests are then processed and stored only there.' },
};

const STALE_DAYS = 180;
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
export type Status = 'ready' | 'old' | 'missing';
export interface Draft { status: Status; from: Approved | null; age: number }

/** Finds the approved answer whose topic words appear most in the question. No match means a person must answer. */
export function draftAnswer(question: string, today = TODAY): Draft {
  const words: string[] = question.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const hits = (a: Approved) => a.words.filter((w) => words.includes(w)).length;
  const best = LIBRARY_ANSWERS.reduce((x, y) => (hits(y) > hits(x) ? y : x));
  if (!hits(best)) return { status: 'missing', from: null, age: 0 };
  const age = days(best.checked, today);
  return { status: age > STALE_DAYS ? 'old' : 'ready', from: best, age };
}
