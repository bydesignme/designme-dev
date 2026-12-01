// the head's shots: head.html at each time it changes, the whole head at tier 1.5. usage: node headcap.js headjobs.json [k n]
const { chromium } = require(process.env.PW || 'playwright'); const fs = require('fs'), path = require('path');
const { GW, HEAD } = require('./cam.js');
const [jp, k = '0', n = '1'] = process.argv.slice(2);
const only = process.env.FRAMES ? new Set(process.env.FRAMES.split(',').map(Number)) : null;
const jobs = JSON.parse(fs.readFileSync(jp, 'utf8')).filter((j, i) => i % +n === +k && (!only || only.has(Math.round(j[0] * 60))));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{ width:GW, height:HEAD } });
  await p.goto('file://' + path.join(require('./work.js').WORK, 'head.html')); await p.evaluate(() => document.fonts.ready);
  const c = await p.context().newCDPSession(p);
  for (const [t, out] of jobs){
    await p.evaluate(t => setT(t), t);
    const r = await c.send('Page.captureScreenshot', { format:'png', optimizeForSpeed:true, clip:{ x:0, y:0, width:GW, height:HEAD, scale:1.5 } });
    fs.mkdirSync(path.dirname(out), { recursive:true }); fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
  }
  await b.close(); console.log('head shots', jobs.length);
})();
