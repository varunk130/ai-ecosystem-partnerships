import { useDeal } from '../app/store';
import { money, Seg } from '../components/ui';
import { Tabs } from '../components/Tabs';
import { CANDIDATES, dodges, failsMust, GROUPS, QUESTIONS, readNotes, scoreOf, STALLED, TEAM_WEEKS, WEEKS_PER_CLOUD, type GroupId, type NoteKind, type Route } from '../deal/story';
import { numberOf } from '../deal/steps';
import { Frame } from './Frame';

const WHY = { cloud: ['Must buy through its cloud', 'hold'], price: ['Price', ''], feature: ['Missing feature', ''] } as const;

export function Need() {
  const { deal, set } = useDeal();
  const blocked = STALLED.filter((s) => s.blocker === 'cloud');
  const total = blocked.reduce((n, s) => n + s.value, 0);
  const clouds = [...new Set(blocked.map((s) => s.cloud))].map((name) => ({ name, deals: blocked.filter((s) => s.cloud === name) })).sort((a, b) => b.deals.length - a.deals.length);
  const best = clouds[0];
  const sum = (list: typeof blocked) => list.reduce((n, s) => n + s.value, 0);
  const options: { id: Route; name: string; deals: number; value: number; weeks: number; note: string }[] = [
    { id: 'direct', name: 'Keep selling only direct', deals: 0, value: 0, weeks: 0, note: 'No new work. The blocked deals stay blocked.' },
    { id: 'one', name: `Partner with one cloud first`, deals: best.deals.length, value: sum(best.deals), weeks: WEEKS_PER_CLOUD, note: `${best.name} covers the most blocked deals.` },
    { id: 'all', name: 'Partner with all three at once', deals: blocked.length, value: total, weeks: WEEKS_PER_CLOUD * clouds.length, note: 'Reaches everyone, if we had the engineers.' },
  ];
  const advice = options.filter((o) => o.weeks <= TEAM_WEEKS).sort((a, b) => b.value - a.value)[0];
  const picked = options.find((o) => o.id === deal.route)!;
  return (
    <Frame id="need" ready={picked.id === 'one'} wait="You can explore this option, but the rest of the deal follows the one-cloud route." summary={<p><strong>{picked.name}.</strong> {picked.deals ? `It could bring back ${picked.deals} deals worth ${money(picked.value)} a year.` : picked.note}</p>}>
      <Tabs label="The need" tabs={[{ name: 'Lost deals', view: <>
      <div className="callout us"><h3>What the agent found</h3><p>{blocked.length} of {STALLED.length} deals, worth {money(total)} a year, are stuck for the same reason: the customer can only buy through its own cloud provider. {best.deals.length} of them use {best.name}.</p></div>
      <section className="panel scroll"><table>
        <thead><tr><th>Account</th><th className="num">Per year</th><th>Why it stopped</th><th>Sales note</th></tr></thead>
        <tbody>{STALLED.map((s) => <tr key={s.account}><td><strong>{s.account}</strong></td><td className="num">{money(s.value)}</td><td><span className={`tag ${WHY[s.blocker][1]}`}>{WHY[s.blocker][0]}</span></td><td className="dim">{s.note}</td></tr>)}</tbody>
      </table></section></> }, { name: 'Options', view: <section className="stack">
        <div className="panel"><div className="bar">
          <h2>Three ways to respond</h2>
          <label className="row small">Deals we would win: {deal.win}%<input type="range" style={{ width: 150 }} min={10} max={90} step={10} value={deal.win} onChange={(e) => set({ win: +e.target.value })} /></label>
        </div></div>
        <div className="three">
          {options.map((o) => (
            <button key={o.id} className="option" aria-pressed={deal.route === o.id} onClick={() => set({ route: o.id })}>
              <strong>{o.name}</strong>
              <b>{money((o.value * deal.win) / 100)}</b><span className="dim small">expected new sales a year</span>
              <span className={o.weeks > TEAM_WEEKS ? 'warn' : ''}>{o.weeks ? `${o.weeks} engineering weeks. We have ${TEAM_WEEKS}.` : 'No engineering work.'}</span>
              <span className="dim small">{o.note}</span>
              {o.id === advice.id && <span className="tag us" style={{ justifySelf: 'start' }}>Suggested</span>}
            </button>
          ))}
        </div>
      </section> }]} />
    </Frame>
  );
}

