import { useEffect, useRef, useState } from 'react';
import { useDeal } from '../app/store';
import { JOBS, PHASES, STEPS } from '../deal/steps';

export const MORE = [['file', 'Deal file', 'Every decision and document so far'], ['agents', 'Agents', 'What each one does and never does'], ['skills', 'Skills', 'The written methods, with examples'], ['plugins', 'Plugins', 'Install the skills in Claude Code'], ['how', 'How I built it', 'What I tested and what I dropped']] as const;

/** Six tabs. Each opens its own list on hover, on click or from the keyboard. */
export function Menu({ page, step, job, setJob }: { page: string; step?: string; job: string; setJob: (j: string) => void }) {
  const { deal } = useDeal();
  const [open, setOpen] = useState('');
  const [all, setAll] = useState(false);
  const hovered = useRef(false);
  const box = useRef<HTMLElement>(null);
  const close = () => { setOpen(''); setAll(false); };

  useEffect(close, [page, step]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', away);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', away); };
  }, []);

  const groups = [...PHASES.map((name) => ({ name, here: STEPS.some((s) => s.id === step && s.phase === name) })), { name: 'More', here: MORE.some(([k]) => k === page) }];
  const pick = <select aria-label="View as" value={job} onChange={(e) => { setJob(e.target.value); setAll(false); }}><option value="">Everyone</option>{Object.entries(JOBS).map(([id, j]) => <option key={id} value={id}>{j.name}</option>)}</select>;
  return (
    <header className="top" ref={box}>
      <a className="brand" href="#/" aria-label="Partner Deal Room, summary"><img src="./favicon.svg" alt="" /> <span>Partner Deal Room</span></a>
      <button className="burger" aria-expanded={all} aria-controls="menu" onClick={() => setAll(!all)}>{all ? 'Close' : 'Menu'}</button>
      <nav id="menu" aria-label="Main" className={all ? 'all' : ''}>
        {groups.map((g) => (
          <div key={g.name} className={`group ${open === g.name ? 'open' : ''}`}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') { hovered.current = true; setOpen(g.name); } }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse') { hovered.current = false; setOpen(''); } }}
            onBlur={(e) => { if (!hovered.current && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(''); }}>
            <button className="tab" aria-expanded={open === g.name} aria-current={g.here ? 'true' : undefined} onClick={() => setOpen(open === g.name && !hovered.current ? '' : g.name)}>{g.name}</button>
            <div className="drop">
              {g.name === 'More'
                ? MORE.map(([k, label, what]) => <a key={k} href={`#/${k}`} aria-current={page === k ? 'page' : undefined} onClick={close}><span><strong>{label}</strong><small>{what}</small></span></a>)
                : STEPS.map((s, i) => s.phase === g.name && (
                  <a key={s.id} href={`#/step/${s.id}`} aria-current={step === s.id ? 'page' : undefined} onClick={close}>
                    <i className={deal.done.includes(s.id) ? 'tick on' : 'tick'} aria-hidden="true">{deal.done.includes(s.id) ? '✓' : i + 1}</i>
                    <span><strong>{s.title}</strong><small>{job && JOBS[job].steps.includes(s.id) && <b>Your step. </b>}{s.lead} decides{deal.done.includes(s.id) && <span className="sr">. Decided</span>}</small></span>
                  </a>
                ))}
            </div>
          </div>
        ))}
        {all && <div className="job-small"><span>View as</span>{pick}</div>}
      </nav>
      <div className="job"><span>View as</span>{pick}</div>
    </header>
  );
}
