import { lazy, Suspense, useEffect, useState } from 'react';
import { DealProvider } from './app/store';
import { RoleContext } from './app/context';
import { Menu, MORE } from './components/Menu';
import { RoleBar } from './components/RoleBar';
import { JOBS, stepOf } from './deal/steps';
import { Approve, Contract, Negotiate } from './steps/agree';
import { Meeting, Need, Partner } from './steps/find';
import { Launch, Renew, Sell } from './steps/grow';
import { Market, Models, Price, Split } from './steps/offer';
import { Questions, Scope, TermsStep } from './steps/shape';
import { Home } from './pages/Home';

const Agents = lazy(() => import('./pages/Agents').then((m) => ({ default: m.Agents })));
const DealFile = lazy(() => import('./pages/DealFile').then((m) => ({ default: m.DealFile })));
const Skills = lazy(() => import('./pages/Skills').then((m) => ({ default: m.Skills })));
const Plugins = lazy(() => import('./pages/Plugins').then((m) => ({ default: m.Plugins })));
const How = lazy(() => import('./pages/How').then((m) => ({ default: m.How })));

const VIEWS = { need: Need, partner: Partner, meeting: Meeting, models: Models, questions: Questions, scope: Scope, price: Price, split: Split, terms: TermsStep, contract: Contract, negotiate: Negotiate, approve: Approve, market: Market, launch: Launch, sell: Sell, renew: Renew };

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
  const [job, setJob] = useState('');
  const step = page === 'step' ? stepOf(arg) : undefined;
  const more = MORE.some(([k]) => k === page);
  const home = !step && !more;
  /** Picking a role always shows a change: its own row of steps, starting at its first one unless this step is already its. */
  const viewAs = (id: string) => {
    setJob(id);
    if (id && !(step && JOBS[id].steps.includes(step.id))) window.location.hash = `#/step/${JOBS[id].steps[0]}`;
  };

  let view;
  if (step) { const V = VIEWS[step.id]; view = <V key={step.id} />; }
  else if (page === 'file') view = <DealFile />;
  else if (page === 'agents') view = <Agents />;
  else if (page === 'skills') view = <Skills name={arg} />;
  else if (page === 'plugins') view = <Plugins />;
  else if (page === 'how') view = <How />;
  else view = <Home openAs={viewAs} />;

  return (
    <RoleContext.Provider value={job}>
      <Menu page={page} step={step?.id} job={job} setJob={viewAs} />
      {job && !home && <RoleBar role={job} step={step?.id} clear={() => setJob('')} />}
      <main className={`main ${home ? 'wide' : ''}`}><Suspense fallback={<p className="dim">Loading…</p>}>{view}</Suspense></main>
    </RoleContext.Provider>
  );
}

export const App = () => <DealProvider><Shell /></DealProvider>;
