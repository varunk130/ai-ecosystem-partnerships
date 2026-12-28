import { tasksOf, useBook } from '../app/store';
import { Head } from '../components/ui';
import { dealById } from '../data/deals';
import { partnerById } from '../data/partners';
import { stageOf } from '../room/state';

const LABEL = { exception: 'Decision', approval: 'Approval', partner: 'Partner approval', file: 'Ready to file' } as const;

export function ApprovalsView() {
  const { book, send } = useBook();
  const tasks = tasksOf(book);
  const unstarted = Object.values(book).filter((s) => stageOf(s) === 'limits').length;
  const act = (id: string) => {
    const s = book[id];
    const stage = stageOf(s);
    if (stage === 'approve') return { label: s.approvals.some((a) => a.side === 'seller') ? `Approve for ${partnerById(s.partnerId).name}` : 'Approve these terms', run: () => send({ deal: id, do: { type: 'approve', side: s.approvals.some((a) => a.side === 'seller') ? 'partner' : 'seller' } }) };
    if (stage === 'file') return { label: 'File the deal', run: () => send({ deal: id, do: { type: 'file' } }) };
    return null;
  };
  return (
    <>
      <Head title="Approvals" action={unstarted > 0 ? <button className="btn go" onClick={() => send({ all: 'run' })}>Start {unstarted === 6 ? 'all six' : `the other ${unstarted}`} deals</button> : <button className="btn" onClick={() => send({ all: 'reset' })}>Start everything over</button>}>
        Agents do the back and forth. Anything that commits the company, or that two agents cannot settle, stops here for a person.
      </Head>
      {tasks.length === 0 ? (
        <div className="panel pad"><h2>Nothing is waiting for you</h2><p className="dim mt">{unstarted ? 'Start the deals and the ones that need a person will appear here.' : 'Every deal is settled. See the outcomes in Results.'}</p></div>
      ) : (
        <div className="panel">
          {tasks.map((t, i) => {
            const a = act(t.id);
            return (
              <div key={t.id} className="pad row between" style={{ borderTop: i ? '1px solid var(--line)' : 0, alignItems: 'flex-start' }}>
                <div style={{ flex: '1 1 380px' }}>
                  <span className={`tag ${t.kind === 'partner' ? 'them' : t.kind === 'file' ? 'us' : 'hold'}`}>{LABEL[t.kind]}</span>
                  <h3 style={{ marginTop: 8 }}>{t.title}</h3>
                  <p className="dim small" style={{ marginTop: 3 }}>{t.detail}</p>
                </div>
                <div className="row">
                  <a className={`btn ${a ? '' : 'go'}`} href={`#/room/${t.id}`}>{a ? 'See the negotiation' : `Decide on ${dealById(t.id)!.account}`}</a>
                  {a && <button className="btn go" onClick={a.run}>{a.label}</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
