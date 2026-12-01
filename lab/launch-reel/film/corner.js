// The tile's corner as Chrome draws it (1024 x 640, radius 28, corner-shape: squircle), at 16x: comp.py cuts every tier's corner from it
const { chromium } = require(process.env.PW || 'playwright');
(async () => {
  const b = await chromium.launch(); console.log(await b.version()); const p = await b.newPage({ viewport:{ width:1100, height:700 } });
  await p.setContent(`<style>body{margin:0;background:#fff}.t{position:absolute;left:0;top:0;width:1024px;height:640px;background:#000;border-radius:28px;corner-shape:squircle}</style><div class=t></div>`);
  console.log(await p.evaluate(() => CSS.supports('corner-shape', 'squircle')));
  const c = await p.context().newCDPSession(p);
  const r = await c.send('Page.captureScreenshot', { format:'png', clip:{ x:0, y:0, width:48, height:48, scale:16 } });
  require('fs').writeFileSync(require('path').join(require('./work.js').WORK, 'corner16.png'), Buffer.from(r.data, 'base64'));
  await b.close();
})();
