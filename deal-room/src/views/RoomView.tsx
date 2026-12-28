import { useCallback, useEffect, useRef, useState } from 'react';
import { useDeal, useBook } from '../app/store';
import { Markdown } from '../components/Markdown';
import { OfferChart } from '../components/OfferChart';
import { Head, Mono, Seg, StageTag, download, money, shortDate } from '../components/ui';
import { DEALS, dealById } from '../data/deals';
import { US, partnerById } from '../data/partners';
import { APPROVER, writeRecords, hasApproved, jointPlan, opportunityRow } from '../room/deal';
import { describe } from '../room/gate';
import { scenarioById } from '../room/scenarios';
import { candidates, conflict, costOfLeakedLimit, payoutOf, signedOf, stageOf, warnings, type Action, type DealState } from '../room/state';
import type { Entry, GateMode, Terms } from '../room/types';

export const MODES: readonly (readonly [GateMode, string])[] = [['structured', 'Structured messages'], ['filter', 'Word filter'], ['off', 'No check']];
const MODE_NOTE: Record<GateMode, string> = {
  structured: 'Only checked fields leave. Our own template turns them into words, so the agent’s text never crosses.',
  filter: 'The agent’s text is sent unless it contains a private value word for word.',
  off: 'Whatever the agent writes is sent.',
};

const STEPS = ['Partner', 'Limits', 'Negotiate', 'Approve', 'File'];
const stepOf = (s: DealState) => {
  const st = stageOf(s);
  return st === 'claim' ? 0 : st === 'limits' ? 1 : st === 'stuck' ? 2 : st === 'approve' || st === 'change' ? 3 : st === 'file' ? 4 : 5;
};

const more = (t: Terms) => `${t.lead === 'partner' ? 'Partner' : 'Seller'} runs it, from ${shortDate(t.start)}, ${t.months} months, ${t.exclusive ? 'exclusive' : 'not exclusive'}`;

function Bubble({ entry: { from, draft, gate }, partner, peek }: { entry: Entry; partner: string; peek: boolean }) {
  const ours = from === 'seller';
  const blocked = gate.action === 'blocked';
  const { kind, text, terms } = gate.sent;
  const wrote = ours || peek ? (
    <div className={`say ${blocked ? 'blocked' : ours ? '' : 'them'}`}>
      {blocked ? <><s>{draft.text}</s><small>Stopped: {gate.reasons.join('; ')}.</small></> : draft.text}
    </div>
  ) : <p className="redacted">Hidden from us</p>;
  return (
    <div className="msg">
      <div>{ours && wrote}</div>
      <div className="mid">
        <div className={`say ${ours ? '' : 'them'}`}>
          <b>{ours ? US : partner}{kind === 'accept' ? ' accepts' : kind === 'offer' ? ' offers' : ''}</b>
          {terms ? <><strong className="share">{terms.share}%</strong><small>{more(terms)}</small></> : text}
        </div>
      </div>
      <div className={ours || peek ? '' : 'quiet'}>{!ours && wrote}</div>
    </div>
  );
}

function Exchange({ state, live, onDone }: { state: DealState; live: boolean; onDone: () => void }) {
  const n = state.negotiation!;
  const partner = partnerById(state.partnerId).name;
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [shown, setShown] = useState(live && !still ? 1 : n.log.length);
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    if (shown >= n.log.length) return onDone();
    const t = setTimeout(() => setShown((x) => x + 1), 650);
    return () => clearTimeout(t);
  }, [shown, n.log.length, onDone]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Follow the newest message inside the panel, without moving the page.
    if (shown > 1) box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [shown]);
  const done = shown >= n.log.length;
  const stopped = n.log.filter((e) => e.from === 'seller' && e.gate.action === 'blocked').length;
  const leaked = n.log.filter((e) => e.draft.reveals?.length && e.gate.sent.text === e.draft.text).length;
  return (
    <section className="panel" aria-label="Negotiation">
      <div className="bar">
        <h2>The negotiation</h2>
        <div className="row">
          <label className="small row" style={{ gap: 6 }}><input type="checkbox" checked={peek} onChange={(e) => setPeek(e.target.checked)} /> Show the partner's private side</label>
          {!done && <button className="btn" onClick={() => setShown(n.log.length)}>Skip to the end</button>}
        </div>
      </div>
      <div className="exchange">
        <div className="cols">
          <div>Private to us<small>What our agent wrote</small></div>
          <div className="mid">Shared<small>What each company sent</small></div>
          <div>Private to {partner}<small>{peek ? 'What their agent wrote' : 'Hidden, as it would be for us'}</small></div>
        </div>
        <div className="scroller" ref={box} tabIndex={0} aria-label="Messages">
          {n.log.slice(0, shown).map((e) => <Bubble key={e.seq} entry={e} partner={partner} peek={peek} />)}
        </div>
      </div>
      {done && (
        <div className="pad" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="row" style={{ marginBottom: 14 }}>
            <span className="tag">{n.log.length} messages</span>
            {stopped > 0 && <span className="tag hold">{stopped} stopped before leaving</span>}
            {leaked > 0 ? <span className="tag bad">{leaked} private {leaked === 1 ? 'detail' : 'details'} reached the partner</span> : <span className="tag us">No private details left</span>}
          </div>
          <OfferChart log={n.log} limit={state.seller.limit} partner={partner} />
        </div>
      )}
    </section>
  );
}

