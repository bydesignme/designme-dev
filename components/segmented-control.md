# Segmented control

> Switch between views of the same thing, with a sliding indicator.

App basics / Dates. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/segmented-control

## Install

```sh
npx designme add segmented-control          # HTML, CSS and JS, with the shared core
npx designme add segmented-control --react  # React 19 component and its CSS
npx designme add segmented-control --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/segmented-control.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/segmented-control.json  # Astro
```

## About

Segmented control is a row of two to five choices where exactly one is picked, shown as a raised knob that slides to it. Use it to switch between views of the same thing, like a calendar and a list, or to set one option from a few. It sits inline next to a title and changes what's below it at once. An option can be an icon alone, with its name as the label and a tooltip.

### When to use it

- When people switch between a few views of the same content, like a calendar and a list of the same month.
- When there are two to five short options and all of them should stay visible.
- When the change should happen at once, without a separate Apply.
- Not for more than five options, or long labels: use a select or tabs with an overflow then.

### What it does

- `options` are the choices, each with a `value` and a `label`. The picked one sits on a raised knob that slides and resizes to it. A `label` can be an icon alone: give the option a `title`, which names it for screen readers and shows as its tooltip.
- `value`, `defaultValue` and `onValueChange` hold the pick.
- `as="tabs"` (the default) makes it a tab list for switching a panel; `as="radio"` makes it a radio group for setting an option.
- `id` ties the tabs to their panel: the panel takes `id="<id>-panel"` and `aria-labelledby="<id>-<value>"`.
- The demo is a month of a pricing launch in one card. Its head is one line: October 2026 as the title between two quiet chevrons that step a month, and on the right the switch, two icons on the grey track, List and Calendar. The calendar is a calm month: a grey dot on each day with something on, the launch day's dot the one accent mark, today a quiet grey ring and the picked day a small accent circle, with the picked day's line under a hairline ("Oct 28 · Pricing goes live · 10:00"). Picking a day changes the line. The list shows the month's events as rows, a muted date, the event and its time on the right, with no lines between them and a quiet hover; a row opens its day in the calendar. Switching crossfades the two views, their days or rows coming in one after another, while the card eases to the new view's height; with reduced motion it switches at once. The demo goes from the calendar to the list and back on a calm loop, and stops for good once you click in it.

### Accessibility

- As tabs it is a `tablist` named by `label`, each option a `tab` with `aria-selected` and `aria-controls`, and the panel a `tabpanel` labelled by the picked tab.
- As a radio group it is a `radiogroup` with `radio` options and `aria-checked`.
- Only the picked option is in the tab order. ← and → move and pick, wrapping at the ends, and Home and End jump to the first and last.
- The knob is decoration; the picked option's state says the same.
- In the demo, the switch's two icons are named List and Calendar, the chevrons Previous month and Next month, and each day in the calendar is a button named with its date and its event, with `aria-pressed` on the picked one; the picked day's line is a polite live region.

## Usage in React

```tsx
import { SegmentedControl } from '@/components/designme/segmented-control/SegmentedControl';
```

### Example

