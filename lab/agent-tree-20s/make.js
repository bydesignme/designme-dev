/* "Agent tree 20s": the square, steady 20.3 s video of Agent tree (owner approved the key frames of lab/loops-20s on 1 Dec).
   Two runs of the real installed Agent tree (r/core.json and r/agent-tree.json), each live in its own frame, because the
   style and theme are set on the root: run 1 in Soft light, a 0.4 s blur to run 2 in Clean dark, and a 0.4 s blur back to
   the Soft light start. The runs' data, trims and the pointer's presses are those of lab/loops-20s/make.js:
   - Run 1 (Soft light): the component's own data and story. OUTSIDE (as in the key frames): Copy's "Post to Slack" step is
     left out, so Copy finishes on "3 blurbs written"; three of the run's waits are shortened (Brand tokens fails 0.4 s
     sooner, Retry tokens and Copy each finish 0.3 s sooner); the reroute offer is pressed by the pointer.
   - Run 2 (Clean dark): "Ship the release notes", which fans out to three agents at once. OUTSIDE: its data, title and step
     order are this page's, written with the component's own pieces (the same row kinds, apps and its Approve and Hold step).
   - Both: the preview's own story goes (this page's pointer plays the person, with real clicks on the component's own
     controls); and the run's first wait is 0.4 s longer, the time each run sits at its start behind the blur that brings
     it in (so every beat is where the key frames put it, and the loop's last frame is frame 0).
   Over each run, the showcase layer: the lab's arrow, which turns into the lab's hand over anything clickable, on eased
   arcs, pressing at .87; the component's own tooltips (data-tip, shown by the core on a hover), drawn at the component's
   scale; and, after each run's Done, the finishing pulse back up to the orchestrator and the one neutral ring its mark
   answers with.
   The camera (two 1.3x push-ins, on Research and on Announce) is drawn by the page only as a preview: the capture films the
   stage unmoved at 2x (SC.film) and cuts each frame's camera box (SC.boxAt) itself. The held framings (BOX1, BOX2) are fixed:
   the focus halfway to the card's centre, with the card's whole extent through the push kept 48px inside the frame.
   Run: node lab/agent-tree-20s/make.js   (writes index.html beside this script; edit this, not that) */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };

/* ---------- the two runs (the same patches as lab/loops-20s/make.js, plus the 0.4 s at the start) ---------- */
const AT0 = part('agent-tree', '.js'), AT_HTML = part('agent-tree', '.html').trim();
const atNoStory = s => swapIn(s, /  \/\/ the preview's story: read how a branch's cost splits[\s\S]*?\n  \}\);\n/, '', 'tree story');
let at1 = atNoStory(AT0);
at1 = swapIn(at1, /\n    \{ id:'cop1'[^\n]*/, '', 'tree cop1');
at1 = swapIn(at1, "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' },", "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' }", 'tree comma');
at1 = swapIn(at1, /    const ps = by\('cop1'\);[\s\S]*?set\(by\('cop'\), 'done', '3 blurbs posted'\);/, "    await c.wait(350); set(by('cop'), 'done', '3 blurbs written');", 'tree approval');
at1 = swapIn(at1, "await c.wait(1100);\n    const tk", "await c.wait(700);\n    const tk", 'tree fail wait');
at1 = swapIn(at1, "await c.wait(1200); set(by('des3')", "await c.wait(900); set(by('des3')", 'tree retry wait');
at1 = swapIn(at1, "await c.wait(1200); say(by('cop')", "await c.wait(900); say(by('cop')", 'tree copy wait');
at1 = swapIn(at1, "  c.run(async () => {\n    await c.wait(300);", "  c.run(async () => {\n    await c.wait(700);", 'tree start');
const RUN2 = `const RUN = [
    { id:'root', n:'Orchestrator', t:'Splitting the work', ic:'spark', s:'run' },
    { id:'chg', p:'root', n:'Changelog', t:'Notes from 42 merged PRs', ic:'file-text', av:'b' },
    { id:'chg1', p:'chg', n:'Read the PRs', t:'Reading 12 of 42', app:'github' },
    { id:'chg2', p:'chg', n:'Draft the notes', t:'Grouping by area', ic:'edit' },
    { id:'shot', p:'root', n:'Screenshots', t:'Four new screens', ic:'image', av:'p' },
    { id:'shot1', p:'shot', n:'Export frames', t:'Release v12', app:'figma' },
    { id:'ann', p:'root', n:'Announce', t:'Tell the team', ic:'send', av:'y' },
    { id:'ann1', p:'ann', n:'Post to Slack', t:'Needs your OK', app:'slack', cost:.006, tok:140 }
  ];`;
const STORY2 = `  c.run(async () => {
    await c.wait(700);
    await arrive(by('chg'), 'run'); await arrive(by('shot'), 'run'); await arrive(by('ann'), 'queued'); say(T, '3 agents at work');
    await arrive(by('chg1'), 'run'); await arrive(by('shot1'), 'run'); await arrive(by('chg2'), 'queued');
    await c.wait(300); say(by('chg1'), 'Reading 30 of 42');
    await c.wait(450); set(by('shot1'), 'done', '4 frames exported');
    await c.wait(350); set(by('shot'), 'done', '4 screens in the notes');
    await c.wait(350); set(by('chg1'), 'done', '42 PRs, 9 changes'); set(by('chg2'), 'run', 'Writing 9 items');
    await c.wait(700); set(by('chg2'), 'done', '9 items, 640 words');
    await c.wait(300); set(by('chg'), 'done', 'Notes in Release v12'); set(by('ann'), 'run', 'Sharing the notes');
    const ps = by('ann1'); await arrive(ps, 'wait', 'Needs your OK');
    tell(\`\${ps.n} needs you\`);
    await new Promise(res => {
      const box = ask(ps, [['yes', 'Approve'], ['no', 'Hold']]);
      $('.atr-yes', box).onclick = () => res();
      $('.atr-no', box).onclick = e => { say(ps, 'On hold'); e.currentTarget.remove(); $('.atr-yes', box).focus({ preventScroll:true }); };
      c.auto(2600, () => res());
    });
    set(ps, 'done', 'Posted to #releases');
    await c.wait(350); set(by('ann'), 'done', 'Notes posted');
    await c.wait(300); set(T, 'done', 'Run finished'); ended = performance.now(); paint(); tell('Run finished');
  });
`;
let at2 = atNoStory(AT0);
at2 = swapIn(at2, /const RUN = \[[\s\S]*?\n  \];/, RUN2, 'tree run 2 data');
at2 = swapIn(at2, /  c\.run\(async \(\) => \{\n    await c\.wait\(300\);[\s\S]*?\n  \}\);\n/, STORY2, 'tree run 2 story');
const AT_HTML2 = swapIn(AT_HTML, 'Redesign the pricing page', 'Ship the release notes', 'tree title');

/* ---------- the loop, in seconds of the video (frame 0 is 0; each run mounts 0.4 s before its first frame) ---------- */
// the base scale: the largest state of either run, pushed in 1.3x, keeps the whole card 48px inside the frame
const B = +(process.env.B || 1.7);
// the held framings, in stage px, from this page's measure pass on the virtual clock: the card's extent through each push
// (x 166-914; y 240.9-839.1 for the first, 172.7-907.3 for the second) and its focus as the push holds (Research and its step at 4.0 s; Announce, Post to Slack and Approve at 18.1 s)
const BOX1 = process.env.BOX1 || '{"x":124.615,"y":89.042,"w":830.769}';
const BOX2 = process.env.BOX2 || '{"x":124.615,"y":135.797,"w":830.769}';
const RES_C = '.atr-n[data-id="res"]>.atr-b .atr-c', RES_TG = '.atr-n[data-id="res"]>.atr-b .atr-tg', DES_C = '.atr-n[data-id="des"]>.atr-b .atr-c', DES_NM = '.atr-n[data-id="des"]>.atr-b .atr-nm';
const SHOT_NM = '.atr-n[data-id="shot"]>.atr-b .atr-nm', CHG_C = '.atr-n[data-id="chg"]>.atr-b .atr-c', ANN1_NM = '.atr-n[data-id="ann1"]>.atr-b .atr-nm';
// each run: its frame's style and theme, its markup and script, the pointer's moves (t: when it sets off, d: how long it
// travels; to: where it goes, read every frame until it presses; hover: it rests there and the core shows the tooltip;
// press: when it presses, a real click on that control; enter/exit: it fades in from, or out to, the lower right) and the
// finishing pulse
const RUNS = [
  { id:'a', style:'soft', theme:'light', html:AT_HTML, js:at1,
    moves:[
      { t:1.95, d:.5, to:DES_C, hover:1, enter:1 },                       // Design's cost: its split (once its first step is in)
      { t:3.15, d:.4, to:RES_C, hover:1 },                                // Research's cost, as the camera pushes in
      { t:4.97, d:.38, to:RES_TG, fx:.5, fy:.5, press:5.45 },             // fold Research's finished branch
      { t:6.22, d:.38, to:'.atr-fix', press:6.75 },                       // press "Use accent.500"
      { t:8.45, d:.38, to:DES_NM, press:8.95 },                           // select Design: the foot shows its split
      { t:9.4, d:.6, exit:1 }
    ],
    pulse:{ t0:10.1, t1:10.8, fade:.18 }, focus:['.atr-n[data-id="res"]>.atr-b', '.atr-n[data-id="res1"]>.atr-b'] },
  { id:'b', style:'clean', theme:'dark', html:AT_HTML2, js:at2,
    moves:[
      { t:14.2, d:.5, to:SHOT_NM, press:14.9, enter:1 },                  // select Screenshots
      { t:15.35, d:.4, to:CHG_C, hover:1 },                               // Changelog's cost: its split
      { t:17.42, d:.42, to:ANN1_NM, fx:.3 },                              // to Post to Slack as it rises in, needing you
      { t:17.87, d:.2, to:'.atr-yes', press:18.17 },                      // press Approve (there from 17.87)
      { t:18.5, d:.6, exit:1 }
    ],
    pulse:{ t0:18.9, t1:19.6, fade:.18 }, focus:['.atr-n[data-id="ann"]>.atr-b', '.atr-n[data-id="ann1"]>.atr-b'] }
];

const J = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');

/* ---------- a run's frame: the install on its own root, the stage, and the showcase layer over it ---------- */
const FRAME_CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
/* the component sits centred in the 1080 stage at the loop's base scale */
.sc-c{position:absolute;left:540px;top:540px;width:440px;transform:translate(-50%,-50%) scale(var(--sc-b))}
.sc-c>[data-c]>.stage-in{max-width:none}
/* the core's tooltip is drawn by the showcase layer at the component's scale; the one on the page stays unseen */
body>.tip:not(.sc-tip){visibility:hidden!important}
.sc-tip.tip{position:absolute;left:0;top:0;transform-origin:0 0;transition:none;white-space:nowrap}
/* the lab's arrow and hand (the arrow turns into the hand over anything clickable); it presses to .87 */
.sc-ptr{position:absolute;left:0;top:0;width:28px;height:28px;transform-origin:0 0;pointer-events:none;opacity:0;z-index:10;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.22))}
.sc-ptr svg{position:absolute;left:0;top:0;overflow:visible}
.sc-ptr .sc-hand{display:none}
.sc-ptr.sc-h .sc-hand{display:block}.sc-ptr.sc-h .sc-arrow{display:none}
/* the finishing pulse: the band's own look, 2px; the orchestrator's answer: one neutral ring, no glow */
.sc-pulse.atr-ln{z-index:1}
.sc-pulse .atr-bd path{stroke-width:2}
.sc-ring{position:absolute;border-radius:50%;border:1.5px solid var(--dm-line-strong);box-sizing:border-box;pointer-events:none;opacity:0}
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
  const C = window.CFG, B = C.B, NS = 'http://www.w3.org/2000/svg';
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const CUR = bez(.4, .1, .2, 1), FADE = bez(.4, 0, .2, 1), OUT = u => 1 - Math.pow(1 - u, 3), cl = u => Math.max(0, Math.min(1, u));
  const host = document.querySelector('.sc-c'), ptr = document.getElementById('ptr');
  document.documentElement.style.setProperty('--sc-b', B);
  let card = null, tipM = null, tipBy = null, ov = null, ring = null, ringAt = null, P = null, mi = -1, hoverEl = null, done = new Set(), born = null, hand = false, pend = null;
  const q = s => card && card.querySelector(s);
  const rect = el => { const b = el.getBoundingClientRect(); return { x:b.left, y:b.top, w:b.width, h:b.height }; };

  // the component, mounted as a card mounts on the site but without the entrance, so its first frame is its settled start
  function mount(){
    if (card && card._c) card._c.stop();
    if (typeof hideTip === 'function') hideTip(true);
    host.innerHTML = C.card; card = host.firstElementChild;
    DM.mount(card, true);
    if (ov) ov.remove(); if (ring) ring.remove(); if (tipM) tipM.style.opacity = 0;
    ov = null; ring = null; ringAt = null; tipBy = null; P = null; mi = -1; hoverEl = null; done = new Set(); born = null; hand = false; pend = null;
    C.moves.forEach(m => { m.from = null; m.pin = null; m.last = null; });
    ptr.style.opacity = 0; ptr.classList.remove('sc-h');
  }

  /* ---------- the person: the pointer's glides, rests, hovers and presses ---------- */
  // where the pointer's tip goes on a target: into its words, a little right of their start (fx, fy: a share of its box)
  const spot = m => { const el = q(m.to); if (!el || !el.getClientRects().length) return null; const r = rect(el);
    return { x:r.x + (m.fx != null ? r.w * m.fx : Math.min(r.w, 60 * B) * .55), y:r.y + r.h * (m.fy != null ? m.fy : .55) }; };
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
    // arrived: a hover shows the control's own tooltip (the core waits its usual 380ms)
    if (u >= 1 && m.hover && !hoverEl && !done.has(k + 'h')){ done.add(k + 'h'); hoverEl = q(m.to); over(hoverEl, 'pointerover'); }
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
    // the hand over anything that takes a click (the rows, their chevrons, buttons), the arrow elsewhere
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
    const cs = getComputedStyle(real), r = rect(tipBy), pr = rect(card), w = tipM.offsetWidth * B, h = tipM.offsetHeight * B;
    const bl = /blur\\(([\\d.]+)px\\)/.exec(cs.filter);
    let x = r.x + r.w / 2 - w / 2; x = Math.max(pr.x + 8 * B, Math.min(pr.x + pr.w - 8 * B - w, x));
    tipM.style.opacity = cs.opacity; tipM.style.filter = bl ? 'blur(' + (parseFloat(bl[1]) * B).toFixed(3) + 'px)' : 'none';
    tipM.style.transform = 'translate(' + x.toFixed(3) + 'px,' + (r.y - h - 8 * B).toFixed(3) + 'px) scale(' + B.toFixed(4) + ') ' + (cs.transform === 'none' ? '' : cs.transform);
  }

  /* ---------- the finishing pulse: from each finished step back up its route to the orchestrator ---------- */
  // the routes are the component's own band routes, from where its marks are this frame; the dimmed failed step and a folded
  // branch's steps are left out. Every pulse's front is the same distance from the orchestrator, so they meet on the lines
  const BAND = 210, CORE = .541, STOPS = [[0, 'l0'], [.19, 'l1'], [CORE, 'c'], [.781, 'l2'], [1, 'l0']], PU = C.pulse, RING = { d:.7, k:2.6 };
  function along(p, len, t){
    if (t >= 0 && t <= len) return p.getPointAtLength(t);
    const a = p.getPointAtLength(t < 0 ? 0 : len), b = p.getPointAtLength(t < 0 ? Math.min(len, 1) : Math.max(0, len - 1)), dx = a.x - b.x, dy = a.y - b.y, m = Math.hypot(dx, dy) || 1, k = t < 0 ? -t : t - len;
    return { x:a.x + dx / m * k, y:a.y + dy / m * k };
  }
  const ease = u => .5 - Math.cos(Math.PI * cl(u)) / 2;
  function pulse(t){
    if (t < PU.t0 || t > PU.t1 + PU.fade){ if (ov){ ov.remove(); ov = null; } return; }
    const tree = card.querySelector('.atr-tree'), at0 = tree.closest('.atr');
    if (!ov){ ov = mk('svg', { class:'atr-ln sc-pulse', 'aria-hidden':'true' }); tree.appendChild(ov); }
    const tb = tree.getBoundingClientRect(), sc = tb.width / tree.offsetWidth, R = parseFloat(getComputedStyle(at0).getPropertyValue('--dm-atr-r')) || 8;
    const rows = [...tree.querySelectorAll('.atr-n')].filter(n => !n.closest('[hidden]') && !n.hasAttribute('data-dim') && !n.closest('.shut'));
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
    const F1 = -BAND * (1 - CORE), front = (far + 2) + (F1 - (far + 2)) * ease((t - PU.t0) / (PU.t1 - PU.t0));
    if (ringAt == null && t >= PU.t1 - 1e-6) ringAt = PU.t1;
    g.style.opacity = t > PU.t1 ? (1 - cl((t - PU.t1) / PU.fade)).toFixed(3) : '';
    routes.forEach((p, i) => {
      const len = lens[i]; if (front >= len || front + BAND <= 0){ p.remove(); return; }
      const gid = 'scp' + i, gr = mk('linearGradient', { id:gid, gradientUnits:'userSpaceOnUse' });
      // the band's own stops, turned round: its core leads, towards the orchestrator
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
    if (!ring){ ring = document.createElement('i'); ring.className = 'sc-ring'; host.appendChild(ring); }
    const c = host.getBoundingClientRect(), b = g.getBoundingClientRect(), s = c.width / host.offsetWidth;
    const cx = (b.left + b.width / 2 - c.left) / s, cy = (b.top + b.height / 2 - c.top) / s, d = (b.width / s) * (1 + (RING.k - 1) * OUT(u));
    ring.style.left = (cx - d / 2) + 'px'; ring.style.top = (cy - d / 2) + 'px'; ring.style.width = ring.style.height = d + 'px';
    ring.style.opacity = u >= 1 ? 0 : (.6 * (1 - u)).toFixed(3);
  }

  window.RUN = {
    mount,
    // the layer, drawn once the component has drawn this frame
    post(t){ if (!card) return; person(t); tooltip(); pulse(t); answer(t); },
    state(){
      if (!card) return null;
      const u = sels => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; sels.forEach(s => { const e = q(s); if (!e || !e.getClientRects().length) return; const r = rect(e); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }); return x0 > x1 ? null : { x:x0, y:y0, w:x1 - x0, h:y1 - y0 }; };
      return { m:q('.atr-m').textContent + ' ' + q('.atr-time').textContent, n:[...card.querySelectorAll('.atr-n')].filter(n => !n.closest('[hidden]')).map(n => n.dataset.id + ':' + n.dataset.s + ':' + (n.querySelector(':scope>.atr-b .atr-sub') || {}).textContent + (n.getAttribute('aria-selected') === 'true' ? '*' : '')).join('|'),
        panel:rect(q('.atr')), focus:u(C.focus), yes:!!q('.atr-yes'), fix:!!q('.atr-fix'), tip:!!(tipM && +tipM.style.opacity > 0) && tipM.textContent, ptr:P && +ptr.style.opacity > 0 ? { x:+P.x.toFixed(2), y:+P.y.toFixed(2), hand:ptr.classList.contains('sc-h') } : null };
    },
    ready:() => Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready)
  };
})();`;
const frameDoc = R => `<!doctype html><html lang="en" data-style="${R.style}" data-theme="${R.theme}"><head><meta charset="utf-8"><style>${FONTS}
${part('core', 'core.css')}
${part('agent-tree', '.css')}
${FRAME_CSS}</style></head><body><div class="sc-c"></div>${PTR}
<script>${ADOPT}</script>
<script>${part('core', 'core.js')}
${R.js}</script>
<script>window.CFG = ${JSON.stringify({ B, card:R.html, moves:R.moves, pulse:R.pulse, focus:R.focus })};
${LAYER}</script></body></html>`;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Agent tree 20s · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the Agent tree square loop at about 20.3 s, from the approved key frames (lab/loops-20s): run 1 in Soft light, a
     0.4 s blur to run 2 in Clean dark, a 0.4 s blur back. Each run is the real install (r/core.json, r/agent-tree.json),
     live in its own frame (the style and theme are on a root); the pointer, the tooltips drawn at the component's scale and
     the finishing pulse and ring are this page's showcase layer. The camera here is a preview: the capture applies it from
     SC.boxAt. Lab only; nothing ships from here. Written by make.js beside this page: edit that, not this -->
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
  <iframe class="sc-run" id="fa" title="Agent tree, Soft light" tabindex="-1" aria-hidden="true"></iframe>
  <iframe class="sc-run" id="fb" title="Agent tree, Clean dark" tabindex="-1" aria-hidden="true"></iframe>
</div></div>
<script>
(() => {
  const DOCS = ${J(RUNS.map(frameDoc))};
  /* the loop, in seconds of the video: each run mounts 0.4 s before it is first seen (run 1 before frame 0 and again
     behind the blur back, run 2 as its blur starts), and sits at its start until then */
  const L = 20.3, W = 1080, M = 48, PRE = .4;
  const SW = { t0:11.1, t1:11.5 }, BACK = { t0:19.9, t1:20.3 }, BLUR = { a:14, b:10 };
  const PUSH = [
    { z:1.3, in:3.2, hold:4.0, out:5.1, end:5.9, box:${BOX1} },        // Research reads its pages and ticks
    { z:1.3, in:16.9, hold:17.7, out:18.4, end:19.2, box:${BOX2} }     // Announce: Post to Slack, Approve, posted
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
