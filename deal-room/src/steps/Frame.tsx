import { useContext, type ReactNode } from 'react';
import { RoleContext } from '../app/context';
import { useDeal } from '../app/store';
import { around, STEPS, stepOf } from '../deal/steps';
import type { StepId } from '../deal/state';

/** Every step has the same shape: what came in, what the agent prepared, the work, then one decision. */
export function Frame({ id, summary, ready = true, wait, onDecide, assumed, children }: {
  id: StepId; summary: ReactNode; ready?: boolean; wait?: string; onDecide?: () => void; assumed?: StepId; children: ReactNode;
}) {
  const { deal, send } = useDeal();
  const step = stepOf(id)!;
  const at = STEPS.indexOf(step);
  const { back, next } = around(id, useContext(RoleContext));
  const done = deal.done.includes(id);
  const decide = () => {
    onDecide?.();
    send({ type: 'done', step: id });
  };
  return (
    <>
      <header className="head">
        <div>
          <p className="where">{step.phase}, step {at + 1} of {STEPS.length}</p>
          <h1>{step.title}</h1>
          <p>{step.now}</p>
        </div>
        <nav className="row" aria-label="Steps">{back && <a className="btn" href={`#/step/${back.id}`}>Back</a>}{next && <a className="btn" href={`#/step/${next.id}`}>Next</a>}</nav>
      </header>
      <dl className="hand">
        <div><dt>What came in</dt><dd>{step.came}</dd></div>
        <div><dt>What the agent prepared</dt><dd>{step.prepared}. <a href={`#/skills/${step.skill}`}>See the skill</a></dd></div>
        <div className="person"><dt>{step.lead} decides</dt><dd>{step.decide}</dd></div>
      </dl>
      {assumed && <p className="callout slim">Sample terms are shown until you finish <a href={`#/step/${assumed}`}>step {STEPS.findIndex((s) => s.id === assumed) + 1}</a>.</p>}
      <div className="stack">{children}</div>
      <section className={`decide ${done ? 'done' : ''}`} aria-label="Decision">
        <div>
          <h2>{done ? 'Decided' : 'Your decision'}</h2>
          <div className="say-so">{summary}</div>
          {!done && !ready && wait && <p className="small wait">{wait}</p>}
          {done && next && <p className="small dim">This step hands over {step.passes}.</p>}
        </div>
        <div className="row">
          {!done && <button className="btn go big" disabled={!ready} onClick={decide}>{step.button}</button>}
          {done && next && <a className="btn go big" href={`#/step/${next.id}`}>Next: {next.title}</a>}
          {done && !next && <a className="btn go big" href="#/file">See the whole deal file</a>}
        </div>
      </section>
    </>
  );
}
