# Date picker

> A field that opens a calendar for a day or a range, with quick picks and natural language.

App basics / Dates. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/date-picker

## Install

```sh
npx designme add date-picker          # HTML, CSS and JS, with the shared core
npx designme add date-picker --react  # React 19 component and its CSS
npx designme add date-picker --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/date-picker.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/date-picker.json  # Astro
```

## About

A date field that opens a small calendar for one day or a range, with a text box at the top that reads plain English like "next friday" or "in 2 weeks". A switch at the top picks Single date or Range, quick picks such as Today or Next 7 days sit under the box, and the month grid below works with mouse or keyboard. It suits agent products where people set a due date, a launch date or a launch window the way they would say it.

### When to use it

- When people pick one date, such as a deadline, launch or reminder, or a stretch of days, such as a launch window or a reporting period.
- When typing "tomorrow" or "in 3 days" is quicker than clicking through months.
- When the same few dates come up often and deserve one-click quick picks.

### What it does

- A Single date or Range switch sits at the top of the calendar (`mode`, or leave it to the switch). `modes` sets which it offers; with only one, the switch is left out.
- The field shows the picked day, like "Fri, Oct 23, 2026", or `placeholder` before a day is picked; `format` changes how it reads.
- Typed text is passed to `parse` and picks the day as soon as it reads as a date, while the calendar stays open; Enter then closes it.
- The default parser understands "today", "tomorrow", weekday names and "in N days", "in N weeks" or "in N months".
- In Range, the first click picks the start and the field reads "Dec 21 – End date" (`endPlaceholder`). A band in the accent's tint follows the pointer from the start to the day under it, which is ringed, and the second click picks the end and closes the calendar. A day before the start moves the start there.
- A whole range reads like "Dec 21 – Jan 3" (`formatRangeDay`) and has a × beside the chevron that clears it. Its quick picks come from `rangePresets` (Next 7 days, Next 30 days and This month by default), and typed text picks the range from today to the day it reads, so "in 2 weeks" is the next two weeks.
- Quick picks from `presets` (Today, Tomorrow and In a week by default) pick a day a set number of days after today.
- Previous and next month buttons slide the grid in from the side it comes from, and clicking a day picks it and closes the calendar.
- While the calendar is open, the field's edge is one step stronger and its chevron turns over; the calendar opens under the field, as wide as it.
- `locale` sets the month and weekday names, `weekStartsOn` starts weeks on Monday or Sunday, and `today` sets the day marked with a dot.

### Accessibility

