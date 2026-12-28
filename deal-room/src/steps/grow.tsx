import { useState } from 'react';
import { useDeal } from '../app/store';
import { Tabs } from '../components/Tabs';
import { day, download, money, Seg } from '../components/ui';
import { long } from '../deal/documents';
import { calendar, health, toCalendarFile } from '../deal/after';
import { checkClaim, finalTerms, launchCopy, launchOf, addDays } from '../deal/state';
import { KITS } from '../deal/offer';
import { OUTCOMES, SHARED, type Outcome, type Shared } from '../deal/story';
import { choiceOf } from '../deal/terms';
import { Frame } from './Frame';

const sample = 'The negotiation is not finished, so this uses a sample settlement.';

export function Launch() {
  const { deal, set } = useDeal();
  const [own, setOwn] = useState('');
  const t = finalTerms(deal);
  const lines = launchCopy(deal);
  const bad = lines.filter((l) => !l.check.ok);
  const launch = launchOf(deal.scope, deal.plan.models);
  const wait = choiceOf('brand', t.brand).value;
  const ask = wait ? addDays(launch, -Math.ceil((wait * 7) / 5)) : null;
  const mine = own.trim().length > 8 ? checkClaim(own, t) : null;
  return (
    <Frame id="launch" ready={!bad.length} wait={`${bad.length} lines cannot be published as written.`} assumed={deal.agreed ? undefined : sample}
      summary={<p><strong>{lines.length - bad.length} of {lines.length} lines are ready.</strong> {ask ? `Send it to Tarnwick by ${day(ask)}, because the agreement gives them ${wait} working days to approve.` : 'The agreement does not require approval, so check it twice.'}</p>}>
      <Tabs label="Launch" tabs={[{ name: 'The announcement', flag: bad.length || undefined, view: <section className="panel">
        <div className="bar"><div><h2>The announcement, line by line</h2><p className="dim small">Checked against the signed terms and the evidence we hold.</p></div></div>
        <ul className="rows tight">{lines.map((l) => (
          <li key={l.id}>
            <div>
              <h3>{l.now}</h3>
              <p className={l.check.ok ? 'dim small' : 'warn'}>{l.useFix ? 'Rewritten. ' : ''}{l.check.why}</p>
              {!l.original.ok && !l.useFix && <p className="small"><strong>Suggested:</strong> {l.fix}</p>}
            </div>
            {!l.original.ok ? <button className="btn" onClick={() => set({ copy: { ...deal.copy, [l.id]: l.useFix ? 'original' : 'fixed' }, done: deal.done.filter((s) => s !== 'launch') })}>{l.useFix ? 'Undo' : 'Use the suggestion'}</button> : <span className="tag us">Ready</span>}
          </li>
        ))}</ul>
      </section> }, { name: 'Try your own line', view: <section className="panel pad">
          <label htmlFor="claim"><h2>Try your own line</h2></label>
          <input id="claim" type="search" className="mt" placeholder="For example: The safest AI for banks" value={own} onChange={(e) => setOwn(e.target.value)} />
          {mine && <p className="mt" aria-live="polite"><span className={`tag ${mine.ok ? 'us' : 'bad'}`}>{mine.ok ? 'Nothing flagged' : 'Cannot publish'}</span> {mine.why}</p>}
        </section> }, { name: 'Launch plan', view: <section className="panel pad">
          <h2>Ready to launch?</h2>
          <ul className="plain mt">
            <li><strong>Product:</strong> {deal.scope.length} features and {deal.plan.models.length} models due {day(launch)}</li>
            <li><strong>Developers:</strong> {KITS.filter((k) => deal.plan.kits.includes(k.id)).map((k) => k.name.toLowerCase().replace('(sdk)', '(SDK)')).join(', ') || 'no toolkits yet'}</li>
            <li><strong>Support:</strong> {choiceOf('support', t.support).label}</li>
            <li><strong>Joint marketing:</strong> {choiceOf('fund', t.fund).label} a year, and both sides approve the plan</li>
            <li><strong>Sales:</strong> train the first Tarnwick sellers before launch day</li>
            <li><strong>Announce:</strong> {choiceOf('exclusive', t.exclusive).id === 'early' ? 'Private Tuning comes to Tarnwick 60 days before other clouds, once it ships' : 'the listing itself. There is no exclusive feature'}</li>
          </ul>
        </section> }]} />
    </Frame>
  );
}

const play = (us: string, them: string): [string, string] =>
  us === 'Stalled deal' ? ['Reopen the deal through Tarnwick', 'Corvenmoor seller'] : us === 'Customer' ? ['Introduce Tarnwick to our customer', 'Corvenmoor account lead'] : them.startsWith('Customer') ? ['Ask Tarnwick for an introduction', 'Tarnwick seller'] : ['Leave it for now', 'Nobody'];
