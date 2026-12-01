// Tile pages for the launch reel: one page per (component, look), the real install (r/core.json + r/<id>.json) live, centred
// in a 1024 x 640 tile on its theme's page colour (as lab/launch-reel/tile.html shows it), the preview's own pointer hidden.
// The card mounts once the fonts are in (vt time 0 of the page); dropdowns get a .stage-inner room so the core's centre() keeps
// the field and its list centred together, as on a component page.
const fs = require('fs'), path = require('path');
const { WORK, REPO } = require('./work.js');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const SIZES = JSON.parse(fs.readFileSync(REPO + '/tools/site/wall-sizes.json', 'utf8')).soft;
const width = id => (SIZES[id] || [0])[0] || (/class="card[^"]*\bwide\b/.test(part(id, '.html')) ? 720 : 440);
const WALL = [
  ['agent-tree', 's', 5, 12], ['trace-view', 's', 7.5, 12], ['agent-lanes', 'b', 4, 8], ['thinking', 'c', 5, 14], ['live-answer', 's', 5, 9], ['web-search', 's', 5, 12],
  ['agent-run-timeline', 's', 5, 12], ['toast-stack', 's', 12, 16], ['terminal-stream', 'c', 5, 12], ['run-drawer', 's', 8, 14], ['knowledge-sources', 's', 8, 14], ['tool-connections', 'b', 5, 12],
  ['run-cost', 'b', 8, 12], ['context-meter', 's', 7, 12], ['attachment-tray', 's', 3, 8], ['inline-text-diff', 'c', 5, 12], ['model-picker', 's', 5, 12], ['toast', 's', 8, 14],
  ['event-calendar', 's', 3, 8], ['command-palette', 'c', 1.6, 5], ['date-picker', 's', 1.5, 3], ['line-chart', 'b', 5, 12], ['notifications', 's', 5, 8], ['segmented-control', 's', 6, 3],
  ['health-score', 's', 3, 8], ['comments', 'c', 8, 12], ['context-menu', 's', 5, 12], ['search-input', 's', 3, 8], ['action-cards', 's', 5, 12], ['set-limit', 'b', 3, 8]
];
const LOOK = { s:{ style:'soft', theme:'light' }, c:{ style:'clean', theme:'dark' }, b:{ style:'bp', theme:'dark' } };
const TW = 1024, TH = 640;
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';
const FONTS = [400, 500, 600].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(${REPO}/fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const DIR = path.join(WORK, 'pages');
function page(id, l){
  const L = LOOK[l];
  const html = `<!doctype html><html lang="en"${L.style === 'bp' ? '' : ` data-style="${L.style}"`} data-theme="${L.theme}"><head><meta charset="utf-8"><style>
${FONTS}
${part('core', 'core.css')}
${part(id, '.css')}
html,body{margin:0;height:100%;overflow:hidden}
body{background:var(--dm-page);font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
.stage-inner{position:absolute;left:0;top:0;width:${TW}px;height:${TH}px;display:flex;align-items:center;justify-content:center}
.tl-c{flex:none}
.tl-c>[data-c]{width:100%}
.tl-c>[data-c]>.stage-in{max-width:none}
body:not(.go) .tl-c{display:none}
/* the reel has no pointer: the preview's own hand stays unseen (the story still moves and presses it) */
.hand{visibility:hidden!important}
</style></head><body><div class="stage-inner"><div class="tl-c" style="width:${width(id)}px">${part(id, '.html')}</div></div>
<script>${SEED}\n${part('core', 'core.js')}\n${part(id, '.js')}
Promise.all(['400','500','600'].map(function(w){ return document.fonts.load(w + ' 14px Inter'); })).then(function(){ return document.fonts.ready; }).then(function(){ document.body.classList.add('go'); });
window.R = { mounted:function(){ var c = document.querySelector('[data-c="${id}"]'); return !!(c && c._c); } };
</script></body></html>`;
  fs.mkdirSync(DIR, { recursive:true });
  const p = path.join(DIR, `${id}~${l}.html`); fs.writeFileSync(p, html); return p;
}
module.exports = { WALL, LOOK, TW, TH, page, REPO, part, width };
if (require.main === module){ for (const [id, l] of WALL) page(id, l); for (const l of ['c', 'b']) page('agent-tree', l); console.log('pages written'); }
