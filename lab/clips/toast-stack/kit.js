/* The short-clip kit (1 Dec): one square 1080x1080 page per component, played on the capture's virtual clock.
   The real install (r/core.json and r/<id>.json, inlined) plays live in an iframe on its own root, in Soft light or Soft
   dark (?theme=dark), centred on a plain background: the light grey, or the dark theme's own page colour. The clip is a
   window of the component's own demo story, from story time S0 for L seconds (the story may be trimmed or re-timed by the
   make.js beside this file, never the component). The loop: a second copy of the same run (frame B) mounts L seconds after
   the first, so at the clip's end it stands exactly where frame 0 stood; the first blurs out as it sharpens in (BLUR s).
   An optional camera push (PUSH) is drawn here only as a preview: the capture films the stage unmoved at 2x (SC.film) and
   cuts each frame's camera box (SC.boxAt) itself, as the launch video does.
   The same file sits in each lab/clips/<id>/ folder. */
const fs = require('fs'), path = require('path');
module.exports = function build(dir, C){
  const REPO = path.resolve(dir, '../../..');
  const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
  const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
  const J = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
  const js = C.js(part(C.id, '.js')), HTML = (C.html || (s => s))(part(C.id, '.html').trim());
  const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
  const FRAME_CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
/* the component sits centred in the 1080 stage at the clip's base scale, and stays centred as it grows */
.sc-c{position:absolute;left:540px;top:540px;width:${C.w}px;transform:translate(-50%,-50%) scale(${C.B})}
.sc-c>[data-c]>.stage-in{max-width:none}
${C.css || ''}`;
  // the frame's clock is the page's: its timers, frames and time are the page's own (so one clock drives both copies)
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
  const LAYER = `(() => {
  const host = document.querySelector('.sc-c'), CARD = ${J(HTML)}, MAIN = ${J(C.main)}, FOCUS = ${J(C.focus || [])};
  let card = null;
  const rect = el => { const b = el.getBoundingClientRect(); return { x:b.left, y:b.top, w:b.width, h:b.height }; };
  const box = els => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; els.forEach(e => { if (!e || !e.getClientRects().length) return; const r = rect(e); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }); return x0 > x1 ? null : { x:x0, y:y0, w:x1 - x0, h:y1 - y0 }; };
  window.RUN = {
    // mounted as a card mounts on the site but without the entrance, so its first frame is the story's start
    mount(){ if (card && card._c) card._c.stop(); host.innerHTML = CARD; card = host.firstElementChild; DM.mount(card, true); },
    // the component's extent (its main block and anything of it drawn outside, such as the demo's pointer)
    state(){ if (!card) return null; const m = card.querySelector(MAIN);
      return { panel:box([m, ...card.querySelectorAll('.hand.on')]), main:rect(m), focus:box(FOCUS.flatMap(s => [...card.querySelectorAll(s)])) }; },
    ready:() => Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready)
  };
})();`;
  const frameDoc = `<!doctype html><html lang="en" data-style="soft" data-theme="@THEME@"><head><meta charset="utf-8"><style>${FONTS}
