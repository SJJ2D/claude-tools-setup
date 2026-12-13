// node ql/buildql.js <page url> <hub expression> <out.usdz> [prep]  (الخادم: python3 -m http.server 8820 في pages، و8821 في مجلد ql مع رابط three -> three@0.158 و site -> pages/cells)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { route, args } = require('../qa/hub/lib.js');
const [url, hubExpr, out, prep] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await route(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url, { waitUntil: 'load', timeout: 120000 });
  if (prep) await p.evaluate(prep);
  await p.waitForFunction(hubExpr, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.addScriptTag({ path: path.join(__dirname, 'hubql.js') });
  const res = await p.evaluate(e => window.__hubQL(eval(e)), hubExpr);
  console.log('meshes', res.meshes, 'json', (res.json.length / 1e6).toFixed(2), 'MB', errs.length ? 'ERR ' + errs.slice(0, 3) : '');
  const q = await ctx.newPage(); q.on('pageerror', e => console.log('export err', String(e))); q.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('export', m.type(), m.text().slice(0, 200)); });
  await q.goto('http://127.0.0.1:8821/export.html'); await q.waitForFunction(() => window.ready);
  const b64 = await q.evaluate(j => window.exportUSDZ(j), res.json);
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('usdz', out, (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
  await b.close();
})();
