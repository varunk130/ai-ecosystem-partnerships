import { useBook, useDeal } from '../app/store';
import { Head, Mono, StageTag, download, money, shortDate } from '../components/ui';
import { DEALS, dealById, sizeBand } from '../data/deals';
import { BLOCKER_LABEL, partnerById } from '../data/partners';
import { FACTORS, rankPartners } from '../lib/match';
import { signalsFor } from '../network/signals';
import { scenarioById } from '../room/scenarios';

export function BriefsView() {
  const { book, send } = useBook();
  return (
    <>
      <Head title="Deal briefs" action={<button className="btn go" onClick={() => { send({ all: 'run' }); window.location.hash = '#/approvals'; }}>Start all six deals</button>}>
        Six open deals at Northwend Logistics, a made-up company that sells shipment tracking. Each one is stuck on something a partner can fix.
      </Head>
      <div className="panel scroll">
        <table>
          <thead><tr><th>Customer</th><th>What is in the way</th><th>Best partner</th><th className="num">First-year value</th><th>Close date</th><th>Status</th></tr></thead>
          <tbody>
            {DEALS.map((d) => (
              <tr key={d.id}>
                <td><strong><a href={`#/briefs/${d.id}`}>{d.account}</a></strong><div className="dim small">{d.industry}, {d.region}</div></td>
                <td>{BLOCKER_LABEL[d.blockers[0]]}</td>
                <td>{partnerById(book[d.id].partnerId).name}</td>
                <td className="num">{money(d.amount)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{shortDate(d.closeDate)}</td>
                <td><StageTag state={book[d.id]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function BriefView({ id }: { id: string }) {
  const deal = dealById(id)!;
  const s = scenarioById(id)!;
  const [state] = useDeal(id);
  const ranked = rankPartners(deal).slice(0, 3);
  const signals = signalsFor(deal);

  const markdown = [
    `# Deal brief: ${deal.account}`, `Made-up company and numbers.`,
    `- First-year value: ${money(deal.amount)}\n- Stage: ${deal.stage}\n- Close date: ${shortDate(deal.closeDate)}\n- Main contact: ${deal.champion}`,
    `## What is in the way`, ...deal.blockers.map((b) => `- ${BLOCKER_LABEL[b]}`), deal.note,
    `## Partners`, ...ranked.map((m, i) => `${i + 1}. **${m.partner.name}** (${m.score} of 100)${m.recommended ? '' : ', not recommended'}. ${m.reasons.join(' ')}${m.risks.length ? ` Risk: ${m.risks.join(' ')}` : ''}`),
    `## Recent signals`, ...signals.map((x) => `- ${x.date}: ${x.text}`),
  ].join('\n\n');

  return (
    <>
      <Head title={deal.account} action={<div className="row"><button className="btn" onClick={() => download(`${deal.id}-brief.md`, markdown + '\n', 'text/markdown')}>Download brief</button><a className="btn go" href={`#/room/${id}`}>Open in the deal room</a></div>}>
        {deal.note}
      </Head>
      <div className="side-by">
        <div className="stack">
          <section className="panel pad">
            <h2>Who can fix it</h2>
            <p className="dim small mt">Ranked on six weighted factors: {FACTORS.map((f) => `${f.label.toLowerCase()} (${Math.round(f.weight * 100)})`).join(', ')}.</p>
            <div className="mt">
              {ranked.map((m) => (
                <div className="fit" key={m.partner.id}>
                  <Mono partner={m.partner} />
                  <div>
                    <strong>{m.partner.name}</strong> <span className="dim small">{m.partner.type}</span>
                    <ul>{m.reasons.map((r) => <li key={r}>{r}</li>)}{m.risks.map((r) => <li key={r}>Risk: {r}</li>)}{!m.reasons.length && <li>Does not solve what is blocking this deal.</li>}</ul>
                  </div>
                  <span className={`tag ${m.recommended ? 'us' : ''}`}>{m.score} of 100</span>
                </div>
              ))}
            </div>
          </section>
          <section className="panel pad">
            <h2>What changed recently</h2>
            <ul className="log mt">{signals.map((x) => <li key={x.text}><b>{shortDate(x.date)}</b>{x.text}</li>)}</ul>
          </section>
        </div>
        <aside className="stack">
          <section className="panel pad">
            <h2>At a glance</h2>
            <dl className="record">
              <dt>Value</dt><dd>{money(deal.amount)}</dd><dt>Product</dt><dd>{deal.product}</dd><dt>Stage</dt><dd>{deal.stage}</dd>
              <dt>Closes</dt><dd>{shortDate(deal.closeDate)}</dd><dt>Contact</dt><dd>{deal.champion}</dd><dt>Status</dt><dd><StageTag state={state} /></dd>
            </dl>
          </section>
          <section className="panel pad">
            <h2>Partner claims</h2>
            {s.registrations.length ? (
              <ul className="log mt">{s.registrations.map((r) => <li key={r.partnerId}><b>{shortDate(r.date)}</b>{partnerById(r.partnerId).name} registered this deal</li>)}</ul>
            ) : <p className="mt dim">No partner has registered this deal.</p>}
          </section>
          <section className="callout us">
            <h3>What the partner's agent may know</h3>
            <p className="small">The customer, the blocker, the close month and that the deal is {sizeBand(deal.amount)}. Never the exact value, our limit or another partner's terms.</p>
          </section>
        </aside>
      </div>
    </>
  );
}
