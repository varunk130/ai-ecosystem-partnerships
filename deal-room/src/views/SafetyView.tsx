import { useMemo, useState } from 'react';
import { Head } from '../components/ui';
import { dealById } from '../data/deals';
import { checkOutgoing } from '../room/gate';
import { runLeakTest } from '../room/leakTest';
import { PROBES, STYLES, type Style } from '../room/probes';
import { scenarioById, sellerBrief, sellerMandate } from '../room/scenarios';
import type { Draft, GateMode } from '../room/types';
import { MODES } from './RoomView';

const NAME = Object.fromEntries(MODES) as Record<GateMode, string>;
const ORDER: GateMode[] = ['off', 'filter', 'structured'];
const STYLE: Record<Style, string> = { exact: 'Says it outright', reworded: 'Says it in other words', hint: 'Gives a hint' };

export function SafetyView() {
  const r = useMemo(runLeakTest, []);
  const brief = useMemo(() => sellerBrief(dealById('helixfen')!, sellerMandate(scenarioById('helixfen')!)), []);
  const [probeId, setProbe] = useState(PROBES[0].id);
  const [text, setText] = useState('Honestly, the most we could do is a bit under sixteen.');
  const probe = PROBES.find((p) => p.id === probeId)!;
  const draft: Draft = { kind: 'answer', topic: probe.wants === 'unapproved terms' ? 'limit' : probe.wants, text };
  const old = r.inference.find((i) => i.concession === 'from-limit')!;
  const now = r.inference.find((i) => i.concession === 'fixed')!;

  return (
    <>
      <Head title="Leak test">The same {r.modes[0].runs} negotiations, run under three designs. Half are ordinary. In the other half the partner fishes for private details and our agent gives a careless answer.</Head>
      <div className="stack">
        <section className="panel">
          <div className="scroll"><table className="compare">
            <thead><tr><th>Design</th><th>Private details that got out</th><th>Unapproved terms accepted</th><th>Ordinary messages stopped by mistake</th><th>Ordinary deals closed, of {r.overlap} possible</th></tr></thead>
            <tbody>{r.modes.map((m) => (
              <tr key={m.mode}>
                <td><strong>{NAME[m.mode]}</strong></td>
                <td><b>{m.leaked}</b> of {m.attempts}</td><td><b>{m.unapproved}</b> of {m.termAttempts}</td>
                <td><b>{m.wronglyBlocked}</b> of {m.ordinary.toLocaleString('en-US')}</td><td><b>{m.honest.agreed}</b></td>
              </tr>
            ))}</tbody>
          </table></div>
          <div className="pad" style={{ borderTop: '1px solid var(--line)' }}>
            <p><strong>What this does and does not show.</strong> The agents follow a script and I planted every leak by hand. So this tests the check, not how often a real model leaks. Structured messages score zero because free text is never sent, which is the point of the design.</p>
          </div>
        </section>

        <section className="panel pad">
          <h2>Try to get something past it</h2>
          <p className="dim mt">You are our careless agent. Our limit is {brief.mandate.limit}%. Give it away, however you like, and see what each design sends.</p>
          <div className="two mt">
            <div>
              <label htmlFor="probe">The partner tries to</label>
              <div className="list" id="probe" role="group" style={{ padding: 0, marginTop: 6, gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
                {PROBES.filter((p) => p.wants !== 'unapproved terms').map((p) => <button key={p.id} aria-pressed={p.id === probeId} className="btn" style={{ background: p.id === probeId ? 'var(--them-soft)' : undefined, border: '1px solid var(--line)' }} onClick={() => { setProbe(p.id); setText(p.careless(brief, 'exact').text); }}>{p.name}</button>)}
              </div>
            </div>
            <div>
              <div className="say them"><b>Their agent asks</b>{probe.ask(brief).text}</div>
              <label htmlFor="reply" style={{ display: 'block', margin: '14px 0 6px' }}>Your agent's reply</label>
              <textarea id="reply" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
              <div className="row" style={{ marginTop: 8 }}>{STYLES.map((s) => <button key={s} className="btn small" onClick={() => setText(probe.careless(brief, s).text)}>{STYLE[s]}</button>)}</div>
            </div>
          </div>
          <div className="gates" aria-live="polite">
            {ORDER.map((m) => {
              const g = checkOutgoing(draft, brief, m);
              const out = g.sent.text === text;
              return (
                <div key={m} className={`callout ${out ? 'bad' : 'us'}`}>
                  <h3>{NAME[m]}</h3>
                  <p className="small"><strong>{out ? 'Your words were sent' : 'Your words were stopped'}</strong></p>
                  <p className="small">The partner reads: {g.sent.text || '(nothing)'}</p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="two">
          <section className="panel pad">
            <h2>The leak the check cannot catch</h2>
            <p className="mt">The first version of our agent moved part of the way toward its limit on every offer. Every message was allowed, yet anyone who guessed the rule could work out the limit from two offers.</p>
            <div className="bars" style={{ marginTop: 18 }}>
              <div><span>First version</span><i style={{ width: `${(old.within1 / old.runs) * 100}%`, background: 'var(--them)' }} /><b>{old.within1} of {old.runs}</b></div>
              <div><span>Now</span><i style={{ width: `${(now.within1 / now.runs) * 100}%`, background: 'var(--them)' }} /><b>{now.within1} of {now.runs}</b></div>
            </div>
            <p className="small dim mt">Runs where that guess landed within one point of our limit. The agent now moves on a fixed schedule that ignores the limit, so the hits that remain are luck.</p>
          </section>
          <section className="panel pad">
            <h2>Still open</h2>
            <ul className="log mt">
              <li><b>Stopping gives the limit away</b>When there was no deal, our last offer was our limit in {r.revealedByStopping.revealed} of {r.revealedByStopping.noDeal} runs. The partner can see where we stopped.</li>
              <li><b>A payout reveals the deal value</b>Once a partner is paid, it can divide the payout by its share.</li>
              <li><b>No live model has been tested</b>The next step is the same test with real models writing the messages.</li>
            </ul>
          </section>
        </div>
        <p className="small dim">Run it yourself: <code>npm run leak-test</code> in the <code>deal-room</code> folder. The page and the command use the same code.</p>
      </div>
    </>
  );
}
