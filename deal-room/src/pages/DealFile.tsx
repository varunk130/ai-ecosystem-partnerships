import { useDeal } from '../app/store';
import { Tabs } from '../components/Tabs';
import { day, Head, money } from '../components/ui';
import { finalTerms, launchOf } from '../deal/state';
import { STEPS } from '../deal/steps';
import { choiceOf, ISSUES, OPENING, SALES, yearOne } from '../deal/terms';
import { theirTerms } from '../deal/bargain';
import { DocViewer } from '../steps/shape';

export function DealFile() {
  const { deal, send } = useDeal();
  const t = finalTerms(deal);
  const theirs = theirTerms(OPENING);
  const next = STEPS.find((s) => !deal.done.includes(s.id));
  return (
    <>
      <Head title="Deal file" action={<button className="btn" onClick={() => send({ type: 'reset' })}>Start over</button>}>Everything about the Tarnwick Cloud partnership in one place: where it stands, how the terms moved and the current documents.</Head>
      <div className="stack">
        <section className="panel totals">
          <div><b>{deal.done.length} of {STEPS.length}</b><span>steps decided</span></div><div><b>{money(yearOne(t, SALES.base, deal.plan).left)}</b><span>left in an expected first year</span></div>
          <div><b>{deal.replies.length}</b><span>offers made</span></div><div><b>{day(launchOf(deal.scope, deal.plan.models)).replace(', 2027', '')}</b><span>launch date</span></div>
        </section>
        {next ? <p className="callout row between"><span><strong>Next:</strong> {next.title}. {next.lead} decides.</span><a className="btn" href={`#/step/${next.id}`}>Open the step</a></p> : <p className="callout us"><strong>Every step is decided.</strong> Start over to try different choices.</p>}
        <Tabs label="Deal file" tabs={[{ name: 'How the terms moved', view: <section className="panel scroll">
          <div className="bar"><div><h2>How the terms moved</h2><p className="dim small">{deal.agreed ? 'The last column is what you agreed.' : 'You have not finished the negotiation. The last column is a sample settlement.'}</p></div></div>
          <table><thead><tr><th>Term</th><th>We proposed</th><th>They asked for</th><th>{deal.agreed ? 'Agreed' : 'Sample settlement'}</th></tr></thead>
            <tbody>{ISSUES.map((i) => <tr key={i.id}><td><strong>{i.name}</strong></td><td>{choiceOf(i.id, deal.terms[i.id]).label}</td><td>{choiceOf(i.id, theirs[i.id]).label}</td><td><strong>{choiceOf(i.id, t[i.id]).label}</strong></td></tr>)}</tbody></table>
        </section> }, { name: 'Documents', view: <DocViewer terms={t} scope={deal.scope} launch={launchOf(deal.scope, deal.plan.models)} /> }]} />
      </div>
    </>
  );
}
