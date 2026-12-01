/* "Launch reel v2" (owner, 1 Dec): the launch reel made the way of the six reel. The owner turned down the wall of 30 tiles
   ("just move from component to component in a normal fluid motion, no need to jump between cuts, it has to feel premium and
   natural") and liked the six reel, so:
   - one 1920x1200 (16:10) video at 60 fps of the same 30 components as the launch reel (lab/launch-reel/make.js's WALL, in
     its order), one at a time, each filling the shot about the same, always readable: no whole-wall shots, grids, cuts,
     zoom-throughs, snaps or springs;
   - the canvas: the 30 live components on a ring of two rows (the top row left to right, the bottom row right to left), the
     DesignMe wordmark at the ring's left end between the rows. Neighbours are spaced by their size and zoom, so every travel
     covers about the same distance on screen;
   - the camera never parks: on each component a gentle push (RATE, in log scale per second) for its dwell, then a 0.95 s
     travel to the next on cubic-bezier(.61,0,.32,1) (the six reel's curve, its ends flat so the push's speed carries into it),
     easing out a little midway (DIP). The zoom is set per component from its measured size, so each fills the frame alike;
   - about 1.5 s a component: 0.55 s of dwell and the travel. The video opens on the wordmark, glides along the ring, and ends
     back on the wordmark with "55 components · designme.dev" (the count is tools/site/live.js's), where it loops seamlessly;
   - the looks: every five components the theme turns over with the six reel's soft feathered wipe during a travel: Soft
     light, Soft dark, Clean light, Blueprint dark, Soft light, Soft dark, and back to Soft light on the wordmark;
   - the components are the real installs (r/core.json, r/<id>.json), unchanged, each in its own frame at its normal size,
     playing its own demo story (the preview's pointer unseen, as in the launch reel), mounted so that its busiest stretch is
     on camera. A component has a frame per look it is seen in, all mounted together, on one clock. Nothing flies between them.
   - the wordmark is the header logo's own nine paths and its ".dev", taken from the built homepage as lab/launch-reel/make.js
     takes them, never redrawn.
   The capture (outside the repo, the six reel's kit) films the canvas unmoved at a device pixel ratio of 4 on a virtual clock
   and applies the camera afterwards at sub-pixel precision; SC.boxAt(t) is the camera, track.json (written by the capture's
   measuring pass) each component's measured box per frame, which the camera follows and sizes its zoom by.
   Run: node lab/launch-reel-v2/make.js   (writes index.html beside this script; edit this, not that). Lab only; nothing ships. */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const LIVE = require(REPO + '/tools/site/live.js');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const J = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const SIZES = JSON.parse(fs.readFileSync(REPO + '/tools/site/wall-sizes.json', 'utf8')).soft;
const width = id => (SIZES[id] || [0])[0] || (/class="card[^"]*\bwide\b/.test(part(id, '.html')) ? 720 : 440);

/* ---------- the 30, in the launch reel's order ----------
   [id, B]: B is the component's own story time at the middle of its dwell (it is on screen about 1.2 s either side). From the
   launch reel's busiest moments (its close shots and live snapshots), moved where its survey (20 fps activity over 26 s) shows
   the busy stretch falls outside the shorter window this reel gives each one. H0: a first guess at its height (the launch
   reel's snapshots) until the measuring pass has run. */
