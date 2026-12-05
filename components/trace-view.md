# Trace view

> One agent run as a waterfall of spans, with latency and tokens.

Agent components / Agent status. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/trace-view

## Install

```sh
npx designme add trace-view          # HTML, CSS and JS, with the shared core
npx designme add trace-view --react  # React 19 component and its CSS
npx designme add trace-view --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/trace-view.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/trace-view.json  # Astro
```

## About

Trace view lays one agent run out as an observability waterfall: every span, whether an LLM call, a tool call, a retrieval or a sub-agent, sits on a shared time axis, nested under the span that started it with a tree's guides, with its tokens and latency. Each kind has its own colour and a count in the key, and while the run streams a playhead marks where it is. A tool call that runs over its time budget turns amber and is tagged slow, and any span opens to show where it sat in the run, its input, output, latency and tokens.

### When to use it

- When people debug or review what an agent did in one run, and where the time and tokens went.
- When a run streams in live and people want to watch each step start and finish.
- When a slow or costly step should stand out without reading every number.
- When people need the exact input and output of one step, like the request a tool made and what came back.

### What it does

- `spans` is the run as a tree. The run itself is the head, named by `title`, so its steps are the top-level spans: each span has a `name`, a `kind` of `agent`, `llm`, `tool` or `retrieval`, a `start` and a `duration` in seconds, its `tokens`, and `children`. An agent span without its own `tokens` adds up every span under it.
- Each kind has its own mark and colour, and its name in a tooltip on the mark. In Studio the marks are one neutral grey, and the colour stays on the bars and the key. The head has the run's own mark in a tile, the column every span's mark is centred in. A key under the title counts the LLM calls, tool calls and retrievals that have started. Guides join each span to the one that started it.
- Each row shows its bar on the time axis, its tokens and its latency; the header shows the run's total tokens and its total time. An agent span is drawn as a bracket over the time its spans take.
- `time` streams a run in: spans that start later stay hidden, a span without a `duration` grows up to it with a bright leading edge (in Studio, a flat bar), and a playhead marks `time` down every track. Leave it out once the run is over and the playhead fades.
- A tool call that takes longer than `slowAfter` seconds (2 by default) turns amber and hatched and gets a slow tag, with the budget in its tooltip.
- Pressing a span opens its details at the card's foot, under the waterfall: a bar showing where it sat in the run, its kind, start, latency, tokens, input and output. The open span's row takes a grey fill and the other bars stay as they are (in Studio the details are an off-white strip). Pressing another span while they are open changes them in place: the mark and the words crossfade and the bar glides to the new span's place. Pressing the open span again, the close button or Escape shuts them.
- On a narrow card the names keep their room: the tokens column, the slow tag and the guides give way, the amber bar and time still mark a slow span, and every span's tokens stay in its details.

### Accessibility

- Each span is a button in a labelled group, named with its name, kind, latency and tokens, and whether it is still running or slow.
- Each span says whether its details are open, and the details are a labelled region.
- The key is a labelled list, so the counts by kind are read out too. The guides, the playhead, the bar in the details and the head's mark are decoration and hidden from screen readers.
- The arrow keys, Home and End move between spans, and Escape closes the details and puts focus back on the span.
- The line under the title is announced politely when it changes.
- With reduced motion nothing slides, fades or shimmers; the bars, the playhead and the numbers still update.

## Usage in React

```tsx
import { TraceView } from '@/components/designme/trace-view/TraceView';
```

### Example

