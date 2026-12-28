import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface Tab { name: string; view: ReactNode; flag?: string | number }
/** Sub-tabs inside a page, so each view fits on one screen. */
export function Tabs({ label, tabs, start = 0 }: { label: string; tabs: Tab[]; start?: number }) {
  const [at, setAt] = useState(start);
  const id = useId();
  const move = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const to = (at + step + tabs.length) % tabs.length;
    setAt(to);
    document.getElementById(`${id}-${to}`)?.focus();
  };
  return (
    <div className="sub">
      <div role="tablist" aria-label={label} className="sub-tabs" onKeyDown={move}>
        {tabs.map((t, i) => <button key={t.name} id={`${id}-${i}`} role="tab" aria-selected={i === at} aria-controls={`${id}-view`} tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}>{t.name}{t.flag ? <b>{t.flag}</b> : null}</button>)}
      </div>
      <div role="tabpanel" id={`${id}-view`} aria-labelledby={`${id}-${at}`} className="stack">{tabs[at].view}</div>
    </div>
  );
}
