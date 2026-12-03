// Deterministic frame-by-frame capture of turntable.html in headless Chromium.
// node render.js <outDir> [fps=30] [--times 0,4.6,9,13.5]   (--times renders only those seconds, for checks)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const W = __dirname;
const SITE = 'http://localhost:8766';
const out = process.argv[2]; const fps = +(process.argv[3] || 30);
const ti = process.argv.indexOf('--times');
const times = ti > 0 ? process.argv[ti + 1].split(',').map(Number) : null;
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.type(), m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  // Same CDN URL as site/cells/ar/index.html, answered from a copy fetched once with TLS verification.
  await page.route('https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js',
    r => r.fulfill({ path: path.join(W, 'vendor/model-viewer.min.js'), contentType: 'text/javascript' }));
  await page.route(SITE + '/cells/ar/__turntable.html', r => r.fulfill({ path: path.join(W, 'turntable.html'), contentType: 'text/html; charset=utf-8' }));
  await page.route(SITE + '/__render/Tajawal-Bold.ttf', r => r.fulfill({ path: '/root/.local/share/fonts/arabic/Tajawal-Bold.ttf', contentType: 'font/ttf' }));
  await page.goto(SITE + '/cells/ar/__turntable.html');
  const st = await page.evaluate(() => window.ready());
  console.log('ready', JSON.stringify(st));
  if (process.env.PHI) await page.evaluate(p => { window.R.phi = p; }, +process.env.PHI);
  if (process.env.RADIUS) await page.evaluate(p => { window.R.radius = p; }, process.env.RADIUS);
  const list = times || Array.from({ length: Math.round(18 * fps) }, (_, i) => i / fps);
  const t0 = Date.now();
  for (let i = 0; i < list.length; i++) {
    await page.evaluate(t => window.setFrame(t), list[i]);
    const name = times ? `t${String(list[i]).replace('.', '_')}.png` : `f${String(i).padStart(4, '0')}.png`;
    await page.screenshot({ path: path.join(out, name) });
    if (i % 60 === 0) console.log(`frame ${i}/${list.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  console.log('DONE', list.length, 'frames');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
