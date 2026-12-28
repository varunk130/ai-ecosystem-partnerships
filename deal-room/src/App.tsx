import { lazy, Suspense, useEffect, useState } from 'react';
import { DealProvider, useDeal } from './app/store';
import { JOBS, PHASES, STEPS, stepOf } from './deal/steps';
import { Approve, Contract, Negotiate } from './steps/agree';
import { Meeting, Need, Partner } from './steps/find';
import { Launch, Renew, Sell } from './steps/grow';
import { Questions, Scope, TermsStep } from './steps/shape';
import { Home } from './pages/Home';

const Agents = lazy(() => import('./pages/Agents').then((m) => ({ default: m.Agents })));
const DealFile = lazy(() => import('./pages/DealFile').then((m) => ({ default: m.DealFile })));
const Skills = lazy(() => import('./pages/Skills').then((m) => ({ default: m.Skills })));
const Plugins = lazy(() => import('./pages/Plugins').then((m) => ({ default: m.Plugins })));
const How = lazy(() => import('./pages/How').then((m) => ({ default: m.How })));

const VIEWS = { need: Need, partner: Partner, meeting: Meeting, questions: Questions, scope: Scope, terms: TermsStep, contract: Contract, negotiate: Negotiate, approve: Approve, launch: Launch, sell: Sell, renew: Renew };
const MORE = [['file', 'Deal file'], ['agents', 'Agents'], ['skills', 'Skills'], ['plugins', 'Plugins'], ['how', 'How I built it']] as const;

const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
function useRoute(): string[] {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

function Shell() {
  const [page = '', arg] = useRoute();
  const { deal } = useDeal();
  const [job, setJob] = useState('');
  const step = page === 'step' ? stepOf(arg) : undefined;
  const more = MORE.some(([k]) => k === page);
  const home = !step && !more;

  let view;
  if (step) { const V = VIEWS[step.id]; view = <V key={step.id} />; }
  else if (page === 'file') view = <DealFile />;
  else if (page === 'agents') view = <Agents />;
  else if (page === 'skills') view = <Skills name={arg} />;
  else if (page === 'plugins') view = <Plugins />;
  else if (page === 'how') view = <How />;
  else view = <Home openAs={(id) => { setJob(id); window.location.hash = `#/step/${JOBS[id].steps[0]}`; }} />;

  useEffect(() => {
    if (!page) document.querySelector('.side')?.scrollTo(0, 0);
    else document.querySelector('.side a[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [page, arg]);

  return (
    <div className="shell">
      <div className="side">
        <a className="brand" href="#/"><img src="./favicon.svg" alt="" /> Partner Deal Room</a>
        <label className="job">Show steps for<select value={job} onChange={(e) => setJob(e.target.value)}><option value="">Everyone</option>{Object.entries(JOBS).map(([id, j]) => <option key={id} value={id}>{j.name}</option>)}</select></label>
        <nav aria-label="Main">
          <div><a href="#/" aria-current={home ? 'page' : undefined}>Summary</a></div>
          {PHASES.map((phase) => (
            <div key={phase}>
              <span className="group">{phase}</span>
              {STEPS.map((s, i) => s.phase === phase && (
                <a key={s.id} href={`#/step/${s.id}`} className={job && !JOBS[job].steps.includes(s.id) ? 'faded' : ''} aria-current={step === s ? 'page' : undefined}>
                  <span><i className={deal.done.includes(s.id) ? 'tick on' : 'tick'} aria-hidden="true">{deal.done.includes(s.id) ? '✓' : i + 1}</i>{s.title}{deal.done.includes(s.id) && <span className="sr"> (decided)</span>}</span>
                </a>
              ))}
            </div>
          ))}
          <div><span className="group">Look inside</span>{MORE.map(([k, label]) => <a key={k} href={`#/${k}`} aria-current={page === k ? 'page' : undefined}>{label}</a>)}</div>
        </nav>
      </div>
      <main className={`main ${home ? 'wide' : ''}`}><Suspense fallback={<p className="dim">Loading…</p>}>{view}</Suspense></main>
    </div>
  );
}

export const App = () => <DealProvider><Shell /></DealProvider>;
