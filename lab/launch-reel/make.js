/* "Launch reel": the key-frame mock for the launch video (owner, 1 Dec: "show like 30 components in their most animated
   state and we move between them in a nice fluid 60fps motion with some cool transition effects, kind of fast paced with
   some zooms"). 16:10 (1920x1200), about 33 s. Stills only, for the owner to approve before anything is animated.
   The approved plan: all 30 components sit live on one wall of tiles, each playing its own demo, and a flat camera flies over
   it, so every transition is a real camera move (snaps on the pan spring, zoom-throughs, style wipes, two pull-backs to a
   3x3 patch). The wall's head carries the DesignMe wordmark, the header logo's own paths, never redrawn.
   Each tile is the real install (r/core.json and the component's registry entry), run on a Playwright virtual clock in its
   tile's style and theme (data-style and data-theme on the page's root, so every tile is its own iframe of tile.html), and
   snapshotted at the moment its demo is busiest. Nothing in a component is changed: no story, data or wait is touched; the
   only thing removed from a snapshot is the preview's own pointer (the reel has no pointer).
   Run: node lab/launch-reel/make.js   (SCRATCH=<dir> for the harness pages and the snapshot cache; REUSE=1 reuses the cache;
        PW=<path to playwright>; SHEETS=<dir> also writes keyframes.png (3 across, at 2x) and wall.png there)
   The animated reel (the approved key frames, live, 60 fps): film/film.sh */
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PW || 'playwright');
const REPO = path.resolve(__dirname, '../..'), HERE = __dirname;
const SCRATCH = process.env.SCRATCH || os.tmpdir();
const LIVE = require(REPO + '/tools/site/live.js');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const SIZES = JSON.parse(fs.readFileSync(REPO + '/tools/site/wall-sizes.json', 'utf8')).soft;

/* ---------- the wall: 6 x 5 tiles of 16:10 (1024 x 640, a 32 gap), so a tile fills the 1920 x 1200 frame at 1.875x ----------
   [id, look, live snapshot (s), end snapshot (s)]; looks: s = Soft light, c = Clean dark, b = Blueprint dark */
const WALL = [
  ['agent-tree', 's', 5, 12], ['trace-view', 's', 7.5, 12], ['agent-lanes', 'b', 4, 8], ['thinking', 'c', 5, 14], ['live-answer', 's', 5, 9], ['web-search', 's', 5, 12],
  ['agent-run-timeline', 's', 5, 12], ['toast-stack', 's', 12, 16], ['terminal-stream', 'c', 5, 12], ['run-drawer', 's', 8, 14], ['knowledge-sources', 's', 8, 14], ['tool-connections', 'b', 5, 12],
  ['run-cost', 'b', 8, 12], ['context-meter', 's', 7, 12], ['attachment-tray', 's', 3, 8], ['inline-text-diff', 'c', 5, 12], ['model-picker', 's', 5, 12], ['toast', 's', 8, 14],
  ['event-calendar', 's', 3, 8], ['command-palette', 'c', 1.6, 5], ['date-picker', 's', 1.5, 3], ['line-chart', 'b', 5, 12], ['notifications', 's', 5, 8], ['segmented-control', 's', 6, 3],
  ['health-score', 's', 3, 8], ['comments', 'c', 8, 12], ['context-menu', 's', 5, 12], ['search-input', 's', 3, 8], ['action-cards', 's', 5, 12], ['set-limit', 'b', 3, 8]
];
const COLS = 6, TW = 1024, TH = 640, GAP = 32, MARGIN = 128;
const GW = COLS * TW + (COLS - 1) * GAP, GH = 5 * TH + 4 * GAP;
// the head above the grid holds the wordmark, big enough to end on with the whole wall in view (so the canvas is taller than
// 16:10, and the whole-wall shots have plain bands at the sides)
const HEAD = 900, CW = GW + 2 * MARGIN, CH = GH + HEAD + 2 * MARGIN;
const tileAt = (r, c) => ({ x:MARGIN + c * (TW + GAP), y:MARGIN + HEAD + r * (TH + GAP) });
const LOOK = { s:{ style:'soft', theme:'light', name:'Soft light' }, c:{ style:'clean', theme:'dark', name:'Clean dark' }, b:{ style:'bp', theme:'dark', name:'Blueprint dark' } };
const SET = { agent:WALL.slice(0, 18).map(w => w[0]), app:WALL.slice(18).map(w => w[0]) };
WALL.forEach(w => { if (!LIVE.includes(w[0])) throw new Error(w[0] + ' is not live'); });
if (new Set(WALL.map(w => w[0])).size !== 30) throw new Error('the wall needs 30 different components');

// extra snapshots beyond each tile's live and end: Agent tree in all three looks for the style wipes (and in Blueprint for
// the wall after the switch), and Live answer at its start, when its own thinking mark is up (the zoom-through lands on it)
const EXTRA = [['agent-tree', 'c', 5], ['agent-tree', 'b', 5], ['agent-tree', 'b', 12], ['live-answer', 's', .5], ...(process.env.EXTRA ? JSON.parse(process.env.EXTRA) : [])];
const key = (id, l, t) => `${id}~${l}~${t}`;
const SOLO = ['agent-tree'];
const NEED = {};
WALL.forEach(([id, l, a, b]) => { NEED[key(id, l, a)] = 1; NEED[key(id, l, b)] = 1; });
EXTRA.forEach(([id, l, t]) => { NEED[key(id, l, t)] = 1; });