const LIST = [
  ['agent-tree', 5.6, 452], ['trace-view', 7.5, 526], ['agent-lanes', 5.4, 275], ['thinking', 5, 302], ['live-answer', 5, 326],
  ['web-search', 5.6, 473], ['agent-run-timeline', 5, 429], ['toast-stack', 11, 346], ['terminal-stream', 5, 420], ['run-drawer', 8, 472],
  ['knowledge-sources', 7.4, 367], ['tool-connections', 5, 376], ['run-cost', 8, 261], ['context-meter', 7.8, 337], ['attachment-tray', 3, 342],
  ['inline-text-diff', 5, 184], ['model-picker', 7.2, 434], ['toast', 8.8, 328], ['event-calendar', 2.4, 446], ['command-palette', 5.4, 336],
  ['date-picker', 1.5, 330], ['line-chart', 5, 325], ['notifications', 4.6, 430], ['segmented-control', 5.2, 313], ['health-score', 3.6, 459],
  ['comments', 4.2, 500], ['context-menu', 5.6, 241], ['search-input', 2.6, 300], ['action-cards', 5.4, 492], ['set-limit', 1.6, 247]
];
LIST.forEach(([id]) => { if (!LIVE.includes(id)) throw new Error(id + ' is not live'); });
if (new Set(LIST.map(l => l[0])).size !== 30) throw new Error('the reel needs 30 different components');
if (LIVE.length !== 55) console.warn('note: live.js lists', LIVE.length, 'components; the end card says so');

// the looks, five components each, and the wordmark's
const LOOKS = { sl:{ style:'soft', theme:'light', name:'Soft light' }, sd:{ style:'soft', theme:'dark', name:'Soft dark' },
  cl:{ style:'clean', theme:'light', name:'Clean light' }, bd:{ style:'bp', theme:'dark', name:'Blueprint dark' } };
const GROUPS = ['sl', 'sd', 'cl', 'bd', 'sl', 'sd'];
const LOOK_OF = k => GROUPS[Math.floor(k / 5)];

/* ---------- pacing (s) ---------- */
const FPS = 60, TRAVEL = .95, DWELL = .55, DW = 1.8;          // the wordmark's dwell is split over the loop's seam
const RATE = .07, DIP = Math.log(1 / .86);                    // the push, log scale per second; the travel's ease-out midway
const W = 1920, H = 1200;

/* ---------- the stops: the wordmark (0 and 31, the same place), then the 30 ---------- */
const K = 31;
const stops = [{ k:-1, a:-DW / 2, d:DW / 2, mid:0 }];
for (let i = 0; i < 30; i++){ const a = stops[i].d + TRAVEL; stops.push({ k:i, a, d:a + DWELL, mid:a + DWELL / 2 }); }
const T = +(stops[30].d + TRAVEL + DW / 2).toFixed(6), N = Math.round(T * FPS);
stops.push({ k:-1, a:T - DW / 2, d:T + DW / 2, mid:T });

/* ---------- the measured track (from the capture's measuring pass), if there is one ----------
   per component, per frame: [dx, dy, w, h], its box's centre from its frame's centre and its size (CSS px), or null */
let TRACK = null;
try { TRACK = JSON.parse(fs.readFileSync(path.join(__dirname, 'track.json'), 'utf8')); if (TRACK.N !== N) { console.warn('track.json is for another length; ignored'); TRACK = null; } } catch (e) {}

/* ---------- each component's size on camera and its zoom ---------- */
const FILLW = .56, FILLH = .66, ZMIN = 1.2, ZMAX = 2.5;
const C = LIST.map(([id, B, H0], k) => {
  const w = width(id), st = stops[k + 1];
  let wm = w, hm = H0;
  if (TRACK){
    // the largest it is from just before the camera reaches it to just after it leaves
    wm = 0; hm = 0;
    for (let f = Math.round((st.a - .4) * FPS); f <= Math.round((st.d + .4) * FPS); f++){ const p = TRACK.c[k][f]; if (p){ wm = Math.max(wm, p[2]); hm = Math.max(hm, p[3]); } }
    if (!hm){ wm = w; hm = H0; }
  }
  const z = Math.max(ZMIN, Math.min(ZMAX, FILLW * W / wm, FILLH * H / hm));
  // its extent anywhere in its run (for the layout and for what each shot can see)
  let ew = w, eh = H0;
  if (TRACK) TRACK.c[k].forEach(p => { if (p){ ew = Math.max(ew, p[2] + 2 * Math.abs(p[0])); eh = Math.max(eh, p[3] + 2 * Math.abs(p[1])); } });
  return { id, k, B, w, wm, hm, z:+z.toFixed(4), ew, eh, look:LOOK_OF(k), name:id };
});

