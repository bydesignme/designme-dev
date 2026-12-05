# Command palette

> Jump anywhere or hand a task to the agent from one box.

Agent components / Workspace. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/command-palette

## Install

```sh
npx designme add command-palette          # HTML, CSS and JS, with the shared core
npx designme add command-palette --react  # React 19 component and its CSS
npx designme add command-palette --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/command-palette.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/command-palette.json  # Astro
```

## About

A search box with a list of commands under it, grouped by heading, where a person can jump to a page, run an action, or pass what they typed to the agent. As soon as something is typed, the list narrows and a last row, "Ask the agent", sends the text to the agent instead. It gives an agent product one keyboard-first place to start anything.

### When to use it

- When people need a single shortcut that reaches every page and action in your app.
- When a typed request that matches no command should still reach the agent.
- When you want to show keyboard shortcuts next to the commands they trigger.
- Inside a modal opened by a key such as Cmd K, closed again with Escape.

### What it does

- Filters `items` as you type, matching the letters of the query in order anywhere in the label, and marks the match in the accent: the query as one run where the label has it together, otherwise the letters it matched in order (in Studio, in the text colour a step heavier). As the list changes, rows that stay glide to their new places, new ones rise in and the ones that go fade where they were.
- Lists commands under their `group` heading, each with an icon on a tile in its `tone` (blue, purple, green, orange, red, yellow, pink or teal, grey when left out; Studio draws every tile grey), an optional quiet `hint` after the label, and optional `keys` shown as keyboard chips.
- A grey highlight glides to the row the arrows or the pointer are on, and the keyboard chips on it turn white. The footer's key hints dip as you press ↑, ↓, Enter and Escape.
- Adds an "Ask the agent" row at the end whenever the box has text, with the text in quotes and Enter shown while it is highlighted, which calls `onAsk` with that text.
- Runs the highlighted command on click or Enter and calls `onRun` with it. The command's tile spins for a beat, then the footer says what ran on its left, beside the keys, or shows your own `status` text, and the palette closes (`closeOnRun`, on by default).
- Closed, it leaves a search field in its place, with the placeholder and the ⌘K key: a click on it, or ⌘K (Ctrl K) anywhere on the page (`hotkey`, on by default; the HTML version listens while the pointer or the focus is on it), opens the palette out of it again, its box empty and the full list showing. ⌘K closes it again. It opens with a small pop out of a short blur and closes back into the field quicker. Leave `open` out and it opens and closes on its own, starting open (`defaultOpen`); pass `open` and `onOpenChange` to hold that yourself.
- The list is as tall as the rows it shows, up to about six, and scrolls beyond that, its last row fading at the edge. The palette eases to its new height as a search narrows or widens it, its footer staying on its bottom edge as it goes.
- Works controlled through `query` and `onQueryChange`, or holds its own text with `defaultQuery`.

### Accessibility

- The list has role="listbox" and each row has role="option" with aria-selected on the highlighted one.
- The input is a `combobox` that points at the highlighted row with `aria-activedescendant`, so the focus stays in the box and the rows are not tab stops.
- Arrow Up and Arrow Down move the highlight and wrap around, and Enter runs the highlighted row.
- Escape clears the box first, and on an empty box closes the palette and calls `onClose`. Closed by a key, the focus goes to the field it leaves; opened by a key or from the field with the keyboard, the focus goes into the box.
- The field is a button that says it opens the list (`aria-haspopup`, `aria-expanded`) and names its shortcut with `aria-keyshortcuts`.
- The input carries aria-label="Command".
- With reduced motion the highlight and the rows don't glide or rise, and a command's tile doesn't spin before the footer updates.

## Usage in React

```tsx
import { CommandPalette } from '@/components/designme/command-palette/CommandPalette';
```

### Example

