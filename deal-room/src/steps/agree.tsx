import { useState } from 'react';
import { useDeal } from '../app/store';
import { Tabs } from '../components/Tabs';
import { day, GradeTag, Seg } from '../components/ui';
import { FOR_MEETING, lawyersSettle, nameOf, prep, toMeeting, type Decision } from '../deal/bargain';
import { readClause } from '../deal/reader';
import { afterReview, changed, decisionOn, finalTerms, launchOf, mark } from '../deal/state';
import { numberOf } from '../deal/steps';
import { DRAFT, DRAFT_NAME, TRADES } from '../deal/story';
import { approvalsFor, choiceOf, issueOf, yearOne, SALES, type IssueId, type Terms } from '../deal/terms';
import { DocViewer, Money } from './shape';
import { Frame } from './Frame';

function Marked({ text, quotes }: { text: string; quotes: string[] }) {
  let parts: (string | { q: string })[] = [text];
  for (const q of new Set(quotes)) parts = parts.flatMap((p) => (typeof p !== 'string' || !p.includes(q) ? [p] : [p.slice(0, p.indexOf(q)), { q }, p.slice(p.indexOf(q) + q.length)]));
  return <>{parts.map((p, i) => (typeof p === 'string' ? p : <mark key={i}>{p.q}</mark>))}</>;
}

export function Contract() {
  const { deal, set, send } = useDeal();
  const [only, setOnly] = useState<'problems' | 'all'>('problems');
  const [own, setOwn] = useState('');
  const [at, setAt] = useState('1.4');
  const diffs = changed(deal);
  const rows = DRAFT.map((c) => ({ ...c, ...readClause(c.text) }));
  const shown = only === 'all' ? rows : rows.filter((r) => r.traps.length || r.readings.some((x) => diffs.some((d) => d.issue === x.issue)));
  const here = shown.find((r) => r.n === at) ?? shown[0];
  const { open } = afterReview(deal);
  const holds = diffs.filter((d) => decisionOn(deal, d.issue, d.theirs) === 'hold');
  const decide = (id: IssueId, v: Decision) => set({ review: { ...deal.review, [id]: v }, sent: false, agreed: null, replies: [], done: deal.done.filter((s) => !['contract', 'negotiate', 'approve'].includes(s)) });
  const mine = own.trim().length > 15 ? readClause(own) : null;
  return (
    <Frame id="contract" onDecide={() => send({ type: 'send-review' })} summary={deal.done.includes('contract')
      ? <p><strong>The lawyers settled the wording.</strong> {holds.filter((h) => !FOR_MEETING.includes(h.issue)).map((h) => `${nameOf(h.issue)}: ${choiceOf(h.issue, lawyersSettle(h.issue, deal.terms[h.issue])).label}. `)}{toMeeting(open.length)}</p>
      : <p><strong>Accept {diffs.length - holds.length} changes and hold {holds.length}.</strong> The lawyers settle the legal wording. {toMeeting(open.length)}</p>}>
      <div className="callout bad slim"><p><strong>What the agent found:</strong> {diffs.length} points differ from our proposal, and {rows.flatMap((r) => r.traps).length} clauses could cause trouble later. Clause 1.4 looks like a definition, and it lets Tarnwick use our customers’ prompts to improve its own products. In step {numberOf('partner')}, Tarnwick told us it never does that.</p></div>
      <Tabs label="Contract" tabs={[{ name: 'Their draft', view: <>
      <div className="row between"><h2 className="minor">{DRAFT_NAME}</h2><Seg label="Show" value={only} options={[['problems', 'Changes only'], ['all', 'Every clause']] as const} onChange={setOnly} /></div>
      <div className="reader"><ul className="list panel">{shown.map((r) => { const held = r.readings.some((x) => holds.some((h) => h.issue === x.issue)); return <li key={r.n}><button aria-current={r.n === here.n} onClick={() => setAt(r.n)}><span>{r.n} {r.title}</span><span className={`tag ${held || r.traps.length ? 'bad' : r.readings.some((x) => diffs.some((d) => d.issue === x.issue)) ? 'hold' : 'us'}`}>{held ? 'Hold' : r.traps.length ? 'Risk' : r.readings.some((x) => diffs.some((d) => d.issue === x.issue)) ? 'Accept' : 'Fine'}</span></button></li>; })}</ul>
      <div className="clauses" aria-live="polite">{[here].map((r) => (
        <article key={r.n} className="panel">
          <div className="theirs"><h3>{r.n} {r.title}</h3><p><Marked text={r.text} quotes={[...r.readings, ...r.traps].map((x) => x.quote).filter((q) => q !== r.text)} /></p></div>
          <div className="finding">
            {r.readings.map((x) => {
              const d = diffs.find((y) => y.issue === x.issue);
              const theirs = choiceOf(x.issue, x.choice);
              if (!d) return <p key={x.issue}><span className="tag us">Matches</span> {nameOf(x.issue)}: {theirs.label}.</p>;
              return (
                <div key={x.issue}>
                  <span className="row"><strong>{nameOf(x.issue)}</strong><GradeTag grade={theirs.grade} /></span>
                  <p>They want: {theirs.label}. We proposed: {choiceOf(x.issue, deal.terms[x.issue]).label}.</p>
                  <p className="dim small">{issueOf(x.issue).why}</p>
                  <Seg label={`Decision on ${nameOf(x.issue)}`} value={decisionOn(deal, x.issue, x.choice)} options={[['accept', 'Accept'], ['hold', FOR_MEETING.includes(x.issue) ? 'Take to the meeting' : 'Send back our wording']] as const} onChange={(v) => decide(x.issue, v)} />
                </div>
              );
            })}
            {r.traps.map((t) => <div key={t.id}><span className="row"><strong>{t.title}</strong><span className="tag bad">Hidden risk</span></span><p>{t.why}</p><p className="small"><strong>We send back:</strong> {t.ask}</p></div>)}
            {!r.readings.length && !r.traps.length && <p className="dim">Nothing to flag.</p>}
          </div>
        </article>
      ))}</div></div></> }, { name: 'Try your own clause', view: <section className="panel pad">
        <label htmlFor="clause"><h2>Try your own clause</h2></label>
        <p className="dim small">Paste one clause between “Corvenmoor” (us) and “Tarnwick” (them). This page reads with written rules, which miss a lot of unfamiliar wording. <a href="#/how">See how it scored against Claude</a>.</p>
        <textarea id="clause" className="mt" rows={3} value={own} onChange={(e) => setOwn(e.target.value)} placeholder="Tarnwick will pay Corvenmoor within 75 days of month end." />
        {mine && <div className="mt" aria-live="polite">{mine.readings.map((r) => <p key={r.issue} className="row"><strong>{nameOf(r.issue)}:</strong> treated as {choiceOf(r.issue, r.choice).label} <GradeTag grade={choiceOf(r.issue, r.choice).grade} /></p>)}{mine.traps.map((t) => <p key={t.id}><strong>{t.title}.</strong> {t.why}</p>)}{!mine.readings.length && !mine.traps.length && <p><strong>The rules did not recognize this.</strong> That does not mean it is safe. A lawyer should read it.</p>}</div>}
      </section> }]} />
    </Frame>
  );
}

