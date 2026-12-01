/* The page shell of this batch of square clips (lab/clips/thinking, command-palette and segmented-control each keep the same
   copy, so each folder builds on its own). build(cfg) writes cfg.dir/index.html: the real install (r/core.json and
   r/<id>.json) at its natural size, centred on a square stage of the plain light grey (the dark theme's page colour with
   ?theme=dark), and the showcase layer over it:
   - the scale: nothing on the page is scaled. The stage is S = 1080 / B CSS px square, and the capture films it at a device
     pixel ratio of 2160 / S (2x the video's 1080), so the component is B times its library size in the video while its own
     motion pieces (reflow()'s glides measure the page and move the rows in CSS px) stay exact. Previewing, the stage shows
     at its natural size in the middle of the window (zoom the browser to see it bigger);
   - the clock: the component mounts PRE before frame 0 and sits at its start until then;
   - the seam (cfg.SEAM): the next loop's component mounts PRE before the end, behind a short blur back, so the last frame is
     frame 0 with every animation in phase; without a seam the component comes back to its start on its own;
   - the person (cfg.ACTS, cfg.HOME): the lab's arrow, which turns into the lab's hand over anything clickable, on eased arcs, pressing at
     .87 with a real click (its pointerdown first, so no focus ring shows); keys and typing, each on its frame;
   - the centring: previewing, the component sits centred in the stage as it grows (as on the site). Filmed (SC.film), it
     hangs from a fixed top on a taller stage and the capture's camera box (SC.boxAt) keeps its centre on the frame's centre
     at sub-pixel precision (film.py), so its words never step a pixel at a time as it eases to a new height. The two read
     the same: nothing else is on the plain background.
   Lab only; nothing ships from here. */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../../..');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };
// the filmed stage, in video px: the component's top at the middle of the square, on a stage FH tall, so its centre (that
// top plus half its height) stays in the band the camera box can cut a square from
const FH = 1640;

