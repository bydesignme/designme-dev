# Plan review

> Check the agent's plan, edit steps, then let it run.

Agent components / Review and approve. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/plan-review

## Install

```sh
npx designme add plan-review          # HTML, CSS and JS, with the shared core
npx designme add plan-review --react  # React 19 component and its CSS
npx designme add plan-review --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/plan-review.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/plan-review.json  # Astro
```

## About

Plan review shows the plan an agent proposes before it starts work, as a numbered list a person can change. They can rewrite a step, skip one, add their own, and then approve so the agent runs through the steps in the same view.

### When to use it

- When a task is large enough that people should agree on the steps before the agent touches anything.
- When a person wants to drop a step or rewrite it in their own words without starting over.
- When you want the approved plan to double as a progress list while the agent runs.
- When the person needs a Stop button once the agent is under way.

### What it does

- Three phases: `review` lets people edit steps, `running` shows progress and a Stop button (the footer has no line of its own then), and `done` shows See changes. In Soft and Blueprint the footer sits under a hairline divider in every phase; in Studio it is the card's off-white foot strip.
- In review, clicking a step makes its text editable. Enter saves it, and the step is marked as edited only if the words really changed.
- Each step has a skip button. Skipped steps stay in the list, struck through, and lose their number until they are included again. While the plan runs, a step the agent hasn't reached can still be skipped or put back; once the agent reaches it, its button goes (its space stays), and once the run is over every skip button goes together.
- Add a step appends a new row and puts the cursor in it with the text selected.
- Steps can show `state: 'run'` while the agent works on them, with a spinner and a highlight sweeping across the text (and across its `detail`, like "Retrying"), `'retry'` in amber while it waits out a problem like a rate limit, and a check once `done`. The step's number, spinner, clock and tick crossfade into one another.
- Each step can report a `detail` line under it, like "6 frames and 42 tokens read". It opens under the step and crossfades when it changes.
- The status line defaults to about how many minutes the steps left in take (the list shows how many there are). `status` and `note` replace the defaults. `meta` adds quiet text at the end of the header, like an elapsed time while the agent works; the demo clears it once the run is over, as a finished plan shows no clock. While `phase` is `running` the status line has the same sweep.
- Pass `changes` (each with a `name` and the `step` that made it) and See changes opens them under the steps as a plain list, each row ending in "Step 3" and the like; the button turns into Hide changes, which shuts the list. With `changes` empty there is no See changes button. `onSeeChanges` is called with whether the list is now open (always `true` without `changes`). In the demo the status line counts the frames the steps that ran updated, so skipping step 3 or 4 changes the count, and says "No frames changed" when none did.

### Accessibility

- In review, each step's text has `role="textbox"` and an `aria-label` like "Step 2".
- The skip button's `aria-label` switches between "Skip step" and "Include step".
- See changes has `aria-expanded` when it opens the list, and the list is labelled "Changed frames".
- Pressing Enter in a step ends the edit instead of adding a new line.

## Usage in React

```tsx
import { PlanReview } from '@/components/designme/plan-review/PlanReview';
```

### Example

