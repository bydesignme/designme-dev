/* "An agent at work": the key-frame mock for the steady-component video (owner, 1 Dec: two video formats).
   One agent run seen three ways, Agent tree, Trace view and Run cost, with the same run, names, tokens, credits and times.
   This script builds the three installs (r/core.json and each component's registry entry) with the run's data set in place
   of their demo data, drives them on a virtual clock in Playwright, snapshots each component's markup at every key frame
   and writes index.html beside it: the frames as stills, 1080x1080 each, Soft light, on a plain light-grey background.
   Run: node lab/agent-at-work/make.js   (SCRATCH=<dir> for the harness page; PW=<path to playwright> if not on the path) */
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PW || 'playwright');
const REPO = path.resolve(__dirname, '../..');
const SCRATCH = process.env.SCRATCH || os.tmpdir();
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };

/* ---------- the run: one source for all three components ---------- */
// seconds from the run's start. tk is the tokens a span used; credits are tokens x CR
const CR = .22, BUDGET = 2000, CAP = 1800;
const SPANS = [
  { id:'plan', k:'llm', n:'Plan the steps', s:.05, d:.6, tk:1240, lv:0, in:'Research competitor pricing', out:'Search, read 5 pages, compare, write' },
  { id:'res', k:'agent', n:'Researcher', s:.7, d:3.1, lv:0, in:'Find competitor pricing pages', out:'3 plans found' },
  { id:'search', k:'tool', n:'web_search', s:.8, d:2.5, tk:960, lv:1, in:'"competitor pricing", top 5', out:'5 pages, 3 with plans' },
  { id:'fetch', k:'tool', n:'fetch_page', s:3.3, d:.5, tk:1880, lv:1, in:'GET 5 pricing pages', out:'200 OK, 5 pages, 3 plans' },
  { id:'ana', k:'agent', n:'Analyst', s:3.85, d:1.0, lv:0, in:'3 plans from 3 competitors', out:'A table of 3 plans' },
  { id:'cmp', k:'llm', n:'Compare 3 plans', s:3.9, d:.9, tk:2160, lv:1, in:'3 plans, 1,880 tokens', out:'Pro is 12% under the median' },
  { id:'wri', k:'agent', n:'Writer', s:4.9, d:1.0, lv:0, in:'The table of 3 plans', out:'A 120-word summary' },
  { id:'draft', k:'llm', n:'Write the summary', s:4.95, d:.9, tk:2400, lv:1, in:'The table and the notes', out:'120 words, 3 prices' }
];
const tokensAt = t => SPANS.reduce((a, x) => a + (x.tk || 0) * Math.max(0, Math.min(1, (t - x.s) / x.d)), 0);
const toolsAt = t => SPANS.filter(x => x.k === 'tool' && t >= x.s).length;
// when the spend reaches the cap (90% of the budget): the run pauses there
let PAUSE = 0; while (tokensAt(PAUSE) * CR < CAP) PAUSE += .001;
// Run cost's numbers at a moment of the run: input and output tokens split 3:1
const costAt = t => { const tk = Math.min(tokensAt(t), CAP / CR), inT = Math.round(tk * .75); return { used:Math.min(CAP, Math.round(tk * CR)), in:inT, out:Math.round(tk) - inT, tools:toolsAt(t) }; };

/* ---------- the installs, with the run's data in place of their demo data ---------- */
const TITLE = 'Research competitor pricing';
// Agent tree: the HTML install has no data props (React's AgentTree takes root, title and formatCost), so its RUN, its spend
// and its story are set here; everything else (rows, lines, bands, marks, sums) is the install's own code
let atJs = part('agent-tree', '.js');
atJs = swapIn(atJs, /const RUN = \[[\s\S]*?\n  \];/, `const RUN = [
    { id:'root', n:'Orchestrator', t:'Planning the steps', ic:'spark', s:'run' },
    { id:'res', p:'root', n:'Researcher', t:'5 competitor pages', ic:'globe', av:'l' },
    { id:'search', p:'res', n:'web_search', t:'"competitor pricing"', ic:'search' },
    { id:'fetch', p:'res', n:'fetch_page', t:'Reading 5 pages', ic:'file-text' },
    { id:'ana', p:'root', n:'Analyst', t:'Compare 3 plans', ic:'chart', av:'p' },
    { id:'wri', p:'root', n:'Writer', t:'Write the summary', ic:'edit', av:'m' }
  ];
  const SP = ${JSON.stringify(SPANS)}, OWN = { root:['plan'], search:['search'], fetch:['fetch'], ana:['cmp'], wri:['draft'] };`, 'tree RUN');
