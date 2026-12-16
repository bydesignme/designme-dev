'use client';
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type Ref } from 'react';
import { cx } from '../../lib/cx';
import { useIsoLayoutEffect, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { avatarInk, Fold, mxIn, mxOut, mxT, Swap, SwapIcon, useGrow } from '../../lib/motion';
import '../../designme.css';
// a claim's source shows in Citation hover card's card
import '../citation-hover-card/citation-hover-card.css';
import './fact-check.css';

/** What the agent found: the claim holds up, holds up in part, or doesn't */
export type FactCheckStatus = 'supported' | 'partly' | 'unsupported';

/** Where the agent checked a claim */
export interface FactCheckSource {
  /** Where it comes from, like "Coldline field study" */
  name: string;
  /** One or two letters on its mark. Defaults to the name's first letter */
  mark?: string;
  /** The mark's fill: an avatar colour like 'var(--dm-av-p)', which brings its own ink, or a colour dark enough for white letters.
      Defaults to the blue avatar colour */
  color?: string;
  /** The page it read, shown in the claim's hover card */
  title?: string;
  /** The passage the verdict rests on, shown in the hover card. Wrap the part that matters in <mark> */
  quote?: ReactNode;
  /** Opens in a new tab from the hover card's link */
  href?: string;
}

/** What `check` resolves with for one claim */
export interface FactCheckResult {
  status: FactCheckStatus;
  /** The wording to put in the claim's place, for a claim that is partly supported or not supported. Without one, the claim
      can only be kept as written */
  suggestion?: string;
  source: FactCheckSource;
}

/** What a ref on FactCheck can do */
export interface FactCheckHandle {
  /** Opens the first flagged claim that is still open, as Review does */
  review: () => void;
  /** Puts back the words as they were and the flagged claims back in review, as Undo does */
  undo: () => void;
}

export interface FactCheckProps {
  /** The writing to check. A blank line starts a new paragraph */
  text: string;
  /** The claims to check, each written exactly as it is in `text`, in the order they appear */
  claims: string[];
  /** Checks one claim. It is called for one claim at a time, in order. A rejection leaves the claim unmarked and counted as
      not checked */
  check: (claim: string, index: number) => Promise<FactCheckResult>;
  /** Called with the whole text each time Accept puts a suggestion in (once its words are in) and when Undo puts them back */
  onChange?: (text: string) => void;
  /** The head's title. Defaults to "Fact check" */
  title?: string;
  /** Opens the review and undoes it from your code */
  ref?: Ref<FactCheckHandle>;
  className?: string;
}

type Piece = { t: string; after: number } | { c: number };
type Code = 's' | 'p' | 'u';
const CODE: Record<FactCheckStatus, Code> = { supported: 's', partly: 'p', unsupported: 'u' };
const WORD: Record<Code, string> = { s: 'Supported', p: 'Partly supported', u: 'Not supported' };
const VERDICT: Record<Code, string> = { s: 'Supports this claim', p: 'Partly supports this claim', u: 'Contradicts this claim' };
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const cap = (t: string) => t ? t[0].toUpperCase() + t.slice(1) : t;
// the words two versions of a claim share at the start and the end, and the words between that differ
function diff(a: string, b: string): [string, string, string, string] {
  const A = a.split(/(?<= )/), B = b.split(/(?<= )/); let i = 0, j = 0;
  while (i < A.length - 1 && i < B.length - 1 && A[i] === B[i]) i++;
  while (j < A.length - i - 1 && j < B.length - i - 1 && A[A.length - 1 - j] === B[B.length - 1 - j]) j++;
  return [A.slice(0, i).join(''), A.slice(i, A.length - j).join(''), B.slice(i, B.length - j).join(''), A.slice(A.length - j).join('')];
}
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The room a popover may open into: the window, cut by any box round the target that clips what spills out of it */
function roomOf(el: HTMLElement) {
  let top = 0, bottom = innerHeight;
  for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
    if (getComputedStyle(a).overflowY === 'visible') continue;
    const r = a.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom);
  }
  return { top, bottom };
}

/** the text as paragraphs of pieces: words, each knowing the claim before it, and claims. A claim not found where it should be
    is left out */