${part('core', 'core.css')}
${part(C.id, '.css')}
${FRAME_CSS}</style></head><body><div class="sc-c"></div>
<script>${ADOPT}</script>
<script>${(C.core || (s => s))(part('core', 'core.js'))}
${js}</script>
<script>${LAYER}</script></body></html>`;

  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${C.title} clip · Designme.dev lab</title>
<link rel="icon" href="../../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: the ${C.title} short clip, square, ${C.L} s, Soft light (or Soft dark with ?theme=dark). ${C.note}
     Lab only; nothing ships from here. Written by make.js beside this page: edit that, not this -->
<style>
/* the clip's page: a 1080x1080 stage, scaled to fit the window when it is not being filmed */
html,body{margin:0;height:100%;overflow:hidden;background:#ebebeb}
.sc-fit{position:absolute;left:0;top:0;width:1080px;height:1080px;transform-origin:0 0;overflow:hidden;background:#ebebeb}
.sc-cam{position:absolute;inset:0;transform-origin:0 0}
.sc-run{position:absolute;left:0;top:0;width:1080px;height:1080px;border:0;display:block;pointer-events:none;background:transparent}
#fb{opacity:0;visibility:hidden}
</style>
</head>
<body>
<div class="sc-fit" id="fit"><div class="sc-cam" id="cam">
  <iframe class="sc-run" id="fa" title="${C.title}" tabindex="-1" aria-hidden="true"></iframe>
  <iframe class="sc-run" id="fb" title="${C.title}, the loop's way back" tabindex="-1" aria-hidden="true"></iframe>
</div></div>
<script>
(() => {
  const DOC = ${J(frameDoc)}, DARK = /[?&]theme=dark/.test(location.search), TH = DARK ? 'dark' : 'light';
  /* the clip, in seconds of the video: frame 0 is story time S0 of copy A; copy B mounts L s after A, so at L it is where
     A was at frame 0; the blur hands over from A to B over the last BLUR s */
  const L = ${C.L}, S0 = ${C.S0}, BLUR = ${C.BLUR}, W = 1080, BA = 14, BB = 10;
  const PUSH = ${J(C.PUSH || null)}, PAGE_BG = ${!!C.pageBg};
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const CAM_EASE = bez(.45, 0, .25, 1), FADE = bez(.4, 0, .2, 1), cl = u => Math.max(0, Math.min(1, u));
  const MANUAL = /[?&]manual/.test(location.search);
  const fit = document.getElementById('fit'), cam = document.getElementById('cam'), fa = document.getElementById('fa'), fb = document.getElementById('fb');
  let FA = fa, FB = fb;
  const A = () => FA.contentWindow.RUN, Bw = () => FB.contentWindow.RUN;
  let t0 = 0, mA = false, mB = false;

  /* ---------- the camera: one flat transform; the zoom eases in log space about the fixed point of the two boxes ---------- */
  const FULL = { x:0, y:0, w:W };
  function boxAt(t){
    const p = PUSH; if (!p || t < p.in || t >= p.end) return FULL;
    const T = p.box;
    if (t >= p.hold && t < p.out) return { x:T.x, y:T.y, w:T.w };
    const inn = t < p.hold, u = inn ? (t - p.in) / (p.hold - p.in) : (t - p.out) / (p.end - p.out), e = CAM_EASE(cl(u));
    const a = inn ? FULL : T, b = inn ? T : FULL, w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * e), q = (w - a.w) / (b.w - a.w);
    return { x:a.x + (b.x - a.x) * q, y:a.y + (b.y - a.y) * q, w };
  }
  function camera(t){
    const b = SC.film ? FULL : boxAt(t), z = W / b.w;
    cam.style.transform = SC.film || z === 1 ? '' : 'translate(' + (-b.x * z) + 'px,' + (-b.y * z) + 'px) scale(' + z + ')';
  }
  /* ---------- the way back: A blurs out as B sharpens in, in the same place ---------- */
  function seam(t){
    let a = 1, ab = 0, b = 0, bb = 0;
    if (t >= L - BLUR){ const u = cl((t - (L - BLUR)) / BLUR), o = FADE(cl(u / .7)), i = FADE(cl((u - .3) / .7)); a = 1 - o; ab = BA * o; b = i; bb = BB * (1 - i); }
    FA.style.opacity = a >= 1 ? '1' : a.toFixed(4); FA.style.filter = ab > .001 ? 'blur(' + ab.toFixed(3) + 'px)' : '';
    FA.style.visibility = a <= 0 ? 'hidden' : 'visible'; FA.style.zIndex = 1;
    FB.style.opacity = b.toFixed(4); FB.style.filter = bb > .001 ? 'blur(' + bb.toFixed(3) + 'px)' : ''; FB.style.visibility = b > 0 ? 'visible' : 'hidden'; FB.style.zIndex = 2;
  }

  function post(){ camera(SC.t); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    // (previewing, the loop goes round: B, now at frame 0's place, becomes A, and a new B starts)
    if (t >= L && !SC.film){ t0 += L * 1000; t -= L; mB = false; const x = FA; FA = FB; FB = x; }
    if (!mA){ A().mount(); mA = true; }
    if (!mB && t >= L - S0 - 1e-6){ Bw().mount(); mB = true; }
    SC.t = t;
    seam(t); camera(t);
    if (!SC.film) post();
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth, innerHeight) / W; fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - W * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, L, S0, BLUR, PUSH, t:0, theme:TH,
    // ?manual (the capture script): the clip starts when SC.go() is called, S0 s before frame 0 (A mounts then), on an
    // exact frame of the virtual clock; it returns frame 0's time
    go(){ size(); t0 = performance.now() + S0 * 1000; requestAnimationFrame(tick); return t0; },
    post, boxAt:t => boxAt(t),
    state(){ return { t:SC.t, a:mA ? A().state() : null, b:mB ? Bw().state() : null }; } };
  addEventListener('resize', size); size();
  const load = (f, html) => new Promise(res => { f.addEventListener('load', () => f.contentWindow.RUN.ready().then(res), { once:true }); f.srcdoc = html; });
  fa.style.colorScheme = fb.style.colorScheme = TH;
  const doc = DOC.replace('@THEME@', TH);
  Promise.all([load(fa, doc), load(fb, doc)]).then(() => {
    // the plain background: the light grey, or the dark theme's own page colour (and the light theme's, for a component whose
    // own fills are that grey, PAGE_BG)
    const bg = DARK || PAGE_BG ? (getComputedStyle(fa.contentDocument.documentElement).getPropertyValue('--dm-page').trim() || '#111') : '#ebebeb';
    document.body.style.background = fit.style.background = bg;
    SC.ready = true;
    if (!MANUAL) SC.go();
  });
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  console.log('wrote', path.join(dir, 'index.html'), (page.length / 1024).toFixed(0) + ' KB');
};
