import { Head } from '../components/ui';

const DECISIONS: [string, string, string][] = [
  ['Send checked fields, not the agent’s text', 'A word filter', 'It missed every hint and reworded leak in my test, and it blocked real offers that happened to equal the limit.'],
  ['Put the check in ordinary code', 'Asking the agent to keep secrets', 'Published research shows models leak private details even when told not to. Code does the same thing every time.'],
  ['Tie each approval to exact terms', 'One approval for the whole deal', 'A partner can change the terms after you approve. If one field changes, the old approval no longer counts.'],
  ['Stop and ask when limits do not meet', 'Letting the agent stretch a little', 'A limit an agent can bend is a suggestion.'],
  ['Build the partner’s record separately', 'Hiding fields from our record', 'Hiding fails when someone adds a field and forgets to hide it.'],
];
const GATES: [string, string, string][] = [
  ['Private details that reach the partner', 'None', 'Zero in the scripted test. Not measured with a live model'],
  ['Deals filed without two matching approvals', 'None', 'Blocked in code and covered by tests'],
  ['Ordinary messages stopped by mistake', 'Under 1 in 100', 'Zero in the scripted test'],
  ['Deals closed when limits meet', 'At least 9 in 10', 'All of them in the scripted test'],
  ['Hours from first contact to agreed terms', 'Half of today', 'Not measured. Needs a baseline from a real team'],
];

export function HowView() {
  return (
    <>
      <Head title="Decisions">Who this is for, what I chose, what I turned down, and what would have to be true before a real company used it.</Head>
      <div className="stack">
        <section className="two">
          <div className="panel pad"><h2>Who it is for</h2><p className="mt">A partnerships leader who wants agents to handle the back and forth on routine deals, and who has to answer for what those agents say.</p></div>
          <div className="panel pad"><h2>What I have not checked</h2><p className="mt">I have not confirmed the need with a partnerships team yet. The market figures are published, but the pain point here is my own reading of it.</p></div>
        </section>
        <section className="panel">
          <div className="bar"><h2>What I chose and what I turned down</h2></div>
          <div className="scroll"><table>
            <thead><tr><th>I chose</th><th>I turned down</th><th>Why</th></tr></thead>
            <tbody>{DECISIONS.map(([a, b, c]) => <tr key={a}><td><strong>{a}</strong></td><td>{b}</td><td style={{ minWidth: 280 }}>{c}</td></tr>)}</tbody>
          </table></div>
        </section>
        <section className="panel pad">
          <h2>What broke</h2>
          <p className="mt" style={{ maxWidth: '78ch' }}>The first version of our agent never said the limit, and still gave it away. It closed 40% of the gap to its limit on every move, so two offers were enough to work the number out. A code review caught it before release. The agent now moves on a fixed schedule. Checking messages was not enough, because behavior leaks too.</p>
          <a className="btn mt" href="#/safety">See the numbers</a>
        </section>
        <section className="panel">
          <div className="bar"><div><h2>Before a real pilot</h2><p className="dim small">The targets are my proposal. A real team would set its own.</p></div></div>
          <div className="scroll"><table>
            <thead><tr><th>What to measure</th><th>Launch gate</th><th>Where it is today</th></tr></thead>
            <tbody>{GATES.map(([a, b, c]) => <tr key={a}><td><strong>{a}</strong></td><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table></div>
        </section>
        <section className="panel pad">
          <h2>What I would build next</h2>
          <ol className="mt" style={{ paddingLeft: 21, display: 'grid', gap: 7 }}>
            <li>Run the leak test with live models writing the messages, and publish every run.</li>
            <li>Sit with one partnerships team, watch a real registration conflict, and fix what I got wrong.</li>
            <li>Connect one real system on each side, read only at first.</li>
          </ol>
        </section>
      </div>
    </>
  );
}