```tsx
'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useRef, useState } from 'react';
import { CommandPalette, type CommandPaletteItem } from './CommandPalette';
import { useStory } from '../lib/useScript';

const COMMANDS: CommandPaletteItem[] = [
  { group: 'Agent', icon: 'spark', label: 'Audit this page for contrast', keys: ['⌘', 'J'], hint: 'WCAG AA', tone: 'purple' },
  { group: 'Agent', icon: 'wand', label: 'Tidy layer names in the selection', hint: '12 layers', tone: 'purple' },
  { group: 'Agent', icon: 'code', label: 'Export tokens as CSS variables', hint: 'tokens.css', tone: 'purple' },
  { group: 'Go to', icon: 'layers', label: 'Pricing v4', keys: ['G', 'P'], hint: 'Page', tone: 'blue' },
  { group: 'Go to', icon: 'figma', label: 'Checkout flow', hint: 'Figma file', tone: 'blue' },
  { group: 'Go to', icon: 'book', label: 'Memory', hint: 'Team notes', tone: 'blue' },
  { group: 'Actions', icon: 'users', label: 'Invite a teammate', hint: 'Acme Labs', tone: 'teal' },
  { group: 'Actions', icon: 'gear', label: 'Agent settings', keys: ['⌘', ','], tone: 'teal' },
  { group: 'Actions', icon: 'palette', label: 'Switch theme', hint: 'Light', tone: 'teal' }
];

/* ---------- Command palette: someone types "tok" and runs the token export, opens it again with ⌘K, then finds the invite and runs it ---------- */
export default function CommandPaletteDemo() {
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  // clicking, focusing or typing in it takes over, and what it had typed goes
  useStory(ref, async ({ wait, press, taken }) => {
    let typing = false;
    taken(() => { if (typing) setQuery(''); });
    const type = async (text: string) => { typing = true; let typed = ''; for (const ch of text) { typed += ch; setQuery(typed); await wait(180); } typing = false; };
    // Enter in the box runs the highlighted row, as a person pressing it would
    const enter = () => ref.current?.querySelector('input')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    // it closes into its field once a command has run; ⌘K opens it again the first time, a click on the field the second
    const field = () => ref.current?.querySelector<HTMLButtonElement>('.dm-cpl-tg');
    await wait(1500);
    await type('tok'); await wait(1000); enter(); await wait(2600);
    if (field()) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
    await wait(1000);
    await type('invi'); await wait(1000); enter(); await wait(3100);
    press('.dm-cpl-tg');
  });
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <CommandPalette items={COMMANDS} query={query} onQueryChange={setQuery} />
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `items` | `CommandPaletteItem[]` |  |
| `query` (optional) | `string` | What is typed in the box. Leave it out to let the box hold its own |
| `defaultQuery` (optional) | `string` |  |
| `onQueryChange` (optional) | `(query: string) => void` |  |
| `onRun` (optional) | `(item: CommandPaletteItem) => void` | Called when a command runs, by click or Enter |
| `onAsk` (optional) | `(query: string) => void` | Called with the typed text when the last row, "Ask the agent", runs |
| `onClose` (optional) | `() => void` | Called when the palette closes: by Escape on an empty box, once a command has run (see `closeOnRun`), or by ⌘K |
| `open` (optional) | `boolean` | Whether the palette is open. Leave it out to let it open and close on its own, starting open (`defaultOpen`) |
| `defaultOpen` (optional) | `boolean` |  |
| `onOpenChange` (optional) | `(open: boolean) => void` |  |
| `closeOnRun` (optional) | `boolean` | Closes the palette once a command has run and the footer has said what ran. On by default |
| `hotkey` (optional) | `boolean` | ⌘K (Ctrl K) anywhere on the page opens the palette, and closes it again. On by default |
| `placeholder` (optional) | `string` |  |
| `status` (optional) | `string` | The quiet text at the end of the footer. Defaults to what ran last |
| `autoFocus` (optional) | `boolean` | Puts the cursor in the box when it appears |
| `className` (optional) | `string` |  |

## Usage in Astro

```astro
---
import CommandPalette from '../components/designme/command-palette/CommandPalette.astro';
---
<CommandPalette />
<CommandPalette data-style="soft" class="my-class" />
```
It plays its demo; change `command-palette.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**How do I send a free-text request to the agent?**

