/* "Single loops": the key-frame mocks for three steady-component videos, one component per video (owner, 1 Dec: the first
   mock combined Agent tree, Trace view and Run cost in one run, and the owner wants one component per video instead).
   Each loop is square, Soft light, on a plain light-grey background, with the camera still except one push-in (1.3x) on the
   item that acts. Each component plays its own demo story and data from its install (r/core.json and its registry entry);
   the few changes made from outside are marked "OUTSIDE" below and listed on the page.
   The installs run on a Playwright virtual clock; at each key frame the component's markup is snapshotted and written into
   index.html beside this script as a 1080x1080 still. The pointer and the Agent tree's finishing pulse are drawn by the lab
   page, not by the components.
   Run: node lab/single-loops/make.js   (SCRATCH=<dir> for the harness page; PW=<path to playwright> if not on the path) */
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PW || 'playwright');
const REPO = path.resolve(__dirname, '../..');
const SCRATCH = process.env.SCRATCH || os.tmpdir();
const IDS = ['agent-tree', 'trace-view', 'run-cost'];
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };

/* ---------- the installs ---------- */
// Agent tree: its own run and story. OUTSIDE: the last step (Copy's "Post to Slack", which waits 2.6 s for a person to
// approve it) is left out so the loop fits about 12 s, and Copy finishes on its own words, "3 blurbs written". The preview's
// pointer story (a tooltip on Design's cost, then Approve) goes with it.
let atJs = part('agent-tree', '.js');
atJs = swapIn(atJs, /\n    \{ id:'cop1'[^\n]*/, '', 'tree cop1');
atJs = swapIn(atJs, "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' },", "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' }", 'tree comma');
atJs = swapIn(atJs, /    const ps = by\('cop1'\);[\s\S]*?set\(by\('cop'\), 'done', '3 blurbs posted'\);/, "    await c.wait(350); set(by('cop'), 'done', '3 blurbs written');", 'tree approval');
atJs = swapIn(atJs, /  \/\/ the preview's story: read how a branch's cost splits[\s\S]*?\n  \}\);\n/, '', 'tree story');
// Trace view: its own spans, pace and slow flag. OUTSIDE: its preview story (point at the tag, open the span after the end,
// close it) is replaced by two clicks from the harness, in the loop's order: fetch_page is opened as soon as it ends, while
// the rest of the run streams on, and closed after the end
let tvJs = part('trace-view', '.js');
tvJs = swapIn(tvJs, /  \/\/ the preview's story[\s\S]*?\n  \}\);\n/, '', 'trace story');
// Run cost: untouched. Its spend climbs by a random step every 90 ms; the harness seeds Math.random so every build is the same
const rcJs = part('run-cost', '.js');

/* ---------- the harness: the installs on one page, no wrapper ---------- */
const CSS = part('core', 'core.css') + '\n' + IDS.map(id => part(id, '.css')).join('\n');
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';
const harness = `<!doctype html><html lang="en" data-style="soft" data-theme="light"><head><meta charset="utf-8"><style>${CSS}
body{margin:0;background:#ebebeb;font-family:var(--dm-sans);font-size:14px;display:flex;gap:40px;padding:40px;align-items:flex-start}
.h{width:440px;flex:none}.h.w{width:600px}</style></head><body>
<div class="h">${part('agent-tree', '.html')}</div><div class="h w">${part('trace-view', '.html')}</div><div class="h">${part('run-cost', '.html')}</div>
<script>${SEED}\n${part('core', 'core.js')}\n${atJs}\n${tvJs}\n${rcJs}</script></body></html>`;
const HP = path.join(SCRATCH, 'single-loops-harness.html'); fs.writeFileSync(HP, harness);

// the moments to snapshot, in each component's own time (seconds from when it mounts), and the clicks the harness makes
const SNAP = {
  tree: { a:.8, b:3.6, c:4.3, d:5.4, e:7.0, f:10.6, g:12.3 },
  trace: { a:1.6, b:4.2, c:5.0, d:5.7, e:6.9, f:7.5, g:8.7 },
  cost: { a:1.4, b:4.1, c:8.0, d:9.75, e:10.9 }
};
const CLICK = [{ at:6.4, id:'trace-view', sel:'.trv-r[data-k="tool"]' }];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport:{ width:1800, height:1200 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const T0 = new Date('2026-12-01T10:00:00Z');
  await page.clock.install({ time:T0 });
  await page.clock.pauseAt(new Date(T0.getTime() + 1000));
  await page.goto('file://' + HP);
  const t0 = await page.evaluate(() => performance.now());
  const now = async () => (await page.evaluate(() => performance.now()) - t0) / 1000;
  const to = async t => { let n = await now(); while (n < t - .001){ await page.clock.runFor(Math.max(1, Math.min(32, Math.round((t - n) * 1000)))); n = await now(); } };
  // a component's markup once its own real-time entrances and crossfades have ended, without the phases and draw-ins that
  // would play again on the still page
  const snap = async id => {
    await page.waitForTimeout(1300);
    return page.evaluate(sel => {
      const s = document.querySelector(sel).cloneNode(true);
      s.querySelectorAll('[data-ph="in"]').forEach(e => e.removeAttribute('data-ph'));
      s.querySelectorAll('[data-drw],[data-sw]').forEach(e => { e.removeAttribute('data-drw'); e.removeAttribute('data-sw'); });
      s.querySelectorAll('[style]').forEach(e => { for (const p of [...e.style]) if (/grow/.test(p)) e.style.removeProperty(p); });
      s.querySelectorAll('.growing').forEach(e => e.classList.remove('growing'));
      s.querySelectorAll('.hand').forEach(e => e.remove());
      return s.innerHTML;
    }, `[data-c="${id}"] .stage-in`);
  };
  const ID = { tree:'agent-tree', trace:'trace-view', cost:'run-cost' };
  const jobs = [];
  for (const k in SNAP) for (const f in SNAP[k]) jobs.push({ at:SNAP[k][f], k, f });
  for (const c of CLICK) jobs.push({ ...c, click:true });
  jobs.sort((a, b) => a.at - b.at || (a.click ? -1 : 1));
  const S = { tree:{}, trace:{}, cost:{} }, LOG = {};
  for (const j of jobs){
    await to(j.at);
    if (j.click){ await page.evaluate(([id, sel]) => document.querySelector(`[data-c="${id}"] ${sel}`).click(), [j.id, j.sel]); continue; }
    S[j.k][j.f] = await snap(ID[j.k]);
  }
  // when the states the captions name happen, read from the run itself
  LOG.end = await page.evaluate(() => ({ tree:document.querySelector('.atr-m').textContent, trace:document.querySelector('.trv-st').textContent, cost:document.querySelector('.rc-stt').textContent }));
  S.sprite = await page.evaluate(() => document.getElementById('i-check').parentNode.outerHTML);
  await browser.close();
  if (errs.length){ console.error(errs.join('\n')); process.exit(1); }

  /* ---------- the stills ---------- */
  const ptr = '<svg class="kf-ptr" viewBox="0 0 20 24" aria-hidden="true"><path d="M2 1.5v18.2l4.6-4.4 3 7 3.1-1.3-3-6.9h6.4z"/></svg>';
  const tree = (s, ly) => ['agent-tree', S.tree[s], 0, ly], trace = (s, ly) => ['trace-view', S.trace[s], 1, ly], cost = (s, ly) => ['run-cost', S.cost[s], 0, ly];
  const RES = ['.atr-n[data-id="res"]>.atr-b', '.atr-n[data-id="res1"]>.atr-b'], FETCH = '.trv-r[data-k="tool"]', CAP = ['.rc-track', '.rc-st'];
  const LOOPS = [
    { id:'agent-tree', name:'Agent tree', len:'13.2 s',
      lede:'The orchestrator splits the work between three agents, each agent works through its steps, one step fails and is rerouted, and the run finishes. The push-in is on Research as it finishes. The finishing pulse is drawn by the lab page: the component has no pulse when a run completes.',
      outside:'Data and story are the component’s own, with one cut: the last step (Copy’s “Post to Slack”, which waits 2.6 s for a person to approve it) is left out to bring the loop near 12 s, so Copy ends on its own “3 blurbs written”.',
      F:[
        { t:'0.0–0.8 s', c:'The orchestrator, “Splitting the work”, starts alone. Its line draws down and Research rises in, already working.', l:[tree('a')] },
        { t:'0.8–3.6 s', c:'Design, then Copy (queued), then each agent’s steps rise in one after another: “3 agents at work”. The accent band runs down to each working step; times and costs tick up.', l:[tree('b')] },
        { t:'3.4–4.3 s', c:'Push in 1.3× on Research and its step as “Reading 3 of 5” turns to “Reading 5 of 5”.', l:[tree('c')], z:1.3, f:RES },
        { t:'4.3–5.8 s', c:'Held: Read the pages ticks green (“5 pages, 12k words”), then Research ticks (“Notes in Pricing v4”) and its time and cost stop. Out to 1.0 by 6.5 s.', l:[tree('d')], z:1.3, f:RES },
        { t:'6.5–7.8 s', c:'Brand tokens fails on “Missing accent.600”: a red cross, and the reroute offer “Use accent.500” opens under it.', l:[tree('e')] },
        { t:'7.8–11.3 s', c:'The orchestrator reroutes it: Retry tokens rises in and ticks, Design ticks, and Copy writes its 3 blurbs.', l:[tree('f')] },
        { t:'11.6–12.4 s', c:'Finishing moment. The run is Done. A pulse runs back up from each finished step, along the lines, to the orchestrator (lab layer, in the band’s own accent).', l:[tree('g')], pulse:.5 },
        { t:'12.4–13.2 s', c:'The pulses meet at the orchestrator and its mark answers with one neutral ring. Hold, then blur back to frame 1 (12.9–13.2 s).', l:[tree('g')], pulse:1 }
      ] },
    { id:'trace-view', name:'Trace view', len:'10.6 s',
      lede:'The run streams in behind the playhead. fetch_page runs past 2 s and is flagged slow; the camera pushes in on it, the pointer opens it, and the run ends with the header’s totals settling.',
      outside:'Spans, pace, flag and words are the component’s own. Its preview story points at the tag, waits for the end, then opens fetch_page; here the pointer opens it as soon as it has ended (6.4 s), so the end of the run comes last.',
      F:[
        { t:'0.0–1.7 s', c:'The empty trace, “Running”. From 0.6 s the playhead runs and “Plan the steps” streams in behind it.', l:[trace('a')] },
        { t:'1.7–4.4 s', c:'“Search saved notes” and fetch_page join; the key counts each kind. fetch_page’s bar keeps growing behind the playhead.', l:[trace('b')] },
        { t:'4.4–5.1 s', c:'Push in 1.3× on fetch_page as it nears 2 s.', l:[trace('c')], z:1.3, f:FETCH },
        { t:'5.3–6.0 s', c:'Held: past 2 s it turns amber and hatched and takes the “slow” tag; it ends at 2.46 s.', l:[trace('d')], z:1.3, f:FETCH },
        { t:'6.2–6.9 s', c:'Still held: the pointer arrives and clicks fetch_page (6.4 s); its row takes the selected fill and its details open at the card’s foot.', l:[trace('e')], z:1.3, f:FETCH, p:FETCH + ' .trv-nm' },
        { t:'6.9–7.6 s', c:'Out to 1.0: the details show Kind, Starts at, Latency 2.46s, Tokens, Input and Output, while Summariser and its call stream on.', l:[trace('f')] },
        { t:'7.6–9.2 s', c:'Finishing moment. Final answer, and the playhead reaches the end: “Done · 6 spans, 1 slow”, 4.82s and the token total settle, and the playhead fades.', l:[trace('g')] },
        { t:'9.2–10.6 s', c:'The pointer closes the details (9.4 s, as the preview story does), then a blur back to frame 1 (10.0–10.4 s).', l:[trace('g')], p:'.trv-x' }
      ] },
    { id:'run-cost', name:'Run cost', len:'11.8 s',
      lede:'The pointer starts the run, the credits climb toward the 90% marker, and the camera pushes in as the run pauses there. The component’s own words throughout.',
      outside:'Untouched: the run starts by the component’s own Start run (it presses itself 1.5 s after mounting; the pointer is drawn pressing it). Only Math.random is seeded so the climb is the same every build. Video time is the component’s time less 0.6 s.',
      F:[
        { t:'0.0–0.9 s', c:'Idle at 0 / 2,000, Pause at 90% on. The pointer glides in and presses Start run (0.9 s).', l:[cost('a')], p:'.rc-go' },
        { t:'0.9–3.5 s', c:'“Running”: the button becomes Stop, the credits count up and the bar fills in the accent; tokens and tool calls count under it.', l:[cost('b')] },
        { t:'3.5–8.4 s', c:'The climb goes on toward the marker at 1,800.', l:[cost('c')] },
        { t:'8.4–9.2 s', c:'Push in 1.3× on the marker and the status as the bar closes in on it.', l:[cost('d')], z:1.3, f:CAP },
        { t:'9.65–10.6 s', c:'Finishing moment. The bar meets the marker at 1,800: “Paused at 90%” in orange, the bar turns orange and the button becomes Raise cap.', l:[cost('e')], z:1.3, f:CAP },
        { t:'10.6–11.3 s', c:'Held, then out to 1.0 by 11.3 s on the paused card.', l:[cost('e')] },
        { t:'11.3–11.8 s', c:'The loop: Run cost has no way back to Idle from here (Raise cap carries on to 2,000), so the paused card blurs out as frame 1 sharpens in; the pointer glides back.', l:[cost('e', 'out'), cost('a', 'in')] }
      ] }
  ];
  const card = (id, snap, wide) => `<div class="card${wide ? ' wide' : ''}" data-c="${id}"><div class="stage-in">${snap}</div></div>`;
  const fig = (x, i) => `<figure class="kf"><div class="kf-sq"><div class="kf-v"><div class="kf-cam"${x.z ? ` data-z="${x.z}" data-f='${JSON.stringify([].concat(x.f))}'` : ''}${x.p ? ` data-p='${x.p}'` : ''}${x.pulse ? ` data-pulse="${x.pulse}"` : ''}>
${x.l.map(([id, s, wide, ly]) => `<div class="kf-c${wide ? ' w' : ''}${ly ? ' ' + ly : ''}">${card(id, s, wide)}</div>`).join('\n')}
${x.p ? ptr : ''}</div></div></div>
<figcaption><span class="kf-n">${i + 1}</span><span class="kf-t">${x.t}${x.z ? ` · ${x.z}×` : ''}</span><span class="kf-d">${x.c}</span></figcaption></figure>`;
  const sec = L => `<section class="loop" id="${L.id}"><header class="lab-h"><b>${L.name}</b><span class="muted">Square loop, about ${L.len}, Soft light</span><p>${L.lede}</p><p class="out">${L.outside}</p></header>
<div class="grid">
${L.F.map(fig).join('\n')}
</div></section>`;

  const page$ = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Single loops · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: "Single loops", the key-frame mocks for three steady-component videos, one component per video: Agent tree, Trace
     view and Run cost, each square, Soft light, on a plain light-grey background, still except one 1.3x push-in. Stills only,
     for the owner to approve before anything is animated. The components are the installs (r/core.json and each one's registry
     entry), each with its own story and data, snapshotted on a virtual clock; the pointer and the Agent tree's finishing pulse
     are this page's own layer. Written by make.js beside this page: edit that, not this -->
<style>
@font-face{font-family:"Inter";font-weight:400;font-display:swap;src:url(../../fonts/inter-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;font-display:swap;src:url(../../fonts/inter-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:600;font-display:swap;src:url(../../fonts/inter-latin-600-normal.woff2) format("woff2")}
${CSS}
/* the lab's own page */
html,body{margin:0}
body{background:var(--dm-page);color:var(--dm-fg);font-family:var(--dm-sans);font-size:14px}
.loop{max-width:1560px;margin:0 auto;padding:24px 16px 40px}
.lab-h{display:flex;flex-direction:column;gap:4px;margin-bottom:16px}
.lab-h b{font-weight:500}
.lab-h .muted{color:var(--dm-muted);font-size:13px}
.lab-h p{margin:0;color:var(--dm-fg2);font-size:13px;max-width:880px;line-height:1.5}
.lab-h p.out{color:var(--dm-muted)}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 16px}
@media (max-width:1100px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.grid{grid-template-columns:minmax(0,1fr)}}
.kf{margin:0;min-width:0;display:flex;flex-direction:column;gap:8px}
/* a frame: 1080x1080, scaled to its column; the plain light-grey background of the video */
.kf-sq{position:relative;width:100%;aspect-ratio:1;overflow:hidden;border-radius:8px;background:#ebebeb}
.kf-v{position:absolute;left:0;top:0;width:1080px;height:1080px;transform-origin:0 0;transform:scale(var(--k,.4))}
/* the camera: the component sits centred at its loop's base scale, and a push-in scales about its focus */
.kf-cam{position:absolute;inset:0;transform-origin:0 0}
.kf-c{position:absolute;left:50%;top:50%;width:440px;transform:translate(-50%,-50%)}
.kf-c.w{width:600px}
.kf-c>[data-c]{width:100%}
.kf-c>[data-c]>.stage-in{max-width:none}
/* the blur swap, halfway: the old view blurred and fading, the new one sharpening in the same place */
.kf-c.out{filter:blur(13px);opacity:.25}
.kf-c.in{filter:blur(3px);opacity:.7}
/* the pointer, pressed (it shrinks 13%) */
.kf-ptr{position:absolute;width:20px;height:24px;fill:#111;stroke:#fff;stroke-width:1.4;stroke-linejoin:round;transform-origin:2px 1.5px;transform:scale(.87);filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))}
/* Agent tree's finishing moment, a showcase-only layer: the component's own band runs back up each route to the
   orchestrator, and its mark answers with one neutral ring */
.kf-cam[data-pulse] .atr-bd path{stroke-width:2}
.kf-ring{position:absolute;border-radius:50%;border:1.5px solid var(--dm-line-strong);opacity:.45;pointer-events:none}
figcaption{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;font-size:13px;line-height:1.45;color:var(--dm-fg2)}
.kf-n{grid-row:span 2;font-weight:500;color:var(--dm-fg);font-variant-numeric:tabular-nums}
.kf-t{font-weight:500;color:var(--dm-fg);font-variant-numeric:tabular-nums}
/* stills: once the entrances are over, nothing moves */
.still .kf *{animation-play-state:paused!important}
</style>
</head>
<body>
${S.sprite}
${LOOPS.map(sec).join('\n')}
<script>
/* the frames' scale and camera. Each loop has one base scale, from its largest frame, so its camera is still; a push-in
   brings its focus halfway to the centre at the base x its zoom. The pointer sits on its target, in the camera's space */
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  function rectIn(cam, el){ var a = cam.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x:b.left - a.left, y:b.top - a.top, w:b.width, h:b.height }; }
  function mk(t, a){ var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  // the pulse: the routes from the orchestrator to each finished step (the dimmed failed step is left out), drawn as the
  // band draws them, with every band's front the same distance from the orchestrator, so they meet on the shared lines
  function pulse(cam, u){
    var tree = cam.querySelector('.atr-tree'), svg = tree.querySelector('.atr-ln'), tb = tree.getBoundingClientRect(), sc = tb.width / tree.offsetWidth;
    var R = parseFloat(getComputedStyle(tree.closest('.atr')).getPropertyValue('--dm-atr-r')) || 8;
    var rows = [].slice.call(tree.querySelectorAll('.atr-n')).filter(function(n){ return !n.hidden && !n.hasAttribute('data-dim'); });
    var at = function(n){ var b = n.querySelector(':scope>.atr-b .atr-g').getBoundingClientRect(); return { x:(b.left + b.width / 2 - tb.left) / sc, y:(b.top + b.height / 2 - tb.top) / sc, r:b.width / sc / 2 }; };
    var leaves = rows.filter(function(n){ return !rows.some(function(k){ return k !== n && k.parentElement.closest('.atr-n') === n; }); });
    var root = rows[0], o = at(root), BAND = 210, CORE = .541, paths = [];
    leaves.forEach(function(leaf){
      var chain = []; for (var n = leaf; n && n !== root; n = n.parentElement.closest('.atr-n')) chain.unshift(n);
      var d = 'M' + o.x + ' ' + (o.y + o.r - 1), px = o.x;
      chain.forEach(function(n){ var p = at(n); d += 'L' + px + ' ' + (p.y - R) + 'Q' + px + ' ' + p.y + ' ' + (px + R) + ' ' + p.y + 'L' + p.x + ' ' + p.y; px = p.x; });
      var path = mk('path', { d:d }); svg.appendChild(path); paths.push(path);
    });
    var far = Math.max.apply(null, paths.map(function(p){ return p.getTotalLength(); })), front = (far + 20) * (1 - u) - BAND * (1 - CORE) * u;
    var defs = svg.querySelector('defs') || svg.insertBefore(mk('defs', {}), svg.firstChild), g = mk('g', { class:'atr-bd' }); svg.appendChild(g);
    paths.forEach(function(p, i){
      var len = p.getTotalLength(); p.remove(); if (front > len) return;
      var s = Math.max(-BAND, front), gid = 'pl' + Math.random().toString(36).slice(2), gr = mk('linearGradient', { id:gid, gradientUnits:'userSpaceOnUse' });
      [[1, 'l0'], [.781, 'l2'], [CORE, 'c'], [.19, 'l1'], [0, 'l0']].forEach(function(st){ gr.appendChild(mk('stop', { class:st[1], offset:1 - st[0] })); });
      var a = p.getPointAtLength(Math.max(0, s)), b = p.getPointAtLength(Math.min(len, s + BAND));
      gr.setAttribute('x1', a.x); gr.setAttribute('y1', a.y + (a.y === b.y && a.x === b.x ? .01 : 0)); gr.setAttribute('x2', b.x + (a.x === b.x ? .01 : 0)); gr.setAttribute('y2', b.y + (a.y === b.y ? .01 : 0));
      defs.appendChild(gr);
      var q = mk('path', { d:p.getAttribute('d'), stroke:'url(#' + gid + ')' }); q.style.strokeDasharray = BAND + ' ' + (len + BAND * 2); q.style.strokeDashoffset = -s; g.appendChild(q);
    });
    // the pulses have arrived: the orchestrator's mark answers with one ring, partway out (about 1.9x the mark, fading)
    if (u >= 1){ var m = rectIn(cam, root.querySelector(':scope>.atr-b .atr-g')), ring = document.createElement('i'), k = 1.9;
      ring.className = 'kf-ring'; ring.style.left = (m.x + m.w / 2 - m.w * k / 2) + 'px'; ring.style.top = (m.y + m.h / 2 - m.h * k / 2) + 'px'; ring.style.width = ring.style.height = (m.w * k) + 'px'; cam.appendChild(ring); }
  }
  function place(){
    document.querySelectorAll('.loop').forEach(function(loop){
      var cams = [].slice.call(loop.querySelectorAll('.kf-cam')), W = 0, H = 0;
      cams.forEach(function(cam){ cam.parentNode.style.transform = 'none'; cam.style.transform = 'none'; var c = cam.querySelector('.kf-c .panel'); W = Math.max(W, c.offsetWidth); H = Math.max(H, c.offsetHeight); });
      // the base scale: the largest frame at most 840px across in the 1080 frame, never above 1.7, and small enough that a
      // push-in keeps the card's full width in the frame (48px in from each side)
      var Z = Math.max.apply(null, cams.map(function(c){ return +c.dataset.z || 1; })), B = Math.min(1.7, 840 / W, 840 / H, 984 / (Z * W));
      cams.forEach(function(cam){
        var v = cam.parentNode, z = +cam.dataset.z || 1, fx = 540, fy = 540, fr = null;
        if (cam.dataset.pulse) pulse(cam, +cam.dataset.pulse);
        if (cam.dataset.f){ var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          JSON.parse(cam.dataset.f).forEach(function(s){ var r = rectIn(cam, cam.querySelector(s)); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
          fx = (x0 + x1) / 2; fy = (y0 + y1) / 2; fr = { x0:x0, y0:y0, x1:x1, y1:y1 }; }
        if (cam.dataset.p){ var t = rectIn(cam, cam.querySelector(cam.dataset.p)), p = cam.querySelector('.kf-ptr'); p.style.left = (t.x + Math.min(t.w, 60) * .6) + 'px'; p.style.top = (t.y + t.h * .45) + 'px'; }
        var c = cam.querySelector('.kf-c .panel'), r = rectIn(cam, c);
        if (fr){ fx = (fx + r.x + r.w / 2) / 2; fy = (fy + r.y + r.h / 2) / 2; }
        var S = B * z, tx = 540 - S * fx, ty = 540 - S * fy, M = 48;
        // keep the whole card in the frame when it fits; when it doesn't, keep the focus in the frame
        if (r.w * S <= 1080 - 2 * M) tx = Math.min(Math.max(tx, M - S * r.x), 1080 - M - S * (r.x + r.w));
        else if (fr) tx = Math.min(Math.max(tx, 1080 - M - S * fr.x1), M - S * fr.x0);
        if (r.h * S <= 1080 - 2 * M) ty = Math.min(Math.max(ty, M - S * r.y), 1080 - M - S * (r.y + r.h));
        else if (fr) ty = Math.min(Math.max(ty, 1080 - M - S * fr.y1), M - S * fr.y0);
        cam.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + S + ')';
        v.style.transform = '';
      });
    });
  }
  function fit(){ document.querySelectorAll('.kf-sq').forEach(function(q){ q.style.setProperty('--k', q.clientWidth / 1080); }); }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function(){ place(); fit(); });
  addEventListener('resize', fit);
  setTimeout(function(){ document.body.classList.add('still'); }, 1600);
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, 'index.html'), page$);
  console.log('wrote', path.join(__dirname, 'index.html'), JSON.stringify(LOG));
})().catch(e => { console.error(e); process.exit(1); });
