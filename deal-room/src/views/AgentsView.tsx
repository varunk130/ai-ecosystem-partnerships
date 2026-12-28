import { useEffect, useMemo, useRef, useState } from 'react';
import { runMission } from '../agent/runtime';
import { LiveDriver, ReplayDriver, liveAvailable } from '../agent/drivers';
import type { AgentDef, TraceEvent } from '../agent/types';
import { SKILLS } from '../agent/skills';
import { AGENTS, MISSIONS, OUR_IDS } from '../network/agents';
import { POLICIES } from '../network/policies';
import { TOOLS } from '../network/tools';
import { outcomeOf } from '../network/outcome';
import { Markdown } from '../components/Markdown';
import { Head, Seg } from '../components/ui';

type Mode = 'replay' | 'live';
const SPEEDS = { Normal: 380, Fast: 110, Instant: 0 } as const;
type Speed = keyof typeof SPEEDS;
type Status = 'idle' | 'working' | 'done';

const network = { agents: AGENTS, tools: TOOLS };
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const agentName = (id: string) => AGENTS[id]?.name ?? id;
const ours = (id: string) => OUR_IDS.includes(id);
const words = (id: string) => id.replace('a2a', 'agent to agent').replace(/[-_]/g, ' ').replace('cosell', 'joint selling').replace(/^./, (c) => c.toUpperCase());
const Badge = ({ a }: { a: AgentDef }) => <span className={`mono ${ours(a.id) ? 'us' : ''}`} aria-hidden="true">{a.initials}</span>;
const HIDDEN = ['load_skill', 'handoff', 'send_a2a_message', 'save_artifact'];

function Event({ e }: { e: TraceEvent }) {
  switch (e.kind) {
    case 'agent_start':
      return <div className="row" style={{ marginTop: 8 }}><Badge a={AGENTS[e.agent]} /><strong>{agentName(e.agent)}</strong><span className="dim small">{AGENTS[e.agent].org}</span></div>;
    case 'skill':
      return <div><span className={`tag ${ours(e.agent) ? 'us' : 'them'}`}>Read the skill: {words(e.skill)}</span></div>;
    case 'text':
      return <p>{e.text}</p>;
    case 'tool_call':
      return HIDDEN.includes(e.tool) ? null : <div className="call"><strong>{words(e.tool)}</strong><span>{Object.values(e.input as object).flat().join(', ')}</span></div>;
    case 'tool_result':
      return HIDDEN.includes(e.tool) ? null : <details><summary>{e.isError ? 'Error' : 'Result'}</summary><pre>{typeof e.output === 'string' ? e.output : JSON.stringify(e.output, null, 2)}</pre></details>;
    case 'handoff':
      return <p className="dim">Hands over to {agentName(e.to)}</p>;
    case 'a2a':
      return <div className={`across ${e.direction}`}><strong>{AGENTS[e.from].org} to {AGENTS[e.to].org}</strong>{'\n'}{e.text.replace(/\*\*/g, '')}</div>;
    case 'agent_end':
      return <details><summary>{agentName(e.agent)} finished. Read the answer</summary><div className="pad"><Markdown text={e.output} /></div></details>;
    case 'artifact':
      return <div><span className="tag us">Saved: {e.title}</span></div>;
    case 'error':
      return <div><span className="tag bad">{e.text}</span></div>;
    default:
      return null;
  }
}

