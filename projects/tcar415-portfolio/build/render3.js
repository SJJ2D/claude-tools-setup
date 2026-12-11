// node render.js <out.pdf> [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: +(process.env.SCALE || 1) });
  await p.goto('file://' + path.join(__dirname, 'deck.html'));
  await p.waitForFunction(() => window.__done);
  const n = await p.evaluate(() => window.__done);
  const over = await p.evaluate(() => [...document.querySelectorAll('.body')].map((b, i) => [b.closest('.page').querySelector('.pg')?.textContent, b.scrollHeight - b.clientHeight]).filter(x => x[1] > 1));
  console.log('slides', n, 'overflow', JSON.stringify(over));
  await p.pdf({ path: process.argv[2], width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
  if (process.argv[3]) {
    const els = await p.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(process.argv[3], `s${String(i + 1).padStart(3, '0')}.png`) });
  }
  await b.close();
})();
