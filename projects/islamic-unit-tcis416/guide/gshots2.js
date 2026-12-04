// لقطات صفحة «صفحات الدرس من كتابي» فقط
const { chromium, devices } = require('playwright');
const V='/tmp/claude-0/s/301346807499/scratchpad/vend/', OUT=__dirname + '/shots/';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const mk = async (opts) => { const ctx = await b.newContext(opts); const pg = await ctx.newPage();
    await pg.route('**/three.min.js', r => r.fulfill({ path: V+'three-0.128.0/build/three.min.js', contentType:'application/javascript' }));
    await pg.route('**/Sortable.min.js', r => r.fulfill({ path: V+'sortablejs-1.15.2/Sortable.min.js', contentType:'application/javascript' }));
    await pg.route('https://fonts.**', r => r.abort());
    pg.on('pageerror', e => console.log('ERR', e.message)); return pg; };
  const go = async (pg, id) => { await pg.goto('http://localhost:8765/index.html#' + id); await pg.waitForTimeout(1500); };
  const pg = await mk({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: 1.5 });
  await go(pg, 'l2-book'); await pg.screenshot({ path: OUT + 'book.jpg', type: 'jpeg', quality: 80 });
  await pg.evaluate(() => document.querySelectorAll('#sheet .bp')[1].click()); await pg.waitForTimeout(800);
  await pg.screenshot({ path: OUT + 'book-lb.jpg', type: 'jpeg', quality: 80 });
  const m = await mk({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  await go(m, 'l1-book'); await m.screenshot({ path: OUT + 'm-l1-book.jpg', type: 'jpeg', quality: 80 });
  await b.close(); console.log('done');
})();