```tsx
'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useEffect, useRef, useState } from 'react';
import { TraceView, type TraceSpan } from './TraceView';
import { useStory } from '../lib/useScript';

/* ---------- Trace view: the run streams in, the page fetch runs long and turns amber, and the person opens it ---------- */
// the run itself is the head (its name, total tokens and time), so its steps are the top-level spans
type Flat = Omit<TraceSpan, 'children'> & { duration: number; parent?: string };
const RUN: Flat[] = [
  { id: 'plan', kind: 'llm', name: 'Plan the steps', start: .04, duration: .62, tokens: 1240, input: 'The task and 2 earlier messages', output: 'Search notes, fetch the page, summarise' },
  { id: 'notes', kind: 'retrieval', name: 'Search saved notes', start: .7, duration: .38, tokens: 910, input: '"northwind pricing", top 4', output: '4 notes, best match 0.82' },
  { id: 'fetch', kind: 'tool', name: 'fetch_page', start: 1.12, duration: 2.46, tokens: 3120, input: 'GET northwind.app/pricing', output: '200 OK, 48 KB, 3 plans' },
  { id: 'sum', kind: 'agent', name: 'Summariser', start: 3.62, duration: 1.02, input: 'The page and 4 notes', output: 'A 120-word summary' },
  { id: 'write', parent: 'sum', kind: 'llm', name: 'Write the summary', start: 3.66, duration: .94, tokens: 2380, input: 'Page text and notes, 2,050 tokens', output: '120 words, 3 prices' },
  { id: 'ans', kind: 'llm', name: 'Final answer', start: 4.66, duration: .16, tokens: 560, input: 'The summary', output: '3 prices saved to Pricing research' }
];
const END = 4.82, PACE = 1.5;

// the spans as they stand `t` seconds into the run: a running one has no duration yet, and its tokens count up
function at(t: number, parent?: string): TraceSpan[] {
  return RUN.filter(x => x.parent === parent && x.start <= t).map(({ parent: _, duration, tokens, ...x }) => {
    const done = t >= x.start + duration, kids = at(t, x.id);
    return { ...x, duration: done ? duration : undefined, tokens: tokens === undefined ? undefined : Math.round(tokens * Math.min(1, (t - x.start) / duration)), children: kids.length ? kids : undefined };
  });
}

export default function TraceViewDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  // the run streams in at a pace a person can follow: one second of the run every 1.5 seconds
  useEffect(() => {
    let raf = 0, t0 = 0;
    const go = (now: number) => { t0 ||= now; const v = Math.min(END, (now - t0) / 1000 / PACE); setT(v); if (v < END) raf = requestAnimationFrame(go); };
    const start = setTimeout(() => { raf = requestAnimationFrame(go); }, 600);
    return () => { clearTimeout(start); cancelAnimationFrame(raf); };
  }, []);

  // the preview's story: open the slow fetch once the run is done, read it, then close it
  useStory(ref, async ({ wait, press }) => {
    await wait(9000); press('[data-id="fetch"]');
    await wait(4500); press('.dm-trv-x');
  }, { hold: false });

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <TraceView title="Pricing research" spans={at(t)} time={t < END ? t : undefined} axis={5} selected={open} onSelectedChange={setOpen} />
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | The run's name, like "Pricing research". The run itself is the head, with its total tokens and time, so its spans start at the top level |
| `spans` | `TraceSpan[]` | The run's spans: its steps at the top level, and the spans a sub-agent starts nested under it |
| `time` (optional) | `number` | Seconds into the run while it streams in: spans that start later stay hidden, and running ones reach this far. Leave it out once the run is over |
| `axis` (optional) | `number` | Seconds the time axis covers. Defaults to the run's length, rounded up to a whole second |
| `slowAfter` (optional) | `number` | A tool call that takes longer than this many seconds turns amber and is tagged slow. Defaults to 2 |
| `status` (optional) | `string` | The line under the title. Defaults to "Running · 4 spans", then "Done · 7 spans, 1 slow" |
| `selected` (optional) | `string \| null` | The id of the open span, whose details show under the waterfall. null closes them |
| `defaultSelected` (optional) | `string \| null` |  |
| `onSelectedChange` (optional) | `(id: string \| null) => void` |  |
| `className` (optional) | `string` |  |

## Usage in Astro

```astro
---
import TraceView from '../components/designme/trace-view/TraceView.astro';
---
<TraceView />
<TraceView data-style="soft" class="my-class" />
```
It plays its demo; change `trace-view.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**Where do the spans come from?**

