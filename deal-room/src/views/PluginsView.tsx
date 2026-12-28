import { useState } from 'react';
import { PLUGINS, REPO } from '../app/library';
import { Head } from '../components/ui';

/** Steps of a partnership and the skill that covers each, so switching a plugin off shows what you lose. */
const LIFE: [string, string][] = [
  ['Decide whether to partner', 'partnership-thesis'], ['Map who is out there', 'ecosystem-landscape-map'], ['Research a partner', 'partner-research'],
  ['Check them properly', 'partner-due-diligence'], ['Choose a deal structure', 'deal-structure-designer'], ['Get it approved inside', 'partnership-business-case'],
  ['Negotiate', 'negotiation-prep'], ['Write the terms', 'term-sheet-builder'], ['Launch together', 'integration-launch-plan'],
  ['Sell together', 'co-sell-account-mapping'], ['Review results', 'partner-qbr-brief'], ['Renew or leave', 'partnership-renewal-review'],
];

const SYSTEMS: [string, string, string][] = [
  ['Deal records', 'Six sample deals read from a spreadsheet file', 'Your customer records system'],
  ['Partner portfolio', 'Real scoring by the Python toolkit, on sample data', 'Your own partner spreadsheet, same columns'],
  ['Partner’s records', 'A separate sample file only the partner’s agent can read', 'The partner’s own agent and systems'],
  ['Approvals', 'Buttons in this demo', 'Your signing or approval tool'],
  ['Model', 'A script, so the demo needs no key', 'Claude, by running it on your computer with your own key'],
];

export function PluginsView() {
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(PLUGINS.map((p) => [p.name, true])));
  const [copied, setCopied] = useState(false);
  const chosen = PLUGINS.filter((p) => on[p.name]);
  const have = new Set(chosen.flatMap((p) => p.skills.map((s) => s.name)));
  const covered = LIFE.filter(([, s]) => have.has(s)).length;
  const commands = [`/plugin marketplace add ${REPO}`, ...chosen.map((p) => `/plugin install ${p.name}@ai-ecosystem-partnerships`)].join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(commands);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the commands are on screen to select.
    }
  };
  return (
    <>
      <Head title="Plugins">The same skills, packaged so a team can install only the part it owns. Switch one off to see which steps lose their method.</Head>
      <div className="two">
        <section className="panel pad">
          <h2>Choose your set</h2>
          <div className="mt">
            {PLUGINS.map((p) => (
              <label className="toggle" key={p.name} style={{ fontWeight: 400 }}>
                <input type="checkbox" checked={on[p.name]} onChange={(e) => setOn({ ...on, [p.name]: e.target.checked })} />
                <span><strong>{p.name}</strong> <span className="dim small">{p.skills.length} skills</span><br />{p.description}</span>
              </label>
            ))}
          </div>
        </section>
        <div className="stack">
          <section className="panel pad">
            <h2>Steps covered: {covered} of {LIFE.length}</h2>
            <ol className="cover">{LIFE.map(([step, s]) => <li key={step} className={have.has(s) ? '' : 'off'}>{step}{!have.has(s) && <span>Not covered</span>}</li>)}</ol>
          </section>
          <section className="panel pad">
            <div className="row between"><h2>Install in Claude Code</h2><button className="btn" onClick={copy} disabled={!chosen.length}>{copied ? 'Copied' : 'Copy commands'}</button></div>
            <pre className="mt">{chosen.length ? commands : 'Switch on at least one plugin.'}</pre>
          </section>
        </div>
      </div>
      <section className="panel" style={{ marginTop: 18 }}>
        <div className="bar"><div><h2>What this demo is connected to</h2><p className="dim small">Nothing here reaches a live system. This is what each part uses now, and what would replace it.</p></div></div>
        <div className="scroll"><table>
          <thead><tr><th>Part</th><th>In this demo</th><th>In a real rollout</th></tr></thead>
          <tbody>{SYSTEMS.map(([a, b, c]) => <tr key={a}><td><strong>{a}</strong></td><td>{b}</td><td>{c}</td></tr>)}</tbody>
        </table></div>
      </section>
    </>
  );
}
