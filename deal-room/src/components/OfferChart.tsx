import type { Negotiation } from '../room/types';

/** Each side's offers, message by message, with our private limit as a dashed line. */
export function OfferChart({ log, limit, partner }: { log: Negotiation['log']; limit: number; partner: string }) {
  const offers = log.filter((e) => e.gate.sent.kind === 'offer' || e.gate.sent.kind === 'accept').map((e) => ({ side: e.from, share: e.gate.sent.terms!.share, end: e.gate.sent.kind === 'accept' }));
  if (offers.length < 2) return null;
  const W = 640, H = 210, L = 38, R = 118, T = 14, B = 26;
  const values = [...offers.map((o) => o.share), limit];
  const lo = Math.max(0, Math.floor(Math.min(...values)) - 1);
  const hi = Math.ceil(Math.max(...values)) + 1;
  const x = (i: number) => L + (i * (W - L - R)) / (offers.length - 1);
  const y = (v: number) => T + ((hi - v) * (H - T - B)) / (hi - lo);
  const line = (side: string) => offers.map((o, i) => ({ ...o, i })).filter((o) => o.side === side);
  const last = (side: string) => line(side).at(-1);
  const us = last('seller'), them = last('partner');
  const close = us && them && Math.abs(y(us.share) - y(them.share)) < 18;
  const ticks = [lo, Math.round((lo + hi) / 2), hi];
  return (
    <figure className="chart" style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Offers over ${offers.length} messages. ${offers.map((o) => `${o.side === 'seller' ? 'We' : partner} ${o.end ? 'accepted' : 'offered'} ${o.share}%`).join(', ')}. Our limit was ${limit}%.`}>
        {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line)" /><text x={L - 8} y={y(t) + 4} textAnchor="end">{t}%</text></g>)}
        <line x1={L} x2={W - R} y1={y(limit)} y2={y(limit)} stroke="var(--hold)" strokeWidth="2" strokeDasharray="6 5" />
        <text x={L + 4} y={y(limit) - 6}>Our limit, {limit}% (private)</text>
        {(['seller', 'partner'] as const).map((side) => {
          const color = side === 'seller' ? 'var(--us)' : 'var(--them)';
          return (
            <g key={side}>
              <polyline points={line(side).map((o) => `${x(o.i)},${y(o.share)}`).join(' ')} fill="none" stroke={color} strokeWidth="2" />
              {line(side).map((o) => <circle key={o.i} cx={x(o.i)} cy={y(o.share)} r="5" fill={color} stroke="var(--surface)" strokeWidth="2"><title>{`${side === 'seller' ? 'We' : partner} ${o.end ? 'accepted' : 'offered'} ${o.share}%`}</title></circle>)}
            </g>
          );
        })}
        {them && <text className="name" x={W - R + 12} y={y(them.share) + (close ? -6 : 4)}>Partner {them.share}%</text>}
        {us && <text className="name" x={W - R + 12} y={y(us.share) + (close ? 13 : 4)}>Us {us.share}%</text>}
        <text x={L} y={H - 4}>First message</text><text x={W - R} y={H - 4} textAnchor="end">Last message</text>
      </svg>
    </figure>
  );
}
