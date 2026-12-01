/* "Trace view loop": the square, steady video of Trace view (owner approved the key frames of lab/single-loops on 1 Dec).
   The page plays the real installed Trace view (r/core.json and r/trace-view.json) live, with its own spans, pace and slow
   flag. As lab/single-loops/make.js does, its preview story is taken out; in its place the showcase layer plays the same
   person, re-timed to the loop: the pointer rests on fetch_page's "slow" tag as it appears (the component's own tooltip
   shows, as the preview story shows it), presses it at 6.4 s, which opens the span through the row's own click handler,
   and closes the details with the details' own close button at 9.4 s. Then a blur back to frame 1.
   The pointer is the lab's arrow (pressing at .87), drawn in the showcase layer. The tooltip is the core's own: it is shown by
   the core (a pointerover on the tag), and drawn here at the component's scale, from the core tip's own text and state.
   The camera (one 1.3x push on fetch_page) is drawn by the page only as a preview: the capture films the stage unmoved at 2x
   (SC.film) and cuts each frame's camera box (SC.boxAt) itself, as the launch video does. Its held framing (PUSH.box) is
   fixed: fetch_page as the push lands, halfway to the card's centre, with the card kept 48px inside the frame through the
   whole push, as it grows (Summariser's rows, the details).
   Run: node lab/trace-view-loop/make.js   (writes index.html beside this script; edit this, not that) */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };

