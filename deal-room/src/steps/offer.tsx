import { useState } from 'react';
import { useDeal } from '../app/store';
import { money, Seg } from '../components/ui';
import { Tabs } from '../components/Tabs';
import { accurate, bestFor, BUYERS, CHECK_TIME, CHECK_WEEKS, FEES, KIT_TIME, KITS, kitWeeks, MODELS, OFFERS, PAY, quick, setup, WORK, yearlyCost, type Offer } from '../deal/offer';
import { finalTerms } from '../deal/state';
import { numberOf } from '../deal/steps';
import { averageShare, breakEven, choiceOf, DISCOUNT_LIMIT, discountOf, issueOf, OWN_PART, ownShare, RUN_COST, YEARLY_PART, type Plan } from '../deal/terms';
import { Money } from './shape';
import { Frame } from './Frame';

const pct = (n: number) => `${Math.round(n * 10) / 10}%`;
function usePlan() {
  const { deal, set } = useDeal();
  return { deal, set, plan: deal.plan, change: (patch: Partial<Plan>) => set({ plan: { ...deal.plan, ...patch } }) };
}
const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/* Choose models and toolkits */
export function Models() {
  const { plan, change } = usePlan();
  const late = Math.max(0, plan.models.length * CHECK_WEEKS - CHECK_TIME);
  const served = WORK.map((w) => ({ w, best: bestFor(w, plan.models) }));
  const won = served.filter((s) => s.best);
  const weeks = kitWeeks(plan);
  const over = weeks > KIT_TIME;
  const list = MODELS.filter((m) => plan.models.includes(m.id)).map((m) => m.name).join(' and ');
  return (
    <Frame id="models" ready={plan.models.length > 0 && !over} wait={over ? `The toolkits need ${weeks} weeks and the team has ${KIT_TIME}.` : 'Choose at least one model.'}
      summary={<p><strong>{list || 'No models'} at launch.</strong> {won.length} of 4 blocked customers can do their job with them.{late ? ` Checking them all moves the launch by ${late} weeks.` : ''}</p>}>
      <Tabs label="Models and toolkits" tabs={[
        { name: 'Test results', view: (
          <section className="panel scroll"><table className="fit">
            <thead><tr><th>Customer job</th><th>What it needs</th>{MODELS.map((m) => <th key={m.id}>{m.name}<br /><span className="dim">{m.seconds} seconds</span></th>)}</tr></thead>
            <tbody>{WORK.map((w) => (
              <tr key={w.account}><td><strong>{w.job}</strong><br /><span className="dim small">{w.account}</span></td><td className="small">{w.need}% right<br />within {w.wait} {w.wait === 1 ? 'second' : 'seconds'}</td>
                {MODELS.map((m) => { const good = accurate(w, m) && quick(w, m); return <td key={m.id}><strong>{w.right[m.id]}%</strong> <span className={`tag ${good ? 'us' : 'bad'}`}>{!accurate(w, m) ? 'Not accurate enough' : !quick(w, m) ? 'Too slow' : bestFor(w, MODELS.map((x) => x.id)) === m ? 'Cheapest that works' : 'Works'}</span><br /><span className="dim small">{money(yearlyCost(w, m))} a year</span></td>; })}</tr>
            ))}</tbody></table>
            <p className="note">Made-up results on each customer’s own examples. The best model is the cheapest one that passes, because the customer pays for every use.</p></section>
        ) },
        { name: 'Models', flag: plan.models.length, view: (
          <><div className="three">{MODELS.map((m) => (
            <button key={m.id} className="option" aria-pressed={plan.models.includes(m.id)} onClick={() => change({ models: MODELS.map((x) => x.id).filter((x) => flip(plan.models, m.id).includes(x)) })}>
              <span className="row between"><strong>{m.name}</strong><span className={`tag ${plan.models.includes(m.id) ? 'us' : ''}`}>{plan.models.includes(m.id) ? 'At launch' : 'Later'}</span></span>
              <span className="dim">{m.use}</span>
              <span className="small">Cheapest fit for: {WORK.filter((w) => bestFor(w, MODELS.map((x) => x.id)) === m).map((w) => w.account).join(', ')}</span>
            </button>))}</div>
            <section className="panel pad"><div className="row between"><h2>Who can buy at launch</h2><span className={`tag ${late ? 'bad' : 'us'}`}>{plan.models.length * CHECK_WEEKS} of {CHECK_TIME} checking weeks{late ? `, ${late} weeks late` : ''}</span></div>
              <ul className="cover">{served.map(({ w, best }) => <li key={w.account} className={best ? '' : 'off'}><strong>{w.account}</strong><span>{best ? `${best.name}, ${money(yearlyCost(w, best))} a year` : 'No launch model does this job'}</span></li>)}</ul>
              <p className="small dim mt">Each model needs {CHECK_WEEKS} weeks of safety and quality checks on Tarnwick’s machines.</p></section></>
        ) },
        { name: 'Toolkits', flag: plan.kits.length, view: (
          <section className="panel pad"><div className="row between"><h2>What should developers get at launch?</h2><span className={`tag ${over ? 'bad' : 'us'}`}>{weeks} of {KIT_TIME} weeks used</span></div>
            <div className="picks">{KITS.map((k) => (
              <label key={k.id} className="toggle"><input type="checkbox" checked={plan.kits.includes(k.id)} onChange={() => change({ kits: flip(plan.kits, k.id) })} />
                <span><span className="row"><strong>{k.name}</strong><span className="tag">{k.weeks} weeks</span></span><span className="dim">{k.why}</span><span className="small">{k.asked.length ? `Asked for by ${k.asked.length} of 4 blocked customers` : 'Asked for by nobody yet'}</span></span></label>
            ))}</div></section>
        ) },
      ]} />
    </Frame>
  );
}

