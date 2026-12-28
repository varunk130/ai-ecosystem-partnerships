import { Head } from '../components/ui';
import { STEPS } from '../deal/steps';

const NEVER: Record<string, string> = {
  need: 'Contacts a partner', partner: 'Scores a must-have as “close enough”', meeting: 'Sends the follow-up', questions: 'Answers without an approved source', scope: 'Commits engineers', models: 'Tests on a customer’s data without permission', price: 'Changes a price', split: 'Shows the partner our margin', market: 'Publishes a listing', terms: 'Writes legal clauses it was not given',
  contract: 'Accepts a change', negotiate: 'Talks to the partner', approve: 'Approves anything', launch: 'Publishes', sell: 'Shares a customer who has not agreed', renew: 'Gives notice to leave',
};
export function Agents() {
  return (
    <>
      <Head title="Agents">{STEPS.length} narrow jobs. Each agent follows one skill, hands its work to a named person and stops. None of them talks to the partner.</Head>
      <section className="panel scroll"><table>
        <thead><tr><th>Agent</th><th>Reads</th><th>Prepares</th><th>Never does</th><th>Who decides</th></tr></thead>
        <tbody>{STEPS.map((s) => <tr key={s.id}><td><strong>{s.agent}</strong><br /><a className="small" href={`#/step/${s.id}`}>{s.title}</a></td><td>{s.came}</td><td>{s.prepared}<br /><a className="small" href={`#/skills/${s.skill}`}>{s.skill}</a></td><td>{NEVER[s.id]}</td><td><span className="tag hold">{s.lead}</span></td></tr>)}</tbody>
      </table></section>
      <section className="panel pad" style={{ marginTop: 18 }}><h2>What runs on this page</h2><p className="mt">This public demo has no AI model connected. Each agent’s work is done by written rules on sample data, so it needs no key and gives the same answer every time. To run the same jobs with Claude, <a href="#/plugins">install the plugins</a> in Claude Code and use your own documents.</p></section>
    </>
  );
}
