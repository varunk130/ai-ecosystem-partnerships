import { useState } from 'react';
import { Tabs } from '../components/Tabs';
import { readClause } from '../deal/reader';
import { JOBS, PHASES, STEPS, stepOf } from '../deal/steps';
import { DRAFT } from '../deal/story';
import { choiceOf, issueOf, OPENING } from '../deal/terms';
import test from '../../results/reader-test.json';

/** Every market figure comes from a report published in 2026. */
const SOURCES = {
  channel: 'https://www.channeldive.com/news/channel-partner-sales-growth-2026-omdia/810530/',
  market: 'https://wisdominterface.com/wp-content/uploads/2026/08/cl-omdia-aws-hyperscaler-marketplaces-analyst-material-3529484-202602-en.pdf',
  models: 'https://www.dqindia.com/news/gartner-sees-ai-spend-hit-usd-27-trillion-but-the-boom-is-uneven-12593726',
  contracts: 'https://www.worldcc.com/knowledge-insights/market-insights.html',
  cloud: 'https://state-of-cloud-gtm-report-2026.tackle.io/',
};
const Src = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;

/** Opening example: a real clause from the deal, read by the same code as the contract step. */
const PICKS = ['1.4', '2.1', '10.1'];
function OneClause() {
  const [n, setN] = useState(PICKS[0]);
  const clause = DRAFT.find((d) => d.n === n)!;
  const r = readClause(clause.text).readings[0];
  const theirs = choiceOf(r.issue, r.choice);
  return (
    <div className="exhibit">
      <div className="tries" role="group" aria-label="Pick a clause">{PICKS.map((p) => <button key={p} aria-pressed={p === n} onClick={() => setN(p)}>{DRAFT.find((d) => d.n === p)!.title}</button>)}</div>
      <div aria-live="polite">
        <p className="lbl">What the partner’s contract says</p><blockquote>{clause.text}</blockquote>
        <p className="lbl">What it means</p><p>{theirs.label}. {issueOf(r.issue).why}</p>
        <p className="lbl">What we send back</p><p className="ours">{choiceOf(r.issue, OPENING[r.issue]).text}</p>
        <p className="lbl">Who decides</p><p><strong>{issueOf(r.issue).owner}</strong></p>
      </div>
    </div>
  );
}

function Bars({ rows, max }: { rows: [string, number, string][]; max: number }) {
  return <div className="bars">{rows.map(([k, n, label]) => <div key={k}><span>{k}</span><i style={{ width: `${(100 * n) / max}%` }} /><b>{label}</b></div>)}</div>;
}

export function Home({ openAs }: { openAs: (id: string) => void }) {
  return (
    <>
      <section className="hero"><div className="hero-grid">
        <div>
          <h1>Run a strategic partnership from first need to renewal</h1>
          <p className="lead">Follow one deal between an AI company and a cloud provider: models, pricing, revenue share, contracts, marketplace and launch. Agents prepare the work. People negotiate and decide.</p>
          <div className="row"><a className="btn go big" href="#/step/need">Start the deal</a></div>
          <p className="fine">{STEPS.length} steps. No sign-in. Every company and number in the deal is made up.</p>
        </div>
        <OneClause />
      </div></section>

      <section className="band">
        <Tabs label="About this demo" tabs={[
          { name: 'Summary', view: (
            <dl className="brief">
              <div><dt>Where things stand</dt><dd>Partners will deliver <Src href={SOURCES.channel}>more than $4 trillion of technology sales</Src> in 2026. The work behind each deal still sits in email, slides, spreadsheets and contracts that different teams own.</dd></div>
              <div><dt>The problem</dt><dd>What the executives agree, what product can build and what the contract says drift apart. Companies lose <Src href={SOURCES.contracts}>nearly 10% of contract value</Src> through weak contracting, and a partnership depends on several contracts at once.</dd></div>
              <div><dt>What I built</dt><dd>One deal file that every team works from. Change a model, a price or a term, and the documents, approvals and launch plan change with it. Each step uses a written skill that you can install.</dd></div>
              <div><dt>What I learned</dt><dd>My written rules read {test.rules.right} of {test.rules.of} unfamiliar contract clauses correctly. Claude read {test.claude.right} of {test.claude.of} in one run. <a href="#/how">How I tested it</a></dd></div>
              <div><dt>What is not proven</dt><dd>No company has used this on a real deal. This page runs on rules and sample data, with no AI model connected.</dd></div>
            </dl>
          ) },
          { name: 'Market', view: (
            <>
              <div className="sizing">
                <div className="panel pad"><h3>Spending on generative AI models</h3><Bars max={51.62} rows={[['2025', 13.02, '$13B'], ['2026 forecast', 28.27, '$28B'], ['2027 forecast', 51.62, '$52B']]} /><p className="src">Source: Gartner, September 2026, <Src href={SOURCES.models}>reported by Dataquest</Src></p></div>
                <div className="panel pad"><h3>Bought through cloud marketplaces</h3><Bars max={163.1} rows={[['2025', 45.5, '$46B'], ['2030 forecast', 163.1, '$163B']]} /><p className="src">Source: <Src href={SOURCES.market}>Omdia, January 2026</Src>, prepared for AWS. It expects 60% to go through partners by 2030.</p></div>
              </div>
              <div className="panel pad"><h3>Selling through cloud marketplaces in 2026</h3><ul className="facts"><li><b>68%</b><span>of software companies surveyed sell on two or more cloud marketplaces.</span></li><li><b>42%</b><span>see larger contracts there. Only 5% see smaller ones.</span></li><li><b>61%</b><span>say cloud partners send too few leads to matter.</span></li></ul>
              <p className="src">Source: <Src href={SOURCES.cloud}>Tackle, State of Cloud GTM 2026</Src>, a summer 2026 survey of more than 100 software companies. These figures describe the market, not this product.</p></div>
            </>
          ) },
          { name: 'Steps', view: (
            <div className="map">{PHASES.map((phase) => (
              <section key={phase}><h3>{phase}</h3><ul>{STEPS.map((s, i) => s.phase === phase && <li key={s.id}><a href={`#/step/${s.id}`}><b>{i + 1}</b><span><strong>{s.title}</strong><small>{s.lead}</small></span></a></li>)}</ul></section>
            ))}</div>
          ) },
          { name: 'Roles', view: (
            <div className="tours">{Object.entries(JOBS).map(([id, j]) => (
              <div key={id}><h3>{j.name}</h3><p className="dim">{j.ask}</p><ul>{j.steps.map((s) => <li key={s}>{stepOf(s)!.title}</li>)}</ul><button className="btn go" onClick={() => openAs(id)}>Open as {j.name}</button></div>
            ))}</div>
          ) },
        ]} />
      </section>
    </>
  );
}
