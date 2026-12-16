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
  /** The oldest change that is undone: it and every newer change are undone. null when nothing is undone */
  at?: Checkpoint['id'] | null;
  defaultAt?: Checkpoint['id'] | null;
  /** Called with the oldest change now undone, after Rewind to before or Redo to here */
  onRewind?: (id: Checkpoint['id']) => void;
  /** Called when every change comes back: Redo in the head, or Redo to here on the newest change */
  onRedo?: () => void;
  /** Like "Checkpoints" */
  title?: ReactNode;
  /** The head's mark; the default clock turns its hand back as you rewind */
  icon?: IconName;
  /** The point under the oldest change, where a rewind to before it ends; "Session start" by default */
  start?: ReactNode;
  /** A change shown open, as if the pointer rested on it, for a scripted preview */
  lit?: Checkpoint['id'] | null;
  /** A button shown pressed, for a scripted preview: a change's own button by its id, or 'redo' */
  pressed?: Checkpoint['id'] | 'redo' | null;
  className?: string;
}

const many = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const filesOf = (cs: Checkpoint[], n: number) => new Set(cs.slice(0, n).flatMap(x => x.files.map(f => f.path))).size;

/** The agent's checkpoints, one before each change it made, newest first on a rail that is a progress line: filled in the
    accent from the session's start up to the change the work is at, with Now beside it. A change opens its files under the
    pointer or the keyboard's focus, with Rewind to before. Rewinding moves no row: the clock's hand turns back, the line pulls
    back down the rail, each change going quiet as undone as the line's head passes it while its files' lines count back to
    0, and Now settles where the line stops with what was undone under it. Redo runs the same way forwards. */
