/* "Launch reel v5b" (owner, 2 Dec): version B of launch reel v5, to compare with it. It is v5 (lab/launch-reel-v5, built from
   the reference reel's measured motion, motion-spec.md section 2.11) in every way but one: every shot is about 2.2 s cut to
   cut ("we could extend the cut to 2.2s"; exactly 2.2 s, 26.4 s in all, in the first cut, flexed in the second, below), and each component's own action has the time to
   play, still cutting while it moves. So, as in v5:
   - 12 live components in Soft light, each on Soft light's plain page colour; no art, no wordmark, no end card, no words of
     ours; hard cuts, one frame, no blend;
   - each shot's push: the component's page scales 1 to 1.1745 over 0.967 s on cubic-bezier(.34,0,0,1) about the
     component's own centre (second cut, below; v5's origin was 3.2% of its height above its top), from the shot's first frame, back to 1 at
     every cut (after 0.967 s the push has settled and the component's own story carries the motion);
   - the showcase entrance (entrance.js, v5's own file, copied unchanged): the component's parts in reading order, 88 ms
     apart, each sliding in from the right by 9.3% of its width over 853 ms on cubic-bezier(.26,.23,.04,1) and fading in
     over 1 s on cubic-bezier(.24,.19,.57,.86), no blur; the first part's slide began 352 ms before the shot's first frame,
     so every cut lands mid-entrance.
   What differs, for the longer shots: each story is re-timed in this page only (as in launch reel v4): its pauses are cut
   down to 3 still frames (a few to 6, and Notifications keeps 24 frames of its first pause, under the entrance), so the
   next action starts as the last one settles and nothing is still for long; no animation is sped up, and the components
   are unchanged. S0 is v5's start where its 2.2 s fits the story; Notifications, Live answer and Segmented control start
   earlier, as their stories end or pause too soon after v5's start, and Context meter 11 frames earlier, so that it cuts
   as its panel starts to close rather than on the closed pill (from the 20 s light survey of each story, reel4/sv).
   v5b, second cut (owner, 2 Dec):
   - "The push must not move the component downwards": the push now scales about the component's own centre (the stage keeps
     the component centred in its frame as it grows, so that is the frame's centre at every moment), so it grows evenly and
     stays centred; the amount (1 to 1.1745) and the curve (0.967 s on cubic-bezier(.34,0,0,1)) are as before. Every shot's
     pushed component stays inside the frame at its base zoom.
   - "Shot lengths flex": about 2.2 s each, but a shot plays on a few frames where an animation needs them to finish, and it
     never shows a component starting over or folding away its result: Context meter starts 8 frames earlier (under the
     entrance) and ends while its compaction still eases, before the panel folds back into its pill; Command palette ends as its
     command has run, before the palette clears and opens again; Thinking, Live answer, Segmented control and Notifications
     play a few frames more for the row that is arriving to settle, Health score until its score has counted down, and Toast
     stack until its third toast has morphed into its next step (the frames are per shot, below).
   ?shot=k shows shot k alone (the capture films each shot by itself); ?manual waits for SC.go().
   Run: node lab/launch-reel-v5b/make.js   (writes index.html beside this script; edit this, not that). Lab only; nothing ships. */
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

/* ---------- the 12 shots, in order (v3's order) ----------
   [id, look, S0, m, dir, cuts]: S0 the component's story time at the shot's first frame (60 fps story frames), m the shot's
   framing (v5's: the component's page is 8m x 5m CSS px, filmed at a device pixel ratio of 240/m), dir its main direction of
   motion, cuts the pauses taken out of its story, in story frames [a, g]: g frames out at frame a, and L the shot's length in
   frames (about 2.2 s, 132 frames, flexed per shot as above). */
