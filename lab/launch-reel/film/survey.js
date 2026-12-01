// survey jobs: every tile 0..26 s of its own time at 20 fps, whole tile at a quarter scale
const fs = require('fs'), path = require('path');
const { WALL } = require('./pages.js');
const OUT = path.join(require('./work.js').WORK, 'survey');
const list = [...WALL.map(w => [w[0], w[1]]), ['agent-tree', 'c'], ['agent-tree', 'b']];
const jobs = list.map(([id, l]) => ({ id, look:l, M:0, log:path.join(OUT, `${id}~${l}.json`),
  shots:Array.from({ length:26 * 20 + 1 }, (_, i) => [i * 3, 0, 0, 1024, 640, .25, path.join(OUT, `${id}~${l}`, `s_${String(i * 3).padStart(5, '0')}.png`)]) }));
fs.mkdirSync(OUT, { recursive:true });
fs.writeFileSync(path.join(OUT, 'jobs.json'), JSON.stringify(jobs));
