// The wall's head: the DesignMe wordmark (the header logo's own nine paths and its ".dev", taken from the built homepage as
// lab/launch-reel/make.js takes them, never redrawn) and the line under it, on the wall's grey. head.html#t sets every part for
// video time t (no CSS animation: the capture sets each frame): the outline draws in, then each letter fills 45 ms apart in
// the logo's own order (--i), as the header logo does, then ".dev"; at the end the letters go back to their outline as the wave
// nears, and fill again, letter by letter, with "55 components · designme.dev" fading in under it.
const fs = require('fs'), path = require('path');
const { REPO } = require('./pages.js');
const { GW, HEAD } = require('./cam.js');
const LIVE = require(REPO + '/tools/site/live.js');
const LOGO = fs.readFileSync(REPO + '/index.html', 'utf8').match(/<svg class="L"[^>]*>[\s\S]*?<\/svg>/)[0];
const WM = (LOGO.match(/<g class="wm">([\s\S]*?)<\/g>/) || [])[1], DEV = (LOGO.match(/<g class="dev">([\s\S]*?)<\/g>/) || [])[1];
if (!WM || (WM.match(/<path /g) || []).length !== 9 || !DEV) throw new Error('the header wordmark was not found as 9 paths and .dev');
const paths = [...WM.matchAll(/<path class="(ch|r)"(?: style="--i:(\d)")? d="([^"]+)"\/>/g)].map(([, cl, i, d]) => ({ cl, n:i === undefined ? 8 : +i, d }));
if (paths.length !== 9) throw new Error('expected 9 letter paths');
const TOK = { fg:'#171717', muted:'#6a6a6a', accent:'#0f5fd5' };   // Soft light's --dm-fg, --dm-muted, --dm-accent-fg
const FONTS = [400, 500].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(${REPO}/fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
${FONTS}
html,body{margin:0;background:#e3e3e3;overflow:hidden}
.head{position:absolute;left:0;top:0;width:${GW}px;height:${HEAD}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:72px}
.wm{display:block;height:340px;width:auto;overflow:visible}
.wm-l path{fill:${TOK.fg};stroke:${TOK.fg};stroke-width:.1007;stroke-linejoin:round}
.wm-d{fill:${TOK.accent}}
.tag{margin:0;font:400 96px/1.2 Inter,system-ui,sans-serif;color:${TOK.muted};letter-spacing:0}
</style></head><body><div class="head"><svg class="wm" viewBox="-0.5 18.9 194 21.4" role="img" aria-label="Designme.dev"><g class="wm-l">${paths.map(p => `<path class="${p.cl}" data-n="${p.n}" pathLength="1" d="${p.d}"/>`).join('')}</g><g class="wm-d">${DEV}</g></svg><p class="tag">${LIVE.length} components · designme.dev</p></div>
<script>
const ease = (x1, y1, x2, y2) => t => { if (t <= 0) return 0; if (t >= 1) return 1; let lo = 0, hi = 1, m = t; for (let i = 0; i < 50; i++){ m = (lo + hi) / 2; const x = 3*(1-m)*(1-m)*m*x1 + 3*(1-m)*m*m*x2 + m*m*m; if (x < t) lo = m; else hi = m; } return 3*(1-m)*(1-m)*m*y1 + 3*(1-m)*m*m*y2 + m*m*m; };
const LOGO = ease(.2, .7, .2, 1), DRAW = ease(.45, 0, .55, 1), cl = u => Math.max(0, Math.min(1, u));
const P = [...document.querySelectorAll('.wm-l path')], dev = document.querySelector('.wm-d'), tag = document.querySelector('.tag');
// t: video seconds
window.setT = t => {
  P.forEach(p => {
    const n = +p.dataset.n;
    // the outline draws in (0.05 s + 30 ms a letter, 400 ms each), then the letter fills (0.45 s + 45 ms a letter, 200 ms)
    let draw = DRAW(cl((t - .05 - n * .03) / .4)), fill = LOGO(cl((t - .45 - n * .045) / .2));
    // the ending: back to the outline as the wave nears (29.9 s, the last letter first), then filled again from 31.0 s
    if (t >= 29) { draw = 1; fill = 1 - LOGO(cl((t - 29.9 - (8 - n) * .03) / .2)) + LOGO(cl((t - 31.0 - n * .045) / .2)); }
    p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = (1 - draw).toFixed(5);
    p.style.fillOpacity = fill.toFixed(4); p.style.strokeOpacity = (draw > 0 ? 1 - fill : 0).toFixed(4);
  });
  dev.style.opacity = LOGO(cl((t - .78) / .2)).toFixed(4);
  tag.style.opacity = (t >= 29 ? LOGO(cl((t - 31.05) / .35)) : 0).toFixed(4);
  return true;
};
setT(0);
</script></body></html>`;
const { WORK } = require('./work.js');
fs.writeFileSync(path.join(WORK, 'head.html'), html);
module.exports = { file:path.join(WORK, 'head.html') };
if (require.main === module) console.log('head.html written', html.length);
