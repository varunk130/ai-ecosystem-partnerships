import { useState } from 'react';
import { Tabs } from '../components/Tabs';
import { numberOf } from '../deal/steps';
import { day, Head, Seg } from '../components/ui';
import { choiceOf, issueOf, type IssueId } from '../deal/terms';
import test from '../../results/reader-test.json';

/** Turns a saved result such as "share: 20" into words. */
const words = (r: string) => r === 'nothing' ? 'Nothing found' : r.split(', ').map((x) => { const [i, c] = x.split(': '); return `${issueOf(i as IssueId).name}: ${choiceOf(i as IssueId, c).label}`; }).join('. ');

export function How() {
  const [show, setShow] = useState<'missed' | 'all'>('missed');
  const rows = test.rows;
  return (
    <>
      <Head title="How I built it">What I dropped, what I tested and what I would do before a real team used this.</Head>
      <Tabs label="How I built it" tabs={[{ name: 'What I threw away', view: <section className="panel pad"><h2>What I threw away</h2><p className="mt">My first version had two companies’ agents negotiating with each other. It was hard to follow, and it isn’t how partnerships work. People negotiate them. Most of the hours go into questionnaires, scope, drafts, contract changes and approvals. I deleted it and rebuilt the demo around that work.</p></section> }, { name: 'The contract test', view:         <section className="panel pad">
          <h2>The contract reading test</h2>
          <p className="mt">I wrote rules for 14 contract points and tested them on 50 clauses of my own. They got 49 right on the first try, and all 50 after I fixed one bug. Then a separate AI agent, which had not seen the rules, wrote 60 more.</p>
          <div className="bars wide">
            <div><span>My rules, my clauses</span><i style={{ width: '100%' }} /><b>50 of 50</b></div>
            <div><span>My rules, unseen clauses</span><i style={{ width: `${(100 * test.rules.right) / test.rules.of}%`, background: 'var(--hold)' }} /><b>{test.rules.right} of {test.rules.of}</b></div>
            <div><span>Claude, same unseen clauses</span><i style={{ width: `${(100 * test.claude.right) / test.claude.of}%` }} /><b>{test.claude.right} of {test.claude.of}</b></div>
          </div>
          <p className="mt">I did not adjust the rules afterwards, because then the clauses would no longer be unseen. <strong>What I took from it:</strong> use a model to read the contract, then use ordinary code to compare what it found with company policy, and have a person decide.</p>
          <p className="small dim mt">Limits: one run on {day(test.date)} with {test.model.split(',')[0]}. Another Claude agent wrote the clauses, which may make them easier for Claude. Each clause covers a single point, and real contracts are messier.</p>
        </section> }, { name: 'All 60 clauses', view:         <section className="panel">
          <div className="bar"><h2>The 60 unseen clauses</h2><Seg label="Show" value={show} options={[['missed', 'Rules got wrong'], ['all', 'All 60']] as const} onChange={setShow} /></div>
          <div className="scroll tall"><table className="test"><thead><tr><th>Clause</th><th>Right answer</th><th>Rules</th><th>Claude</th></tr></thead>
            <tbody>{rows.filter((r) => show === 'all' || !r.rulesRight).map((r) => <tr key={r.text}><td>{r.text}</td><td>{words(r.expected)}</td><td><span className={`tag ${r.rulesRight ? 'us' : 'bad'}`}>{words(r.rules)}</span></td><td><span className={`tag ${r.modelRight ? 'us' : 'bad'}`}>{words(r.model)}</span></td></tr>)}</tbody></table></div>
        </section> }, { name: 'What comes next', view: <section className="panel pad"><h2>Before a real team uses it</h2><ul className="plain mt">
          <li><strong>Ask a partnerships team.</strong> I have not confirmed with one that this is their biggest problem.</li>
          <li><strong>Connect a model to step {numberOf('contract')}.</strong> Test it on whole contracts, with a lawyer marking the answers.</li>
          <li><strong>Have a lawyer write the wording.</strong> Everything here is sample text.</li>
          <li><strong>Connect real systems.</strong> Customer records, signing and calendars are sample data today.</li>
        </ul></section> }]} />
    </>
  );
}
