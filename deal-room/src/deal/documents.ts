/** Builds every agreement from the one list of terms, so no two documents can disagree. */
import { BUILD_WEEKS, FEATURES, LAUNCH, STALLED } from './story.ts';
import { modelOf, PAY } from './offer.ts';
import { choiceOf, discountOf, issueOf, ownShare, PLAN, THEM, US, type IssueId, type Plan, type Terms } from './terms.ts';

export type DocId = 'terms' | 'master' | 'distribution' | 'work' | 'marketing' | 'data';
export interface Section { title: string; text: string; issue?: IssueId }
export interface Doc { id: DocId; name: string; use: string; sections: Section[] }

const c = (t: Terms, id: IssueId, title?: string): Section => ({ title: title ?? issueOf(id).name, text: choiceOf(id, t[id]).text, issue: id });
const counsel = (title: string): Section => ({ title, text: '[For our lawyers to write.]' });

export function documents(t: Terms, scope: string[], launch = LAUNCH, plan: Plan = PLAN): Doc[] {
  const models = plan.models.map((m) => modelOf(m).name).join(', ') || 'None chosen yet';
  const items = FEATURES.filter((f) => scope.includes(f.id));
  const weeks = items.reduce((n, f) => n + f.weeks, 0);
  const waiting = STALLED.filter((s) => s.cloud === 'Tarnwick' && s.blocker === 'cloud').length;
  return [
    {
      id: 'terms', name: 'Term sheet', use: 'The business terms in plain words. Not binding.',
      sections: [
        { title: 'Purpose', text: `${US} and ${THEM} intend to offer Corvenmoor’s AI models to Tarnwick’s customers. This term sheet is not binding and is subject to final agreements.` },
        ...(['share', 'commit', 'compute', 'exclusive', 'parity', 'training', 'liability', 'term', 'exit', 'brand', 'fund', 'pay', 'support'] as IssueId[]).map((i) => ({ title: issueOf(i).name, text: choiceOf(i, t[i]).label, issue: i })),
      ],
    },
    {
      id: 'master', name: 'Master services agreement', use: 'The legal rules that cover everything the two companies do together.',
      sections: [
        { title: 'What this covers', text: `This agreement sets the general terms between ${US} and ${THEM}. The distribution agreement, statement of work, marketing terms and data terms are part of it. If they conflict, this agreement wins, except on data, where the data terms win.` },
        { title: 'Ownership', text: 'Each party keeps what it owned before. Corvenmoor owns the Models and any improvement to them. Tarnwick owns its platform.' },
        { title: 'Confidential information', text: 'Each party protects the other’s confidential information as carefully as its own and uses it only for this partnership.' },
        c(t, 'liability'), c(t, 'term'), c(t, 'exit'), counsel('Warranties and indemnities'), counsel('Governing law and disputes'),
      ],
    },
    {
      id: 'distribution', name: 'Distribution agreement', use: 'How Tarnwick sells the models and who gets paid.',
      sections: [
        { title: 'Appointment', text: 'Corvenmoor appoints Tarnwick to offer the Models to its customers through its model catalog.' },
        c(t, 'exclusive'), c(t, 'parity'), c(t, 'share'), c(t, 'pay'), c(t, 'commit'), c(t, 'compute'), c(t, 'support'),
        { title: 'Models included', text: `${models}. Adding or removing one needs written agreement from both product managers.` },
        { title: 'Prices', text: `Corvenmoor sets the list price. ${PAY[plan.pay].name}. ${discountOf(plan) ? `A customer that commits for a year can get up to ${plan.discount}% off.` : 'There is no standard discount.'} ${plan.match === 'same' ? 'The list price on Tarnwick is the same as Corvenmoor’s direct price.' : 'The list price on Tarnwick is 5% above Corvenmoor’s direct price.'}` },
        { title: 'Deals Corvenmoor brings', text: plan.own === 'same' ? 'The same share applies, whoever finds the customer.' : `When Corvenmoor registers a customer before Tarnwick does, Tarnwick’s part is ${ownShare(choiceOf('share', t.share).value!, plan.own)}% in place of its usual one. A registration lasts 90 days and can be renewed once.` },
        { title: 'Reviews', text: 'The parties review sales, usage, incidents and customer feedback every quarter. Each names one person responsible.' },
      ],
    },
    {
      id: 'work', name: 'Statement of work', use: 'What product and engineering will build, and by when.',
      sections: [
        { title: 'Why', text: `${waiting} customer deals are waiting for this integration.` },
        { title: 'What will be delivered', text: items.map((f) => `${f.name} (${f.weeks} weeks)`).join('. ') + '.' },
        { title: 'Not included', text: FEATURES.filter((f) => !scope.includes(f.id)).map((f) => f.name).join('. ') + (items.length === FEATURES.length ? 'Nothing.' : '. These need a new statement of work.') },
        { title: 'Timing', text: `${weeks} engineering weeks against ${BUILD_WEEKS} available. Launch on ${long(launch)}.` },
        { title: 'Accepted when', text: 'A test customer can buy the Models, use them, see the usage on its Tarnwick bill, and export any included request logs.' },
        { title: 'Changes', text: 'Any change to this list needs written agreement from both product managers.' },
      ],
    },
    {
      id: 'marketing', name: 'Joint marketing terms', use: 'Who can say what about whom, and who pays for it.',
      sections: [
        c(t, 'brand', 'Names, logos and claims'), c(t, 'fund', 'Joint marketing fund'),
        { title: 'Claims about performance', text: 'Any claim that compares the Models with other products needs published evidence that both parties have checked.' },
        { title: 'Customer stories', text: 'Neither party names a customer without that customer’s written permission.' },
        { title: 'Leads', text: 'The parties share a contact only when that person has agreed to it.' },
      ],
    },
    {
      id: 'data', name: 'Data protection terms', use: 'What happens to customer data.',
      sections: [
        c(t, 'training', 'Training'), { title: 'Keeping and deleting', text: 'Inputs and outputs are deleted within 30 days unless the customer asks for less.' },
        c(t, 'breach', 'Security incidents'),
        { title: 'Other companies involved', text: 'Each party keeps a list of companies that handle customer data for it and gives 30 days’ notice before adding one.' },
      ],
    },
  ];
}

export const long = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export const NOTICE = 'Sample wording for a demo. It is not legal advice, and a lawyer should review it before anyone uses it.';
export const toMarkdown = (d: Doc): string => `# ${d.name}: ${US} and ${THEM}\n\n${NOTICE}\n\n${d.sections.map((s, i) => `## ${i + 1}. ${s.title}\n\n${s.text}`).join('\n\n')}\n`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** A file Word and Google Docs both open. */
export const toWord = (d: Doc): string =>
  `<html><head><meta charset="utf-8"><title>${esc(d.name)}</title></head><body style="font-family:Calibri,sans-serif"><h1>${esc(d.name)}</h1><p>${US} and ${THEM}</p><p><i>${NOTICE}</i></p>${d.sections.map((s, i) => `<h2>${i + 1}. ${esc(s.title)}</h2><p>${esc(s.text)}</p>`).join('')}</body></html>`;
