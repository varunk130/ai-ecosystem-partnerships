import { useEffect, useRef, useState } from 'react';
import { useDeal } from '../app/store';
import { download, GradeTag, money, day } from '../components/ui';
import { documents, NOTICE, toWord, type DocId } from '../deal/documents';
import { ASKED, draftAnswer, FROM_PEOPLE } from '../deal/rfi';
import { launchOf, weeksOf } from '../deal/state';
import { BUILD_WEEKS, FEATURES, STALLED } from '../deal/story';
import { approvalsFor, choiceOf, clashes, ISSUES, SALES, yearOne, type IssueId, type Terms } from '../deal/terms';
import { Frame } from './Frame';

/* Step 4 */
export function Questions() {
  const { deal, set } = useDeal();
  const [q, setQ] = useState('');
  const rows = ASKED.map((a) => ({ ...a, draft: draftAnswer(a.text), state: deal.asked[a.id] }));
  const mark = (id: string, to: 'asked' | 'approved') => set({ asked: { ...deal.asked, [id]: to } });
  const waiting = rows.filter((r) => r.state !== 'approved');
  const ready = waiting.filter((r) => r.draft.status === 'ready');
  const text = (r: (typeof rows)[number]) => (r.draft.status !== 'ready' && r.state ? FROM_PEOPLE[r.id].answer : r.draft.from?.answer);
  const own = q.trim().length > 5 ? draftAnswer(q) : null;
  return (
    <Frame id="questions" ready={!waiting.length} wait={`${waiting.length} answers still need a person.`} summary={<p><strong>{rows.length - waiting.length} of {rows.length} answers approved.</strong> Nothing goes to Tarnwick until every answer has a person behind it.</p>}>
      <section className="panel">
        <div className="bar"><h2>Tarnwick’s questions</h2>{ready.length > 0 && <button className="btn" onClick={() => set({ asked: { ...deal.asked, ...Object.fromEntries(ready.map((r) => [r.id, 'approved' as const])) } })}>Approve the {ready.length} current answers</button>}</div>
        <ul className="rows">{rows.map((r) => {
          const { status, from, age } = r.draft;
          return (
            <li key={r.id}>
              <div>
                <h3>{r.text}</h3>
                {status !== 'ready' && !r.state
                  ? <p className="warn">{status === 'old' ? `Our approved answer was last checked ${age} days ago. The limit is 180 days.` : 'We have no approved answer. The agent will not guess.'}</p>
                  : <p>{text(r)}</p>}
                <p className="small dim">{status !== 'ready' && r.state ? `Written by the ${FROM_PEOPLE[r.id].who.toLowerCase()}` : from && status === 'ready' ? `From: ${from.source}. Owner: ${from.owner}` : `Belongs to: ${FROM_PEOPLE[r.id].who}`}</p>
              </div>
              {r.state === 'approved' ? <span className="tag us">Approved</span>
                : status !== 'ready' && !r.state ? <button className="btn" onClick={() => mark(r.id, 'asked')}>Ask the {FROM_PEOPLE[r.id].who.toLowerCase()}</button>
                : <button className="btn" onClick={() => mark(r.id, 'approved')}>Approve</button>}
            </li>
          );
        })}</ul>
      </section>
      <section className="panel pad">
        <label htmlFor="own"><h2>Try your own question</h2></label>
        <input id="own" type="search" className="mt" placeholder="For example: Do you store prompts?" value={q} onChange={(e) => setQ(e.target.value)} />
        {own && <p className="mt" aria-live="polite">{own.from ? <><strong>{own.status === 'old' ? 'Found, but out of date: ' : 'Found: '}</strong>{own.from.answer} <span className="dim small">{own.from.source}</span></> : <><strong>No approved answer.</strong> This would go to a person.</>}</p>}
      </section>
    </Frame>
  );
}

/* Step 5 */
export function Scope() {
  const { deal, set } = useDeal();
  const used = weeksOf(deal.scope);
  const launch = launchOf(deal.scope);
  const deals = STALLED.filter((s) => s.blocker === 'cloud' && s.cloud === 'Tarnwick');
  const missing = (account: string) => FEATURES.filter((f) => f.needs.includes(account) && !deal.scope.includes(f.id));
  const open = deals.filter((d) => !missing(d.account).length);
  const flip = (id: string) => set({ scope: deal.scope.includes(id) ? deal.scope.filter((x) => x !== id) : [...deal.scope, id] });
  return (
    <Frame id="scope" summary={<p><strong>Launch on {day(launch)}</strong> with {deal.scope.length} features. That unblocks {open.length} of {deals.length} deals, worth {money(open.reduce((n, d) => n + d.value, 0))} a year.</p>}>
      <section className="panel pad">
        <div className="row between"><h2>{used} of {BUILD_WEEKS} engineering weeks used</h2><span className={`tag ${used > BUILD_WEEKS ? 'bad' : 'us'}`}>{used > BUILD_WEEKS ? `${used - BUILD_WEEKS} weeks late` : 'Fits before April 13'}</span></div>
        <div className="meter" role="img" aria-label={`${used} weeks used of ${BUILD_WEEKS}`}><i className={used > BUILD_WEEKS ? 'over' : ''} style={{ width: `${Math.min(100, (used / 22) * 100)}%` }} /><b style={{ left: `${(BUILD_WEEKS / 22) * 100}%` }} /></div>
      </section>
      <div className="side-by">
        <section className="panel pad">
          <h2>What goes in the first release?</h2>
          {FEATURES.map((f) => (
            <label key={f.id} className="toggle">
              <input type="checkbox" checked={deal.scope.includes(f.id)} disabled={f.must} onChange={() => flip(f.id)} />
              <span><span className="row"><strong>{f.name}</strong><span className="tag">{f.weeks} weeks</span>{f.must && <span className="tag hold">Required</span>}</span><span className="dim">{f.why}</span></span>
            </label>
          ))}
        </section>
        <aside className="panel pad">
          <h2>Blocked deals</h2>
          <ul className="log mt">{deals.map((d) => { const m = missing(d.account); return <li key={d.account}><span className="row between"><strong>{d.account}</strong><span className={`tag ${m.length ? 'hold' : 'us'}`}>{m.length ? 'Still blocked' : 'Unblocked'}</span></span>{m.length > 0 && <span className="dim small">Needs: {m.map((f) => f.name.toLowerCase()).join(', ')}</span>}</li>; })}</ul>
        </aside>
      </div>
    </Frame>
  );
}

