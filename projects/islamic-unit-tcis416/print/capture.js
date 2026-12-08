// يلتقط كل صفحة من الكتيب الإلكتروني (#sheet) صورةً كاملة لنسخة الطباعة → shots/NN-id.png + pages.json
const { chromium } = require('playwright'); const fs = require('fs');
const V = '/tmp/claude-0/s/301346807499/scratchpad/vend/', OUT = __dirname + '/shots/';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 2 });
  await pg.route('**/three.min.js', r => r.fulfill({ path: V + 'three-0.128.0/build/three.min.js', contentType: 'application/javascript' }));
  await pg.route('**/Sortable.min.js', r => r.fulfill({ path: V + 'sortablejs-1.15.2/Sortable.min.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.**', r => r.abort());
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://localhost:8765/index.html#cover'); await pg.waitForTimeout(1500);
  await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(1200);
  await pg.addStyleTag({ content: 'header.bar,.prog,nav.pager,.say,#bRead{display:none!important} *{animation:none!important;transition:none!important}' });
  const ids = ['cover', 'toc']; for (const l of ['l1', 'l2', 'l3', 'l4']) for (const k of ['book', 'intro', 'learn', 'words', 'act1', 'act2', 'act3', 'quiz', 'sum']) ids.push(l + '-' + k);
  ids.push('review', 'self', 'glossary', 'refs', 'teacher');
  const meta = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    await pg.evaluate(x => location.hash = x, id); await pg.waitForTimeout(id.endsWith('learn') ? 2500 : 1200);
    await pg.evaluate(() => window.scrollTo(0, 0));
    const info = await pg.evaluate(() => ({ t: (document.getElementById('crumbT') || {}).textContent || '', d: (document.getElementById('crumbD') || {}).textContent || '' }));
    const el = await pg.$('#sheet'); const f = String(i + 1).padStart(2, '0') + '-' + id + '.png';
    await el.screenshot({ path: OUT + f });
    let f2 = null;
    if (id.endsWith('words')) { await pg.evaluate(() => document.querySelectorAll('#sheet .flip').forEach(c => c.click())); await pg.waitForTimeout(800);
      f2 = f.replace('.png', '-b.png'); await (await pg.$('#sheet .flips')).screenshot({ path: OUT + f2 }); }
    meta.push({ n: i + 1, id, file: f, file2: f2, ...info }); console.log(i + 1, id, info.t);
  }
  fs.writeFileSync(__dirname + '/pages.json', JSON.stringify(meta, null, 1));
  await b.close();
})();
