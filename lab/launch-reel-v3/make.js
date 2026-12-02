/* "Launch reel v3" (owner, 2 Dec): the launch reel as plain cuts. The owner turned down the wall with camera flights
   (lab/launch-reel) and the continuous glide with the wordmark (lab/launch-reel-v2): "Do not start with any DesignMe dev ...
   Just show the components playing ... blur zoom-in, entrance fade-in animation, and then do a cut ... You should match the
   movement of the component ... Do not add any movement animations ... There should be more focus on the component ...
   Just maybe add 12. The switch from light to dark mode should be instant. There shouldn't be any drawing effect." So:
   - one 1920x1200 (16:10) video at 60 fps, nothing in it but components playing: no wordmark, title, end card or words of ours;
   - 12 live components (tools/site/live.js), one shot each, the component alone, centred and large on its look's own page
     colour. The camera never moves: each shot is filmed at one fixed zoom (a device pixel ratio, so it is sharp);
   - each shot opens with the one added motion, a 0.45 s entrance (opacity 0 to 1, blur 12px to 0 in video pixels, scale .96
     to 1, on a soft ease-out); then the component plays its own demo story, live, unchanged and at its own pace (the
     preview's pointer unseen, as in the earlier reels), and the shot cuts hard to the next where its own motion finishes or
     slows (found from the frames: where the frame-to-frame difference falls off after its key action);
   - the order matches the motion across the cuts (each component's main direction, surveyed from where its frame
     differences move); the look changes only at a cut, instantly, between Soft light and Soft dark.
   The components are the real installs (r/core.json, r/<id>.json), each in its own frame at its normal size. A shot starts
   at story time S0 (the component is mounted S0 s before the shot, unseen) and lasts L s.
   ?shot=k shows shot k alone (the capture films each shot by itself); ?manual waits for SC.go().
   Run: node lab/launch-reel-v3/make.js   (writes index.html beside this script; edit this, not that). Lab only; nothing ships. */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const LIVE = require(REPO + '/tools/site/live.js');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const J = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const SIZES = JSON.parse(fs.readFileSync(REPO + '/tools/site/wall-sizes.json', 'utf8')).soft;
const width = id => (SIZES[id] || [0])[0] || (/class="card[^"]*\bwide\b/.test(part(id, '.html')) ? 720 : 440);

const LOOKS = { sl:{ style:'soft', theme:'light', name:'Soft light' }, sd:{ style:'soft', theme:'dark', name:'Soft dark' },
  cl:{ style:'clean', theme:'light', name:'Clean light' }, bd:{ style:'bp', theme:'dark', name:'Blueprint dark' } };

/* ---------- the 12 shots, in order ----------
   [id, look, S0, L, m, dir]: S0 the component's story time at the shot's first frame, L the shot's length (s, cut where its
   own motion settles), m the shot's framing (the component's page is 8m x 5m CSS px, filmed at a device pixel ratio of
   240/m, so a smaller m is a closer, larger shot), dir its main direction of motion (for the record). */
