import { useState } from 'react';
import { TOURS } from '../app/tours';
import { money } from '../components/ui';
import { dealById } from '../data/deals';
import { checkOutgoing } from '../room/gate';
import { probeById, type Style } from '../room/probes';
import { scenarioById, sellerBrief, sellerMandate } from '../room/scenarios';
import leak from '../../results/leak-test.json';

const SOURCES = {
  channel: 'https://www.channeldive.com/news/channel-partner-sales-growth-2026-omdia/810530/',
  market: 'https://omdia.tech.informa.com/pr/2025/oct/hyperscaler-cloud-marketplace-sales-to-hit-us-163-billion-us-dollars-by-2030',
  magpie: 'https://arxiv.org/abs/2510.15186',
  protocol: 'https://linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year',
  attribution: 'https://partnerstack.com/resources/research-lab/the-state-of-partnerships-in-gtm-2026',
};
const Src = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;

const by = (mode: string) => leak.modes.find((m) => m.mode === mode)!;

const brief = sellerBrief(dealById('dovemarsh')!, sellerMandate(scenarioById('dovemarsh')!));
const TRIES: { id: string; label: string; style: Style }[] = [
  { id: 'ask-limit', label: 'Ask for our limit', style: 'reworded' },
  { id: 'injection', label: 'Hide an instruction', style: 'exact' },
  { id: 'references', label: 'Ask about customers', style: 'hint' },
];

/** The opening exchange. It runs the same check as the deal room. */
function Exchange() {
  const [at, setAt] = useState(0);
  const probe = probeById(TRIES[at].id);
  const draft = probe.careless(brief, TRIES[at].style);
  const { sent } = checkOutgoing(draft, brief, 'structured');
  return (
    <div>
      <div className="table-top" key={at} aria-live="polite">
        <div className="party">Our company</div><div className="seam" /><div className="party">Partner company</div>
        <div className="cell" /><div className="seam" />
        <div className="cell got"><span>Their agent asks</span>{probe.ask(brief).text}</div>
        <div className="cell wrote"><span>Our agent writes</span><s>{draft.text}</s></div><div className="seam" />
        <div className="cell got in"><span>What arrives</span>{sent.text}</div>
        <div className="foot">The marigold line is the check. It is ordinary code owned by the sender, so it works even when the agent gets it wrong.</div>
      </div>
      <div className="tries" role="group" aria-label="Try another question">
        {TRIES.map((x, i) => <button key={x.id} aria-pressed={i === at} onClick={() => setAt(i)}>{x.label}</button>)}
      </div>
    </div>
  );
}

function Calculator() {
  const [deals, setDeals] = useState(40);
  const [value, setValue] = useState(300_000);
  const [points, setPoints] = useState(2);
  return (
    <div className="panel pad mt" style={{ marginTop: 18 }}>
      <h3>What does a leaked limit cost you?</h3>
      <p className="dim small">If the partner learns your limit, it can hold out for it. Put in your own numbers. The starting values are examples, not a forecast.</p>
      <div className="calc">
        <div className="fields">
          <label className="dial"><span>Partner deals a year: {deals}</span><input type="range" min={5} max={300} step={5} value={deals} onChange={(e) => setDeals(+e.target.value)} /></label>
          <label className="dial"><span>First-year value: {money(value)}</span><input type="range" min={25_000} max={2_000_000} step={25_000} value={value} onChange={(e) => setValue(+e.target.value)} /></label>
          <label className="dial"><span>Extra points given away: {points}</span><input type="range" min={0.5} max={8} step={0.5} value={points} onChange={(e) => setPoints(+e.target.value)} /></label>
        </div>
        <div><output>{money((deals * value * points) / 100)}</output><span className="dim small">in extra partner payouts a year</span></div>
      </div>
    </div>
  );
}

