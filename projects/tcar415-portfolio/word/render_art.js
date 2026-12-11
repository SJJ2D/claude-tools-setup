const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const A = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  for (const [k, svg] of Object.entries(A)) {
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', '<svg width="400" height="400" ')}</body></html>`);
    await p.screenshot({ path: path.join(process.argv[3], k + '.png'), omitBackground: true, clip: { x: 0, y: 0, width: 400, height: 400 } });
  }
  await b.close();
})();
