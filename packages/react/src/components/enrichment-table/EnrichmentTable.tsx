'use client';
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { Avatar, avatarInk, mxT, Spin, SwapIcon, useGrow } from '../../lib/motion';
import { giveBack, usePopover } from '../../lib/popover';
import { useColumns } from '../../lib/columns';
import '../../designme.css';
// its menu's rows glide in Studio
import '../../lib/glide';
import './enrichment-table.css';

/** A person the agent found: shown as an initials avatar, the name and a muted role */
export interface EnrichmentTablePerson {
  name: string;
  role?: string;
  /** Defaults to the first letters of the name */
  initials?: string;
  /** The avatar's colour, like 'var(--dm-av-b)' */
  color?: string;
}

/** A cell's value: words, or a person for a `person` column */
export type EnrichmentTableValue = string | EnrichmentTablePerson;

/** The tag colours a `tag` column's labels can take, one colour per label */
export type EnrichmentTableTone = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'pink' | 'teal';

export interface EnrichmentTableColumn {
  key: string;
  label: string;
  /** Filled in by the agent: its heading carries the spark, and each of its cells is filled by `enrich` */
  agent?: boolean;
  /** How a value shows: words (the default), muted words, a coloured tag, a number (right-aligned), a person, or a fit chip
      (`fit`: the row's own value, shown once the row's first agent columns are in) */
  kind?: 'text' | 'muted' | 'tag' | 'number' | 'person' | 'fit';
  /** What a cell says while the agent works on it. Defaults to "Searching…" */
  working?: string;
  /** Its width in px. Defaults to 160 */
  width?: number;
  /** For a tag column, each label's colour; others take one by their letters. For a fit column, each label's chip: green
      (ok), amber (warn) or a plain grey chip (neutral, the default) */
  tones?: Record<string, EnrichmentTableTone | 'ok' | 'warn' | 'neutral'>;
}

export interface EnrichmentTableRow {
  /** Also the row's key */
  id: string;
  /** Shown in the first column, pinned on the left, with its first letter on a tile */
  name: string;
  /** The tile's colour, like 'var(--dm-av-b)'. Defaults to the blue avatar colour */
  color?: string;
  /** The person's own values for the columns the agent doesn't fill (like a website), and a fit column's label, by key */
  values?: Record<string, string>;
}

/** What the agent found for a cell, and where */
export interface EnrichmentTableResult {
  value: EnrichmentTableValue;
  /** The sentence it found the value in, shown in the cell's source */
  quote?: string;
  /** The pages it read, like { domain: 'plumline.ai/blog', date: 'Dec 6' } */
  sources?: { domain: string; date?: string }[];
}

/** A cell's state: waiting its turn, being worked on, filled, or not found */
export interface EnrichmentTableCell {
  state: 'waiting' | 'working' | 'done' | 'not-found';
  value?: EnrichmentTableValue;
  quote?: string;
  sources?: { domain: string; date?: string }[];
  /** A person changed the value with Edit */
  edited?: boolean;
}

/** What a ref on EnrichmentTable can do */
export interface EnrichmentTableHandle {
  /** Stops the run: the cells being worked on go back to Waiting */
  stop: () => void;
  /** Carries on from where it stopped */
  resume: () => void;
  /** Tries a cell again, at the front of the queue (a Not found cell's Retry) */
  retry: (rowId: string, key: string) => void;
}