/* ---------- the layout: a ring of two rows ----------
   Neighbours sit so that the gap between their edges is GAPS screen px at their zooms (the geometric mean), so each travel is
   about as long on screen as the next; the shorter row's gaps are stretched so both rows end at the same x. */
const GAPS = 720, ROW = 1200, WMW = 620;
const pitch = (a, b) => (a.ew + b.ew) / 2 + GAPS / Math.sqrt(a.z * b.z);
const row = list => { const xs = [0]; for (let i = 1; i < list.length; i++) xs.push(xs[i - 1] + pitch(list[i - 1], list[i])); return xs; };
const top = C.slice(0, 15), bot = C.slice(15).reverse();     // bottom row, left to right: 30, 29, ..., 16
let xt = row(top), xb = row(bot);
const Lt = xt[14], Lb = xb[14];
if (Lt > Lb) xb = xb.map(x => x * Lt / Lb); else xt = xt.map(x => x * Lb / Lt);
// the wordmark: left of both rows' first components, between the rows
const WZ = +(.56 * W / WMW).toFixed(4);
const wmGap = Math.max(top[0].ew, bot[0].ew) / 2 + WMW / 2 + GAPS / Math.sqrt(WZ * Math.max(top[0].z, bot[0].z)) * .7;
const PAD = 1600, OX = PAD + WMW / 2 + wmGap, OY = PAD + ROW / 2;
top.forEach((c, i) => { c.cx = +(OX + xt[i]).toFixed(2); c.cy = OY - ROW / 2; });
bot.forEach((c, i) => { c.cx = +(OX + xb[i]).toFixed(2); c.cy = OY + ROW / 2; });
const WMX = OX - wmGap, WMY = OY;
const CW = Math.ceil(OX + Math.max(xt[14], xb[14]) + PAD), CH = Math.ceil(OY + ROW / 2 + PAD);
stops.forEach(s => { if (s.k < 0){ s.cx = WMX; s.cy = WMY; s.z = WZ; s.look = 'sl'; } else { const c = C[s.k]; s.cx = c.cx; s.cy = c.cy; s.z = c.z; s.look = c.look; } });

/* ---------- the wipes: on each travel between two looks, the next look sweeps in from the side the camera heads to ---------- */
const wipes = [];
for (let j = 0; j < K; j++){
  const a = stops[j], b = stops[j + 1]; if (a.look === b.look) continue;
  const dx = b.cx - a.cx, dy = b.cy - a.cy, n = Math.hypot(dx, dy), tilt = (wipes.length % 2 ? -1 : 1) * 14 * Math.PI / 180, ux = dx / n, uy = dy / n;
  wipes.push({ j, t0:a.d, t1:b.a, from:a.look, to:b.look, u0:.02, u1:.66, n:[ux * Math.cos(tilt) - uy * Math.sin(tilt), ux * Math.sin(tilt) + uy * Math.cos(tilt)] });
}