function message(s: Shared, launch: string) {
  if (s.us === 'Stalled deal') return `To: ${s.account}\n\nHi,\n\nWhen we last spoke, buying outside your cloud provider was the problem. From ${launch}, you can buy Corvenmoor through Tarnwick Cloud. Purchases can count toward money already committed to Tarnwick.\n\nWould a 30-minute call with both teams help you decide?`;
  if (s.us === 'Customer') return `To: ${s.account}\n\nHi,\n\nFrom ${launch}, you can also run Corvenmoor on Tarnwick Cloud. If your team is considering Tarnwick, I can introduce you to our contact there.\n\nWould that be useful?`;
  return `To: Tarnwick’s account team\n\nHi,\n\nWe would like to meet ${s.account} about Corvenmoor on Tarnwick Cloud, which opens on ${launch}. You know them and we do not.\n\nWould you ask whether they want an introduction?`;
}
export function Sell() {
  const { deal, set } = useDeal();
  const LIMIT = 4;
  const chosen = SHARED.filter((s) => deal.accounts.includes(s.account));
  const flip = (a: string) => set({ accounts: deal.accounts.includes(a) ? deal.accounts.filter((x) => x !== a) : [...deal.accounts, a], done: deal.done.filter((s) => s !== 'sell') });
  const first = chosen[0];
  return (
    <Frame id="sell" ready={chosen.length > 0} wait="Choose at least one account." summary={<p><strong>{chosen.length} accounts worth {money(chosen.reduce((n, c) => n + c.value, 0))} a year.</strong> Each has one owner and one first move. The limit is {LIMIT}, so each one gets real follow-up.</p>}>
      <Tabs label="Selling" tabs={[{ name: 'Shared accounts', view: <section className="panel">
        <div className="bar"><div><h2>Accounts on both lists</h2><p className="dim small">Each company shares only the names it is allowed to.</p></div></div>
        <div className="scroll"><table>
          <thead><tr><th>Start with</th><th>Account</th><th>With us</th><th>With Tarnwick</th><th className="num">Per year</th><th>First move</th><th>Owner</th></tr></thead>
          <tbody>{SHARED.map((s) => {
            const [move, owner] = play(s.us, s.them);
            const on = deal.accounts.includes(s.account);
            return <tr key={s.account} className={s.ok ? '' : 'quiet'}><td><input type="checkbox" aria-label={`Start with ${s.account}`} checked={on} disabled={!s.ok || (!on && deal.accounts.length >= LIMIT)} onChange={() => flip(s.account)} /></td><td><strong>{s.account}</strong></td><td>{s.us}</td><td>{s.them}</td><td className="num">{money(s.value)}</td><td>{s.ok ? move : 'Wait. The customer has not agreed to be shared'}</td><td>{s.ok ? owner : 'Legal'}</td></tr>;
          })}</tbody>
        </table></div>
      </section> }, { name: 'First message', view: !first ? <p className="callout">Choose an account first.</p> : <section className="panel pad"><h2>First message, drafted for a person to send</h2><pre className="mt">{message(first, day(launchOf(deal.scope, deal.plan.models)))}</pre><p className="small dim mt">It leaves out the deal value and anything the other company told us in confidence.</p></section> }]} />
    </Frame>
  );
}

export function Renew() {
  const { deal, set } = useDeal();
  const t = finalTerms(deal);
  const h = health(t, deal.outcome);
  const dates = calendar(t, launchOf(deal.scope, deal.plan.models), deal.scope);
  return (
    <Frame id="renew" assumed={deal.agreed ? undefined : sample} summary={<p><strong>{h.verdict}</strong> {h.action}</p>}>
      <div className="row between"><h2>How did the first nine months go?</h2><Seg label="How it went" value={deal.outcome} options={(Object.keys(OUTCOMES) as Outcome[]).map((k) => [k, OUTCOMES[k].label] as const)} onChange={(o) => set({ outcome: o, done: deal.done.filter((s) => s !== 'renew') })} /></div>
      <Tabs label="Review" tabs={[{ name: 'Results', view: <section className="panel scroll"><table>
        <thead><tr><th>Measure</th><th>What the agreement says</th><th>What happened</th><th /></tr></thead>
        <tbody>{h.rows.map((r) => <tr key={r.name}><td><strong>{r.name}</strong></td><td>{r.plan}</td><td>{r.actual}</td><td><span className={`tag ${r.ok ? 'us' : 'bad'}`}>{r.ok ? 'On track' : 'Off track'}</span></td></tr>)}</tbody>
      </table></section> }, { name: 'What to ask for', view: <section className="panel pad"><h2>What to bring to the review</h2><p className="mt">{OUTCOMES[deal.outcome].note}</p><ul className="plain mt">{h.asks.map((a) => <li key={a}>{a}</li>)}</ul><p className="small mt">Running many partners? <a href="./report.html" target="_blank" rel="noreferrer">See a sample report on 12 of them</a>, written by the Python toolkit in this repository.</p></section> }, { name: 'Key dates', view: <section className="panel pad">
          <div className="row between"><h2>Dates from the agreement</h2><button className="btn" onClick={() => download('partnership-dates.ics', toCalendarFile(dates), 'text/calendar')}>Add to calendar</button></div>
          <ul className="log mt">{dates.map((d) => <li key={d.what}><b>{long(d.date)}</b>{d.what}</li>)}</ul>
        </section> }]} />
    </Frame>
  );
}