const FINAL = [
  ['notifications', 'sl', 1.7, 218 / 60, 110, 'down: new items arrive at the top and push the list down'],
  ['agent-lanes', 'sl', 4.5, 258 / 60, 120, 'down: the Researcher hands the brief down to the Designer'],
  ['thinking', 'sl', 6.6, 207 / 60, 104, 'down: steps tick off one under another'],
  ['agent-tree', 'sd', 0, 186 / 60, 104, 'down: the tree grows row by row'],
  ['live-answer', 'sd', 1.8, 246 / 60, 104, 'down: the answer streams line by line, follow-ups land at the foot'],
  ['trace-view', 'sl', 4.3, 234 / 60, 120, 'down and right: spans stack below, the playhead runs right'],
  ['context-meter', 'sl', 6.8, 238 / 60, 104, 'right: the context bar\'s parts grow left to right to 92%'],
  ['agent-run-timeline', 'sd', 4, 252 / 60, 120, 'right: the playhead and the steps run left to right to Done'],
  ['segmented-control', 'sd', 2, 252 / 60, 104, 'right: the knob slides back right and the month steps in'],
  ['health-score', 'sd', 3.3, 273 / 60, 118, 'in place: the score ring sweeps round, the tab knob slides right'],
  ['command-palette', 'sl', 1.3, 266 / 60, 104, 'in place: the list narrows as it is typed into, runs, opens again'],
  ['toast-stack', 'sl', 7, 272 / 60, 104, 'in place: the toasts morph into their results and one is swiped away'],
];
// the survey (SURVEY=1): each candidate from its start for 16 s, one framing, to see where and when it moves
const SURVEY_IDS = (process.env.SURVEY_IDS || '').split(',').filter(Boolean);
const LIST = SURVEY_IDS.length ? SURVEY_IDS.map(id => [id, process.env.SURVEY_LOOK || 'sl', 0, +(process.env.SURVEY_L || 16), 140, '?']) : FINAL;
LIST.forEach(([id]) => { if (!LIVE.includes(id)) throw new Error(id + ' is not live'); });
if (!SURVEY_IDS.length && new Set(LIST.map(l => l[0])).size !== LIST.length) throw new Error('a component is in twice');

const FPS = 60, ENT = .45, BLUR = 12, SCALE0 = .96, W = 1920, H = 1200;
let at = 0;
const SHOTS = LIST.map(([id, look, S0, L, m, dir], k) => {
  const s = { k, id, look, S0, L, m, dir, a:+at.toFixed(4), vw:8 * m, vh:5 * m, dsf:+(240 / m).toFixed(6), w:width(id) };
  at += Math.round(L * FPS) / FPS; return s;
});
const T = +at.toFixed(4), N = Math.round(T * FPS);

const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';

// in each frame: the page's clock (one clock drives every frame), and an IntersectionObserver that always reports the
// component on screen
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

// the component's layer in its frame: mount (as a card mounts on the site, without the site's entrance, so its first frame is
// its story's start), unmount, and what it measures (its box with any open popover, and a signature of what it shows)
const LAYER = `(() => {
  const CF = window.CF, host = document.querySelector('.sc-c');
  let card = null;
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  window.RUN = {
    mount(){ if (card && card._c) card._c.stop(); host.innerHTML = CF.html; card = host.firstElementChild; DM.mount(card, true); },
    unmount(){ if (card && card._c) card._c.stop(); host.innerHTML = ''; card = null; },
    state(){ if (!card) return null;
      const r = card.querySelector('.stage-in').getBoundingClientRect(); let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
      document.querySelectorAll('.pop').forEach(p => { if (!p.getClientRects().length) return; const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || +cs.opacity < .05) return;
        const b = p.getBoundingClientRect(); if (b.width < 2 || b.height < 2) return; x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom); });
      return { x:x0, y:y0, w:x1 - x0, h:y1 - y0, sig:hash(card.textContent + '|' + card.querySelectorAll('*').length) }; },
    ready:() => Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready)
  };
})();`;