/* Set the price */
export function Price() {
  const { deal, plan, change } = usePlan();
  const share = averageShare(deal.terms, plan);
  const off = discountOf(plan);
  const more = breakEven(share, plan.discount);
  const up = plan.match === 'higher' ? 1.05 : 1;
  const dollars = (n: number) => `$${(n * up).toFixed(2)}`;
  return (
    <Frame id="price" ready={plan.pay !== 'seat'} wait="Price per person fits none of the four blocked jobs. Choose another way to charge."
      summary={<p><strong>{PAY[plan.pay].name}{off ? `, up to ${off}% off for a yearly commitment` : ''}.</strong> {plan.match === 'same' ? 'The same list price on Tarnwick as direct.' : 'Tarnwick customers pay 5% more than direct.'}{off > DISCOUNT_LIMIT ? ' Finance must approve this discount.' : ''}</p>}>
      <Tabs label="Pricing" tabs={[
        { name: 'How customers pay', view: (
          <div className="three">{(Object.keys(PAY) as Plan['pay'][]).map((k) => (
            <button key={k} className="option" aria-pressed={plan.pay === k} onClick={() => change({ pay: k })}><strong>{PAY[k].name}</strong><span>{PAY[k].good}</span><span className="dim small">{PAY[k].bad}</span>{k === 'both' && <span className="tag us" style={{ justifySelf: 'start' }}>Suggested</span>}</button>
          ))}</div>
        ) },
        { name: 'Price list', view: (
          <section className="panel"><div className="bar"><h2>Price on Tarnwick</h2><Seg label="Price on Tarnwick" value={plan.match} options={[['same', 'Same as direct'], ['higher', '5% more than direct']] as const} onChange={(v) => change({ match: v })} /></div>
            <div className="scroll"><table><thead><tr><th>Model</th><th>Best for</th><th className="num">Text in</th><th className="num">Text out</th></tr></thead>
              <tbody>{MODELS.map((m) => <tr key={m.id} className={plan.models.includes(m.id) ? '' : 'quiet'}><td><strong>{m.name}</strong>{!plan.models.includes(m.id) && ' (later)'}</td><td>{m.use}</td><td className="num">{dollars(m.input)}</td><td className="num">{dollars(m.output)}</td></tr>)}</tbody></table></div>
            <p className="note">Per million tokens. A token is a piece of a word. {plan.match === 'same' ? 'One price everywhere means buyers have no reason to go around the partner.' : 'The extra 5% covers part of Tarnwick’s share. Large buyers compare prices, and Tarnwick’s sellers will hear about it.'}</p></section>
        ) },
        { name: 'Discounts', view: plan.pay !== 'both' ? <p className="callout">This way of charging has no yearly option, so there is no discount to set.</p> : (
          <section className="panel pad"><label htmlFor="off"><h2>Largest discount for a yearly commitment: {plan.discount}%</h2></label>
            <input id="off" type="range" className="mt" min={0} max={30} step={5} value={plan.discount} onChange={(e) => change({ discount: +e.target.value })} />
            <dl className="cases"><div><dt>Left from $100 at list price</dt><dd>${Math.round(100 - share - RUN_COST * 100)}</dd></div><div><dt>Left after the discount</dt><dd>${Math.round((100 - share) * (1 - plan.discount / 100) - RUN_COST * 100)}</dd></div><div><dt>Extra use needed to break even</dt><dd>{more === null ? 'Never' : `${Math.round(more * 100)}%`}</dd></div></dl>
            <p>{plan.discount ? `A ${plan.discount}% discount only pays for itself if the customer uses ${more === null ? 'more than we could ever serve at a profit' : `${Math.round(more * 100)}% more than it would have at list price`}. Running the models costs the same whatever we charge.` : 'No discount means nothing to win back. Large customers will ask for one.'}</p>
            <p className="small dim mt">Uses the current revenue split of {pct(share)} on average, and running costs of {RUN_COST * 100}% of list price. Sellers can go up to {DISCOUNT_LIMIT}% alone.</p></section>
        ) },
        { name: 'Year one', view: <><Money terms={deal.terms} /><p className="callout">Assumes {YEARLY_PART * 100}% of sales come from customers who commit for a year. All figures are made up.</p></> },
      ]} />
    </Frame>
  );
}

