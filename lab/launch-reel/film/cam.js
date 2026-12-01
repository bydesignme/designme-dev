// The reel's camera, frame by frame (60 fps, 33 s), on the wall of lab/launch-reel/make.js: 6 x 5 tiles of 1024 x 640, a 32 gap,
// a 128 margin and the 900 px head with the wordmark. A framing is { x, y, s }: the wall point at the frame's centre and the
// scale (video px per wall px). Moves: the camera curve (zooms, in log scale on one straight screen path), the snap (a damped
// spring, zeta .7, about 5% overshoot, faded onto its target so it is dead still from 0.45 s) and the zoom-throughs.
const { WALL } = require('./pages.js');
const COLS = 6, TW = 1024, TH = 640, GAP = 32, MARGIN = 128, HEAD = 900;
const GW = COLS * TW + (COLS - 1) * GAP, GH = 5 * TH + 4 * GAP, CW = GW + 2 * MARGIN, CH = GH + HEAD + 2 * MARGIN;
const tileAt = (r, c) => ({ x:MARGIN + c * (TW + GAP), y:MARGIN + HEAD + r * (TH + GAP) });
const pos = id => { const i = WALL.findIndex(w => w[0] === id); return { r:Math.floor(i / COLS), c:i % COLS }; };
const FILL = 1920 / TW, FULL = Math.min(1920 / CW, 1200 / CH);
const OPEN = { x:CW / 2, y:tileAt(1, 0).y - 12 - 600 / .5, s:.5 }, WHOLE = { x:CW / 2, y:CH / 2, s:FULL };
const patch = (r, c) => { const t0 = tileAt(r, c), w = 3 * TW + 2 * GAP, h = 3 * TH + 2 * GAP; return { x:t0.x + w / 2, y:t0.y + h / 2, s:Math.min(1920 / (w + 96), 1200 / (h + 96)) }; };
const on = id => { const p = pos(id), t = tileAt(p.r, p.c); return { x:t.x + TW / 2, y:t.y + TH / 2, s:FILL }; };
const bez = (x1, y1, x2, y2) => t => {
  if (t <= 0) return 0; if (t >= 1) return 1;
  let lo = 0, hi = 1, m = t;
  for (let i = 0; i < 60; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
  return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
};
const CAMERA = bez(.61, .10, .32, .94);
// the snap: a damped spring (zeta .7, omega 18 rad/s: +4.6% at 0.24 s) whose remainder is faded out between 0.24 and 0.45 s
const ZETA = .7, OMEGA = 18, SNAP = .45;
const smooth = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * u * (u * (u * 6 - 15) + 10); };
function spring(t){
  if (t <= 0) return 0; if (t >= SNAP) return 1;
  const wd = OMEGA * Math.sqrt(1 - ZETA * ZETA);
  const r = Math.exp(-ZETA * OMEGA * t) * (Math.cos(wd * t) + ZETA / Math.sqrt(1 - ZETA * ZETA) * Math.sin(wd * t));
  return 1 - r * (1 - smooth(.24, SNAP, t));
}
// a zoom from framing A to B at progress u: scale in log space, the screen path of every point straight
function between(A, B, u){
  if (u <= 0) return { ...A }; if (u >= 1) return { ...B };
  const s = Math.exp(Math.log(A.s) + (Math.log(B.s) - Math.log(A.s)) * u);
  if (Math.abs(A.s - B.s) < 1e-9) return { x:A.x + (B.x - A.x) * u, y:A.y + (B.y - A.y) * u, s };
  const w = (1 / A.s - 1 / s) / (1 / A.s - 1 / B.s);
  return { x:A.x + (B.x - A.x) * w, y:A.y + (B.y - A.y) * w, s };
}
module.exports = { COLS, TW, TH, GAP, MARGIN, HEAD, GW, GH, CW, CH, tileAt, pos, FILL, FULL, OPEN, WHOLE, patch, on, CAMERA, spring, between, bez, SNAP };