```tsx
'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useEffect, useRef, useState } from 'react';
import { PlanReview, type PlanChange, type PlanPhase, type PlanReviewStep } from './PlanReview';
import { useScript, useStory } from '../lib/useScript';

/* ---------- Plan review: rewrite a step, approve, and the agent works through a rate limit to the end ---------- */
const PLAN: [text: string, done: string][] = [
  ['Read the pricing frames and the brand tokens', '6 frames and 42 tokens read'],
  ['Compare against the three competitor pages', '3 pages compared'],
  ['Simplify the plan cards to one CTA each', 'Plan cards now have one CTA each'],
  ['Move the FAQ below the comparison table', 'FAQ now sits under the table'],
  ['Write a summary of every change', 'Summary added to Pricing v4']
];
const DONE = new Map(PLAN.map(([text, done], i) => ['s' + i, { text, done }]));
// the frames each step changes, for See changes: the plan cards (one frame per plan) and the FAQ
const FRAMES: Record<string, string[]> = { s2: ['Starter card', 'Pro card', 'Team card'], s3: ['FAQ'] };
const clock = (ms: number) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

export default function PlanReviewDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [steps, setSteps] = useState<PlanReviewStep[]>(() => PLAN.map(([text], i) => ({ id: 's' + i, text })));
  const [phase, setPhase] = useState<PlanPhase>('review');
  const [status, setStatus] = useState<string>();
  const [note, setNote] = useState<string>();
  const [ms, setMs] = useState<number>();
  const [changes, setChanges] = useState<PlanChange[]>([]);
  const live = useRef(steps);
  useEffect(() => { live.current = steps; });
  const stop = useRef(false);

  useScript(async ({ wait }) => {
    if (phase !== 'running') return;
    const t0 = performance.now(), tick = setInterval(() => setMs(performance.now() - t0), 250); setMs(0);
    // a step that hasn't started can still be skipped while the plan runs, so the list is read again before each step
    // (a step the agent has passed stays as it is: the agent never goes back)
    let at = -1;
    const next = () => { const i = live.current.findIndex((s, k) => k > at && !s.skipped && !s.state); if (i < 0) return undefined; at = i; return live.current[i]; };
    const ran: PlanChange[] = [];
    const mark = (id: string, change: Partial<PlanReviewStep>) => setSteps(ss => ss.map(s => s.id === id ? { ...s, ...change } : s));
    try {
      for (let s = next(); s && !stop.current; s = next()) {
        // (a step is named by its row in the list, which a finished plan shows as ticks, skipped rows included)
        const plan = DONE.get(s.id), no = at + 1, left = live.current.filter(x => !x.skipped && x.state !== 'done').length;
        let done = !plan ? 'Done' : s.edited ? 'Done as you wrote it' : plan.done;
        live.current = live.current.map(x => x.id === s!.id ? { ...x, state: 'run' } : x);
        mark(s.id, { state: 'run' }); setStatus(`About ${Math.max(1, Math.round(left * .8))} min left`); await wait(900);
        // the second step hits a rate limit: the agent waits it out, counting down, and tries again
        if (s.id === 's1') {
          for (let k = 3; k > 0 && !stop.current; k--) { mark(s.id, { state: 'retry', detail: `Rate limited by the browser tool. Retrying in ${k}s` }); await wait(1000); }
          if (stop.current) { mark(s.id, { state: undefined, detail: 'Not started' }); break; }
          mark(s.id, { state: 'run', detail: 'Retrying' }); await wait(700);
          done += ', after 1 retry';
        }
        mark(s.id, { state: 'done', detail: done });
        (FRAMES[s.id] ?? []).forEach(name => ran.push({ name, step: no }));
      }
    } finally { clearInterval(tick); }
    setMs(performance.now() - t0);
    const frames = ran.length ? `${ran.length} ${ran.length === 1 ? 'frame' : 'frames'} updated` : 'No frames changed';
    setChanges(ran);
    setStatus(stop.current ? `Stopped, progress kept${ran.length ? '. ' + frames : ''}` : `Done in ${clock(performance.now() - t0)}. ${frames}`); setPhase('done');
  }, [phase === 'running']);

  // the preview's story: the person rewrites the third step, then approves
  useStory(ref, async ({ wait }) => {
    await wait(2000);
    const was = PLAN[2][0], now = 'Simplify the plan cards to one CTA, annual price first';
    for (let n = was.length; n >= was.length - 5; n--) { setSteps(ss => ss.map(s => s.id === 's2' ? { ...s, text: was.slice(0, n) } : s)); await wait(60); }
    for (let n = was.length - 5; n <= now.length; n++) { setSteps(ss => ss.map(s => s.id === 's2' ? { ...s, text: now.slice(0, n), edited: true } : s)); await wait(45); }
    await wait(1500);
    stop.current = false; setNote(undefined); setPhase('running');
  });

  // the header's clock runs while the agent works; a finished plan has none (owner, 18 Nov), its status line says how long it took
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <PlanReview title="Plan: redesign the pricing page" steps={steps} onStepsChange={setSteps} phase={phase} status={status} note={note}
        meta={ms === undefined || phase === 'done' ? undefined : clock(ms)}
        onRequestChanges={() => setNote('Tell the agent what to change in chat')}
        onApprove={() => { stop.current = false; setNote(undefined); setPhase('running'); }}
        onStop={() => { stop.current = true; }} changes={changes} />
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | Like "Plan: redesign the pricing page" |
| `steps` (optional) | `PlanReviewStep[]` | The steps. Leave `steps` out to let the person edit, skip and add steps on their own |
| `defaultSteps` (optional) | `PlanReviewStep[]` |  |
| `onStepsChange` (optional) | `(steps: PlanReviewStep[]) => void` |  |
| `phase` (optional) | `PlanPhase` | review (steps can be edited), running (the agent works through them) or done |
| `status` (optional) | `string` | The line under the title. Defaults to roughly how long the steps left in take (the list shows how many there are) |
| `note` (optional) | `string` | The quiet line in the footer. Defaults to a hint for each phase |
| `meta` (optional) | `ReactNode` | Quiet text at the end of the header, like an elapsed time "0:04" |
| `onApprove` (optional) | `() => void` |  |
| `onRequestChanges` (optional) | `() => void` |  |
| `onStop` (optional) | `() => void` |  |
| `onSeeChanges` (optional) | `(open: boolean) => void` | Called when See changes is pressed (and when Hide changes is, with false) |
| `changes` (optional) | `PlanChange[]` | What the run changed. Pass it and See changes opens them under the steps, as a plain list, and Hide changes shuts them |
| `bare` (optional) | `boolean` | Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread |
| `className` (optional) | `string` |  |

## Usage in Astro

```astro
---
import PlanReview from '../components/designme/plan-review/PlanReview.astro';
---
<PlanReview />
<PlanReview data-style="soft" class="my-class" />
```
It plays its demo; change `plan-review.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**How do I start the agent once the plan is approved?**