const f = n => n / 60, cutsF = l => l.map(([a, g]) => [f(a) + .001, f(g)]);
const FINAL = [
  ['notifications', 'sl', 2, 118, 'down: new items arrive at the top and push the list down', [[37,1],[63,68],[169,118]], 133],
  ['agent-lanes', 'sl', 260, 110, 'down: the Researcher hands the brief down to the Designer', [[336,1],[341,7],[369,16],[402,17],[423,39]]],
  ['thinking', 'sl', 399, 82, 'down: steps tick off one under another', [], 136],
  ['agent-tree', 'sl', 118, 114, 'down: the tree grows row by row', []],
  ['live-answer', 'sl', 215, 120, 'down: the answer streams line by line', [], 133],
  ['trace-view', 'sl', 88, 110, 'down and right: spans stack below, the playhead runs right', []],
  // (owner, 2 Dec: "you can show context compacting before you change to another one": Compact pressed, the spinner, the bar's
  // parts shrinking back and the count falling to 64.0k with "Freed 120.0k tokens" and Undo arriving; it cuts while the count
  // still eases, story frame 866, rather than on its settled frames, and well before the panel folds into its pill)
  ['context-meter', 'sl', 745, 100, 'right: Compact is pressed and the context bar\'s parts shrink back to 32%', [], 121],
  ['agent-run-timeline', 'sl', 70, 122, 'right: the playhead and the steps run left to right', []],
  ['segmented-control', 'sl', 147, 96, 'right: the knob slides and the month steps in', [[150,5],[181,10],[198,144],[366,1],[372,241],[632,1],[651,1],[659,129]], 138],
  ['health-score', 'sl', 183, 130, 'in place: the score ring sweeps round', [[275,3],[282,143]], 142],
  ['command-palette', 'sl', 90, 100, 'in place: the list narrows as it is typed into and the command runs', [[153,5],[162,20]], 132],
  ['toast-stack', 'sl', 426, 102, 'in place: the toasts morph into their results', [], 148],
].map(([id, look, S0, m, dir, cuts, L = 132]) => [id, look, f(S0), f(L), m, dir, cutsF(cuts)]);
// the survey (SURVEY=1): each candidate from its start for 16 s, one framing, to see where and when it moves
const SURVEY_IDS = (process.env.SURVEY_IDS || '').split(',').filter(Boolean);
const LIST = SURVEY_IDS.length ? SURVEY_IDS.map(id => [id, process.env.SURVEY_LOOK || 'sl', 0, +(process.env.SURVEY_L || 16), 140, '?', []]) : FINAL;
LIST.forEach(([id]) => { if (!LIVE.includes(id)) throw new Error(id + ' is not live'); });
if (!SURVEY_IDS.length && new Set(LIST.map(l => l[0])).size !== LIST.length) throw new Error('a component is in twice');

const FPS = 60, W = 1920, H = 1200;
const ENTRANCE = fs.readFileSync(path.join(__dirname, 'entrance.js'), 'utf8');
/* the story's waits, shortened (the re-timing): each cut [a, g] takes g s out of the story's own clock at story time a, so
   every wait that spans a (a pause between two actions) ends g s sooner. Cuts sit only where nothing moves, so no animation
   is sped up: animations run on the page's clock, and only the story's timers and its reading of the time are moved (see
   ADOPT). realOf(cuts, x) is the real time (s since the mount) at which the story reaches its own time x */
const realOf = (cuts, x) => { let d = 0; for (const [a, g] of cuts){ if (x >= a + g) d += g; else if (x > a) d += x - a; } return x - d; };
let at = 0;
const SHOTS = LIST.map(([id, look, S0, L, m, dir, cuts = []], k) => {
  cuts = cuts.slice().sort((p, q) => p[0] - q[0]);
  cuts.forEach(([a, g], i) => { if (!(g > 0) || (i && a < cuts[i - 1][0] + cuts[i - 1][1])) throw new Error(id + ': bad cuts'); });
  const s = { k, id, look, S0, L, m, dir, cuts, R0:+realOf(cuts, S0).toFixed(4), a:+at.toFixed(4), vw:8 * m, vh:5 * m, dsf:+(240 / m).toFixed(6), w:width(id) };
  at += Math.round(L * FPS) / FPS; return s;
});
const T = +at.toFixed(4), N = Math.round(T * FPS);

const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';