/* ---------- the camera, shared by this script (what each shot sees) and the page ---------- */
const CAMSRC = `function makeCam(S, TR){
  const { T, FPS, N, W, H, stops, wipes, RATE, DIP, CW, CH } = S;
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const TRAV = bez(.61, 0, .32, 1), WIPE = bez(.45, 0, .3, 1), cl = u => Math.max(0, Math.min(1, u));
  const FEATHER = 280, K = stops.length - 1;
  // each component's measured centre, smoothed over 1/6 s either side
  const SM = TR ? TR.c.map(tr => { const sig = 10, R = 3 * sig, wk = []; for (let d = -R; d <= R; d++) wk.push(Math.exp(-d * d / (2 * sig * sig)));
    return tr.map((_, i) => { let sx = 0, sy = 0, sw = 0;
      for (let d = -R; d <= R; d++){ const p = tr[((i + d) % N + N) % N]; if (!p) continue; const w = wk[d + R]; sx += p[0] * w; sy += p[1] * w; sw += w; }
      return sw ? [sx / sw, sy / sw] : null; }); }) : null;
  function centre(o, t){
    if (o.k >= 0 && SM){ const i = ((Math.round(t * FPS) % N) + N) % N, p = SM[o.k][i]; if (p) return { x:o.cx + p[0], y:o.cy + p[1] }; }
    return { x:o.cx, y:o.cy };
  }
  // on a stop: its centre, and a steady push through its dwell (and on into the travels either side)
  function anchor(j, t){ const o = stops[j], m = centre(o, t); return { x:m.x, y:m.y, lz:Math.log(o.z) + RATE * (t - o.mid) }; }
  function camAt(t){
    t = ((t % T) + T) % T;
    for (let j = 0; j < K; j++){
      const o = stops[j], nx = stops[j + 1];
      if (t <= o.d) return anchor(j, t);
      if (t < nx.a){
        const u = (t - o.d) / (nx.a - o.d), e = TRAV(u), a = anchor(j, t), b = anchor(j + 1, t), s = 16 * u * u * (1 - u) * (1 - u);
        return { x:a.x + (b.x - a.x) * e, y:a.y + (b.y - a.y) * e, lz:a.lz + (b.lz - a.lz) * e - DIP * s };
      }
    }
    return anchor(K, t);
  }
  function boxAt(t){ const c = camAt(t), z = Math.exp(c.lz), w = W / z, h = H / z; return { x:c.x - w / 2, y:c.y - h / 2, w, h, z }; }
  function themeAt(t){
    t = ((t % T) + T) % T;
    for (const w of wipes){
      if (t < w.t0) return { th:w.from };
      if (t < w.t1){ const u = (t - w.t0) / (w.t1 - w.t0), p = WIPE(cl((u - w.u0) / (w.u1 - w.u0))); if (p <= 0) return { th:w.from }; if (p >= 1) return { th:w.to }; return { w, p }; }
    }
    return { th:stops[K].look };
  }
  // the new look's layer, shown past a feathered line across the frame (normal n) that sweeps from just past the frame's
  // leading side to just past its trailing side
  const smooth = x => x * x * (3 - 2 * x);
  function maskFor(b, w, p){
    const [nx, ny] = w.n, R = Math.abs(nx) * W / 2 + Math.abs(ny) * H / 2 + FEATHER / 2, e = R * (1 - 2 * p);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dc = e / b.z + cx * nx + cy * ny, f = FEATHER / b.z;
    const th = Math.atan2(nx, -ny), Lg = Math.abs(CW * Math.sin(th)) + Math.abs(CH * Math.cos(th));
    const sx = CW / 2 - nx * Lg / 2, sy = CH / 2 - ny * Lg / 2, pe = dc - (sx * nx + sy * ny);
    const st = []; for (let i = 0; i <= 8; i++){ const s = i / 8; st.push('rgba(0,0,0,' + smooth(s).toFixed(4) + ') ' + (pe - f / 2 + f * s).toFixed(3) + 'px'); }
    return 'linear-gradient(' + (th * 180 / Math.PI).toFixed(4) + 'deg,' + st.join(',') + ')';
  }
  return { camAt, boxAt, themeAt, maskFor };
}`;
const SCHED = { T, FPS, N, W, H, TRAVEL, DWELL, DW, RATE, DIP, stops, wipes, CW, CH };
const cam = new Function(CAMSRC + '\nreturn makeCam;')()(SCHED, TRACK);