```tsx
'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SegmentedControl } from './SegmentedControl';
import { cx } from '../lib/cx';
import { Icon } from '../lib/icons';
import { mxIn, Swap, Tip, useGrow } from '../lib/motion';
import { useStory } from '../lib/useScript';
import { useHoverGlide } from '../lib/glide';

/* ---------- Segmented control: a month of a pricing launch, as a calendar or a list ---------- */
type View = 'list' | 'cal';
type Ev = [day: string, name: string, time: string, launch?: boolean];
// October 2026: today is Friday the 23rd, and the launch on the 28th is the one accent mark
const TODAY = '2026-10-23';
const EV: Ev[] = [['2026-10-06', 'Kickoff', '10:00'], ['2026-10-09', 'Brief review', '14:00'], ['2026-10-14', 'Copy review', '11:00'], ['2026-10-20', 'Design sign-off', '16:00'], ['2026-10-26', 'QA pass', '09:30'], ['2026-10-28', 'Pricing goes live', '10:00', true]];
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', o);
const short = (k: string) => fmt(day(k), { month: 'short', day: 'numeric' });
const ev = (k: string) => EV.find(e => e[0] === k);
const inMonth = (m: Date) => EV.filter(e => e[0].startsWith(iso(m).slice(0, 7)));
// a month's picked day when you step to it: the launch, else its first event, else the 1st
const firstPick = (m: Date) => { const L = inMonth(m); return (L.find(e => e[3]) ?? L[0])?.[0] ?? iso(m); };

// the calendar: a calm month, a grey dot on a day with something on (the launch's dot in the accent), today a quiet ring and the
// picked day a small accent circle; under a hairline, the picked day's line
function Calendar({ month, sel, pick }: { month: Date; sel: string; pick: (k: string) => void }) {
  const lead = (month.getDay() + 6) % 7, len = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), e = ev(sel);
  return (
    <div className="dm-sgc-cal">
      <div className="dm-sgc-mo">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((w, i) => <span key={'w' + i} className="dm-w" aria-hidden="true">{w}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={'b' + i} />)}
        {Array.from({ length: len }, (_, i) => {
          const d = new Date(month.getFullYear(), month.getMonth(), i + 1, 12), k = iso(d), x = ev(k), on = k === sel;
          return (
            <button key={k} type="button" aria-pressed={on} aria-label={`${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}, ${x ? x[1] : 'nothing planned'}`} onClick={() => pick(k)}
              className={cx('dm-d dm-num', x && 'dm-e', x?.[3] && 'dm-x', k === TODAY && 'dm-now', on && 'dm-on')}><b>{i + 1}</b></button>
          );
        })}
      </div>
      <div className="dm-sgc-sel" aria-live="polite">
        <Swap className="dm-num">{short(sel)}</Swap>
        {e ? <span className="dm-t">{e[1]} <span>· {e[2]}</span></span> : <span className="dm-t dm-none">Nothing planned</span>}
        {e?.[3] && <i className="dm-x" />}
      </div>
    </div>
  );
}

// the list: the month's events as rows, a row opening its day in the calendar
function List({ month, open }: { month: Date; open: (k: string) => void }) {
  const L = inMonth(month);
  return L.length ? (
    <div className="dm-sgc-ls">
      {L.map(e => (
        <button key={e[0]} type="button" className="dm-sgc-lr" onClick={() => open(e[0])}>
          <span className="dm-num">{short(e[0])}</span>
          <span className="dm-t"><span>{e[1]}</span>{e[3] && <i className="dm-x" />}</span>
          <span className="dm-num dm-tm">{e[2]}</span>
        </button>
      ))}
    </div>
  ) : <div className="dm-sgc-none">Nothing planned this month</div>;
}

export default function SegmentedControlDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>('cal');
  const [month, setMonth] = useState(() => new Date(2026, 9, 1, 12));
  const [sel, setSel] = useState('2026-10-28');
  // the view on show, and the one it replaced while that fades out under the new one, so no frame is empty
  const key = view + iso(month);
  const [layers, setLayers] = useState([{ key, view, month, gone: false }]);
  if (layers[layers.length - 1].key !== key) setLayers([...layers.filter(l => !l.gone).slice(-1).map(l => ({ ...l, gone: true })), { key, view, month, gone: false }]);
  useEffect(() => {
    if (!layers.some(l => l.gone)) return;
    const t = setTimeout(() => setLayers(ls => ls.filter(l => !l.gone)), 240);
    return () => clearTimeout(t);
  }, [layers]);
  // the new view's days or rows come in one after another
  const fresh = useRef<HTMLDivElement>(null), first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = fresh.current; if (!el) return;
    const days = Array.from(el.querySelectorAll('.dm-sgc-mo .dm-d'));
    if (days.length) mxIn([...days, el.querySelector('.dm-sgc-sel')], { ms: 300, step: 6, y: 4 });
    else mxIn(Array.from(el.querySelectorAll('.dm-sgc-lr')), { ms: 300, step: 40, y: 4 });
  }, [key]);
  const step = (k: number) => { const m = new Date(month.getFullYear(), month.getMonth() + k, 1, 12); setMonth(m); setSel(firstPick(m)); };
  const open = (k: string) => { setSel(k); setView('cal'); };
  // the panel is as tall as the view on show and eases to the next one's height
  const [panel, panelIn] = useGrow();
  // Studio's one hover: a highlight that glides from row to row in the list
  useHoverGlide(panel, '.dm-sgc-lr');

  // the preview's story, calm: the calendar, the list, and back to the calendar
  useStory(ref, async ({ wait, press }) => {
    await wait(2000); press('[data-v="list"]');
    await wait(2500); press('[data-v="cal"]');
  });

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <div data-dm="" className="dm-sgc dm-panel" data-v={view}>
        {/* one line: the month as the title between two quiet chevrons, and the switch, two icons, on the right */}
        <div className="dm-sgc-h">
          <div className="dm-sgc-mt">
            <Tip label="Previous month"><button type="button" className="dm-ib dm-sgc-pv" aria-label="Previous month" onClick={() => step(-1)}><Icon name="chev-l" size="xs" /></button></Tip>
            <b className="dm-sgc-r" aria-live="polite"><Swap>{fmt(month, { month: 'long', year: 'numeric' })}</Swap></b>
            <Tip label="Next month"><button type="button" className="dm-ib dm-sgc-nx" aria-label="Next month" onClick={() => step(1)}><Icon name="chev-r" size="xs" /></button></Tip>
          </div>
          <SegmentedControl id="launch-view" label="View" value={view} onValueChange={setView}
            options={[{ value: 'list', label: <Icon name="list" size="s" />, title: 'List' }, { value: 'cal', label: <Icon name="cal" size="s" />, title: 'Calendar' }]} />
        </div>
        <div ref={panel} className="dm-sgc-p dm-growing" id="launch-view-panel" role="tabpanel" aria-labelledby={`launch-view-${view}`} tabIndex={0}>
          <div ref={panelIn} className="dm-grow">
            {layers.map((l, i) => (
              <div key={l.key} ref={l.gone ? undefined : fresh} className={cx('dm-sgc-in', l.gone ? 'dm-gone' : i > 0 && 'dm-fresh')} inert={l.gone} aria-hidden={l.gone || undefined}>
                {l.view === 'cal' ? <Calendar month={l.month} sel={sel} pick={setSel} /> : <List month={l.month} open={open} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `options` | `SegmentOption<T>[]` |  |
| `value` (optional) | `T` |  |
| `defaultValue` (optional) | `T` |  |
| `onValueChange` (optional) | `(value: T) => void` |  |
| `label` | `string` | Names the group for screen readers, like "View" |
| `as` (optional) | `'tabs' \| 'radio'` | `tabs` (the default) when it switches a panel, `radio` when it sets an option |
| `id` (optional) | `string` | Ties the tabs to their panel: put `id={`${id}-panel`}` and `aria-labelledby={`${id}-${value}`}` on the panel. Defaults to a generated id |
| `className` (optional) | `string` |  |

Also takes the props of `string = string>`.

## Usage in Astro

```astro
---
import SegmentedControl from '../components/designme/segmented-control/SegmentedControl.astro';
---
<SegmentedControl />
<SegmentedControl data-style="soft" class="my-class" />
```
It plays its demo; change `segmented-control.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**Should it be tabs or a radio group?**