// in each frame: the page's clock (one clock drives every frame), and an IntersectionObserver that always reports the
// component on screen
// The story's own clock in each frame (the re-timing). The frame's timers run on a queue of their own, in story time; the
// story's clock runs with the page's clock, except across a cut [a, g] (story ms since the mount): there it steps through
// the timers that fall due inside the cut, each at its own story time, then jumps to the cut's end, all at once. A wait
// that spans a cut ends that much sooner; CSS and Web Animations keep the page's clock, so no animation is sped up.
const ADOPT = `(function(){ var P = window.parent; if (!P || P === window) return;
  var Q = [], nid = 1, D = 0, cuts = [], ci = 0, skip = null, head = null, busy = false, same = 0, later = false;
  var rnow = function(){ return P.performance.now(); };
  var now = function(){ return skip ? skip.s : rnow() + D; };
  var put = function(t){ var i = Q.length; while (i > 0 && (Q[i - 1].due > t.due || (Q[i - 1].due === t.due && Q[i - 1].id > t.id))) i--; Q.splice(i, 0, t); };
  var run = function(t){ Q.splice(Q.indexOf(t), 1); if (t.every != null){ t.due += t.every; put(t); }
    try { t.fn.apply(null, t.args); } catch (e) { console.error(e); } };
  var plan = function(){ if (busy) return; if (head !== null){ P.clearTimeout(head); head = null; }
    var r = rnow(), at;
    if (skip){ at = later ? r + 1000 / 60 : r; later = false; }
    else { var s = Math.min(Q.length ? Q[0].due : Infinity, ci < cuts.length ? cuts[ci][0] : Infinity); if (s === Infinity) return; at = s - D; }
    head = P.setTimeout(tick, Math.max(0, at - r)); };
  // (a timer falling due inside a cut runs at its own story time, and the story's promises it resolves run before the next
  // one does: the queue waits out the microtasks in between, so a chain of waits keeps its order and spacing in no time)
  var tick = async function(){ head = null; busy = true;
    try { for (var n = 0; n < 100000; n++){
      if (!skip){
        var s = rnow() + D, c0 = ci < cuts.length ? cuts[ci][0] : Infinity;
        if (Q.length && Q[0].due <= s && Q[0].due <= c0){ run(Q[0]); continue; }
        // (v5b: within a nanosecond counts as there: the clock's sum can fall a rounding short of a cut and never reach it)
        if (s >= c0 - 1e-6){ skip = { s:c0, end:c0 + cuts[ci][1] }; ci++; continue; }
        break;
      }
      if (!Q.length || Q[0].due > skip.end){ D = skip.end - rnow(); skip = null; continue; }
      var was = skip.s; skip.s = Math.max(skip.s, Q[0].due);
      // v5b: a chain of 0 ms waits inside a cut (a story polling for what only the page's clock brings) would never end:
      // after 200 rounds at one instant the cut goes on in the next frame
      if (skip.s === was){ if (++same > 200){ same = 0; later = true; break; } } else same = 0;
      var lim = nid; while (Q.length && Q[0].due <= skip.s && Q[0].id < lim) run(Q[0]);
      for (var h = 0; h < 64; h++) await null;
    } } finally { busy = false; plan(); } };
  window.__warpSet = function(list){ var m = now(); cuts = (list || []).map(function(c){ return [m + c[0], c[1]]; }); ci = 0; plan(); };
  window.__warpOff = function(){ cuts = []; ci = 0; if (skip){ D = skip.s - rnow(); skip = null; } plan(); };
  window.setTimeout = function(f, ms){ var t = { id:nid++, due:now() + Math.max(0, +ms || 0), fn:f, args:[].slice.call(arguments, 2) }; if (typeof f === 'function'){ put(t); plan(); } return t.id; };
  window.setInterval = function(f, ms){ var e = Math.max(1, +ms || 0), t = { id:nid++, due:now() + e, every:e, fn:f, args:[].slice.call(arguments, 2) }; if (typeof f === 'function'){ put(t); plan(); } return t.id; };
  window.clearTimeout = window.clearInterval = function(id){ for (var i = 0; i < Q.length; i++) if (Q[i].id === id){ Q.splice(i, 1); plan(); break; } };
  window.requestAnimationFrame = function(f){ return P.requestAnimationFrame(function(){ f(now()); }); };
  window.cancelAnimationFrame = function(i){ return P.cancelAnimationFrame(i); };
  performance.now = now;
  Date.now = function(){ return P.Date.now() + now() - rnow(); };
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
    mount(cuts){ if (card && card._c) card._c.stop(); if (window.__warpSet) __warpSet((cuts || []).map(c => [c[0] * 1000, c[1] * 1000]));
      host.innerHTML = CF.html; card = host.firstElementChild; DM.mount(card, true); },
    // the showcase entrance (entrance.js): the component's parts resolve in, in reading order, from the shot's first frame
    enter(){ if (!card) return 0; const root = card.querySelector('.stage-in').firstElementChild; return root ? DMEntrance.play(root).parts.length : 0; },
    unmount(){ if (card && card._c) card._c.stop(); host.innerHTML = ''; card = null; if (window.__warpOff) __warpOff(); },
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
<title>Launch reel v5b · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 2 Dec: launch reel v5b, 1920x1200, ${T.toFixed(2)} s: ${SHOTS.length} live components in Soft light, one shot of about 2.2 s each, cut to
     the reference reel's measured motion as v5 is: hard cuts, a push per shot, the component's parts resolving in, the
     component's own story underneath, its pauses cut short. Lab only; nothing ships from here. Written by make.js beside this page: edit
     that, not this -->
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
  const FONTS = ${J(FONTS)}, FRAME_CSS = ${J(FRAME_CSS)}, ADOPT = ${J(ADOPT)}, LAYER = ${J(LAYER)}, SEED = ${J(SEED)}, ENTRANCE = ${J(ENTRANCE)};
  const FPS = ${FPS}, W = ${W}, H = ${H};
  const q = new URLSearchParams(location.search), MANUAL = q.has('manual'), ONE = q.has('shot') ? +q.get('shot') : null;
  // one shot alone (?shot=k): its own clock, frame 0 its first frame
  const SHOTS = ONE == null ? SHOTS_ALL : [Object.assign({}, SHOTS_ALL[ONE], { a:0 })];
  const T = SHOTS.reduce((s, x) => Math.max(s, x.a + Math.round(x.L * FPS) / FPS), 0), N = Math.round(T * FPS);
  const PREROLL = Math.max(0, ...SHOTS.map(s => s.R0 - s.a));
  const fit = document.getElementById('fit');

  /* the push (measured, motion-spec §2.11): scale 1 to 1.1745 in 0.967 s on cubic-bezier(.34,0,0,1) */
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const PUSH_TO = 1.1745, PUSH_S = .967, PUSH = bez(.34, 0, 0, 1);

  /* ---------- the frames: one per shot ---------- */
  const doc = s => { const L = LOOKS[s.look], c = COMPS[s.id];
    return '<!doctype html><html lang="en"' + (L.style === 'bp' ? '' : ' data-style="' + L.style + '"') + ' data-theme="' + L.theme + '"><head><meta charset="utf-8"><style>' + FONTS + '\\n' + CORE_CSS + '\\n' + c.css + '\\n' + FRAME_CSS +
    '\\n:root{--w:' + s.w + 'px}</style></head><body><div class="stage-inner"><div class="sc-c"></div></div>' +
    '<script>' + ADOPT + '\\n' + SEED + '<\\/script><script>window.CF = ' + JSON.stringify({ html:c.html }).replace(/<\\//g, '<\\\\/') + ';<\\/script><script>' + CORE_JS + '\\n' + c.js + '<\\/script><script>' + ENTRANCE + '<\\/script><script>' + LAYER + '<\\/script></body></html>'; };
  const F = SHOTS.map(s => {
    const box = document.createElement('div'); box.className = 'sc-shot';
    box.style.width = s.vw + 'px'; box.style.height = s.vh + 'px'; box.style.transform = 'scale(' + (W / s.vw) + ')';
    const f = document.createElement('iframe'); f.className = 'sc-run'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = s.id + ', ' + LOOKS[s.look].name;
    f.style.colorScheme = LOOKS[s.look].theme; box.appendChild(f); fit.appendChild(box);
    return { box, f, bg:'#f7f7f7', mounted:false, gone:false, entered:false, ox:0, oy:0 };
  });

  /* ---------- the clock ---------- */
  let t0 = 0, cur = -1;
  function shotAt(t){ let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].a - 1e-6) k = i; return k; }
  function runs(t){
    SHOTS.forEach((s, i) => { const R = F[i];
      const end = s.a + Math.round(s.L * FPS) / FPS;
      if (!R.mounted && t >= s.a - s.R0 - 1e-6){ R.mounted = true; R.f.contentWindow.RUN.mount(s.cuts); }
      if (R.mounted && !R.gone && t >= end - 1e-6 && i < SHOTS.length - 1){ R.gone = true; R.f.contentWindow.RUN.unmount(); }
    });
  }
  // the shot on screen, its push and its entrance (the only motion of ours). At the shot's first frame the entrance starts in
  // the component's frame and the push's origin is set: the component's own centre, which is the frame's centre (the stage
  // centres the component as it grows), so the push grows it evenly and keeps it centred
  function show(t){
    const k = shotAt(Math.max(0, t)), s = SHOTS[k], R = F[k];
    if (k !== cur){ F.forEach((x, i) => { x.box.style.visibility = i === k ? 'visible' : 'hidden'; }); fit.style.background = R.bg; document.body.style.background = R.bg; cur = k; }
    if (t < s.a - 1e-6) return k;
    if (!R.entered){ R.entered = true; const st = R.f.contentWindow.RUN.state(); R.parts = R.f.contentWindow.RUN.enter();
      R.ox = s.vw / 2; R.oy = s.vh / 2; R.f.style.transformOrigin = R.ox.toFixed(2) + 'px ' + R.oy.toFixed(2) + 'px'; }
    const sc = 1 + (PUSH_TO - 1) * PUSH((t - s.a) / PUSH_S);
    R.f.style.transform = 'scale(' + sc.toFixed(6) + ')';
    return k;
  }
  function post(){ SC.k = show(SC.t); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    if (!SC.film && !MANUAL && t >= T){ t0 += T * 1000 + PREROLL * 1000; F.forEach(R => { if (R.mounted) R.f.contentWindow.RUN.unmount(); R.mounted = R.gone = R.entered = false; R.f.style.transform = ''; }); cur = -1; t = -PREROLL; }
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