export function AgentsView() {
  const [missionId, setMissionId] = useState(MISSIONS[0].id);
  const [mode, setMode] = useState<Mode>('replay');
  const [speed, setSpeed] = useState<Speed>('Fast');
  const [live, setLive] = useState(false);
  const [events, setEvents] = useState<TraceEvent[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState(0);
  const abort = useRef<AbortController | null>(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const traceEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    liveAvailable().then(setLive);
  }, []);
  useEffect(() => {
    // Keep the newest event in view by scrolling the trace panel only, never the page.
    const panel = traceEnd.current?.parentElement;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [events.length]);

  const mission = MISSIONS.find((m) => m.id === missionId)!;

  const run = async () => {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setEvents([]);
    setError(null);
    setTab(0);
    setRunning(true);
    try {
      await runMission(mission.lead, mission.brief, {
        network,
        driver: mode === 'live' ? new LiveDriver() : new ReplayDriver(POLICIES),
        onEvent: (e) => setEvents((xs) => [...xs, e]),
        pace: mode === 'replay' ? () => (SPEEDS[speedRef.current] ? sleep(SPEEDS[speedRef.current]) : Promise.resolve()) : undefined,
        signal: ctrl.signal,
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError((err as Error).message);
    } finally {
      if (abort.current === ctrl) {
        setRunning(false);
      }
    }
  };
  const stop = () => {
    abort.current?.abort();
    setRunning(false);
  };

  const status = useMemo(() => {
    const s: Record<string, Status> = {};
    for (const e of events) {
      if (e.kind === 'agent_start') s[e.agent] = 'working';
      if (e.kind === 'agent_end') s[e.agent] = 'done';
    }
    return s;
  }, [events]);
  const artifacts = events.filter((e): e is Extract<TraceEvent, { kind: 'artifact' }> => e.kind === 'artifact');
  const toolCalls = events.filter((e) => e.kind === 'tool_call' && e.tool !== 'load_skill' && e.tool !== 'handoff' && e.tool !== 'send_a2a_message').length;
  const partnerIds = Object.keys(AGENTS).filter((id) => !OUR_IDS.includes(id));
  const engagedPartners = partnerIds.filter((id) => status[id]);
  const outcome = !running && !error ? outcomeOf(events) : null;
  const activeId = [...events].reverse().find((e) => e.kind === 'agent_start' || e.kind === 'tool_call' || e.kind === 'skill' || e.kind === 'text') as { agent?: string } | undefined;

  const agentRow = (id: string) => {
    const a = AGENTS[id];
    const st = status[id] ?? 'idle';
    return (
      <li key={id} className={`${st}${running && activeId?.agent === id ? ' active' : ''}`}>
        <Badge a={a} />
        <div><strong>{a.name}</strong><div className="dim small">{a.role}</div></div>
        <span className={`light ${st}`} role="img" aria-label={st === 'idle' ? 'waiting' : st} />
      </li>
    );
  };

  return (
    <>
      <Head title="Agents">
        Six of our agents and one agent for each partner build a deal plan. Every skill they read, tool they use and message they send to another company is listed.
      </Head>
      <section className="panel pad" style={{ marginBottom: 18 }}>
        <div className="picker" role="group" aria-label="Choose a deal" style={{ marginBottom: 12 }}>
          {MISSIONS.map((m) => (
            <button key={m.id} className="btn" aria-pressed={m.id === missionId} disabled={running} onClick={() => { setMissionId(m.id); setEvents([]); }}
              style={{ display: 'block', textAlign: 'left', flex: '1 0 250px', borderColor: m.id === missionId ? 'var(--us)' : undefined, boxShadow: m.id === missionId ? 'inset 0 0 0 1px var(--us)' : undefined }}>
              {m.title}<span className="dim small" style={{ display: 'block', fontWeight: 400 }}>{m.summary}</span>
            </button>
          ))}
        </div>
        <div className="row between">
          <div className="row">
            <Seg label="Who decides" value={mode} options={[['replay', 'Scripted'], ['live', 'Live Claude']] as const} disabled={running || !live} onChange={setMode} />
            {mode === 'replay' && <Seg label="Speed" value={speed} options={(Object.keys(SPEEDS) as Speed[]).map((s) => [s, s] as const)} onChange={setSpeed} />}
            <span className="small dim">{mode === 'live' ? 'A live model decides. The tools use sample data.' : `Scripted choices, real tool calls on sample data.${live ? '' : ' Live needs your own key on your own computer.'}`}</span>
          </div>
          {running ? <button className="btn" onClick={stop}>Stop</button> : <button className="btn go" onClick={run}>{events.length ? 'Run again' : 'Run the agents'}</button>}
        </div>
      </section>

      {error && <div className="callout bad" style={{ marginBottom: 18 }}><h3>The run stopped</h3><p>{error}</p></div>}
      {outcome && (
        <section className="callout us" style={{ marginBottom: 18 }}>
          <h3>{outcome.headline}</h3>
          <p>{Object.keys(status).length} agents from {new Set(Object.keys(status).map((id) => AGENTS[id].org)).size} companies made {toolCalls} tool calls and saved {artifacts.length} documents. {outcome.tiles.map((t) => `${t.label}: ${t.value}`).slice(2).join('. ')}.</p>
          <a className="btn go mt" href={`#/room/${missionId}`}>Negotiate the exact terms</a>
        </section>
      )}

      <div className="agent-grid">
        <section className="panel">
          <div className="bar"><h2>Our team</h2></div>
          <ul className="roster">{OUR_IDS.map(agentRow)}</ul>
          <div className="bar" style={{ borderTop: '1px solid var(--line)' }}><div><h2>Partner agents</h2><p className="dim small">Each reads only its own company's records</p></div></div>
          <ul className="roster">{(engagedPartners.length ? engagedPartners : partnerIds.slice(0, 3)).map(agentRow)}</ul>
        </section>
        <div className="stack">
          <section className="panel">
            <div className="bar"><h2>What happened</h2><span className="dim small">{running ? 'Running' : events.length ? `${events.length} events` : ''}</span></div>
            <div className="trace" tabIndex={0} aria-label="Agent activity">
              {events.length === 0 && <p className="dim">Run the agents to see each step as it happens.</p>}
              {events.map((e) => <Event key={e.seq} e={e} />)}
              <div ref={traceEnd} />
            </div>
          </section>
          {artifacts.length > 0 && (
            <section className="panel">
              <div className="bar">
                <h2>What they wrote</h2>
                <Seg label="Document" value={String(Math.min(tab, artifacts.length - 1))} options={artifacts.map((a, i) => [String(i), a.title.split(':')[0].replace('Co-sell plan', 'Deal plan')] as const)} onChange={(v) => setTab(+v)} />
              </div>
              <div className="pad"><Markdown text={artifacts[Math.min(tab, artifacts.length - 1)].body} /></div>
            </section>
          )}
        </div>
      </div>

      <section className="panel" style={{ marginTop: 18 }}>
        <div className="bar"><div><h2>What each agent can reach</h2><p className="dim small">An agent has only the tools listed. Our agents cannot open a partner's records, and theirs cannot open ours.</p></div></div>
        <div className="scroll"><table>
          <thead><tr><th>Agent</th><th>Skill it reads first</th><th>Tools it may use</th></tr></thead>
          <tbody>{[...OUR_IDS, partnerIds[0]].map((id) => (
            <tr key={id}>
              <td><strong>{ours(id) ? AGENTS[id].name : 'Every partner agent'}</strong></td>
              <td>{AGENTS[id].skills.map((s) => <details key={s}><summary>{words(s)}</summary><div className="mt"><Markdown text={SKILLS[s].body} /></div></details>)}</td>
              <td>{AGENTS[id].tools.map(words).join(', ')}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </section>
    </>
  );
}
