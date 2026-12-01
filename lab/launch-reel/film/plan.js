// The reel's plan: the camera for every frame, which tile shows what (each tile a run of its install: mounted at video frame M,
// so its own time is (f - M) / 60), and the shots the capture takes (a clip of the tile at a tier). Writes plan.json (for
// comp.py), jobs.json (for cap.js) and headjobs.json. The beat table is lab/launch-reel/make.js's, approved on 1 Dec.
const fs = require('fs'), path = require('path');
const { WALL } = require('./pages.js');
const C = require('./cam.js');
const { TW, TH, tileAt, pos, on, OPEN, WHOLE, patch, CAMERA, spring, between, bez, SNAP } = C;
const FPS = 60, DUR = 33, N = DUR * FPS;
const SETTLE = bez(.2, 1, .4, 1);
const HERE = require('./work.js').WORK, SHOTS = path.join(HERE, 'shots');
const A = JSON.parse(fs.readFileSync(path.join(HERE, 'survey/analysis.json'), 'utf8'));

/* ---------- the camera ---------- */
// the details the zoom-throughs aim at (tile px, measured on the tiles at those moments: aims/*-tr.json)
// (the ink of each detail at the moment of the cut, found in a 10x shot of the tile there: aims/z-*.png; K: how tall it shows)
const MK = { thinking:{ x:326, y:240, h:11.1, K:400 }, 'live-answer':{ x:299, y:346.05, h:11.5, K:400 }, notifications:{ x:712.5, y:241.5, h:7, K:280 }, 'segmented-control':{ x:387, y:429, h:6, K:280 } };
const deep = id => { const p = pos(id), t = tileAt(p.r, p.c), m = MK[id]; return { x:t.x + m.x, y:t.y + m.y, s:m.K / m.h }; };
const P1 = patch(0, 3), P2 = patch(2, 0);
// moves: zoom (camera curve, log scale), snap (the spring), thru (zoom-through: into a detail, a crossfade cut onto the
// matching detail of the next tile at the deepest point, and out of it)
const MOVES = [
  { t:1.0, d:.8, k:'zoom', to:WHOLE },
  { t:3.0, d:.8, k:'zoom', to:on('agent-tree') },
  { t:6.0, k:'snap', to:on('trace-view') },
  { t:7.0, k:'snap', to:on('agent-lanes') },
  { t:9.0, k:'snap', to:on('thinking') },
  { t:9.8, d:.6, k:'thru', a:'thinking', b:'live-answer' },
  { t:11.6, d:.45, k:'zoom', to:P1 },
  { t:12.2, d:.4, k:'zoom', to:on('knowledge-sources') },
  { t:13.4, k:'snap', to:on('run-drawer') },
  { t:14.2, k:'snap', to:on('terminal-stream') },
  { t:15.0, k:'snap', to:on('toast-stack') },
  { t:17.0, d:.45, k:'zoom', to:P2 },
  { t:17.6, d:.4, k:'zoom', to:on('event-calendar') },
  { t:19.2, k:'snap', to:on('command-palette') },
  { t:20.0, k:'snap', to:on('date-picker') },
  { t:20.8, k:'snap', to:on('line-chart') },
  { t:22.0, k:'snap', to:on('notifications') },
  { t:22.8, d:.6, k:'thru', a:'notifications', b:'segmented-control' },
  { t:25.0, k:'snap', to:on('set-limit') },
  { t:25.8, k:'snap', to:on('action-cards') },
  { t:26.6, k:'snap', to:on('search-input') },
  { t:27.4, k:'snap', to:on('context-menu') },
  { t:28.2, d:.8, k:'zoom', to:WHOLE }
];
function camAt(t){
  let cur = OPEN;
  for (const m of MOVES){
    if (m.k === 'thru'){
      const A0 = on(m.a), Ad = deep(m.a), Bd = deep(m.b), B0 = on(m.b), mid = m.t + m.d / 2;
      const inA = tt => between(A0, Ad, CAMERA(Math.max(0, Math.min(1, (tt - m.t) / (m.d / 2))))), outB = tt => between(Bd, B0, CAMERA(Math.max(0, Math.min(1, (tt - mid) / (m.d / 2)))));
      // a straight cut at the deepest point, where the two details sit on the same spot at the same size
      if (t < m.t) return [{ cam:cur, w:1 }];
      if (t <= m.t + m.d) return [{ cam:t < mid - 1e-9 ? inA(t) : outB(t), w:1 }];
      cur = B0; continue;
    }
    if (t < m.t) return [{ cam:cur, w:1 }];
    const d = m.k === 'snap' ? SNAP : m.d;
    if (t < m.t + d){
      if (m.k === 'snap'){ const u = spring(t - m.t); return [{ cam:{ x:cur.x + (m.to.x - cur.x) * u, y:cur.y + (m.to.y - cur.y) * u, s:cur.s }, w:1 }]; }
      return [{ cam:between(cur, m.to, CAMERA((t - m.t) / d)), w:1 }];
    }
    cur = m.to;
  }
  return [{ cam:cur, w:1 }];
}