function build(c){
  const S = 2 * Math.round(540 / c.B), FS = Math.ceil(FH * S / 1080), H = S / 2;
  const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
  const PTR = `<div class="sc-ptr" id="ptr" aria-hidden="true"><svg class="sc-arrow" width="28" height="28" viewBox="0 0 28 28"><path d="M6 3.5v18.2l4.4-4.2 2.8 6.6 3.1-1.3-2.8-6.5h6.1z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><svg class="sc-hand" width="28" height="28" viewBox="0 0 28 28"><path d="M10.2 13.2V5.6a1.7 1.7 0 0 1 3.4 0v6.1-1.4a1.7 1.7 0 0 1 3.4 0v1.6-.9a1.7 1.7 0 0 1 3.4 0v1.5a1.6 1.6 0 0 1 3.1.6v5.3c0 3.7-2.6 6.4-6.3 6.4h-1.6c-2.2 0-3.6-.9-4.8-2.5l-3.9-5.4a1.7 1.7 0 0 1 2.6-2.2z" fill="#fff" stroke="#0a0a0a" stroke-width="1.4" stroke-linejoin="round"/><path d="M13.6 12v4.2M17 12.4v3.8M20.4 13v3.2" stroke="#0a0a0a" stroke-width="1.2" stroke-linecap="round"/></svg></div>`;
  const page = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${c.NAME} clip · Designme.dev lab</title>
<link rel="icon" href="../../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the ${c.NAME} square clip, ${c.L} s, Soft light (or ?theme=dark). The real install (r/core.json, r/${c.ID}.json)
     plays live; its story is trimmed or re-timed for the clip here only (see make.js). Lab only; nothing ships from here.
     Written by make.js and shell.js beside this page: edit those, not this -->
<script>if (/[?&]theme=dark/.test(location.search)) document.documentElement.dataset.theme = 'dark';</script>
<style>
${FONTS}
${part('core', 'core.css')}
${part(c.ID, '.css')}
/* the showcase page: an S px square stage on the plain light grey (the dark theme's page colour in dark) */
html,body{margin:0;height:100%;overflow:hidden;background:#ebebeb}
html[data-theme="dark"],html[data-theme="dark"] body{background:var(--dm-page)}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
.sc-fit{position:absolute;left:0;top:0;width:${S}px;height:${S}px;overflow:hidden;background:#ebebeb}
html[data-theme="dark"] .sc-fit{background:var(--dm-page)}
.sc-cam{position:absolute;inset:0}
/* a layer is the whole stage (the blur works in its pixels); the component sits centred in it, unscaled */
.sc-l{position:absolute;inset:0}
.sc-c{position:absolute;left:${H}px;top:${H}px;width:${c.WIDTH}px;transform:translate(-50%,-50%)}
.sc-c>[data-c]>.stage-in{max-width:none}
.sc-l.sc-next{opacity:0;visibility:hidden}
/* filmed: the taller stage, the component hanging from its top (the capture's camera keeps it centred) */
.sc-film .sc-fit{height:${FS}px}
.sc-film .sc-c{transform:translate(-50%,0)}
/* the core's tooltip stays unseen (the clip shows none) */
body>.tip{visibility:hidden!important}
/* the lab's arrow and hand (the arrow turns into the hand over anything clickable); it presses to .87 */
.sc-ptr{position:absolute;left:0;top:0;width:28px;height:28px;transform-origin:0 0;pointer-events:none;opacity:0;z-index:10;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.22))}
.sc-ptr svg{position:absolute;left:0;top:0;overflow:visible}
.sc-ptr .sc-hand{display:none}
.sc-ptr.sc-h .sc-hand{display:block}.sc-ptr.sc-h .sc-arrow{display:none}
</style>
</head>
<body>
<div class="sc-fit" id="fit"><div class="sc-cam" id="cam">
  <div class="sc-l" id="l1"><div class="sc-c"></div></div>
  <div class="sc-l sc-next" id="l2" aria-hidden="true"><div class="sc-c"></div></div>
  ${PTR}
</div></div>
<template id="tpl">${part(c.ID, '.html').trim()}</template>
<script>${part('core', 'core.js')}
${c.js}</script>
<script>
(() => {
  /* the clip, in seconds of the video: the component mounts PRE before frame 0 and sits at its start until then; the next
     loop's component mounts PRE before the end, behind the blur back, so the last frame is frame 0 */
  // (S: the stage's side in CSS px; the video is 1080 px, so B = 1080 / S; the blurs are given in video px)
  const L = ${c.L}, PRE = ${c.PRE}, SEAM = ${JSON.stringify(c.SEAM || null)}, W = ${S}, B = 1080 / W, FS = ${FS}, BLUR = { a:14 / B, b:10 / B };
  const ACTS = ${JSON.stringify(c.ACTS || [])}, HOME = ${JSON.stringify(c.HOME || null)}, SIG = ${c.SIG};
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const CUR = bez(.4, .1, .2, 1), FADE = bez(.4, 0, .2, 1), cl = u => Math.max(0, Math.min(1, u));
  const MANUAL = /[?&]manual/.test(location.search);
  const fit = document.getElementById('fit'), ptr = document.getElementById('ptr');
  let cur = document.getElementById('l1'), nxt = document.getElementById('l2'), card = null, card2 = null, t0 = 0, mounted2 = false;
  let P = null, mi = -1, done = new Set(), hand = false, pend = null;

  // the component, mounted as a card mounts on the site but without the entrance, so its first frame is its settled start
  function mount(layer){
    const host = layer.firstElementChild, old = host.firstElementChild;
    if (old && old._c) old._c.stop();
    host.innerHTML = document.getElementById('tpl').innerHTML;
    const k = host.firstElementChild; DM.mount(k, true); return k;
  }
  // where things are, in stage px (the stage itself is never moved)
  const k = () => fit.getBoundingClientRect().width / W;
  const rect = el => { const f = fit.getBoundingClientRect(), b = el.getBoundingClientRect(), s = k(); return { x:(b.left - f.left) / s, y:(b.top - f.top) / s, w:b.width / s, h:b.height / s }; };
  const q = s => card && card.querySelector(s);

  /* ---------- the camera: filmed, the box that puts the component's centre on the frame's centre (through the seam, the
     centre eases from the finished run's to the next loop's) ---------- */
  const mid = layer => { const r = rect(layer.firstElementChild); return r.y + r.h / 2; };
  function camY(t){
    if (!SC.film) return 0;
    let y = mid(cur);
    if (SEAM && t >= SEAM.t0 && card2) y += (mid(nxt) - y) * FADE(cl((t - SEAM.t0) / (SEAM.t1 - SEAM.t0)));
    return y - W / 2;
  }

  /* ---------- the person: the pointer's glides and presses, keys and typing (ACTS, in seconds of the clip) ---------- */
  // where the pointer's tip goes on a target (fx, fy: a share of its box)
  const spot = a => { const el = q(a.to); if (!el || !el.getClientRects().length) return null; const r = rect(el); return { x:r.x + r.w * (a.fx ?? .5), y:r.y + r.h * (a.fy ?? .55) }; };
  // the press: down to .87 in 33ms, held, back up in 50ms; the control answers on the press frame
  const pressAt = (t, at) => { const d = t - at; if (d < 0) return 1; if (d < .033) return 1 - .13 * d / .033; if (d < .063) return .87; if (d < .113) return .87 + .13 * FADE((d - .063) / .05); return 1; };
  const ev = (el, type) => el && el.dispatchEvent(new PointerEvent(type, { bubbles:true, cancelable:true, composed:true, pointerType:'mouse', isPrimary:true }));
  const keyOn = (el, key) => el && el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles:true, cancelable:true }));
  // what the person does: keys, typing and presses, each once, at the start of its frame (filmed, before the frame's clock
  // step, so the component answers in that same frame: its timers, frames and resize observers all see it)
  function acts(t){
    ACTS.forEach((a, i) => {
      if (t < (a.press ?? a.t) - 1e-6 || done.has('k' + i)) return;
      if (a.d != null && a.press == null) return;
      done.add('k' + i); const f = q(a.on || a.to);
      if (a.key) keyOn(f, a.key);
      if (a.type != null){ f.value = a.type; f.dispatchEvent(new Event('input', { bubbles:true })); }
      // the press: a real click on the control, with its pointerdown first (so the core keeps the focus ring off a control
      // pressed with a pointer); from then the pointer stays where it pressed, on the control, wherever it goes
      if (a.press != null && f){ const r = rect(f), at = P || a.last || spot(a); a.rel = { el:f, dx:at.x - r.x, dy:at.y - r.y }; ev(f, 'pointerdown'); f.click(); ev(f, 'pointerup'); }
    });
  }
  function person(t){
    const moves = ACTS.filter(a => a.d != null);
    if (!moves.length){ ptr.style.opacity = 0; return; }
    // the pointer's home (HOME: a place beside a control, or in the frame): it rests there before the first move, and a move
    // marked home brings it back
    const home = () => { if (HOME.to){ const r = rect(q(HOME.to)); return { x:r.x + r.w / 2 + HOME.dx, y:r.y + r.h / 2 + HOME.dy }; } return { x:HOME.x, y:HOME.y + camY(t) }; };
    let j = -1; for (let i = 0; i < moves.length; i++) if (moves[i].t <= t + 1e-6) j = i;
    if (j !== mi){ mi = j; if (j >= 0) moves[j].from = P ? { x:P.x, y:P.y } : null; }
    if (j < 0) P = home();
    else {
      const m = moves[j], u = cl((t - m.t) / m.d), e = CUR(u);
      const dest = m.home ? home() : (m.pin || spot(m) || m.last); m.last = dest;
      const from = m.from || dest, dx = dest.x - from.x, dy = dest.y - from.y, n = Math.hypot(dx, dy) || 1, a = .1 * n;
      // a shallow arc, bowing upward
      let cp = { x:(from.x + dest.x) / 2 - dy / n * a, y:(from.y + dest.y) / 2 + dx / n * a };
      if (cp.y > (from.y + dest.y) / 2) cp = { x:from.x + dest.x - cp.x, y:from.y + dest.y - cp.y };
      P = { x:(1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * cp.x + e * e * dest.x, y:(1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * cp.y + e * e * dest.y };
      if (m.rel && m.rel.el.isConnected){ const r = rect(m.rel.el); P = { x:r.x + m.rel.dx, y:r.y + m.rel.dy }; m.pin = P; }
    }
    let s = 1; moves.forEach(m => { if (m.press != null) s = Math.min(s, pressAt(t, m.press)); });
    ptr.style.opacity = 1;
    // the hand over anything that takes a click, the arrow elsewhere (a shape held for under 0.1 s is never shown)
    const f = fit.getBoundingClientRect(), z = k();
    let h = false;
    for (let el = document.elementFromPoint(f.left + P.x * z, f.top + P.y * z); el && el.nodeType === 1; el = el.parentElement){ if (el === ptr || ptr.contains(el)) continue; if (getComputedStyle(el).cursor === 'pointer' || el.matches('button,a[href]')){ h = true; break; } }
    if (h === hand) pend = null; else if (!pend || pend.h !== h) pend = { h, t }; else if (t - pend.t >= .1){ hand = h; pend = null; }
    ptr.classList.toggle('sc-h', hand);
    // the arrow's tip is at (6, 3.5) in its box, the hand's fingertip at (12, 4); it presses about that point
    const hx = hand ? 12 : 6, hy = hand ? 4 : 3.5, sz = s;
    ptr.style.transform = 'translate(' + (P.x - hx * sz).toFixed(3) + 'px,' + (P.y - hy * sz).toFixed(3) + 'px) scale(' + sz.toFixed(4) + ')';
  }

  // the seam: the finished run blurs out as the next loop's frame 0 sharpens in, in the same place
  function seam(t){
    if (!SEAM || t < SEAM.t0){ cur.style.opacity = cur.style.filter = ''; nxt.style.visibility = 'hidden'; nxt.style.opacity = 0; return; }
    const u = cl((t - SEAM.t0) / (SEAM.t1 - SEAM.t0)), a = FADE(cl(u / .7)), b = FADE(cl((u - .3) / .7));
    cur.style.opacity = (1 - a).toFixed(4); cur.style.filter = a > .001 ? 'blur(' + (BLUR.a * a).toFixed(3) + 'px)' : '';
    nxt.style.visibility = 'visible'; nxt.style.opacity = b.toFixed(4); nxt.style.filter = b >= 1 ? '' : 'blur(' + (BLUR.b * (1 - b)).toFixed(3) + 'px)';
  }
  function post(){ const t = SC.t; if (card) person(t); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    // (previewing, the loop goes round: the component mounted behind the blur back is the next loop's)
    if (t >= L && !SC.film){
      t0 += L * 1000; t -= L;
      if (SEAM){ const o = cur; cur = nxt; nxt = o; card = card2; card2 = null; const h = nxt.firstElementChild.firstElementChild; if (h && h._c) h._c.stop(); nxt.firstElementChild.innerHTML = ''; }
      cur.classList.remove('sc-next'); nxt.classList.add('sc-next'); cur.style.cssText = ''; nxt.style.cssText = '';
      mounted2 = false; mi = -1; done = new Set(); ACTS.forEach(a => { a.from = a.pin = a.last = a.rel = null; });
    }
    if (SEAM && !mounted2 && t >= L - PRE - 1e-6){ card2 = mount(nxt); mounted2 = true; }
    SC.t = t; seam(t);
    if (!SC.film){ acts(t); post(); }
    requestAnimationFrame(tick);
  }
  // (previewing, the stage sits in the middle of the window, unscaled)
  function size(){ fit.style.left = SC.film ? '' : Math.max(0, (innerWidth - W) / 2) + 'px'; fit.style.top = SC.film ? '' : Math.max(0, (innerHeight - W) / 2) + 'px'; }
  window.SC = { ready:false, film:false, L, PRE, SEAM, S:W, FS, t:0,
    // ?manual (the capture script): the component mounts when SC.go() is called, PRE before frame 0, on an exact frame of the
    // virtual clock; it returns frame 0's time
    go(){ document.documentElement.classList.toggle('sc-film', SC.film); size(); card = mount(cur); t0 = performance.now() + PRE * 1000; requestAnimationFrame(tick); return t0; },
    // (filmed: the person's acts for the frame the clock is about to step to)
    pre(ms){ if (card) acts((performance.now() + ms - t0) / 1000); },
    post, boxAt:t => ({ x:0, y:camY(t), w:W }),
    state(){ return { t:SC.t, sig:card ? SIG(card) + (P && +ptr.style.opacity > 0 ? ' ptr:' + (hand ? 'hand' : 'arrow') : '') : '', box:card ? rect(cur.firstElementChild) : null }; } };
  addEventListener('resize', size); size();
  Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready).then(() => {
    SC.ready = true;
    if (!MANUAL) SC.go();
  });
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(c.dir, 'index.html'), page);
  console.log('wrote', path.join(c.dir, 'index.html'), (page.length / 1024).toFixed(0) + ' KB');
}
module.exports = { build, part, swapIn };
