const { chromium } = require('playwright'); const { route, args } = require('./lib.js');
(async () => {
  const b = await chromium.launch({ args });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await route(ctx);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8820/cells/ar/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__cells && window.__cells.hub, null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  const v = await p.$('.viewer'); await v.scrollIntoViewIfNeeded();
  await p.screenshot({ path: 'd_viewer.png' });
  const info = await p.evaluate(() => ({ arBtn: document.querySelector('#arBtn').hidden, desk: (document.querySelector('.desk')||{}).hidden, vis: [...document.querySelectorAll('.hub-layer .hs:not(.off)')].length }));
  console.log(JSON.stringify(info), 'errors', JSON.stringify(errs.filter(e => !/font|ReadPixels/i.test(e))));
  await b.close();
})();