/* ---------- the tiles' looks and runs ---------- */
const ROWLAND = [30.6, 30.25, 29.9, 29.55, 29.2];          // the finishing wave: row 4 lands first, each row 0.35 s later
// the close shots: [video s, the tile's own time then] (the mock's busiest moments, see the notes in make.js)
const CLOSE = {
  'agent-tree':[5.0, 5], 'trace-view':[6.5, 7.5], 'agent-lanes':[8.0, 4], 'thinking':[9.55, 5], 'live-answer':[10.1, 1.0],
  'knowledge-sources':[13.0, 8], 'run-drawer':[13.8, 8], 'terminal-stream':[14.6, 5], 'toast-stack':[16.0, 11],
  'event-calendar':[18.6, 2.4], 'command-palette':[19.6, 1.6], 'date-picker':[20.4, 1.5], 'line-chart':[21.4, 5],
  'notifications':[22.4, 5], 'segmented-control':[23.1, 4.6], 'set-limit':[25.4, 3], 'action-cards':[26.2, 5],
  'search-input':[27.0, 3], 'context-menu':[27.8, 5]
};
const OVER = JSON.parse(process.env.OVER || '{}');   // { id: { land:false | F } }
const finish = key => {
  // the story's last change: from the survey's activity (20 fps diffs), before its replay if it has one
  const a = A[key]; if (!a) return null;
  const end = a.again.length ? a.again[0] - .6 : 26;
  let F = 0; a.act.forEach((v, i) => { const t = (i + 1) / 20; if (t <= end && v > .05) F = t; });
  return F;
};
const BUILD = { at:1.0, gap:.025, d:.13 };
const order = WALL.map((w, i) => ({ i, r:Math.floor(i / 6), c:i % 6 })).sort((a, b) => (a.r + a.c) - (b.r + b.c) || a.r - b.r).map(x => x.i);
const buildAt = i => BUILD.at + order.indexOf(i) * BUILD.gap;
// agent tree's look: Soft light, wiped to Clean dark (4.5-4.9), then to Blueprint dark (5.3-5.7)
const WIPES = [{ t:4.5, d:.4, from:'s', to:'c' }, { t:5.3, d:.4, from:'c', to:'b' }];
const lookOf = (i, t) => { const [id, l] = WALL[i]; if (id !== 'agent-tree') return l; return t < WIPES[0].t + WIPES[0].d ? 's' : t < WIPES[1].t + WIPES[1].d ? 'c' : 'b'; };
const roundOf = l => l !== 'b';

/* ---------- visibility, per frame ---------- */
const TIERS = [.75, 1.5, 3.75, 7.5, 15, 30, 60, 120];
const tierFor = s => TIERS.find(T => T >= 2 * s - 1e-9) || 120;
function view(cam, i){
  // the part of tile i the frame shows (tile px, with a margin for the filter), or null
  const p = tileAt(Math.floor(i / 6), i % 6), m = 8 / cam.s;
  const x0 = cam.x - 960 / cam.s - m - p.x, x1 = cam.x + 960 / cam.s + m - p.x, y0 = cam.y - 600 / cam.s - m - p.y, y1 = cam.y + 600 / cam.s + m - p.y;
  const a = Math.max(0, x0), b = Math.max(0, y0), c = Math.min(TW, x1), d = Math.min(TH, y1);
  if (c - a < .5 || d - b < .5) return null;
  // snapped out to 4 px (so every tier's shot is a whole number of px)
  const q = v => Math.floor(v / 4) * 4, Q = v => Math.ceil(v / 4) * 4;
  return [q(a), q(b), Math.min(TW, Q(c)) - q(a), Math.min(TH, Q(d)) - q(b)];
}
const union = (A, B) => { if (!A) return B; const x = Math.min(A[0], B[0]), y = Math.min(A[1], B[1]); return [x, y, Math.max(A[0] + A[2], B[0] + B[2]) - x, Math.max(A[1] + A[3], B[1] + B[3]) - y]; };
const frames = [];
for (let f = 0; f < N; f++){ const t = f / FPS; frames.push({ t, layers:camAt(t) }); }
// per tile, per frame: what it needs (the union over the layers), and its visible spans
const need = WALL.map(() => new Array(N).fill(null));
frames.forEach((F, f) => F.layers.forEach(L => WALL.forEach((w, i) => {
  if (F.t < buildAt(i)) return;     // a blank shell until it builds in
  const v = view(L.cam, i); if (!v) return;
  const T = tierFor(L.cam.s), n = need[i][f];
  need[i][f] = n ? { clip:union(n.clip, v), T:Math.max(n.T, T) } : { clip:v, T };
})));
const spans = need.map(arr => { const S = []; arr.forEach((n, f) => { if (!n) return; const last = S[S.length - 1]; if (last && last[1] === f - 1) last[1] = f; else S.push([f, f]); }); return S; });