/* Split the revenue */
const KINDS = [
  ['Referral fee', 'We sell and bill', 'A one-time fee', 'No use of committed spend', false],
  ['Marketplace listing', 'We sell, Tarnwick bills', 'A small billing fee', 'Tarnwick’s sellers have no reason to help', false],
  ['Tarnwick resells', 'Tarnwick sells and bills', 'A share of every sale', 'Committed spend counts, and their sellers get paid', true],
  ['Built into their product', 'Customers never see our name', 'Most of the revenue', 'We lose the customer relationship', false],
] as const;
function Hundred({ name, share }: { name: string; share: number }) {
  const run = RUN_COST * 100;
  const parts = [['them', 'Tarnwick', share], ['run', 'Running the models', run], ['ours', 'Left for us', 100 - share - run]] as const;
  return <div className="hundred"><h3>{name}</h3><div className="split" role="img" aria-label={parts.map(([, n, v]) => `${n} $${v}`).join(', ')}>{parts.map(([c, , v]) => <span key={c} className={c} style={{ flexGrow: v }}>${Math.round(v * 10) / 10}</span>)}</div></div>;
}
export function Split() {
  const { deal, set, plan, change } = usePlan();
  const share = choiceOf('share', deal.terms.share).value!;
  const own = ownShare(share, plan.own);
  return (
    <Frame id="split" summary={<p><strong>Tarnwick keeps {share}% of what it sells and {pct(own)} when we bring the customer.</strong> That averages {pct(averageShare(deal.terms, plan))}. This is our proposal, and Tarnwick will push back.</p>}>
      <Tabs label="Revenue split" tabs={[
        { name: 'Where $100 goes', view: (
          <section className="panel pad"><div className="row between"><h2>Tarnwick’s share</h2><Seg label="Tarnwick’s share" value={deal.terms.share} options={issueOf('share').choices.map((c) => [c.id, c.label] as const)} onChange={(v) => set({ terms: { ...deal.terms, share: v } })} /></div>
            <Hundred name="Tarnwick finds the customer" share={share} /><Hundred name="We find the customer" share={own} />
            <p className="keys"><span className="them">Tarnwick</span><span className="run">Running the models</span><span className="ours">Left for us</span></p>
            <p className="small dim">For $100 of sales at list price, before discounts and joint marketing.{choiceOf('share', deal.terms.share).grade !== 'standard' && ' This share is above our standard limit and needs approval.'}</p></section>
        ) },
        { name: 'Who brought the deal', view: (
          <section className="panel"><div className="bar"><h2>When we bring the customer, Tarnwick keeps</h2><Seg label="Share on deals we bring" value={plan.own} options={[['same', 'The same'], ['half', 'Half'], ['fee', '3% for billing']] as const} onChange={(v) => change({ own: v })} /></div>
            <div className="scroll"><table><thead><tr><th>Deal</th><th>Who sells</th><th className="num">Tarnwick keeps</th><th>Why</th></tr></thead><tbody>
              <tr><td><strong>Tarnwick finds the customer</strong></td><td>Tarnwick, with our help</td><td className="num">{share}%</td><td>Its seller did the work and has to be paid.</td></tr>
              <tr><td><strong>We find the customer</strong></td><td>We sell, Tarnwick bills</td><td className="num">{pct(own)}</td><td>{plan.own === 'same' ? 'Simple, but we pay full price for customers we already had.' : plan.own === 'half' ? 'Tarnwick still earns enough to help close it.' : 'Cheapest for us. Tarnwick’s sellers may ignore these deals.'}</td></tr>
              <tr><td><strong>The customer renews or grows</strong></td><td>Whoever manages the account</td><td className="num">No change</td><td>Nobody gains by reopening an old deal.</td></tr>
            </tbody></table></div>
            <p className="note">The first company to register a customer owns that deal for 90 days. Our blocked deals are about {OWN_PART * 100}% of expected first-year sales, so this rule matters.</p></section>
        ) },
        { name: 'Other structures', view: (
          <section className="panel scroll"><table><thead><tr><th>Structure</th><th>Who does what</th><th>What the partner earns</th><th>For this deal</th></tr></thead>
            <tbody>{KINDS.map(([n, who, earns, fit, on]) => <tr key={n}><td><strong>{n}</strong>{on && <> <span className="tag us">Suggested</span></>}</td><td>{who}</td><td>{earns}</td><td>{fit}</td></tr>)}</tbody></table></section>
        ) },
        { name: 'Year one', view: <Money terms={deal.terms} /> },
      ]} />
    </Frame>
  );
}

