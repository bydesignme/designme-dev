/* "Six reel" (owner, 1 Dec): one 1920x1200 video, 60 fps, of six components, as a shorter alternative to the launch reel. The
   owner turned down a split screen ("make it more dynamic moving between the components, should be constant movement and
   switch dark/light mode in the video, should be normal post, not side by side"), so:
   - the canvas: Agent lanes, Thinking, Live answer, Toast stack, Command palette and Segmented control sit live on one large
     canvas, on a loose ring of two rows (top row left to right, bottom row right to left), about 1080 px apart;
   - the camera is never parked: on each component it keeps a slow push towards what is acting (1.15-1.25x over its stretch),
     and between them it carries on into a quick 1 s travel (cubic-bezier(.61,0,.32,1), the motion spec's camera curve with
     its ends flattened so the travel takes up the push's own speed) that pulls out a little (0.8x) on the way;
   - light and dark: two stacked layers of the canvas, Soft light under Soft dark, play the same live components on one
     clock. Each travel turns the theme over with a soft wipe (a feathered edge, tilted a little) that sweeps in from the side
     the camera is heading to: light, dark, light, dark, light, dark, and back to light on Agent lanes;
   - the components are the real installs (r/core.json, r/<id>.json), each in its own frame at its normal size, playing its
     own demo story re-timed exactly as in its lab/clips page (the same patches and the same person's acts, copied here); the
     clip's window of each story plays as the camera reaches it. Nothing flies between them;
   - the loop: the camera's path is periodic and Agent lanes is mounted again, out of shot, so that the last frame meets
     frame 0.
   The capture (outside the repo, the clips' approved kit) films the canvas unmoved at a device pixel ratio of 5 on a virtual
   clock and applies the camera afterwards at sub-pixel precision; SC.boxAt(t) is the camera, track.json (written by the
   capture's measuring pass) the components' measured centres, which the camera follows as they grow.
   Run: node lab/six-reel/make.js   (writes index.html beside this script; edit this, not that). Lab only; nothing ships. */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };
const J = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');

/* ---------- the six, with their clips' re-timings (from lab/clips/<id>/make.js) ----------
   lead: how long before its clip's frame 0 the component mounts (its story time S0 for the stories played from their start;
   for the person-driven clips, a rest at the start state, as the clips' PRE). L: the clip's length. x, y: its place on the
   canvas (its centre). z: the camera's closest scale on it (video px per CSS px); fill: the share of the frame's height its
   tallest state so far may take (so a component that starts small, as Thinking and Live answer do, is seen close and the
   camera eases out as it grows); push: how far the camera pushes in over its
   stretch, f: where the push heads, from the component's centre (CSS px). top: where it hangs in its frame. */