// the install's own run, with the single-loops cut: its preview story goes (the showcase layer below plays it, re-timed)
let tvJs = part('trace-view', '.js');
tvJs = swapIn(tvJs, /  \/\/ the preview's story[\s\S]*?\n  \}\);\n/, '', 'trace story');
const CSS = part('core', 'core.css') + '\n' + part('trace-view', '.css');
const CARD = part('trace-view', '.html').trim();

const page = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Trace view loop · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the Trace view square loop, about 10.6 s, Soft light, from the approved key frames (lab/single-loops). The real
     install (r/core.json, r/trace-view.json) plays live with its own run; its preview story is played by this page's
     showcase layer, re-timed (the pointer, its press, the tag's tooltip drawn at the component's scale). The camera here is
     a preview: the capture applies it from SC.boxAt.
     Lab only; nothing ships from here. Written by make.js beside this page: edit that, not this -->
<style>
@font-face{font-family:"Inter";font-weight:400;font-display:block;src:url(../../fonts/inter-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;font-display:block;src:url(../../fonts/inter-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:600;font-display:block;src:url(../../fonts/inter-latin-600-normal.woff2) format("woff2")}
${CSS}
/* the showcase page: a 1080x1080 stage on the plain light grey, scaled to fit the window when it is not being filmed */
html,body{margin:0;height:100%;overflow:hidden;background:#ebebeb}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
.sc-fit{position:absolute;left:0;top:0;width:1080px;height:1080px;transform-origin:0 0;overflow:hidden;background:#ebebeb}
.sc-cam{position:absolute;inset:0;transform-origin:0 0}
/* a layer is the whole stage (the blur works in its pixels); the component sits centred in it at the loop's base scale: its
   widest frame pushed in 1.3x keeps 48px each side (984 / (1.3 x 600)), as in the key frames */
.sc-l{position:absolute;inset:0}
.sc-c{position:absolute;left:540px;top:540px;width:600px;transform:translate(-50%,-50%) scale(var(--sc-b))}
.sc-c>[data-c]>.stage-in{max-width:none}
#b{opacity:0;visibility:hidden}
/* the core's tooltip is drawn by the showcase layer at the component's scale; the one on the page stays unseen */
body>.tip{visibility:hidden!important}
.sc-tip.tip{position:absolute;left:0;top:0;transform-origin:0 0;transition:none;white-space:nowrap}
/* the lab's arrow pointer; it presses to .87 */
.sc-ptr{position:absolute;left:0;top:0;width:20px;height:24px;fill:#111;stroke:#fff;stroke-width:1.4;stroke-linejoin:round;transform-origin:0 0;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25));opacity:0;pointer-events:none;overflow:visible}
</style>
</head>
<body>
<div class="sc-fit" id="fit"><div class="sc-cam" id="cam">
  <div class="sc-l" id="a"><div class="sc-c"></div></div>
  <div class="sc-l" id="b" aria-hidden="true"><div class="sc-c"></div></div>
</div></div>
<template id="tpl">${CARD}</template>
<script>${part('core', 'core.js')}
${tvJs}</script>
<script>
(() => {
  /* the loop, in seconds of the component's own time (it mounts at 0). The run streams from 0.6 s at one second of the run
     every 1.5 s: fetch_page passes 2 s at 5.28 s and ends at 5.97 s, and the run ends at 7.83 s */
  const L = 10.6, W = 1080, B = 984 / (1.3 * 600), M = 48;
  const PUSH = { z:1.3, in:3.9, hold:5.1, out:6.8, end:8.0, focus:'.trv-r[data-k="tool"]',
    // the held framing, in stage px (measured by make's capture from the run itself; see the comment at the top)
    box:__BOX__ };
  // the person: rests on the tag (tooltip), presses it, leaves; comes back to the details' close button, presses it, leaves
  const P = { a0:5.25, a1:5.6, press:6.4, l0:6.55, l1:6.95, b0:8.85, b1:9.25, close:9.4, m0:9.6, m1:10.0 };
  const BLUR = { t0:10.23, t1:10.57, a:14, b:10 };
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const CAM_EASE = bez(.45, 0, .25, 1), FADE = bez(.4, 0, .2, 1), CUR = bez(.4, .1, .2, 1), cl = u => Math.max(0, Math.min(1, u));
  const MANUAL = /[?&]manual/.test(location.search);
  const fit = document.getElementById('fit'), cam = document.getElementById('cam'), A = document.getElementById('a'), Bl = document.getElementById('b');
  const cA = A.firstElementChild, cB = Bl.firstElementChild;
  document.documentElement.style.setProperty('--sc-b', B);
  let card = null, t0 = 0, first = true, ptr = null, tipM = null, tipBy = null, did = {}, frozen = null;

  // the component, mounted as a card mounts on the site but without the entrance, so frame 1 is its settled start
  function mount(){
    if (card && card._c) card._c.stop();
    if (typeof hideTip === 'function') hideTip(true);
    cA.innerHTML = document.getElementById('tpl').innerHTML; card = cA.firstElementChild;
    DM.mount(card, true);
    if (ptr) ptr.remove(); if (tipM) tipM.remove();
    ptr = null; tipM = null; tipBy = null; did = {}; frozen = null; first = true;
    A.style.opacity = ''; A.style.filter = ''; A.style.visibility = '';
    Bl.style.opacity = ''; Bl.style.filter = ''; Bl.style.visibility = '';
  }
  // where things are, in stage pixels (unmoved by the preview camera)
  const k = () => fit.getBoundingClientRect().width / W;
  const rect = el => { const f = fit.getBoundingClientRect(), b = el.getBoundingClientRect(), s = k(), z = SC.zoom || 1, o = camBox;
    return { x:((b.left - f.left) / s) / z + o.x, y:((b.top - f.top) / s) / z + o.y, w:b.width / s / z, h:b.height / s / z }; };

  /* ---------- the camera: one flat transform; the zoom eases in log space about the fixed point of the two boxes ---------- */
  const FULL = { x:0, y:0, w:W };
  let camBox = FULL;
  // the held framing: the focus halfway to the card's centre, clamped so the card (its whole extent through the push, given
  // as ext) keeps 48px inside the frame
  function aim(ext){
    const z = PUSH.z, w = W / z, m = M / z, f = rect(card.querySelector(PUSH.focus)), panel = ext || rect(card.querySelector('.trv'));
    const fx = (f.x + f.w / 2 + panel.x + panel.w / 2) / 2, fy = (f.y + f.h / 2 + panel.y + panel.h / 2) / 2;
    let bx = fx - w / 2, by = fy - w / 2;
    if (panel.w <= w - 2 * m + .01) bx = Math.min(Math.max(bx, panel.x + panel.w + m - w), panel.x - m);
    if (panel.h <= w - 2 * m) by = Math.min(Math.max(by, panel.y + panel.h + m - w), panel.y - m);
    bx = Math.min(Math.max(bx, 0), W - w); by = Math.min(Math.max(by, 0), W - w);
    return { x:bx, y:by, w, focus:f, panel };
  }
  function boxAt(t, T){
    T = T || PUSH.box;
    if (!T || t < PUSH.in || t >= PUSH.end) return FULL;
    if (t >= PUSH.hold && t < PUSH.out) return { x:T.x, y:T.y, w:T.w };
    const inn = t < PUSH.hold, u = inn ? (t - PUSH.in) / (PUSH.hold - PUSH.in) : (t - PUSH.out) / (PUSH.end - PUSH.out), p = CAM_EASE(cl(u));
    const a = inn ? FULL : T, b = inn ? T : FULL, w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * p), q = (w - a.w) / (b.w - a.w);
    return { x:a.x + (b.x - a.x) * q, y:a.y + (b.y - a.y) * q, w };
  }
  function camera(t){
    const b = SC.film ? FULL : boxAt(t), z = W / b.w;
    camBox = b; SC.zoom = z;
    cam.style.transform = SC.film || z === 1 ? '' : 'translate(' + (-b.x * z) + 'px,' + (-b.y * z) + 'px) scale(' + z + ')';
  }

  /* ---------- the person: the lab's arrow, its press, and the component's own hover and clicks ---------- */
  const tagEl = () => card.querySelector('.trv-r[data-k="tool"] .trv-n .tag');
  const xEl = () => card.querySelector('.trv-x');
  // the arrow's tip on a target, as the key frames place it
  const spot = el => { const r = rect(el); return { x:r.x + Math.min(r.w, 60 * B) * .6, y:r.y + r.h * .45 }; };
  const off = (p, dx, dy) => ({ x:p.x + dx, y:p.y + dy });
  function person(t){
    if (!ptr){ ptr = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ptr.setAttribute('class', 'sc-ptr'); ptr.setAttribute('viewBox', '0 0 20 24'); ptr.setAttribute('aria-hidden', 'true'); ptr.innerHTML = '<path d="M2 1.5v18.2l4.6-4.4 3 7 3.1-1.3-3-6.9h6.4z"/>'; A.appendChild(ptr); }
    let p = null, op = 0, sc = 1;
    const tg = tagEl(), x = xEl();
    // the pointer follows its target while it travels and rests (a tooltip's trigger moves as the card grows); from its
    // press it stays where it pressed, and the card moves under it
    if (t >= P.a0 && t < P.l1 && tg){
      const at = t < P.press ? spot(tg) : (frozen = frozen || spot(tg)), from = off(at, 70, 64);
      if (t < P.a1){ const u = CUR(cl((t - P.a0) / (P.a1 - P.a0))); p = { x:from.x + (at.x - from.x) * u, y:from.y + (at.y - from.y) * u }; op = cl((t - P.a0) / .18); }
      else if (t < P.l0) { p = at; op = 1; }
      else { const u = CUR(cl((t - P.l0) / (P.l1 - P.l0))), to = off(at, 84, 70); p = { x:at.x + (to.x - at.x) * u, y:at.y + (to.y - at.y) * u }; op = 1 - FADE(cl((t - P.l0 - (P.l1 - P.l0) * .4) / ((P.l1 - P.l0) * .6))); }
      if (t >= P.press - .05 && t < P.press + .2) sc = press(t, P.press);
    }
    if (t >= P.a0 && t >= P.l1 && frozen && t < P.b0) frozen = null;
    if (t >= P.b0 && t < P.m1 && (x || frozen)){
      const at = t < P.close ? spot(x) : (frozen = frozen || spot(x)), from = off(at, 72, 66);
      if (t < P.b1){ const u = CUR(cl((t - P.b0) / (P.b1 - P.b0))); p = { x:from.x + (at.x - from.x) * u, y:from.y + (at.y - from.y) * u }; op = cl((t - P.b0) / .18); }
      else if (t < P.m0){ p = at; op = 1; }
      else { const u = CUR(cl((t - P.m0) / (P.m1 - P.m0))), to = off(at, 84, 70); p = { x:at.x + (to.x - at.x) * u, y:at.y + (to.y - at.y) * u }; op = 1 - FADE(cl((t - P.m0 - (P.m1 - P.m0) * .4) / ((P.m1 - P.m0) * .6))); }
      if (t >= P.close - .05 && t < P.close + .2) sc = press(t, P.close);
    }
    // the hover shows the tag's own tooltip (the core waits its usual 380ms); leaving takes it away
    if (!did.over && t >= P.a1 && tg){ did.over = 1; tg.dispatchEvent(new PointerEvent('pointerover', { bubbles:true })); }
    if (!did.tap && t >= P.press && tg){ did.tap = 1; tg.click(); }
    if (!did.out && t >= P.l0 && tg){ did.out = 1; tg.dispatchEvent(new PointerEvent('pointerout', { bubbles:true })); }
    if (!did.close && t >= P.close && x){ did.close = 1; x.click(); }
    if (!p || op <= 0){ ptr.style.opacity = 0; return; }
    ptr.style.opacity = op.toFixed(3);
    // the arrow's tip is at (2, 1.5) in its box, and it presses about its tip
    const s = B * sc;
    ptr.style.transform = 'translate(' + (p.x - 2 * s).toFixed(3) + 'px,' + (p.y - 1.5 * s).toFixed(3) + 'px) scale(' + s.toFixed(4) + ')';
  }
  // the press: down to .87 in 50ms, held, back up in 80ms; the control answers on the press frame
  function press(t, at){ const d = t - at; if (d < -.05) return 1; if (d < 0) return 1 - .13 * FADE((d + .05) / .05); if (d < .07) return .87; return .87 + .13 * FADE(cl((d - .07) / .08)); }
  // the core's tooltip, drawn at the component's scale above its trigger, with the core tip's own words, fade and lift
  function tooltip(){
    const real = document.querySelector('body>.tip');
    if (real && tipFor) tipBy = tipFor;
    const on = real && tipBy && tipBy.isConnected && card.contains(tipBy) && (real.classList.contains('show') || parseFloat(getComputedStyle(real).opacity) > 0);
    if (!on){ if (tipM) tipM.style.opacity = 0; return; }
    if (!tipM){ tipM = document.createElement('div'); tipM.className = 'tip sc-tip'; tipM.setAttribute('aria-hidden', 'true'); A.appendChild(tipM); }
    if (tipM.innerHTML !== real.innerHTML) tipM.innerHTML = real.innerHTML;
    const cs = getComputedStyle(real), r = rect(tipBy), w = tipM.offsetWidth, h = tipM.offsetHeight;
    const bl = /blur\\(([\\d.]+)px\\)/.exec(cs.filter);
    tipM.style.opacity = cs.opacity; tipM.style.filter = bl ? 'blur(' + (parseFloat(bl[1]) * B).toFixed(3) + 'px)' : 'none';
    tipM.style.transform = 'translate(' + (r.x + r.w / 2 - w * B / 2).toFixed(3) + 'px,' + (r.y - (h + 8) * B).toFixed(3) + 'px) scale(' + B.toFixed(4) + ') ' + (cs.transform === 'none' ? '' : cs.transform);
  }
  // the seam: the finished run blurs out as frame 1 sharpens in, in the same place
  function seam(t){
    const u = cl((t - BLUR.t0) / (BLUR.t1 - BLUR.t0)), a = FADE(cl(u / .7)), b = FADE(cl((u - .3) / .7));
    if (u <= 0){ A.style.opacity = A.style.filter = ''; A.style.visibility = ''; Bl.style.visibility = 'hidden'; return; }
    A.style.visibility = a >= 1 ? 'hidden' : ''; A.style.opacity = (1 - a).toFixed(4); A.style.filter = 'blur(' + (BLUR.a * a).toFixed(2) + 'px)';
    Bl.style.visibility = 'visible'; Bl.style.opacity = b.toFixed(4); Bl.style.filter = b >= 1 ? '' : 'blur(' + (BLUR.b * (1 - b)).toFixed(2) + 'px)';
  }

  // the layer drawn over the component, once the component has drawn this frame (the capture calls it after each frame)
  // (under the capture's virtual clock, what this layer set off this frame, a press's transitions or the tooltip's fade, is
  // put on that clock at once, so it never runs on in real time while the frame is being filmed)
  function post(){ const t = SC.t; camera(t); person(t); tooltip(); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    if (t >= L && !SC.film){ t0 = now; t = 0; mount(); }
    // frame 1 is kept as it first draws, for the seam to come back to
    if (first){ cB.innerHTML = cA.innerHTML; first = false; }
    SC.t = t;
    seam(t); camera(t);
    if (!SC.film) post();
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth, innerHeight) / W; fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - W * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, zoom:1, L, B, PUSH, P, BLUR, t:0,
    // ?manual (the capture script): the loop starts when SC.go() is called, on an exact frame of the virtual clock
    go(){ size(); mount(); t0 = performance.now(); requestAnimationFrame(tick); return t0; },
    post, aim:ext => aim(ext), boxAt:(t, T) => boxAt(t, T), rect:sel => rect(card.querySelector(sel)),
    state(){ const q = s => card.querySelector(s), rows = [...card.querySelectorAll('.trv-r')].filter(r => !r.hidden);
      return { m:q('.trv-st').textContent, n:rows.length + (q('.trv-r.slow') ? ' slow' : '') + (q('.trv-r[aria-expanded="true"]') ? ' open' : '') + ' ' + q('.trv-tot').textContent.slice(0, 3) + ' ' + (q('.trv-tt') || {}).textContent,
        h:Math.round(q('.trv').getBoundingClientRect().height * 100) / 100, r:rect(q('.trv')), tip:!!(tipM && +tipM.style.opacity > 0) }; } };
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
// the held framing, from a run of this page on the virtual clock (its capture's measure pass): fetch_page's row centre at
// 5.1 s (y 646.6), the card's extent from 3.9 s to 8.0 s (x 161.5-918.5, y 208.9-871.1), into aim() above
const BOX = process.env.BOX || '{ x:124.615, y:172.012, w:830.769 }';
fs.writeFileSync(path.join(__dirname, 'index.html'), page.replace('__BOX__', BOX));
console.log('wrote', path.join(__dirname, 'index.html'), (page.length / 1024).toFixed(0) + ' KB', 'box', BOX);