/* ---------- runs: one per visible span (spans of the same run merged), each with its mount ---------- */
const runs = [];      // { i, M, f0, f1, land? }
const notes = [];
WALL.forEach(([id, l0, live, endT], i) => {
  const r = Math.floor(i / 6), tl = ROWLAND[r], fl = Math.round(tl * FPS);
  const key = `${id}~${id === 'agent-tree' ? 'b' : l0}`;
  const a = A[key], cycling = a && !a.again.length && a.act.slice(400).some(v => v > .05);
  // where it lands: its story's last change, or (a demo that keeps going) the mock's finished moment
  const F = OVER[id] && OVER[id].F != null ? OVER[id].F : cycling ? endT : finish(key);
  const S = spans[i].map(([a0, b0], k) => {
    const last = k === spans[i].length - 1, ta = a0 / FPS, tb = b0 / FPS;
    const close = CLOSE[id] && CLOSE[id][0] >= ta - .5 && CLOSE[id][0] <= tb + .5 ? CLOSE[id] : null;
    let M, why;
    if (close){ M = close[0] - close[1]; why = 'close'; }
    else if (last){ M = tl - F; why = 'land'; }
    else if (ta < 3.9){ M = 2.4 - live; why = 'open'; }
    else { M = (ta + tb) / 2 - live; why = 'patch'; }
    return { a:a0, b:b0, last, M:Math.round(M * FPS), why, short:(b0 - a0) < 24 && !close && !last };
  });
  // a glimpse (under 0.4 s: a neighbour's edge in a snap's overshoot) joins the run of the span after it, or before it
  S.forEach((s, k) => { if (!s.short) return; const nx = S.slice(k + 1).find(x => !x.short), pv = S.slice(0, k).reverse().find(x => !x.short);
    if (nx && nx.M <= s.a) { s.M = nx.M; s.why = 'glimpse+'; } else if (pv) { s.M = pv.M; s.why = '+glimpse'; } });
  S.forEach(s => {
    if (s.M > s.a){ notes.push(`${id}: ${s.why} run would mount at ${(s.M / FPS).toFixed(2)} s, after it shows at ${(s.a / FPS).toFixed(2)} s; mounted then`); s.M = s.a - 30; }
    const run = { i, id, M:s.M, f0:s.a, f1:s.b, why:s.why };
    if (s.last){
      run.land = fl; const tau = (fl - s.M) / FPS;
      // seen from its close-up to the end (no off-camera moment to switch runs): it plays on to its own finish if that is later
      if (s.why === 'close'){ run.land = Math.min(N - 1, Math.max(fl, s.M + Math.round(F * FPS))); notes.push(`${id}: seen from its close-up to the end; it lands at ${(run.land / FPS).toFixed(2)} s, on its finish (${F.toFixed(2)} s in), not with its row (${tl})`); }
      else if (Math.abs(tau - F) > .02) notes.push(`${id}: lands ${tau.toFixed(2)} s in, finish at ${F.toFixed(2)}`);
    }
    runs.push(run);
  });
});