// formatCost: credits, as Run cost counts them
atJs = swapIn(atJs, "const money = v => '$' + v.toFixed(2)", "const money = v => Math.round(v).toLocaleString('en-US') + ' cr'", 'tree money');
atJs = swapIn(atJs, /  c\.every\(100, \(\) => \{\n    if \(ended\) return; const now = performance\.now\(\);\n.*\n    paint\(\);\n  \}\);/, `  c.every(100, () => {
    if (ended) return; const now = performance.now(), rt = (now - t0) / 1000;
    for (const n of N) if (here(n)){
      if (OWN[n.id]){ n.tok = SP.filter(x => OWN[n.id].includes(x.id)).reduce((a, x) => a + x.tk * Math.max(0, Math.min(1, (rt - x.s) / x.d)), 0); n.cost = n.tok * ${CR}; }
      if (n.s === 'run') n.secs = (now - n.t0) / 1000;
    }
    paint();
  });`, 'tree spend');
atJs = swapIn(atJs, /  c\.run\(async \(\) => \{[\s\S]*\n  paint\(\);\n\}\);\s*$/, `  r.__rt = () => (performance.now() - t0) / 1000;
  c.run(async () => {
    const at = async s => { const w = t0 + s * 1000 - performance.now(); if (w > 0) await c.wait(w); };
    await at(.65); say(T, 'Split into 3 agents');
    await arrive(by('res'), 'run', 'Finding pricing pages'); await arrive(by('search'), 'run');
    await arrive(by('ana'), 'queued'); await arrive(by('wri'), 'queued');
    await at(3.3); set(by('search'), 'done', '5 pages found'); await arrive(by('fetch'), 'run');
    await at(3.8); set(by('fetch'), 'done', '3 plans read'); set(by('res'), 'done', '3 plans found'); set(by('ana'), 'run', 'Comparing 3 plans');
    await at(4.9); set(by('ana'), 'done', 'Pro is 12% under'); set(by('wri'), 'run', 'Writing the summary');
  });
  paint();
});
`, 'tree story');
const atHtml = swapIn(part('agent-tree', '.html'), 'Redesign the pricing page', TITLE, 'tree title');

