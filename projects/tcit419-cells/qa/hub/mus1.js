const { chromium } = require('playwright'); const { route, args } = require('./lib.js');
(async () => {
  const b = await chromium.launch({ args });
  const out = {};
  for (const [tag, vp, mob] of [['m', { width: 412, height: 860 }, true], ['d', { width: 1280, height: 800 }, false]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
    await route(ctx);
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto('http://127.0.0.1:8820/cells/high/index.html', { waitUntil: 'load' });
    await p.evaluate(() => localStorage.clear());
    await p.reload({ waitUntil: 'load' });
    await p.waitForFunction(() => window.__museum && !document.querySelector('#go').disabled, null, { timeout: 60000 });
    await p.click('#go'); await p.waitForTimeout(800);
    await p.click('#arhub'); await p.waitForTimeout(2500);
    const st0 = await p.evaluate(() => { const h = window.__museum.hub(); return { hub: !!h, modal: !document.querySelector('#armodal').hidden, lbls: [...document.querySelectorAll('#arView .hub-lbl')].length, lvis: [...document.querySelectorAll('#arView .hub-pin:not(.off)')].length, desk: !document.querySelector('#arDesk').hidden, qr: document.querySelector('#arQr').dataset.url || '', go: document.querySelector('#arGo').hidden, status: document.querySelector('.hubar-status') && document.querySelector('.hubar-status').textContent }; });
    await p.screenshot({ path: tag + '_mus_overview.png' });
    // اضغط اسم الخلية العصبية
    const pts0 = await p.evaluate(() => window.__museum.state().pts);
    await p.evaluate(() => { const l = [...document.querySelectorAll('#arView .hub-lbl')].find(e => e.textContent.includes('العصبية')); l.click(); });
    await p.waitForTimeout(1600);
    const st1 = await p.evaluate(() => ({ card: document.querySelector('#arView .hubcard.on') ? document.querySelector('#arView .hubcard.on').textContent.slice(0, 60) : null, ev: window.__museum.state().ev.join(''), pts: window.__museum.state().pts, seen: [...document.querySelectorAll('#arView .hub-lbl.seen')].length, toast: document.querySelector('#arToast').textContent }));
    await p.screenshot({ path: tag + '_mus_card.png' });
    // مرة ثانية: لا نقاط جديدة
    await p.evaluate(() => { document.querySelector('#arView .hubcard .x').click(); const l = [...document.querySelectorAll('#arView .hub-lbl')].find(e => e.textContent.includes('العصبية')); l.click(); });
    await p.waitForTimeout(300);
    const pts2 = await p.evaluate(() => window.__museum.state().pts);
    await p.click('#arBack'); await p.waitForTimeout(500);
    const st2 = await p.evaluate(() => ({ modal: !document.querySelector('#armodal').hidden, playing: document.querySelector('a-scene').isPlaying, sign: !!window.__museum }));
    out[tag] = { st0, pts0, st1, pts2, st2, errs: errs.filter(e => !/font|ReadPixels|ERR_FAILED/i.test(e)) };
    await ctx.close();
  }
  // رابط مباشر من رمز QR
  const ctx = await b.newContext({ viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true }); await route(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8820/cells/high/index.html#ar-guard', { waitUntil: 'load' });
  await p.waitForTimeout(4000);
  out.deep = await p.evaluate(() => ({ modal: !document.querySelector('#armodal').hidden, hub: !!(window.__museum && window.__museum.hub()), held: document.querySelector('a-scene').renderer ? !document.querySelector('a-scene').isPlaying : 'no-renderer' }));
  await p.screenshot({ path: 'm_mus_deep.png' });
  out.deep.errs = errs;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