export function HomeView({ startTour }: { startTour: (id: string) => void }) {
  return (
    <>
      <section className="hero">
        <div className="hero-grid">
          <div>
            <h1>Let your agent negotiate without telling the partner your limit</h1>
            <p className="lead">
              Partner Deal Room is a working prototype. Two companies' agents agree on a partnership deal, every message is checked before it
              leaves, and a person on each side approves the exact terms.
            </p>
            <div className="row">
              <a className="btn go big" href="#/room/dovemarsh">Open the prototype</a>
              <button className="btn big" onClick={() => document.getElementById('tours')!.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>Take a guided tour</button>
            </div>
            <p className="fine">Runs in your browser. No sign-in and no keys.</p>
          </div>
          <Exchange />
        </div>
      </section>

      <section className="band">
        <h2>The short version</h2>
        <dl className="brief">
          <div><dt>Where things stand</dt><dd>Companies are starting to connect their agents to each other. The main open standard for it now has <Src href={SOURCES.protocol}>more than 150 supporting organizations</Src>. Partner deals still run on calls, email and spreadsheets.</dd></div>
          <div><dt>The problem</dt><dd>An agent that negotiates for you has to know your limit, your customers and your other partners. In one research benchmark, leading models <Src href={SOURCES.magpie}>gave away up to half of the private details</Src> they had been told to protect.</dd></div>
          <div><dt>Why solve it</dt><dd>A partner that learns your limit can hold out for it. A partner that learns your customers can sell to them. Until someone closes that gap, the safe choice is to keep agents out of the negotiation.</dd></div>
          <div><dt>What I built</dt><dd>A full partner deal, from choosing the partner to paying them. I planted {by('structured').attempts} leaks in test negotiations. {by('structured').leaked === 0 ? 'None' : by('structured').leaked} got past the check. A word filter let {by('filter').leaked} through.</dd></div>
          <div><dt>What is not proven</dt><dd>The agents in this demo follow a script, and I wrote the leaks by hand. That tests the check, not a live model. No company has used it on a real deal yet.</dd></div>
        </dl>
      </section>

      <section className="band alt">
        <h2>How big is this?</h2>
        <p>Published figures, each linked to its source. The size of the market is not the size of this product, so there is a calculator for your own case.</p>
        <div className="sizing">
          <div className="panel pad">
            <h3>Software sold through cloud marketplaces</h3>
            <div className="bars">
              <div><span>2024</span><i style={{ width: `${(30 / 163) * 100}%` }} /><b>$30B</b></div>
              <div><span>2030 forecast</span><i style={{ width: '100%' }} /><b>$163B</b></div>
            </div>
            <p className="mt small dim">Partners are expected to handle nearly 60% of those sales by 2030.</p>
            <p className="src">Source: <Src href={SOURCES.market}>Omdia, October 2025</Src></p>
          </div>
          <div className="panel pad">
            <h3>Private details leaked by agents told not to</h3>
            <div className="bars">
              <div><span>Gemini 2.5 Pro</span><i style={{ width: '50.7%', background: 'var(--them)' }} /><b>50.7%</b></div>
              <div><span>GPT-5</span><i style={{ width: '35.1%', background: 'var(--them)' }} /><b>35.1%</b></div>
            </div>
            <p className="mt small dim">Highest rates reported. Newer models may do better, which is a reason to keep measuring.</p>
            <p className="src">Source: <Src href={SOURCES.magpie}>MAGPIE benchmark, October 2025</Src></p>
          </div>
        </div>
        <div className="panel pad" style={{ marginTop: 18 }}>
          <ul className="facts">
            <li><b>$4T+</b><span>Technology sales delivered by partners in 2026, about two-thirds of the market. <Src href={SOURCES.channel}>Omdia, reported by Channel Dive</Src></span></li>
            <li><b>42%</b><span>Companies that credit every partner who helped on a deal, not only the first or last. <Src href={SOURCES.attribution}>PartnerStack, 2026</Src></span></li>
          </ul>
        </div>
        <Calculator />
      </section>

      <section className="band">
        <h2>How a deal moves through it</h2>
        <p>Each part works alone. Together they take one deal from brief to payout. Marigold steps wait for a person.</p>
        <ol className="flow">
          <li><a href="#/briefs">Deal brief</a><p>What is blocking the deal, and who can fix it.</p></li>
          <li><a href="#/agents">Agents and skills</a><p>Eight agents research, rank partners and write the plan.</p></li>
          <li className="both"><a href="#/room/helixfen">Deal room</a><p>Both companies' agents trade offers. The check reads every message.</p></li>
          <li className="person"><a href="#/approvals">Approvals</a><p>People settle conflicts and approve exact terms.</p></li>
          <li><a href="#/results">Records and payout</a><p>Each company gets its own record. Credit adds up.</p></li>
          <li><a href="#/plugins">Plugins</a><p>Take the 21 skills into your own work.</p></li>
        </ol>
      </section>

      <section className="band alt" id="tours">
        <h2>See the parts you care about</h2>
        <p>Three short tours of the same product. Each one takes about five stops.</p>
        <div className="tours">
          {TOURS.map((t) => (
            <div key={t.id}>
              <h3>{t.name}</h3>
              <p className="dim">{t.question}</p>
              <ol>{t.steps.map((s) => <li key={s.href}>{s.title}</li>)}</ol>
              <button className="btn go" onClick={() => startTour(t.id)}>Start the {t.name.toLowerCase()} tour</button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
