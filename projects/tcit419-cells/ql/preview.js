// node preview.js <usdz url path on :8821> <out prefix>
const { chromium } = require('playwright'); const [u, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 700 } }); p.on('pageerror', e => console.log('ERR', String(e))); p.on('console', m => { if (m.type() === 'error') console.log('C', m.text().slice(0, 200)); });
  await p.goto('http://127.0.0.1:8821/preview.html'); await p.waitForFunction(() => window.ready);
  console.log('size m', JSON.stringify(await p.evaluate(u => window.go(u), u)), 'minY', await p.evaluate(() => window.minY));
  await p.screenshot({ path: out + '_a.png' });
  await p.evaluate(() => window.view([0.0, 0.16, 0.36])); await p.screenshot({ path: out + '_b.png' });
  await b.close(); })();