const LEAD = 1.2;
const C = [
  { id:'agent-lanes', name:'Agent lanes', main:'.aln', w:440, top:250, L:3.8, lead:4.6, x:0, y:0, z:2.7, fill:.66, push:1.25, f:[0, 8],
    js:s => {
      s = swapIn(s, "await c.wait(1300); h.classList.add('shut')", "await c.wait(800); h.classList.add('shut')", 'hand-off hold');
      s = swapIn(s, "await c.wait(REDUCE ? 0 : 700); h.remove();", "await c.wait(REDUCE ? 0 : 450); h.remove();", 'hand-off close');
      return s;
    } },
  { id:'thinking', name:'Thinking', main:'.tk', w:420, top:250, L:3.75, lead:LEAD, x:1080, y:70, z:3.3, fill:.66, push:1.2, f:[0, 0],
    js:s => {
      s = swapIn(s, /  \/\/ the preview's story: once it has folded[\s\S]*?\n  \}\);\n/, '', 'story');
      s = swapIn(s, /  const S = \[[\s\S]*?\n  \];/, `  const S = [
    ['Open Pricing v4 in Figma', '6 frames', 500],
    ['Read the spacing tokens', 'tokens.css, 9 spacing values', 500],
    ['Measure the plan cards', 'Off the 8px grid', 500, { tip:'Pro has an 18px gap, Team 22px and Enterprise 13px' }],
    ['Check text contrast', 'All 14 text pairs pass AA', 500],
    ['Plan the fix', 'About 3 minutes of work', 500]
  ];`, 'steps');
      s = swapIn(s, '    await c.wait(600);\n    for', `    await c.wait(${Math.round(LEAD * 1000 + 150)});\n    for`, 'first wait');
      s = swapIn(s, 'await c.wait(2500); setOpen(false);', 'await c.wait(450); setOpen(false);', 'fold wait');
      return s;
    } },
  { id:'live-answer', name:'Live answer', main:'.lva', w:440, top:240, L:4, lead:.3, x:2140, y:-40, z:3.1, fill:.66, push:1.15, f:[0, 20],
    js:s => {
      s = swapIn(s, "await c.wait(55 + Math.random() * 45);", "await c.wait(Math.round((55 + ((++laK * .618034) % 1) * 45) * .65));", 'word rhythm');
      s = swapIn(s, "DM.def('live-answer', (r, c) => {", "DM.def('live-answer', (r, c) => {\n  let laK = 0;", 'rhythm seed');
      s = swapIn(s, "await c.wait(1300);", "await c.wait(800);", 'thinking');
      return s;
    } },
  { id:'toast-stack', name:'Toast stack', main:'.tsk', w:440, top:190, L:4, lead:7.3, x:2180, y:860, z:2.35, fill:.8, push:1.12, f:[0, 0],
    css:'.sc-c .hand{z-index:200}',
    js:s => {
      s = swapIn(s, "say:'Fixing 2 tests' }); await wait(1700);", "say:'Fixing 2 tests' }); await wait(800);", 'fix wait');
      s = swapIn(s, "onStop:stop, say:false }); await wait(200);", "onStop:stop, say:false }); await wait(140);", 'count tick');
      s = swapIn(s, "await s.until(() => P.d.status === 'success');\n    await s.beat(2);", "await s.until(() => P.d.status === 'success');\n    await s.beat(1);", 'swipe beat');
      return s;
    } },
  { id:'command-palette', name:'Command palette', main:'.cpl', w:440, top:230, L:3.75, lead:LEAD, x:1100, y:930, z:2.4, fill:.66, push:1.2, f:[0, -24],
    js:s => swapIn(s, /  \/\/ the preview's story: someone types "tok"[\s\S]*?\n  \}\);\n/, '', 'story'),
    acts:[
      { t:.45, on:'.cpl-q', type:'t' }, { t:.63, on:'.cpl-q', type:'to' }, { t:.81, on:'.cpl-q', type:'tok' },
      { t:1.35, on:'.cpl-q', key:'Enter' },
      { t:2.6, on:'.cpl-q', key:'Escape' }
    ] },
  { id:'segmented-control', name:'Segmented control', main:'.sgc', w:400, top:230, L:3.6, lead:LEAD, x:20, y:840, z:2.5, fill:.66, push:1.2, f:[0, -24],
    js:s => swapIn(s, /  \/\/ the preview's story, on a calm loop[\s\S]*?\n  \}\);\n/, '', 'story'),
    home:{ to:'.sgc-seg [data-v="cal"]', dx:58, dy:34 },
    acts:[
      { t:.3, d:.45, to:'.sgc-seg [data-v="list"]', press:.88 },
      { t:1.75, d:.35, to:'.sgc-seg [data-v="cal"]', press:2.22 },
      { t:2.9, d:.55, home:1 }
    ] }
];
// Soft light first, then each travel turns it over
const THEMES = ['light', 'dark', 'light', 'dark', 'light', 'dark'];

/* ---------- the timeline, in seconds of the video ----------
   Each clip's window [s, s + L] follows the last. The camera reaches a component 0.5 s into its window and leaves it 0.5 s
   before its end, so each 1 s travel covers the last half second of one clip and the first of the next. Frame 0 is just
   after the camera reaches Agent lanes; the video is one turn of the ring, T s. */
const TRAVEL = 1, IN = .5, OUT = .5, FPS = 60;
const S0A = -.6;
let s = S0A;
const stops = C.map((c, k) => { const o = { k, s, a:s + IN, d:s + c.L - OUT }; s += c.L; return o; });
const T = +(s - S0A).toFixed(6);
stops.push({ k:0, s:stops[0].s + T, a:stops[0].a + T, d:stops[0].d + T });
// mounts: each component once, out of shot, lead s before its window; Agent lanes again for the loop (the copy that is
// playing at the end of the video stands where the first stood at frame 0)
const mounts = C.map((c, k) => [k, +(stops[k].s - c.lead).toFixed(4)]);
mounts.push([0, +(stops[6].s - C[0].lead).toFixed(4)]);
const PREROLL = -Math.min(...mounts.map(m => m[1]));
// the wipes: during each travel, from the theme of the component it leaves to the theme of the next. The edge sweeps across
// the frame from the side the camera heads to, over the first two thirds of the travel, tilted a little (alternately)
const wipes = stops.slice(0, 6).map((o, j) => {
  const a = C[o.k], b = C[stops[j + 1].k], dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy), tilt = (j % 2 ? -1 : 1) * 14 * Math.PI / 180;
  const ux = dx / n, uy = dy / n;
  return { j, t0:o.d, t1:stops[j + 1].a, from:THEMES[o.k], to:THEMES[stops[j + 1].k], u0:.02, u1:.66,
    n:[ux * Math.cos(tilt) - uy * Math.sin(tilt), ux * Math.sin(tilt) + uy * Math.cos(tilt)] };
});

// the frames: each component in a frame of IW x IH CSS px centred on its place; the canvas holds them all with room round
const IW = 640, IH = 780, PAD = 1400;
const xs = C.map(c => c.x), ys = C.map(c => c.y);
const OX = PAD - Math.min(...xs), OY = PAD - Math.min(...ys);
const CW = Math.max(...xs) + OX + PAD, CH = Math.max(...ys) + OY + PAD;
C.forEach(c => { c.cx = c.x + OX; c.cy = c.y + OY; });

let TRACK = null;
try { TRACK = JSON.parse(fs.readFileSync(path.join(__dirname, 'track.json'), 'utf8')); } catch (e) {}

const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const PTR = `<div class="sc-ptr" id="ptr" aria-hidden="true"><svg class="sc-arrow" width="28" height="28" viewBox="0 0 28 28"><path d="M6 3.5v18.2l4.4-4.2 2.8 6.6 3.1-1.3-2.8-6.5h6.1z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><svg class="sc-hand" width="28" height="28" viewBox="0 0 28 28"><path d="M10.2 13.2V5.6a1.7 1.7 0 0 1 3.4 0v6.1-1.4a1.7 1.7 0 0 1 3.4 0v1.6-.9a1.7 1.7 0 0 1 3.4 0v1.5a1.6 1.6 0 0 1 3.1.6v5.3c0 3.7-2.6 6.4-6.3 6.4h-1.6c-2.2 0-3.6-.9-4.8-2.5l-3.9-5.4a1.7 1.7 0 0 1 2.6-2.2z" fill="#fff" stroke="#0a0a0a" stroke-width="1.4" stroke-linejoin="round"/><path d="M13.6 12v4.2M17 12.4v3.8M20.4 13v3.2" stroke="#0a0a0a" stroke-width="1.2" stroke-linecap="round"/></svg></div>`;

// in each frame: the page's clock (one clock drives all twelve frames), and an IntersectionObserver that always reports the
// component on screen (the canvas is filmed a piece at a time, so the real one would rest components out of shot)
const ADOPT = `(function(){ var P = window.parent; if (!P || P === window) return;
  window.requestAnimationFrame = function(f){ return P.requestAnimationFrame(f); };
  window.cancelAnimationFrame = function(i){ return P.cancelAnimationFrame(i); };
  window.setTimeout = function(f, ms){ var a = [].slice.call(arguments, 2); return P.setTimeout(function(){ f.apply(null, a); }, ms); };
  window.setInterval = function(f, ms){ var a = [].slice.call(arguments, 2); return P.setInterval(function(){ f.apply(null, a); }, ms); };
  window.clearTimeout = function(i){ return P.clearTimeout(i); };
  window.clearInterval = function(i){ return P.clearInterval(i); };
  performance.now = function(){ return P.performance.now(); };
  Date.now = function(){ return P.Date.now(); };
  if (P.__vt) P.__vt.addDoc(document);
  window.IntersectionObserver = function(cb){ var self = this, on = true;
    this.observe = function(el){ setTimeout(function(){ if (on) cb([{ target:el, isIntersecting:true, intersectionRatio:1 }], self); }, 0); };
    this.unobserve = function(){}; this.disconnect = function(){ on = false; }; this.takeRecords = function(){ return []; }; };
})();`;

// the component's layer in its frame: mount, the person's acts and pointer (as in lab/clips/shell.js), and what it measures
const LAYER = `(() => {
  const CF = window.CF, host = document.querySelector('.sc-c'), ptr = document.getElementById('ptr');
  const ACTS = CF.acts || [], HOME = CF.home || null;
  let card = null, P = null, mi = -1, done = new Set(), hand = false, pend = null;
  const rect = el => { const b = el.getBoundingClientRect(); return { x:b.left, y:b.top, w:b.width, h:b.height }; };
  const q = s => card && card.querySelector(s);
  const bez = (x1, y1, x2, y2) => t => { if (t <= 0) return 0; if (t >= 1) return 1; let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m; };
  const CUR = bez(.4, .1, .2, 1), FADE = bez(.4, 0, .2, 1), cl = u => Math.max(0, Math.min(1, u));
  const spot = a => { const el = q(a.to); if (!el || !el.getClientRects().length) return null; const r = rect(el); return { x:r.x + r.w * (a.fx ?? .5), y:r.y + r.h * (a.fy ?? .55) }; };
  const pressAt = (t, at) => { const d = t - at; if (d < 0) return 1; if (d < .033) return 1 - .13 * d / .033; if (d < .063) return .87; if (d < .113) return .87 + .13 * FADE((d - .063) / .05); return 1; };
  const ev = (el, type) => el && el.dispatchEvent(new PointerEvent(type, { bubbles:true, cancelable:true, composed:true, pointerType:'mouse', isPrimary:true }));
  const keyOn = (el, key) => el && el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles:true, cancelable:true }));
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  window.RUN = {
    // mounted as a card mounts on the site but without the entrance, so its first frame is its story's start
    mount(){ if (card && card._c) card._c.stop(); host.innerHTML = CF.html; card = host.firstElementChild; DM.mount(card, true);
      P = null; mi = -1; done = new Set(); hand = false; pend = null; ACTS.forEach(a => { a.from = a.pin = a.last = a.rel = null; }); },
    // what the person does at clip time t: keys, typing and presses, each once (before the clock steps to that frame)
    acts(t){ if (!card) return;
      ACTS.forEach((a, i) => {
        if (t < (a.press ?? a.t) - 1e-6 || done.has(i)) return;
        if (a.d != null && a.press == null) return;
        done.add(i); const f = q(a.on || a.to);
        if (a.key) keyOn(f, a.key);
        if (a.type != null){ f.value = a.type; f.dispatchEvent(new Event('input', { bubbles:true })); }
        if (a.press != null && f){ const r = rect(f), at = P || a.last || spot(a); a.rel = { el:f, dx:at.x - r.x, dy:at.y - r.y }; ev(f, 'pointerdown'); f.click(); ev(f, 'pointerup'); }
      }); },
    // the pointer: glides on shallow arcs, the hand over anything clickable, pressing to .87
    person(t){
      const moves = ACTS.filter(a => a.d != null);
      if (!card || !moves.length){ ptr.style.opacity = 0; return; }
      const home = () => { const r = rect(q(HOME.to)); return { x:r.x + r.w / 2 + HOME.dx, y:r.y + r.h / 2 + HOME.dy }; };
      let j = -1; for (let i = 0; i < moves.length; i++) if (moves[i].t <= t + 1e-6) j = i;
      if (j !== mi){ mi = j; if (j >= 0) moves[j].from = P ? { x:P.x, y:P.y } : null; }
      if (j < 0) P = home();
      else {
        const m = moves[j], e = CUR(cl((t - m.t) / m.d));
        const dest = m.home ? home() : (m.pin || spot(m) || m.last); m.last = dest;
        const from = m.from || dest, dx = dest.x - from.x, dy = dest.y - from.y, n = Math.hypot(dx, dy) || 1, a = .1 * n;
        let cp = { x:(from.x + dest.x) / 2 - dy / n * a, y:(from.y + dest.y) / 2 + dx / n * a };
        if (cp.y > (from.y + dest.y) / 2) cp = { x:from.x + dest.x - cp.x, y:from.y + dest.y - cp.y };
        P = { x:(1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * cp.x + e * e * dest.x, y:(1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * cp.y + e * e * dest.y };
        if (m.rel && m.rel.el.isConnected){ const r = rect(m.rel.el); P = { x:r.x + m.rel.dx, y:r.y + m.rel.dy }; m.pin = P; }
      }
      let sc = 1; moves.forEach(m => { if (m.press != null) sc = Math.min(sc, pressAt(t, m.press)); });
      ptr.style.opacity = 1;
      let h = false;
      for (let el = document.elementFromPoint(P.x, P.y); el && el.nodeType === 1; el = el.parentElement){ if (el === ptr || ptr.contains(el)) continue; if (getComputedStyle(el).cursor === 'pointer' || el.matches('button,a[href]')){ h = true; break; } }
      if (h === hand) pend = null; else if (!pend || pend.h !== h) pend = { h, t }; else if (t - pend.t >= .1){ hand = h; pend = null; }
      ptr.classList.toggle('sc-h', hand);
      const hx = hand ? 12 : 6, hy = hand ? 4 : 3.5;
      ptr.style.transform = 'translate(' + (P.x - hx * sc).toFixed(3) + 'px,' + (P.y - hy * sc).toFixed(3) + 'px) scale(' + sc.toFixed(4) + ')';
    },
    // the component's box in its frame, and a signature of what it shows (the two themes must match frame for frame)
    state(){ if (!card) return null; const m = card.querySelector(CF.main), r = rect(m);
      return { x:r.x, y:r.y, w:r.w, h:r.h, sig:hash(m.textContent + '|' + [...m.querySelectorAll('*')].length + '|' + [...m.querySelectorAll('[class]')].map(e => e.getAttribute('class')).join(' ') + '|' + (ptr.style.transform || '')) }; },
    ready:() => Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready)
  };
})();`;

const FRAME_CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
/* the component hangs from a fixed top in its frame, at its natural size (the camera follows its centre as it grows) */
.sc-c{position:absolute;left:50%;top:var(--top);width:var(--w);transform:translateX(-50%)}
.sc-c>[data-c]>.stage-in{max-width:none}
body>.tip{visibility:hidden!important}
.sc-ptr{position:absolute;left:0;top:0;width:28px;height:28px;transform-origin:0 0;pointer-events:none;opacity:0;z-index:10;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.22))}
.sc-ptr svg{position:absolute;left:0;top:0;overflow:visible}
.sc-ptr .sc-hand{display:none}
.sc-ptr.sc-h .sc-hand{display:block}.sc-ptr.sc-h .sc-arrow{display:none}`;

const comps = C.map(c => ({ id:c.id, name:c.name, main:c.main, w:c.w, top:c.top, L:c.L, lead:c.lead, cx:c.cx, cy:c.cy, z:c.z, fill:c.fill, push:c.push, f:c.f,
  html:part(c.id, '.html').trim(), css:part(c.id, '.css') + '\n' + (c.css || ''), js:c.js(part(c.id, '.js')), acts:c.acts || null, home:c.home || null }));
const SCHED = { T, FPS, N:Math.round(T * FPS), PREROLL, TRAVEL, stops, mounts, wipes, themes:THEMES, IW, IH, CW, CH, W:1920, H:1200 };

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Six reel · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the six-component reel, 1920x1200, ${T.toFixed(2)} s loop: Agent lanes, Thinking, Live answer, Toast stack, Command
     palette and Segmented control live on one canvas, the camera always moving, the theme wiped from Soft light to Soft dark
     and back on each travel. Lab only; nothing ships from here. Written by make.js beside this page: edit that, not this -->
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#0b0b0b}
/* the frame: 1920x1200, scaled to fit the window when it is not being filmed */
.sc-fit{position:absolute;left:0;top:0;width:1920px;height:1200px;transform-origin:0 0;overflow:hidden;background:#f7f7f7}
.sc-cam{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;transform-origin:0 0}
/* the two layers of the canvas: Soft light under Soft dark, the dark one shown through the wipe's mask */
.sc-ly{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px}
.sc-run{position:absolute;width:${IW}px;height:${IH}px;border:0;display:block;pointer-events:none;background:transparent}
/* filmed: nothing is scaled; the capture moves the canvas so the camera's box is in view and cuts it out itself */
.sc-film .sc-fit{width:100%;height:100%;transform:none!important}
</style>
</head>
<body>
<div class="sc-fit" id="fit"><div class="sc-cam" id="cam">
  <div class="sc-ly" id="ly-light"></div>
  <div class="sc-ly" id="ly-dark"></div>
</div></div>
<script>
(() => {
  const SCHED = ${J(SCHED)}, COMPS = ${J(comps)}, TRACK = ${J(TRACK)};
  const CORE_CSS = ${J(part('core', 'core.css'))}, CORE_JS = ${J(part('core', 'core.js'))};
  const FONTS = ${J(FONTS)}, FRAME_CSS = ${J(FRAME_CSS)}, ADOPT = ${J(ADOPT)}, LAYER = ${J(LAYER)}, PTR = ${J(PTR)};
  const { T, FPS, N, PREROLL, stops, mounts, wipes, themes, IW, IH, CW, CH, W, H } = SCHED;
  const MANUAL = /[?&]manual/.test(location.search);
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  // the travel: the motion spec's camera curve (.61,.10,.32,.94) with its ends flat, so the push's speed carries into it
  const TRAV = bez(.61, 0, .32, 1), WIPE = bez(.45, 0, .3, 1), cl = u => Math.max(0, Math.min(1, u));
  const DIP = Math.log(1 / .8), FEATHER = 280;
  const fit = document.getElementById('fit'), cam = document.getElementById('cam');
  const LY = { light:document.getElementById('ly-light'), dark:document.getElementById('ly-dark') };

  /* ---------- the frames: one per component per theme ---------- */
  const doc = (c, th) => '<!doctype html><html lang="en" data-style="soft" data-theme="' + th + '"><head><meta charset="utf-8"><style>' + FONTS + '\\n' + CORE_CSS + '\\n' + c.css + '\\n' + FRAME_CSS +
    '\\n:root{--top:' + c.top + 'px;--w:' + c.w + 'px}</style></head><body><div class="sc-c"></div>' + PTR +
    '<script>' + ADOPT + '<\\/script><script>window.CF = ' + JSON.stringify({ html:c.html, main:c.main, acts:c.acts, home:c.home }).replace(/<\\//g, '<\\\\/') + ';<\\/script><script>' + CORE_JS + '\\n' + c.js + '<\\/script><script>' + LAYER + '<\\/script></body></html>';
  const F = { light:[], dark:[] };
  for (const th of ['light', 'dark']) COMPS.forEach((c, k) => {
    const f = document.createElement('iframe'); f.className = 'sc-run'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = c.name + ', ' + th;
    f.style.left = (c.cx - IW / 2) + 'px'; f.style.top = (c.cy - IH / 2) + 'px'; f.style.colorScheme = th;
    LY[th].appendChild(f); F[th][k] = f;
  });
  const RUN = (th, k) => F[th][k].contentWindow.RUN;

  /* ---------- the camera: (centre, log scale) on a periodic path ----------
     On a component (from its arrival to its departure) it follows the component's measured centre, smoothed, and pushes in
     towards its acting part at a steady rate (never parked). A travel blends the two components' paths on the camera curve
     and pulls out a little on the way (the dip); as the curve's ends are flat, the speeds meet without a kink. */
  const SM = (() => {
    if (!TRACK) return null;
    const sig = 10, R = 3 * sig, wk = []; for (let d = -R; d <= R; d++) wk.push(Math.exp(-d * d / (2 * sig * sig)));
    return TRACK.c.map(tr => tr.map((_, i) => { let sx = 0, sy = 0, sw = 0;
      for (let d = -R; d <= R; d++){ const p = tr[((i + d) % N + N) % N]; if (!p) continue; const w = wk[d + R]; sx += p[0] * w; sy += p[1] * w; sw += w; }
      return sw ? [sx / sw, sy / sw] : null; }));
  })();
  function centre(k, t){
    const c = COMPS[k];
    if (SM){ const i = Math.round(t * FPS), p = SM[k][((i % N) + N) % N]; if (p) return { x:p[0], y:p[1] }; }
    return { x:c.cx, y:c.cy };
  }
  // the scale on a component's window: as close as z, while its tallest state so far takes no more than fill of the frame's
  // height (the running maximum of its measured height from just before its window, smoothed, so the camera eases out ahead
  // of a growth and never back in when it folds)
  const HM = {};
  function hmax(j, t){
    const o = stops[j], c = COMPS[o.k];
    if (!TRACK) return 0;
    if (!HM[j]){
      const f0 = Math.round((o.s - .6) * FPS), f1 = Math.round((o.s + c.L + .6) * FPS), run = [];
      let m = 0; for (let i = f0; i <= f1; i++){ const p = TRACK.c[o.k][((i % N) + N) % N]; if (p) m = Math.max(m, p[2]); run.push(m); }
      const sig = 15, R = 3 * sig;
      HM[j] = { f0, v:run.map((_, i) => { let s = 0, sw = 0; for (let d = -R; d <= R; d++){ const q = run[Math.max(0, Math.min(run.length - 1, i + d))], w = Math.exp(-d * d / (2 * sig * sig)); s += q * w; sw += w; } return s / sw; }) };
    }
    const H = HM[j], i = Math.max(0, Math.min(H.v.length - 1, Math.round(t * FPS) - H.f0)); return H.v[i];
  }
  function anchor(j, t){
    const o = stops[j], c = COMPS[o.k], P = (t - o.a) / (o.d - o.a), m = centre(o.k, t), h = hmax(j, t);
    const z = h ? Math.min(c.z, c.fill * H / h) : c.z;
    return { x:m.x + c.f[0] * P, y:m.y + c.f[1] * P, lz:Math.log(z) + Math.log(c.push) * P };
  }
  function camAt(t){
    t = ((t % T) + T) % T; if (t < stops[0].a) t += T;
    for (let j = 0; j < 6; j++){
      const o = stops[j], nx = stops[j + 1];
      if (t <= o.d) return anchor(j, t);
      if (t < nx.a){
        const u = (t - o.d) / (nx.a - o.d), e = TRAV(u), a = anchor(j, t), b = anchor(j + 1, t), s = 16 * u * u * (1 - u) * (1 - u);
        return { x:a.x + (b.x - a.x) * e, y:a.y + (b.y - a.y) * e, lz:a.lz + (b.lz - a.lz) * e - DIP * s };
      }
    }
    return anchor(6, t);
  }
  // the camera's box on the canvas (CSS px of the canvas; the frame is W x H video px)
  function boxAt(t){ const c = camAt(t), z = Math.exp(c.lz), w = W / z, h = H / z; return { x:c.x - w / 2, y:c.y - h / 2, w, h, z }; }

  /* ---------- the theme: which layer shows, and the wipe's feathered edge, drawn on the dark layer's mask ----------
     The edge is a line across the frame, normal n (the travel's direction, tilted); it starts just past the frame's leading
     side and sweeps to just past the trailing side, so the next theme comes in from where the camera is heading. */
  function themeAt(t){
    t = ((t % T) + T) % T; if (t < stops[0].a) t += T;
    for (const w of wipes){
      if (t < w.t0) return { th:w.from };
      if (t < w.t1){ const u = (t - w.t0) / (w.t1 - w.t0), p = WIPE(cl((u - w.u0) / (w.u1 - w.u0))); if (p <= 0) return { th:w.from }; if (p >= 1) return { th:w.to }; return { w, p }; }
    }
    return { th:themes[0] };
  }
  const smooth = x => x * x * (3 - 2 * x);
  function maskFor(b, w, p){
    const [nx, ny] = w.n, R = Math.abs(nx) * W / 2 + Math.abs(ny) * H / 2 + FEATHER / 2, e = R * (1 - 2 * p);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dc = e / b.z + cx * nx + cy * ny, f = FEATHER / b.z;
    const th = Math.atan2(nx, -ny), Lg = Math.abs(CW * Math.sin(th)) + Math.abs(CH * Math.cos(th));
    const sx = CW / 2 - nx * Lg / 2, sy = CH / 2 - ny * Lg / 2, pe = dc - (sx * nx + sy * ny);
    // dark where the projection is past the edge if the new theme is dark, before it if the old one was
    const st = []; for (let i = 0; i <= 8; i++){ const s = i / 8, a = smooth(s), al = w.to === 'dark' ? a : 1 - a; st.push('rgba(0,0,0,' + al.toFixed(4) + ') ' + (pe - f / 2 + f * s).toFixed(3) + 'px'); }
    return 'linear-gradient(' + (th * 180 / Math.PI).toFixed(4) + 'deg,' + st.join(',') + ')';
  }
  function theme(t){
    const s = themeAt(t), D = LY.dark.style;
    if (s.th){ D.maskImage = D.webkitMaskImage = ''; D.visibility = s.th === 'dark' ? 'visible' : 'hidden'; LY.light.style.visibility = s.th === 'dark' ? 'hidden' : 'visible'; return s.th; }
    const m = maskFor(boxAt(t), s.w, s.p); D.visibility = 'visible'; LY.light.style.visibility = 'visible'; D.maskImage = D.webkitMaskImage = m; return 'wipe';
  }

  /* ---------- the clock ---------- */
  let t0 = 0, done = new Set(), loop = 0;
  function mountsAt(t){
    mounts.forEach(([k, at], i) => { const key = loop + ':' + i;
      // (after the first turn, previewing, each turn's mounts come round again; the first copy of Agent lanes only once)
      if (loop > 0 && at < 0) return;
      if (t >= at - 1e-6 && !done.has(key)){ done.add(key); RUN('light', k).mount(); RUN('dark', k).mount(); } });
  }
  // the clip time of component k at video time t (its latest window that has begun)
  const clipT = (k, t) => { let best = null; stops.forEach(o => { if (o.k === k && t >= o.s - COMPS[k].lead - 1e-6) best = t - o.s; }); return best; };
  function acts(t){ COMPS.forEach((c, k) => { if (!c.acts) return; const u = clipT(k, t); if (u == null) return; RUN('light', k).acts(u); RUN('dark', k).acts(u); }); }
  function person(t){ COMPS.forEach((c, k) => { if (!c.acts) return; const u = clipT(k, t); if (u == null) return; RUN('light', k).person(u); RUN('dark', k).person(u); }); }
  function camera(t){
    if (SC.film) return;
    const b = boxAt(t < 0 ? 0 : t);
    cam.style.transform = 'translate(' + (-b.x * b.z) + 'px,' + (-b.y * b.z) + 'px) scale(' + b.z + ')';
  }
  function post(){ const t = SC.t; person(t); SC.th = theme(t < 0 ? 0 : t); camera(t); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    if (t >= T && !SC.film){ t0 += T * 1000; t -= T; loop++; }
    mountsAt(t);
    SC.t = t;
    if (!SC.film){ acts(t); post(); }
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth / W, innerHeight / H); fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - H * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, T, N, PREROLL, t:0, th:'light', COMPS, SCHED,
    // ?manual (the capture): the clock starts when SC.go() is called, PREROLL s before frame 0, on an exact frame of the
    // virtual clock; it returns frame 0's time
    go(){ document.documentElement.classList.toggle('sc-film', SC.film); size(); t0 = performance.now() + PREROLL * 1000; requestAnimationFrame(tick); return t0; },
    pre(ms){ acts((performance.now() + ms - t0) / 1000); },
    post, boxAt, camAt, themeAt:t => { const s = themeAt(t); return s.th || ('wipe ' + s.w.from + '>' + s.w.to + ' ' + s.p.toFixed(3)); },
    // filmed: the canvas moved so that canvas point (ox, oy) is the page's top left
    place(ox, oy){ cam.style.left = -ox + 'px'; cam.style.top = -oy + 'px'; },
    // each component's box on the canvas in both themes (null before it mounts)
    state(){ return { t:SC.t, th:SC.th, c:COMPS.map((c, k) => ['light', 'dark'].map(th => { const s = RUN(th, k).state(); if (!s) return null;
      return [+(c.cx - IW / 2 + s.x).toFixed(3), +(c.cy - IH / 2 + s.y).toFixed(3), +s.w.toFixed(3), +s.h.toFixed(3), s.sig]; })) }; } };
  addEventListener('resize', size); size();
  const load = (f, html) => new Promise(res => { f.addEventListener('load', () => f.contentWindow.RUN.ready().then(res), { once:true }); f.srcdoc = html; });
  Promise.all(['light', 'dark'].flatMap(th => COMPS.map((c, k) => load(F[th][k], doc(c, th))))).then(() => {
    // each layer on its theme's own page colour
    for (const th of ['light', 'dark']) LY[th].style.background = getComputedStyle(F[th][0].contentDocument.documentElement).getPropertyValue('--dm-page').trim();
    fit.style.background = LY.light.style.background;
    SC.ready = true;
    if (!MANUAL) SC.go();
  });
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), page);
console.log('wrote', path.join(__dirname, 'index.html'), (page.length / 1024).toFixed(0) + ' KB', 'T', T, 'frames', SCHED.N, 'preroll', PREROLL, TRACK ? 'with track' : 'no track');
console.log('stops', stops.map(o => [o.k, +o.s.toFixed(2), +o.a.toFixed(2), +o.d.toFixed(2)]));
console.log('mounts', mounts, 'wipes', wipes.map(w => [w.from + '>' + w.to, +w.t0.toFixed(2), +w.t1.toFixed(2), w.n.map(v => +v.toFixed(3))]));