const avoided = (answers: (typeof CANDIDATES)[number]['answers']) => { const n = Object.values(answers).filter((a) => dodges(a.text)).length; return n ? `${n} ${n === 1 ? 'answer avoids' : 'answers avoid'} the question.` : 'Every question answered.'; };
const LEVEL = [['1', 'Low'], ['2', 'Normal'], ['3', 'High']] as const;
export function Partner() {
  const { deal, set } = useDeal();
  const ranked = CANDIDATES.map((c) => ({ c, score: scoreOf(c, deal.weights), fails: failsMust(c) })).sort((a, b) => a.fails.length - b.fails.length || b.score - a.score);
  return (
    <Frame id="partner" summary={<p><strong>Tarnwick Cloud.</strong> It reaches the most blocked customers and gave a clear no on training. Its own smaller models compete with ours, so we raise that with the executives.</p>}>
      <Tabs label="Partners" tabs={[{ name: 'Scores', view: <>
      <div className="three">
        {ranked.map(({ c, score, fails }, i) => (
          <section key={c.id} className="panel pad">
            <div className="row between"><h2>{c.name}</h2>{fails.length ? <span className="tag bad">Ruled out</span> : i === 0 && <span className="tag us">Best match</span>}</div>
            <p className="big-num">{score}<small> of 100</small></p>
            <p className="small dim">{c.reach}. {avoided(c.answers)}</p>
            {fails.map((q) => <p key={q.id} className="small warn">Would not rule out using customer data. {q.must}.</p>)}
          </section>
        ))}
      </div>
      <section className="panel pad">
        <h2>What matters most to us?</h2>
        <p className="dim small">Change these and the scores move. A failed must-have still rules a partner out, whatever its score.</p>
        <div className="weights">{(Object.keys(GROUPS) as GroupId[]).map((g) => <div key={g}><span>{GROUPS[g]}</span><Seg label={GROUPS[g]} value={`${deal.weights[g]}` as '1' | '2' | '3'} options={LEVEL} onChange={(v) => set({ weights: { ...deal.weights, [g]: +v } })} /></div>)}</div>
      </section></> }, { name: 'Answers', view: <section className="panel scroll tall"><table className="answers">
        <thead><tr><th>We asked</th>{CANDIDATES.map((c) => <th key={c.id}>{c.name}</th>)}</tr></thead>
        <tbody>{QUESTIONS.map((q) => (
          <tr key={q.id}><td><strong>{q.ask}</strong>{q.must && <span className="tag hold">Must-have</span>}</td>
            {CANDIDATES.map((c) => { const a = c.answers[q.id]; return <td key={c.id} className={q.must && a.score === 0 ? 'fail' : ''}>{a.text}{dodges(a.text) && <span className="tag hold">Avoids the question</span>}<span className="dots" role="img" aria-label={`Scored ${a.score} of 3`}>{[1, 2, 3].map((n) => <i key={n} className={n <= a.score ? 'on' : ''} />)}</span></td>; })}
          </tr>
        ))}</tbody>
      </table></section> }]} />
    </Frame>
  );
}

const KINDS = [['promise', 'Promise'], ['idea', 'Idea'], ['question', 'Question'], ['context', 'Background']] as const;
export function Meeting() {
  const { deal, set } = useDeal();
  const notes = readNotes(deal.notes).map((n) => ({ ...n, kind: deal.kinds[n.text] ?? n.kind }));
  const of = (k: NoteKind, side?: 'us' | 'them') => notes.filter((n) => n.kind === k && (!side || n.side === side));
  const strip = (s: string) => s.replace(/^We will /, '').replace(/^./, (c) => c.toUpperCase());
  const mail = `Subject: What we agreed today\n\nHi Marta,\n\nThank you for your time. Here is what I took away.\n\nTarnwick will:\n${of('promise', 'them').map((n) => `- ${strip(n.text)}`).join('\n') || '- (nothing yet)'}\n\nCorvenmoor will:\n${of('promise', 'us').map((n) => `- ${strip(n.text)}`).join('\n') || '- (nothing yet)'}\n\nWe talked about these, and nothing is agreed on them yet:\n${of('idea').map((n) => `- ${n.text}`).join('\n') || '- (nothing)'}\n\nPlease tell me if I missed anything.`;
  return (
    <Frame id="meeting" summary={<p><strong>{of('promise').length} promises go into the plan.</strong> {of('idea').length} ideas stay ideas.{of('idea').some((n) => n.text.includes('only cloud')) && ' Being “the only cloud” is one of them, and it comes back in step ' + numberOf('contract') + '.'}</p>}>
      <Tabs label="Meeting" start={1} tabs={[{ name: 'Brief', view: <section className="panel pad">
          <h2>The brief our chief executive carried in</h2>
          <dl className="record">
            <dt>Goal</dt><dd>Agree to launch one integration this spring</dd>
            <dt>Ask for</dt><dd>Two partner engineers, committed spend from launch day, salespeople paid to sell us</dd>
            <dt>Offer</dt><dd>A named launch date and a joint launch</dd>
            <dt>Do not promise</dt><dd>Exclusivity, a price, or access to customer data</dd>
            <dt>Raise</dt><dd>Tarnwick’s own models compete with ours</dd>
            <dt>Who decides there</dt><dd>Marta, Senior Vice President of AI</dd>
          </dl>
        </section> }, { name: 'Promises', view: <section className="panel"><div className="bar"><div><h2>What was really said</h2><p className="dim small">“We will” is a promise. “We could” is not. Correct anything the agent sorted wrongly.</p></div></div>
        <div className="scroll"><table>
          <thead><tr><th>Who</th><th>What they said</th><th>When</th><th>This is a</th></tr></thead>
          <tbody>{notes.map((n, i) => (
            <tr key={i} className={n.kind === 'context' ? 'quiet' : ''}><td><span className={`tag ${n.side === 'us' ? 'us' : 'them'}`}>{n.who}</span></td><td>{n.text}</td><td className="nowrap">{n.due ?? ''}</td>
              <td><select aria-label={`Type for: ${n.text}`} value={n.kind} onChange={(e) => set({ kinds: { ...deal.kinds, [n.text]: e.target.value as NoteKind } })}>{KINDS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select></td></tr>
          ))}</tbody>
        </table></div>
      </section> }, { name: 'Notes', view: <section className="panel pad">
          <label htmlFor="notes"><h2>Notes from the meeting</h2></label>
          <p className="dim small">Edit these or paste your own, one line per person: “Name: what they said”.</p>
          <textarea id="notes" className="mt" rows={11} value={deal.notes} onChange={(e) => set({ notes: e.target.value, kinds: {} })} />
        </section> }, { name: 'Follow-up', view: <section className="panel pad"><pre>{mail}</pre></section> }]} />
    </Frame>
  );
}