/* ---------- what each shot sees: the runs (when each component is mounted) and the looks each needs ---------- */
const FW = c => Math.ceil(c.w + 240), FH = 1000;
const seen = C.map(() => []), looks = C.map(c => new Set([c.look]));
let wmClash = [];
for (let f = 0; f < N; f++){
  const b = cam.boxAt(f / FPS), th = cam.themeAt(f / FPS), shown = th.th ? [th.th] : [th.w.from, th.w.to];
  C.forEach((c, k) => {
    const hx = c.ew / 2 + 60, hy = c.eh / 2 + 80;
    if (c.cx + hx < b.x || c.cx - hx > b.x + b.w || c.cy + hy < b.y || c.cy - hy > b.y + b.h) return;
    seen[k].push(f); shown.forEach(l => looks[k].add(l));
    // nothing but the wordmark while the camera is on it (the loop's seam is there)
    if (Math.abs(f / FPS - (f < N / 2 ? 0 : T)) < DW / 2 + 1e-6 && !(c.cx + c.ew / 2 < b.x || c.cx - c.ew / 2 > b.x + b.w || c.cy + c.eh / 2 < b.y || c.cy - c.eh / 2 > b.y + b.h)) wmClash.push([c.id, f]);
  });
}
if (wmClash.length) console.warn('seen while the camera is on the wordmark:', wmClash.length, JSON.stringify(wmClash.slice(0, 3)), JSON.stringify(wmClash.slice(-3)));
const runs = [];
C.forEach((c, k) => {
  const iv = []; seen[k].forEach(f => { const l = iv[iv.length - 1]; if (l && f - l[1] <= 30) l[1] = f; else iv.push([f, f]); });
  const mid = stops[k + 1].mid, im = iv.findIndex(([f0, f1]) => f0 <= mid * FPS && mid * FPS <= f1);
  if (im < 0) throw new Error(c.id + ' is not seen at its own dwell');
  // its main run: mounted so that its own story is at B in the middle of its dwell, up to when it has left the shot
  const main = { k, M:mid - c.B, U:iv[im][1] / FPS + .25, main:true };
  const extra = [];
  iv.forEach(([f0, f1], i) => {
    if (i === im) return;
    const a = f0 / FPS - .25, b = f1 / FPS + .25;
    if (i < im){
      if (a >= main.M) return;                                   // already mounted then
      if (b < main.M - .1){ extra.push({ k, M:(f0 + f1) / 2 / FPS - c.B, U:b, main:false }); return; }
      console.warn(`${c.id}: seen from ${a.toFixed(2)} s, before its run mounts (${main.M.toFixed(2)} s); mounted then`); main.M = a; return;
    }
    if (a < main.U + 3){ main.U = b; return; }
    extra.push({ k, M:Math.max(main.U + .1, (f0 + f1) / 2 / FPS - c.B), U:b, main:false });
  });
  [...extra.filter(r => r.U < main.M), main, ...extra.filter(r => r.M > main.U)].forEach(r => runs.push({ k, M:+r.M.toFixed(4), U:+r.U.toFixed(4), main:r.main }));
});
const PREROLL = +Math.max(0, -Math.min(...runs.map(r => r.M))).toFixed(4);

const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';

/* ---------- the wordmark: the header logo's own paths, from the built homepage ---------- */
const LOGO = fs.readFileSync(REPO + '/index.html', 'utf8').match(/<svg class="L"[^>]*>[\s\S]*?<\/svg>/)[0];
const WM = (LOGO.match(/<g class="wm">([\s\S]*?)<\/g>/) || [])[1], DEV = (LOGO.match(/<g class="dev">([\s\S]*?)<\/g>/) || [])[1];
if (!WM || (WM.match(/<path /g) || []).length !== 9 || !DEV) throw new Error('the header wordmark was not found as 9 paths and .dev');
const WMH = WMW * 21.4 / 194;
const MARK = `<div class="sc-wm" style="left:${(WMX - WMW / 2).toFixed(2)}px;top:${(WMY - WMH / 2 - 24).toFixed(2)}px"><svg viewBox="-0.5 18.9 194 21.4" width="${WMW}" height="${WMH.toFixed(3)}" role="img" aria-label="Designme.dev"><g class="wm">${WM}</g><g class="dev">${DEV}</g></svg><p>${LIVE.length} components · designme.dev</p></div>`;