export interface EnrichmentTableProps {
  /** The table's title, like "Seed-stage leads" */
  title: string;
  rows: EnrichmentTableRow[];
  /** The columns after the first. Leave it out (with `defaultColumns`) to let Add column add to them */
  columns?: EnrichmentTableColumn[];
  defaultColumns?: EnrichmentTableColumn[];
  onColumnsChange?: (columns: EnrichmentTableColumn[]) => void;
  /** The columns Add column offers. Left out, there is no Add column */
  suggestions?: EnrichmentTableColumn[];
  /** Finds a cell's value: resolve with what it found and where, or with null (or reject) for Not found */
  enrich: (row: EnrichmentTableRow, column: EnrichmentTableColumn) => Promise<EnrichmentTableResult | null>;
  /** How many cells the agent works on at once. Defaults to 3 */
  concurrency?: number;
  /** Starts filling the table as it mounts. Defaults to true; false starts it stopped, with Resume */
  autoStart?: boolean;
  /** Called whenever a cell changes state, or a person edits its value */
  onCellChange?: (rowId: string, key: string, cell: EnrichmentTableCell) => void;
  /** The first column's heading. Defaults to Company */
  nameLabel?: string;
  /** What a row is, for the head's count, singular and plural. Defaults to company, companies */
  noun?: [string, string];
  /** Stops, resumes and retries from your code */
  ref?: Ref<EnrichmentTableHandle>;
  className?: string;
}

type Cell = EnrichmentTableCell & { gen: number; pri?: boolean };
const TAGS: Record<EnrichmentTableTone, string> = { blue: 'dm-b', purple: 'dm-l', green: 'dm-m', orange: 'dm-p', red: 'dm-r', yellow: 'dm-y', pink: 'dm-k', teal: 'dm-t' };
const TONES = Object.keys(TAGS) as EnrichmentTableTone[];
const K = (row: string, col: string) => row + '|' + col;
const words = (v: EnrichmentTableValue | undefined) => v == null ? '' : typeof v === 'string' ? v : v.role ? `${v.name}, ${v.role}` : v.name;
const initials = (n: string) => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const tagTone = (col: EnrichmentTableColumn, s: string) => { const t = col.tones?.[s]; return t && t in TAGS ? TAGS[t as EnrichmentTableTone] : TAGS[TONES[[...s].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 8]]; };

/** A value as its column shows it */
function Value({ col, value }: { col: EnrichmentTableColumn; value: EnrichmentTableValue }) {
  if (typeof value !== 'string') return <span className="dm-ent-p"><Avatar initials={value.initials || initials(value.name)} color={value.color || 'var(--dm-av-b)'} /><span>{value.name}{value.role && <span className="dm-muted">, {value.role}</span>}</span></span>;
  if (col.kind === 'tag') return <span className={cx('dm-tag', tagTone(col, value))}>{value}</span>;
  return <span className="dm-num">{value}</span>;
}

/** A cell's words that change: the old ones fade out and the new ones fade in with a tiny rise, and the row keeps its height */
function Fade({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const [shown, setShown] = useState({ id, children });
  const [out, setOut] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (id === shown.id) { setShown(s => s.children === children ? s : { id, children }); setOut(false); return; }
    setOut(true);
    const t = setTimeout(() => { setShown({ id, children }); setOut(false); }, reduce ? 0 : 170);
    return () => clearTimeout(t);
  }, [id, children, shown.id, reduce]);
  return <span className={cx('dm-ent-x dm-sw', out && 'dm-out', className)}>{shown.children}</span>;
}

