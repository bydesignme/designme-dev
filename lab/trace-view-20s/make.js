/* "Trace view 20s": the square, steady 20.0 s video of Trace view (owner approved the key frames of lab/loops-20s on 1 Dec).
   Made the way lab/agent-tree-20s was: two runs of the real installed Trace view (r/core.json and r/trace-view.json), each
   live in its own frame, because the style and theme are set on the root: run 1 in Soft light, a 0.4 s blur to run 2 in
   Clean dark, and a 0.4 s blur back to the Soft light start. The runs' data and the pointer's presses are those of
   lab/loops-20s/make.js:
   - Run 1 (Soft light): the component's own spans, pace and slow flag, untouched.
   - Run 2 (Clean dark): "Refund check", a second run with a retry. OUTSIDE: its spans and title are this page's. Trace view
     has no retry or error kind and no failed state, so the retry is a second Tool call, "fetch_page · retry", after a
     fetch_page that runs past the 2 s budget (the component's own amber, hatching and "slow" tag) and whose output reads
     "Timed out after 2.20s".
   - Both: the preview's own story goes (this page's pointer plays the person, with real clicks on the rows and on the
     details' own Close); and the run's first wait is 0.4 s longer (1.0 s, not 0.6 s), the time each run sits at its start
     behind the blur that brings it in (so every beat is where the key frames put it, and the loop's last frame is frame 0).
   Over each run, the showcase layer: the lab's arrow, which turns into the lab's hand over anything clickable (the rows), on
   eased arcs, pressing at .87; and the component's own tooltips (data-tip on the kind marks and the slow tag, shown by the
   core on a hover), drawn at the component's scale.
   The camera (two 1.3x push-ins, on fetch_page in each run) is drawn by the page only as a preview: the capture films the
   stage unmoved at 2x (SC.film) and cuts each frame's camera box (SC.boxAt) itself. The held framings (BOX1, BOX2) are fixed:
   the focus halfway to the card's centre, with the card's whole extent through the push kept inside the frame.
   Run: node lab/trace-view-20s/make.js   (writes index.html beside this script; edit this, not that) */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };

/* ---------- the two runs (the same patches as lab/loops-20s/make.js, plus the 0.4 s at the start) ---------- */
const TV0 = part('trace-view', '.js'), TV_HTML = part('trace-view', '.html').trim();
const tvNoStory = s => swapIn(s, /  \/\/ the preview's story[\s\S]*?\n  \}\);\n/, '', 'trace story');
const tvStart = s => swapIn(s, 'c.later(600, () => { const t0', 'c.later(1000, () => { const t0', 'trace start');
const tv1 = tvStart(tvNoStory(TV0));
const SPANS2 = `const S = [
    { id:'plan', k:'llm', n:'Plan the steps', s:.04, d:.48, tk:980, lv:0, in:'The question and order #4471', out:'Find the policy, read it, check the dates' },
    { id:'docs', k:'ret', n:'Search the help centre', s:.56, d:.34, tk:720, lv:0, in:'"refund window", top 3', out:'3 articles, best match 0.88' },
    { id:'fetch', k:'tool', n:'fetch_page', s:.94, d:2.2, tk:60, lv:0, in:'GET help.northwind.app/refunds', out:'Timed out after 2.20s' },
    { id:'retry', k:'tool', n:'fetch_page · retry', s:3.18, d:.64, tk:2140, lv:0, in:'GET help.northwind.app/refunds', out:'200 OK, 31 KB' },
    { id:'chk', k:'agent', n:'Checker', s:3.86, d:.6, lv:0, in:'The policy and the order', out:'Inside the 30-day window' },
    { id:'cmp', k:'llm', n:'Compare the dates', s:3.9, d:.52, tk:1460, lv:1, in:'Ordered 12 Nov, policy 30 days', out:'19 days, inside the window' },
    { id:'ans', k:'llm', n:'Final answer', s:4.5, d:.18, tk:420, lv:0, in:'The check', out:'Refund approved for order #4471' }
  ];`;
let tv2 = tvStart(tvNoStory(TV0));
tv2 = swapIn(tv2, /const S = \[[\s\S]*?\n  \];/, SPANS2, 'trace run 2 spans');
const TV_HTML2 = swapIn(TV_HTML, 'Pricing research', 'Refund check', 'trace title');

/* ---------- the loop, in seconds of the video (frame 0 is 0; each run mounts 0.4 s before its first frame) ---------- */
// the base scale: the card's width (600) pushed in 1.3x keeps it 48px inside the frame, as in the key frames
const B = +(process.env.B || 1.2615);
// the held framings, in stage px, from this page's measure pass on the virtual clock (see aim.py): the card's extent through
// each push (x 161.6-918.5; y 231.3-848.8 for the first, 199.8-880.2 for the second) and its focus as the push holds
// (fetch_page at 5.3 s; fetch_page and its retry at 15.6 s). The card's 600px width at 1.3x fixes x: 48px each side
const BOX1 = process.env.BOX1 || '{"x":124.615,"y":177.914,"w":830.769}';
const BOX2 = process.env.BOX2 || '{"x":124.615,"y":149.046,"w":830.769}';
const ROW = n => `.trv-r:nth-child(${n})`, TOOL = '.trv-r[data-k="tool"]';
// each run: its frame's style and theme, its markup and script, the pointer's moves (t: when it sets off, d: how long it
// travels; to: where it goes, read every frame until it presses (ox: that many component px right of its end instead);
// hover: it rests there and the core shows the tooltip (hov: the element hovered, once it is there); press: when it
// presses, a real click on that control; enter/exit: it fades in from, or out to, the lower right)
const RUNS = [
  { id:'a', style:'soft', theme:'light', html:TV_HTML, js:tv1,
    moves:[
      { t:1.68, d:.45, to:ROW(2) + ' .trv-k', hover:1, enter:1 },            // Search saved notes' mark: "Retrieval"
      { t:2.95, d:.38, to:ROW(3) + ' .trv-k', hover:1 },                     // fetch_page's mark: "Tool call"
      { t:4.9, d:.38, to:TOOL + ' .trv-nm', ox:20, hov:TOOL + ' .tag' },     // as the camera pushes in: the slow tag, as it comes
      { t:6.0, d:.22, to:TOOL + ' .trv-nm', press:6.35 },                    // open fetch_page
      { t:7.2, d:.33, to:ROW(5) + ' .trv-nm', press:7.65 },                  // open Write the summary
      { t:8.15, d:.28, to:ROW(6) + ' .trv-nm', press:8.55 },                 // open Final answer
      { t:8.8, d:.33, to:'.trv-x', fx:.5, fy:.5, press:9.25 },               // Close
      { t:9.35, d:.4, exit:1 }
    ],
    focus:[TOOL] },
  { id:'b', style:'clean', theme:'dark', html:TV_HTML2, js:tv2,
    moves:[
      { t:10.7, d:.42, to:ROW(1) + ' .trv-k', hover:1, enter:1 },            // Plan the steps' mark: "LLM call"
      { t:12.9, d:.4, to:ROW(3) + ' .trv-k', hover:1 },                      // fetch_page's mark: "Tool call"
      { t:15.0, d:.32, to:ROW(3) + ' .trv-nm', press:15.45 },                // open the timed-out fetch_page
      { t:16.05, d:.28, to:ROW(4) + ' .trv-nm', press:16.45 },               // open the retry
      { t:17.55, d:.33, to:'.trv-x', fx:.5, fy:.5, press:18.0 },             // Close
      { t:18.25, d:.4, to:ROW(7) + ' .trv-k', hover:1 }                      // Final answer's mark: "LLM call", held to the end
    ],
    focus:[ROW(3), ROW(4)] }
];

const J = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');

/* ---------- a run's frame: the install on its own root, the stage, and the showcase layer over it ---------- */
const FRAME_CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
/* the component sits centred in the 1080 stage at the loop's base scale */
.sc-c{position:absolute;left:540px;top:540px;width:600px;transform:translate(-50%,-50%) scale(var(--sc-b))}
.sc-c>[data-c]>.stage-in{max-width:none}
/* the core's tooltip is drawn by the showcase layer at the component's scale; the one on the page stays unseen */
body>.tip:not(.sc-tip){visibility:hidden!important}
.sc-tip.tip{position:absolute;left:0;top:0;transform-origin:0 0;transition:none;white-space:nowrap}
/* the lab's arrow and hand (the arrow turns into the hand over anything clickable); it presses to .87 */
.sc-ptr{position:absolute;left:0;top:0;width:28px;height:28px;transform-origin:0 0;pointer-events:none;opacity:0;z-index:10;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.22))}
.sc-ptr svg{position:absolute;left:0;top:0;overflow:visible}
.sc-ptr .sc-hand{display:none}
.sc-ptr.sc-h .sc-hand{display:block}.sc-ptr.sc-h .sc-arrow{display:none}
`;
// the frame's clock is the page's: its timers, frames and time are the page's own (so one clock drives both runs)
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
})();`;
const PTR = `<div class="sc-ptr" id="ptr" aria-hidden="true"><svg class="sc-arrow" width="28" height="28" viewBox="0 0 28 28"><path d="M6 3.5v18.2l4.4-4.2 2.8 6.6 3.1-1.3-2.8-6.5h6.1z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><svg class="sc-hand" width="28" height="28" viewBox="0 0 28 28"><path d="M10.2 13.2V5.6a1.7 1.7 0 0 1 3.4 0v6.1-1.4a1.7 1.7 0 0 1 3.4 0v1.6-.9a1.7 1.7 0 0 1 3.4 0v1.5a1.6 1.6 0 0 1 3.1.6v5.3c0 3.7-2.6 6.4-6.3 6.4h-1.6c-2.2 0-3.6-.9-4.8-2.5l-3.9-5.4a1.7 1.7 0 0 1 2.6-2.2z" fill="#fff" stroke="#0a0a0a" stroke-width="1.4" stroke-linejoin="round"/><path d="M13.6 12v4.2M17 12.4v3.8M20.4 13v3.2" stroke="#0a0a0a" stroke-width="1.2" stroke-linecap="round"/></svg></div>`;
// the showcase layer, in the run's frame (its coordinates are the stage's: the frame is the stage, unmoved)
const LAYER = `(() => {
  const C = window.CFG, B = C.B;
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const CUR = bez(.4, .1, .2, 1), FADE = bez(.4, 0, .2, 1), cl = u => Math.max(0, Math.min(1, u));
  const host = document.querySelector('.sc-c'), ptr = document.getElementById('ptr');
  document.documentElement.style.setProperty('--sc-b', B);
  let card = null, tipM = null, tipBy = null, P = null, mi = -1, hoverEl = null, done = new Set(), born = null, hand = false, pend = null;
  const q = s => card && card.querySelector(s);
  const rect = el => { const b = el.getBoundingClientRect(); return { x:b.left, y:b.top, w:b.width, h:b.height }; };

  // the component, mounted as a card mounts on the site but without the entrance, so its first frame is its settled start
  function mount(){
    if (card && card._c) card._c.stop();
    if (typeof hideTip === 'function') hideTip(true);
    host.innerHTML = C.card; card = host.firstElementChild;
    DM.mount(card, true);
    if (tipM) tipM.style.opacity = 0;
    tipBy = null; P = null; mi = -1; hoverEl = null; done = new Set(); born = null; hand = false; pend = null;
    C.moves.forEach(m => { m.from = null; m.pin = null; m.last = null; });
    ptr.style.opacity = 0; ptr.classList.remove('sc-h');
  }

  /* ---------- the person: the pointer's glides, rests, hovers and presses ---------- */
  // where the pointer's tip goes on a target: into its words, a little right of their start (fx, fy: a share of its box;
  // ox: that many component px past its end)
  const spot = m => { const el = q(m.to); if (!el || !el.getClientRects().length) return null; const r = rect(el);
    const x = m.ox != null ? r.x + r.w + m.ox * B : r.x + (m.fx != null ? r.w * m.fx : Math.min(r.w, 60 * B) * .55);
    return { x, y:r.y + r.h * (m.fy != null ? m.fy : .55) }; };
  // the press: down to .87 in 33ms, held, back up in 50ms; the control answers on the press frame
  const pressAt = (t, at) => { const d = t - at; if (d < 0) return 1; if (d < .033) return 1 - .13 * d / .033; if (d < .063) return .87; if (d < .113) return .87 + .13 * FADE((d - .063) / .05); return 1; };
  const over = (el, type) => el && el.dispatchEvent(new PointerEvent(type, { bubbles:true, cancelable:true, composed:true, pointerType:'pen', isPrimary:true }));
  function person(t){
    // (a run mounted again behind the blur back plays none of the moves it has passed)
    if (born == null) born = t;
    let k = -1; for (let i = 0; i < C.moves.length; i++) if (C.moves[i].t <= t + 1e-6 && C.moves[i].t >= born) k = i;
    if (k !== mi){
      // leaving: the tooltip goes as the pointer sets off
      if (hoverEl){ over(hoverEl, 'pointerout'); hoverEl = null; }
      mi = k; if (k >= 0) C.moves[k].from = P ? { x:P.x, y:P.y } : null;
    }
    if (k < 0){ ptr.style.opacity = 0; return; }
    const m = C.moves[k], u = cl((t - m.t) / m.d), e = CUR(u);
    let dest;
    if (m.exit) dest = { x:m.from.x + 64 * B, y:m.from.y + 58 * B };
    else { dest = m.pin || spot(m) || m.last; m.last = dest; }
    if (!dest){ ptr.style.opacity = 0; return; }
    if (!m.from) m.from = { x:dest.x + 64 * B, y:dest.y + 58 * B };
    const from = m.from, dx = dest.x - from.x, dy = dest.y - from.y, n = Math.hypot(dx, dy) || 1, a = (m.arc == null ? .1 : m.arc) * n;
    // a shallow arc: the control point sits off the straight line by a share of its length, bowing upward
    let c = { x:(from.x + dest.x) / 2 - dy / n * a, y:(from.y + dest.y) / 2 + dx / n * a };
    if (c.y > (from.y + dest.y) / 2) c = { x:from.x + dest.x - c.x, y:from.y + dest.y - c.y };
    P = { x:(1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * c.x + e * e * dest.x, y:(1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * c.y + e * e * dest.y };
    // arrived: a hover shows the control's own tooltip (the core waits its usual 380ms); hov: the element under the pointer,
    // hovered once it is there
    if (u >= 1 && (m.hover || m.hov) && !hoverEl && !done.has(k + 'h')){ const el = q(m.hov || m.to); if (el && el.getClientRects().length){ done.add(k + 'h'); hoverEl = el; over(hoverEl, 'pointerover'); } }
    // the press: a real click on the control, on the press frame (with its pointerdown, so the core keeps the focus ring off a
    // control pressed with a pointer, as a mouse does); from then the pointer stays where it pressed
    let s = 1;
    if (m.press != null){
      if (t >= m.press && !done.has(k + 'p')){ done.add(k + 'p'); m.pin = { x:P.x, y:P.y }; const el = q(m.to); if (el){ over(el, 'pointerdown'); el.click(); over(el, 'pointerup'); } }
      s = pressAt(t, m.press);
    }
    let op = 1;
    if (m.enter) op = cl((t - m.t) / .18);
    if (m.exit) op = 1 - FADE(cl((u - .35) / .65));
    ptr.style.opacity = op <= 0 ? 0 : op.toFixed(3);
    if (op <= 0) return;
    // the hand over anything that takes a click (the rows, Close), the arrow elsewhere
    // (a shape held for under 0.1 s, crossing the gap between two rows, is never shown: it would read as a flicker)
    let h = false;
    for (let el = document.elementFromPoint(P.x, P.y); el && el.nodeType === 1; el = el.parentElement){ if (getComputedStyle(el).cursor === 'pointer' || el.matches('button,a[href]')){ h = true; break; } }
    if (h === hand) pend = null; else if (!pend || pend.h !== h) pend = { h, t }; else if (t - pend.t >= .1){ hand = h; pend = null; }
    if (m.enter && t - m.t < .05) hand = h;
    ptr.classList.toggle('sc-h', hand);
    // the arrow's tip is at (6, 3.5) in its box, the hand's fingertip at (12, 4); it presses about that point
    const hx = hand ? 12 : 6, hy = hand ? 4 : 3.5, z = B * s;
    ptr.style.transform = 'translate(' + (P.x - hx * z).toFixed(3) + 'px,' + (P.y - hy * z).toFixed(3) + 'px) scale(' + z.toFixed(4) + ')';
  }
  // the core's tooltip, drawn at the component's scale above its trigger (inside the card, as the core keeps it inside its
  // stage), with the core tip's own words, fade and lift
  function tooltip(){
    const real = document.querySelector('body>.tip');
    if (real && tipFor) tipBy = tipFor;
    const on = real && tipBy && tipBy.isConnected && card.contains(tipBy) && (real.classList.contains('show') || parseFloat(getComputedStyle(real).opacity) > 0);
    if (!on){ if (tipM) tipM.style.opacity = 0; return; }
    if (!tipM){ tipM = document.createElement('div'); tipM.className = 'tip sc-tip'; tipM.setAttribute('aria-hidden', 'true'); document.body.appendChild(tipM); }
    if (tipM.innerHTML !== real.innerHTML) tipM.innerHTML = real.innerHTML;
    const cs = getComputedStyle(real), r = rect(tipBy), pr = rect(card.querySelector('.panel')), w = tipM.offsetWidth * B, h = tipM.offsetHeight * B;
    const bl = /blur\\(([\\d.]+)px\\)/.exec(cs.filter);
    let x = r.x + r.w / 2 - w / 2; x = Math.max(pr.x + 8 * B, Math.min(pr.x + pr.w - 8 * B - w, x));
    tipM.style.opacity = cs.opacity; tipM.style.filter = bl ? 'blur(' + (parseFloat(bl[1]) * B).toFixed(3) + 'px)' : 'none';
    tipM.style.transform = 'translate(' + x.toFixed(3) + 'px,' + (r.y - h - 8 * B).toFixed(3) + 'px) scale(' + B.toFixed(4) + ') ' + (cs.transform === 'none' ? '' : cs.transform);
  }

  window.RUN = {
    mount,
    // the layer, drawn once the component has drawn this frame
    post(t){ if (!card) return; person(t); tooltip(); },
    state(){
      if (!card) return null;
      const u = sels => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; sels.forEach(s => { const e = q(s); if (!e || !e.getClientRects().length) return; const r = rect(e); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }); return x0 > x1 ? null : { x:x0, y:y0, w:x1 - x0, h:y1 - y0 }; };
      return { m:q('.trv-st').textContent + ' ' + q('.trv-tot').textContent,
        n:[...card.querySelectorAll('.trv-r')].filter(n => !n.hidden).map(n => n.querySelector('.trv-nm').textContent + (n.classList.contains('slow') ? '!' : '') + (n.getAttribute('aria-expanded') === 'true' ? '*' : '')).join('|'),
        open:!q('.trv-dt').classList.contains('shut') && (q('.trv-dc b') || {}).textContent,
        panel:rect(q('.panel')), focus:u(C.focus), tip:!!(tipM && +tipM.style.opacity > 0) && tipM.textContent, ptr:P && +ptr.style.opacity > 0 ? { x:+P.x.toFixed(2), y:+P.y.toFixed(2), hand:ptr.classList.contains('sc-h') } : null };
    },
    ready:() => Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready)
  };
})();`;
const frameDoc = R => `<!doctype html><html lang="en" data-style="${R.style}" data-theme="${R.theme}"><head><meta charset="utf-8"><style>${FONTS}
${part('core', 'core.css')}
${part('trace-view', '.css')}
${FRAME_CSS}</style></head><body><div class="sc-c"></div>${PTR}
<script>${ADOPT}</script>
<script>${part('core', 'core.js')}
${R.js}</script>
<script>window.CFG = ${JSON.stringify({ B, card:R.html, moves:R.moves, focus:R.focus })};
${LAYER}</script></body></html>`;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Trace view 20s · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the Trace view square loop at 20.0 s, from the approved key frames (lab/loops-20s): run 1 in Soft light, a
     0.4 s blur to run 2 in Clean dark, a 0.4 s blur back. Each run is the real install (r/core.json, r/trace-view.json),
     live in its own frame (the style and theme are on a root); the pointer and the tooltips drawn at the component's scale
     are this page's showcase layer. The camera here is a preview: the capture applies it from SC.boxAt. Lab only; nothing
     ships from here. Written by make.js beside this page: edit that, not this -->