// in each frame: the page's clock (one clock drives every frame), and an IntersectionObserver that always reports the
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

// the component's layer in its frame: mount (as a card mounts on the site, without the entrance, so its first frame is its
// story's start), unmount, and what it measures (its box, with any open popover, and a signature of what it shows)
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
      return { x:(x0 + x1) / 2 - innerWidth / 2, y:(y0 + y1) / 2 - innerHeight / 2, w:x1 - x0, h:y1 - y0, sig:hash(card.textContent + '|' + card.querySelectorAll('*').length) }; },
    ready:() => Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready)
  };
})();`;

const FRAME_CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
/* the component in the middle of its frame, at its natural size (the camera follows its centre as it grows) */
.stage-inner{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.sc-c{flex:none;width:var(--w)}
.sc-c>[data-c]{width:100%}
.sc-c>[data-c]>.stage-in{max-width:none}
/* the reel has no pointer: the preview's own hand stays unseen (the story still moves and presses it) */
.hand{visibility:hidden!important}
body>.tip{visibility:hidden!important}`;

const comps = C.map(c => ({ id:c.id, k:c.k, w:c.w, cx:c.cx, cy:c.cy, look:c.look, looks:[...looks[c.k]], FW:FW(c), html:part(c.id, '.html').trim(), css:part(c.id, '.css'), js:part(c.id, '.js') }));
const LOOKSET = Object.keys(LOOKS).filter(l => comps.some(c => c.looks.includes(l)) || l === 'sl');
const SC_SCHED = Object.assign({}, SCHED, { PREROLL, runs, FH });

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Launch reel v2 · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the launch reel made the way of the six reel, 1920x1200, ${T.toFixed(2)} s loop: the wordmark, then the 30 live
     components one at a time along a ring of two rows, the camera always moving, the look turned over every five components
     with a soft wipe, and back to the wordmark. Lab only; nothing ships from here. Written by make.js beside this page: edit
     that, not this -->
