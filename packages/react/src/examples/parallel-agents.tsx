'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useEffect, useRef, useState } from 'react';
import { ParallelAgents, type AgentHandoff, type AgentLane, type LaneTone } from '../components/parallel-agents/ParallelAgents';
import type { IconName } from '../lib/icons';
import { useScript } from './useScript';

/* ---------- Parallel agents: three agents work in turn, each step filling as it goes, and hand the work along; Pause all holds them ---------- */
const PLAN: { key: string; name: string; icon: IconName; tone: LaneTone; wait?: string; acts: string[]; log: string[] }[] = [
  { key: 'researcher', name: 'Researcher', icon: 'search', tone: 'blue', acts: ['Reading competitor sites', 'Comparing 5 pricing pages', 'Writing the brief'], log: ['Read stripe.com/pricing', 'Read linear.app/pricing', 'Noted 3 patterns'] },
  { key: 'designer', name: 'Designer', icon: 'palette', tone: 'purple', wait: 'Waiting for the brief', acts: ['Laying out pricing cards', 'Setting type and spacing', 'Exporting frames'], log: ['Made 3 card variants', 'Applied spacing tokens', 'Exported 4 frames'] },
  { key: 'reviewer', name: 'Reviewer', icon: 'eye', tone: 'green', wait: 'Waiting for the designer', acts: ['Checking contrast', 'Checking copy', 'Signing off'], log: ['Contrast passes AA', 'Fixed 2 lines of copy', 'Approved'] }
];

export default function ParallelAgentsDemo() {
  const [lanes, setLanes] = useState<AgentLane[]>(() => PLAN.map(p => ({ key: p.key, name: p.name, icon: p.icon, tone: p.tone, status: 'queued', activity: p.wait ?? 'Queued', done: 0, log: [] })));
  const [handoff, setHandoff] = useState<AgentHandoff>();
  const [paused, setPaused] = useState(false);
  const [secs, setSecs] = useState(0);
  const [finished, setFinished] = useState(false);
  // the script reads these while it runs
  const live = useRef({ paused, secs });
  useEffect(() => { live.current = { paused, secs }; });
  // the clock ticks on a steady beat and skips the beats that fall in a pause
  useEffect(() => {
    if (finished) return;
    const id = setInterval(() => { if (!live.current.paused) setSecs(s => s + 1); }, 1000);
    return () => clearInterval(id);
  }, [finished]);

  useScript(async ({ wait }) => {
    const set = (key: string, patch: Partial<AgentLane> | ((l: AgentLane) => Partial<AgentLane>)) =>
      setLanes(ls => ls.map(l => l.key === key ? { ...l, ...(typeof patch === 'function' ? patch(l) : patch) } : l));
    // work only moves on while the agents are not paused
    const hold = async (ms: number, each?: (p: number) => void) => { for (let t = 0; t < ms;) { await wait(100); if (!live.current.paused) { t += 100; each?.(t / ms); } } };
    const work = async (p: (typeof PLAN)[number]) => {
      for (let i = 0; i < 3; i++) {
        set(p.key, { status: 'working', activity: p.acts[i], done: i, progress: 0 });
        await hold(1500, f => set(p.key, { progress: f }));
        const time = live.current.secs + 's';
        set(p.key, l => ({ done: i + 1, log: [...(l.log ?? []), { text: p.log[i], time }] }));
      }
      set(p.key, { status: 'done', activity: p.log[2] });
    };
    // the line opens and the light runs down to the next badge (1.3s, held by Pause all as the agents are); the taker starts
    // the moment it arrives, and the line closes behind it while it works
    const hand = async (from: string, to: string, what: string) => {
      setHandoff({ from, to, what }); await hold(1300);
      void hold(1300).then(() => setHandoff(h => h && h.from === from && h.to === to ? undefined : h));
    };

    // the two agents further down wait from the start, each for the one before it
    set('designer', { status: 'waiting' }); set('reviewer', { status: 'waiting' });
    await wait(600);
    await work(PLAN[0]); await hand('researcher', 'designer', 'the brief');
    await work(PLAN[1]); await hand('designer', 'reviewer', '4 frames');
    await work(PLAN[2]);
    setFinished(true);
  });

  return (
    <div style={{ width: '100%' }}>
      <ParallelAgents lanes={lanes} handoff={handoff} seconds={secs} paused={paused} onPausedChange={setPaused} />
    </div>
  );
}
