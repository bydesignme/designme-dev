'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useCallback, useRef } from 'react';
import { useStory, useWait } from './useScript';
import { FactCheck, type FactCheckResult } from '../components/fact-check/FactCheck';

/* ---------- Fact check: two sentences about heat pumps with six claims; the agent finds one not supported and one partly
   supported, and the story reviews both and accepts the suggestions. The sources are made up for the demo ---------- */
const TEXT = 'Heat pumps cut a home’s heating emissions by about 70% compared with a gas boiler, and they now outsell gas boilers in the US.\n\n'
  + 'Running costs are lower in every climate, and most models stop working below −10°C. Grants of up to $8,000 cover part of the install, which typically takes two to three days.';
const CLAIMS = [
  'Heat pumps cut a home’s heating emissions by about 70% compared with a gas boiler',
  'they now outsell gas boilers in the US',
  'Running costs are lower in every climate',
  'most models stop working below −10°C',
  'Grants of up to $8,000 cover part of the install',
  'which typically takes two to three days'
];
const FOUND: FactCheckResult[] = [
  { status: 'supported', source: { name: 'Northfield Energy Lab', mark: 'N', color: 'var(--dm-av-b)', title: 'Home heating field trial, 2025', quote: <>Across 212 homes, switching from a gas boiler to a heat pump <mark>cut heating emissions by 68 to 74%</mark> over two winters.</> } },
  { status: 'supported', source: { name: 'Harborline Market Report', mark: 'H', color: 'var(--dm-av-t)', title: 'Heating equipment sales, 2026', quote: <>For the third year running, <mark>heat pumps outsold gas boilers and furnaces</mark> across the US.</> } },
  { status: 'partly', suggestion: 'Running costs are lower in most climates', source: { name: 'Northfield Energy Lab', mark: 'N', color: 'var(--dm-av-b)', title: 'Running costs by climate zone', quote: <>Heat pumps cost less to run than gas <mark>in five of the seven climate zones</mark> studied; in the two coldest, costs were about even.</> } },
  { status: 'unsupported', suggestion: 'cold-climate models keep heating down to −25°C', source: { name: 'Coldline field study', mark: 'C', color: 'var(--dm-av-p)', title: 'Cold-climate heat pump tests', quote: <>All 14 cold-climate models tested <mark>kept the homes warm at −25°C</mark>, at a lower efficiency.</> } },
  { status: 'supported', source: { name: 'Brightfield Housing Trust', mark: 'B', color: 'var(--dm-av-l)', title: 'Home heating grants', quote: <>Homeowners can get <mark>a grant of up to $8,000</mark> toward the cost of a heat pump and its install.</> } },
  { status: 'supported', source: { name: 'Meridian installer survey', mark: 'M', color: 'var(--dm-av-r)', title: 'Install times, 2026', quote: <>Most installs <mark>took two to three days</mark>, including the electrical work.</> } }
];

export default function FactCheckDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const wait = useWait();

  // the demo's agent: it answers each claim as the sweep reaches the end of its words
  const check = useCallback(async (_claim: string, i: number) => { await wait(300); return FOUND[i]; }, [wait]);

  // the preview's story: once the check is in, Review, and Accept both suggestions
  useStory(ref, async ({ wait, press }) => {
    const until = async (sel: string) => { while (!ref.current?.querySelector(sel)) await wait(100); };
    await until('.dm-fck-ff:not(.dm-shut)'); await wait(1500);
    press('.dm-fck-go'); await wait(2000);
    press('.dm-fck-ok'); await wait(2500);
    press('.dm-fck-ok');
  });

  return (
    <div ref={ref} style={{ width: '100%', maxWidth: 440 }}>
      <FactCheck text={TEXT} claims={CLAIMS} check={check} />
    </div>
  );
}
