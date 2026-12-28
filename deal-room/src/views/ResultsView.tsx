import { useBook } from '../app/store';
import { Head, StageTag, money } from '../components/ui';
import { DEALS } from '../data/deals';
import { partnerById } from '../data/partners';
import { ATTRIBUTION, PORTFOLIO } from '../data/portfolio';
import { payoutOf, stageOf } from '../room/state';

export function ResultsView() {
  const { book } = useBook();
  const rows = DEALS.map((d) => ({ deal: d, s: book[d.id] }));
  const filed = rows.filter((r) => r.s.filed);
  const stopped = rows.flatMap((r) => r.s.negotiation?.log ?? []).filter((e) => e.from === 'seller' && e.gate.action === 'blocked').length;
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  return (
    <>
      <Head title="Results" action={<a className="btn" href="./report.html" target="_blank" rel="noreferrer">Open the full portfolio report</a>}>
        What happened in the deals you ran, then the wider partner portfolio. All of it is made-up data.
      </Head>
      <div className="panel totals">
        <div><b>{filed.length} of 6</b><span>deals filed</span></div>
        <div><b>{money(sum(filed.map((r) => r.deal.amount)))}</b><span>first-year value filed</span></div>
        <div><b>{money(sum(filed.map((r) => payoutOf(r.s).total)))}</b><span>owed to partners</span></div>
        <div><b>{stopped}</b><span>private messages stopped</span></div>
      </div>
      <div className="stack">
        <section className="panel">
          <div className="bar"><h2>Your deals</h2>{filed.length === 0 && <a className="btn go" href="#/approvals">Run some deals</a>}</div>
          <div className="scroll"><table>
            <thead><tr><th>Customer</th><th>Partner</th><th className="num">Value</th><th className="num">Share</th><th className="num">Payout</th><th>Status</th></tr></thead>
            <tbody>{rows.map(({ deal, s }) => (
              <tr key={deal.id}>
                <td><strong><a href={`#/room/${deal.id}`}>{deal.account}</a></strong></td>
                <td>{stageOf(s) === 'claim' ? 'Undecided' : partnerById(s.partnerId).name}</td>
                <td className="num">{money(deal.amount)}</td>
                <td className="num">{s.terms ? `${s.terms.share}%` : ''}</td>
                <td className="num">{s.filed ? money(payoutOf(s).total) : ''}</td>
                <td><StageTag state={s} /></td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>
        <section className="panel">
          <div className="bar"><div><h2>The partner portfolio</h2><p className="dim small">Scored by the Python toolkit in this repository from the same sample files.</p></div></div>
          <div className="scroll"><table>
            <thead><tr><th>Partner</th><th style={{ minWidth: 170 }}>Score</th><th>Tier</th><th>What to do</th><th className="num">Revenue won with them</th></tr></thead>
            <tbody>{PORTFOLIO.map((p) => {
              const a = ATTRIBUTION.find((x) => x.partner === p.name);
              return (
                <tr key={p.name}>
                  <td><strong>{p.name}</strong></td>
                  <td><div style={{ display: 'grid', gridTemplateColumns: '1fr 38px', gap: 10, alignItems: 'center' }} title={`${p.score} of 100`}><i style={{ display: 'block', height: 12, width: `${p.score}%`, background: 'var(--them)', borderRadius: '0 4px 4px 0' }} />{p.score}</div></td>
                  <td>{p.tier}</td>
                  <td className="dim small">{p.motion.replace('exec cadence', 'regular executive meetings').replace('co-sell', 'joint selling')}</td>
                  <td className="num">{a ? money(a.sourced_won + a.influenced_won) : ''}</td>
                </tr>
              );
            })}</tbody>
          </table></div>
        </section>
      </div>
    </>
  );
}
