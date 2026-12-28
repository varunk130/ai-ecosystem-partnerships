import type { ReactNode } from 'react';
import type { Partner } from '../data/partners';
import { stageOf, type DealState, type Stage } from '../room/state';

export const money = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M` : n >= 10_000 ? `$${Math.round(n / 1000)}K` : `$${Math.round(n).toLocaleString('en-US')}`;
export const shortDate = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function Head({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <header className="head">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      {action}
    </header>
  );
}

export const Mono = ({ partner }: { partner: Partner }) => <span className="mono" aria-hidden="true">{partner.initials}</span>;

const STAGE: Record<Stage, [string, string]> = {
  claim: ['Needs a decision', 'hold'],
  limits: ['Not started', ''],
  stuck: ['Needs a decision', 'hold'],
  change: ['Needs a decision', 'hold'],
  approve: ['Needs approval', 'hold'],
  file: ['Ready to file', 'hold'],
  filed: ['Filed', 'us'],
  walked: ['Walked away', ''],
};
export function StageTag({ state }: { state: DealState }) {
  const [label, tone] = STAGE[stageOf(state)];
  return <span className={`tag ${tone}`}>{label}</span>;
}

export function Seg<T extends string>({ label, value, options, onChange, disabled }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} aria-pressed={v === value} disabled={disabled} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  );
}

export function download(name: string, body: string, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