<style>
/* the showcase page: a 1080x1080 stage, scaled to fit the window when it is not being filmed */
html,body{margin:0;height:100%;overflow:hidden;background:#ebebeb}
.sc-fit{position:absolute;left:0;top:0;width:1080px;height:1080px;transform-origin:0 0;overflow:hidden;background:#ebebeb}
.sc-cam{position:absolute;inset:0;transform-origin:0 0}
/* the plain background of each run's theme: the light grey, and the dark theme's page, crossfading with the blur */
.sc-bg{position:absolute;inset:0}
.sc-bg.l{background:#ebebeb}
.sc-bg.d{background:#111;opacity:0}
/* each run's frame is the whole stage, transparent over the background (the blur works in its pixels) */
.sc-run{position:absolute;left:0;top:0;width:1080px;height:1080px;border:0;display:block;pointer-events:none;background:transparent}
#fa{color-scheme:light}
#fb{color-scheme:dark;opacity:0}
</style>
</head>
<body>
<div class="sc-fit" id="fit"><div class="sc-cam" id="cam">
  <div class="sc-bg l"></div><div class="sc-bg d" id="dk"></div>
  <iframe class="sc-run" id="fa" title="Trace view, Soft light" tabindex="-1" aria-hidden="true"></iframe>
  <iframe class="sc-run" id="fb" title="Trace view, Clean dark" tabindex="-1" aria-hidden="true"></iframe>
</div></div>
<script>
(() => {
  const DOCS = ${J(RUNS.map(frameDoc))};
  /* the loop, in seconds of the video: each run mounts 0.4 s before it is first seen (run 1 before frame 0 and again
     behind the blur back, run 2 as its blur starts), and sits at its start until then */
  const L = 20.0, W = 1080, PRE = .4;
  const SW = { t0:9.6, t1:10.0 }, BACK = { t0:19.6, t1:20.0 }, BLUR = { a:14, b:10 };
  const PUSH = [
    { z:1.3, in:4.5, hold:5.3, out:6.0, end:6.8, box:${BOX1} },        // fetch_page runs past its budget: slow
    { z:1.3, in:14.4, hold:15.2, out:16.6, end:17.4, box:${BOX2} }     // the timed-out fetch_page and its retry
  ];
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const CAM_EASE = bez(.45, 0, .25, 1), FADE = bez(.4, 0, .2, 1), cl = u => Math.max(0, Math.min(1, u));
  const MANUAL = /[?&]manual/.test(location.search);
  const fit = document.getElementById('fit'), cam = document.getElementById('cam'), dk = document.getElementById('dk');
  const fa = document.getElementById('fa'), fb = document.getElementById('fb');
  const A = () => fa.contentWindow.RUN, Bw = () => fb.contentWindow.RUN;
  let t0 = 0, mA0 = false, mB = false, mA1 = false;

  /* ---------- the camera: one flat transform; the zoom eases in log space about the fixed point of the two boxes ---------- */
  const FULL = { x:0, y:0, w:W };
  function boxAt(t){
    for (const p of PUSH){
      if (t < p.in || t >= p.end) continue;
      const T = p.box;
      if (t >= p.hold && t < p.out) return { x:T.x, y:T.y, w:T.w };
      const inn = t < p.hold, u = inn ? (t - p.in) / (p.hold - p.in) : (t - p.out) / (p.end - p.out), e = CAM_EASE(cl(u));
      const a = inn ? FULL : T, b = inn ? T : FULL, w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * e), q = (w - a.w) / (b.w - a.w);
      return { x:a.x + (b.x - a.x) * q, y:a.y + (b.y - a.y) * q, w };
    }
    return FULL;
  }
  function camera(t){
    const b = SC.film ? FULL : boxAt(t), z = W / b.w;
    cam.style.transform = SC.film || z === 1 ? '' : 'translate(' + (-b.x * z) + 'px,' + (-b.y * z) + 'px) scale(' + z + ')';
  }
  /* ---------- the blurs: the outgoing run blurs out as the incoming one sharpens in, in the same place; the background
     crossfades to the incoming run's theme under them ---------- */
  function seam(t){
    let a = 1, ab = 0, b = 0, bb = 0, d = 0;
    const x = (w, u) => { const o = FADE(cl(u / .7)), i = FADE(cl((u - .3) / .7)); return { o:1 - o, ob:BLUR.a * o, i, ib:BLUR.b * (1 - i), d:FADE(cl(u)) }; };
    if (t >= SW.t0 && t < SW.t1){ const s = x(SW, (t - SW.t0) / (SW.t1 - SW.t0)); a = s.o; ab = s.ob; b = s.i; bb = s.ib; d = s.d; }
    else if (t >= SW.t1 && t < BACK.t0){ a = 0; b = 1; d = 1; }
    else if (t >= BACK.t0){ const s = x(BACK, (t - BACK.t0) / (BACK.t1 - BACK.t0)); b = s.o; bb = s.ob; a = s.i; ab = s.ib; d = 1 - s.d; }
    fa.style.opacity = a >= 1 ? '' : a.toFixed(4); fa.style.filter = ab > .001 ? 'blur(' + ab.toFixed(3) + 'px)' : '';
    fb.style.opacity = b.toFixed(4); fb.style.filter = bb > .001 ? 'blur(' + bb.toFixed(3) + 'px)' : '';
    dk.style.opacity = d.toFixed(4);
  }

  function post(){ const t = SC.t; camera(t); if (mA0) A().post(t); if (mB) Bw().post(t); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    // (previewing, the loop goes round: run 1's mount behind the blur back is the next loop's start)
    if (t >= L && !SC.film){ t0 += L * 1000; t -= L; mB = false; mA1 = false; }
    if (!mA0){ A().mount(); mA0 = true; }
    if (!mB && t >= SW.t0 - 1e-6){ Bw().mount(); mB = true; }
    if (!mA1 && t >= BACK.t0 - 1e-6){ A().mount(); mA1 = true; }
    SC.t = t;
    seam(t); camera(t);
    if (!SC.film) post();
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth, innerHeight) / W; fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - W * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, L, PRE, PUSH, SW, BACK, t:0,
    // ?manual (the capture script): the loop starts when SC.go() is called, 0.4 s before frame 0, on an exact frame of the
    // virtual clock; it returns frame 0's time
    go(){ size(); t0 = performance.now() + PRE * 1000; requestAnimationFrame(tick); return t0; },
    post, boxAt:t => boxAt(t),
    state(){ return { t:SC.t, a:mA0 ? A().state() : null, b:mB ? Bw().state() : null }; } };
  addEventListener('resize', size); size();
  const load = (f, html) => new Promise(res => { f.addEventListener('load', () => f.contentWindow.RUN.ready().then(res), { once:true }); f.srcdoc = html; });
  Promise.all([load(fa, DOCS[0]), load(fb, DOCS[1])]).then(() => {
    // the dark background is the dark theme's own page colour
    dk.style.background = getComputedStyle(fb.contentDocument.documentElement).getPropertyValue('--dm-page').trim() || '#111';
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
console.log('wrote', path.join(__dirname, 'index.html'), (page.length / 1024).toFixed(0) + ' KB', 'B', B, 'boxes', BOX1, BOX2);
