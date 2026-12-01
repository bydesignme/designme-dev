// Captures tile runs on a virtual clock (vt-shim.js: timers, rAF, Web Animations and CSS transitions on one clock). A run is a
// tile page mounted at video frame M (the page's own time is (f - M) / 60 s at video frame f); each 1/60 s step is followed by
// two real browser frames, so ResizeObservers deliver, then every animation is put on the clock (__vt.sync), then the shot:
// a clip of the tile at a raster scale (CDP clip.scale re-rasterises at that scale, with no resize: the layout stays 1024 x 640
// at a device pixel ratio of 1). usage: node cap.js <jobs.json> [worker k of n]
// job: { id, look, M, shots:[[f, x, y, w, h, scale, outPath], ...] (sorted by f), log? }
const { chromium } = require(process.env.PW || 'playwright');
const fs = require('fs'), path = require('path');
const { page:pageFor } = require('./pages.js');
const [jobsPath, kArg = '0', nArg = '1'] = process.argv.slice(2);
const only = process.env.FRAMES ? new Set(process.env.FRAMES.split(',').map(Number)) : null;
const jobs = JSON.parse(fs.readFileSync(jobsPath, 'utf8')).filter((j, i) => i % +nArg === +kArg)
  .map(j => only ? { ...j, shots:j.shots.filter(s => only.has(s[0])) } : j).filter(j => j.shots.length)
  .map(j => process.env.SKIP ? { ...j, shots:j.shots.filter(s => typeof s[1] === 'string' || !fs.existsSync(s[6])) } : j).filter(j => j.shots.length);
(async () => {
  const b = await chromium.launch();
  const t1 = Date.now(); let nShots = 0;
  const runJob = async job => {
    const ctx = await b.newContext({ viewport:{ width:1024, height:640 }, deviceScaleFactor:1, reducedMotion:'no-preference' });
    await ctx.addInitScript({ path:path.join(__dirname, 'vt-shim.js') });
    const p = await ctx.newPage();
    const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push(String(e)));
    const file = pageFor(job.id, job.look);
    await p.goto('file://' + file, { waitUntil:'load' });
    try { await p.waitForFunction(() => window.R && R.mounted(), null, { timeout:20000 }); }
    catch (e){ await ctx.close(); throw new Error('not mounted'); }
    if (job.log) await p.evaluate(() => { window.__ag = []; const a = DM.again; DM.again = function(){ __ag.push(performance.now()); return a.apply(this, arguments); }; });
    const cdp = await ctx.newCDPSession(p);
    let f = job.M; const rects = {};                 // the page's clock is at video frame f
    const DT = 1000 / 60;
    for (const [sf, x, y, w, h, sc, out] of job.shots){
      if (sf < f) throw new Error(`${job.id}: shot ${sf} before the clock (${f})`);
      while (f < sf){
        // several steps per call while nothing is shot (still with the real frames between them)
        const n = Math.min(sf - f, 1);
        await p.evaluate(async n => { for (let i = 0; i < n; i++){ __vt.step(1000 / 60); await new Promise(r => __realRAF(() => __realRAF(r))); __vt.sync(); } }, n);
        f += n;
      }
      if (typeof x === 'string'){   // a measure: [f, selector, key] -> the element's box (all matches)
        rects[y] = await p.evaluate(sel => [...document.querySelectorAll(sel)].map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height, e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className, (e.textContent || '').trim().slice(0, 40)]; }), x);
        continue;
      }
      const r = await cdp.send('Page.captureScreenshot', { format:'png', optimizeForSpeed:true, captureBeyondViewport:false, clip:{ x, y, width:w, height:h, scale:sc } });
      fs.mkdirSync(path.dirname(out), { recursive:true });
      fs.writeFileSync(out, Buffer.from(r.data, 'base64')); nShots++;
    }
    if (job.rects) fs.writeFileSync(job.rects, JSON.stringify(rects));
    if (job.log) fs.writeFileSync(job.log, JSON.stringify({ again:await p.evaluate(() => __ag.map(t => t / 1000)), errs }));
    if (errs.length) console.log(job.id, job.look, 'errors:', errs.slice(0, 5));
    await ctx.close();
    console.log('done', job.id, job.look, job.M, job.shots.length, 'shots', ((Date.now() - t1) / 1000).toFixed(0) + 's');
  };
  for (const job of jobs){
    for (let k = 0; ; k++){
      try { await runJob(job); break; }
      catch (e){ console.log('retry', job.id, job.look, job.M, String(e).slice(0, 80)); if (k >= 3){ console.log('FAILED', job.id, job.look, job.M); break; } }
    }
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
