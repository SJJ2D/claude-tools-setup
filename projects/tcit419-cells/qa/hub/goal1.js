const { chromium } = require('playwright'); const { route, args } = require('./lib.js');
(async () => {
  const b = await chromium.launch({ args });
  const ctx = await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  await route(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  await p.goto('http://127.0.0.1:8820/cells/ar/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__cells && window.__cells.hub, null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  const v = await p.$('#viewer'); await v.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await v.screenshot({ path: 'g_overview.png' });
  const vis = await p.evaluate(() => [...document.querySelectorAll('.hub-layer .hs')].map(e => e.getAttribute('aria-label') + (e.classList.contains('off') ? ' OFF' : ' on') + ' ' + e.style.transform));
  console.log(vis.join('\n'));
  // اضغط رقم النواة في الخلية الحيوانية
  const hs = await p.$$('.hub-layer .hs:not(.off)'); console.log('visible spots', hs.length);
  const t = await p.evaluate(() => { const e = [...document.querySelectorAll('.hub-layer .hs')].find(x => x.getAttribute('aria-label').includes('النواة') && x.getAttribute('aria-label').includes('الحيوانية')); e.click(); return document.querySelector('.hubcard').innerText + ' | tab=' + document.querySelector('#tab-animal').getAttribute('aria-selected'); });
  console.log('card:', t.replace(/\n/g, ' '));
  await p.waitForTimeout(400); await v.screenshot({ path: 'g_card.png' });
  await p.click('#tab-plant'); await p.waitForTimeout(1600); await v.screenshot({ path: 'g_plant.png' });
  console.log('ar kind', await p.evaluate(() => window.__cells.hub.kind), 'arBtn hidden', await p.$eval('#arBtn', e => e.hidden), 'desk', await p.$eval('#desk', e => e.className));
  console.log('ERR', errs.slice(0, 8));
  await b.close();
})();
