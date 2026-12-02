const { chromium } = require('playwright');
const Q = '/home/user/work/tcit419/qa/ar/';
const [,, W, H, tag, mode] = process.argv;
const ANS = [2, 0, 3, 1, 0, 1, 3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: +W < 500 ? 2 : 1 });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto('http://localhost:8766/cells/ar/quiz.html');
  await p.waitForTimeout(600);
  await p.screenshot({ path: Q + `${tag}_q01_start.png` });
  for (let k = 0; k < 7; k++) {
    const pick = mode === 'fail' && k < 3 ? (ANS[k] + 1) % 4 : ANS[k];
    await p.locator('.opt').nth(pick).click();
    await p.click('#chk');
    if (k === 0 || (mode === 'fail' && k === 1)) { await p.waitForTimeout(200); await p.screenshot({ path: Q + `${tag}_q02_feedback${k}.png` }); }
    await p.click('#chk');
  }
  // order question
  for (const t of ['الجدار الخلوي', 'الغشاء البلازمي', 'السيتوبلازم', 'النواة']) await p.locator('.pool .chip', { hasText: t }).click();
  await p.screenshot({ path: Q + `${tag}_q03_order.png` });
  await p.click('#chk');
  await p.waitForTimeout(200);
  await p.screenshot({ path: Q + `${tag}_q04_order_fb.png` });
  await p.click('#chk');
  await p.waitForTimeout(900);
  await p.screenshot({ path: Q + `${tag}_q05_result.png` });
  console.log(await p.evaluate(() => document.querySelector('#quiz').innerText.replace(/\n+/g, ' | ')));
  console.log('links:', await p.evaluate(() => [...document.querySelectorAll('#quiz a')].map(a => a.getAttribute('href') + '=' + a.textContent).join(', ')));
  console.log('hscroll:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