Handle `onApprove`, set `phase` to `running`, and mark steps with `state: 'run'` and `'done'` as your agent works. Set `phase` to `done` at the end.

**How do I get the edited plan back?**

Pass `steps` and `onStepsChange` to control the list. Each step comes back with its new `text`, plus `edited` and `skipped` flags you can send to the agent.

**Can I stop the agent halfway?**

In the `running` phase the footer shows a Stop button that calls `onStop`. Stopping the agent and updating the phase is up to your code.

**Can it sit on its own instead of inside a chat?**

Yes. It draws its own container by default. Set `bare` to sit it flat in a chat thread.

## Source

`PlanReview.tsx`, as `npx designme add plan-review --react` installs it:

```tsx
'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { useControllable } from '../lib/hooks';
import { Icon } from '../lib/icons';
import { Fold, Spin, Swap, SwapIcon, Think, Tip, useGrow } from '../lib/motion';
import { useHoverGlide } from '../lib/glide';
import '../designme.css';
import './plan-review.css';

export interface PlanReviewStep {
  id: string;
  text: string;
  /** Left out of the plan; it stays in the list, struck through */
  skipped?: boolean;
  /** Marks a step the person rewrote */
  edited?: boolean;
  /** run while the agent works on it, retry while it waits out a problem (a rate limit, a timeout), done once it has */
  state?: 'run' | 'retry' | 'done';
  /** The line the step reports, under it: what it found, or what it waits on. Opens and crossfades when it changes */
  detail?: string;
}

export type PlanPhase = 'review' | 'running' | 'done';

/** A frame (or file) the run changed, listed under the steps by See changes */
export interface PlanChange {
  /** Like "Pro card" */
  name: string;
  /** The step that changed it, like 3 or "3": shown as "Step 3" at the row's end */
  step?: string | number;
}

export interface PlanReviewProps {
  /** Like "Plan: redesign the pricing page" */
  title: string;
  /** The steps. Leave `steps` out to let the person edit, skip and add steps on their own */
  steps?: PlanReviewStep[];
  defaultSteps?: PlanReviewStep[];
  onStepsChange?: (steps: PlanReviewStep[]) => void;
  /** review (steps can be edited), running (the agent works through them) or done */
  phase?: PlanPhase;
  /** The line under the title. Defaults to roughly how long the steps left in take (the list shows how many there are) */
  status?: string;
  /** The quiet line in the footer. Defaults to a hint for each phase */
  note?: string;
  /** Quiet text at the end of the header, like an elapsed time "0:04" */
  meta?: ReactNode;
  onApprove?: () => void;
  onRequestChanges?: () => void;
  onStop?: () => void;
  /** Called when See changes is pressed (and when Hide changes is, with false) */
  onSeeChanges?: (open: boolean) => void;
  /** What the run changed. Pass it and See changes opens them under the steps, as a plain list, and Hide changes shuts them */
  changes?: PlanChange[];
  /** Draws its own container (the default, as on designme.dev). Set true to sit it flat in a chat thread */
  bare?: boolean;
  className?: string;
}

// the foot never repeats the head: while the plan runs it has only Stop (owner, 18 Nov)
const NOTE: Record<PlanPhase, string> = { review: 'Click a step to edit it', running: '', done: '' };
let added = 0;

/** A plan the agent proposes before it starts: edit a step, skip it, add one, then approve. */
export function PlanReview({ title, steps, defaultSteps = [], onStepsChange, phase = 'review', status, note, meta, onApprove, onRequestChanges, onStop, onSeeChanges, changes, bare = false, className }: PlanReviewProps) {
  // See changes opens what the run changed under the steps; it starts shut each time the plan runs again
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (phase !== 'done') setSeen(false); }, [phase]);
  // Studio's one hover glides from step to step
  const listRef = useRef<HTMLOListElement>(null);
  useHoverGlide(listRef, '.dm-plx-s');
  const [list, setList] = useControllable(steps, defaultSteps, onStepsChange);
  const live = useRef(list);
  useEffect(() => { live.current = list; });
  // each step remembers the words it came with, so "edited" shows only when they really changed
  const original = useRef(new Map<string, string>());
  list.forEach(s => { if (!original.current.has(s.id)) original.current.set(s.id, s.text); });
  // the rows stagger in once; after that the entrance comes off so a skipped step can fade
  const [entered, setEntered] = useState<Set<string>>(() => new Set());
  const first = useRef(new Set(list.map(s => s.id)));
  const focusId = useRef<string | null>(null);
  const textRefs = useRef(new Map<string, HTMLSpanElement>());

  useEffect(() => {
    const id = focusId.current, el = id && textRefs.current.get(id); if (!el) return;
    focusId.current = null; el.focus(); getSelection()?.selectAllChildren(el);
  });

  const update = (id: string, change: Partial<PlanReviewStep>) => setList(live.current.map(s => s.id === id ? { ...s, ...change } : s));
  const included = list.filter(s => !s.skipped);
  const editable = phase === 'review';
  // the last step the agent has reached: the steps after it can still be skipped while the plan runs
  const reached = list.map(s => !!s.state).lastIndexOf(true);
  let n = 0;
  // the panel grows with the plan (owner, 17 Nov): its height eases to its content, nothing kept for the final state
  const [growRef, growIn] = useGrow();

  return (
    <div data-dm="" ref={growRef} className={cx('dm-plx', 'dm-growing dm-mx-grow', !bare && 'dm-panel', className)}>
      <div className="dm-grow" ref={growIn}>
      <div className="dm-plx-h">
        <Think on={phase === 'running'} className="dm-plx-mk" />
        <div className="dm-plx-ht"><b>{title}</b><Swap className={cx('dm-muted dm-plx-st', phase === 'running' && 'dm-shim')}>{status ?? `About ${Math.max(1, Math.round(included.length * .8))} min`}</Swap></div>
        {meta !== undefined && <span className="dm-plx-tm dm-num">{meta}</span>}
      </div>
      <ol ref={listRef} className="dm-plx-list dm-mx-glide dm-mx-ic">
        {list.map((s, i) => {
          const num = s.skipped ? '–' : String(++n);
          const entering = !entered.has(s.id);
          return (
            <li key={s.id} className={cx('dm-plx-s', entering && 'dm-enter', s.skipped && 'dm-off', s.state && 'dm-' + s.state, s.edited && 'dm-edited')}
              style={entering ? { animationDelay: (first.current.has(s.id) ? 100 + i * 60 : 0) + 'ms' } : undefined}
              onAnimationEnd={e => { if (e.target === e.currentTarget) setEntered(prev => new Set(prev).add(s.id)); }}>
              <span className="dm-n">{s.state ? <SwapIcon id={s.state}>{s.state === 'done' ? <Icon name="check" size="xs" /> : s.state === 'run' ? <Spin /> : s.state === 'retry' ? <Icon name="clock" size="xs" /> : num}</SwapIcon> : num}</span>
              <span className="dm-b">
              <span className={cx('dm-t', s.state === 'run' && 'dm-shim')} ref={el => { if (el) textRefs.current.set(s.id, el); else textRefs.current.delete(s.id); }}
                contentEditable={editable} suppressContentEditableWarning spellCheck={false} role={editable ? 'textbox' : undefined} aria-label={editable ? `Step ${num}` : undefined}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
                onBlur={e => { const text = e.currentTarget.textContent ?? ''; if (text !== s.text) update(s.id, { text, edited: text.trim() !== original.current.get(s.id) }); }}>
                {s.text}
              </span>
              <span className={cx('dm-d', s.detail && 'dm-on', s.state === 'retry' && 'dm-warn')}><Swap className={s.state === 'run' && s.detail ? 'dm-shim' : undefined}>{s.detail ?? ''}</Swap></span>
              </span>
              {/* while the plan runs, a step the agent hasn't reached can still be skipped or put back; once the agent reaches it,
                  and once the run is over, its button goes (keeping its space), all of them together */}
              {editable || (phase === 'running' && !s.state && i > reached) ? (
                <Tip label={s.skipped ? 'Include step' : 'Skip step'}>
                  <button type="button" className="dm-ib dm-plx-x dm-mx-press" aria-label={s.skipped ? 'Include step' : 'Skip step'} onClick={() => update(s.id, { skipped: !s.skipped })}>
                    <SwapIcon id={s.skipped ? 'undo' : 'x'}><Icon name={s.skipped ? 'undo' : 'x'} size="xs" /></SwapIcon>
                  </button>
                </Tip>
              ) : <button type="button" className="dm-ib dm-plx-x" aria-hidden="true" tabIndex={-1} disabled style={{ visibility: 'hidden' }}><Icon name="x" size="xs" /></button>}
            </li>
          );
        })}
      </ol>
      {editable && (
        <button type="button" className="dm-plx-add" onClick={() => { const id = `new-${++added}`; focusId.current = id; setList([...live.current, { id, text: 'New step' }]); }}>
          <Icon name="plus" size="xs" />Add a step
        </button>
      )}
      {phase === 'done' && changes && changes.length > 0 && (
        <Fold open={seen} className="dm-plx-cf">
          <div className="dm-plx-cw">
            <ul className={cx('dm-plx-cg dm-mx-rows', seen && 'dm-mx-play')} aria-label="Changed frames">
              {changes.map((c, i) => <li key={i}><span className="dm-n" aria-hidden="true"><Icon name="hash" size="xs" /></span><span className="dm-t">{c.name}</span>{c.step !== undefined && <span className="dm-s">Step {c.step}</span>}</li>)}
            </ul>
          </div>
        </Fold>
      )}
      <div className="dm-plx-f" key={phase}>
        <Swap className="dm-muted dm-plx-n">{note ?? NOTE[phase]}</Swap>
        {phase === 'review' && <>
          <button type="button" className="dm-pill dm-ghost dm-sm dm-plx-chg dm-mx-press" onClick={onRequestChanges}>Ask for changes</button>
          <button type="button" className="dm-pill dm-primary dm-sm dm-plx-go" onClick={onApprove}>Approve plan</button>
        </>}
        {phase === 'running' && <button type="button" className="dm-pill dm-ghost dm-sm dm-plx-stop dm-mx-press dm-enter" style={{ animationDelay: '50ms' }} onClick={onStop}><Icon name="stop" size="xs" />Stop</button>}
        {phase === 'done' && (!changes || changes.length > 0) && <button type="button" className="dm-pill dm-line dm-sm dm-mx-press dm-enter" aria-expanded={changes ? seen : undefined}
          onClick={() => { const open = !seen; if (changes) setSeen(open); onSeeChanges?.(changes ? open : true); }}><Icon name="eye" size="xs" /><Swap className="dm-mx-w">{changes && seen ? 'Hide changes' : 'See changes'}</Swap></button>}
      </div>
      </div>
    </div>
  );
}
```

## More in Review and approve

- [Permission gate](https://designme.dev/components/permission-gate.md): The agent asks before it touches something new.
- [Decision prompt](https://designme.dev/components/decision-prompt.md): The agent asks a few quick questions before it starts.
- [Action cards](https://designme.dev/components/action-cards.md): What is waiting on you, each card with its button and a small picture of what it opens.
- [Inline text diff](https://designme.dev/components/inline-text-diff.md): The agent's edits to a piece of copy, accepted or rejected one by one.

All components: https://designme.dev/llms.txt
