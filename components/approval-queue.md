# Approval queue

> Every run that needs you, is running or is done, in one list.

Agent components / Agent status. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/approval-queue

## Install

```sh
npx designme add approval-queue          # HTML, CSS and JS, with the shared core
npx designme add approval-queue --react  # React 19 component and its CSS
npx designme add approval-queue --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/approval-queue.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/approval-queue.json  # Astro
```

## About

Approval queue puts every agent run in one list, grouped by what it needs from you: Needs you, Running and Done. A run waiting for you has Approve, a failed one has Retry, and the running ones have live clocks. When a run changes group it glides to its new place, so you can follow it.

### When to use it

- When several agents run at once and people need one place to see which ones are waiting for them.
- When some runs need a person's approval before they go on, like publishing a page.
- When a run can fail for a reason that a retry fixes, like a rate limit, and people should retry it from the list.
- When people want to see what finished recently, and when.

### What it does

- `runs` is the list. Each run has a `title`, the `agent` running it, a `group` of `needs`, `running` or `done`, and a `detail` line, like "Waiting for your approval" or "Editing frame 3 of 6".
- Each group shows its count beside its name, and a group with nothing in it is hidden. The head has a neutral mark and the title, with no summary beside it: the counts are on the groups.
- `onApprove` adds a filled Approve button to the runs that need you. A run with `failed` has its detail line in red and gets a white Retry button instead, through `onRetry`; `why` adds a tooltip on its detail line.
- A running run spins and its clock counts on from its `seconds`. A finished one shows a green check, when it `ended`, and its agent.
- Each row starts with the agent's first letter on its `color`.
- A run with `more` opens with a click on its row: one more line shows under its words, like what approving does, why it failed or what it made, and the row keeps a quiet fill while it is open. Opening one closes the one that was open; `open`, `defaultOpen` and `onOpenChange` control it. Approve and Retry work without opening the run.
- When a run moves to another group, every row and group title glides to its new place and the moving row rides above the rest.

### Accessibility

- Each group is a labelled `section`, and its runs form a list.
- A run with `more` is opened from its title, a button with `aria-expanded` that Enter and Space open and close; a closed line is `inert` and hidden from screen readers.
- Approve and Retry are buttons named for their run, like "Approve Publish the pricing page".
- With reduced motion the rows move without gliding.

## Usage in React

```tsx
import { ApprovalQueue } from '@/components/designme/approval-queue/ApprovalQueue';
```

### Example