export function Negotiate() {
  const { deal, set, send } = useDeal();
  const { terms, open } = afterReview(deal);
  const offer = { ...Object.fromEntries(open.map((i) => [i, terms[i]])), ...deal.offer } as Partial<Terms>;
  const whole = { ...terms, ...offer } as Terms;
  const last = deal.replies.at(-1);
  const over = open.filter((i) => choiceOf(i, whole[i]).grade === 'outside');
  const pick = (id: IssueId, v: string) => set({ offer: { ...offer, [id]: v }, agreed: null, done: deal.done.filter((s) => s !== 'negotiate' && s !== 'approve') });
  const none = !open.length;
  const lineOn = (id: IssueId) => last?.lines.find((l) => l.issue === id);
  return (
    <Frame id="negotiate" ready={!!deal.agreed || none} wait="Tarnwick has not agreed yet. Change your offer and send it again." onDecide={() => none && set({ agreed: terms })}
      assumed={deal.sent ? undefined : 'You have not sent the contract response yet, so this uses the agent’s suggestions from step ' + numberOf('contract') + '.'}
      summary={deal.agreed ? <p><strong>{none ? 'Nothing left to negotiate.' : `Agreed after ${deal.replies.length} ${deal.replies.length === 1 ? 'offer' : 'offers'}.`}</strong> An expected first year now leaves us {`$${yearOne(deal.agreed, SALES.base, deal.plan).left.toFixed(1)}M`}.</p> : none ? <p><strong>Nothing is left to negotiate.</strong> You accepted every commercial change.</p> : <p><strong>{open.length} points are open.</strong> Give something that costs you little to get something you need.</p>}>
      {!none && <div className="side-by">
        <section className="panel">
          <div className="bar"><div><h2>Your offer</h2><p className="dim small">Tarnwick’s partnerships lead replies to the whole offer. In this demo, the replies are scripted.</p></div><button className="btn go" disabled={!!deal.agreed} onClick={() => { set({ offer }); send({ type: 'offer' }); }}>{deal.replies.length ? 'Send the new offer' : 'Send the offer'}</button></div>
          <ul className="points">{prep(open).map(({ issue, stance }) => {
            const l = lineOn(issue.id);
            const c = choiceOf(issue.id, whole[issue.id]);
            return (
              <li key={issue.id}>
                <div className="row between"><label htmlFor={`o-${issue.id}`}><h3>{issue.name}</h3></label><span className="small dim">They asked for: {choiceOf(issue.id, stance.ask).label}</span></div>
                <span className="row"><select id={`o-${issue.id}`} value={c.id} onChange={(e) => pick(issue.id, e.target.value)}>{issue.choices.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select><GradeTag grade={c.grade} /></span>
                <details><summary>What we could trade</summary><p className="small">{issue.why} {TRADES[issue.id]}</p></details>
                {l && last!.offer[issue.id] === whole[issue.id] && <p className={`reply ${l.ok ? 'yes' : ''}`}><strong>Tarnwick:</strong> {l.text}</p>}
              </li>
            );
          })}</ul>
        </section>
        <aside className="stack">
          <Money terms={whole} />
          {over.length > 0 && <p className="callout bad"><strong>Outside our limits:</strong> {over.map(nameOf).join(', ')}. You can offer it, but the chief executive must approve.</p>}
          <section className="panel pad"><h2>Offers so far</h2>{deal.replies.length ? <ol className="log mt">{deal.replies.map((r, i) => <li key={i}><b>Offer {i + 1}</b>{r.lines.filter((l) => l.ok).length} of {r.lines.length} points accepted</li>)}</ol> : <p className="dim mt">None yet.</p>}</section>
        </aside>
      </div>}
    </Frame>
  );
}

export function Approve() {
  const { deal, send } = useDeal();
  const t = finalTerms(deal);
  const list = approvalsFor(t, deal.plan);
  const now = mark(deal);
  const missing = list.filter((a) => deal.approvals[a.role] !== now);
  const others = missing.filter((a) => a.role !== 'Chief executive');
  const signed = deal.done.includes('approve');
  return (
    <Frame id="approve" ready={!missing.length} wait={`Waiting for: ${missing.map((m) => m.role).join(', ')}.`} assumed={deal.agreed ? undefined : 'You have not finished the negotiation, so this uses a sample settlement.'}
      summary={signed ? <p><strong>Signed.</strong> The agreement starts on March 1, 2027 and we launch on {day(launchOf(deal.scope, deal.plan.models))}.</p> : <p><strong>{list.length - missing.length} of {list.length} approvals in.</strong> An approval counts only for these exact terms.</p>}>
      <Tabs label="Approval" tabs={[{ name: 'Who must approve', flag: missing.length || undefined, view: <section className="panel">
        <div className="bar"><div><h2>Who has to say yes</h2><p className="dim small">Worked out from the terms. Standard terms need nobody extra.</p></div></div>
        <ul className="rows tight">{list.map((a) => {
          const at = deal.approvals[a.role];
          const waits = a.role === 'Chief executive' && others.length > 0;
          return (
            <li key={a.role}>
              <div><h3>{a.role}</h3><ul className="plain">{a.reasons.map((r) => <li key={r}>{r}</li>)}</ul>{at && at !== now && <p className="warn">Approved an earlier version. The terms have changed since.</p>}</div>
              {at === now ? <span className="tag us">Approved</span> : <button className="btn" disabled={waits} onClick={() => send({ type: 'approve', role: a.role })}>{waits ? 'Goes last' : `Approve as ${a.role}`}</button>}
            </li>
          );
        })}</ul>
      </section> }, { name: 'If a term changes late', view: <section className="panel pad row between">
        <div style={{ flex: '1 1 340px' }}><h2>What if a term changes at the last minute?</h2><p className="dim">Tarnwick’s finance team asks to pay in {t.pay === '90' ? 60 : 90} days instead of {t.pay}. Make the change and see what happens to the approvals. Each one covers only the exact terms that person saw.</p></div>
        <button className="btn" onClick={() => send({ type: 'change', issue: 'pay', choice: t.pay === '90' ? '60' : '90' })}>{t.pay === '90' ? 'Go back to 60 days' : 'Change it to 90 days'}</button>
      </section> }, { name: 'The final documents', view: <DocViewer terms={t} scope={deal.scope} launch={launchOf(deal.scope, deal.plan.models)} /> }]} />
    </Frame>
  );
}