function parse(text: string, claims: string[]) {
  const found: number[] = [];
  let ci = 0, prev = -1;
  const paras = text.split(/\n\s*\n/).map(p => {
    const out: Piece[] = []; let rest = p;
    while (ci < claims.length) {
      const at = claims[ci] ? rest.indexOf(claims[ci]) : -1; if (at < 0) break;
      if (at) out.push({ t: rest.slice(0, at), after: prev });
      out.push({ c: ci }); found.push(ci); prev = ci;
      rest = rest.slice(at + claims[ci].length); ci++;
    }
    if (rest) out.push({ t: rest, after: prev });
    return out;
  });
  return { paras, found };
}

/** A fact check of a piece of writing: the agent reads it claim by claim, then only the doubtful claims are marked, and a person
    reviews them one at a time, accepting a suggested wording or keeping their own. */
export function FactCheck({ text, claims, check, onChange, title = 'Fact check', ref, className }: FactCheckProps) {
  // (the claims are compared by their words, so a new array with the same claims changes nothing)
  const ckey = claims.join('\u241e');
  const { paras, found } = useMemo(() => parse(text, claims), [text, ckey]); // eslint-disable-line react-hooks/exhaustive-deps
  const N = claims.length;
  const reduce = useReducedMotion();
  const [root, inner] = useGrow();
  const popEl = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), txt = useRef<HTMLDivElement>(null);
  const goEl = useRef<HTMLButtonElement>(null), undoEl = useRef<HTMLButtonElement>(null);
  const cl = useRef<(HTMLSpanElement | null)[]>([]);

  // the words each claim shows now, what the agent found for each (or 'error'), the claim being read (N once all are read), what
  // the person did with each flagged claim, the claim in review and the one whose suggestion the popover shows
  const [words, setWords] = useState<string[]>(claims);
  const [results, setResults] = useState<(FactCheckResult | 'error' | null)[]>(() => claims.map(() => null));
  const [reading, setReading] = useState(-1);
  const [res, setRes] = useState<('acc' | 'kept' | null)[]>(() => claims.map(() => null));
  const [cur, setCur] = useState(-1);
  const [shown, setShown] = useState(-1);
  const [typing, setTyping] = useState(0);
  const [fresh, setFresh] = useState<number[]>([]);
  const [gone, setGone] = useState<number[]>([]);
  // (while a claim's words change: the words it keeps before and after, and the ones that fold away between them)
  const [old, setOld] = useState<Record<number, [string, string, string]>>({});
  const [acted, setActed] = useState(false);
  const [say, setSay] = useState('');

  const checkRef = useRef(check), changeRef = useRef(onChange);
  useEffect(() => { checkRef.current = check; changeRef.current = onChange; });
  // timers the component starts, cleared when it unmounts or the text changes
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>()), gen = useRef(0);
  const later = (ms: number) => { const g = gen.current; return new Promise<boolean>(res => { const t = setTimeout(() => { timers.current.delete(t); res(g === gen.current); }, ms); timers.current.add(t); }); };
  useEffect(() => () => { gen.current++; timers.current.forEach(clearTimeout); }, []);

  // reading: one claim at a time, the sweep through its words while the agent checks it, then its dash turns grey
  useEffect(() => {
    const g = ++gen.current; timers.current.forEach(clearTimeout); timers.current.clear();
    setWords(claims); setResults(claims.map(() => null)); setRes(claims.map(() => null)); setReading(-1); setCur(-1); setShown(-1);
    setTyping(0); setFresh([]); setGone([]); setOld({}); setActed(false);
    (async () => {
      if (!await later(still() ? 0 : 700)) return;
      for (let i = 0; i < claims.length; i++) {
        if (!found.includes(i)) continue;
        setReading(i);
        const ms = still() ? 0 : 420 + claims[i].length * 9 + 80;
        const [r, ok] = await Promise.all([checkRef.current(claims[i], i).then(x => x, () => 'error' as const), later(ms)]);
        if (!ok || g !== gen.current) return;
        setResults(rs => rs.map((x, j) => j === i ? r : x));
      }
      if (!await later(still() ? 0 : 360)) return;
      setReading(claims.length);
    })();
  }, [text, ckey]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = reading >= N;
  const code = (i: number): Code | null => { const r = results[i]; return r && r !== 'error' ? CODE[r.status] : null; };
  const shownCode = (i: number) => res[i] === 'acc' ? 's' : code(i);
  // the flagged claims in the order they are reviewed: not supported first, then partly, each in reading order
  const order = done ? found.filter(i => code(i) === 'u').concat(found.filter(i => code(i) === 'p')) : [];
  const open = order.filter(i => !res[i]);
  const sup = found.filter(i => shownCode(i) === 's').length, kept = res.filter(x => x === 'kept').length, missed = found.filter(i => results[i] === 'error').length;
  const fin = done && !open.length && acted && !typing;
  const phase = !done ? 'read' : cur >= 0 ? 'review' : open.length ? 'result' : 'done';

  // the head's line: the count, or all supported with the tick once nothing is left; while the last words still type in it
  // keeps what it said, so it changes once
  const subNow = `${sup} of ${N} claims supported${kept ? ` · ${kept} kept` : ''}${missed ? ` · ${missed} not checked` : ''}`;
  const lastSub = useRef(subNow);
  if (!(typing && !open.length)) lastSub.current = fin && sup === N ? `All ${N} claims supported` : subNow;
  const allOk = fin && sup === N;

  // the full text with the words each claim shows now
  const full = (w: string[]) => paras.map(p => p.map(x => 't' in x ? x.t : w[x.c]).join('')).join('\n\n');
  const wordsRef = useRef(words); wordsRef.current = words;

  const wantFocus = useRef(false), h0 = useRef(0), toUndo = useRef(false);
  // where words being typed in will sit once typed (in the card's own px), and a line of text's box, its full line height tall
  const typed = useRef(new Map<number, { left: number; right: number; top: number; bottom: number }[]>());
  const lineBox = (r: DOMRect) => {
    const lh = (txt.current && parseFloat(getComputedStyle(txt.current).lineHeight)) || 24, d = Math.max(0, (lh - r.height) / 2);
    return { top: r.top - d, bottom: r.bottom + d, left: r.left, right: r.right };
  };
  // Accept: the old words fade, the new ones type in on the green tint, which fades to plain text after a moment
  async function retype(i: number, to: string) {
    setTyping(n => n + 1);
    const p = cl.current[i]?.closest('p') as HTMLElement | null;
    const put = (w: string) => setWords(ws => ws.map((x, j) => j === i ? w : x));
    if (!still()) {
      // (the paragraph takes its final height before the words change, so it moves once and not as each line fills:
      // measured on a hidden copy, so the text React renders is never touched)
      const e = cl.current[i];
      if (p && e) {
        const k = p.cloneNode(true) as HTMLElement, at = [...p.querySelectorAll('.dm-fck-c')].indexOf(e);
        Object.assign(k.style, { position: 'absolute', visibility: 'hidden', width: p.getBoundingClientRect().width + 'px', minHeight: '' });
        const ke = k.querySelectorAll('.dm-fck-c')[at]; if (ke) ke.textContent = to;
        p.after(k); p.style.minHeight = k.offsetHeight + 'px';
        // (where the new words will sit once typed: the popover keeps off them while they type in)
        const R = root.current, Rr = R?.getBoundingClientRect(), kk = Rr && R ? Rr.width / R.offsetWidth || 1 : 1, ke2 = k.querySelectorAll('.dm-fck-c')[at];
        if (R && Rr && ke2) {
          const pr = p.getBoundingClientRect(), kr = k.getBoundingClientRect(), dy = pr.top - kr.top, dx = pr.left - kr.left;
          typed.current.set(i, [...ke2.getClientRects()].map(q => { const b = lineBox(q); return { left: (b.left + dx - Rr.left) / kk, right: (b.right + dx - Rr.left) / kk, top: (b.top + dy - Rr.top) / kk, bottom: (b.bottom + dy - Rr.top) / kk }; }));
        }
        k.remove();
      }
      // (only the words that change fold away and type in: the words both share stay where they are)
      const [pre, was, now, suf] = diff(wordsRef.current[i], to);
      setOld(o => ({ ...o, [i]: [pre, was, suf] }));
      if (!await later(20)) return;
      setGone(g => [...g, i]);
      if (!await later(170)) return;
      setGone(g => g.filter(x => x !== i)); setOld(o => { const n = { ...o }; delete n[i]; return n; }); put(pre + suf); setFresh(f => [...f, i]);
      for (let n = 1; n <= now.length; n++) { put(pre + now.slice(0, n) + suf); if (!await later(22)) return; }
      if (p) p.style.minHeight = '';
    } else { put(to); setFresh(f => [...f, i]); }
    typed.current.delete(i);
    setTyping(n => n - 1);
    changeRef.current?.(full(wordsRef.current.map((x, j) => j === i ? to : x)));
    later(1200).then(ok => { if (ok) setFresh(f => f.filter(x => x !== i)); });
  }

  // review: the claim takes its status's tint and its suggestion floats beside it; moving on to another claim, the
  // old suggestion fades, and the popover glides there and eases to its new height as the new one fades in
  function show(i: number, focus = false) {
    hideSrc(true);
    wantFocus.current = focus || !!popEl.current?.contains(document.activeElement);
    const moving = cur >= 0 && cur !== i && !still();
    if (cur !== i) side.current = null;
    setCur(i);
    if (!moving) { h0.current = 0; setShown(i); return; }
    h0.current = popEl.current?.offsetHeight ?? 0;
    mxOut([popEl.current?.querySelector('.dm-fck-pi')], { ms: 80, y: 0 }).then(() => setShown(s => s === i ? s : i));
  }
  function close(focusBack = false) {
    const back = focusBack || !!popEl.current?.contains(document.activeElement);
    setCur(-1); at.current = null; side.current = null;
    // (while the last accepted words still type in, Undo isn't there yet: the focus goes to it when it comes)
    if (back) setTimeout(() => {
      const ok = (b: HTMLButtonElement | null) => b && !b.closest('[inert]') ? b : null, to = ok(goEl.current) || ok(undoEl.current);
      if (to) to.focus({ preventScroll: true }); else toUndo.current = true;
    });
  }
  // the next claim still open after this one, or the first; none left, the popover closes
  function onward(i: number, left: number[], focus: boolean) {
    if (!left.length) { close(focus); return; }
    show(left.find(x => order.indexOf(x) > order.indexOf(i)) ?? left[0], focus);
  }
  function accept(i: number, focus = false) {
    const r = results[i]; if (res[i] || !r || r === 'error' || !r.suggestion) return;
    setRes(rs => rs.map((x, j) => j === i ? 'acc' : x)); setActed(true);
    retype(i, r.suggestion);
    onward(i, open.filter(x => x !== i), focus);
  }
  function dismiss(i: number, focus = false) {
    if (res[i]) return;
    setRes(rs => rs.map((x, j) => j === i ? 'kept' : x)); setActed(true);
    onward(i, open.filter(x => x !== i), focus);
  }
  function review(focus = false) { if (done && open.length) show(open[0], focus); }
  function undo() {
    if (typing) return;
    setWords(claims); setRes(claims.map(() => null)); setFresh([]); setActed(false); setCur(-1);
    setTimeout(() => goEl.current?.focus({ preventScroll: true }));
    changeRef.current?.(full(claims));
  }
  useImperativeHandle(ref, () => ({ review: () => review(false), undo }));
  useEffect(() => {
    if (!fin || !toUndo.current) return;
    toUndo.current = false;
    const a = document.activeElement;
    if (!a || a === document.body || root.current?.contains(a)) undoEl.current?.focus({ preventScroll: true });
  }, [fin]); // eslint-disable-line react-hooks/exhaustive-deps

  // what is read out: the result once the check is in, and the end of the review
  useEffect(() => { if (done) setSay(`${subNow}. ${plural(open.length, 'claim')} to review.`); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (fin) setSay(sup === N ? `All ${N} claims supported` : `${subNow}`); }, [fin]); // eslint-disable-line react-hooks/exhaustive-deps

  // the suggestion floats over the card on its 16px column, below the claim's last line when it fits in the room it may open
  // into and above its first line when it doesn't (placePop's choice); the card keeps its height, and the popover may hang past
  // its edge, as menus do. It stays on the side it took while the words under it reflow, and keeps off words that are typing in
  const at = useRef<{ x: number; y: number } | null>(null), side = useRef<'down' | 'up' | null>(null);
  const place = (glide = true) => {
    const R = root.current, pop = popEl.current, e = cl.current[cur]; if (!R || !pop || !e || cur < 0) return;
    const Rr = R.getBoundingClientRect(), k = Rr.width / R.offsetWidth || 1, rs = [...e.getClientRects()];
    if (!rs.length) return;
    const first = lineBox(rs[0]), last = lineBox(rs[rs.length - 1]), W = pop.offsetWidth, H = pop.offsetHeight * k, gap = 6 * k;
    const room = roomOf(e), x = 16, left = Rr.left + x * k, right = left + W * k;
    type Side = 'down' | 'up';
    const box = (s: Side) => s === 'down' ? { top: last.bottom + gap, bottom: last.bottom + gap + H } : { top: first.top - gap - H, bottom: first.top - gap };
    const fits = (s: Side) => { const q = box(s); return q.top >= room.top + gap && q.bottom <= room.bottom - gap; };
    const covers = (s: Side) => {
      const q = box(s);
      for (const [j, t] of typed.current) { if (j === cur) continue; for (const r of t) if (r.left * k + Rr.left < right && r.right * k + Rr.left > left && r.top * k + Rr.top < q.bottom && r.bottom * k + Rr.top > q.top) return true; }
      return false;
    };
    const other = (s: Side): Side => s === 'down' ? 'up' : 'down';
    const pick = (): Side => fits('down') || !(fits('up') || first.top - room.top > room.bottom - last.bottom) ? 'down' : 'up';
    let sd: Side = side.current && fits(side.current) ? side.current : pick();
    if (covers(sd) && !covers(other(sd)) && (fits(other(sd)) || !fits(sd))) sd = other(sd);
    side.current = sd;
    const q = box(sd), y = Math.round((q.top - Rr.top) / k);
    pop.style.setProperty('--dm-origin', `${Math.round(Math.max(12, Math.min((rs[0].left - Rr.left) / k - x + 12, W - 12)))}px ${sd === 'down' ? '0' : '100%'}`);
    const was = at.current; at.current = { x, y };
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
    // moving to another claim, or the words under it reflowing, it glides there (the style's move: --dm-t on --dm-ease)
    if (was && glide && !still() && was.y !== y && typeof pop.animate === 'function')
      pop.animate([{ top: was.y + 'px' }, { top: y + 'px' }], { duration: mxT(R, 't', 340), easing: mxT(R, 'ease', 'ease') });
  };
  const placeRef = useRef(place); placeRef.current = place;
  useIsoLayoutEffect(() => {
    const pop = popEl.current; if (!pop || cur < 0 || shown !== cur) return;
    const first = !at.current;
    placeRef.current(!first);
    if (h0.current && typeof pop.animate === 'function') {
      const h1 = pop.offsetHeight;
      if (h1 !== h0.current) { pop.style.overflow = 'clip'; const a = pop.animate([{ height: h0.current + 'px' }, { height: h1 + 'px' }], { duration: mxT(pop, 't-in', 360), easing: mxT(pop, 'ease-spring', 'ease') }); a.onfinish = a.oncancel = () => { pop.style.overflow = ''; }; }
      mxIn([pop.querySelector('.dm-fck-pi')], { y: 0, step: 0 });
    }
    h0.current = 0;
    if (wantFocus.current) { wantFocus.current = false; pop.querySelector<HTMLElement>('.dm-fck-ok, .dm-fck-no')?.focus({ preventScroll: true }); }
  }, [cur, shown]);
  useEffect(() => {
    const t = txt.current; if (!t || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => { if (at.current) placeRef.current(); });
    ro.observe(t); return () => ro.disconnect();
  }, []);

  // a claim's source in Citation hover card's card: pointing at a checked claim (or focusing it, or tapping it) shows it, below the
  // claim when it fits in the window and above it when it doesn't, inside the card's width
  const [src, setSrc] = useState<{ i: number; n: number } | null>(null);
  const hT = useRef<ReturnType<typeof setTimeout>>(undefined), sT = useRef<ReturnType<typeof setTimeout>>(undefined), focusLink = useRef(false);
  const srcCur = useRef<number | null>(null);
  function showSrc(i: number) { clearTimeout(hT.current); if (srcCur.current === i) return; srcCur.current = i; setSrc(s => ({ i, n: (s?.n ?? 0) + 1 })); }
  function hideSrc(now = false) {
    clearTimeout(hT.current); clearTimeout(sT.current);
    const off = () => { srcCur.current = null; setSrc(null); };
    if (now) off(); else hT.current = setTimeout(off, 140);
  }
  const lastSrc = useRef(0); if (src) lastSrc.current = src.i;
  useIsoLayoutEffect(() => {
    const c = card.current, R = root.current, e = src ? cl.current[src.i] : null; if (!c || !R || !e) return;
    const Rr = R.getBoundingClientRect(), k = Rr.width / R.offsetWidth || 1, rs = e.getClientRects(), f = rs[0] || e.getBoundingClientRect(), l = rs[rs.length - 1] || f;
    const h = c.offsetHeight, below = innerHeight - l.bottom, above = f.top, up = below < h + 12 && (above >= h + 12 || above > below);
    const x = Math.max(0, Math.min((f.left - Rr.left) / k, R.offsetWidth - c.offsetWidth));
    c.style.left = x + 'px'; c.style.top = (up ? (f.top - Rr.top) / k - h - 6 : (l.bottom - Rr.top) / k + 6) + 'px';
    c.style.setProperty('--dm-origin', `${Math.round((f.left - Rr.left) / k - x + Math.min(f.width / k, 60) / 2)}px ${up ? '100%' : '0'}`);
    if (focusLink.current) { focusLink.current = false; c.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }); }
  }, [src]);

  // Escape closes the source or the suggestion and the focus goes back where it was; so does a press outside the card
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const R = root.current; if (e.key !== 'Escape' || !R || !(R.contains(document.activeElement) || R.matches(':hover'))) return;
      if (srcCur.current !== null) { const to = card.current?.contains(document.activeElement) ? cl.current[srcCur.current] : null; hideSrc(true); to?.focus({ preventScroll: true }); return; }
      if (popEl.current?.classList.contains('dm-show')) { e.preventDefault(); close(); }
    };
    const down = (e: PointerEvent) => {
      const t = e.target as Element, R = root.current; if (!R) return;
      if (!R.contains(t) && popEl.current?.classList.contains('dm-show')) close();
      if (srcCur.current !== null && !card.current?.contains(t) && !t.closest?.('.dm-fck-c')) hideSrc(true);
    };
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', down);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', down); clearTimeout(hT.current); clearTimeout(sT.current); };
  });

  // a flagged claim opens its suggestion; any other checked claim shows its source
  const act = (i: number, key: boolean) => {
    if (!done || code(i) === null && results[i] !== 'error') return;
    if ((code(i) === 'u' || code(i) === 'p') && !res[i]) { if (cur !== i) show(i, key); return; }
    if (cur === i || results[i] === 'error') return;
    focusLink.current = key; showSrc(i);
  };

  // the dashes take their colours one after another once the check is in
  const [stagger, setStagger] = useState(false);
  useEffect(() => { if (!done) return; setStagger(true); const t = setTimeout(() => setStagger(false), 600); return () => clearTimeout(t); }, [done]);
  const dash = (i: number) => !done ? (results[i] ? 'c' : undefined) : results[i] === 'error' ? 'c' : shownCode(i) ?? undefined;
  const counts = { s: 0, p: 0, u: 0 } as Record<Code, number>; found.forEach(i => { const c = shownCode(i); if (c) counts[c]++; });
  const meterLabel = !done ? `Checking ${N} claims` : [[counts.s, 'supported'], [counts.p, 'partly supported'], [counts.u, 'not supported']].filter(x => x[0]).map(x => x.join(' ')).join(', ');

  const claim = (i: number) => {
    const c = code(i), flag = done && (c === 'p' || c === 'u') && !res[i], on = reading >= i, sweeping = reading === i && !reduce;
    const desc = !done || (c === null && results[i] !== 'error') ? undefined : results[i] === 'error' ? 'Not checked'
      : res[i] === 'acc' ? 'Corrected. Show the source' : res[i] === 'kept' ? `${WORD[c!]}, kept as written. Show the source` : flag ? `${WORD[c!]}. Review the suggestion` : 'Supported. Show the source';
    return (
      <span key={'c' + i} ref={el => { cl.current[i] = el; }} data-f={flag ? c! : undefined}
        className={cx('dm-fck-g dm-fck-c', on && 'dm-on', sweeping && 'dm-rdg', cur === i && 'dm-at', fresh.includes(i) && 'dm-new', gone.includes(i) && 'dm-gone')}
        style={sweeping ? { '--dm-fck-sw': 420 + claims[i].length * 9 + 'ms' } as CSSProperties : undefined}
        tabIndex={done ? 0 : undefined} role={done ? 'button' : undefined} aria-description={desc}
        onClick={() => act(i, false)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(i, true); } }}
        onPointerEnter={e => { if (e.pointerType === 'touch' || !done || cur === i || (code(i) === null)) return; clearTimeout(sT.current); clearTimeout(hT.current); sT.current = setTimeout(() => showSrc(i), srcCur.current !== null ? 0 : 90); }}
        onPointerLeave={e => { if (e.pointerType === 'touch') return; clearTimeout(sT.current); hideSrc(); }}
        onFocus={() => { if (done && cur !== i && code(i) !== null && !flag) showSrc(i); }}
        onBlur={e => { if (!card.current?.contains(e.relatedTarget as Node)) hideSrc(); }}>{old[i] ? <>{old[i][0]}<span className="dm-fck-old">{old[i][1]}</span>{old[i][2]}</> : words[i]}</span>
    );
  };

  const sel = cur >= 0 ? cur : shown, r = sel >= 0 ? results[sel] : null, sg = r && r !== 'error' ? r : null;
  const oj = open.indexOf(sel);
  const so = src ? results[src.i] : results[lastSrc.current], ss = so && so !== 'error' ? so : null, sIdx = src ? src.i : lastSrc.current;
  const follow = (e: MouseEvent) => { if (!ss?.source.href) e.preventDefault(); };
  const mark = (s: FactCheckSource) => s.mark || s.name[0]?.toUpperCase() || '';
  const col = (s: FactCheckSource) => s.color || 'var(--dm-av-b)';

  return (
    <div data-dm="" ref={root} className={cx('dm-fck dm-panel dm-growing dm-mx-grow dm-mx-ic', !done && 'dm-rd', className)}>
      <div ref={inner} className="dm-grow">
        <div className="dm-fck-h">
          <SwapIcon id={allOk ? 'shield-ok' : 'shield'} className="dm-fck-hi"><Icon name={allOk ? 'shield-ok' : 'shield'} /></SwapIcon>
          <div className="dm-fck-ti">
            <b>{title}</b>
            <span className="dm-fck-st">{!done ? <span className="dm-shim">Checking {N} claims…</span> : <>{lastSub.current.startsWith('All') && <Icon name="ok" size="xs" />}<Swap>{lastSub.current}</Swap></>}</span>
          </div>
          <span className="dm-fck-r">
            <span className="dm-fck-m" role="img" aria-label={meterLabel} inert={fin}>{claims.map((_, i) => <i key={i} data-s={dash(i)} style={stagger ? { transitionDelay: i * 60 + 'ms' } : undefined} />)}</span>
            <button type="button" ref={undoEl} className="dm-pill dm-ghost dm-sm dm-fck-undo dm-mx-press" inert={!fin} onClick={undo}>Undo</button>
          </span>
        </div>
        <div ref={txt} className="dm-fck-tx">
          {paras.map((p, k) => <p key={k}>{p.map((x, j) => 't' in x ? <span key={j} className={cx('dm-fck-g', reading > x.after && 'dm-on')}>{x.t}</span> : claim(x.c))}</p>)}
        </div>
        <Fold open={phase === 'result' || phase === 'review'} className="dm-fck-ff">
          <div className="dm-fck-f">
            <span className="dm-fck-fn">{plural(Math.max(open.length, 1), 'claim')} to review</span>
            <button type="button" ref={goEl} className="dm-pill dm-primary dm-sm dm-fck-go dm-mx-press" onClick={e => review(e.nativeEvent.isTrusted && e.detail === 0)}>Review</button>
          </div>
        </Fold>
        <div ref={popEl} className={cx('dm-fck-pop dm-panel dm-mx-pop', cur >= 0 && shown >= 0 && 'dm-show')} data-s={sg ? CODE[sg.status] : undefined} role="dialog" aria-label={sg ? WORD[CODE[sg.status]] : 'Suggestion'} inert={cur < 0}>
          {sg && (
            <div className="dm-fck-pi">
              <div className="dm-fck-pb">
                <div className="dm-fck-pt">
                  <span className="dm-fck-ps">{WORD[CODE[sg.status]]}</span>
                  <span className="dm-fck-nav">
                    <button type="button" className="dm-ib dm-fck-pv" aria-label="Previous claim" disabled={oj <= 0} onClick={() => oj > 0 && show(open[oj - 1])}><Icon name="chev-l" size="xs" /></button>
                    <span className="dm-num">{order.indexOf(sel) + 1} of {order.length}</span>
                    <button type="button" className="dm-ib dm-fck-nx" aria-label="Next claim" disabled={oj < 0 || oj >= open.length - 1} onClick={() => oj >= 0 && oj < open.length - 1 && show(open[oj + 1])}><Icon name="chev-r" size="xs" /></button>
                  </span>
                </div>
                {sg.suggestion && <p className="dm-fck-sg">{cap(sg.suggestion)}</p>}
                <div className="dm-fck-by"><span className="dm-fck-fv" aria-hidden="true" style={{ background: col(sg.source), color: avatarInk(col(sg.source)) ?? '#fff' }}>{mark(sg.source)}</span><span>{sg.source.name}</span></div>
              </div>
              <div className="dm-fck-pf">
                {sg.suggestion && <button type="button" className="dm-pill dm-primary dm-sm dm-fck-ok" onClick={e => accept(sel, e.nativeEvent.isTrusted && e.detail === 0)}>Accept</button>}
                <button type="button" className="dm-pill dm-ghost dm-sm dm-fck-no dm-mx-press" onClick={e => dismiss(sel, e.nativeEvent.isTrusted && e.detail === 0)}>Dismiss</button>
              </div>
            </div>
          )}
        </div>
        <div ref={card} className={cx('dm-chx-card dm-panel dm-keep dm-mx-pop', src && ss && 'dm-show')} role="dialog" aria-label="Source"
          onPointerEnter={() => clearTimeout(hT.current)} onPointerLeave={e => { if (e.pointerType !== 'touch') hideSrc(); }}
          onBlur={e => { const t = e.relatedTarget as Node | null; if (srcCur.current !== null && !card.current?.contains(t) && t !== cl.current[srcCur.current]) hideSrc(); }}>
          {ss && (
            <div className="dm-chx-in">
              <div className="dm-chx-sh"><span className="dm-fv" style={{ background: col(ss.source), color: avatarInk(col(ss.source)) }}>{mark(ss.source)}</span><span>{ss.source.name}</span></div>
              {ss.source.title && <div className="dm-chx-t">{ss.source.title}</div>}
              {ss.source.quote && <div className="dm-chx-q">{ss.source.quote}</div>}
              <div className="dm-chx-f"><span>{res[sIdx] === 'acc' ? 'Supports the new wording' : VERDICT[CODE[ss.status]]}</span><a href={ss.source.href || '#'} target={ss.source.href ? '_blank' : undefined} rel="noreferrer" onClick={follow}>Open source <Icon name="ext" size="xs" /></a></div>
            </div>
          )}
        </div>
        <span className="dm-fck-sr" aria-live="polite">{say}</span>
      </div>
    </div>
  );
}