// Trace view: the same spans (React's TraceView takes title, spans and time); the time is set from outside (__T), as the
// React prop does, in place of the install's own clock and story
let tvJs = part('trace-view', '.js');
tvJs = swapIn(tvJs, 'const SPAN = 5, SLOW = 2, PACE = 1.5;', 'const SPAN = 6, SLOW = 2, PACE = 1.5;', 'trace span');
tvJs = swapIn(tvJs, /const S = \[[\s\S]*?\n  \];/, 'const S = ' + JSON.stringify(SPANS.map(({ id, k, n, s, d, tk, lv, in:i, out }) => ({ id, k, n, s, d, tk, lv, in:i, out }))) + ';', 'trace spans');
tvJs = swapIn(tvJs, /  c\.later\(600, \(\) => \{ const t0[^\n]*\n/, '  r.__T = v => { T = Math.min(END, v); txtAt = -1e9; paint(); }; r.__open = id => open(S.find(x => x.id === id));\n', 'trace clock');
tvJs = swapIn(tvJs, /  \/\/ the preview's story[\s\S]*?\n  \}\);\n/, '', 'trace story');
const tvHtml = swapIn(part('trace-view', '.html'), 'Pricing research', TITLE, 'trace title');

// Run cost: the numbers are set from outside (__set), as React's RunCost props used, status and rows set them, with the
// install's own state changes (the tag, the fill, the button's words and kind)
let rcJs = part('run-cost', '.js');
rcJs = swapIn(rcJs, /  c\.auto\(1500[^\n]*\n/, `  r.__set = o => { used = o.used; inT = o.in; outT = o.out; tools = o.tools; paint(); status(o.st, o.cls); swap(gl(), o.btn); go.className = 'pill ' + o.kind + ' sm rc-go'; fill.style.background = o.fill; };\n`, 'run cost auto');
const rcHtml = part('run-cost', '.html');

/* ---------- the harness: the installs on a page, no wrapper ---------- */
const CSS = part('core', 'core.css') + '\n' + ['agent-tree', 'trace-view', 'run-cost'].map(id => part(id, '.css')).join('\n');
const harness = `<!doctype html><html lang="en" data-style="soft" data-theme="light"><head><meta charset="utf-8"><style>${CSS}
body{margin:0;background:#ebebeb;font-family:var(--dm-sans);font-size:14px;display:flex;gap:40px;padding:40px;align-items:flex-start}
.h{width:440px;flex:none}.h.w{width:600px}</style></head><body>
<div class="h">${atHtml}</div><div class="h w">${tvHtml}</div><div class="h">${rcHtml}</div>
<script>${part('core', 'core.js')}\n${atJs}\n${tvJs}\n${rcJs}</script></body></html>`;
const HP = path.join(SCRATCH, 'agent-at-work-harness.html'); fs.writeFileSync(HP, harness);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport:{ width:1800, height:1200 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const T0 = new Date('2026-12-01T10:00:00Z');
  await page.clock.install({ time:T0 });
  await page.clock.pauseAt(new Date(T0.getTime() + 1000));
  await page.goto('file://' + HP);
  await page.waitForFunction(() => document.querySelector('[data-c="agent-tree"] .stage-in').__rt && document.querySelector('[data-c="run-cost"] .stage-in').__set);
  const st = id => `document.querySelector('[data-c="${id}"] .stage-in')`;
  const treeTo = async t => { while (await page.evaluate(`${st('agent-tree')}.__rt()`) < t) await page.clock.runFor(32); };
  // a snapshot of a component's markup once its own (real-time) entrances and crossfades have ended, without the phases
  // and draw-ins that would play again on the still page
  const snap = async id => {
    await page.waitForTimeout(1300);
    return page.evaluate(sel => {
      const s = document.querySelector(sel).cloneNode(true);
      s.querySelectorAll('[data-ph="in"]').forEach(e => e.removeAttribute('data-ph'));
      s.querySelectorAll('[data-drw],[data-sw]').forEach(e => { e.removeAttribute('data-drw'); e.removeAttribute('data-sw'); });
      s.querySelectorAll('[style]').forEach(e => { for (const p of [...e.style]) if (/grow/.test(p)) e.style.removeProperty(p); });
      s.querySelectorAll('.growing').forEach(e => e.classList.remove('growing'));
      return s.innerHTML;
    }, `[data-c="${id}"] .stage-in`);
  };
  const S = {};
  await treeTo(1.45); S.tree1 = await snap('agent-tree');
  await treeTo(2.95); S.tree2 = await snap('agent-tree');
  await treeTo(4.1); S.tree3 = await snap('agent-tree');
  await treeTo(4.45); S.tree4 = await snap('agent-tree');
  // (then the virtual clock runs on a second, so the card's grow() and the crossfades reach their end; the tree is done by now)
  const T = async v => { await page.evaluate(`${st('trace-view')}.__T(${v})`); await page.clock.runFor(1000); await page.evaluate(`${st('trace-view')}.__T(${v})`); };
  await T(.2); S.trace0 = await snap('trace-view');
  await T(2.4); S.trace1 = await snap('trace-view');
  await T(3.0); S.trace2 = await snap('trace-view');
  await T(3.4); S.trace3 = await snap('trace-view');
  await page.evaluate(`${st('trace-view')}.__open('search')`); await T(4.2); S.trace4 = await snap('trace-view');
  const RC = async o => { await page.evaluate(`${st('run-cost')}.__set(${JSON.stringify(o)})`); await page.clock.runFor(1000); };
  const run = costAt(4.3), stop = costAt(PAUSE);
  await RC({ ...run, st:'Running', cls:'b', btn:'Stop', kind:'line', fill:'var(--dm-accent-mark,var(--dm-accent))' }); S.rc1 = await snap('run-cost');
  await RC({ ...stop, st:'Paused at 90%', cls:'warn', btn:'Raise cap', kind:'primary', fill:'var(--dm-warn-mark)' }); S.rc2 = await snap('run-cost');
  S.sprite = await page.evaluate(() => document.getElementById('i-check').parentNode.outerHTML);
  await browser.close();
  if (errs.length){ console.error(errs.join('\n')); process.exit(1); }

  /* ---------- the stills ---------- */
  const card = (id, snap, wide) => `<div class="card${wide ? ' wide' : ''}" data-c="${id}"><div class="stage-in">${snap}</div></div>`;
  const tree = s => ['agent-tree', s, 0], trace = s => ['trace-view', s, 1], cost = s => ['run-cost', s, 0];
  const ptr = '<svg class="kf-ptr" viewBox="0 0 20 24" aria-hidden="true"><path d="M2 1.5v18.2l4.6-4.4 3 7 3.1-1.3-3-6.9h6.4z"/></svg>';
  const F = [
    { t:'0.0–1.0 s', c:'Agent tree. The orchestrator, “Research competitor pricing”, starts. Its line draws down and Researcher rises in.', l:[tree(S.tree1)] },
    { t:'1.0–2.4 s', c:'web_search, Analyst and Writer rise in one after another, the last two queued. The accent band runs to the step at work; times and credits tick up.', l:[tree(S.tree2)] },
    { t:'2.4–3.6 s', c:'Push in 1.3× on Researcher as it ticks done: both steps done, 3s and its credits. Out to 1.0 by 4.0 s as the band moves to Analyst.', l:[tree(S.tree3)], z:1.3, f:'.atr-n[data-id="res"]>.atr-b' },
    { t:'4.0–4.3 s', c:'Blur swap in the same place: the tree blurs out as Trace view sharpens in, at the start of the same run.', l:[[...tree(S.tree4), 'out'], [...trace(S.trace0), 'in']] },
    { t:'4.3–5.4 s', c:'Trace view. The same run streams on the time axis behind the playhead: the plan done, web_search 1.6 s in.', l:[trace(S.trace1)] },
    { t:'5.4–6.4 s', c:'Push in 1.3× on web_search: past 2 s it turns amber and hatched and takes the “slow” tag. The camera holds.', l:[trace(S.trace2)], z:1.3, f:'.trv-r[data-k="tool"]' },
    { t:'6.4–7.2 s', c:'Still held: web_search ends at 2.50 s and the pointer clicks it.', l:[trace(S.trace3)], z:1.3, f:'.trv-r[data-k="tool"]', p:'.trv-r[data-k="tool"] .trv-nm' },
    { t:'7.2–8.4 s', c:'Out to 1.0: its details open at the card’s foot while Analyst works on. Then a blur swap to Run cost (8.4–8.7 s).', l:[trace(S.trace4)] },
    { t:'8.7–10.6 s', c:`Run cost. Credits count up toward the 90% marker, with the tokens and tool calls under them: ${run.used.toLocaleString('en-US')} of 2,000.`, l:[cost(S.rc1)] },
    { t:'10.6–13.0 s', c:'Push in on the marker and the tag: the bar reaches 1,800, the run pauses, the bar and tag turn orange and the button becomes Raise cap. Hold, out by 12.6 s, then blur back to frame 1.', l:[cost(S.rc2)], z:1.3, f:['.rc-cap', '.rc-st'] }
  ];
  const fig = (x, i) => `<figure class="kf"><div class="kf-sq"><div class="kf-v"><div class="kf-cam"${x.z ? ` data-z="${x.z}" data-f='${JSON.stringify([].concat(x.f))}'` : ''}${x.p ? ` data-p='${x.p}'` : ''}>
${x.l.map(([id, s, wide, ly]) => `<div class="kf-c${wide ? ' w' : ''}${ly ? ' ' + ly : ''}">${card(id, s, wide)}</div>`).join('\n')}
${x.p ? ptr : ''}</div></div></div>
<figcaption><span class="kf-n">${i + 1}</span><span class="kf-t">${x.t}${x.z ? ` · ${x.z}×` : ''}</span><span class="kf-d">${x.c}</span></figcaption></figure>`;

  const page$ = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>An agent at work · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: "An agent at work", the key-frame mock for a steady-component video (square, about 13 s, Soft light, looping).
     One agent run seen three ways: Agent tree, Trace view and Run cost, with the same run, names, tokens, credits and times.
     Stills only, for the owner to approve before anything is animated. Each frame is a 1080x1080 square; the components are
     the installs (r/core.json and each one's registry entry) with the run's data in place of their demo data, snapshotted
     on a virtual clock. Written by make.js beside this page: edit that, not this -->
<style>
@font-face{font-family:"Inter";font-weight:400;font-display:swap;src:url(../../fonts/inter-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;font-display:swap;src:url(../../fonts/inter-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:600;font-display:swap;src:url(../../fonts/inter-latin-600-normal.woff2) format("woff2")}
${CSS}
/* the lab's own page */
html,body{margin:0}
body{background:var(--dm-page);color:var(--dm-fg);font-family:var(--dm-sans);font-size:14px}
.lab-h{max-width:1560px;margin:0 auto;padding:16px 16px 0;display:flex;flex-direction:column;gap:4px}
.lab-h b{font-weight:500}
.lab-h p{margin:0;color:var(--dm-muted);font-size:13px;max-width:880px}
main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 16px;max-width:1560px;margin:0 auto;padding:16px 16px 48px}
@media (max-width:1100px){main{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){main{grid-template-columns:minmax(0,1fr)}}
.kf{margin:0;min-width:0;display:flex;flex-direction:column;gap:8px}
/* a frame: 1080x1080, scaled to its column; the plain light-grey background of the video */
.kf-sq{position:relative;width:100%;aspect-ratio:1;overflow:hidden;border-radius:8px;background:#ebebeb}
.kf-v{position:absolute;left:0;top:0;width:1080px;height:1080px;transform-origin:0 0;transform:scale(var(--k,.4))}
/* the camera: the components sit centred at the base scale (1.2), and a push-in scales about its focus */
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
figcaption{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;font-size:13px;line-height:1.45;color:var(--dm-fg2)}
.kf-n{grid-row:span 2;font-weight:500;color:var(--dm-fg);font-variant-numeric:tabular-nums}
.kf-t{font-weight:500;color:var(--dm-fg);font-variant-numeric:tabular-nums}
/* stills: once the entrances are over, nothing moves */
.still .kf *{animation-play-state:paused!important}
</style>
</head>
<body>
${S.sprite}
<header class="lab-h"><b>An agent at work</b><p>Key frames for the steady video: square, about 13 s, Soft light, looping. One run in Agent tree, Trace view and Run cost, each centred on a plain light-grey background; the camera stays still and only pushes in on the item that acts. Between components the old one blurs out as the next sharpens in the same place (about 300 ms).</p></header>
<main>
${F.map(fig).join('\n')}
</main>
<script>
/* the frames' scale and camera: the base framing is 1.2 about the frame's centre; a push-in brings its focus to the centre
   at 1.2 x its zoom. The pointer sits on its target, in the camera's space */
(function(){
  var B = 1.2;
  function rectIn(cam, el){ var a = cam.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x:b.left - a.left, y:b.top - a.top, w:b.width, h:b.height }; }
  function place(){
    document.querySelectorAll('.kf-cam').forEach(function(cam){
      var v = cam.parentNode; v.style.transform = 'none'; cam.style.transform = 'none';
      var z = +cam.dataset.z || 1, fx = 540, fy = 540;
      if (cam.dataset.f){ var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        JSON.parse(cam.dataset.f).forEach(function(s){ var r = rectIn(cam, cam.querySelector(s)); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
        fx = (x0 + x1) / 2; fy = (y0 + y1) / 2; }
      if (cam.dataset.p){ var t = rectIn(cam, cam.querySelector(cam.dataset.p)), p = cam.querySelector('.kf-ptr'); p.style.left = (t.x + Math.min(t.w, 60) * .6) + 'px'; p.style.top = (t.y + t.h * .45) + 'px'; }
      // a push-in brings its focus halfway from the card's centre to the frame's, and keeps the whole card in the frame when
      // it fits, 48px in from the edges at least
      var c = cam.querySelector('.kf-c .panel') || cam.querySelector('.kf-c'), r = rectIn(cam, c);
      if (cam.dataset.f){ fx = (fx + r.x + r.w / 2) / 2; fy = (fy + r.y + r.h / 2) / 2; }
      var S = B * z, tx = 540 - S * fx, ty = 540 - S * fy, M = 48;
      if (r.w * S <= 1080 - 2 * M) tx = Math.min(Math.max(tx, M - S * r.x), 1080 - M - S * (r.x + r.w));
      if (r.h * S <= 1080 - 2 * M) ty = Math.min(Math.max(ty, M - S * r.y), 1080 - M - S * (r.y + r.h));
      cam.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + S + ')';
      v.style.transform = '';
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
  console.log('wrote', path.join(__dirname, 'index.html'), '· pause at', PAUSE.toFixed(2) + 's', JSON.stringify({ run, stop }));
})().catch(e => { console.error(e); process.exit(1); });