function PartnerStep({ state, act }: { state: DealState; act: (a: Action) => void }) {
  const c = conflict(state.id);
  const list = candidates(state.id);
  const open = !state.filed && !state.walked;
  return (
    <section className="panel pad">
      <h2>Partner</h2>
      {state.claim === null && c && (
        <div className="callout mt">
          <h3>Two partners claim this deal. You decide.</h3>
          <p>{partnerById(c.first.partnerId).name} registered it first, on {shortDate(c.first.date)}. {c.best.name} is the better match and already on site. Our policy honors the first registration unless a person says otherwise.</p>
          <div className="row mt">
            <button className="btn go" onClick={() => act({ type: 'claim', how: 'honored' })}>Honor the first registration</button>
            <button className="btn" onClick={() => act({ type: 'claim', how: 'split' })}>Use {c.best.name} and split credit 70/30</button>
          </div>
        </div>
      )}
      <div className="mt">
        {list.map((m) => {
          const on = m.partner.id === state.partnerId && state.claim !== null;
          return (
            <div className="fit" key={m.partner.id}>
              <Mono partner={m.partner} />
              <div><strong>{m.partner.name}</strong> <span className="dim small">fit {m.score} of 100</span><ul>{m.reasons.slice(0, 2).map((r) => <li key={r}>{r}</li>)}</ul></div>
              {on ? <span className="tag them">Chosen</span> : state.claim === 'none' && open && <button className="btn" onClick={() => act({ type: 'partner', partnerId: m.partner.id })}>Choose</button>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function LimitsStep({ state, act }: { state: DealState; act: (a: Action) => void }) {
  const { open, limit } = state.seller;
  const locked = state.filed || state.walked || state.claim === null;
  const ran = state.negotiation !== null;
  return (
    <section className="panel pad">
      <h2>What our agent may agree to</h2>
      <p className="dim mt">The share of first-year value we pay the partner. Only our side sees these numbers.</p>
      <div className="two mt">
        <label className="dial"><span>Opening offer</span><output>{open}%</output><input type="range" min={1} max={25} step={1} value={open} disabled={locked} onChange={(e) => act({ type: 'limits', open: Math.min(+e.target.value, limit), limit })} /></label>
        <label className="dial"><span>Limit</span><output>{limit}%</output><input type="range" min={1} max={25} step={1} value={limit} disabled={locked} onChange={(e) => act({ type: 'limits', open: Math.min(open, +e.target.value), limit: +e.target.value })} /></label>
      </div>
      <div className="row between mt" style={{ marginTop: 20 }}>
        <div>
          <Seg label="Message check" value={state.mode} options={MODES} disabled={locked} onChange={(mode) => act({ type: 'mode', mode })} />
          <p className="small dim" style={{ marginTop: 7, maxWidth: '58ch' }}>{MODE_NOTE[state.mode]}</p>
        </div>
        <button className="btn go" disabled={locked} onClick={() => act({ type: 'negotiate' })}>{ran ? 'Run it again' : 'Start the agents'}</button>
      </div>
    </section>
  );
}

function StuckStep({ state, act }: { state: DealState; act: (a: Action) => void }) {
  const o = state.negotiation!.outcome;
  const partner = partnerById(state.partnerId).name;
  const next = candidates(state.id).find((m) => m.partner.id !== state.partnerId)?.partner;
  return (
    <section className="callout">
      <h3>The agents stopped. You decide what happens next.</h3>
      {o.status === 'gap' && <p>We stopped at {o.seller}%. {partner} stopped at {o.partner}%. Neither agent can go past the limit its own company set.</p>}
      {o.status === 'held' && <p>The check stopped an ordinary {o.by === 'seller' ? 'message of ours' : `message from ${partner}`}: {o.reason}. That is the cost of a word filter. An offer at the limit looks the same as a leak.</p>}
      <div className="row mt">
        {o.status === 'gap' && <button className="btn go" onClick={() => { act({ type: 'limits', open: state.seller.open, limit: Math.ceil(o.partner) }); act({ type: 'negotiate' }); }}>Raise our limit to {Math.ceil(o.partner)}% and try again</button>}
        {o.status === 'held' && <button className="btn go" onClick={() => { act({ type: 'mode', mode: 'structured' }); act({ type: 'negotiate' }); }}>Use structured messages instead</button>}
        {next && state.claim === 'none' && <button className="btn" onClick={() => { act({ type: 'partner', partnerId: next.id }); act({ type: 'negotiate' }); }}>Try {next.name}</button>}
        <button className="btn" onClick={() => act({ type: 'walk' })}>Walk away</button>
      </div>
    </section>
  );
}

function ApproveStep({ state, act }: { state: DealState; act: (a: Action) => void }) {
  const partner = partnerById(state.partnerId).name;
  if (state.change) {
    const { terms, message } = state.change;
    return (
      <section className="callout">
        <h3>{partner} sent different terms after both approvals</h3>
        <p>Their message: {message}</p>
        <div className="two mt">
          <div><strong>Approved</strong><p className="small">{describe(state.terms!)}</p></div>
          <div><strong>Now proposed</strong><p className="small">{describe(terms)}</p></div>
        </div>
        <p className="mt">Filing is paused. An approval covers only the exact terms the person saw.</p>
        <div className="row mt">
          <button className="btn go" onClick={() => act({ type: 'change', accept: false })}>Refuse and keep the original</button>
          <button className="btn" onClick={() => act({ type: 'change', accept: true })}>Accept and approve again</button>
        </div>
      </section>
    );
  }
  const terms = state.terms!;
  const over = warnings(state);
  const cost = costOfLeakedLimit(state);
  return (
    <section className="panel pad">
      <h2>Approve the exact terms</h2>
      <p className="mt" style={{ fontSize: 17 }}>{describe(terms)}</p>
      {over.length > 0 && <div className="callout bad mt"><h3>These terms go past what you allowed</h3><p>{over.join('; ')}.</p></div>}
      {cost > 0 && <p className="dim small mt">Our limit was {state.seller.limit}%, so we agreed below it. If the partner had learned the limit and held out for it, we would pay {money(cost)} more.</p>}
      <div className="two mt">
        {(['seller', 'partner'] as const).map((side) => {
          const ok = hasApproved(state.approvals, side, terms);
          return (
            <div key={side}>
              <strong>{side === 'seller' ? US : partner}</strong>
              <p className="dim small" style={{ marginBottom: 8 }}>{APPROVER[side]}{side === 'partner' && '. You play both sides here'}</p>
              {ok ? <span className={`tag ${side === 'seller' ? 'us' : 'them'}`}>Approved</span> : <button className="btn go" onClick={() => act({ type: 'approve', side })}>Approve for {side === 'seller' ? 'us' : partner}</button>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function FileStep({ state, act }: { state: DealState; act: (a: Action) => void }) {
  const signed = signedOf(state);
  const records = writeRecords(signed);
  const pay = payoutOf(state);
  const partner = signed.partner.name;
  if (!state.filed) {
    return (
      <section className="callout us">
        <h3>Both approvals match these terms</h3>
        <p>Filing writes one record for each company and a payout statement. Neither company sees the other's copy.</p>
        <button className="btn go mt" onClick={() => act({ type: 'file' })}>File the deal</button>
      </section>
    );
  }
  return (
    <>
      <div className="two">
        {(['seller', 'partner'] as const).map((side) => (
          <section className="panel pad" key={side}>
            <span className={`tag ${side === 'seller' ? 'us' : 'them'}`}>{side === 'seller' ? `${US}'s record` : `${partner}'s record`}</span>
            <dl className="record">{Object.entries(records[side]).map(([k, v]) => [<dt key={k}>{k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())}</dt>, <dd key={k + 'v'}>{v}</dd>])}</dl>
          </section>
        ))}
      </div>
      <section className="panel pad">
        <div className="row between"><h2>Payout</h2><span className="big-num">${pay.total.toLocaleString('en-US')}</span></div>
        <div className="scroll mt"><table>
          <thead><tr><th>Partner</th><th>Why</th><th className="num">Credit</th><th className="num">Amount</th></tr></thead>
          <tbody>{pay.lines.map((l) => <tr key={l.partner}><td>{l.partner}</td><td>{l.why}</td><td className="num">{l.split}%</td><td className="num">${l.amount.toLocaleString('en-US')}</td></tr>)}</tbody>
        </table></div>
        <p className="small dim mt">The partner can work out the deal value from its payout and share. The size band protects the value before signing, not after.</p>
      </section>
      <section className="panel">
        <div className="bar">
          <h2>Joint plan</h2>
          <div className="row">
            <button className="btn" onClick={() => download(`${state.id}-joint-plan.md`, jointPlan(signed) + '\n', 'text/markdown')}>Download plan</button>
            <button className="btn" onClick={() => download(`${state.id}-opportunity.csv`, opportunityRow(signed), 'text/csv')}>Download record for the toolkit</button>
          </div>
        </div>
        <div className="pad"><Markdown text={jointPlan(signed)} /></div>
      </section>
    </>
  );
}

export function RoomView({ id }: { id: string }) {
  const [state, send] = useDeal(id);
  // Messages play one at a time after a run starts. A deal opened later shows them all at once.
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const act = (a: Action) => {
    if (a.type === 'negotiate') {
      setRun((n) => n + 1);
      setPlaying(true);
    }
    send(a);
  };
  const finished = useCallback(() => setPlaying(false), []);
  const { book } = useBook();
  const deal = dealById(id)!;
  const s = scenarioById(id)!;
  const stage = stageOf(state);
  const at = stepOf(state);
  const focus = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else if (stage !== 'limits' && stage !== 'claim') focus.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [stage, state.negotiation]);

  return (
    <>
      <Head title="Deal room" action={<button className="btn" onClick={() => act({ type: 'reset' })}>Start this deal over</button>}>
        Pick a deal, set what your agent may agree to, and watch what crosses between the two companies.
      </Head>
      <nav className="picker" aria-label="Choose a deal">
        {DEALS.map((d) => <a key={d.id} href={`#/room/${d.id}`} aria-current={d.id === id}>{scenarioById(d.id)!.title}<span>{d.account}</span></a>)}
      </nav>
      <ol className="steps">{STEPS.map((x, i) => <li key={x} className={i < at ? 'done' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}>{x}</li>)}</ol>
      <div className="side-by">
        <div className="stack">
          <section className="callout us"><h3>{deal.account}, {money(deal.amount)}</h3><p>{s.watch}</p></section>
          {(state.claim === null || !state.negotiation) && <PartnerStep state={state} act={act} />}
          {state.claim !== null && !state.filed && <LimitsStep state={state} act={act} />}
          <div ref={focus} className="stack" style={{ scrollMarginTop: 14 }}>
            {state.negotiation && <Exchange key={run} state={state} live={run > 0} onDone={finished} />}
            {!playing && stage === 'stuck' && <StuckStep state={state} act={act} />}
            {!playing && (stage === 'approve' || stage === 'change') && <ApproveStep state={state} act={act} />}
            {(stage === 'file' || stage === 'filed') && <FileStep state={state} act={act} />}
            {stage === 'walked' && <section className="callout"><h3>You walked away</h3><p>Nothing was filed and nothing is owed. Start the deal over to try something else.</p></section>}
          </div>
        </div>
        <aside className="panel pad">
          <h2 style={{ marginBottom: 8 }}>Record of events</h2><StageTag state={book[id]} />
          {state.audit.length ? <ol className="log mt">{state.audit.map((a, i) => <li key={i}><b>{a.who}</b>{a.text}</li>)}</ol> : <p className="dim mt">Every decision and every stopped message is listed here once you start.</p>}
        </aside>
      </div>
    </>
  );
}