```tsx
'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useRef, useState } from 'react';
import { ApprovalQueue, type InboxRun } from './ApprovalQueue';
import { useScript, useStory, useWait } from '../lib/useScript';

/* ---------- Approval queue: approve the publish, retry the failed export, and watch both land in Done ---------- */
const COLOR: Record<string, string> = { 'Design agent': 'var(--dm-av-l)', 'Build agent': 'var(--dm-av-m)', 'Research agent': 'var(--dm-av-t)', 'Copy agent': 'var(--dm-av-p)', 'QA agent': 'var(--dm-av-b)' };
const START: InboxRun[] = [
  { id: 'pub', title: 'Publish the pricing page', agent: 'Design agent', group: 'needs', detail: 'Waiting for your approval', more: 'Publishes 6 frames to designme.studio/pricing' },
  { id: 'tok', title: 'Export tokens to CSS', agent: 'Build agent', group: 'needs', failed: true, detail: 'Failed: rate limited by Figma', why: 'Figma answered 429 at 10:42. Safe to retry', more: 'Figma answered 429 at 10:42. Safe to retry' },
  { id: 'cards', title: 'Rework the plan cards', agent: 'Design agent', group: 'running', detail: 'Editing frame 3 of 6', seconds: 102, more: 'Design agent · Pricing v5 in Figma' },
  { id: 'cmp', title: 'Compare 3 competitor pages', agent: 'Research agent', group: 'running', detail: 'Reading page 3 of 3', seconds: 38, more: 'Research agent · Stripe, Linear and Notion' },
  { id: 'copy', title: 'Rewrite plan descriptions', agent: 'Copy agent', group: 'done', ended: '12m ago', more: '3 descriptions rewritten in 2m 10s' },
  { id: 'aud', title: 'Audit pricing contrast', agent: 'QA agent', group: 'done', ended: '25m ago', more: 'All 14 colour pairs pass AA' }
].map(r => ({ ...r, color: COLOR[r.agent] }) as InboxRun);
// what a run's open line says once it has moved on
const DONE: Record<string, string> = { pub: '6 frames live on designme.studio/pricing', tok: '42 tokens written to tokens.css', cmp: 'Notes on 3 pages added to the brief' };

export default function ApprovalQueueDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const wait = useWait();
  const [runs, setRuns] = useState(START);
  // a run that moves goes to the top of its new group
  const move = (id: string, patch: Partial<InboxRun>) => setRuns(rs => { const r = { ...rs.find(x => x.id === id)!, ...patch }; return [r, ...rs.filter(x => x.id !== id)]; });

  // Approve starts the run and Retry tries a failed one again; either runs, then lands in Done
  const start = async (id: string, retry: boolean) => {
    move(id, { group: 'running', failed: false, seconds: 0, detail: retry ? 'Retrying the export' : 'Publishing to designme.studio/pricing', more: retry ? 'Retried by you · Build agent' : 'Approved by you · Design agent' });
    await wait(retry ? 5000 : 4000);
    move(id, { group: 'done', ended: 'Just now', more: DONE[id] });
  };

  // the research run finishes on its own while you look
  useScript(async ({ wait }) => { await wait(6000); move('cmp', { group: 'done', ended: 'Just now', more: DONE.cmp }); });

  // the preview's story: approve the publish, then retry the export
  useStory(ref, async ({ wait, press }) => {
    await wait(3000); press('[aria-label="Approve Publish the pricing page"]');
    await wait(2500); press('[aria-label="Retry Export tokens to CSS"]');
  });

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <ApprovalQueue runs={runs} onApprove={id => void start(id, false)} onRetry={id => void start(id, true)} />
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `runs` | `InboxRun[]` |  |
| `onApprove` (optional) | `(id: string) => void` | Adds Approve to the runs that need you and haven't failed |
| `onRetry` (optional) | `(id: string) => void` | Adds Retry to the runs that failed |
| `title` (optional) | `string` | Defaults to "Inbox". Each group shows its own count, so the head has only its mark and title |
| `open` (optional) | `string \| null` | The id of the open run, or null for none. Leave it out to let a click on a run open its `more` line and close the run that was open, so one run is open at a time |
| `defaultOpen` (optional) | `string \| null` |  |
| `onOpenChange` (optional) | `(id: string \| null) => void` |  |
| `className` (optional) | `string` |  |

## Usage in Astro

```astro
---
import ApprovalQueue from '../components/designme/approval-queue/ApprovalQueue.astro';
---
<ApprovalQueue />
<ApprovalQueue data-style="soft" class="my-class" />
```
It plays its demo; change `approval-queue.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**Does Approve start the run?**

No. It calls `onApprove` with the run's id. Start the run in your own code and move it to `running`, then to `done` when it ends.

**Where does a moved run go in its group?**

Wherever it sits in `runs`. The demo puts a moved run first, so the latest change is at the top.

**Do the clocks need updating every second?**

No. Pass the `seconds` a run has been going and its clock counts on by itself. Pass a new value and it counts on from that.

**Can I name the groups differently?**

Not yet. The groups are Needs you, Running and Done; `title` changes the header.

## Source

`ApprovalQueue.tsx`, as `npx designme add approval-queue --react` installs it:

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/cx';
import { useControllable, useIsoLayoutEffect, useReducedMotion, useSeconds } from '../lib/hooks';
import { Icon } from '../lib/icons';
import { avatarInk, enter, Fold, Spin, Swap, Tip, useGrow } from '../lib/motion';
import { useHoverGlide } from '../lib/glide';
import '../designme.css';
import './approval-queue.css';

export type InboxGroup = 'needs' | 'running' | 'done';

export interface InboxRun {
  id: string;
  /** What the run is for, like "Publish the pricing page" */
  title: string;
  /** Which agent runs it. Its first letter marks the row, and a finished run shows it under the title */
  agent: string;
  /** The mark's fill, like 'var(--dm-av-l)'. An avatar colour brings its own ink, any other colour takes white initials. Defaults to the accent */
  color?: string;
  group: InboxGroup;
  /** The line under the title: why it needs you, or what it is doing now. A finished run shows its agent instead */
  detail?: string;
  /** Marks a run that needs you because it failed: its detail turns red and it offers Retry instead of Approve */
  failed?: boolean;
  /** More on the failure, in a tooltip on its detail line */
  why?: string;
  /** How long a running run has been going, in seconds. Its clock counts on from here */
  seconds?: number;
  /** When a finished run ended, like "12m ago" */
  ended?: string;
  /** One more line, shown under the run's words when it is opened: what approving does, why it failed, where it is working
   *  or what it made. A run without it doesn't open */
  more?: string;
}

