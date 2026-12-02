const { chromium } = require('playwright');
const Q = '/home/user/work/tcit419/qa/ar/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36' });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8766/cells/ar/');
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload();
  await p.waitForFunction(() => document.querySelector('#mv-plant').loaded, null, { timeout: 30000 });
  await p.tap('#timerBtn');
  await p.waitForTimeout(2200);
  await p.evaluate(() => { const mv = document.querySelector('#mv-plant'); mv.autoRotate = false; mv.cameraOrbit = '-22deg 56deg 96%'; mv.jumpCameraToGoal(); });
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#models').offsetTop - 70));
  await p.waitForTimeout(800);
  await p.screenshot({ path: Q + 'm_14_timer_arbutton.png' });
  // tap a chip then a zone using touch
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#vennCard').offsetTop - 70));
  await p.locator('#pool .chip', { hasText: /^شكل غير منتظم$/ }).tap();
  await p.waitForTimeout(150);
  await p.screenshot({ path: Q + 'm_15_venn_selected.png' });
  await p.locator('.zone[data-zone=animal] .zt').tap();
  await p.waitForTimeout(300);
  console.log('timer:', await p.evaluate(() => document.querySelector('#timerTxt').textContent), 'venn:', await p.evaluate(() => document.querySelector('#vcount').textContent));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