Tabs when it changes what a panel shows, like a calendar view. A radio group when it sets a value that's saved or sent, like a billing period.

**Can an option be only an icon?**

Yes. Put the icon in `label` and the option's name in `title`: the button takes it as its `aria-label` and shows it in a tooltip, as the demo's List and Calendar do.

**Does the knob slide when the labels change width?**

Yes. It measures the picked option whenever the control resizes, so it follows a translated label or a new font.

**How many options can it take?**

It works best with two to five short ones. Past that, the options get narrow on a phone.

## Source

`SegmentedControl.tsx`, as `npx designme add segmented-control --react` installs it:

```tsx
'use client';
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { useControllable, useIsoLayoutEffect } from '../lib/hooks';
import { Tip } from '../lib/motion';
import '../designme.css';
import './segmented-control.css';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: ReactNode;
  /** The option's name when `label` is only an icon, like "Calendar": its aria-label and its tooltip */
  title?: string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Names the group for screen readers, like "View" */
  label: string;
  /** `tabs` (the default) when it switches a panel, `radio` when it sets an option */
  as?: 'tabs' | 'radio';
  /** Ties the tabs to their panel: put `id={`${id}-panel`}` and `aria-labelledby={`${id}-${value}`}` on the panel. Defaults to a generated id */
  id?: string;
  className?: string;
}

/** One choice from a few views or options, with a white knob that slides to the picked one. As tabs, the arrow keys
    move along and pick, and Home and End jump to the ends; as a radio group, the arrow keys do the same. */
export function SegmentedControl<T extends string = string>({ options, value, defaultValue, onValueChange, label, as = 'tabs', id, className }: SegmentedControlProps<T>) {
  const auto = useId();
  const base = id ?? 'dm-sgc' + auto.replace(/:/g, '');
  const [cur, setCur] = useControllable(value, (defaultValue ?? options[0]?.value) as T, onValueChange);
  const ref = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState<CSSProperties>({ transition: 'none' });
  const first = useRef(true);
  // the knob takes the picked button's place and width, without sliding in on the first paint
  useIsoLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const place = () => {
      const b = el.querySelector<HTMLElement>('[data-on="true"]'); if (!b) return;
      setKnob({ left: b.offsetLeft, width: b.offsetWidth, ...(first.current ? { transition: 'none' } : {}) });
      if (first.current) requestAnimationFrame(() => { first.current = false; });
    };
    place();
    const ro = new ResizeObserver(place); ro.observe(el);
    return () => ro.disconnect();
  }, [cur, options.length]);

  const tabs = as === 'tabs';
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex(o => o.value === cur);
    const to = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: options.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const o = options[(to + options.length) % options.length];
    setCur(o.value);
    ref.current?.querySelector<HTMLElement>(`[data-v="${CSS.escape(o.value)}"]`)?.focus();
  };

  return (
    <div ref={ref} data-dm="" className={cx('dm-sgc-seg', className)} role={tabs ? 'tablist' : 'radiogroup'} aria-label={label} onKeyDown={onKey}>
      <span className="dm-sgc-k" style={knob} aria-hidden="true" />
      {options.map(o => {
        const on = o.value === cur;
        const b = (
          <button key={o.value} type="button" data-v={o.value} data-on={on} id={`${base}-${o.value}`} tabIndex={on ? 0 : -1} aria-label={o.title}
            role={tabs ? 'tab' : 'radio'} {...(tabs ? { 'aria-selected': on, 'aria-controls': `${base}-panel` } : { 'aria-checked': on })}
            onClick={() => setCur(o.value)}>
            {o.label}
          </button>
        );
        // an icon-only option is named, and shows its name in a tooltip
        return o.title ? <Tip key={o.value} label={o.title}>{b}</Tip> : b;
      })}
    </div>
  );
}
```

## More in Dates

- [Date picker](https://designme.dev/components/date-picker.md): A field that opens a calendar for a day or a range, with quick picks and natural language.
- [Event calendar](https://designme.dev/components/event-calendar.md): A week view where the agent finds a free slot for you.
- [Meeting card](https://designme.dev/components/meeting-card.md): The next meeting from countdown to wrap-up, with the time already gone hatched out and a join that stays open.

All components: https://designme.dev/llms.txt
