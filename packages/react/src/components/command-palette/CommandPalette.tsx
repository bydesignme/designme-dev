'use client';
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../../lib/cx';
import { useControllable, useIsoLayoutEffect, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { SwapIcon, useGrow, useReflow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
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