<style>
${FONTS}
html,body{margin:0;height:100%;overflow:hidden;background:#0b0b0b}
/* the frame: 1920x1200, scaled to fit the window when it is not being filmed */
.sc-fit{position:absolute;left:0;top:0;width:1920px;height:1200px;transform-origin:0 0;overflow:hidden;background:#f7f7f7}
.sc-cam{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;transform-origin:0 0}
/* a layer of the canvas per look, the next one shown through the wipe's mask */
.sc-ly{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;visibility:hidden}
.sc-run{position:absolute;height:${FH}px;border:0;display:block;pointer-events:none;background:transparent}
.sc-wm{position:absolute;width:${WMW}px;display:flex;flex-direction:column;align-items:center;gap:16px}
.sc-wm svg{display:block;overflow:visible}
.sc-wm .wm{fill:var(--wm-fg)}
.sc-wm .dev{fill:var(--wm-dev)}
.sc-wm p{margin:0;font:400 20px/1.3 Inter,system-ui,sans-serif;color:var(--wm-muted);letter-spacing:0;white-space:nowrap}
/* filmed: nothing is scaled; the capture moves the canvas so the camera's box is in view and cuts it out itself */
.sc-film .sc-fit{width:100%;height:100%;transform:none!important}
</style>
</head>
<body>
<div class="sc-fit" id="fit"><div class="sc-cam" id="cam">
${LOOKSET.map(l => `  <div class="sc-ly" id="ly-${l}" data-look="${l}">${MARK}</div>`).join('\n')}
</div></div>
<script>
(() => {
  const SCHED = ${J(SC_SCHED)}, COMPS = ${J(comps)}, TRACK = ${J(TRACK)}, LOOKS = ${J(LOOKS)};
  const CORE_CSS = ${J(part('core', 'core.css'))}, CORE_JS = ${J(part('core', 'core.js'))};
  const FONTS = ${J(FONTS)}, FRAME_CSS = ${J(FRAME_CSS)}, ADOPT = ${J(ADOPT)}, LAYER = ${J(LAYER)}, SEED = ${J(SEED)};
  ${CAMSRC}
  const { T, FPS, N, PREROLL, runs, W, H, FH } = SCHED;
  const CAM = makeCam(SCHED, TRACK);
  const MANUAL = /[?&]manual/.test(location.search);
  const fit = document.getElementById('fit'), cam = document.getElementById('cam');
  const LY = {}; document.querySelectorAll('.sc-ly').forEach(el => { LY[el.dataset.look] = el; });

  /* ---------- the frames: one per component per look it is seen in ---------- */
  const doc = (c, l) => { const L = LOOKS[l];
    return '<!doctype html><html lang="en"' + (L.style === 'bp' ? '' : ' data-style="' + L.style + '"') + ' data-theme="' + L.theme + '"><head><meta charset="utf-8"><style>' + FONTS + '\\n' + CORE_CSS + '\\n' + c.css + '\\n' + FRAME_CSS +
    '\\n:root{--w:' + c.w + 'px}</style></head><body><div class="stage-inner"><div class="sc-c"></div></div>' +
    '<script>' + ADOPT + '\\n' + SEED + '<\\/script><script>window.CF = ' + JSON.stringify({ html:c.html }).replace(/<\\//g, '<\\\\/') + ';<\\/script><script>' + CORE_JS + '\\n' + c.js + '<\\/script><script>' + LAYER + '<\\/script></body></html>'; };
  const F = COMPS.map(() => ({}));
  COMPS.forEach((c, k) => c.looks.forEach(l => {
    const f = document.createElement('iframe'); f.className = 'sc-run'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = c.id + ', ' + LOOKS[l].name;
    f.style.width = c.FW + 'px'; f.style.left = (c.cx - c.FW / 2) + 'px'; f.style.top = (c.cy - FH / 2) + 'px'; f.style.colorScheme = LOOKS[l].theme;
    LY[l].appendChild(f); F[k][l] = f;
  }));
  const each = (k, fn) => Object.values(F[k]).forEach(f => fn(f.contentWindow.RUN));

  /* ---------- the look: which layer shows, and the wipe ---------- */
  let shownNow = '';
  function theme(t){
    const s = CAM.themeAt(t), key = s.th || (s.w.from + '>' + s.w.to);
    if (key !== shownNow){
      shownNow = key;
      for (const l in LY){ const on = s.th ? l === s.th : (l === s.w.from || l === s.w.to); LY[l].style.visibility = on ? 'visible' : 'hidden'; LY[l].style.zIndex = !s.th && l === s.w.to ? 2 : 1; LY[l].style.maskImage = LY[l].style.webkitMaskImage = ''; }
      fit.style.background = LY[s.th || s.w.from].style.background;
    }
    if (s.th) return s.th;
    const m = CAM.maskFor(CAM.boxAt(t), s.w, s.p), D = LY[s.w.to].style; D.maskImage = D.webkitMaskImage = m;
    return 'wipe ' + s.w.from + '>' + s.w.to + ' ' + s.p.toFixed(3);
  }

  /* ---------- the clock ---------- */
  // each run mounts its component (in every look it has) at M and takes it down at U; previewed, each turn comes round again
  let t0 = 0, done = new Set();
  function runsAt(ta){
    const L = Math.floor(ta / T);
    for (let l = L - 1; l <= L + 1; l++) runs.forEach((r, i) => {
      if (!SC.film || l === 0) {
        const m = l * T + r.M, u = l * T + r.U, km = l + ':' + i + ':m', ku = l + ':' + i + ':u';
        if (ta >= m - 1e-6 && ta < u && !done.has(km)){ done.add(km); each(r.k, R => R.mount()); }
        if (ta >= u - 1e-6 && done.has(km) && !done.has(ku)){ done.add(ku); each(r.k, R => R.unmount()); }
      }
    });
  }
  function camera(t){
    if (SC.film) return;
    const b = CAM.boxAt(t);
    cam.style.transform = 'translate(' + (-b.x * b.z) + 'px,' + (-b.y * b.z) + 'px) scale(' + b.z + ')';
  }
  function post(){ const t = SC.t; SC.th = theme(t < 0 ? 0 : t); camera(t < 0 ? 0 : t); if (window.__vt) __vt.sync(); }
  function tick(now){
    const ta = (now - t0) / 1000;
    runsAt(ta);
    SC.t = SC.film ? ta : ((ta % T) + T) % T;
    if (!SC.film) post();
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth / W, innerHeight / H); fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - H * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, T, N, PREROLL, t:0, th:'sl', COMPS, SCHED,
    // ?manual (the capture): the clock starts when SC.go() is called, PREROLL s before frame 0; it returns frame 0's time
    go(){ document.documentElement.classList.toggle('sc-film', SC.film); size(); t0 = performance.now() + PREROLL * 1000; requestAnimationFrame(tick); return t0; },
    pre(){},
    post, boxAt:CAM.boxAt, camAt:CAM.camAt, themeAt:t => { const s = CAM.themeAt(t); return s.th || ('wipe ' + s.w.from + '>' + s.w.to + ' ' + s.p.toFixed(3)); },
    // filmed: the canvas moved so that canvas point (ox, oy) is the page's top left
    place(ox, oy){ cam.style.left = -ox + 'px'; cam.style.top = -oy + 'px'; },
    // each component's box (relative to its frame's centre) in each look it has, null when it is not mounted
    state(){ return { t:SC.t, th:SC.th, c:COMPS.map((c, k) => [c.look, ...c.looks.filter(l => l !== c.look)].map(l => { const s = F[k][l].contentWindow.RUN.state(); if (!s) return null;
      return [+s.x.toFixed(3), +s.y.toFixed(3), +s.w.toFixed(3), +s.h.toFixed(3), s.sig]; })) }; } };
  addEventListener('resize', size); size();
  const load = (f, html) => new Promise(res => { f.addEventListener('load', () => f.contentWindow.RUN.ready().then(res), { once:true }); f.srcdoc = html; });
  Promise.all([document.fonts.load('400 20px Inter'), ...COMPS.flatMap((c, k) => c.looks.map(l => load(F[k][l], doc(c, l))))]).then(() => {
    // each layer on its look's page colour, its wordmark in its look's ink
    for (const l in LY){ const k = COMPS.findIndex(c => F[c.k][l]), s = getComputedStyle(F[k][l].contentDocument.documentElement), v = n => s.getPropertyValue(n).trim();
      LY[l].style.background = v('--dm-page'); LY[l].style.setProperty('--wm-fg', v('--dm-fg')); LY[l].style.setProperty('--wm-muted', v('--dm-muted')); LY[l].style.setProperty('--wm-dev', v('--dm-accent-fg')); }
    theme(0);
    SC.ready = true;
    if (!MANUAL) SC.go();
  });
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), page);
console.log('wrote', path.join(__dirname, 'index.html'), (page.length / 1024).toFixed(0) + ' KB', 'T', T, 'frames', N, 'preroll', PREROLL, TRACK ? 'with track' : 'no track', 'canvas', CW, CH);
console.log('zooms', C.map(c => c.id + ' ' + c.z + ' (' + Math.round(c.wm) + 'x' + Math.round(c.hm) + ')').join(', '));
console.log('wordmark zoom', WZ, 'at', WMX.toFixed(0), WMY);
console.log('looks', C.filter(c => looks[c.k].size > 1).map(c => c.id + ':' + [...looks[c.k]].join('+')).join(' '));
console.log('runs', runs.map(r => C[r.k].id + (r.main ? '' : '*') + ' ' + r.M.toFixed(2) + '..' + r.U.toFixed(2)).join(', '));
console.log('wipes', wipes.map(w => w.from + '>' + w.to + ' ' + w.t0.toFixed(2) + '-' + w.t1.toFixed(2)).join(', '));