From your own tracing: OpenTelemetry, your model provider's logs or your agent framework's events. Map each to a name, kind, start, duration and tokens, nest them under their parent, and pass them in.

**Why are only tool calls flagged slow?**

In the demo a tool call that waits on another service is the usual culprit. `slowAfter` sets the budget in seconds; flagging other kinds would take a change to the component.

**What scale does the time axis use?**

It covers the run's length, rounded up to a whole second, unless you set `axis`. A faint line marks each tick and every other tick is labelled.

**Can the details open on the side instead of below?**

Not as it is. They open under the waterfall, so the card stays narrow enough to sit beside a chat.

## Source

`TraceView.tsx`, as `npx designme add trace-view --react` installs it:

```tsx
'use client';
import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../lib/cx';
import { useControllable, useReducedMotion } from '../lib/hooks';
import { Icon, type IconName } from '../lib/icons';
import { enter, Fold, mxT, Swap, SwapIcon, Tip, useGrow } from '../lib/motion';
import { useHoverGlide } from '../lib/glide';
import '../designme.css';
import './trace-view.css';

export type SpanKind = 'agent' | 'llm' | 'tool' | 'retrieval';

export interface TraceSpan {
  id: string;
  /** Like "Plan the steps" or the tool's name, "fetch_page" */
  name: string;
  kind: SpanKind;
  /** When it started, in seconds from the start of the run */
  start: number;
  /** How long it took, in seconds. Leave it out while it runs: its bar grows to `time` */
  duration?: number;
  /** Tokens it used. An agent span without its own count adds up every span under it */
  tokens?: number;
  /** What went in and what came out, shown when the span is opened */
  input?: string;
  output?: string;
  children?: TraceSpan[];
}

export interface TraceViewProps {
  /** The run's name, like "Pricing research". The run itself is the head, with its total tokens and time, so its spans
      start at the top level */
  title: string;
  /** The run's spans: its steps at the top level, and the spans a sub-agent starts nested under it */
  spans: TraceSpan[];
  /** Seconds into the run while it streams in: spans that start later stay hidden, and running ones reach this far.
      Leave it out once the run is over */
  time?: number;
  /** Seconds the time axis covers. Defaults to the run's length, rounded up to a whole second */
  axis?: number;
  /** A tool call that takes longer than this many seconds turns amber and is tagged slow. Defaults to 2 */
  slowAfter?: number;
  /** The line under the title. Defaults to "Running · 4 spans", then "Done · 7 spans, 1 slow" */
  status?: string;
  /** The id of the open span, whose details show under the waterfall. null closes them */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  className?: string;
}

const KIND: Record<SpanKind, [string, IconName, string]> = {
  agent: ['Agent', 'cpu', 'var(--dm-muted)'], llm: ['LLM call', 'spark', 'var(--dm-c2)'], tool: ['Tool call', 'term', 'var(--dm-c6)'], retrieval: ['Retrieval', 'search', 'var(--dm-c3)']
};
const sec = (v: number) => v.toFixed(2) + 's';
const short = (v: number) => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v));
const tokensOf = (s: TraceSpan): number => s.tokens ?? (s.children ?? []).reduce((a, k) => a + tokensOf(k), 0);

type Row = { s: TraceSpan; lv: number; up?: Row };

/** One agent run as an observability waterfall: the run's name, total tokens and time in the head, and every span (LLM
    call, tool call, retrieval, sub-agent) on a shared time axis, nested under the span that started it with a tree's guides,
    with its tokens and latency. Each kind has its colour and a count in the key; while the run streams a playhead marks now.
    A slow tool call turns amber and hatched, and any span opens to show where it sat in the run, its input, output, latency
    and tokens. */
export function TraceView({ title, spans, time, axis, slowAfter = 2, status, selected, defaultSelected = null, onSelectedChange, className }: TraceViewProps) {
  const [open, setOpen] = useControllable(selected, defaultSelected, onSelectedChange);
  const rows = useRef<HTMLDivElement>(null);
  // Studio's one hover glides from span to span; an open span keeps its stronger fill
  useHoverGlide(rows, '.dm-trv-r', { keep: '[aria-expanded="true"]' });
  // the card keeps no room for spans still to come (owner, 18 Nov): it grows and shrinks with what it holds, eased, as each
  // span starts and the details open and shut (as grow() on the site)
  const [root, inner] = useGrow();
  const all: Row[] = [];
  (function walk(list: TraceSpan[], lv: number, up?: Row) { list.forEach(s => { const row = { s, lv, up }; all.push(row); if (s.children) walk(s.children, lv + 1, row); }); })(spans, 0);
  const end = Math.max(0, ...all.map(({ s }) => s.start + (s.duration ?? Math.max(0, (time ?? s.start) - s.start))));
  const span = axis ?? Math.max(1, Math.ceil(end));
  const now = time ?? Infinity;
  const shown = all.filter(({ s }) => s.start <= now);
  // a span that starts after the first paint opens its own height as it rises in (its entrance's time and ease), so what sits
  // under it (the open details) moves down with it in one smooth motion and the card follows it frame by frame (useGrow);
  // with reduced motion it appears at once
  const reduce = useReducedMotion(), was = useRef<Set<string> | null>(null), opened = useRef(new WeakSet<HTMLElement>());
  const prev = was.current;
  useEffect(() => { was.current = new Set(shown.map(({ s }) => s.id)); });
  const openRow = (el: HTMLButtonElement | null) => {
    if (!el || opened.current.has(el)) return; opened.current.add(el);
    if (reduce || !el.animate) return;
    const h = el.offsetHeight + 'px', o = 'hidden';
    el.animate([{ height: '0px', minHeight: '0px', overflow: o }, { height: h, minHeight: h, overflow: o }], { duration: mxT(el, 't-slow', 560), easing: mxT(el, 'ease', 'ease') });
  };
  // the tree's guides: a line on down past a parent's mark, an elbow into each child, and the lines of ancestors whose own
  // siblings are still to come
  const later = (x: Row) => shown.some(y => y !== x && y.up === x.up && all.indexOf(y) > all.indexOf(x));
  const guides = (x: Row) => {
    const g: { x: number; cls?: string }[] = [];
    for (let a = x.up; a && a.up; a = a.up) if (later(a)) g.push({ x: a.lv - 1 });
    if (x.up) g.push({ x: x.lv - 1, cls: cx('dm-el', !later(x) && 'dm-end') });
    if (shown.some(y => y.up === x)) g.push({ x: x.lv, cls: 'dm-dn' });
    return g;
  };
  const KEYS: SpanKind[] = ['llm', 'tool', 'retrieval'];
  const took = (s: TraceSpan) => s.duration !== undefined ? Math.min(s.duration, now - s.start) : Math.max(0, (time ?? s.start) - s.start);
  const running = (s: TraceSpan) => s.duration === undefined || now < s.start + s.duration;
  const slow = (s: TraceSpan) => s.kind === 'tool' && took(s) > slowAfter;
  const nSlow = shown.filter(({ s }) => slow(s)).length;
  const live = shown.some(({ s }) => running(s));
  // the run's total tokens, of the spans that have started (an agent span with its own count stands for those under it)
  const spent = (s: TraceSpan): number => s.start > now ? 0 : s.tokens ?? (s.children ?? []).reduce((a, k) => a + spent(k), 0);
  const total = spans.reduce((a, s) => a + spent(s), 0);
  const line = status ?? (live ? `Running · ${shown.length} span${shown.length === 1 ? '' : 's'}` : `Done · ${shown.length} spans${nSlow ? `, ${nSlow} slow` : ''}`);
  // a label every other tick, and a faint line on every tick
  const tick = span <= 6 ? 1 : span <= 15 ? 2 : span <= 30 ? 5 : 10;
  const labels = Array.from({ length: Math.floor(span / tick / 2) + 1 }, (_, i) => i * tick * 2).filter(v => v < span);
  const grid: CSSProperties = { backgroundSize: `${(tick / span) * 100}% 100%` };
  const sel = open ? all.find(({ s }) => s.id === open)?.s : undefined;
  // the details keep the last span while they fold shut
  const last = useRef<TraceSpan | undefined>(undefined); if (sel) last.current = sel;
  const cur = sel ?? last.current;
  // the details settle in one part after another each time they open; picking another span while they are open changes them in
  // place: the mark and the words crossfade and the bar glides to where the new span sat
  const openN = useRef({ n: 0, was: false }); if (sel && !openN.current.was) openN.current.n++; openN.current.was = !!sel;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const btns = [...(rows.current?.querySelectorAll<HTMLElement>('.dm-trv-r') ?? [])], i = btns.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const go = e.key === 'ArrowDown' ? btns[i + 1] : e.key === 'ArrowUp' ? btns[i - 1] : e.key === 'Home' ? btns[0] : e.key === 'End' ? btns[btns.length - 1] : null;
    if (!go && !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); go?.focus({ preventScroll: true });
  };
  // closing hands focus back to the span, if it was inside the details
  const close = (back: boolean) => {
    const id = open; setOpen(null);
    if (back && id) rows.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  };

  return (
    <div data-dm="" ref={root} className={cx('dm-trv dm-panel dm-growing', live && time !== undefined && time > 0 && 'dm-live', className)} style={{ '--dm-now': Math.min(end, now) / span } as CSSProperties}
      onKeyDown={e => { if (e.key === 'Escape' && open) close(true); }}>
      <div ref={inner} className="dm-grow">
      <div className="dm-trv-h">
        {/* the head has the run's mark in a tile, the column every span's mark is centred in, and its total tokens beside its time */}
        <span className="dm-trv-hi" aria-hidden="true"><Icon name="cpu" /></span>
        <div className="dm-trv-ht"><b>{title}</b><span className="dm-muted dm-trv-st" aria-live="polite"><Swap>{line}</Swap></span></div>
        <span className="dm-trv-nums">
          <span className="dm-trv-tt dm-muted dm-num">{short(total)} tokens</span>
          <span className="dm-trv-tot dm-num">{sec(Math.min(end, now))}</span>
        </span>
      </div>
      <div className="dm-trv-lg" role="list" aria-label="Spans by kind">
        {KEYS.map(k => { const n = shown.filter(({ s }) => s.kind === k).length;
          return <span key={k} role="listitem" className={cx(!n && 'dm-z')} style={{ '--dm-k': KIND[k][2] } as CSSProperties}><i />{KIND[k][0]} <b key={n} className={cx('dm-num', n > 0 && 'dm-enter')}>{n}</b></span>; })}
      </div>
      <div className="dm-trv-ax" aria-hidden="true">
        <span>Span</span>
        <span className="dm-trv-sc">{labels.map(v => <span key={v} style={{ left: `${(v / span) * 100}%` }}>{v}s</span>)}</span>
        <span className="dm-trv-tk">Tokens</span><span className="dm-trv-ms">Time</span>
      </div>
      <div ref={rows} className={cx('dm-trv-rows dm-mx-glide', sel && 'dm-sel')} role="group" aria-label="Spans" onKeyDown={onKey}>
        {shown.map(row => {
          const { s, lv } = row;
          const [kind, icon, col] = KIND[s.kind], w = took(s), tk = tokensOf(s), run = running(s), sl = slow(s);
          const why = `Over the ${slowAfter}s budget for a tool call`;
          return (
            <button key={s.id} ref={prev && !prev.has(s.id) ? openRow : undefined} type="button" data-id={s.id} data-k={s.kind} className={cx('dm-trv-r dm-enter', run && 'dm-run', sl && 'dm-slow')}
              style={{ '--dm-k': col, '--dm-lv': lv } as CSSProperties} aria-expanded={open === s.id}
              aria-label={`${s.name}, ${kind}, ${run ? 'running, ' : ''}${sec(w)}, ${Math.round(tk).toLocaleString('en-US')} tokens${sl ? ', slow' : ''}`}
              onClick={() => setOpen(open === s.id ? null : s.id)}>
              <span className="dm-trv-n">
                <span className="dm-trv-g" aria-hidden="true">{guides(row).map((g, i) => <i key={i} className={g.cls} style={{ '--dm-x': g.x } as CSSProperties} />)}</span>
                <Tip label={kind}><span className="dm-trv-k"><Icon name={icon} size="xs" /></span></Tip>
                <span className="dm-trv-nm">{s.name}</span>
                {sl && <Tip label={why}><span className={cx('dm-tag dm-warn', enter().className)}>slow</span></Tip>}
              </span>
              <span className="dm-trv-b" style={grid}><i style={{ left: `${(s.start / span) * 100}%`, width: `${(w / span) * 100}%` }} /></span>
              <span className="dm-trv-tk dm-num">{short(tk)}</span>
              {sl ? <Tip label={why}><span className="dm-trv-ms dm-num">{sec(w)}</span></Tip> : <span className="dm-trv-ms dm-num">{sec(w)}</span>}
            </button>
          );
        })}
      </div>
      <Fold open={!!sel} className="dm-trv-dt">
        {cur && (
          <div key={openN.current.n} className="dm-trv-dc dm-mx-rows dm-mx-play" role="region" aria-label="Span details">
            <div className="dm-trv-dh">
              <span className="dm-trv-k dm-mx-ic" style={{ '--dm-k': KIND[cur.kind][2] } as CSSProperties}><SwapIcon id={KIND[cur.kind][1]}><Icon name={KIND[cur.kind][1]} size="xs" /></SwapIcon></span>
              <b><Swap>{cur.name}</Swap></b>{slow(cur) && <span className={cx('dm-tag dm-warn', enter().className)}>slow</span>}
              <Tip label="Close"><button type="button" className="dm-ib dm-trv-x dm-mx-press" aria-label="Close details" onClick={e => close(e.currentTarget.contains(document.activeElement))}><Icon name="x" /></button></Tip>
            </div>
            <div className="dm-trv-pos" aria-hidden="true" style={{ '--dm-k': KIND[cur.kind][2] } as CSSProperties}>
              <i style={{ left: `${(cur.start / span) * 100}%`, width: `${(took(cur) / span) * 100}%` }} />
            </div>
            <div className="dm-trv-kv">
              <div><span>Kind</span><b><Swap>{KIND[cur.kind][0]}</Swap></b></div>
              <div><span>Starts at</span><b className="dm-num"><Swap>{sec(cur.start)}</Swap></b></div>
              {/* (while the span runs its numbers tick over at once; picking another span crossfades them) */}
              <div><span>Latency</span><b className="dm-num">{running(cur) ? sec(took(cur)) : <Swap>{sec(took(cur))}</Swap>}</b></div>
              <div><span>Tokens</span><b className="dm-num">{running(cur) ? Math.round(tokensOf(cur)).toLocaleString('en-US') : <Swap>{Math.round(tokensOf(cur)).toLocaleString('en-US')}</Swap>}</b></div>
            </div>
            <div className="dm-trv-io">
              <span>Input</span><code><Swap>{cur.input ?? '–'}</Swap></code>
              <span>Output</span><code><Swap>{running(cur) ? 'Running…' : cur.output ?? '–'}</Swap></code>
            </div>
          </div>
        )}
      </Fold>
      </div>
    </div>
  );
}
```

## More in Agent status

- [Thinking](https://designme.dev/components/thinking.md): The live trace, written as the agent works, then folded away.
- [Reasoning trail](https://designme.dev/components/reasoning-trail.md): The agent's plan, notes, sources and edits, after it thinks.
- [Parallel agents](https://designme.dev/components/parallel-agents.md): Several agents working in parallel, each with its own lane and hand-offs.
- [Delegation tree](https://designme.dev/components/delegation-tree.md): An orchestrator and its sub-agents, with cost rolled up per branch.
- [Approval queue](https://designme.dev/components/approval-queue.md): Every run that needs you, is running or is done, in one list.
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