Pass `onAsk`. When the box has text, the last row reads "Ask the agent" with the typed text in quotes, and running it calls `onAsk` with the trimmed query.

**How does the filter match commands?**

Each letter of the query must appear in the label in the same order, though not side by side. So "tok" matches "Export tokens as CSS variables".

**How do I close the palette with Escape?**

It closes on its own: the first Escape clears any text, and the next Escape, on an empty box, closes it into its field and calls `onClose`. Running a command closes it too, unless you set `closeOnRun` to false.

**Can I focus the input when the palette opens?**

Yes. Set `autoFocus` and the cursor goes into the box when it appears.

## Source

`CommandPalette.tsx`, as `npx designme add command-palette --react` installs it:

```tsx
'use client';
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../lib/cx';
import { useControllable, useIsoLayoutEffect, useReducedMotion } from '../lib/hooks';
import { Icon, type IconName } from '../lib/icons';
import { SwapIcon, useGrow, useReflow } from '../lib/motion';
import { useHoverGlide } from '../lib/glide';
import '../designme.css';
import './command-palette.css';

export type CommandTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';
const TONE: Record<CommandTone, string> = { blue: 'pb', purple: 'pl', green: 'pm', orange: 'pp', red: 'pr', yellow: 'py', pink: 'pk', teal: 'pt' };

/** One command in the palette */
export interface CommandPaletteItem {
  /** The group it is listed under, like "Go to" */
  group: string;
  icon: IconName;
  /** What it does, like "Invite a teammate". Typing matches it letter by letter */
  label: string;
  /** Its shortcut, one key per entry, like ['⌘', 'J'] */
  keys?: string[];
  /** A quiet word or two after the label, like "tokens.css". It isn't matched, and gives way first on a narrow palette */
  hint?: string;
  /** The hue of its icon tile, usually one per group. Leave it out for grey */
  tone?: CommandTone;
}

export interface CommandPaletteProps {
  items: CommandPaletteItem[];
  /** What is typed in the box. Leave it out to let the box hold its own */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Called when a command runs, by click or Enter */
  onRun?: (item: CommandPaletteItem) => void;
  /** Called with the typed text when the last row, "Ask the agent", runs */
  onAsk?: (query: string) => void;
  /** Called when the palette closes: by Escape on an empty box, once a command has run (see `closeOnRun`), or by ⌘K */
  onClose?: () => void;
  /** Whether the palette is open. Leave it out to let it open and close on its own, starting open (`defaultOpen`) */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Closes the palette once a command has run and the footer has said what ran. On by default */
  closeOnRun?: boolean;
  /** ⌘K (Ctrl K) anywhere on the page opens the palette, and closes it again. On by default */
  hotkey?: boolean;
  placeholder?: string;
  /** The quiet text at the end of the footer. Defaults to what ran last */
  status?: string;
  /** Puts the cursor in the box when it appears */
  autoFocus?: boolean;
  className?: string;
}

// letters of the query, in order, anywhere in the label
const matches = (label: string, q: string) => {
  const l = label.toLowerCase(); let at = 0;
  for (const ch of q.toLowerCase()) { at = l.indexOf(ch, at); if (at < 0) return false; at++; }
  return true;
};
// what the query matched is marked, as on designme.dev: the query as one run where the label has it together (the first place it
// does), else the letters it matched in order, each at the first place it comes after the one before (as `matches` finds them)
const marked = (label: string, q: string) => {
  if (!q) return label;
  const l = label.toLowerCase(), lq = q.toLowerCase(), at = l.indexOf(lq), on: boolean[] = Array(label.length).fill(false);
  if (at >= 0) on.fill(true, at, at + lq.length);
  else { let j = 0; for (const ch of lq) { j = l.indexOf(ch, j); if (j < 0) return label; on[j++] = true; } }
  const out: { t: string; m: boolean }[] = [];
  for (let i = 0; i < label.length; i++) { const last = out[out.length - 1]; if (last && last.m === on[i]) last.t += label[i]; else out.push({ t: label[i], m: on[i] }); }
  return out.map((p, i) => p.m ? <mark key={i}>{p.t}</mark> : <Fragment key={i}>{p.t}</Fragment>);
};

type Phase = 'open' | 'out' | 'shut';

/** Jump anywhere or hand a task to the agent from one box. Type to filter, arrows to move, Enter to run, Escape to clear and
    then to close. Each command has a tile in its hue and a quiet hint; a command that runs spins its tile for a beat, the footer
    says what ran, and the palette closes. Closed, it leaves a search field in its place with the ⌘K key: a click on it, or ⌘K
    (Ctrl K), opens the palette out of it again, empty and with the full list. */
export function CommandPalette({ open, defaultOpen = true, onOpenChange, closeOnRun = true, hotkey = true, onClose, placeholder = 'Search or ask the agent', className, ...rest }: CommandPaletteProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const reduce = useReducedMotion();
  // open, closing (the palette pops back out of sight) or shut (the field shows); moved means the field or the palette shows
  // because the other went, so it pops in rather than appearing with the page
  const [phase, setPhase] = useState<Phase>(isOpen ? 'open' : 'shut');
  const [moved, setMoved] = useState(false);
  const [ran, setRan] = useState('');
  // where the focus goes once the palette or the field shows: there, when a key opened or closed it
  const focus = useRef<'box' | 'field' | null>(null);
  const field = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (isOpen && phase !== 'open') { setMoved(true); setPhase('open'); if (rest.query) rest.onQueryChange?.(''); }
    else if (!isOpen && phase === 'open') { setMoved(true); setPhase(reduce ? 'shut' : 'out'); }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (phase === 'shut' && focus.current === 'field') field.current?.focus({ preventScroll: true }); }, [phase]);
  const close = (byKey: boolean) => { focus.current = byKey ? 'field' : null; setOpen(false); onClose?.(); };
  const show = (byKey: boolean) => { focus.current = byKey ? 'box' : null; setOpen(true); };
  // ⌘K (Ctrl K) opens it, and closes it again
  const toggle = useRef(() => {}); toggle.current = () => { if (isOpen) close(true); else show(true); };
  useEffect(() => {
    if (!hotkey) return;
    const k = (e: globalThis.KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); toggle.current(); } };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [hotkey]);
  if (phase === 'shut') return (
    <button type="button" ref={field} data-dm="" className={cx('dm-cpl-tg', moved && !reduce && 'dm-in', className)} aria-haspopup="listbox" aria-expanded={false}
      aria-keyshortcuts={hotkey ? 'Meta+K Control+K' : undefined} onClick={e => show(e.detail === 0)}>
      <Icon name="search" size="xs" /><span className="dm-t">{placeholder}</span>{hotkey && <span className="dm-kbd">⌘K</span>}
    </button>
  );
  return <Palette {...rest} placeholder={placeholder} ran={ran} onRan={said => setRan(said)} autoFocus={rest.autoFocus || focus.current === 'box'}
    onDone={byKey => { if (closeOnRun) close(byKey); }} onEmptyEscape={() => close(true)}
    className={cx(className, phase === 'out' && 'dm-out', phase === 'open' && moved && !reduce && 'dm-in')}
    onOut={() => setPhase(p => p === 'out' ? 'shut' : p)} />;
}

function Palette({ items, query, defaultQuery = '', onQueryChange, onRun, onAsk, placeholder, status, autoFocus, className, ran, onRan, onDone, onEmptyEscape, onOut }: Omit<CommandPaletteProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'closeOnRun' | 'hotkey' | 'onClose'> & { ran: string; onRan: (said: string) => void; onDone: (byKey: boolean) => void; onEmptyEscape: () => void; onOut: () => void }) {
  const [q, setQ] = useControllable(query, defaultQuery, onQueryChange);
  const v = q.trim();
  const shown = items.filter(it => matches(it.label, v));
  const rows = v ? [...shown, null] : shown; // null is the "Ask the agent" row
  // the highlight goes back to the first row whenever the list changes
  const [hi, setHi] = useState({ at: 0, for: v });
  const at = hi.for === v ? Math.min(hi.at, Math.max(0, rows.length - 1)) : 0;
  // the row that just ran spins its tile for a beat before the footer says what ran
  const [busy, setBusy] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const list = useRef<HTMLDivElement>(null);
  // a search moves the list (motion pieces): rows that stay glide to their new places, new ones rise in out of a short blur and
  // the ones that went fade where they were
  useReflow(list, '.dm-cpl-i,.dm-cpl-g', { blur: true });
  // the key hints answer the keys: the one pressed (↑, ↓, ↵ or esc) dips for a moment, as a key cap does
  const [kp, setKp] = useState('');
  const kpT = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(kpT.current), []);
  const press = (k: string) => { setKp(k); clearTimeout(kpT.current); kpT.current = setTimeout(() => setKp(''), 140); };
  // Studio's one hover: a highlight that glides from row to row (Studio hides the palette's own)
  useHoverGlide(list, '.dm-cpl-i');
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId(), reduce = useReducedMotion();
  const [top, setTop] = useState<{ for: string; px: number }>();
  useIsoLayoutEffect(() => {
    const b = btns.current[at], l = list.current; if (!b || !l) return;
    setTop({ for: v, px: b.offsetTop });
    if (b.offsetTop < l.scrollTop || b.offsetTop + 36 > l.scrollTop + l.clientHeight) l.scrollTo({ top: b.offsetTop - 40, behavior: reduce ? 'auto' : 'smooth' });
  }, [at, v, rows.length, reduce]);

  // while there is more list below, its last row fades out at the edge instead of being cut off by the footer
  const [more, setMore] = useState(false);
  const edge = () => { const l = list.current; if (l) setMore(l.scrollTop + l.clientHeight < l.scrollHeight - 2); };
  useIsoLayoutEffect(edge, [v, rows.length]);

  const move = (d: number) => { if (rows.length) setHi({ at: (at + d + rows.length) % rows.length, for: v }); };
  const run = (i: number, byKey = false) => {
    const row = rows[i];
    if (row === undefined) return;
    if (row) onRun?.(row); else onAsk?.(v);
    const said = row ? 'Ran: ' + row.label : 'Sent to the agent', k = row ? row.group + row.label : '\u0000ask';
    press('Enter'); setBusy(k); clearTimeout(timer.current);
    // (nothing in it scales when pressed, owner 18 Nov)
    // then, once the footer has said what ran, the palette closes (CommandPalette's closeOnRun)
    timer.current = setTimeout(() => { setBusy(b => b === k ? undefined : b); onRan(said); timer.current = setTimeout(() => onDone(byKey), reduce ? 0 : 900); }, reduce ? 0 : 650);
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (/^(ArrowDown|ArrowUp|Escape)$/.test(e.key)) press(e.key);
    if (e.key === 'ArrowDown') { move(1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { move(-1); e.preventDefault(); }
    else if (e.key === 'Enter') run(at, true);
    else if (e.key === 'Escape') { if (q) setQ(''); else onEmptyEscape(); }
  };

  // no room is kept for a longer list (owner, 18 Nov): the box is as tall as what it shows and eases to its new height as a
  // search narrows or widens it (as grow() on the site)
  const [box, inner] = useGrow();
  let group = '';
  return (
    <div data-dm="" ref={box} className={cx('dm-cpl dm-panel dm-growing dm-mx-grow dm-mx-ic', className)}
      onAnimationEnd={e => { if (e.target === e.currentTarget && /cplout$/.test(e.animationName)) onOut(); }}>
      <div ref={inner} className="dm-grow">
      <div className="dm-cpl-in">
        <Icon name="search" />
        {/* the box keeps the focus and points at the highlighted row, so the rows are not tab stops */}
        <input className="dm-cpl-q" placeholder={placeholder} aria-label="Command" spellCheck={false} autoFocus={autoFocus} value={q}
          role="combobox" aria-expanded aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={rows.length ? `${id}-${at}` : undefined}
          onChange={e => setQ(e.target.value)} onKeyDown={key} />
        <span className={cx('dm-kbd', kp === 'Escape' && 'dm-kp')}>esc</span>
      </div>
      <div className={cx('dm-cpl-list', more && 'dm-more')} role="listbox" id={`${id}-list`} aria-label="Commands" tabIndex={-1} ref={list} onScroll={edge}>
        {/* one highlight, kept as the list changes, so it glides from the row it was on to the one now highlighted */}
        <span className="dm-cpl-hl" style={{ top: top?.px }} />
        {rows.map((row, i) => {
          const head = row ? row.group : 'Ask', k = row ? row.group + row.label : '\u0000ask';
          const g = head !== group ? <div className="dm-cpl-g" data-key={'g:' + head}>{(group = head)}</div> : null;
          const tone = row?.tone ? TONE[row.tone] : undefined;
          return (
            <Fragment key={k}>
              {g}
              <button type="button" ref={el => { btns.current[i] = el; }} className={cx('dm-cpl-i', !row && 'dm-ask', i === at && 'dm-hl')} data-key={k}
                role="option" id={`${id}-${i}`} tabIndex={-1} aria-selected={i === at} onMouseEnter={() => setHi({ at: i, for: v })} onClick={() => run(i)}>
                <span className="dm-ic" style={tone ? { '--dm-tc': `var(--dm-${tone})`, '--dm-tb': `var(--dm-${tone}-bg)` } as CSSProperties : undefined}>
                  <SwapIcon id={busy === k ? 'spin' : 'icon'}>{busy === k ? <span className="dm-spin" aria-hidden="true" /> : <Icon name={row ? row.icon : 'spark'} size="xs" />}</SwapIcon>
                </span>
                <span className="dm-t">{row ? marked(row.label, v) : <>Ask the agent <span className="dm-q">“{v}”</span></>}</span>
                {row?.hint && <span className="dm-cpl-h">{row.hint}</span>}
                {row?.keys && <span className="dm-k">{row.keys.map((k, j) => <span key={j} className="dm-kbd">{k}</span>)}</span>}
                {!row && <span className="dm-kbd dm-ent" aria-hidden="true">↵</span>}
              </button>
            </Fragment>
          );
        })}
      </div>
      {/* what ran last on the left, the keys on the right */}
      <div className="dm-cpl-f dm-muted dm-mx-foot">
        <span className="dm-cpl-st">{(status ?? ran) && <span key={status ?? ran} className="dm-enter"><span className="dm-dot" aria-hidden="true" />{status ?? ran}</span>}</span>
        <span><span className={cx('dm-kbd', kp === 'ArrowUp' && 'dm-kp')}>↑</span><span className={cx('dm-kbd', kp === 'ArrowDown' && 'dm-kp')}>↓</span> move</span>
        <span><span className={cx('dm-kbd', kp === 'Enter' && 'dm-kp')}>↵</span> run</span>
      </div>
      </div>
    </div>
  );
}
```

## More in Workspace

- [Tool rail](https://designme.dev/components/tool-rail.md): A board's tools in one vertical rail: pick one, and its name and key show on hover.
- [Zoom bar](https://designme.dev/components/zoom-bar.md): Undo, redo, zoom and fit in one floating bar for a canvas.
- [Run drawer](https://designme.dev/components/run-drawer.md): A workflow's run under its canvas: the steps, the log and the data.
- [Team memory](https://designme.dev/components/team-memory.md): What the agent remembers about your team, editable and removable.
- [Tools and connections](https://designme.dev/components/tool-connections.md): The tools the agent can reach, and how much it may do with each.
- [Knowledge sources](https://designme.dev/components/knowledge-sources.md): The files, sites and folders the agent knows, and how far each is indexed.
- [Recurring jobs](https://designme.dev/components/recurring-jobs.md): Tasks the agent runs on a schedule, with their last result and a switch.
- [File explorer](https://designme.dev/components/file-explorer.md): Project files, with the ones the agent touched marked.

All components: https://designme.dev/llms.txt