const width = id => (SIZES[id] || [0])[0] || (/class="card[^"]*\bwide\b/.test(part(id, '.html')) ? 720 : 440);
const cardClass = id => (part(id, '.html').match(/class="(card[^"]*)"/) || [, 'card'])[1];
const FONTS = [400, 500, 600].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(${'FONTDIR'}/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';

/* ---------- the wordmark: the header logo's own paths, from the built homepage ---------- */
const LOGO = fs.readFileSync(REPO + '/index.html', 'utf8').match(/<svg class="L"[^>]*>[\s\S]*?<\/svg>/)[0];
const WM = (LOGO.match(/<g class="wm">([\s\S]*?)<\/g>/) || [])[1], DEV = (LOGO.match(/<g class="dev">([\s\S]*?)<\/g>/) || [])[1];
if (!WM || (WM.match(/<path /g) || []).length !== 9 || !DEV) throw new Error('the header wordmark was not found as 9 paths and .dev');

(async () => {
  const browser = await chromium.launch();
  const errs = [];
  /* ---------- 1. the snapshots: one harness page per look, every component it needs, on one virtual clock ---------- */
  const CACHE = path.join(SCRATCH, 'launch-reel-snaps.json');
  let SNAP, TOK, SPRITE, BOX;
  if (process.env.REUSE && fs.existsSync(CACHE)) ({ SNAP, TOK, SPRITE, BOX } = JSON.parse(fs.readFileSync(CACHE, 'utf8')));
  else {
    SNAP = {}; TOK = {}; BOX = {};
    // a page per look; Agent tree on a page of its own in each look, so its three looks (the style wipes) are one and the
    // same run (the seeded Math.random is shared by everything on a page)
    const GROUPS = Object.keys(LOOK).flatMap(l => [[l, k => k.split('~')[1] === l && !SOLO.includes(k.split('~')[0])], ...SOLO.map(id => [l, k => k.split('~')[1] === l && k.split('~')[0] === id])]);
    for (const [l, pick] of GROUPS){
      const L = LOOK[l], keys = Object.keys(NEED).filter(pick);
      if (!keys.length) continue;
      const ids = [...new Set(keys.map(k => k.split('~')[0]))];
      const page$ = `<!doctype html><html lang="en"${L.style === 'bp' ? '' : ` data-style="${L.style}"`} data-theme="${L.theme}"><head><meta charset="utf-8"><style>
${FONTS.replace(/FONTDIR/g, REPO + '/fonts')}
${part('core', 'core.css')}
${ids.map(id => part(id, '.css')).join('\n')}
body{margin:0;background:var(--dm-page);font-family:var(--dm-sans);font-size:14px;display:grid;grid-template-columns:repeat(6,${TW}px);gap:20px;padding:20px}
.h{height:${TH}px;display:flex;align-items:center;justify-content:center}.h>.w{flex:none}</style></head><body>
${ids.map(id => `<div class="h"><div class="w" style="width:${width(id)}px">${part(id, '.html')}</div></div>`).join('\n')}
<script>${SEED}\n${part('core', 'core.js')}\n${ids.map(id => part(id, '.js')).join('\n;\n')}</script></body></html>`;
      const HP = path.join(SCRATCH, `launch-reel-${l}-${ids.length === 1 ? ids[0] : 'all'}.html`); fs.writeFileSync(HP, page$);
      const page = await browser.newPage({ viewport:{ width:6 * (TW + 20) + 40, height:Math.ceil(ids.length / 6) * (TH + 20) + 40 } });
      page.on('pageerror', e => errs.push(l + ': ' + e)); page.on('console', m => { if (m.type() === 'error') errs.push(l + ': ' + m.text()); });
      const T0 = new Date('2026-12-01T10:00:00Z');
      await page.clock.install({ time:T0 });
      await page.clock.pauseAt(new Date(T0.getTime() + 1000));
      await page.goto('file://' + HP);
      await page.evaluate(() => document.fonts.ready);
      const t0 = await page.evaluate(() => performance.now());
      const now = async () => (await page.evaluate(() => performance.now()) - t0) / 1000;
      const to = async t => { let n = await now(); while (n < t - .001){ await page.clock.runFor(Math.max(1, Math.min(16, Math.round((t - n) * 1000)))); n = await now(); } };
      const times = [...new Set(keys.map(k => +k.split('~')[2]))].sort((a, b) => a - b);
      for (const t of times){
        await to(t);
        await page.waitForTimeout(900);   // the real-time CSS entrances and crossfades end before the markup is taken
        const want = keys.filter(k => +k.split('~')[2] === t).map(k => k.split('~')[0]);
        const got = await page.evaluate(want => Object.fromEntries(want.map(id => {
          const st = document.querySelector(`[data-c="${id}"] .stage-in`), s = st.cloneNode(true);
          s.querySelectorAll('[data-ph="in"]').forEach(e => e.removeAttribute('data-ph'));
          s.querySelectorAll('[data-drw],[data-sw]').forEach(e => { e.removeAttribute('data-drw'); e.removeAttribute('data-sw'); });
          s.querySelectorAll('[style]').forEach(e => { for (const p of [...e.style]) if (/grow/.test(p)) e.style.removeProperty(p); });
          s.querySelectorAll('.growing,.enter').forEach(e => e.classList.remove('growing', 'enter'));
          s.querySelectorAll('.hand').forEach(e => e.remove());
          s.querySelectorAll('.panel').forEach(e => ['height', 'min-height', 'max-height', 'overflow'].forEach(k => e.style.removeProperty(k)));
          const c = document.querySelector(`[data-c="${id}"]`);
          return [id, { html:new XMLSerializer().serializeToString(s), w:c.offsetWidth, h:c.offsetHeight }];
        })), want);
        for (const id of want){ SNAP[key(id, l, t)] = got[id].html; BOX[key(id, l, t)] = [got[id].w, got[id].h]; }
      }
      TOK[l] = await page.evaluate(() => { const s = getComputedStyle(document.documentElement); return Object.fromEntries(['--dm-page', '--dm-fg', '--dm-muted', '--dm-accent-fg', '--dm-line'].map(k => [k, s.getPropertyValue(k).trim()])); });
      if (!SPRITE) SPRITE = await page.evaluate(() => document.getElementById('i-check').parentNode.outerHTML);
      await page.close();
    }
    if (errs.length){ console.error(errs.join('\n')); process.exit(1); }
    fs.writeFileSync(CACHE, JSON.stringify({ SNAP, TOK, SPRITE, BOX }));
  }
  const tooBig = Object.entries(BOX).filter(([, [w, h]]) => w > TW - 64 || h > TH - 48);
  if (tooBig.length) console.warn('does not fit its tile:', tooBig.map(([k, b]) => k + ' ' + b.join('x')).join(', '));

  /* ---------- 2. the tile page, its CSS and its data (every tile in every frame is tile.html#<snapshot>) ---------- */
  const used = new Set();
  const css = `${FONTS.replace(/FONTDIR/g, '../../fonts')}
${part('core', 'core.css')}
${[...new Set(Object.keys(NEED).map(k => k.split('~')[0]))].map(id => part(id, '.css')).join('\n')}
/* the tile: the component, in the middle of its 1024 x 640 tile, on its theme's page colour */
html,body{margin:0;height:100%;overflow:hidden}
body{background:var(--dm-page);font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg);display:grid;place-items:center}
.tl-c>[data-c]{width:100%}
.tl-c>[data-c]>.stage-in{max-width:none}
/* a still: once the entrances (replayed by the markup) are over, nothing moves */
.still *{animation-play-state:paused!important}
`;
  fs.writeFileSync(path.join(HERE, 'wall.css'), css);
  const TILEDATA = {};
  Object.keys(NEED).forEach(k => { const id = k.split('~')[0]; TILEDATA[k] = { w:width(id), cls:cardClass(id), html:SNAP[k] }; });
  fs.writeFileSync(path.join(HERE, 'tiles.js'), `/* written by make.js: each snapshot's markup, by component~look~seconds */\nwindow.SPRITE=${JSON.stringify(SPRITE)};\nwindow.TILES=${JSON.stringify(TILEDATA)};\n`);
  fs.writeFileSync(path.join(HERE, 'tile.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<title>Launch reel tile · Designme.dev lab</title>
<!-- 1 Dec: one tile of the launch reel's wall (lab/launch-reel/index.html shows the key frames, each tile an iframe of this
     page, because the style and theme are set on the root). Written by make.js beside this page: edit that, not this -->
<script>(function(){var k=decodeURIComponent(location.hash.slice(1)).split('~'),r=document.documentElement;if(k[1]!=='b')r.dataset.style=k[1]==='c'?'clean':'soft';r.dataset.theme=k[1]==='s'?'light':'dark';})();</script>
<link rel="stylesheet" href="wall.css">
<script src="tiles.js"></script>
</head>
<body>
<script>
(function(){
  var k = decodeURIComponent(location.hash.slice(1)), T = TILES[k], id = k.split('~')[0], CENTRE = ${JSON.stringify(['date-picker', 'command-palette', 'context-menu', 'model-picker'])};
  document.body.insertAdjacentHTML('afterbegin', SPRITE);
  if (!T){ document.body.dataset.ready = '1'; return; }
  // the snapshot is XHTML (parsed as XML, so markup made by script, such as a button inside a button, stays as it was)
  document.body.insertAdjacentHTML('beforeend', '<div class="tl-c" style="width:' + T.w + 'px"><div class="' + T.cls + '" data-c="' + id + '"></div></div>');
  var st = document.importNode(new DOMParser().parseFromString(T.html, 'application/xhtml+xml').documentElement, true);
  document.querySelector('[data-c]').appendChild(st);
  // what shows: the union of every painted element, each cut by the boxes of its ancestors that clip
  window.extent = function(){
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    document.querySelectorAll('.tl-c *').forEach(function(e){
      var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || !r.height || cs.visibility === 'hidden' || +cs.opacity === 0 || e.closest('[hidden]')) return;
      var a = { l:r.left, t:r.top, r:r.right, b:r.bottom };
      for (var p = e.parentElement; p && p !== document.body; p = p.parentElement){
        var ps = getComputedStyle(p); if (+ps.opacity === 0) return;
        if (ps.overflowX !== 'visible' || ps.overflowY !== 'visible'){ var q = p.getBoundingClientRect(); a.l = Math.max(a.l, q.left); a.t = Math.max(a.t, q.top); a.r = Math.min(a.r, q.right); a.b = Math.min(a.b, q.bottom); }
      }
      if (a.r - a.l < 1 || a.b - a.t < 1) return;
      x0 = Math.min(x0, a.l); y0 = Math.min(y0, a.t); x1 = Math.max(x1, a.r); y1 = Math.max(y1, a.b);
    });
    return [x0, y0, x1, y1].map(Math.round);
  };
  // the still: the entrances and crossfades the markup replays are run to their end, and anything that loops (spinners, the
  // loader text's sweep) is held at one moment, whatever the browser's frame rate in a small or hidden frame
  function settle(){ document.getAnimations().forEach(function(a){ var t = a.effect && a.effect.getComputedTiming(); if (!t) return;
    if (t.endTime === Infinity || t.iterations === Infinity){ a.pause(); a.currentTime = 450; } else { try { a.finish(); } catch(e){} } }); }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function(){ setTimeout(settle, 300); setTimeout(function(){
    settle();
    // a dropdown's open list: the field and its list are centred together, as the library's centre() does (the closed field
    // sits centred and glides up as its list opens)
    if (CENTRE.indexOf(id) > -1){ var e = extent(), c = document.querySelector('.tl-c'); c.style.transform = 'translate(' + Math.round(innerWidth / 2 - (e[0] + e[2]) / 2) + 'px,' + Math.round(innerHeight / 2 - (e[1] + e[3]) / 2) + 'px)'; }
    document.body.classList.add('still'); document.body.dataset.ready = '1'; }, 1600); });
})();
</script>
</body>
</html>
`);

  /* ---------- 3. measured details the camera aims at (in tile units), read from the tiles themselves ---------- */
  const AIM = {
    thinkMark:[key('thinking', 'c', 5), '.tk-mark .think'],
    answerMark:[key('live-answer', 's', .5), '.think'],
    ...(process.env.AIMS ? JSON.parse(process.env.AIMS) : {})
  };
  const AT = {};
  {
    const page = await browser.newPage({ viewport:{ width:TW, height:TH } });
    for (const [name, [k, sel]] of Object.entries(AIM)){
      await page.goto('file://' + path.join(HERE, 'tile.html') + '#' + encodeURIComponent(k));
      await page.reload();
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      AT[name] = await page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x:b.left + b.width / 2, y:b.top + b.height / 2, w:b.width, h:b.height }; }, sel);
      if (!AT[name]) errs.push(`aim ${name}: no ${sel} in ${k}`);
    }
    // every snapshot must sit whole inside its tile, 24px clear of its edges (what a close-up shows, nothing cut off)
    const CONTACT = process.env.CONTACT && path.join(SCRATCH, 'launch-reel-tiles');
    if (CONTACT) fs.mkdirSync(CONTACT, { recursive:true });
    for (const k of process.env.QUICK ? [] : Object.keys(NEED)){
      await page.goto('file://' + path.join(HERE, 'tile.html') + '#' + encodeURIComponent(k));
      await page.reload();
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      const b = await page.evaluate(() => window.extent());
      if (b[0] < 24 || b[1] < 24 || b[2] > TW - 24 || b[3] > TH - 24) errs.push(`fit: ${k} spans ${b.join(',')} in its ${TW}x${TH} tile`);
      if (CONTACT) await page.screenshot({ path:path.join(CONTACT, k.replace(/~/g, '_') + '.png') });
    }
    await page.close();
  }
  if (errs.length){ console.error(errs.join('\n')); if (!process.env.LOOSE) process.exit(1); }
  console.log('aims', JSON.stringify(AT));

  /* ---------- 4. the key frames ---------- */
  const pos = id => { const i = WALL.findIndex(w => w[0] === id); return { r:Math.floor(i / COLS), c:i % COLS }; };
  const centreOf = id => { const p = pos(id), t = tileAt(p.r, p.c); return { x:t.x + TW / 2, y:t.y + TH / 2 }; };
  const FILL = 1920 / TW;                                   // a tile fills the frame
  const FULL = Math.min(1920 / CW, 1200 / CH);              // the whole wall
  // the opening: close on the wordmark, the top row of (still blank) tiles whole under it and the row below just out of frame
  const OPEN = { x:CW / 2, y:tileAt(1, 0).y - 12 - 600 / .5, s:.5 }, WHOLE = { x:CW / 2, y:CH / 2, s:FULL };
  const patch = (r, c) => { const t0 = tileAt(r, c), w = 3 * TW + 2 * GAP, h = 3 * TH + 2 * GAP; return { x:t0.x + w / 2, y:t0.y + h / 2, s:Math.min(1920 / (w + 96), 1200 / (h + 96)) }; };
  const P1 = patch(0, 3), P2 = patch(2, 0);
  const aimIn = (id, a) => { const p = pos(id), t = tileAt(p.r, p.c); return { x:t.x + a.x, y:t.y + a.y }; };
  // the camera halfway through a zoom from one framing to another, on a straight screen path (the focus moves with 1/s)
  const between = (A, B, u) => { const s = Math.exp(Math.log(A.s) + (Math.log(B.s) - Math.log(A.s)) * u), w = (1 / A.s - 1 / s) / (1 / A.s - 1 / B.s); return { x:A.x + (B.x - A.x) * w, y:A.y + (B.y - A.y) * w, s }; };
  const on = (id, s = FILL) => ({ ...centreOf(id), s });
  const look = (id, l, t) => key(id, l, t);
  const live = id => { const w = WALL.find(x => x[0] === id); return key(id, w[1], w[2]); };
  const end = id => { const w = WALL.find(x => x[0] === id); return key(id, w[1], w[3]); };
  // a frame's tiles: every tile's snapshot (or a blank shell), with Agent tree in Blueprint once its style switch is done
  const tiles = (opt = {}) => WALL.map(([id]) => {
    if (opt.blank) return null;
    if (id === 'agent-tree' && opt.atBp) return opt.end ? key(id, 'b', 12) : key(id, 'b', 5);
    if (opt.endRows && opt.endRows.includes(pos(id).r)) return end(id);
    return live(id);
  });
  const MARK = AT.thinkMark, DEEP = Math.min(40, 1200 * .45 / MARK.h);
  const F = [
    { t:'0.0–1.0 s', move:'Opening: the wordmark draws in', cam:OPEN, wm:'draw', tiles:tiles({ blank:true }),
      c:'The DesignMe wordmark draws in over the head of the wall: its own letter paths, first as their outline (the logo’s blueprint), then each letter fills, 45 ms apart (shown part way), as the header logo does; “.dev” follows. The tiles below are still blank shells. Still at 0.5×.' },
    { t:'1.0–3.0 s', move:'Pull back to the whole wall', cam:WHOLE, tiles:tiles(),
      c:'Pull back to the whole wall (1.0–1.8, 800 ms on the camera curve) while the 30 tiles build in from the top left, 25 ms apart, each already playing its demo. Held 1.8–3.0 with all 30 running. 30 tiles: 20 Soft light, 5 Clean dark, 5 Blueprint dark.' },
    { t:'3.0–3.8 s', move:'Fast zoom into Agent tree', cam:between(WHOLE, on('agent-tree'), .5), tiles:tiles(),
      c:`Fast zoom from the whole wall into Agent tree (800 ms, ${FULL.toFixed(2)}× to 1.875×, the zoom in log scale on one straight screen path; shown halfway, at 3.4 s) until its tile fills the frame. Held from 3.8: the orchestrator fans out to three agents.` },
    { t:'4.5–4.9 s', move:'Style wipe: Soft → Clean dark', cam:on('agent-tree'), wipe:{ id:'agent-tree', from:look('agent-tree', 's', 5), to:look('agent-tree', 'c', 5), at:.5 }, tiles:tiles(),
      c:'A soft wipe runs left to right across the tile (400 ms, a 40 px feathered edge; shown halfway): Agent tree turns from Soft light to Clean dark while it keeps running. Two layers of the same moment, one per style. 1.875×.' },
    { t:'5.3–5.7 s', move:'Style wipe: Clean dark → Blueprint', cam:on('agent-tree'), wipe:{ id:'agent-tree', from:look('agent-tree', 'c', 5), to:look('agent-tree', 'b', 5), at:.42 }, tiles:tiles(),
      c:'The second wipe, Clean dark to Blueprint dark (lime accent, square corners), then dead still to 6.0. Agent tree stays Blueprint on the wall from here on. 1.875×.' },
    { t:'6.0–7.0 s', move:'Snap → Trace view', cam:on('trace-view'), tiles:tiles({ atBp:true }),
      c:'Snap move to the next tile on the pan spring (0.4 s, ζ 0.7, about 5% overshoot), then dead still: fetch_page runs past its 2 s budget, amber and hatched, “slow”. 1.875×.' },
    { t:'7.0–9.0 s', move:'Snap → Agent lanes (2 s hold)', cam:on('agent-lanes'), tiles:tiles({ atBp:true }),
      c:'Snap to Agent lanes, Blueprint dark, held 2 s: three agents’ lanes fill, Researcher finishes, Designer picks up its work, a beat every 0.5 s. 1.875×.' },
    { t:'9.0–9.8 s', move:'Snap → Thinking', cam:on('thinking'), tiles:tiles({ atBp:true }),
      c:'Snap to Thinking, Clean dark: the steps tick in and the third waits on Figma (“Trying again in 2s”). 1.875×.' },
    { t:'9.8–10.4 s', move:'Zoom-through: Thinking’s mark → Live answer’s mark', cam:{ ...aimIn('thinking', MARK), s:DEEP }, tiles:tiles({ atBp:true }),
      c:`Zoom-through, one move: the camera pushes into Thinking’s own working mark (9.8–10.1) until it fills the frame (${DEEP.toFixed(1)}×, the deepest point, shown), cuts on the matching mark in Live answer’s tile, and pulls back out of it to 1.875× (10.1–10.4).` },
    { t:'10.4–11.6 s', move:'Live answer', cam:on('live-answer'), tiles:tiles({ atBp:true }),
      c:'Live answer, Soft light: the answer streams in with its numbered sources after its three steps. 1.875×.' },
    { t:'11.6–12.6 s', move:'Wall moment 1: pull back to a 3×3 patch', cam:{ x:P1.x, y:P1.y, s:P1.s }, tiles:tiles({ atBp:true }),
      c:`Wall moment: pull back to the 3×3 patch around the live answer (0.45 s), nine tiles playing at once, then dive into Knowledge sources (0.4 s). Then Knowledge sources (12.6–13.4: the scanned PDF fails and offers Retry with OCR while a site indexes), Run drawer waiting on approval (13.4–14.2) and Terminal stream building, Clean dark (14.2–15.0). ${P1.s.toFixed(2)}×.` },
    { t:'15.0–17.0 s', move:'Snap → Toast stack (2 s hold)', cam:on('toast-stack'), tiles:tiles({ atBp:true }),
      c:'Snap to Toast stack, held 2 s: a job toast morphs in place from working to “2 tests failed” with its Fix, then to “42 tests passed”, stacked under “12 slides ready” (the end of the hold, shown). 1.875×.' },
    { t:'17.0–18.0 s', move:'Wall moment 2: pull back to a 3×3 patch', cam:{ x:P2.x, y:P2.y, s:P2.s }, tiles:tiles({ atBp:true }),
      c:`Second wall moment, into the app components: pull back to the 3×3 patch round Command palette (0.45 s), then dive into Event calendar. ${P2.s.toFixed(2)}×.` },
    { t:'18.0–19.2 s', move:'Event calendar', cam:on('event-calendar'), tiles:tiles({ atBp:true }),
      c:'Event calendar: four calendars checked, “Everyone is free Wed 1:30”, the slot offered with Book. Then quick snaps: Command palette (Clean dark, 19.2–20.0) and Date picker’s month (20.0–20.8). 1.875×.' },
    { t:'20.8–22.0 s', move:'Snap → Line chart', cam:on('line-chart'), tiles:tiles({ atBp:true }),
      c:'Line chart, Blueprint dark: the readout follows the hover along today’s line against yesterday and the dotted projection. 1.875×.' },
    { t:'23.4–25.0 s', move:'Zoom-through → Segmented control', cam:on('segmented-control'), tiles:tiles({ atBp:true }),
      c:'Notifications (22.0–22.8), then a zoom-through from a notification’s unread dot into Segmented control’s launch-day dot (22.8–23.4), out to Segmented control: the view switches list ↔ month. Then Set limit, Action cards, Search input and Context menu, 0.8 s each, along the bottom row (25.0–28.2). 1.875×.' },
    { t:'28.2–31.0 s', move:'Pull back: the finishing wave', cam:WHOLE, wm:'out', tiles:tiles({ atBp:true, endRows:[3, 4] }),
      c:'Pull back to the whole wall (28.2–29.0). The ending: every tile lands on its finished state in a wave that runs up the wall from the bottom row (each row 0.35 s after the one below; shown halfway, the bottom two rows done), and the wordmark above goes back to its outline as the wave nears it. All 30 still playing until they land.' },
    { t:'31.0–33.0 s', move:'End card: the wordmark over the finished wall', cam:WHOLE, wm:'tag', tiles:tiles({ atBp:true, endRows:[0, 1, 2, 3, 4] }),
      c:`The wave reaches the head and the wordmark fills again, letter by letter, 45 ms apart; “${LIVE.length} components · designme.dev” fades in under it (31.0–31.4). Held to 33.0 on the whole wall, every tile on its finished state. ${FULL.toFixed(2)}×.` }
  ];

  /* ---------- 5. index.html ---------- */
  const look$ = id => LOOK[WALL.find(w => w[0] === id)[1]].name;
  const tileBg = l => TOK[l]['--dm-page'];
  const wmSvg = mode => {
    const paths = [...WM.matchAll(/<path class="(ch|r)"(?: style="--i:(\d)")? d="([^"]+)"\/>/g)].map(([, cl, i, d]) => {
      const n = i === undefined ? 8 : +i, filled = mode === 'draw' ? n < 4 : mode !== 'out';
      return `<path class="${cl}${filled ? '' : ' o'}" d="${d}"/>`;
    }).join('');
    return `<svg class="wm" viewBox="-0.5 18.9 194 21.4" role="img" aria-label="Designme.dev"><g class="wm-l">${paths}</g><g class="wm-d${mode === 'draw' ? ' hide' : ''}">${DEV}</g></svg>`;
  };
  const visible = cam => { const hw = 960 / cam.s, hh = 600 / cam.s; return (x, y) => x + TW > cam.x - hw && x < cam.x + hw && y + TH > cam.y - hh && y < cam.y + hh; };
  const frame$ = (f, i) => {
    const vis = visible(f.cam);
    const tl = f.tiles.map((k, j) => {
      const r = Math.floor(j / COLS), c = j % COLS, p = tileAt(r, c), id = WALL[j][0];
      const l = k ? k.split('~')[1] : WALL[j][1];
      let inner = '';
      if (k && vis(p.x, p.y)){
        if (f.wipe && f.wipe.id === id){
          used.add(f.wipe.from); used.add(f.wipe.to);
          inner = `<iframe src="tile.html#${encodeURIComponent(f.wipe.from)}" tabindex="-1" title=""></iframe><div class="wipe" style="--at:${f.wipe.at * TW}px;background:${tileBg(f.wipe.to.split('~')[1])}"><iframe src="tile.html#${encodeURIComponent(f.wipe.to)}" tabindex="-1" title=""></iframe></div>`;
        } else { used.add(k); inner = `<iframe src="tile.html#${encodeURIComponent(k)}" tabindex="-1" title=""></iframe>`; }
      }
      return `<div class="tl${k ? '' : ' shell'}${l === 'b' ? ' bp' : ''}" style="left:${p.x}px;top:${p.y}px;background:${tileBg(l)}">${inner}</div>`;
    }).join('');
    const S = f.cam.s, tx = 960 - S * f.cam.x, ty = 600 - S * f.cam.y;
    return `<figure class="kf" id="k${i + 1}"><div class="kf-fr"><div class="kf-v"><div class="wall" style="transform:translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${S.toFixed(5)})">
<div class="head">${wmSvg(f.wm || 'fill')}<p class="tag${f.wm === 'tag' ? '' : ' hide'}">${LIVE.length} components · designme.dev</p></div>${tl}</div></div></div>
<figcaption><span class="kf-n">${i + 1}</span><span class="kf-t">${f.t} · ${f.move} · ${S < 1 ? S.toFixed(2) : S.toFixed(S >= 4 ? 1 : 3)}×</span><span class="kf-d">${f.c}</span></figcaption></figure>`;
  };
  const BEATS = [
    ['0.0–1.0', 'Wordmark draws in over the wall’s head (outline, then fill)', '0.5×'],
    ['1.0–1.8', 'Pull back to the whole wall; the 30 tiles build in, 25 ms apart', `0.5 → ${FULL.toFixed(2)}×`],
    ['1.8–3.0', 'The whole wall, all 30 playing', `${FULL.toFixed(2)}×`],
    ['3.0–3.8', 'Fast zoom into Agent tree until its tile fills the frame', `${FULL.toFixed(2)} → 1.875×`],
    ['3.8–6.0', 'Agent tree, held (2.2 s); style wipes Soft → Clean dark (4.5–4.9) and Clean dark → Blueprint (5.3–5.7)', '1.875×'],
    ['6.0–7.0', 'Snap → Trace view', '1.875×'],
    ['7.0–9.0', 'Snap → Agent lanes, held 2 s', '1.875×'],
    ['9.0–9.8', 'Snap → Thinking', '1.875×'],
    ['9.8–10.4', 'Zoom-through: Thinking’s mark → Live answer’s mark', `1.875 → ${DEEP.toFixed(1)} → 1.875×`],
    ['10.4–11.6', 'Live answer', '1.875×'],
    ['11.6–12.6', 'Wall moment 1: pull back to a 3×3 patch, dive into Knowledge sources', `1.875 → ${P1.s.toFixed(2)} → 1.875×`],
    ['12.6–13.4', 'Knowledge sources', '1.875×'],
    ['13.4–14.2', 'Snap → Run drawer', '1.875×'],
    ['14.2–15.0', 'Snap → Terminal stream', '1.875×'],
    ['15.0–17.0', 'Snap → Toast stack, held 2 s', '1.875×'],
    ['17.0–18.0', 'Wall moment 2: pull back to a 3×3 patch, dive into Event calendar', `1.875 → ${P2.s.toFixed(2)} → 1.875×`],
    ['18.0–19.2', 'Event calendar', '1.875×'],
    ['19.2–20.0', 'Snap → Command palette', '1.875×'],
    ['20.0–20.8', 'Snap → Date picker', '1.875×'],
    ['20.8–22.0', 'Snap → Line chart', '1.875×'],
    ['22.0–22.8', 'Snap → Notifications', '1.875×'],
    ['22.8–23.4', 'Zoom-through: an unread dot → Segmented control’s launch-day dot', '1.875 → deep → 1.875×'],
    ['23.4–25.0', 'Segmented control', '1.875×'],
    ['25.0–25.8', 'Snap ↓ Set limit', '1.875×'],
    ['25.8–26.6', 'Snap → Action cards', '1.875×'],
    ['26.6–27.4', 'Snap → Search input', '1.875×'],
    ['27.4–28.2', 'Snap → Context menu', '1.875×'],
    ['28.2–29.0', 'Pull back to the whole wall', `1.875 → ${FULL.toFixed(2)}×`],
    ['29.0–31.0', 'The ending: the finishing wave runs up the wall to the wordmark', `${FULL.toFixed(2)}×`],
    ['31.0–31.4', 'The wordmark fills again, letter by letter; the line fades in under it', `${FULL.toFixed(2)}×`],
    ['31.4–33.0', 'End card, held on the whole finished wall', `${FULL.toFixed(2)}×`]
  ];
  const SHOWN = { 'agent-tree':'3.0–6.0 (2.2 s hold, style wipes)', 'trace-view':'6.0–7.0', 'agent-lanes':'7.0–9.0 (2 s hold)', 'thinking':'9.0–9.8', 'live-answer':'10.1–11.6', 'knowledge-sources':'12.6–13.4', 'run-drawer':'13.4–14.2', 'terminal-stream':'14.2–15.0', 'toast-stack':'15.0–17.0 (2 s hold)', 'event-calendar':'18.0–19.2', 'command-palette':'19.2–20.0', 'date-picker':'20.0–20.8', 'line-chart':'20.8–22.0', 'notifications':'22.0–22.8', 'segmented-control':'23.4–25.0', 'set-limit':'25.0–25.8', 'action-cards':'25.8–26.6', 'search-input':'26.6–27.4', 'context-menu':'27.4–28.2' };
  const P1IDS = [0, 1, 2].flatMap(r => [3, 4, 5].map(c => WALL[r * COLS + c][0])), P2IDS = [2, 3, 4].flatMap(r => [0, 1, 2].map(c => WALL[r * COLS + c][0]));
  const where = id => SHOWN[id] ? `close-up ${SHOWN[id]}` : P1IDS.includes(id) ? 'wall, and the 3×3 patch at 11.6–12.6' : P2IDS.includes(id) ? 'wall, and the 3×3 patch at 17.0–18.0' : 'the whole wall only (1.8–3.0, 28.2–33.0)';
  const order = [...Object.keys(SHOWN).sort((a, b) => parseFloat(SHOWN[a]) - parseFloat(SHOWN[b])), ...WALL.map(w => w[0]).filter(id => !SHOWN[id])];
  const title = id => id.replace(/-/g, ' ').replace(/^./, m => m.toUpperCase());
  const WHY = {
    'agent-tree':'the busiest agent demo: a run fans out, a step fails and is rerouted, costs climb', 'trace-view':'spans stream in behind a playhead; one runs slow, amber and hatched',
    'agent-lanes':'three agents’ lanes fill side by side', 'thinking':'steps tick in, one retries', 'live-answer':'an answer streams with its sources', 'web-search':'queries run and results come back tagged',
    'agent-run-timeline':'a run’s bars draw along a timeline, one fails and retries', 'toast-stack':'a toast that morphs through working, a problem and its fix', 'terminal-stream':'a build streams its output line by line',
    'run-drawer':'a flow runs step by step and stops for approval', 'knowledge-sources':'sources index, one fails and offers OCR', 'tool-connections':'tools are tested one by one, one token has expired',
    'run-cost':'spend climbs live against a cap', 'context-meter':'the context fills by kind', 'attachment-tray':'files upload with progress rings', 'inline-text-diff':'edits are accepted inline, red and green',
    'model-picker':'models’ speed, quality and cost meters', 'toast':'a job toast opens its steps as they run', 'event-calendar':'calendars are checked and a free slot offered',
    'command-palette':'typing filters results with a preview', 'date-picker':'typing opens and picks in the month', 'line-chart':'a hover readout runs along the line', 'notifications':'new items arrive at the top',
    'segmented-control':'the view switches list ↔ month', 'health-score':'a score ring moves through Healthy, Watch and At risk', 'comments':'a thread grows, the agent replies with an action',
    'context-menu':'a menu and its submenu open', 'search-input':'typing brings an answer and results', 'action-cards':'cards are reviewed and their chips change', 'set-limit':'a budget cap is dragged and a warning shows'
  };
  const index = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Launch reel · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: "Launch reel", the key-frame mock for the launch video: 30 live components on one wall, a flat camera flying over
     it. Stills only, for the owner to approve before anything is animated. Each tile is tile.html in an iframe (the style and
     theme are on its root). Written by make.js beside this page: edit that, not this -->
<style>
@font-face{font-family:"Inter";font-weight:400;font-display:swap;src:url(../../fonts/inter-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;font-display:swap;src:url(../../fonts/inter-latin-500-normal.woff2) format("woff2")}
:root{--page:#f7f7f7;--fg:#171717;--fg2:#404040;--muted:#666;--line:color-mix(in srgb,#d4d4d4 50%,transparent)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--page:#111;--fg:#ededed;--fg2:#c8c8c8;--muted:#a0a0a0;--line:color-mix(in srgb,#404040 50%,transparent)}}
html,body{margin:0}
body{background:var(--page);color:var(--fg);font-family:Inter,system-ui,sans-serif;font-size:14px}
.reel{max-width:1560px;margin:0 auto;padding:24px 16px 40px}
.lab-h{display:flex;flex-direction:column;gap:4px;margin-bottom:16px}
.lab-h b{font-weight:500}
.lab-h .muted{color:var(--muted);font-size:13px}
.lab-h p{margin:0;color:var(--fg2);font-size:13px;max-width:880px;line-height:1.5}
.lab-h p.out{color:var(--muted)}
.lists{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin:8px 0 24px;font-size:13px;line-height:1.45;color:var(--fg2)}
@media (max-width:900px){.lists{grid-template-columns:minmax(0,1fr)}}
.lists h2{font-size:13px;font-weight:500;color:var(--fg);margin:0 0 8px}
.lists table{border-collapse:collapse;width:100%}
.lists td{padding:3px 12px 3px 0;vertical-align:top;border-bottom:1px solid var(--line)}
.lists td:first-child{white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--fg)}
.lists td.m{color:var(--muted);white-space:nowrap}
@media (max-width:480px){.lists td,.lists td:first-child,.lists td.m{white-space:normal}}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 16px}
@media (max-width:1100px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.grid{grid-template-columns:minmax(0,1fr)}}
.kf{margin:0;min-width:0;display:flex;flex-direction:column;gap:8px}
/* the frame: 1920 x 1200, scaled to the column; the wall inside it moves under the camera (translate and scale only) */
.kf-fr{position:relative;width:100%;aspect-ratio:16/10;overflow:hidden;border-radius:8px;background:#e3e3e3}
.kf-v{position:absolute;left:0;top:0;width:1920px;height:1200px;transform-origin:0 0}
.wall{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;transform-origin:0 0}
.tl{position:absolute;width:${TW}px;height:${TH}px;border-radius:28px;overflow:hidden;corner-shape:squircle}
.tl.bp{border-radius:0;corner-shape:round}
.tl iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;pointer-events:none}
/* the style wipe, part way: the new style shows to the left of a 96px feathered edge */
.tl .wipe{position:absolute;inset:0;-webkit-mask-image:linear-gradient(90deg,#000 calc(var(--at) - 20px),transparent calc(var(--at) + 20px));mask-image:linear-gradient(90deg,#000 calc(var(--at) - 20px),transparent calc(var(--at) + 20px))}
/* before the wall builds in, every tile is the same blank shell, a step lighter than the wall */
.tl.shell{background:#ededed!important}
/* the head: the header logo's own paths, filled in the text colour, ".dev" in Soft's accent text colour */
.head{position:absolute;left:${MARGIN}px;top:${MARGIN}px;width:${GW}px;height:${HEAD}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:72px}
.head .wm{display:block;height:340px;width:auto;overflow:visible}
.wm-l path{fill:${TOK.s['--dm-fg']}}
.wm-l path.o{fill:none;stroke:${TOK.s['--dm-fg']};stroke-width:1.6px;vector-effect:non-scaling-stroke}
.wm-d{fill:${TOK.s['--dm-accent-fg']}}
.head .hide{visibility:hidden}
.head .tag{margin:0;font:400 96px/1.2 Inter,system-ui,sans-serif;color:${TOK.s['--dm-muted']};letter-spacing:0}
figcaption{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;font-size:13px;line-height:1.45;color:var(--fg2)}
.kf-n{grid-row:span 2;font-weight:500;color:var(--fg);font-variant-numeric:tabular-nums}
.kf-t{font-weight:500;color:var(--fg);font-variant-numeric:tabular-nums}
/* one frame alone, filling the window (index.html#solo=<n>, for wall.png) */
body.solo .reel>:not(.grid),body.solo .kf:not(.on){display:none}
body.solo .reel{max-width:none;padding:0}body.solo .grid{display:block}body.solo figcaption{display:none}body.solo .kf-fr{border-radius:0}
</style>
</head>
<body>
<main class="reel">
<header class="lab-h"><b>Launch reel</b><span class="muted">16:10 (1920 × 1200), about 33 s, 60 fps when animated · ${F.length} key frames · 30 of the ${LIVE.length} live components on one wall, a flat camera flying over it</span>
<p>All 30 tiles sit live on one wall, each playing its own demo, and the camera moves over it: a fast zoom in, snap moves to the next tile on the pan spring, two zoom-throughs from a detail into the matching detail of the next tile, two style wipes across Agent tree, and two pull-backs to a 3×3 patch. A 0.5 s beat. It opens and ends on the DesignMe wordmark at the head of the wall; the ending is a wave of finished states running up the wall to it. Flat: translate and scale only, no 3D. Nothing flies between components; there are no glows and no sparkles.</p>
<p class="out">What is not the components’ own: the wall, the camera, the wipes, the wordmark’s draw-in and the line under it. Each tile is its install, untouched, snapshotted at its busiest moment on a virtual clock (the preview’s own pointer is left out of every tile; the reel has no pointer). Text is readable from the 3×3 patches (about 0.58×, 14 px text at about 8 px) and in every close-up (1.875×, 26 px); on the whole wall (${FULL.toFixed(2)}×) the tiles read as live pictures, not as text. Tiles cut by the frame’s edge in the opening shot and the patches are the wall going on past the frame; each shot’s subject is whole.</p>
</header>
<section class="lists">
<div><h2>The 30, in the order they are shown</h2><table>${order.map((id, i) => `<tr><td>${i + 1}. ${title(id)}</td><td class="m">${look$(id)}${SET.agent.includes(id) ? '' : ' · app'}</td><td>${where(id)}: ${WHY[id]}</td></tr>`).join('')}</table></div>
<div><h2>Beats</h2><table>${BEATS.map(b => `<tr><td>${b[0]} s</td><td>${b[1]}</td><td class="m">${b[2]}</td></tr>`).join('')}</table></div>
</section>
<div class="grid">
${F.map(frame$).join('\n')}
</div>
</main>
<script>
(function(){
  var m = location.hash.match(/solo=(\\d+)/);
  if (m){ document.body.classList.add('solo'); var k = document.getElementById('k' + m[1]); if (k) k.classList.add('on'); }
  function fit(){ document.querySelectorAll('.kf-fr').forEach(function(f){ f.firstElementChild.style.transform = 'scale(' + (f.clientWidth / 1920) + ')'; }); }
  fit(); addEventListener('resize', fit);
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(HERE, 'index.html'), index);
  // the data file keeps only the snapshots the frames use
  const T2 = {}; [...used].forEach(k => { T2[k] = TILEDATA[k]; });
  fs.writeFileSync(path.join(HERE, 'tiles.js'), `/* written by make.js: each snapshot's markup, by component~look~seconds (s Soft light, c Clean dark, b Blueprint dark) */\nwindow.SPRITE=${JSON.stringify(SPRITE)};\nwindow.TILES=${JSON.stringify(T2)};\n`);
  const nIframes = (index.match(/<iframe /g) || []).length;
  console.log('wrote index.html,', F.length, 'frames,', nIframes, 'tile iframes,', used.size, 'snapshots; tiles.js', (fs.statSync(path.join(HERE, 'tiles.js')).size / 1024).toFixed(0) + ' KB; wall.css', (css.length / 1024).toFixed(0) + ' KB; FULL', FULL.toFixed(4), 'P1', P1.s.toFixed(3), 'P2', P2.s.toFixed(3), 'DEEP', DEEP.toFixed(2));

  /* ---------- 6. the sheet (3 across, at 2x) and the whole wall alone ---------- */
  if (process.env.SHEETS){
    fs.mkdirSync(process.env.SHEETS, { recursive:true });
    const ready = async page => {
      await page.waitForLoadState('load');
      for (const f of page.frames().slice(1)) if (await (await f.frameElement()).isVisible()) await f.waitForFunction(() => document.body && document.body.dataset.ready === '1', null, { timeout:60000 });
      await page.waitForTimeout(2000);
    };
    let page = await browser.newPage({ viewport:{ width:1560, height:1200 }, deviceScaleFactor:2 });
    page.on('pageerror', e => errs.push('sheet: ' + e));
    await page.goto('file://' + path.join(HERE, 'index.html'));
    await page.setViewportSize({ width:1560, height:await page.evaluate(() => document.documentElement.scrollHeight) });
    await page.evaluate(() => dispatchEvent(new Event('resize')));
    await ready(page);
    await page.locator('.grid').screenshot({ path:path.join(process.env.SHEETS, 'keyframes.png') });
    await page.locator('.lists').screenshot({ path:path.join(process.env.SHEETS, 'lists.png') });
    await page.close();
    page = await browser.newPage({ viewport:{ width:1920, height:1200 }, deviceScaleFactor:2 });
    await page.goto('file://' + path.join(HERE, 'index.html') + '#solo=2');
    await page.evaluate(() => dispatchEvent(new Event('resize')));
    await ready(page);
    await page.screenshot({ path:path.join(process.env.SHEETS, 'wall.png') });
    if (process.env.SOLO) for (const n of process.env.SOLO.split(',')){
      await page.goto('file://' + path.join(HERE, 'index.html') + '#solo=' + n); await page.reload(); await page.evaluate(() => dispatchEvent(new Event('resize'))); await ready(page);
      await page.screenshot({ path:path.join(process.env.SHEETS, `solo-${n}.png`) });
    }
    await page.close();
    if (errs.length) console.error(errs.join('\n'));
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
