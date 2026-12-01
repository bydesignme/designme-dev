/* "Agent tree loop": the square, steady video of Agent tree (owner approved the key frames of lab/single-loops on 1 Dec).
   The page plays the real installed Agent tree (r/core.json and r/agent-tree.json) live, with its own data and demo story,
   trimmed exactly as lab/single-loops/make.js trims it: the last step (Copy's "Post to Slack", which waits 2.6 s for a person
   to approve it) is left out, so Copy finishes on its own "3 blurbs written", and the preview's pointer story goes with it.
   Over it, a showcase-only layer: the finishing pulse that runs back up from each finished step to the orchestrator, in the
   component's own band look, and the one neutral ring the orchestrator's mark answers with; then a blur back to frame 1.
   The camera (one 1.3x push on Research) is drawn by the page only as a preview: the capture films the stage unmoved at 2x
   (SC.film) and cuts each frame's camera box (SC.boxAt) itself, as the launch video does.
   Run: node lab/agent-tree-loop/make.js   (writes index.html beside this script; edit this, not that) */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };

// the install's own run, with the single-loops cut (the same four patches as lab/single-loops/make.js)
let atJs = part('agent-tree', '.js');
atJs = swapIn(atJs, /\n    \{ id:'cop1'[^\n]*/, '', 'tree cop1');
atJs = swapIn(atJs, "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' },", "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' }", 'tree comma');
atJs = swapIn(atJs, /    const ps = by\('cop1'\);[\s\S]*?set\(by\('cop'\), 'done', '3 blurbs posted'\);/, "    await c.wait(350); set(by('cop'), 'done', '3 blurbs written');", 'tree approval');
atJs = swapIn(atJs, /  \/\/ the preview's story: read how a branch's cost splits[\s\S]*?\n  \}\);\n/, '', 'tree story');
const CSS = part('core', 'core.css') + '\n' + part('agent-tree', '.css');
const CARD = part('agent-tree', '.html').trim();

const page = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Agent tree loop · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the Agent tree square loop, about 13.2 s, Soft light, from the approved key frames (lab/single-loops). The real
     install (r/core.json, r/agent-tree.json) plays live with its own story, less Copy's "Post to Slack" step; the finishing
     pulse and ring are this page's showcase layer. The camera here is a preview: the capture applies it from SC.boxAt.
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
/* a layer is the whole stage (the blur works in its pixels); the component sits centred in it at the loop's base scale, 1.7 */
.sc-l{position:absolute;inset:0}
.sc-c{position:absolute;left:540px;top:540px;width:440px;transform:translate(-50%,-50%) scale(1.7)}
.sc-c>[data-c]>.stage-in{max-width:none}
#b{opacity:0;visibility:hidden}
/* the finishing pulse: the band's own look, 2px */
.sc-pulse.atr-ln{z-index:1}
.sc-pulse .atr-bd path{stroke-width:2}
/* the orchestrator's answer: one neutral ring, no glow */
.sc-ring{position:absolute;border-radius:50%;border:1.5px solid var(--dm-line-strong);box-sizing:border-box;pointer-events:none;opacity:0}
</style>
</head>
<body>
<div class="sc-fit" id="fit"><div class="sc-cam" id="cam">
  <div class="sc-l" id="a"><div class="sc-c"></div></div>
  <div class="sc-l" id="b" aria-hidden="true"><div class="sc-c"></div></div>