/* ---------- shots ---------- */
const jobs = [], plan = { geo:{ TW, TH, bg:[227, 227, 227], shell:[237, 237, 237], headX:C.MARGIN, headY:C.MARGIN }, frames:[] };
const shotOf = {};   // `${i}:${f}:${look}` -> { shot, clip, T }
for (const run of runs){
  const looks = run.id === 'agent-tree' ? ['s', 'c', 'b'] : [WALL[run.i][1]];
  for (const look of looks){
    const dir = path.join(SHOTS, `${run.id}~${look}~${run.M}`);
    const shots = [];
    for (let f = run.f0; f <= run.f1; f++){
      const n = need[run.i][f]; if (!n) continue;
      const t = f / FPS;
      // which looks agent tree needs at f: its look, and both sides of a wipe
      if (run.id === 'agent-tree'){
        const want = new Set([lookOf(run.i, t)]); WIPES.forEach(w => { if (t >= w.t && t < w.t + w.d){ want.add(w.from); want.add(w.to); } });
        if (!want.has(look)) continue;
      }
      if (run.land != null && f > run.land){ shotOf[`${run.i}:${f}:${look}`] = shotOf[`${run.i}:${run.land}:${look}`]; continue; }
      // the landing shot is the whole tile at the wall's tier (the camera is on the whole wall by then); it serves to the end
      const clip = run.land === f ? [0, 0, TW, TH] : n.clip, T = run.land === f ? Math.max(.75, n.T) : n.T;
      const out = path.join(dir, `f_${String(f).padStart(5, '0')}.png`);
      shots.push([f, clip[0], clip[1], clip[2], clip[3], T, out]);
      shotOf[`${run.i}:${f}:${look}`] = { shot:out, clip, T };
    }
    if (!shots.length) continue;
    const ex = jobs.find(j => j.id === run.id && j.look === look && j.M === run.M);
    if (ex) ex.shots.push(...shots); else jobs.push({ id:run.id, look, M:run.M, shots });
  }
}
// the head: shots at the times its wordmark changes, one still otherwise (head.html#t), whole head at tier 1.5
const headShot = t => { const k = t < .01 ? 0 : t < 1.1 ? Math.round(t * 60) : t < 29.85 ? 66 : t < 31.5 ? Math.round(t * 60) : 1890; return { key:k, shot:path.join(SHOTS, 'head', `h_${String(k).padStart(5, '0')}.png`), clip:[0, 0, C.GW, C.HEAD], T:1.5 }; };
const headNeed = new Map();
frames.forEach((F, f) => {
  const out = { layers:[] };
  for (const L of F.layers){
    const cam = L.cam;
    const lay = { cam:[cam.x, cam.y, cam.s], w:L.w, tiles:[] };
    // the head, when the frame shows it
    const hy1 = C.MARGIN + C.HEAD, hx0 = C.MARGIN;
    if (cam.y - 600 / cam.s < hy1){ const h = headShot(F.t); headNeed.set(h.key, h.shot); lay.head = h; }
    WALL.forEach(([id, l0], i) => {
      const p = tileAt(Math.floor(i / 6), i % 6);
      const v = view(cam, i);
      if (!v) return;
      const b0 = buildAt(i), u = Math.max(0, Math.min(1, (F.t - b0) / BUILD.d)), e = SETTLE(u);
      const look = lookOf(i, F.t);
      const tl = { x:p.x, y:p.y, round:roundOf(look) };
      if (F.t < b0 + BUILD.d) { tl.shell = 1; tl.shellRound = roundOf(l0); }
      if (F.t >= b0){
        const s = shotOf[`${i}:${f}:${look}`];
        if (!s) throw new Error(`no shot for ${id} at ${f} (${look})`);
        tl.src = { shot:s.shot, clip:s.clip, T:s.T, round:roundOf(look) };
        tl.alpha = e; tl.dy = 6 * (1 - e);
        if (id === 'agent-tree') WIPES.forEach(w => {
          if (F.t >= w.t && F.t < w.t + w.d){
            const a = shotOf[`${i}:${f}:${w.from}`], b = shotOf[`${i}:${f}:${w.to}`];
            const at = -20 + (TW + 40) * CAMERA((F.t - w.t) / w.d);
            tl.round = roundOf(w.from);
            tl.src = { shot:a.shot, clip:a.clip, T:a.T, round:roundOf(w.from), wipe:{ shot:b.shot, round:roundOf(w.to), at, feather:40 } };
            if (JSON.stringify(a.clip) !== JSON.stringify(b.clip) || a.T !== b.T) throw new Error('wipe shots differ');
          }
        });
      }
      lay.tiles.push(tl);
    });
    out.layers.push(lay);
  }
  plan.frames.push(out);
});
const headJobs = [...headNeed.entries()].map(([k, shot]) => [k / 60, shot]);
fs.writeFileSync(path.join(HERE, 'plan.json'), JSON.stringify(plan));
jobs.forEach(j => { j.shots.sort((a, b) => a[0] - b[0]); j.cost = j.shots[j.shots.length - 1][0] - j.M + j.shots.reduce((s, x) => s + x[3] * x[4] * x[5] * x[5] / 2e4, 0); });
jobs.sort((a, b) => b.cost - a.cost);
console.log('cost (steps + px/2e4)', Math.round(jobs.reduce((s, j) => s + j.cost, 0)), 'px total', (jobs.reduce((s, j) => s + j.shots.reduce((q, x) => q + x[3] * x[4] * x[5] * x[5], 0), 0) / 1e9).toFixed(2) + ' Gpx');
fs.writeFileSync(path.join(HERE, 'jobs.json'), JSON.stringify(jobs));
fs.writeFileSync(path.join(HERE, 'headjobs.json'), JSON.stringify(headJobs));
const nShots = jobs.reduce((s, j) => s + j.shots.length, 0);
console.log('runs', runs.length, 'jobs', jobs.length, 'shots', nShots, 'head', headJobs.length);
console.log(runs.map(r => `${r.id} ${r.why} M=${(r.M / 60).toFixed(2)} ${(r.f0 / 60).toFixed(2)}-${(r.f1 / 60).toFixed(2)}${r.land != null ? ' land ' + (r.land / 60).toFixed(2) : ''}`).join('\n'));
console.log(notes.join('\n'));
