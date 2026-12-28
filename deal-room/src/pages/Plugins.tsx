import { useState } from 'react';
import { PLUGINS, REPO } from '../app/library';
import { Head } from '../components/ui';
import { STEPS } from '../deal/steps';

/** The steps of this deal, so switching a plugin off shows what you lose. */
const LIFE: [string, string][] = STEPS.map((s) => [s.title, s.skill]);

export function Plugins() {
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
      <Head title="Plugins">The same skills, packaged so a team installs only the part it owns. Switch one off to see which steps of the deal lose their method.</Head>
      <div className="two">
        <section className="panel pad">
          <h2>Choose your set</h2>
          <div className="mt">
            {PLUGINS.map((p) => (
              <label className="toggle" key={p.name} style={{ fontWeight: 400 }}>
                <input type="checkbox" checked={on[p.name]} onChange={(e) => setOn({ ...on, [p.name]: e.target.checked })} />
                <span><span className="row"><strong>{p.name}</strong><span className="tag">{p.skills.length} skills</span></span><span className="dim">{p.description}</span></span>
              </label>
            ))}
          </div>
        </section>
        <div className="stack">
          <section className="panel pad">
            <h2>Steps of this deal covered: {covered} of {LIFE.length}</h2>
            <ol className="cover">{LIFE.map(([step, s]) => <li key={step} className={have.has(s) ? '' : 'off'}>{step}{!have.has(s) && <span>Not covered</span>}</li>)}</ol>
          </section>
          <section className="panel pad">
            <div className="row between"><h2>Install in Claude Code</h2><button className="btn" onClick={copy} disabled={!chosen.length}>{copied ? 'Copied' : 'Copy commands'}</button></div>
            <pre className="mt">{chosen.length ? commands : 'Switch on at least one plugin.'}</pre>
          </section>
        </div>
      </div>
    </>
  );
}