const FRAME_CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
/* the component in the middle of its frame, at its natural size; it stays centred as it grows */
.stage-inner{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.sc-c{flex:none;width:var(--w)}
.sc-c>[data-c]{width:100%}
.sc-c>[data-c]>.stage-in{max-width:none}
/* no pointer: the preview's own hand stays unseen (the story still moves and presses it) */
.hand{visibility:hidden!important}
body>.tip{visibility:hidden!important}`;

const ids = [...new Set(SHOTS.map(s => s.id))];
const COMPS = Object.fromEntries(ids.map(id => [id, { html:part(id, '.html').trim(), css:part(id, '.css'), js:part(id, '.js') }]));

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Launch reel v3 · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 2 Dec: the launch reel as plain cuts, 1920x1200, ${T.toFixed(2)} s: ${SHOTS.length} live components, one shot each, a still
     camera, a 0.45 s blur-in entrance, the component's own story, a hard cut. Lab only; nothing ships from here. Written by
     make.js beside this page: edit that, not this -->
<style>
${FONTS}
html,body{margin:0;height:100%;overflow:hidden;background:#0b0b0b}
/* the frame: 1920x1200, scaled to fit the window when it is not being filmed */
.sc-fit{position:absolute;left:0;top:0;width:1920px;height:1200px;transform-origin:0 0;overflow:hidden;background:#f7f7f7}
/* a shot: its component's page, 8m x 5m CSS px, scaled up to the frame (filmed, the device pixel ratio does that) */
.sc-shot{position:absolute;left:0;top:0;transform-origin:0 0;visibility:hidden}
.sc-run{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;pointer-events:none;background:transparent;transform-origin:50% 50%}
.sc-film .sc-fit{width:100%;height:100%;transform:none!important}
.sc-film .sc-shot{transform:none!important;width:100%!important;height:100%!important}
</style>
</head>
<body>
<div class="sc-fit" id="fit"></div>
<script>
(() => {
  const SHOTS_ALL = ${J(SHOTS)}, COMPS = ${J(COMPS)}, LOOKS = ${J(LOOKS)};
  const CORE_CSS = ${J(part('core', 'core.css'))}, CORE_JS = ${J(part('core', 'core.js'))};
  const FONTS = ${J(FONTS)}, FRAME_CSS = ${J(FRAME_CSS)}, ADOPT = ${J(ADOPT)}, LAYER = ${J(LAYER)}, SEED = ${J(SEED)};
  const FPS = ${FPS}, ENT = ${ENT}, BLUR = ${BLUR}, SCALE0 = ${SCALE0}, W = ${W}, H = ${H};
  const q = new URLSearchParams(location.search), MANUAL = q.has('manual'), ONE = q.has('shot') ? +q.get('shot') : null;
  // one shot alone (?shot=k): its own clock, frame 0 its first frame
  const SHOTS = ONE == null ? SHOTS_ALL : [Object.assign({}, SHOTS_ALL[ONE], { a:0 })];
  const T = SHOTS.reduce((s, x) => Math.max(s, x.a + Math.round(x.L * FPS) / FPS), 0), N = Math.round(T * FPS);
  const PREROLL = Math.max(0, ...SHOTS.map(s => s.S0 - s.a));
  const fit = document.getElementById('fit');

  /* the entrance: a soft ease-out (cubic-bezier(.22,1,.36,1)) */
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const EASE = bez(.22, 1, .36, 1);

  /* ---------- the frames: one per shot ---------- */
  const doc = s => { const L = LOOKS[s.look], c = COMPS[s.id];
    return '<!doctype html><html lang="en"' + (L.style === 'bp' ? '' : ' data-style="' + L.style + '"') + ' data-theme="' + L.theme + '"><head><meta charset="utf-8"><style>' + FONTS + '\\n' + CORE_CSS + '\\n' + c.css + '\\n' + FRAME_CSS +
    '\\n:root{--w:' + s.w + 'px}</style></head><body><div class="stage-inner"><div class="sc-c"></div></div>' +
    '<script>' + ADOPT + '\\n' + SEED + '<\\/script><script>window.CF = ' + JSON.stringify({ html:c.html }).replace(/<\\//g, '<\\\\/') + ';<\\/script><script>' + CORE_JS + '\\n' + c.js + '<\\/script><script>' + LAYER + '<\\/script></body></html>'; };
  const F = SHOTS.map(s => {
    const box = document.createElement('div'); box.className = 'sc-shot';
    box.style.width = s.vw + 'px'; box.style.height = s.vh + 'px'; box.style.transform = 'scale(' + (W / s.vw) + ')';
    const f = document.createElement('iframe'); f.className = 'sc-run'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = s.id + ', ' + LOOKS[s.look].name;
    f.style.colorScheme = LOOKS[s.look].theme; box.appendChild(f); fit.appendChild(box);
    return { box, f, bg:'#f7f7f7', mounted:false, gone:false };
  });

  /* ---------- the clock ---------- */
  let t0 = 0, cur = -1;
  function shotAt(t){ let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].a - 1e-6) k = i; return k; }
  function runs(t){
    SHOTS.forEach((s, i) => { const R = F[i];
      const end = s.a + Math.round(s.L * FPS) / FPS;
      if (!R.mounted && t >= s.a - s.S0 - 1e-6){ R.mounted = true; R.f.contentWindow.RUN.mount(); }
      if (R.mounted && !R.gone && t >= end - 1e-6 && i < SHOTS.length - 1){ R.gone = true; R.f.contentWindow.RUN.unmount(); }
    });
  }
  // the shot on screen and its entrance (the only motion of ours); the look changes at the cut, at once
  function show(t){
    const k = shotAt(Math.max(0, t)), s = SHOTS[k], R = F[k];
    if (k !== cur){ F.forEach((x, i) => { x.box.style.visibility = i === k ? 'visible' : 'hidden'; }); fit.style.background = R.bg; document.body.style.background = R.bg; cur = k; }
    const u = Math.max(0, Math.min(1, (t - s.a) / ENT)), e = EASE(u);
    const op = e, bl = BLUR * (1 - e) * s.vw / W, sc = SCALE0 + (1 - SCALE0) * e;
    R.f.style.opacity = op >= 1 ? '' : op.toFixed(4);
    R.f.style.filter = bl > .002 ? 'blur(' + bl.toFixed(4) + 'px)' : '';
    R.f.style.transform = sc >= 1 ? '' : 'scale(' + sc.toFixed(5) + ')';
    return k;
  }
  function post(){ SC.k = show(SC.t); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    if (!SC.film && !MANUAL && t >= T){ t0 += T * 1000 + PREROLL * 1000; F.forEach(R => { if (R.mounted) R.f.contentWindow.RUN.unmount(); R.mounted = R.gone = false; }); cur = -1; t = -PREROLL; }
    runs(t);
    SC.t = t;
    if (!SC.film) post();
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth / W, innerHeight / H); fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - H * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, T, N, PREROLL, t:0, k:0, SHOTS,
    // ?manual (the capture): the clock starts when SC.go() is called, PREROLL s before frame 0; it returns frame 0's time
    go(){ document.documentElement.classList.toggle('sc-film', SC.film); size(); t0 = performance.now() + PREROLL * 1000; requestAnimationFrame(tick); return t0; },
    pre(){}, post,
    state(){ const k = SC.k, s = SHOTS[k], st = F[k].f.contentWindow.RUN.state(); return { t:SC.t, k, id:s.id, st:st && [+st.x.toFixed(2), +st.y.toFixed(2), +st.w.toFixed(2), +st.h.toFixed(2), st.sig] }; } };
  addEventListener('resize', size); size();
  const load = (f, html) => new Promise(res => { f.addEventListener('load', () => f.contentWindow.RUN.ready().then(res), { once:true }); f.srcdoc = html; });
  Promise.all(SHOTS.map((s, i) => load(F[i].f, doc(s)))).then(() => {
    SHOTS.forEach((s, i) => { F[i].bg = getComputedStyle(F[i].f.contentDocument.documentElement).getPropertyValue('--dm-page').trim() || '#f7f7f7'; });
    SC.ready = true;
    if (!MANUAL) SC.go();
  });
})();
</script>
</body>
</html>
`;
const OUT = process.env.OUT || path.join(__dirname, 'index.html');
fs.writeFileSync(OUT, page);
console.log('wrote', OUT, (page.length / 1024).toFixed(0) + ' KB', 'T', T, 'frames', N);
SHOTS.forEach(s => console.log(`${String(s.k + 1).padStart(2)} ${s.id.padEnd(20)} ${s.look} at ${s.a.toFixed(2)} S0 ${s.S0} L ${s.L} zoom ${s.dsf.toFixed(3)} (${s.vw}x${s.vh}) ${s.dir}`));
