const { chromium } = require('playwright'); const { route, args } = require('./lib.js');
(async () => {
  const b = await chromium.launch({ args });
  // واجهة الهدف: مشهد الخليتين
  let ctx = await b.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 }); await route(ctx);
  let p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8820/cells/ar/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__cells && window.__cells.hub, null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  const v = await p.$('.viewer'); await v.scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
  await v.screenshot({ path: 'shot_ar_new.png' });
  await ctx.close();
  // المتحف المصغّر في نافذته
  ctx = await b.newContext({ viewport: { width: 700, height: 900 }, deviceScaleFactor: 1 }); await route(ctx);
  p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8820/cells/high/index.html', { waitUntil: 'load' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'load' });
  await p.waitForFunction(() => window.__museum && !document.querySelector('#go').disabled, null, { timeout: 60000 });
  await p.click('#go'); await p.waitForTimeout(600); await p.click('#arhub'); await p.waitForTimeout(3000);
  const c = await p.$('#armodal .arcard');
  await p.evaluate(() => { document.querySelector('#arDesk').hidden = true; });
  await c.screenshot({ path: 'shot_high_ar_new.png' });
  await b.close();
})();
