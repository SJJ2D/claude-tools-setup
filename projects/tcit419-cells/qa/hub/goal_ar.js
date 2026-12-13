// AR paths of the goal hub: WebXR (Android mock) and 8th Wall (iPhone mock)
const { chromium, devices } = require('playwright'); const { route, args } = require('./lib.js'); const D = __dirname + '/';
const tapCenter = async p => { const s = p.viewportSize(); await p.mouse.click(s.width / 2, s.height * 0.62); };
(async () => {
  const b = await chromium.launch({ args });
  for (const kind of ['webxr', 'ios']) {
    const dev = kind === 'ios' ? devices['iPhone 13'] : devices['Pixel 7'];
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 });
    await route(ctx, { '@8thwall/engine-binary': D + 'mockxr8.js', '@8thwall/xrextras': D + 'empty.js' });
    if (kind === 'webxr') await ctx.addInitScript({ path: D + 'mockwebxr.js' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto('http://127.0.0.1:8820/cells/ar/index.html', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__cells && window.__cells.hub && window.__cells.hub.kind !== undefined, null, { timeout: 60000 });
    await p.waitForTimeout(800);
    console.log(kind, 'kind=', await p.evaluate(() => window.__cells.hub.kind), 'arBtn hidden=', await p.$eval('#arBtn', e => e.hidden));
    await p.$eval('#arBtn', e => e.scrollIntoView()); await p.click('#arBtn'); await p.waitForTimeout(1200);
    console.log(' mode', await p.evaluate(() => window.__cells.hub.mode()), 'hint:', await p.$eval('.hubar-hint', e => e.hidden ? '(hidden)' : e.textContent.slice(0, 50)), 'overlayRoot ok', await p.evaluate(() => !window.__xrOverlayRoot || window.__xrOverlayRoot.classList.contains('hubar')));
    if (kind === 'ios') await p.screenshot({ path: 'ar8_find.png' });
    await tapCenter(p); await p.waitForTimeout(900);
    const st = await p.evaluate(() => { const h = window.__cells.hub; return { placed: h.placed(), scale: +h.scale().toFixed(3), vis: [...document.querySelectorAll('.hubar .hs')].filter(e => !e.classList.contains('off')).length, lbl: [...document.querySelectorAll('.hubar .hub-pin')].filter(e => !e.classList.contains('off')).length, pos: [...document.querySelectorAll('.hubar .hs')].slice(0, 3).map(e => e.style.transform) }; });
    console.log(' after tap', JSON.stringify(st));
    if (kind === 'ios') await p.screenshot({ path: 'ar8_placed.png' });
    // اضغط رقمًا ظاهرًا
    const ok = await p.evaluate(() => { const e = [...document.querySelectorAll('.hubar .hs')].find(x => !x.classList.contains('off') && x.getAttribute('aria-label').startsWith('8')); if (!e) return 'no visible 8'; e.click(); const c = document.querySelector('.hubar .hubcard'); return c && c.classList.contains('on') ? c.innerText.replace(/\s+/g, ' ').slice(0, 60) : 'card not shown'; });
    console.log(' card in AR:', ok);
    if (kind === 'ios') await p.screenshot({ path: 'ar8_card.png' });
    // drag rotate + pinch-less scale buttons
    await p.click('.hubar-bar [data-a=big]'); console.log(' scale after +', await p.evaluate(() => window.__cells.hub.scale().toFixed(3)));
    await p.click('.hubar-bar [data-a=exit]'); await p.waitForTimeout(600);
    console.log(' after exit mode', await p.evaluate(() => window.__cells.hub.mode()), 'ui hidden', await p.$eval('.hubar', e => e.hidden), 'layer back', await p.evaluate(() => !!document.querySelector('#viewer .hub-layer')), 'html class', await p.evaluate(() => document.documentElement.className));
    console.log(' errors', errs.slice(0, 5));
    await ctx.close();
  }
  await b.close();
})();