- The field button has aria-haspopup="dialog" and aria-expanded, and the calendar is a role="dialog" labelled "Choose a date"; Escape closes it and returns focus to the field.
- In the day grid, arrow keys move a day or a week, Home and End go to the start and end of the week, and Page Up and Page Down move a month, or a year with Shift.
- Opened from the keyboard, the calendar takes the focus on the picked day, or today. Only one day is a tab stop: the one the arrows reached, the picked day, today or the 1st.
- Each day button has its full date as aria-label, aria-pressed on the picked day (or a range's two ends) and aria-current="date" on today. In Range, a day the arrows reach moves the band the way the pointer does.
- The Single date and Range switch is a group of buttons with aria-pressed, and the clear button is labelled "Clear the dates".
- The month name is an aria-live="polite" region, so changing month is announced.

## Usage in React

```tsx
import { DatePicker } from '@/components/designme/date-picker/DatePicker';
```

### Example

```tsx
'use client';
// The preview from designme.dev, rebuilt from the React component: the calendar opens, someone types "next friday", and it
// closes on the day it found; then it opens on Range, picks a start, runs the band along to the end and closes on the range.
import { useRef, useState } from 'react';
import { DatePicker, type DatePickerMode, type DateRange } from './DatePicker';
import { addDays, startOfDay } from '../lib/calendar';
import { useStory } from '../lib/useScript';

/* ---------- Date picker: a field that opens a calendar for a day or a range, and reads plain English ---------- */
// today is the real today, so the calendar opens on this month and "next friday" is the coming Friday
export default function DatePickerDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<DatePickerMode>('single');
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [preview, setPreview] = useState<Date | null>(null);
  // the preview opens it and types a date on its own; clicking, focusing or typing in it takes over, and what it had typed goes
  const ref = useRef<HTMLDivElement>(null);
  useStory(ref, async ({ wait, taken }) => {
    await wait(800); setOpen(true);
    await wait(500);
    const s = 'next friday';
    let typing = true;
    taken(() => { if (typing) setQuery(''); setPreview(null); });
    for (let k = 1; k <= s.length; k++) { setQuery(s.slice(0, k)); await wait(70); }
    typing = false;
    await wait(1600); setOpen(false);
    // a range: the start a day after today, the band running along to the end eleven days on
    await wait(1200); setQuery(''); setOpen(true); await wait(500);
    setMode('range'); await wait(700);
    const today = startOfDay(new Date());
    setRange({ from: addDays(today, 1), to: null }); await wait(500);
    for (let k = 1; k <= 11; k++) { setPreview(addDays(today, 1 + k)); await wait(k < 11 ? 110 : 500); }
    setPreview(null); setRange({ from: addDays(today, 1), to: addDays(today, 12) }); await wait(700); setOpen(false);
  });
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <DatePicker placeholder="Pick a launch date" rangePlaceholder="Pick a launch window" open={open} onOpenChange={setOpen} query={query} onQueryChange={setQuery}
        mode={mode} onModeChange={setMode} range={range} onRangeChange={setRange} preview={preview} />
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `mode` (optional) | `DatePickerMode` | Whether it picks one day or a range. A switch at the top of the calendar changes it, unless `modes` has only one |
| `defaultMode` (optional) | `DatePickerMode` |  |
| `onModeChange` (optional) | `(mode: DatePickerMode) => void` |  |
| `modes` (optional) | `DatePickerMode[]` | The modes the switch offers. Defaults to both; pass ['single'] or ['range'] for a picker without the switch |
| `range` (optional) | `DateRange` | The picked range in range mode |
| `defaultRange` (optional) | `DateRange` |  |
| `onRangeChange` (optional) | `(range: DateRange) => void` |  |
| `rangePresets` (optional) | `DateRangePreset[]` | Quick picks in range mode. Defaults to Next 7 days, Next 30 days and This month |
| `rangePlaceholder` (optional) | `string` | Shown in the field in range mode before a range is picked |
| `endPlaceholder` (optional) | `string` | Shown after the start while the end is still to be picked, as in "Dec 21 – End date" |
| `preview` (optional) | `Date \| null` | While a range's end is open, shows the band running on to this day, as the pointer over it would (for a scripted preview) |
| `formatRangeDay` (optional) | `(date: Date) => string` | How each end of a range reads in the field. Defaults to "Dec 21" |
| `value` (optional) | `Date \| null` | The picked day (a Date at local midnight), or null before anything is picked |
| `defaultValue` (optional) | `Date \| null` |  |
| `onValueChange` (optional) | `(date: Date \| null) => void` |  |
| `month` (optional) | `Date` | The month on show, as its first day. Defaults to the picked day's month, or today's |
| `defaultMonth` (optional) | `Date` |  |
| `onMonthChange` (optional) | `(month: Date) => void` |  |
| `open` (optional) | `boolean` | Whether the calendar is open. Leave it out to let the field toggle it |
| `defaultOpen` (optional) | `boolean` |  |
| `onOpenChange` (optional) | `(open: boolean) => void` |  |
| `query` (optional) | `string` | What is typed in the box at the top, like "next friday". A date it reads is picked straight away |
| `defaultQuery` (optional) | `string` |  |
| `onQueryChange` (optional) | `(text: string) => void` |  |
| `parse` (optional) | `(text: string, today: Date) => Date \| null` | Turns typed text into a day. Defaults to plain English: weekdays, "tomorrow", "in 2 weeks" |
| `today` (optional) | `Date` | The day marked with a dot. Defaults to the real today; pass one when rendering on a server |
| `placeholder` (optional) | `string` | Shown in the field before a day is picked |
| `queryPlaceholder` (optional) | `string` | The hint in the text box |
| `presets` (optional) | `DatePickerPreset[]` | Quick picks under the text box. Defaults to Today, Tomorrow and In a week |
| `format` (optional) | `(date: Date) => string` | How the picked day reads in the field. Defaults to "Fri, Oct 23, 2026" |
| `locale` (optional) | `string` | Used for the month name, the weekday letters and the default format |
| `weekStartsOn` (optional) | `WeekStart` | 1 starts the weeks on Monday (the default), 0 on Sunday |
| `className` (optional) | `string` |  |

## Usage in Astro

```astro
---
import DatePicker from '../components/designme/date-picker/DatePicker.astro';
---
<DatePicker />
<DatePicker data-style="soft" class="my-class" />
```
It plays its demo; change `date-picker.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**What does "friday" pick if today is Friday?**

The default parser always picks the next one, so it returns the Friday a week later, never today. "next friday" works the same way.

**Can I use my own natural language parser?**

Yes. Pass `parse`, a function that takes the typed text and today's date and returns a Date or null. You could call your agent or a library like chrono from there, as long as it returns synchronously.

**Why should I pass `today` when rendering on the server?**

The today dot and the presets are based on the current date. Passing `today` keeps server and client output the same and makes demos and tests repeatable.

**Can I change the quick picks?**

Yes. Pass `presets` as a list of a `label` and a number of `days` after today, like { label: 'Next sprint', days: 14 }.

**How do I use it for ranges only?**

Pass `modes={['range']}`. The switch is left out and the calendar picks a range, read and set through `range` and `onRangeChange` as { from, to }, where `to` is null while the end is still to be picked.

## Source

`DatePicker.tsx`, as `npx designme add date-picker --react` installs it:

```tsx
'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { addDays, formatMonth, fromIsoDay, isoDay, monthGrid, moveDay, parseRelativeDay, sameDay, sameMonth, startOfDay, startOfMonth, weekdayNames, type WeekStart } from '../lib/calendar';
import { cx } from '../lib/cx';
import { useControllable, useIsoLayoutEffect } from '../lib/hooks';
import { Icon } from '../lib/icons';
import { Seg, Swap } from '../lib/motion';
import { useHoverGlide } from '../lib/glide';
import { usePopover } from '../lib/popover';
import '../designme.css';
import './date-picker.css';

/** A quick pick under the text box, like Tomorrow: `days` after today */
export interface DatePickerPreset {
  label: string;
  days: number;
}

/** A quick pick for a range, like Next 7 days: its first and last day, counted from today */
export interface DateRangePreset {
  label: string;
  range: (today: Date) => [Date, Date];
}

/** A range of days: from its first to its last, both at local midnight. `to` is null while the end is still to be picked */
export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export type DatePickerMode = 'single' | 'range';

export interface DatePickerProps {
  /** Whether it picks one day or a range. A switch at the top of the calendar changes it, unless `modes` has only one */
  mode?: DatePickerMode;
  defaultMode?: DatePickerMode;
  onModeChange?: (mode: DatePickerMode) => void;
  /** The modes the switch offers. Defaults to both; pass ['single'] or ['range'] for a picker without the switch */
  modes?: DatePickerMode[];
  /** The picked range in range mode */
  range?: DateRange;
  defaultRange?: DateRange;
  onRangeChange?: (range: DateRange) => void;
  /** Quick picks in range mode. Defaults to Next 7 days, Next 30 days and This month */
  rangePresets?: DateRangePreset[];
  /** Shown in the field in range mode before a range is picked */
  rangePlaceholder?: string;
  /** Shown after the start while the end is still to be picked, as in "Dec 21 – End date" */
  endPlaceholder?: string;
  /** While a range's end is open, shows the band running on to this day, as the pointer over it would (for a scripted preview) */
  preview?: Date | null;
  /** How each end of a range reads in the field. Defaults to "Dec 21" */
  formatRangeDay?: (date: Date) => string;
  /** The picked day (a Date at local midnight), or null before anything is picked */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  /** The month on show, as its first day. Defaults to the picked day's month, or today's */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Whether the calendar is open. Leave it out to let the field toggle it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What is typed in the box at the top, like "next friday". A date it reads is picked straight away */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (text: string) => void;
  /** Turns typed text into a day. Defaults to plain English: weekdays, "tomorrow", "in 2 weeks" */
  parse?: (text: string, today: Date) => Date | null;
  /** The day marked with a dot. Defaults to the real today; pass one when rendering on a server */
  today?: Date;
  /** Shown in the field before a day is picked */
  placeholder?: string;
  /** The hint in the text box */
  queryPlaceholder?: string;
  /** Quick picks under the text box. Defaults to Today, Tomorrow and In a week */
  presets?: DatePickerPreset[];
  /** How the picked day reads in the field. Defaults to "Fri, Oct 23, 2026" */
  format?: (date: Date) => string;
  /** Used for the month name, the weekday letters and the default format */
  locale?: string;
  /** 1 starts the weeks on Monday (the default), 0 on Sunday */
  weekStartsOn?: WeekStart;
  className?: string;
}

const PRESETS: DatePickerPreset[] = [{ label: 'Today', days: 0 }, { label: 'Tomorrow', days: 1 }, { label: 'In a week', days: 7 }];
const RANGE_PRESETS: DateRangePreset[] = [
  { label: 'Next 7 days', range: t => [t, addDays(t, 6)] },
  { label: 'Next 30 days', range: t => [t, addDays(t, 29)] },
  { label: 'This month', range: t => [startOfMonth(t), new Date(t.getFullYear(), t.getMonth() + 1, 0)] }
];
const MODES: DatePickerMode[] = ['single', 'range'];
const NO_RANGE: DateRange = { from: null, to: null };

/** A date field that opens a calendar for a day or a range, with quick picks and a box that understands "next friday". */
export function DatePicker({
  mode: modeProp, defaultMode, onModeChange, modes = MODES, range, defaultRange = NO_RANGE, onRangeChange, rangePresets = RANGE_PRESETS,
  rangePlaceholder = 'Pick a range', endPlaceholder = 'End date', preview, formatRangeDay,
  value, defaultValue = null, onValueChange, month, defaultMonth, onMonthChange, open, defaultOpen = false, onOpenChange,
  query, defaultQuery = '', onQueryChange, parse = parseRelativeDay, today: todayProp, placeholder = 'Pick a date',
  queryPlaceholder = 'Try “next friday” or “in 2 weeks”', presets = PRESETS, format, locale = 'en-US', weekStartsOn = 1, className
}: DatePickerProps) {
  const [today] = useState(() => startOfDay(todayProp ?? new Date()));
  const now = todayProp ? startOfDay(todayProp) : today;
  const [picked, setPicked] = useControllable(value, defaultValue, onValueChange);
  const [view, setView] = useControllable(month, startOfMonth(defaultMonth ?? defaultValue ?? now), onMonthChange);
  const [text, setText] = useControllable(query, defaultQuery, onQueryChange);
  const menu = usePopover({ side: 'down', open, defaultOpen, onOpenChange });
  const show = format ?? ((d: Date) => d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
  const showEnd = formatRangeDay ?? ((d: Date) => d.toLocaleDateString(locale, { month: 'short', day: 'numeric' }));
  const [mode, setMode] = useControllable(modeProp, defaultMode ?? modes[0] ?? 'single', onModeChange);
  const [span, setSpan] = useControllable(range, defaultRange, onRangeChange);
  // while a range's end is open, the day under the pointer (or the arrows' day), which the band runs on to
  const [hov, setHov] = useState<Date | null>(null);
  const isRange = mode === 'range';

  // a new month slides in from the side it comes from
  const viewKey = isoDay(startOfMonth(view));
  const [shown, setShown] = useState(viewKey);
  const [dir, setDir] = useState(0);
  if (shown !== viewKey) { setDir(viewKey > shown ? 1 : -1); setShown(viewKey); }

  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(closing.current), []);
  const close = () => { clearTimeout(closing.current); closing.current = setTimeout(() => menu.setOpen(false), 260); };
  // a range is two clicks: the first sets its start (and starts it again once a range is whole), the second its end; a day before
  // the start moves the start there. The calendar closes on a whole range, as it does on a picked day
  const pick = (d: Date, keep = false) => {
    if (!sameMonth(d, view)) setView(startOfMonth(d));
    if (!isRange) { setPicked(d); if (!keep) close(); return; }
    if (!span.from || span.to || d < span.from) setSpan({ from: d, to: null });
    else { setSpan({ from: span.from, to: d }); setHov(null); if (!keep) close(); }
  };
  const setRange = (from: Date, to: Date) => { setSpan({ from, to }); setHov(null); if (!sameMonth(from, view)) setView(startOfMonth(from)); };

  // typed text picks a day as soon as it reads as one, and the calendar stays open
  const read = useRef(text);
  useEffect(() => {
    if (read.current === text) return;
    read.current = text;
    const d = parse(text, now);
    // for a range, a typed day is the range from today to it: "in 2 weeks" is the next two weeks
    if (d) { if (isRange) setRange(now, d); else pick(d, true); }
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  // arrow keys move the focus a day or a week, across months too
  const grid = useRef<HTMLDivElement>(null);
  // Studio's one hover: a neutral circle that glides from day to day
  const vp = useRef<HTMLDivElement>(null);
  useHoverGlide(vp, '.dm-dpk-d', { keep: '.dm-s,.dm-rs,.dm-re,.dm-in,.dm-pv' });
  const [focus, setFocus] = useState<string | null>(null);
  useIsoLayoutEffect(() => {
    if (!focus) return;
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focus}"]`)?.focus();
    setFocus(null);
  }, [focus, viewKey]);
  // one day takes Tab: the one the arrows last reached, or the picked day, today or the 1st
  const [cursor, setCursor] = useState<Date | null>(null);
  const tabDay = [cursor, isRange ? span.from : picked, now].find(d => d && sameMonth(d, view)) ?? startOfMonth(view);
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = (e.target as HTMLElement).dataset.date; if (!at) return;
    const next = moveDay(fromIsoDay(at), e.key, weekStartsOn, e.shiftKey); if (!next) return;
    e.preventDefault();
    if (!sameMonth(next, view)) setView(startOfMonth(next));
    setCursor(next); setFocus(isoDay(next));
  };
  // opened with Enter or Space, the calendar takes the focus on the picked day, or today
  const keyOpen = useRef(false);
  useIsoLayoutEffect(() => { if (menu.open && keyOpen.current) { keyOpen.current = false; setCursor(null); grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true }); } }, [menu.open]);

  // what each day shows: the picked day, or the range's ends filled and the days between on the band, which while the end is
  // open runs on to the hovered day, ringed. The band joins across a week and rounds off at its ends
  const at = hov ?? preview ?? null;
  const end = span.to ?? (span.from && at && at > span.from ? at : null);
  const a = span.from?.getTime() ?? 0, b = end ? end.getTime() : a;
  const marks = (d: Date, i: number) => {
    const t = d.getTime(), on = isRange && !!span.from && t >= a && t <= b;
    if (!on) return { cls: undefined, picked: !isRange && sameDay(d, picked) };
    return { cls: cx(t === a && 'dm-rs', t === b && end && (span.to ? 'dm-re' : 'dm-pv'), t > a && t < b && 'dm-in', t < b && i % 7 !== 6 && 'dm-ja', t > a && i % 7 !== 0 && 'dm-jb'),
      picked: t === a || (!!span.to && t === b) };
  };
  const over = (d: Date) => { if (isRange && span.from && !span.to && !sameDay(d, hov)) setHov(d); };
  const ph = isRange ? !span.from : !picked;
  const fieldText = isRange
    ? span.from ? <>{showEnd(span.from)} – {span.to ? showEnd(span.to) : <span className="dm-dpk-end">{endPlaceholder}</span>}</> : rangePlaceholder
    : picked ? show(picked) : placeholder;
  const valueKey = isRange ? `r${span.from ? isoDay(span.from) : ''}${span.to ? isoDay(span.to) : ''}` : `s${picked ? isoDay(picked) : ''}`;
  const canClear = isRange && !!span.from && !!span.to;

  return (
    <div data-dm="" className={cx('dm-dpk', className)}>
      <button type="button" className={cx('dm-dpk-f', canClear && 'dm-has-x')} {...menu.trigger} aria-haspopup="dialog" onClick={e => { keyOpen.current = !menu.open && e.detail === 0; menu.trigger.onClick(); }}>
        <Icon name="cal" size="xs" />
        <Swap className={cx('dm-dpk-val', ph && 'dm-ph')} swapKey={valueKey}>{fieldText}</Swap>
        <Icon name="chev-d" size="xs" />
      </button>
      {canClear && <button type="button" className="dm-ib dm-dpk-x" aria-label="Clear the dates" onClick={() => { setSpan(NO_RANGE); setHov(null); }}><Icon name="x" size="xs" /></button>}
      <div {...menu.pop} className={cx(menu.pop.className, 'dm-dpk-pop')} role="dialog" aria-label="Choose a date">
        <div className="dm-dpk-hd">
          {modes.length > 1 && <Seg className="dm-dpk-md" label="Pick a day or a range" value={mode} onChange={m => { setMode(m); setHov(null); }}
            options={modes.map(m => ({ value: m, label: m === 'single' ? 'Single date' : 'Range' }))} />}
          <input className="dm-dpk-nl" placeholder={queryPlaceholder} spellCheck={false} aria-label="Type a date" value={text}
            onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (isRange ? span.from && span.to : picked)) menu.setOpen(false); }} />
          <div className="dm-dpk-qk">
            {isRange
              ? rangePresets.map(p => <button type="button" key={p.label} className="dm-chip dm-sm" onClick={() => { const [f, t] = p.range(now); setRange(f, t); }}>{p.label}</button>)
              : presets.map(p => <button type="button" key={p.label} className="dm-chip dm-sm" onClick={() => pick(addDays(now, p.days))}>{p.label}</button>)}
          </div>
        </div>
        <div className="dm-dpk-mh">
          <button type="button" className="dm-ib dm-dpk-pv" aria-label="Previous month" onClick={() => setView(startOfMonth(new Date(view.getFullYear(), view.getMonth() - 1, 1)))}><Icon name="chev-l" size="xs" /></button>
          <b className="dm-dpk-m" aria-live="polite">{formatMonth(view, locale)}</b>
          <button type="button" className="dm-ib dm-dpk-nx" aria-label="Next month" onClick={() => setView(startOfMonth(new Date(view.getFullYear(), view.getMonth() + 1, 1)))}><Icon name="chev-r" size="xs" /></button>
        </div>
        <div className="dm-dpk-wd dm-muted" aria-hidden="true">{weekdayNames(locale, weekStartsOn).map((w, i) => <span key={i}>{w}</span>)}</div>
        <div ref={vp} className="dm-dpk-vp">
          <div key={viewKey} ref={grid} className={cx('dm-dpk-g', dir < 0 && 'dm-in-l', dir > 0 && 'dm-in-r')} onKeyDown={keys} onPointerLeave={() => setHov(null)}>
            {monthGrid(view, weekStartsOn).map((d, i) => { const k = marks(d, i); return (
              <button type="button" key={isoDay(d)} data-date={isoDay(d)}
                className={cx('dm-dpk-d', !sameMonth(d, view) && 'dm-o', sameDay(d, now) && 'dm-t', !isRange && sameDay(d, picked) && 'dm-s', k.cls)}
                aria-pressed={k.picked} aria-current={sameDay(d, now) ? 'date' : undefined} aria-label={show(d)} tabIndex={sameDay(d, tabDay) ? 0 : -1}
                onPointerEnter={() => over(d)} onFocus={() => over(d)} onClick={() => pick(d)}>{d.getDate()}</button>
            ); })}
          </div>
        </div>
      </div>
    </div>
  );
}
```

## More in Dates

- [Segmented control](https://designme.dev/components/segmented-control.md): Switch between views of the same thing, with a sliding indicator.
- [Event calendar](https://designme.dev/components/event-calendar.md): A week view where the agent finds a free slot for you.
- [Meeting card](https://designme.dev/components/meeting-card.md): The next meeting from countdown to wrap-up, with the time already gone hatched out and a join that stays open.

All components: https://designme.dev/llms.txt
