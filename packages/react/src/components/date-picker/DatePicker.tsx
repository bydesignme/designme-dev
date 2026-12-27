'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { addDays, formatMonth, fromIsoDay, isoDay, monthGrid, moveDay, parseRelativeDay, sameDay, sameMonth, startOfDay, startOfMonth, weekdayNames, type WeekStart } from '../../lib/calendar';
import { cx } from '../../lib/cx';
import { useControllable, useIsoLayoutEffect } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Seg, Swap } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import { usePopover } from '../../lib/popover';
import '../../designme.css';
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