/* Step 6, and reused wherever the money matters */
export function Money({ terms }: { terms: Terms }) {
  return (
    <section className="panel pad">
      <h2>What year one leaves us</h2>
      <p className="dim small">After Tarnwick’s share, running costs (38% of sales) and joint marketing.</p>
      <dl className="cases">{([['low', 'Slow'], ['base', 'Expected'], ['high', 'Strong']] as const).map(([k, label]) => { const y = yearOne(terms, SALES[k]); return <div key={k}><dt>{label}: {money(y.sales)} sold</dt><dd>{money(y.left)}</dd></div>; })}</dl>
      {yearOne(terms, SALES.low).shortfall > 0 && <p className="small dim">The slow year includes {money(yearOne(terms, SALES.low).shortfall)} that Tarnwick owes us for missing its commitment.</p>}
    </section>
  );
}

export function DocViewer({ terms, scope, launch, last }: { terms: Terms; scope: string[]; launch: string; last?: IssueId | null }) {
  const [id, setId] = useState<DocId>('terms');
  const paper = useRef<HTMLOListElement>(null);
  const docs = documents(terms, scope, launch);
  const doc = docs.find((d) => d.id === id)!;
  // Open a document that holds the changed clause, unless this one does.
  useEffect(() => {
    if (last && !doc.sections.some((s) => s.issue === last)) setId(docs.find((d) => d.id !== 'terms' && d.sections.some((s) => s.issue === last))?.id ?? 'terms');
    // Only a new change should move the reader to another document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);
  // Bring the changed clause into view inside the document, without moving the page.
  useEffect(() => {
    const el = paper.current?.querySelector<HTMLElement>('.fresh');
    if (el) paper.current!.scrollTop = el.offsetTop - 60;
  }, [last, id, terms]);
  return (
    <section className="panel">
      <div className="tabs" role="group" aria-label="Documents">{docs.map((d) => <button key={d.id} aria-pressed={d.id === id} onClick={() => setId(d.id)}>{d.name}{last && d.sections.some((s) => s.issue === last) && <i aria-label="changed" />}</button>)}</div>
      <div className="pad">
        <div className="row between"><p className="dim">{doc.use}</p><button className="btn" onClick={() => download(`${doc.name.toLowerCase().replace(/ /g, '-')}.doc`, toWord(doc), 'application/msword')}>Download for Word</button></div>
        <ol className="paper" ref={paper} tabIndex={0} aria-label={doc.name}>{doc.sections.map((s) => <li key={s.title} className={last && s.issue === last ? 'fresh' : ''}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        <p className="small dim">{NOTICE}</p>
      </div>
    </section>
  );
}

export function TermsStep() {
  const { deal, set } = useDeal();
  const [last, setLast] = useState<IssueId | null>(null);
  const extra = approvalsFor(deal.terms).filter((a) => a.reasons.length > 1 || !['Legal', 'Chief executive'].includes(a.role));
  return (
    <Frame id="terms" summary={<p><strong>Tarnwick keeps {deal.terms.share}%, {choiceOf('commit', deal.terms.commit).label.toLowerCase()} in committed sales, {choiceOf('term', deal.terms.term).label}.</strong> {extra.length ? `${extra.map((a) => a.role).join(', ')} would need to approve this.` : 'Everything is within our standard terms.'}</p>}>
      <div className="drafting">
        <section className="panel pad">
          <h2>Choose the terms</h2>
          <p className="dim small">Change one and every document that uses it changes too.</p>
          <div className="fields">{ISSUES.map((i) => {
            const c = choiceOf(i.id, deal.terms[i.id]);
            return <div key={i.id}><label htmlFor={i.id}>{i.name}</label><span className="row"><select id={i.id} value={c.id} onChange={(e) => { setLast(i.id); set({ terms: { ...deal.terms, [i.id]: e.target.value } }); }}>{i.choices.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>{c.grade !== 'standard' && <GradeTag grade={c.grade} />}</span></div>;
          })}</div>
        </section>
        <div className="stack">
          <DocViewer terms={deal.terms} scope={deal.scope} launch={launchOf(deal.scope)} last={last} />
          <Money terms={deal.terms} />
          {clashes(deal.terms).map((c) => <p key={c.text} className="callout bad"><strong>These terms clash.</strong> {c.text}</p>)}
          {last && <section className="panel pad" aria-live="polite"><h2>Why it matters</h2><p className="mt">{ISSUES.find((i) => i.id === last)!.why} <span className="dim">Owner: {ISSUES.find((i) => i.id === last)!.owner}.</span></p></section>}
        </div>
      </div>
    </Frame>
  );
}
