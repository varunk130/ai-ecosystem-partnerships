import type { ReactNode } from 'react';
import type { Grade } from '../deal/terms';

/** Amounts in the deal are kept in millions of dollars. */
export const money = (m: number) => {
  const sign = m < 0 ? '−' : '';
  const n = Math.abs(m);
  if (!n) return '$0';
  return n >= 0.9995 ? `${sign}$${n.toFixed(1).replace(/\.0$/, '')}M` : `${sign}$${Math.round(n * 1000)}K`;
};
export const day = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export function Head({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <header className="head"><div><h1>{title}</h1><p>{children}</p></div>{action}</header>;
}

const GRADE: Record<Grade, [string, string]> = { standard: ['Standard', 'us'], fallback: ['Needs approval', 'hold'], outside: ['Outside our limits', 'bad'] };
export const GradeTag = ({ grade }: { grade: Grade }) => <span className={`tag ${GRADE[grade][1]}`}>{GRADE[grade][0]}</span>;

export function Seg<T extends string>({ label, value, options, onChange, disabled }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, text]) => <button key={v} aria-pressed={v === value} disabled={disabled} onClick={() => onChange(v)}>{text}</button>)}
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