export function Checkpoints({
  checkpoints, at, defaultAt = null, onRewind, onRedo, title = 'Checkpoints', icon = 'history', start = 'Session start', lit = null, pressed = null, className
}: CheckpointsProps) {
  const [cur, setCur] = useControllable(at, defaultAt, undefined);
  // how many of the newest changes are undone: the work is at the point after them (the session's start when all are)
  const k = cur === null ? -1 : checkpoints.findIndex(x => x.id === cur), n = k + 1, N = checkpoints.length;
  const go = (next: number) => {
    next = Math.max(0, Math.min(N, next));
    if (next === n) return;
    const id = next ? checkpoints[next - 1].id : null;
    setCur(id);
    if (id === null) onRedo?.(); else onRewind?.(id);
  };
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null), redoRef = useRef<HTMLButtonElement>(null), handRef = useRef<SVGPathElement>(null), tagRef = useRef<HTMLSpanElement>(null);
  useHoverGlide(listRef, '.dm-ckp-r');
  const [box, inner] = useGrow();
  // a touch has no hover: a tap opens a change, and a second tap on its button rewinds
  const [open, setOpen] = useState<Checkpoint['id'] | null>(null);

  /* one value drives the rewind: f, where the line's head is, as a place on the list (0 the newest change's mark, N the
     session's start). The line, each change's state and its files' counts all follow it, so they can never drift apart.
     landed: where the line last stopped, which Now and what was undone show beside */
  const [f, setF] = useState(n), fRef = useRef(n); fRef.current = f;
  const [landed, setLanded] = useState(n), [moving, setMoving] = useState(false);
  const run = useRef<Animation | null>(null), seen = useRef(n);
  useIsoLayoutEffect(() => {
    if (seen.current === n) return;
    const back = n > seen.current; seen.current = n;
    run.current?.cancel(); run.current = null;
    const root = box.current, list = listRef.current;
    // (with reduced motion nothing turns, travels or counts: it crossfades to where it ends)
    if (reduce || !root || !list || !list.animate) { setF(n); setLanded(n); setMoving(false); return; }
    const E = mxT(root, 'ease', 'ease');
    // the clock's hand turns back once (on, for a redo)
    handRef.current?.animate?.([{ transform: 'rotate(0deg)' }, { transform: `rotate(${back ? -360 : 360}deg)` }], { duration: 500, easing: E });
    setMoving(true);
    const f0 = fRef.current, a = list.animate(null, { duration: 720, easing: mxT(root, 'ckp-ease', E), fill: 'forwards' });
    run.current = a;
    let raf = 0;
    const step = () => { if (run.current !== a) return; const p = a.effect?.getComputedTiming().progress; setF(f0 + (n - f0) * (p ?? 1)); if (a.playState !== 'finished') raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    a.finished.then(() => { if (run.current !== a) return; run.current = null; a.cancel(); setF(n); setLanded(n); setMoving(false); }, () => {});
    return () => cancelAnimationFrame(raf);
  }, [n]);
  useEffect(() => () => run.current?.cancel(), []);

  // the rail runs from the first mark to the session's start; the line from the start up to f, whatever the rows hold open
  useIsoLayoutEffect(() => {
    const list = listRef.current; if (!list) return;
    const mid = (m: HTMLElement) => (m.parentElement!.parentElement as HTMLElement).offsetTop + m.offsetTop + m.offsetHeight / 2;
    const fit = () => {
      const ys = [...list.querySelectorAll<HTMLElement>('.dm-ckp-mk')].map(mid); if (ys.length < 2) return;
      const v = fRef.current, j = Math.min(ys.length - 2, Math.floor(v)), y = ys[j] + (ys[j + 1] - ys[j]) * (v - j), a = ys[0], z = ys[ys.length - 1];
      list.style.setProperty('--dm-ckp-t', a + 'px'); list.style.setProperty('--dm-ckp-h', (z - a) + 'px');
      list.style.setProperty('--dm-ckp-ft', y + 'px'); list.style.setProperty('--dm-ckp-fh', (z - y) + 'px');
    };
    fit();
    if (typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(fit); ro.observe(list);
    return () => ro.disconnect();
  }, [f, N]);

  // where the line stops: Now fades in, and under it what was undone, counting up; Redo comes in with the first rewind
  const [sc, setSc] = useState(1), first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const root = box.current;
    if (reduce || !root) { setSc(1); return; }
    tagRef.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: mxT(root, 't', 450), easing: mxT(root, 'ease', 'ease') });
    if (!landed) return;
    const T = mxT(root, 't', 450), t0 = performance.now(); let raf = 0;
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / T); setSc(1 - Math.pow(1 - p, 3)); if (p < 1) raf = requestAnimationFrame(tick); };
    setSc(0); raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [landed]);
  const hadRedo = useRef(landed > 0);
  useIsoLayoutEffect(() => { if (landed > 0 && !hadRedo.current && redoRef.current) mxIn([redoRef.current], { y: 0 }); hadRedo.current = landed > 0; }, [landed]);

  // read out to screen readers as it happens
  const [said, setSaid] = useState(''), told = useRef(true);
  useEffect(() => { if (told.current) { told.current = false; return; } setSaid(n ? `Rewound ${many(n, 'change')}. ${many(filesOf(checkpoints, n), 'file')} restored.` : 'Every change is back.'); }, [n]);

  const fileCount = filesOf(checkpoints, landed);
  const status = (i: number) => (
    <div className={cx('dm-ckp-sf', i === landed && landed > 0 && !moving && 'dm-on')}>
      <div><span className="dm-ckp-st">{i === landed && landed > 0 ? `${many(Math.round(landed * sc), 'change')} undone · ${many(Math.round(fileCount * sc), 'file')} restored` : ''}</span></div>
    </div>
  );
  const tag = (i: number) => i === landed ? <span ref={tagRef} className={cx('dm-tag dm-ckp-nw', moving && 'dm-out')}>Now</span> : null;

  const row = (x: Checkpoint, i: number) => {
    // a change is undone once the line's head has passed its mark; its lines count back to 0 as the head travels on
    const un = f > i + .02, g = Math.max(0, Math.min(1, f - i)), lun = i < landed;
    const name = (lun ? 'Redo to here, ' : 'Rewind to before ') + x.title;
    return (
      <li key={String(x.id)} className={cx('dm-ckp-r', un && 'dm-un', lit === x.id && 'dm-hl', open === x.id && 'dm-open')} aria-current={i === n ? 'step' : undefined}
        onPointerUp={e => { if (e.pointerType === 'mouse' || (e.target as HTMLElement).closest('button')) return; setOpen(o => (o === x.id ? null : x.id)); }}>
        <div className="dm-ckp-l">
          <span className="dm-ckp-mk" aria-hidden="true"><i /></span>
          <span className="dm-ckp-w">
            <span className="dm-ckp-t">{x.title}</span>
            {tag(i)}
            <span className="dm-ckp-end">
              <Swap className="dm-ckp-ago">{un ? 'undone' : x.time}</Swap>
              <button type="button" className={cx('dm-pill dm-line dm-sm dm-ckp-go dm-mx-press', pressed === x.id && 'dm-dn')} aria-label={name}
                onClick={e => { setOpen(null); go(i < n ? i : i + 1); if (e.detail) e.currentTarget.blur(); }}>
                <span>{lun ? 'Redo' : 'Rewind'}<span className="dm-lg">{lun ? ' to here' : ' to before'}</span></span>
              </button>
            </span>
          </span>
        </div>
        <div className="dm-ckp-fd">
          <div>
            <ul className="dm-ckp-fs" aria-label="Files">
              {x.files.map(fl => {
                const a = Math.round(fl.add * (1 - g)), d = Math.round(fl.del * (1 - g));
                return (
                  <li key={fl.path} className={cx('dm-ckp-f', !a && !d && 'dm-z')}>
                    <span className="dm-ckp-p">{fl.path}</span>
                    <span className="dm-ckp-ok" aria-hidden="true"><Icon name="check" size="xs" /></span>
                    <span className="dm-ckp-a dm-num">+{a}</span><span className="dm-ckp-d dm-num">−{d}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        {status(i)}
      </li>
    );
  };

  return (
    <div data-dm="" ref={box} className={cx('dm-ckp dm-panel dm-growing dm-mx-grow', className)}>
      <div ref={inner} className="dm-grow">
        <div className="dm-ckp-h">
          <span className="dm-ckp-hi" aria-hidden="true">
            {icon === 'history'
              ? <svg className="dm-i dm-s" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4" /><path ref={handRef} className="dm-ckp-hand" d="M12 7.5V12l3 2" /></svg>
              : <Icon name={icon} />}
          </span>
          <div className="dm-ckp-ti"><b>{title}</b><Swap className="dm-muted dm-num dm-ckp-sum dm-mx-w">{landed ? `Rewound ${many(landed, 'change')}` : `${many(N, 'change')} this session`}</Swap></div>
          <button ref={redoRef} type="button" className={cx('dm-pill dm-ghost dm-sm dm-ckp-redo dm-mx-press', pressed === 'redo' && 'dm-dn')} aria-label="Redo every change" hidden={!landed}
            onClick={() => { const focused = redoRef.current === document.activeElement; go(0); if (focused) requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>('.dm-ckp-go')?.focus({ preventScroll: true })); }}>Redo</button>
        </div>
        <ol ref={listRef} className="dm-ckp-list dm-mx-glide" aria-label="Changes this session, newest first">
          <li className="dm-ckp-rail" role="none" aria-hidden="true" />
          <li className="dm-ckp-fill" role="none" aria-hidden="true" />
          {checkpoints.map((x, i) => row(x, i))}
          <li className="dm-ckp-s0" aria-current={n === N ? 'step' : undefined}>
            <div className="dm-ckp-l"><span className="dm-ckp-mk" aria-hidden="true"><i /></span><span className="dm-ckp-w"><span className="dm-ckp-t">{start}</span>{tag(N)}</span></div>
            {status(N)}
          </li>
        </ol>
        <span className="dm-ckp-sr" aria-live="polite">{said}</span>
      </div>
    </div>
  );
}