/** A table your agent fills in cell by cell, with the source behind every value. */
export function EnrichmentTable({
  title, rows, columns, defaultColumns = [], onColumnsChange, suggestions, enrich, concurrency = 3, autoStart = true,
  onCellChange, nameLabel = 'Company', noun = ['company', 'companies'], ref, className
}: EnrichmentTableProps) {
  const [cols, setCols] = useControllable(columns, defaultColumns, onColumnsChange);
  const [stopped, setStopped] = useState(!autoStart);
  const reduce = useReducedMotion();
  const [root, inner] = useGrow();
  const sc = useRef<HTMLDivElement>(null), popEl = useRef<HTMLDivElement>(null);
  // the agent's columns there from the start: a row's fit shows once they are all in
  const firstAgent = useRef(cols.filter(c => c.agent).map(c => c.key));

  /* ---------- the cells and the agent ---------- */
  const fresh = (): Record<string, Cell> => Object.fromEntries(rows.flatMap(r => cols.filter(c => c.agent).map(c => [K(r.id, c.key), { state: 'waiting', gen: 0 } as Cell])));
  const [cells, setCells] = useState<Record<string, Cell>>(fresh);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  // new rows and columns start as Waiting
  const missing = rows.some(r => cols.some(c => c.agent && !cells[K(r.id, c.key)]));
  useEffect(() => { if (missing) setCells(cur => { const n = { ...cur }; rows.forEach(r => cols.forEach(c => { const k = K(r.id, c.key); if (c.agent && !n[k]) n[k] = { state: 'waiting', gen: 0 }; })); return n; }); }, [missing, rows, cols]);
  const report = useRef(onCellChange); report.current = onCellChange;
  const change = (k: string, cell: Cell) => { const [r, c] = k.split('|'); const { gen: _g, pri: _p, ...out } = cell; report.current?.(r, c, out); };

  // three cells at a time, in a wave from the top left; a person's Retry or Re-run goes to the front of the queue
  const enrichRef = useRef(enrich); enrichRef.current = enrich;
  // the run each working cell waits on; Stop, Retry and Re-run drop it, so a late answer never lands
  const want = useRef<Record<string, number>>({});
  useEffect(() => {
    if (stopped) return;
    const ci = (key: string) => cols.findIndex(c => c.key === key), ri = (id: string) => rows.findIndex(r => r.id === id);
    const all = Object.entries(cells), busy = all.filter(([, x]) => x.state === 'working').length;
    const next = all.filter(([k, x]) => x.state === 'waiting' && ci(k.split('|')[1]) >= 0 && ri(k.split('|')[0]) >= 0)
      .sort(([a, x], [b, y]) => (+!!y.pri - +!!x.pri) || (ri(a.split('|')[0]) + ci(a.split('|')[1])) - (ri(b.split('|')[0]) + ci(b.split('|')[1])) || ri(a.split('|')[0]) - ri(b.split('|')[0]))
      .slice(0, Math.max(0, concurrency - busy));
    if (!next.length) return;
    const go = next.map(([k, x]) => [k, x.gen + 1] as const);
    setCells(cur => { const n = { ...cur }; go.forEach(([k, g]) => { n[k] = { state: 'working', gen: g }; }); return n; });
    go.forEach(([k, g]) => { want.current[k] = g; change(k, { state: 'working', gen: g }); });
    go.forEach(([k, g]) => {
      const [rid, key] = k.split('|'), row = rows.find(r => r.id === rid)!, col = cols.find(c => c.key === key)!;
      const done = (res: EnrichmentTableResult | null) => {
        if (!alive.current || want.current[k] !== g) return; delete want.current[k];
        const y: Cell = res ? { state: 'done', value: res.value, quote: res.quote, sources: res.sources, gen: g } : { state: 'not-found', gen: g };
        setCells(cur => cur[k]?.gen === g && cur[k].state === 'working' ? { ...cur, [k]: y } : cur); change(k, y); };
      Promise.resolve().then(() => enrichRef.current(row, col)).then(done, () => done(null));
    });
  }, [cells, stopped, cols, rows, concurrency]); // eslint-disable-line react-hooks/exhaustive-deps

  const again = (k: string) => { delete want.current[k]; setCells(cur => cur[k] ? { ...cur, [k]: { state: 'waiting', gen: cur[k].gen + 1, pri: true } } : cur); setStopped(false); };
  const stop = () => { want.current = {}; setStopped(true); setCells(cur => Object.fromEntries(Object.entries(cur).map(([k, x]) => x.state === 'working' ? [k, { state: 'waiting', gen: x.gen + 1 }] : [k, x]))); };
  useImperativeHandle(ref, () => ({ stop, resume: () => setStopped(false), retry: (r, c) => again(K(r, c)) }));

  // a row's fit, once its first agent cells are in; it stays
  const [fitOn, setFitOn] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const now = rows.filter(r => !fitOn.has(r.id) && firstAgent.current.every(c => /^(done|not-found)$/.test(cells[K(r.id, c)]?.state ?? '')));
    if (now.length) setFitOn(s => new Set([...s, ...now.map(r => r.id)]));
  }, [cells, rows, fitOn]);

  /* ---------- the foot: running, stopped or done, with true counts and a time from the pace so far ---------- */
  const shownCells = rows.flatMap(r => cols.filter(c => c.agent).map(c => cells[K(r.id, c.key)])).filter(Boolean);
  const n = shownCells.length, filled = shownCells.filter(x => x.state === 'done').length, nf = shownCells.filter(x => x.state === 'not-found').length, d = filled + nf;
  const mode = d === n ? 'done' : stopped ? 'stop' : 'run';
  const pace = useRef({ t0: 0, d0: 0 });
  const [eta, setEta] = useState('Estimating time');
  useEffect(() => { if (mode === 'run') pace.current = { t0: performance.now(), d0: d }; }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (mode !== 'run') return;
    const k = d - pace.current.d0, ms = performance.now() - pace.current.t0;
    if (k < 3) { setEta('Estimating time'); return; }
    const s5 = Math.max(5, Math.ceil((n - d) * ms / k / 5000) * 5);
    setEta(s5 >= 90 ? `About ${Math.round(s5 / 60)} min left` : `About ${s5} sec left`);
  }, [d, n, mode]);
  const footText = mode === 'run' ? `Enriching ${d} of ${n} cells` : mode === 'stop' ? `Stopped · ${d} of ${n} cells` : `${filled} cells filled${nf ? ` · ${nf} not found` : ''}`;

  /* ---------- the columns: they resize and move as in a spreadsheet; the first stays pinned ---------- */
  const keys = ['_name', ...cols.map(c => c.key)];
  const table = useColumns<string>(keys, { move: cols.map(c => c.key), min: { _name: 136 }, name: k => k === '_name' ? nameLabel : cols.find(c => c.key === k)?.label ?? k });
  const [scrolled, setScrolled] = useState(false);
  // there is no scrollbar: the right edge fades while more columns sit past it
  const [more, setMore] = useState(false);
  const edge = () => { const el = sc.current; if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1); };
  useEffect(() => {
    const el = sc.current; if (!el) return; edge();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(edge); ro.observe(el); if (el.firstElementChild) ro.observe(el.firstElementChild); return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // a column added later opens from nothing to its width, and the table slides to show it
  const known = useRef(new Set(keys)), followRaf = useRef(0);
  useLayoutEffect(() => {
    const added = keys.filter(k => !known.current.has(k)); keys.forEach(k => known.current.add(k));
    if (!added.length || !root.current) return;
    const E = mxT(root.current, 'ease-spring', 'ease'), T = mxT(root.current, 't-in', 360) * 1.4;
    if (!reduce) added.forEach(k => root.current!.querySelectorAll<HTMLElement>(`[data-col="${k}"]`).forEach(el => {
      if (!el.animate) return; const cs = getComputedStyle(el), head = el.tagName === 'TH';
      el.animate([{ paddingLeft: '0px', paddingRight: '0px', ...(head ? { width: '0px' } : {}) }, { paddingLeft: cs.paddingLeft, paddingRight: cs.paddingRight, ...(head ? { width: cs.width } : {}) }], { duration: T, easing: E });
      (el.firstElementChild as HTMLElement | null)?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T, easing: E });
    }));
    // the table slides along with the column as it opens, so it ends with the new column whole, at the card's edge
    const until = performance.now() + (reduce ? 0 : T + 120);
    const follow = () => {
      const el = sc.current; if (!el) return;
      const m = el.scrollWidth - el.clientWidth, d = m - el.scrollLeft;
      el.scrollLeft = reduce || Math.abs(d) < 4 ? m : el.scrollLeft + d * .22;
      const now = performance.now();
      if (now < until || (now < until + 800 && Math.abs(el.scrollWidth - el.clientWidth - el.scrollLeft) > 1)) followRaf.current = requestAnimationFrame(follow);
    };
    cancelAnimationFrame(followRaf.current); followRaf.current = requestAnimationFrame(follow);
  });
  // (a re-render while the column opens keeps the slide going; it stops with the table)
  useEffect(() => () => cancelAnimationFrame(followRaf.current), []);

  /* ---------- Add column ---------- */
  const menu = usePopover({ align: 'end' });
  const left = (suggestions ?? []).filter(s => !cols.some(c => c.key === s.key));
  const addColumn = (c: EnrichmentTableColumn) => { menu.close(); setCols([...cols, c]); setStopped(false); };

  /* ---------- a cell's source: it grows out of the cell, below it or above when there is no room ---------- */
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [place, setPlace] = useState<CSSProperties>({});
  const openBtn = () => open ? root.current?.querySelector<HTMLButtonElement>(`button[data-cell="${open}"]`) ?? null : null;
  const openX = useRef(0);
  const close = (back = false) => { const b = openBtn(); setOpen(null); setEditing(false); if (back && b) giveBack(b); };
  useLayoutEffect(() => {
    const b = openBtn(), p = popEl.current, host = root.current; if (!open || !b || !p || !host) return;
    const hr = host.getBoundingClientRect(), br = b.getBoundingClientRect(), h = p.offsetHeight;
    const up = br.bottom + h + 12 > innerHeight && br.top - h - 12 > 0;
    const x = Math.max(8, Math.min(br.left - hr.left, hr.width - p.offsetWidth - 8));
    openX.current = br.left;
    setPlace({ left: x, top: up ? br.top - hr.top - h - 6 : br.bottom - hr.top + 6, ['--dm-origin' as string]: `${up ? 'bottom' : 'top'} left` });
  }, [open, editing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { const t = e.target as Element; if (!popEl.current?.contains(t) && !t.closest?.(`button[data-cell="${open}"]`)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(popEl.current?.contains(document.activeElement) || document.activeElement === openBtn()); } };
    const resize = (e: UIEvent) => { if (e.isTrusted) close(); };
    document.addEventListener('pointerdown', down); document.addEventListener('keydown', key, true); addEventListener('resize', resize);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key, true); removeEventListener('resize', resize); };
  }); // eslint-disable-line react-hooks/exhaustive-deps
  // the cell's source is the cell's: it closes when the cell stops being a value
  useEffect(() => { if (open && cells[open]?.state !== 'done') close(); }, [cells, open]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (k: string, kbd: boolean) => {
    if (open === k) { close(); return; }
    setEditing(false); setOpen(k);
    if (kbd) requestAnimationFrame(() => popEl.current?.querySelector<HTMLElement>('.dm-ent-pe')?.focus({ preventScroll: true }));
  };
  const save = () => {
    if (!open) return; const t = draft.trim(); if (!t) return;
    const [rid, key] = open.split('|'), col = cols.find(c => c.key === key), x = cells[open];
    let value: EnrichmentTableValue = t;
    if (col?.kind === 'person') { const [name, role] = t.split(',').map(s => s.trim()); const was = typeof x.value === 'object' ? x.value : undefined; value = { name, role: role || was?.role, color: was?.color }; }
    const y: Cell = { ...x, value, edited: true, quote: undefined, sources: undefined };
    setCells(cur => ({ ...cur, [open]: y })); change(open, y); void rid;
    close(true);
  };
  const oc = open ? cells[open] : null, ocol = open ? cols.find(c => c.key === open.split('|')[1]) : null, orow = open ? rows.find(r => r.id === open.split('|')[0]) : null;

  /* ---------- the table ---------- */
  const th = (k: string) => {
    if (k === '_name') return <th key={k} {...table.head(k)} className="dm-co" style={{ width: 160 }}><span className="dm-ent-th">{nameLabel}</span>{table.handle(k)}</th>;
    const c = cols.find(x => x.key === k)!;
    return <th key={k} {...table.head(k)} className={c.kind === 'number' ? 'dm-r' : undefined} style={{ width: c.width ?? 160 }} tabIndex={0}><span className="dm-ent-th">{c.agent && <Icon name="spark" size="xs" />}{c.label}</span>{table.handle(k)}</th>;
  };
  const td = (r: EnrichmentTableRow, k: string) => {
    if (k === '_name') return <td key={k} data-col={k} className="dm-co"><span className="dm-ent-co"><span className="dm-ent-lg" style={{ background: r.color ?? 'var(--dm-av-b)', color: avatarInk(r.color ?? 'var(--dm-av-b)') }}>{r.name[0]}</span>{r.name}</span></td>;
    const c = cols.find(x => x.key === k)!, right = c.kind === 'number' ? 'dm-r' : undefined;
    if (c.kind === 'fit') { const v = r.values?.[k], t = v ? c.tones?.[v] : undefined, on = fitOn.has(r.id) && v;
      return <td key={k} data-col={k}><Fade id={on ? 'on' : 'off'} className={cx('dm-ent-fit', !on && 'dm-muted')}>{on ? <span className={cx('dm-tag', (t === 'ok' || t === 'warn') && 'dm-' + t)}>{v}</span> : '–'}</Fade></td>; }
    if (!c.agent) return <td key={k} data-col={k} className={cx(right, c.kind === 'muted' && 'dm-ent-web')}>{r.values?.[k] ?? ''}</td>;
    const ck = K(r.id, k), x = cells[ck] ?? { state: 'waiting', gen: 0 }, s = x.state === 'done' ? 'done' : x.state === 'working' ? 'work' : x.state === 'not-found' ? 'nf' : 'wait';
    const live = s === 'done';
    return (
      <td key={k} data-col={k} className={cx('dm-ag', right)}>
        <div className="dm-ent-c">
          <button type="button" className="dm-ent-v" data-s={s} data-cell={ck} tabIndex={live ? 0 : -1} aria-disabled={live ? undefined : true}
            aria-haspopup={live ? 'dialog' : undefined} aria-expanded={live ? open === ck : undefined} aria-label={live ? `${c.label} for ${r.name}: ${words(x.value)}. Show the source` : undefined}
            onClick={e => { if (live) toggle(ck, e.nativeEvent.isTrusted && !e.detail); }}>
            <Fade id={s + (s === 'done' ? ':' + words(x.value) : '')}>
              {s === 'wait' ? 'Waiting' : s === 'work' ? <><Spin /><span className="dm-shim">{c.working ?? 'Searching…'}</span></> : s === 'nf' ? 'Not found' : <Value col={c} value={x.value!} />}
            </Fade>
          </button>
          {s === 'nf' && <button type="button" className="dm-pill dm-ghost dm-sm dm-ent-rt dm-mx-press dm-enter" aria-label={`Retry ${c.label} for ${r.name}`} onClick={() => again(ck)}>Retry</button>}
        </div>
      </td>
    );
  };

  return (
    <div data-dm="" ref={root} className={cx('dm-ent dm-panel dm-growing dm-mx-grow dm-mx-ic', className)}>
      <div ref={inner} className="dm-grow">
        <div className="dm-ent-h">
          <span className="dm-ent-hi" aria-hidden="true"><Icon name="table" size="xs" /></span>
          <div className="dm-ent-ti"><b>{title}</b><span className="dm-muted dm-num dm-ent-sum"><span>{rows.length} {rows.length === 1 ? noun[0] : noun[1]}</span><span className="dm-ent-sum2"> · {cols.filter(c => c.agent).length} agent columns</span></span></div>
          {suggestions && <button type="button" className="dm-pill dm-line dm-sm dm-ent-add dm-mx-press" {...menu.trigger} disabled={!left.length}><Icon name="plus" size="xs" />Add column</button>}
        </div>
        <div ref={sc} className={cx('dm-ent-sc', scrolled && 'dm-sx', more && 'dm-mr')} onScroll={e => {
          const el = e.currentTarget; setScrolled(el.scrollLeft > 0); edge();
          const b = openBtn(); if (b && Math.abs(b.getBoundingClientRect().left - openX.current) > 1) close(); }}>
          <table {...table.table} className="dm-ent-t">
            {table.colgroup}
            <thead><tr>{table.order.map(th)}</tr></thead>
            <tbody>{rows.map(r => <tr key={r.id}>{table.order.map(k => td(r, k))}</tr>)}</tbody>
          </table>
        </div>
        <div className="dm-ent-f" data-m={mode}>
          <div className="dm-ent-fs">
            <SwapIcon id={mode} className="dm-ent-fi">{mode === 'run' ? <Spin /> : mode === 'done' ? <Icon name="check" size="xs" /> : null}</SwapIcon>
            <span className="dm-ent-fw">{mode === 'run' ? <span className="dm-shim">{footText}</span> : <span>{footText}</span>}</span>
          </div>
          <span className="dm-ent-tr" aria-hidden="true"><b style={{ width: (n ? d / n * 100 : 0) + '%' }} /></span>
          <span className="dm-muted dm-num dm-ent-eta">{eta}</span>
          <button type="button" className="dm-pill dm-line dm-sm dm-ent-stop dm-mx-press" onClick={() => mode === 'run' ? stop() : setStopped(false)}><span className="dm-ent-sl">{mode === 'stop' ? 'Resume' : 'Stop'}</span></button>
          <span className="dm-ent-sr" aria-live="polite">{mode === 'run' ? '' : footText}</span>
        </div>
        {suggestions && (
          <div {...menu.pop} className={cx(menu.pop.className, 'dm-ent-menu dm-mx-pop dm-mx-rows dm-mx-glide')} role="menu" aria-label="Add column">
            <div className="dm-ph">Suggested columns</div>
            {left.map(s => <button type="button" key={s.key} className="dm-mi dm-mx-press" role="menuitem" onClick={() => addColumn(s)}><Icon name="spark" size="xs" />{s.label}</button>)}
          </div>
        )}
        <div ref={popEl} className={cx('dm-pop dm-ent-pop dm-mx-pop', open && oc?.state === 'done' && 'dm-open')} style={place} role="dialog" aria-label={ocol && orow ? `${ocol.label} for ${orow.name}` : 'Cell source'} inert={!open}>
          {oc && ocol && orow && <>
            <div className="dm-ent-pb">
              <div>
                <span className="dm-ent-pl">{ocol.label} · {orow.name}</span>
                {editing
                  ? <input className="dm-ent-in" value={draft} aria-label={ocol.label} spellCheck={false} autoFocus onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); save(); } }} />
                  : <span className="dm-ent-pv">{words(oc.value)}</span>}
              </div>
              {oc.edited
                ? <p className="dm-ent-pn">You edited this value. Re-run the cell to have the agent look again.</p>
                : <>
                  {oc.quote && <p className="dm-ent-q">{oc.quote}</p>}
                  {!!oc.sources?.length && <div className="dm-ent-ss">{oc.sources.map(s => <div key={s.domain} className="dm-ent-s"><i aria-hidden="true">{s.domain[0].toUpperCase()}</i><span>{s.domain}</span>{s.date && <span className="dm-d">{s.date}</span>}</div>)}</div>}
                </>}
            </div>
            <div className="dm-ent-pf">
              {editing
                ? <><span className="dm-sp" /><button type="button" className="dm-pill dm-line dm-sm dm-mx-press" onClick={() => { setEditing(false); requestAnimationFrame(() => popEl.current?.querySelector<HTMLElement>('.dm-ent-pe')?.focus({ preventScroll: true })); }}>Cancel</button><button type="button" className="dm-pill dm-primary dm-sm" onClick={save}>Save</button></>
                : <><button type="button" className="dm-pill dm-line dm-sm dm-ent-pe dm-mx-press" onClick={() => { setDraft(words(oc.value)); setEditing(true); }}><Icon name="edit" size="xs" />Edit</button>
                  <button type="button" className="dm-pill dm-line dm-sm dm-mx-press" onClick={() => { const k = open!; close(true); again(k); }}><Icon name="refresh" size="xs" />Re-run cell</button></>}
            </div>
          </>}
        </div>
      </div>
    </div>
  );
}