export interface ApprovalQueueProps {
  runs: InboxRun[];
  /** Adds Approve to the runs that need you and haven't failed */
  onApprove?: (id: string) => void;
  /** Adds Retry to the runs that failed */
  onRetry?: (id: string) => void;
  /** Defaults to "Inbox". Each group shows its own count, so the head has only its mark and title */
  title?: string;
  /** The id of the open run, or null for none. Leave it out to let a click on a run open its `more` line and close the run
   *  that was open, so one run is open at a time */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  className?: string;
}

const GROUPS: [InboxGroup, string][] = [['needs', 'Needs you'], ['running', 'Running'], ['done', 'Done']];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Every agent run in one list, grouped as Needs you, Running and Done, with live clocks on the running ones. Approve
    starts a run that waits for you and Retry tries a failed one again; a run that changes group glides to its place. A click
    on a run opens one more line under it. */
export function ApprovalQueue({ runs, onApprove, onRetry, title = 'Inbox', open, defaultOpen = null, onOpenChange, className }: ApprovalQueueProps) {
  const reduce = useReducedMotion();
  const [opened, setOpened] = useControllable<string | null>(open, defaultOpen, onOpenChange);
  const list = useRef<HTMLDivElement>(null);
  // the inbox grows and shrinks with its rows, eased (as grow() on the site)
  const [root, inner] = useGrow();
  // the one hover: a highlight that glides from run to run; a run on its way to another group, and the open run, keep their own fill
  useHoverGlide(root, '.dm-aib-i', { keep: '.dm-mv,.dm-open' });
  // what changes after the first render plays its entrance; what is there from the start just appears
  const ready = useRef(false);
  useEffect(() => { ready.current = true; }, []);
  // one tick a second drives every running clock: each counts on from the seconds it had when it was last given
  const tick = useSeconds(runs.some(r => r.group === 'running'));
  const base = useRef(new Map<string, { s: number; at: number }>());
  const secs = (r: InboxRun) => {
    const b = base.current.get(r.id), s = r.seconds ?? 0;
    if (!b || b.s !== s) { base.current.set(r.id, { s, at: tick }); return s; }
    return b.s + tick - b.at;
  };
  for (const id of [...base.current.keys()]) if (!runs.some(r => r.id === id && r.group === 'running')) base.current.delete(id);

  // a run that changes group glides there: rows and group titles are measured after each move and eased from where
  // they were, the moving row rides above the rest, and a group that comes back fades in
  const where = useRef(new Map<string, number>());
  const groupOf = useRef(new Map<string, InboxGroup>());
  const sig = runs.map(r => r.id + ':' + r.group).join();
  useIsoLayoutEffect(() => {
    const box = list.current; if (!box) return;
    const top = box.getBoundingClientRect().top, next = new Map<string, number>();
    box.querySelectorAll<HTMLElement>('[data-k]').forEach(el => {
      const k = el.dataset.k!, y = el.getBoundingClientRect().top - top, was = where.current.get(k);
      next.set(k, y);
      if (reduce || !where.current.size) return;
      if (was === undefined) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); return; }
      if (Math.abs(was - y) > 1) el.animate([{ transform: `translateY(${was - y}px)` }, { transform: 'none' }], { duration: 420, easing: getComputedStyle(box).getPropertyValue('--dm-ease').trim() || 'ease' });
      const moved = groupOf.current.get(k), now = runs.find(r => r.id === k)?.group;
      if (moved && now && moved !== now) { el.classList.add('dm-mv'); setTimeout(() => el.classList.remove('dm-mv'), 440); }
    });
    where.current = next;
    groupOf.current = new Map(runs.map(r => [r.id, r.group]));
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div data-dm="" ref={root} className={cx('dm-aib dm-panel dm-growing dm-mx-grow dm-mx-glide', className)}>
      <div ref={inner} className="dm-grow">
      <div className="dm-aib-h">
        {/* the head has a neutral mark in a tile, the column the agents' marks sit in; each group carries its own count */}
        <span className="dm-aib-hi" aria-hidden="true"><Icon name="mail" /></span>
        <b>{title}</b>
      </div>
      <div ref={list}>
        {GROUPS.map(([g, name]) => {
          const rows = runs.filter(r => r.group === g);
          // a group with nothing in it goes away
          if (!rows.length) return null;
          return (
            <section key={g} className="dm-aib-g" aria-label={name}>
              <div className="dm-aib-gh" data-k={'h:' + g}><span>{name}</span><span className="dm-n">{rows.length}</span></div>
              <div className="dm-aib-gl" role="list">
                {rows.map(r => {
                  const col = r.color ?? 'var(--dm-accent)', fail = g === 'needs' && !!r.failed;
                  const detail = g === 'done' ? r.agent : r.detail ?? '';
                  const isOpen = opened === r.id && !!r.more, toggle = () => { if (r.more) setOpened(isOpen ? null : r.id); };
                  return (
                    <div key={r.id} data-k={r.id} className={cx('dm-aib-i', fail && 'dm-fail', isOpen && 'dm-open')} role="listitem"
                      onClick={e => { if (!(e.target as HTMLElement).closest('button')) toggle(); }}>
                      <span className="dm-aib-av" style={{ background: col, color: avatarInk(col) ?? (r.color ? '#fff' : 'var(--dm-on-accent)') }} aria-hidden="true">{r.agent.charAt(0)}</span>
                      <span className="dm-aib-t" role={r.more ? 'button' : undefined} tabIndex={r.more ? 0 : undefined} aria-expanded={r.more ? isOpen : undefined} aria-controls={r.more ? `dm-aib-d-${r.id}` : undefined}
                        onKeyDown={e => { if (r.more && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } }}>
                        <b>{r.title}</b>
                        {/* (the open run says in its line what the tooltip says, so the tooltip rests while it is open) */}
                        {fail && r.why && !isOpen ? <Tip label={r.why}><span><Swap>{detail}</Swap></span></Tip> : <Swap>{detail}</Swap>}
                      </span>
                      <Right key={g + (fail ? '!' : '')} run={r} group={g} fail={fail} secs={g === 'running' ? secs(r) : 0} fresh={ready.current} onApprove={onApprove} onRetry={onRetry} />
                      {r.more && <Fold open={isOpen} className="dm-aib-d"><p id={`dm-aib-d-${r.id}`}><Swap>{r.more}</Swap></p></Fold>}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      </div>
    </div>
  );
}

function Right({ run, group, fail, secs, fresh, onApprove, onRetry }: { run: InboxRun; group: InboxGroup; fail: boolean; secs: number; fresh: boolean; onApprove?: (id: string) => void; onRetry?: (id: string) => void }) {
  // it plays its entrance when it mounts after the first render, as a run changes group, and not again on each clock tick
  const [e] = useState(() => fresh ? enter() : undefined);
  let body = null;
  if (group === 'needs') {
    if (fail && onRetry) body = <button type="button" className="dm-pill dm-sm dm-aib-go" aria-label={`Retry ${run.title}`} onClick={() => onRetry(run.id)}><Icon name="refresh" size="xs" />Retry</button>;
    else if (!fail && onApprove) body = <button type="button" className="dm-pill dm-primary dm-sm dm-aib-go" aria-label={`Approve ${run.title}`} onClick={() => onApprove(run.id)}>Approve</button>;
  } else if (group === 'running') body = <><Spin /><span className="dm-num">{clock(secs)}</span></>;
  else body = <><span className="dm-ok"><Icon name="ok" size="xs" /></span><span>{run.ended}</span></>;
  return <span className={cx('dm-aib-r', e?.className)} style={e?.style}>{body}</span>;
}
```

## More in Agent status

- [Thinking](https://designme.dev/components/thinking.md): The live trace, written as the agent works, then folded away.
- [Reasoning trail](https://designme.dev/components/reasoning-trail.md): The agent's plan, notes, sources and edits, after it thinks.
- [Parallel agents](https://designme.dev/components/parallel-agents.md): Several agents working in parallel, each with its own lane and hand-offs.
- [Delegation tree](https://designme.dev/components/delegation-tree.md): An orchestrator and its sub-agents, with cost rolled up per branch.
- [Trace view](https://designme.dev/components/trace-view.md): One agent run as a waterfall of spans, with latency and tokens.
- [Web search](https://designme.dev/components/web-search.md): The agent's searches as a trail: what it asked, what came back, what it read or skipped, and the answer with its sources.
- [Agent run timeline](https://designme.dev/components/agent-run-timeline.md): Every model and tool step of a run on one time axis.
- [Context meter](https://designme.dev/components/context-meter.md): How full the context is and what fills it, with Compact to free room.
- [Run cost](https://designme.dev/components/run-cost.md): Live credit and token spend, with a cap that pauses the run.
- [Toast stack](https://designme.dev/components/toast-stack.md): Agent notifications that stack and fan out on hover.
- [Toast](https://designme.dev/components/toast.md): A background job in one toast, from start to finish.
- [Status pill](https://designme.dev/components/status-pill.md): One live line for what the agent is doing right now.
- [Step loader](https://designme.dev/components/step-loader.md): Named steps with a progress track and four loaders.
- [Thinking states](https://designme.dev/components/thinking-states.md): Six thinking indicators to pick from, each with a status line.

All components: https://designme.dev/llms.txt
