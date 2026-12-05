'use client';
import { useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cx';
import { useControllable, useIsoLayoutEffect, useReducedMotion, useSeconds } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { avatarInk, enter, Fold, mxIn, mxOut, mxT, Spin, Swap, Tip, useGrow } from '../../lib/motion';
import { useHoverGlide } from '../../lib/glide';
import '../../designme.css';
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
type Gap = { id: string; group: InboxGroup; at: number; h: number; n: number };
type Move = { id: string; back: boolean; empties: boolean; swapped: boolean };
const sleep = (ms: number) => new Promise<void>(res => setTimeout(res, ms));
// a step ends when its animation does, or when its time is up if the page draws no frames, so a move never waits forever
const settle = (p: Promise<unknown>, ms: number) => Promise.race([p.then(() => {}, () => {}), sleep(ms + 80)]);
// a height that eases, clipped while it does; a closing one (`hold`) keeps its last frame until it is taken away
function easeH(el: HTMLElement, from: Keyframe, to: Keyframe, ms: number, ease: string, hold = false) {
  el.style.overflow = 'clip';
  const a = el.animate([from, to], { duration: ms, easing: ease, fill: hold ? 'forwards' : 'none' });
  return settle(a.finished, ms).then(() => { if (!hold) el.style.overflow = ''; });
}

/** Every agent run in one list, grouped as Needs you, Running and Done, with live clocks on the running ones. Approve
    starts a run that waits for you and Retry tries a failed one again; a run that changes group fades out of its place and
    into the top of its new group, never crossing another row. A click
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

  // a run that changes group leaves its place and arrives at the top of its new group, one move at a time, and never crosses
  // another row (a row that glided there drew its words over its neighbours' and hid a group's title on the way). It fades
  // out where it is; then the gap it left closes while a gap opens in its new group, together, on the library's ease: a group
  // it empties fades its title and folds away, and a group it brings back unfolds with its title fading in; as its gap opens
  // it fades and rises into it. Until its move starts, a run is drawn as it was, where it was. With reduced motion it moves
  // at once
  const [shown, setShown] = useState<Record<string, InboxGroup>>(() => Object.fromEntries(runs.map(r => [r.id, r.group])));
  const [gap, setGap] = useState<Gap | null>(null);
  const [turn, setTurn] = useState(0);
  const busy = useRef<Move | null>(null);
  const seen = useRef(new Map<string, { run: InboxRun; after: string | null }>());
  const groupOf = (r: InboxRun) => shown[r.id] ?? r.group;
  const waiting = new Set(runs.filter(r => groupOf(r) !== r.group).map(r => r.id));
  const view = GROUPS.map(([g]) => {
    const rows = runs.filter(r => groupOf(r) === g && !waiting.has(r.id));
    for (const r of runs) {
      if (groupOf(r) !== g || !waiting.has(r.id)) continue;
      const was = seen.current.get(r.id), i = was?.after ? rows.findIndex(x => x.id === was.after) + 1 : 0;
      rows.splice(i, 0, was?.run ?? r);
    }
    return rows;
  });
  view.forEach(rows => rows.forEach((r, i) => { if (!waiting.has(r.id)) seen.current.set(r.id, { run: r, after: i ? rows[i - 1].id : null }); }));
  const sig = runs.map(r => r.id + ':' + r.group).join();
  useEffect(() => {
    if (busy.current) return;
    const r = runs.find(x => shown[x.id] !== undefined && shown[x.id] !== x.group); if (!r) return;
    const from = shown[r.id], to = r.group, fi = GROUPS.findIndex(([g]) => g === from), ti = GROUPS.findIndex(([g]) => g === to);
    const el = list.current?.querySelector<HTMLElement>(`[data-k="${r.id}"]`);
    if (reduce || !el) { setShown(s => ({ ...s, [r.id]: to })); return; }
    const at = view[fi].findIndex(x => x.id === r.id), n = view[fi].length;
    busy.current = { id: r.id, back: !view[ti].length, empties: n === 1, swapped: false };
    void (async () => {
      el.classList.add('dm-mv');
      await settle(mxOut([el]), mxT(el, 't-out', 160));
      setGap({ id: r.id, group: from, at, h: el.getBoundingClientRect().height, n });
      setShown(s => ({ ...s, [r.id]: to }));
    })();
  }, [sig, shown, turn]); // eslint-disable-line react-hooks/exhaustive-deps
  useIsoLayoutEffect(() => {
    const m = busy.current, box = list.current; if (!gap || !m || m.swapped || m.id !== gap.id || !box) return;
    m.swapped = true;
    const el = box.querySelector<HTMLElement>(`[data-k="${m.id}"]`), sp = box.querySelector<HTMLElement>('.dm-aib-sp');
    const done = () => { busy.current = null; setTurn(t => t + 1); };
    if (!el || !sp) { setGap(null); done(); return; }
    // (out of sight, the run is already in its new group with its new words, still faded out)
    el.style.opacity = '0'; el.classList.add('dm-mv');
    const ms = mxT(box, 't', 450), ease = mxT(box, 'ease', 'ease'), steps: Promise<void>[] = [];
    if (m.back) {
      const sec = el.closest('section') as HTMLElement;
      steps.push(easeH(sec, { height: '0px' }, { height: sec.getBoundingClientRect().height + 'px' }, ms, ease)); void mxIn([sec.querySelector('.dm-aib-gh')]);
    } else {
      const cs = getComputedStyle(el);
      steps.push(easeH(el, { height: '0px', paddingTop: '0px', paddingBottom: '0px' }, { height: el.getBoundingClientRect().height + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom }, ms, ease));
    }
    if (m.empties) {
      const sec = sp.closest('section') as HTMLElement;
      void mxOut([sec.querySelector('.dm-aib-gh')]); steps.push(easeH(sec, { height: sec.getBoundingClientRect().height + 'px' }, { height: '0px' }, ms, ease, true));
    } else steps.push(easeH(sp, { height: gap.h + 'px' }, { height: '0px' }, ms, ease, true));
    const all = Promise.all(steps);
    void (async () => {
      // (it starts to arrive once its gap is nearly open, about half way on the ease, inside the gap's own clip)
      await Promise.race([all, sleep(ms * .5)]);
      el.style.opacity = ''; const arrived = settle(mxIn([el]), mxT(el, 't-in', 360));
      await all; setGap(null); await arrived; el.classList.remove('dm-mv'); done();
    })();
  }, [gap]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div data-dm="" ref={root} className={cx('dm-aib dm-panel dm-growing dm-mx-grow dm-mx-glide', className)}>
      <div ref={inner} className="dm-grow">
      <div className="dm-aib-h">
        {/* the head has a neutral mark in a tile, the column the agents' marks sit in; each group carries its own count */}
        <span className="dm-aib-hi" aria-hidden="true"><Icon name="mail" /></span>
        <b>{title}</b>
      </div>
      <div ref={list}>
        {GROUPS.map(([g, name], gi) => {
          const rows = view[gi], hole = gap && gap.group === g ? gap : null;
          // a group with nothing in it goes away (once the gap a run left in it has folded)
          if (!rows.length && !hole) return null;
          const items = rows.map(r => {
            const col = r.color ?? 'var(--dm-accent)', fail = g === 'needs' && !!r.failed;
            const detail = g === 'done' ? r.agent : r.detail ?? '';
            const isOpen = opened === r.id && !!r.more, toggle = () => { if (r.more) setOpened(isOpen ? null : r.id); };
            return (
              <div key={r.id} data-k={r.id} className={cx('dm-aib-i', fail && 'dm-fail', isOpen && 'dm-open')} role="listitem" inert={waiting.has(r.id) || undefined}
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
          });
          if (hole) items.splice(hole.at, 0, <div key="dm-gap" className="dm-aib-sp" style={{ height: hole.h }} aria-hidden="true" />);
          return (
            <section key={g} className="dm-aib-g" aria-label={name}>
              <div className="dm-aib-gh"><span>{name}</span><Swap className="dm-n">{String(rows.length || hole?.n || 0)}</Swap></div>
              <div className="dm-aib-gl" role="list">{items}</div>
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
