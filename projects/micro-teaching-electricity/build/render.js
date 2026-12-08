// node render.js jobs.json  — jobs: [{svg:"path.svg"|svgText:"<svg..>", out, w, h}] or [{html:"<div id=x>..</div>", css:"", out, sel:"#x", scale}]
const { chromium } = require('playwright'); const fs = require('fs');
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const FONTCSS = fs.existsSync(__dirname + '/fonts.css') ? fs.readFileSync(__dirname + '/fonts.css', 'utf8') : '';
(async () => {
  const b = await chromium.launch(); const ctxs = {};
  const getPage = async (scale) => { if (!ctxs[scale]) { const c = await b.newContext({ deviceScaleFactor: scale }); ctxs[scale] = await c.newPage(); } return ctxs[scale]; };
  let n = 0;
  for (const j of jobs) {
    if (j.svg || j.svgText) {
      const p = await getPage(1);
      let s = j.svgText || fs.readFileSync(j.svg, 'utf8');
      await p.setViewportSize({ width: j.w, height: j.h });
      s = s.replace(/^<svg /, `<svg id="i" style="display:block;width:${j.w}px;height:${j.h}px" `).replace(/ width="[0-9.]+" height="[0-9.]+"/, '');
      await p.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
      await p.evaluate(() => document.fonts.ready);
      await p.locator('#i').screenshot({ path: j.out, omitBackground: true });
    } else {
      const p = await getPage(j.scale || 3);
      await p.setViewportSize({ width: j.vw || 1600, height: j.vh || 900 });
      await p.setContent(`<html dir="rtl"><head><style>${FONTCSS} body{margin:0;background:transparent} ${j.css || ''}</style></head><body>${j.html}</body></html>`);
      await p.evaluate(() => document.fonts.ready);
      await p.locator(j.sel || 'body > *').first().screenshot({ path: j.out, omitBackground: true });
    }
    n++;
  }
  await b.close(); console.log('rendered', n);
})();
