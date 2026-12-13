// AR paths of the museum hub: WebXR (Android mock) and 8th Wall (iPhone mock)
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
    await p.goto('http://127.0.0.1:8820/cells/high/index.html', { waitUntil: 'load' });
    await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'load' });
    await p.waitForFunction(() => window.__museum && !document.querySelector('#go').disabled, null, { timeout: 60000 });
    await p.click('#go'); await p.waitForTimeout(600); await p.click('#arhub');
    await p.waitForFunction(() => window.__museum.hub() && window.__museum.hub().kind !== undefined, null, { timeout: 30000 });
    await p.waitForTimeout(800);
    console.log(kind, 'kind=', await p.evaluate(() => window.__museum.hub().kind), 'arGo hidden=', await p.$eval('#arGo', e => e.hidden), 'arLine hidden=', await p.$eval('#arLine', e => e.hidden), 'desk hidden=', await p.$eval('#arDesk', e => e.hidden));
    if (kind === 'ios') await p.screenshot({ path: 'mus_ios_modal.png' });
    await p.click('#arGo'); await p.waitForTimeout(1200);
    console.log(' mode', await p.evaluate(() => window.__museum.hub().mode()), 'hint:', await p.$eval('.hubar-hint', e => e.hidden ? '(hidden)' : e.textContent.slice(0, 60)), 'overlayRoot ok', await p.evaluate(() => !window.__xrOverlayRoot || window.__xrOverlayRoot.classList.contains('hubar')), 'status', await p.$eval('.hubar-status', e => e.textContent));
    await tapCenter(p); await p.waitForTimeout(900);
    const st = await p.evaluate(() => { const h = window.__museum.hub(); return { placed: h.placed(), scale: +h.scale().toFixed(3), lbl: [...document.querySelectorAll('.hubar .hub-pin')].filter(e => !e.classList.contains('off')).length }; });
    console.log(' after tap', JSON.stringify(st));
    if (kind === 'ios') await p.screenshot({ path: 'mus_ios_placed.png' });
    const ok = await p.evaluate(() => { const e = [...document.querySelectorAll('.hubar .hub-pin')].filter(x => !x.classList.contains('off')).map(x => x.querySelector('.hub-lbl')).find(l => l.textContent.includes('الحارسة')); if (!e) return 'guard label not visible'; e.click(); const c = document.querySelector('.hubar .hubcard'); return c && c.classList.contains('on') ? c.innerText.replace(/\s+/g, ' ').slice(0, 50) : 'card not shown'; });
    await p.waitForTimeout(400);
    console.log(' card in AR:', ok, '| toast:', await p.$eval('.hubar-toast', e => e.classList.contains('on') ? e.textContent : '(off)'), '| status', await p.$eval('.hubar-status', e => e.textContent), '| ev', await p.evaluate(() => window.__museum.state().ev.join('')), 'pts', await p.evaluate(() => window.__museum.state().pts));
    if (kind === 'ios') await p.screenshot({ path: 'mus_ios_card.png' });
    await p.click('.hubar-bar [data-a=exit]'); await p.waitForTimeout(600);
    console.log(' after exit mode', await p.evaluate(() => window.__museum.hub().mode()), 'ui hidden', await p.$eval('.hubar', e => e.hidden), 'layer back', await p.evaluate(() => !!document.querySelector('#arView .hub-layer')), 'modal open', await p.$eval('#armodal', e => !e.hidden));
    await p.click('#arBack'); await p.waitForTimeout(500);
    console.log(' scene playing after close', await p.evaluate(() => document.querySelector('a-scene').isPlaying));
    console.log(' errors', errs.slice(0, 5));
    await ctx.close();
  }
  await b.close();
})();
