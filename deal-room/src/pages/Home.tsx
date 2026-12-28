import { useState } from 'react';
import { readClause } from '../deal/reader';
import { JOBS, PHASES, STEPS, stepOf } from '../deal/steps';
import { DRAFT } from '../deal/story';
import { choiceOf, issueOf, OPENING } from '../deal/terms';
import test from '../../results/reader-test.json';

const SOURCES = {
  channel: 'https://www.channeldive.com/news/channel-partner-sales-growth-2026-omdia/810530/',
  market: 'https://omdia.tech.informa.com/pr/2025/oct/hyperscaler-cloud-marketplace-sales-to-hit-us-163-billion-us-dollars-by-2030',
  contracts: 'https://info.worldcc.com/contract-management-aug-2025',
  kpmg: 'https://kpmg.com/us/en/articles/2025/architecting-partner-ecosystems.html',
};
const Src = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;

/** Opening example: a real clause from the deal, read by the same code as step 7. */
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

export function Home({ openAs }: { openAs: (id: string) => void }) {
  return (
    <>
      <section className="hero"><div className="hero-grid">
        <div>
          <h1>Run a strategic partnership from first need to renewal</h1>
          <p className="lead">Follow one deal between an AI company and a cloud provider. Agents research, draft, read contracts and check claims. People meet, negotiate and decide.</p>
          <div className="row"><a className="btn go big" href="#/step/need">Start the deal</a><a className="btn big" href="#jobs" onClick={(e) => { e.preventDefault(); document.getElementById('jobs')!.scrollIntoView(); }}>Pick your role</a></div>
          <p className="fine">12 steps. No sign-in. Every company and number in the deal is made up.</p>
        </div>
        <OneClause />
      </div></section>

      <section className="band">
        <h2>The short version</h2>
        <dl className="brief">
          <div><dt>Where things stand</dt><dd>Partners deliver <Src href={SOURCES.channel}>more than $4 trillion of technology sales</Src> a year. The work behind each deal still sits in email, slides, spreadsheets and contracts that different teams own.</dd></div>
          <div><dt>The problem</dt><dd>What the executives agree, what product can build and what the contract says drift apart. <Src href={SOURCES.kpmg}>71% of companies</Src> have trouble aligning partners with their goals, and only 36% consistently measure how partners perform.</dd></div>
          <div><dt>Why solve it</dt><dd>Poor contract management costs the average business value equal to <Src href={SOURCES.contracts}>almost 9% of its yearly revenue</Src>. A partnership deal depends on several contracts at once.</dd></div>
          <div><dt>What I built</dt><dd>One deal file that every team works from. Change a term and the documents, the approvals and the launch plan change with it. Each step uses a written skill that you can install and run on your own deals.</dd></div>
          <div><dt>What I learned</dt><dd>My written rules read {test.rules.right} of {test.rules.of} unfamiliar contract clauses correctly. Claude read {test.claude.right} of {test.claude.of} in one run. Reading contracts needs a model, and the policy check after it should stay in ordinary code. <a href="#/how">How I tested it</a></dd></div>
          <div><dt>What is not proven</dt><dd>No company has used this on a real deal. This page runs on rules and sample data, with no AI model connected.</dd></div>
        </dl>
      </section>

      <section className="band alt">
        <h2>How big is this?</h2>
        <p>Published figures for the example in this demo: AI and software sold through cloud providers. They describe the market, not this product.</p>
        <div className="sizing">
          <div className="panel pad"><h3>Software sold through cloud marketplaces</h3>
            <div className="bars"><div><span>2024</span><i style={{ width: `${(30 / 163) * 100}%` }} /><b>$30B</b></div><div><span>2030 forecast</span><i style={{ width: '100%' }} /><b>$163B</b></div></div>
            <p className="src">Source: <Src href={SOURCES.market}>Omdia, October 2025</Src></p></div>
          <div className="panel pad"><h3>Who sells it</h3>
            <ul className="facts"><li><b>~60%</b><span>of those 2030 sales are expected to go through partners. <Src href={SOURCES.market}>Omdia, October 2025</Src></span></li><li><b>2 in 3</b><span>dollars of technology spending already go through partners. <Src href={SOURCES.channel}>Omdia, reported by Channel Dive</Src></span></li></ul></div>
        </div>
      </section>

      <section className="band">
        <h2>One deal, 12 steps</h2>
        <p>Each step hands its result to the next. The agent prepares, and the person named on the right decides.</p>
        <div className="path">{PHASES.map((phase) => (
          <section key={phase}><h3>{phase}</h3>
            <ul>{STEPS.map((s, i) => s.phase === phase && <li key={s.id}><a href={`#/step/${s.id}`}><b>{i + 1}</b><strong>{s.title}</strong><span>{s.prepared}</span><em>{s.lead}</em></a></li>)}</ul></section>
        ))}</div>
      </section>

      <section className="band alt" id="jobs">
        <h2>Pick your role</h2>
        <p>The whole deal stays open. This marks the steps where your role does the most.</p>
        <div className="tours">{Object.entries(JOBS).map(([id, j]) => (
          <div key={id}><h3>{j.name}</h3><p className="dim">{j.ask}</p><ul>{j.steps.map((s) => <li key={s}>{stepOf(s)!.title}</li>)}</ul><button className="btn go" onClick={() => openAs(id)}>Open as {j.name}</button></div>
        ))}</div>
      </section>
    </>
  );
}
