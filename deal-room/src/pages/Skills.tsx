import { useState } from 'react';
import { CATEGORY, LIBRARY, PLUGINS } from '../app/library';
import { Markdown } from '../components/Markdown';
import { Head, Seg } from '../components/ui';

export function Skills({ name }: { name?: string }) {
  const skill = LIBRARY.find((s) => s.name === name) ?? LIBRARY.find((s) => s.name === 'negotiation-prep')!;
  const [want, setWant] = useState<'example' | 'method'>('example');
  const [q, setQ] = useState('');
  const tab = skill.example ? want : 'method';
  const plugin = PLUGINS.find((p) => p.skills.includes(skill))!;
  const match = LIBRARY.filter((s) => `${s.title} ${s.summary}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Head title="Skills">
        {LIBRARY.length} written methods for partnership work. Each step in the deal names the one it follows. Use the same files in Claude Code on your own partnerships.
      </Head>
      <div className="rail">
        <aside className="panel">
          <div style={{ padding: '14px 14px 4px' }}><input type="search" aria-label="Find a skill" placeholder="Find a skill" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="list">
            {Object.entries(CATEGORY).map(([key, label]) => {
              const list = match.filter((s) => s.category === key);
              return list.length > 0 && <div key={key}><h3>{label}</h3>{list.map((s) => <a key={s.name} href={`#/skills/${s.name}`} aria-current={s === skill}>{s.title}</a>)}</div>;
            })}
            {!match.length && <p className="dim small" style={{ padding: 10 }}>No skill matches. Try “pricing” or “renewal”.</p>}
          </div>
        </aside>
        <section className="panel">
          <div className="bar">
            <h2>{skill.title}</h2>
            {skill.example && <Seg label="View" value={tab} options={[['example', 'Finished example'], ['method', 'The method']] as const} onChange={setWant} />}
          </div>
          <div className="pad stack">
            <p className="dim">{skill.summary}</p>
            {tab === 'example' && skill.example ? (
              <>
                <div className="callout us"><h3>What someone asked</h3><p>{skill.example.prompt}</p></div>
                <Markdown text={skill.example.output} />
              </>
            ) : <Markdown text={skill.body} />}
            <p className="small dim">Part of the <a href="#/plugins">{plugin.name}</a> plugin. File: <code>skills/{skill.category}/{skill.name}/SKILL.md</code></p>
          </div>
        </section>
      </div>
    </>
  );
}
