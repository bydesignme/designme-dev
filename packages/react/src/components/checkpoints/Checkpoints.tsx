'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { useControllable, useIsoLayoutEffect, useReducedMotion } from '../../lib/hooks';
import { Icon, type IconName } from '../../lib/icons';
import { mxIn, mxT, Swap, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
import './checkpoints.css';

/** A file a change touched */
export interface CheckpointFile {
  /** Like "billing/fields.ts" */
  path: string;
  /** Lines added */
  add: number;
  /** Lines removed */
  del: number;
}

/** One change the agent made, with the checkpoint it saved before making it */
export interface Checkpoint {
  id: string | number;
  /** What the change did, like "Rename billing fields" */
  title: string;
  /** How long ago, like "5 min" */
  time: string;
  files: CheckpointFile[];
}

export interface CheckpointsProps {
  /** The session's changes, newest first */
  checkpoints: Checkpoint[];
  /** The change Now sits before: it and every newer change are undone. null when nothing is undone */
  at?: Checkpoint['id'] | null;
  defaultAt?: Checkpoint['id'] | null;
  /** Called with the change Now moves to sit before, after Rewind to before or Redo to here */
  onRewind?: (id: Checkpoint['id']) => void;
  /** Called when every change comes back: Redo in the head, or Redo to here on the newest change */
  onRedo?: () => void;
  /** Like "Checkpoints" */
  title?: ReactNode;
  icon?: IconName;
  /** A change shown open, as if the pointer rested on it, for a scripted preview */
  lit?: Checkpoint['id'] | null;
  /** A button shown pressed, for a scripted preview: a change's own button by its id, or 'redo' */
  pressed?: Checkpoint['id'] | 'redo' | null;
  className?: string;
}

const many = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** The agent's checkpoints, one before each change it made, newest first on a rail. A change opens its files under the
    pointer or the keyboard's focus, with Rewind to before; rewinding glides Now down the rail to sit before it, the newer
    changes go quiet as undone but stay, and Redo brings them back the same way. */
export function Checkpoints({
  checkpoints, at, defaultAt = null, onRewind, onRedo, title = 'Checkpoints', icon = 'history', lit = null, pressed = null, className
}: CheckpointsProps) {
  const [cur, setCur] = useControllable(at, defaultAt, undefined);
  // how many of the newest changes are undone
  const k = cur === null ? -1 : checkpoints.findIndex(x => x.id === cur), n = k + 1;
  const go = (next: number) => {
    next = Math.max(0, Math.min(checkpoints.length, next));
    if (next === n) return;
    const id = next ? checkpoints[next - 1].id : null;
    setCur(id);
    if (id === null) onRedo?.(); else onRewind?.(id);
  };
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null), redoRef = useRef<HTMLButtonElement>(null);
  useHoverGlide(listRef, '.dm-ckp-r');
  const [box, inner] = useGrow();
  // a touch has no hover: a tap opens a change, and a second tap on its button rewinds
  const [open, setOpen] = useState<Checkpoint['id'] | null>(null);

  /* Now glides along the rail to its new place, every row moving at the style's pace (--t on --ease: 340ms in Studio); the
     places they had are read as the order changes, before the new one is drawn */
  const was = useRef(n), from = useRef<Map<string, number> | null>(null);
  const items = () => [...(listRef.current?.querySelectorAll<HTMLElement>(':scope>[data-key]') ?? [])];
  if (was.current !== n && listRef.current) { from.current = new Map(items().map(el => [el.dataset.key!, el.getBoundingClientRect().top])); }
  const anims = useRef(new Map<string, Animation>());
  const mv = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(mv.current), []);
  useIsoLayoutEffect(() => {
    if (was.current === n) return;
    was.current = n;
    const y0 = from.current; from.current = null;
    anims.current.forEach(a => a.cancel()); anims.current.clear();
    const root = box.current!, list = listRef.current, T = mxT(root, 't', 450), E = mxT(root, 'ease', 'ease');
    // (the one hover lets go while the rows change places, so it never lingers where a row was)
    if (list) { list.classList.add('dm-ckp-mv'); clearTimeout(mv.current); mv.current = setTimeout(() => list.classList.remove('dm-ckp-mv'), reduce ? 0 : T); }
    if (!y0 || reduce) return;
    for (const el of items()) {
      const dy = (y0.get(el.dataset.key!) ?? el.getBoundingClientRect().top) - el.getBoundingClientRect().top;
      if (Math.abs(dy) > .5 && el.animate) anims.current.set(el.dataset.key!, el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: T, easing: E }));
    }
  }, [n]);

  // the rail runs from the first mark to the last, whatever the rows hold open
  useIsoLayoutEffect(() => {
    const list = listRef.current; if (!list) return;
    const mid = (m: HTMLElement) => (m.parentElement!.parentElement as HTMLElement).offsetTop + m.offsetTop + m.offsetHeight / 2;
    const fit = () => { const ms = [...list.querySelectorAll<HTMLElement>('.dm-ckp-mk')]; if (ms.length < 2) return; const a = mid(ms[0]); list.style.setProperty('--dm-ckp-t', a + 'px'); list.style.setProperty('--dm-ckp-h', (mid(ms[ms.length - 1]) - a) + 'px'); };
    fit();
    if (typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(fit); ro.observe(list);
    return () => ro.disconnect();
  }, [n, checkpoints.length]);

  // Redo comes in as something is undone
  const hadRedo = useRef(n > 0);
  useIsoLayoutEffect(() => { if (n > 0 && !hadRedo.current && redoRef.current) mxIn([redoRef.current], { y: 0 }); hadRedo.current = n > 0; }, [n]);

  // a button fading out with its row keeps its words until it has gone; the one that was pressed takes its new words at once
  const [lab, setLab] = useState(n), keep = useRef<Checkpoint['id'] | null>(null);
  useEffect(() => { if (lab === n) return; const t = setTimeout(() => { setLab(n); keep.current = null; }, reduce ? 0 : 260); return () => clearTimeout(t); }, [n, lab, reduce]);

  // what was undone, said where Now lands and read out to screen readers
  const files = new Set(checkpoints.slice(0, n).flatMap(x => x.files.map(f => f.path))).size;
  const status = useRef('');
  if (n) status.current = `${many(n, 'change')} undone · ${many(files, 'file')} restored`;
  const [said, setSaid] = useState('');
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } setSaid(n ? `Rewound ${many(n, 'change')}. ${many(files, 'file')} restored.` : 'Every change is back.'); }, [n, files]);

  const row = (x: Checkpoint, i: number) => {
    const un = i < n, lun = x.id === keep.current ? un : i < lab;
    const name = (lun ? 'Redo to here, ' : 'Rewind to before ') + x.title;
    return (
      <li key={String(x.id)} data-key={String(x.id)} className={cx('dm-ckp-r', un && 'dm-un', lit === x.id && 'dm-hl', open === x.id && 'dm-open')}
        onPointerUp={e => { if (e.pointerType === 'mouse' || (e.target as HTMLElement).closest('button')) return; setOpen(o => (o === x.id ? null : x.id)); }}>
        <div className="dm-ckp-l">
          <span className="dm-ckp-mk" aria-hidden="true"><i /></span>
          <span className="dm-ckp-w">
          <span className="dm-ckp-t">{x.title}</span>
          <span className="dm-ckp-end">
            <Swap className="dm-ckp-ago">{un ? 'undone' : x.time}</Swap>
            <button type="button" className={cx('dm-pill dm-line dm-sm dm-ckp-go dm-mx-press', pressed === x.id && 'dm-dn')} aria-label={name}
              onClick={e => { keep.current = x.id; setOpen(null); go(un ? i : i + 1); if (e.detail) e.currentTarget.blur(); }}>
              <span>{lun ? 'Redo' : 'Rewind'}<span className="dm-lg">{lun ? ' to here' : ' to before'}</span></span>
            </button>
          </span>
          </span>
        </div>
        <div className="dm-ckp-fd">
          <div>
            <ul className="dm-ckp-fs" aria-label="Files">
              {x.files.map(f => (
                <li key={f.path} className="dm-ckp-f"><span className="dm-ckp-p">{f.path}</span><span className="dm-ckp-a dm-num">+{f.add}</span><span className="dm-ckp-d dm-num">−{f.del}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </li>
    );
  };
  const now = (
    <li key="now" data-key="now" className={cx('dm-ckp-now', n > 0 && 'dm-on')} aria-current="step">
      <div className="dm-ckp-l"><span className="dm-ckp-mk" aria-hidden="true"><i /></span><span className="dm-ckp-w"><span className="dm-ckp-t">Now</span><span className="dm-ckp-end"><span className="dm-ckp-ago">just now</span></span></span></div>
      <div className="dm-ckp-sf"><div><Swap className="dm-ckp-st">{status.current}</Swap></div></div>
    </li>
  );

  return (
    <div data-dm="" ref={box} className={cx('dm-ckp dm-panel dm-growing dm-mx-grow', className)}>
      <div ref={inner} className="dm-grow">
        <div className="dm-ckp-h">
          <span className="dm-ckp-hi" aria-hidden="true"><Icon name={icon} /></span>
          <div className="dm-ckp-ti"><b>{title}</b><Swap className="dm-muted dm-num dm-ckp-sum dm-mx-w">{n ? `Rewound ${many(n, 'change')}` : `${many(checkpoints.length, 'change')} this session`}</Swap></div>
          <button ref={redoRef} type="button" className={cx('dm-pill dm-ghost dm-sm dm-ckp-redo dm-mx-press', pressed === 'redo' && 'dm-dn')} aria-label="Redo every change" hidden={!n}
            onClick={() => { const focused = redoRef.current === document.activeElement; go(0); if (focused) requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>('.dm-ckp-go')?.focus({ preventScroll: true })); }}>Redo</button>
        </div>
        <ol ref={listRef} className="dm-ckp-list dm-mx-glide" aria-label="Changes this session, newest first">
          <li className="dm-ckp-rail" role="none" aria-hidden="true" />
          {checkpoints.slice(0, n).map((x, i) => row(x, i))}
          {now}
          {checkpoints.slice(n).map((x, i) => row(x, i + n))}
        </ol>
        <span className="dm-ckp-sr" aria-live="polite">{said}</span>
      </div>
    </div>
  );
}
