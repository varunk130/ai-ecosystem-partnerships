import { lazy, Suspense, useEffect, useState } from 'react';
import { BookProvider, tasksOf, useBook } from './app/store';
import { TOURS } from './app/tours';
import { dealById } from './data/deals';
import { ApprovalsView } from './views/ApprovalsView';
import { BriefView, BriefsView } from './views/BriefsView';
import { HomeView } from './views/HomeView';
import { ResultsView } from './views/ResultsView';
import { RoomView } from './views/RoomView';

const AgentsView = lazy(() => import('./views/AgentsView').then((m) => ({ default: m.AgentsView })));
const SkillsView = lazy(() => import('./views/SkillsView').then((m) => ({ default: m.SkillsView })));
const PluginsView = lazy(() => import('./views/PluginsView').then((m) => ({ default: m.PluginsView })));
const SafetyView = lazy(() => import('./views/SafetyView').then((m) => ({ default: m.SafetyView })));
const HowView = lazy(() => import('./views/HowView').then((m) => ({ default: m.HowView })));

const NAV: [string, [string, string][]][] = [
  ['Start', [['', 'Summary']]],
  ['Work a deal', [['briefs', 'Deal briefs'], ['room', 'Deal room'], ['approvals', 'Approvals'], ['results', 'Results']]],
  ['Look inside', [['agents', 'Agents'], ['skills', 'Skills'], ['plugins', 'Plugins'], ['safety', 'Leak test'], ['how', 'Decisions']]],
];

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

function TourBar({ tour, at, move, close }: { tour: string; at: number; move: (n: number) => void; close: () => void }) {
  const t = TOURS.find((x) => x.id === tour)!;
  const s = t.steps[at];
  const last = at === t.steps.length - 1;
  return (
    <aside className="tour" aria-label={`${t.name} tour`}>
      <p aria-live="polite">
        <strong>{s.title}</strong> ({at + 1} of {t.steps.length}). {s.notice}
      </p>
      <div className="row">
        {at > 0 && <button className="btn" onClick={() => move(at - 1)}>Back</button>}
        {!last && <button className="btn go" onClick={() => move(at + 1)}>Next: {t.steps[at + 1].title}</button>}
        <button className={`btn ${last ? 'go' : ''}`} onClick={close}>{last ? 'Finish tour' : 'End tour'}</button>
      </div>
    </aside>
  );
}

function Shell() {
  const [page = '', arg] = useRoute();
  const { book } = useBook();
  const waiting = tasksOf(book).length;
  const [tour, setTour] = useState<{ id: string; at: number } | null>(null);

  const go = (id: string, at: number) => {
    setTour({ id, at });
    window.location.hash = TOURS.find((t) => t.id === id)!.steps[at].href;
  };

  let view;
  if (page === 'briefs') view = arg && dealById(arg) ? <BriefView key={arg} id={arg} /> : <BriefsView />;
  else if (page === 'room') view = <RoomView key={arg} id={arg && dealById(arg) ? arg : 'helixfen'} />;
  else if (page === 'approvals') view = <ApprovalsView />;
  else if (page === 'results') view = <ResultsView />;
  else if (page === 'agents') view = <AgentsView />;
  else if (page === 'skills') view = <SkillsView name={arg} />;
  else if (page === 'plugins') view = <PluginsView />;
  else if (page === 'safety') view = <SafetyView />;
  else if (page === 'how') view = <HowView />;
  else view = <HomeView startTour={(id) => go(id, 0)} />;
  const home = !NAV.some(([, links]) => links.some(([k]) => k && k === page));

  return (
    <div className="shell">
      <div className="side">
        <a className="brand" href="#/"><img src="./favicon.svg" alt="" /> Partner Deal Room</a>
        <nav aria-label="Main">
          {NAV.map(([group, links]) => (
            <div key={group}>
              <span className="group">{group}</span>
              {links.map(([key, label]) => (
                <a key={key} href={`#/${key}`} aria-current={(key ? page === key : home) ? 'page' : undefined}>
                  {label}
                  {key === 'approvals' && waiting > 0 && <span className="count" aria-label={`${waiting} waiting`}>{waiting}</span>}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <p className="note">Every company, deal and price here is made up. The agents are scripted, so nothing needs a key and nothing leaves your browser.</p>
      </div>
      <main className={`main ${home ? 'wide' : ''}`}>
        <Suspense fallback={<p className="dim">Loading…</p>}>{view}</Suspense>
      </main>
      {tour && <TourBar tour={tour.id} at={tour.at} move={(n) => go(tour.id, n)} close={() => setTour(null)} />}
    </div>
  );
}

export const App = () => (
  <BookProvider>
    <Shell />
  </BookProvider>
);
