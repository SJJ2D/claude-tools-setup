// node render.js name  → name.png (عرض 1000px × 2)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2.4 });
  for (const n of process.argv.slice(2)) {
    const defs = fs.readFileSync(path.join(__dirname, '../src/01-defs.html'), 'utf8');
    const html = fs.readFileSync(path.join(__dirname, n + '.html'), 'utf8').replace('<!--DEFS-->', defs).replace(/<link rel="stylesheet"[^>]*>/, '<style>' + fs.readFileSync(path.join(__dirname, 'base.css'), 'utf8') + '</style>');
    await pg.setContent(html, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
    const el = await pg.$('.fig'); await el.screenshot({ path: path.join(__dirname, n + '.png'), omitBackground: true }); console.log(n);
  } await b.close(); })();