/* Set up the marketplace */
const SIZES = [0.25, 0.8, 2.4, 5, 12];
export function Market() {
  const { deal, set, plan } = usePlan();
  const [size, setSize] = useState(2.4);
  const [renewal, setRenewal] = useState<'new' | 'renewal'>('new');
  const [tried, setTried] = useState(false);
  const t = finalTerms(deal);
  const checks = setup(plan, t);
  const left = checks.filter((c) => !deal.setup.includes(c.id));
  const offerOf = (id: string): Offer => deal.offers[id] ?? BUYERS.find((b) => b.id === id)!.fit;
  const misfit = BUYERS.filter((b) => offerOf(b.id) !== b.fit);
  const undo = deal.done.filter((s) => s !== 'market');
  const pass = (id: string) => set({ setup: [...deal.setup, id] });
  return (
    <Frame id="market" ready={!left.length && !misfit.length} wait={misfit.length ? 'One group of buyers has an offer it cannot use.' : `${left.length} checks still need a person.`}
      assumed={deal.agreed ? undefined : 'The negotiation is not finished, so this uses a sample settlement.'}
      summary={<p><strong>{checks.length - left.length} of {checks.length} checks passed.</strong> Customers get {new Set(BUYERS.map((b) => offerOf(b.id))).size} ways to buy.</p>}>
      <Tabs label="Marketplace" tabs={[
        { name: 'Ways to buy', flag: misfit.length ? '!' : undefined, view: (
          <section className="panel"><ul className="rows">{BUYERS.map((b) => { const o = offerOf(b.id); return (
            <li key={b.id}><div><h3>{b.who}</h3><p className="dim small">They need: {b.need}</p><p className={o === b.fit ? 'small' : 'small warn'}>{o === b.fit ? OFFERS[o].what : b.wrong}</p></div>
              <Seg label={`Offer for ${b.who}`} value={o} options={(Object.keys(OFFERS) as Offer[]).map((k) => [k, OFFERS[k].name] as const)} onChange={(v) => set({ offers: { ...deal.offers, [b.id]: v }, done: undo })} /></li>); })}</ul></section>
        ) },
        { name: 'Get it live', flag: left.length || undefined, view: (
          <section className="panel"><ul className="rows tight">{checks.map((c) => { const ok = deal.setup.includes(c.id); return (
            <li key={c.id}><div><h3>{c.name} <span className="dim small">{c.owner}</span></h3><p className={!ok && c.fail && tried ? 'warn' : ''}>{!ok && c.fail ? (tried ? c.fail : 'Buy it as a customer would, and check the bill.') : c.text}</p></div>
              {ok ? <span className="tag us">Passed</span> : c.fail && !tried ? <button className="btn" onClick={() => setTried(true)}>Run a test purchase</button> : <button className="btn" onClick={() => pass(c.id)}>{c.fixed ?? 'Confirm'}</button>}</li>); })}</ul></section>
        ) },
        { name: 'Fees on real marketplaces', view: (
          <section className="panel"><div className="bar"><label className="row">Contract size<select value={size} onChange={(e) => setSize(+e.target.value)}>{SIZES.map((s) => <option key={s} value={s}>{money(s)}</option>)}</select></label><Seg label="Kind of contract" value={renewal} options={[['new', 'New customer'], ['renewal', 'Renewal']] as const} onChange={setRenewal} /></div>
            <div className="scroll"><table><thead><tr><th>Marketplace</th><th className="num">Fee</th><th className="num">On this contract</th><th>What to know</th></tr></thead>
              <tbody>{FEES.map((f) => { const r = f.rate(size, renewal === 'renewal'); return <tr key={f.name}><td><a href={f.href} target="_blank" rel="noreferrer">{f.name}</a></td><td className="num"><strong>{r}%</strong></td><td className="num">{money((size * r) / 100)}</td><td className="dim small">{f.note}</td></tr>; })}
                <tr><td><strong>Tarnwick, in this deal</strong></td><td className="num"><strong>{t.share}%</strong></td><td className="num">{money((size * +t.share) / 100)}</td><td className="dim small">Made up. It pays for Tarnwick’s sellers as well as billing.</td></tr></tbody></table></div>
            <p className="note">Real published rates for private software offers, read on December 28, 2026. Check each page before you use them. A marketplace fee pays for billing. A revenue share also pays someone to sell. See step {numberOf('split')}.</p></section>
        ) },
      ]} />
    </Frame>
  );
}
