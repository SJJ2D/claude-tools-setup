const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/work/tcis416/book.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  // overflow check: content taller than page pad
  const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((pg, i) => { const pad = pg.querySelector('.pad'); if (!pad) return null; const r = pg.getBoundingClientRect(); const kids = [...pad.children]; const bottom = Math.max(...kids.map(k => k.getBoundingClientRect().bottom)); return bottom > r.bottom - 64 ? [i + 1, Math.round(bottom - (r.bottom - 64))] : null; }).filter(Boolean));
  console.log('overflow', JSON.stringify(over));
  await p.pdf({ path: '/home/user/work/tcis416/out.pdf', preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
