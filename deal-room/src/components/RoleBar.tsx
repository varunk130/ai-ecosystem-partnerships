import { useEffect, useRef } from 'react';
import { useDeal } from '../app/store';
import { around, JOBS, stepOf, STEPS } from '../deal/steps';
import type { StepId } from '../deal/state';

/** Shows what the chosen role does: its own steps, and its part in the one on screen. */
export function RoleBar({ role, step, clear }: { role: string; step?: StepId; clear: () => void }) {
  const { deal } = useDeal();
  const job = JOBS[role];
  const part = step && job.parts[step];
  const next = step && around(step, role).next;
  const row = useRef<HTMLOListElement>(null);
  // On a narrow screen, bring the current step into view inside its own row.
  useEffect(() => {
    const here = row.current?.querySelector<HTMLElement>('[aria-current]');
    if (here) row.current!.scrollLeft = here.offsetLeft - row.current!.offsetLeft - 16;
  }, [step, role]);
  return (
    <section className="role" aria-label={`${job.name} view`}>
      <div className="role-in">
        <div className="role-top">
          <h2>{job.name} view</h2>
          <p>{part ? <><strong>Your part here:</strong> {part}</> : step ? <>This step belongs to someone else: {stepOf(step)!.lead.toLowerCase()}.{next && <> Your next one is <a href={`#/step/${next.id}`}>{next.title}</a>.</>}</> : job.ask}</p>
          <button className="btn" onClick={clear}>Show all {STEPS.length} steps</button>
        </div>
        <ol ref={row}>{job.steps.map((id) => <li key={id}><a href={`#/step/${id}`} aria-current={id === step ? 'step' : undefined}>{stepOf(id)!.title}{deal.done.includes(id) && <span className="ok" aria-label="decided"> ✓</span>}</a></li>)}</ol>
      </div>
    </section>
  );
}
