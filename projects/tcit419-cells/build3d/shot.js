const { chromium } = require('playwright');
(async () => {
  const [,, url, out, w, h, wait] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w || 1200, height: +h || 920 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type()==='warning') errs.push(m.type()+': '+m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto(url);
  await p.waitForTimeout(+wait || 6000);
  await p.screenshot({ path: out });
  console.log(errs.slice(0,10).join('\n') || 'no errors');
  await b.close();
})();