</div></div>
<template id="tpl">${CARD}</template>
<script>${part('core', 'core.js')}
${atJs}</script>
<script>
(() => {
  /* the loop, in seconds of the component's own time (it mounts at 0) */
  const L = 13.2, W = 1080, B = 1.7, M = 48;
  const PUSH = { z:1.3, in:3.2, hold:4.4, out:5.3, end:6.5, focus:['.atr-n[data-id="res"]>.atr-b', '.atr-n[data-id="res1"]>.atr-b'] };
  const PULSE = { t0:11.6, t1:12.4, fade:.18 }, RING = { d:.7, k:2.6 }, BLUR = { t0:12.83, t1:13.17, a:14, b:10 };
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const CAM_EASE = bez(.45, 0, .25, 1), FADE = bez(.4, 0, .2, 1), OUT = u => 1 - Math.pow(1 - u, 3), cl = u => Math.max(0, Math.min(1, u));
  const MANUAL = /[?&]manual/.test(location.search);
  const fit = document.getElementById('fit'), cam = document.getElementById('cam'), A = document.getElementById('a'), Bl = document.getElementById('b');
  const cA = A.firstElementChild, cB = Bl.firstElementChild, NS = 'http://www.w3.org/2000/svg';
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  let card = null, t0 = 0, first = true, ov = null, ring = null, ringAt = null, target = null;

  // the component, mounted as a card mounts on the site but without the entrance, so frame 1 is its settled start
  function mount(){
    if (card && card._c) card._c.stop();
    cA.innerHTML = document.getElementById('tpl').innerHTML; card = cA.firstElementChild;
    DM.mount(card, true);
    ov = null; ring = null; ringAt = null; target = null; first = true;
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
  // the held framing: Research and its step, halfway to the card's centre, with the whole card kept 48px inside the frame
  function aim(){
    const z = PUSH.z, w = W / z, m = M / z, panel = rect(card.querySelector('.atr'));
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    PUSH.focus.forEach(s => { const r = rect(card.querySelector(s)); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
    const fx = ((x0 + x1) / 2 + panel.x + panel.w / 2) / 2, fy = ((y0 + y1) / 2 + panel.y + panel.h / 2) / 2;
    let bx = fx - w / 2, by = fy - w / 2;
    if (panel.w <= w - 2 * m) bx = Math.min(Math.max(bx, panel.x + panel.w + m - w), panel.x - m);
    if (panel.h <= w - 2 * m) by = Math.min(Math.max(by, panel.y + panel.h + m - w), panel.y - m);
    bx = Math.min(Math.max(bx, 0), W - w); by = Math.min(Math.max(by, 0), W - w);
    return { x:bx, y:by, w, focus:{ x0, y0, x1, y1 }, panel };
  }
  function boxAt(t, T){
    if (!T || t < PUSH.in || t >= PUSH.end) return FULL;
    if (t >= PUSH.hold && t < PUSH.out) return { x:T.x, y:T.y, w:T.w };
    const inn = t < PUSH.hold, u = inn ? (t - PUSH.in) / (PUSH.hold - PUSH.in) : (t - PUSH.out) / (PUSH.end - PUSH.out), p = CAM_EASE(cl(u));
    const a = inn ? FULL : T, b = inn ? T : FULL, w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * p), q = (w - a.w) / (b.w - a.w);
    return { x:a.x + (b.x - a.x) * q, y:a.y + (b.y - a.y) * q, w };
  }
  function camera(t){
    if (t >= PUSH.in - .02 && !target && !SC.film){ camBox = FULL; SC.zoom = 1; cam.style.transform = ''; target = aim(); }
    const b = SC.film ? FULL : boxAt(t, target), z = W / b.w;
    camBox = b; SC.zoom = z;
    cam.style.transform = SC.film || z === 1 ? '' : 'translate(' + (-b.x * z) + 'px,' + (-b.y * z) + 'px) scale(' + z + ')';
  }

  /* ---------- the finishing pulse: from each finished step back up its route to the orchestrator ---------- */
  // the routes are the component's own band routes, from where its marks are this frame: from the orchestrator's edge down
  // each line and along each branch to the next mark's centre. The dimmed failed step is left out. Every pulse's front is
  // the same distance from the orchestrator, so they run together on the shared lines and meet there
  const BAND = 210, CORE = .541, STOPS = [[0, 'l0'], [.19, 'l1'], [CORE, 'c'], [.781, 'l2'], [1, 'l0']];
  function along(p, len, t){
    if (t >= 0 && t <= len) return p.getPointAtLength(t);
    const q = p.getPointAtLength(t < 0 ? 0 : len), r = p.getPointAtLength(t < 0 ? Math.min(len, 1) : Math.max(0, len - 1)), dx = q.x - r.x, dy = q.y - r.y, m = Math.hypot(dx, dy) || 1, k = t < 0 ? -t : t - len;
    return { x:q.x + dx / m * k, y:q.y + dy / m * k };
  }
  const ease = u => .5 - Math.cos(Math.PI * cl(u)) / 2;
  function pulse(t){
    if (t < PULSE.t0 || t > PULSE.t1 + PULSE.fade){ if (ov){ ov.remove(); ov = null; } return; }
    const tree = card.querySelector('.atr-tree'), host = tree.closest('.atr');
    if (!ov){ ov = mk('svg', { class:'atr-ln sc-pulse', 'aria-hidden':'true' }); tree.appendChild(ov); }
    const tb = tree.getBoundingClientRect(), sc = tb.width / tree.offsetWidth, R = parseFloat(getComputedStyle(host).getPropertyValue('--dm-atr-r')) || 8;
    const rows = [...tree.querySelectorAll('.atr-n')].filter(n => !n.closest('[hidden]') && !n.hasAttribute('data-dim'));
    const at = n => { const b = n.querySelector(':scope>.atr-b>.atr-r>.atr-g').getBoundingClientRect(); return { x:(b.left + b.width / 2 - tb.left) / sc, y:(b.top + b.height / 2 - tb.top) / sc }; };
    const kids = n => rows.filter(k => k !== n && k.parentElement.closest('.atr-n') === n);
    const root = rows[0], o = at(root), leaves = rows.filter(n => n !== root && !kids(n).length);
    const defs = mk('defs', {}), g = mk('g', { class:'atr-bd' }); ov.replaceChildren(defs, g);
    const routes = leaves.map(leaf => {
      const chain = []; for (let n = leaf; n && n !== root; n = n.parentElement.closest('.atr-n')) chain.unshift(n);
      let d = 'M' + o.x + ' ' + (o.y + atrMarkR('src') - 1), px = o.x;
      chain.forEach(n => { const p = at(n); d += 'L' + px + ' ' + (p.y - R) + 'Q' + px + ' ' + p.y + ' ' + (px + R) + ' ' + p.y + 'L' + p.x + ' ' + p.y; px = p.x; });
      const p = mk('path', { d }); g.appendChild(p); return p;
    });
    const lens = routes.map(p => p.getTotalLength()), far = Math.max(...lens);
    // the front runs from just past the farthest step until the band's core reaches the orchestrator's mark, easing in to it;
    // there the pulses have met: the band fades as the mark answers
    const F1 = -BAND * (1 - CORE), front = (far + 2) + (F1 - (far + 2)) * ease((t - PULSE.t0) / (PULSE.t1 - PULSE.t0));
    if (ringAt == null && t >= PULSE.t1 - 1e-6) ringAt = PULSE.t1;
    g.style.opacity = t > PULSE.t1 ? (1 - cl((t - PULSE.t1) / PULSE.fade)).toFixed(3) : '';
    routes.forEach((p, i) => {
      const len = lens[i]; if (front >= len || front + BAND <= 0){ p.remove(); return; }
      const gid = 'scp' + i, gr = mk('linearGradient', { id:gid, gradientUnits:'userSpaceOnUse' });
      // the band's own stops, turned round: its core leads, towards the orchestrator (stops in rising order)
      STOPS.slice().reverse().forEach(([of, c]) => gr.appendChild(mk('stop', { class:c, offset:+(1 - of).toFixed(3) })));
      const a = along(p, len, front), b = along(p, len, front + BAND);
      gr.setAttribute('x1', a.x); gr.setAttribute('y1', a.y); gr.setAttribute('x2', b.x + (a.x === b.x ? .01 : 0)); gr.setAttribute('y2', b.y + (a.y === b.y ? .01 : 0));
      defs.appendChild(gr);
      p.setAttribute('stroke', 'url(#' + gid + ')'); p.style.strokeDasharray = BAND + ' ' + (len + BAND * 2); p.style.strokeDashoffset = -front;
    });
  }
  // the ring: from the mark's own edge outwards, fading as it goes
  function answer(t){
    if (ringAt == null || t < ringAt){ if (ring) ring.style.opacity = 0; return; }
    const g = card.querySelector('.atr-n[data-id="root"]>.atr-b .atr-g'), u = cl((t - ringAt) / RING.d);
    if (!ring){ ring = document.createElement('i'); ring.className = 'sc-ring'; cA.appendChild(ring); }
    const c = cA.getBoundingClientRect(), b = g.getBoundingClientRect(), s = c.width / cA.offsetWidth;
    const cx = (b.left + b.width / 2 - c.left) / s, cy = (b.top + b.height / 2 - c.top) / s, d = (b.width / s) * (1 + (RING.k - 1) * OUT(u));
    ring.style.left = (cx - d / 2) + 'px'; ring.style.top = (cy - d / 2) + 'px'; ring.style.width = ring.style.height = d + 'px';
    ring.style.opacity = u >= 1 ? 0 : (.6 * (1 - u)).toFixed(3);
  }
  // the seam: the finished run blurs out as frame 1 sharpens in, in the same place
  function seam(t){
    const u = cl((t - BLUR.t0) / (BLUR.t1 - BLUR.t0)), a = FADE(cl(u / .7)), b = FADE(cl((u - .3) / .7));
    if (u <= 0){ A.style.opacity = A.style.filter = ''; A.style.visibility = ''; Bl.style.visibility = 'hidden'; return; }
    A.style.visibility = a >= 1 ? 'hidden' : ''; A.style.opacity = (1 - a).toFixed(4); A.style.filter = 'blur(' + (BLUR.a * a).toFixed(2) + 'px)';
    Bl.style.visibility = 'visible'; Bl.style.opacity = b.toFixed(4); Bl.style.filter = b >= 1 ? '' : 'blur(' + (BLUR.b * (1 - b)).toFixed(2) + 'px)';
  }

  function tick(now){
    let t = (now - t0) / 1000;
    if (t >= L && !SC.film){ t0 = now; t = 0; mount(); }
    // frame 1 is kept as it first draws, for the seam to come back to
    if (first){ cB.innerHTML = cA.innerHTML; first = false; }
    pulse(t); answer(t); seam(t); camera(t);
    SC.t = t;
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth, innerHeight) / W; fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - W * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, zoom:1, L, PUSH, PULSE, BLUR, t:0,
    // ?manual (the capture script): the loop starts when SC.go() is called, on an exact frame of the virtual clock
    go(){ size(); mount(); t0 = performance.now(); requestAnimationFrame(tick); return t0; },
    aim:() => aim(), boxAt:(t, T) => boxAt(t, T), ringAt:() => ringAt,
    state(){ const q = s => card.querySelector(s); return { m:q('.atr-m').textContent, n:[...card.querySelectorAll('.atr-n')].filter(n => !n.closest('[hidden]')).map(n => n.dataset.id + ':' + n.dataset.s + ':' + (n.querySelector(':scope>.atr-b .atr-sub') || {}).textContent).join('|'), h:Math.round(q('.atr').getBoundingClientRect().height * 100) / 100 }; } };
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
fs.mkdirSync(__dirname, { recursive:true });
fs.writeFileSync(path.join(__dirname, 'index.html'), page);
console.log('wrote', path.join(__dirname, 'index.html'), (page.length / 1024).toFixed(0) + ' KB');
