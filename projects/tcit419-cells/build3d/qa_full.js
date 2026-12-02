const { chromium } = require('playwright');
const Q = '/home/user/work/tcit419/qa/ar/';
const [,, W, H, tag, android] = process.argv;
(async () => {
  const b = await chromium.launch();
  const ctxOpts = { viewport: { width: +W, height: +H }, deviceScaleFactor: +W < 500 ? 2 : 1 };
  if (android) { ctxOpts.userAgent = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36'; ctxOpts.isMobile = true; ctxOpts.hasTouch = true; }
  const ctx = await b.newContext(ctxOpts);
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('requestfailed', r => errs.push('reqfail: ' + r.url()));
  await p.goto('http://localhost:8766/cells/ar/');
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await p.reload();
  await p.waitForFunction(() => document.querySelector('#mv-plant').loaded, null, { timeout: 30000 });
  await p.waitForTimeout(800);
  await p.screenshot({ path: Q + `${tag}_01_top.png` });
  const still = async (id) => p.evaluate((id) => { const mv = document.querySelector(id); mv.autoRotate = false; mv.cameraOrbit = '-22deg 56deg 96%'; mv.jumpCameraToGoal(); }, id);
  await still('#mv-plant');
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#models').offsetTop - 70));
  await p.waitForTimeout(1000);
  console.log('canActivateAR', await p.evaluate(() => document.querySelector('#mv-plant').canActivateAR));
  await p.screenshot({ path: Q + `${tag}_02_plant.png` });
  // explore all plant structures via the dots
  for (const k of ['membrane','cytoplasm','nucleus','chromosomes','mitochondria','vacuole','wall','chloroplast']) {
    await p.evaluate(k => document.querySelector(`#mv-plant .hs[data-key=${k}] .dot`).click(), k);
  }
  await p.waitForTimeout(400);
  await p.screenshot({ path: Q + `${tag}_03_plant_chloroplast.png` });
  await p.click('#tab-animal');
  await p.waitForFunction(() => document.querySelector('#mv-animal').loaded, null, { timeout: 30000 });
  await still('#mv-animal');
  await p.waitForTimeout(1000);
  await p.screenshot({ path: Q + `${tag}_04_animal.png` });
  for (const k of ['membrane','cytoplasm','nucleus','chromosomes','vacuole','mitochondria']) {
    await p.evaluate(k => document.querySelector(`#mv-animal .hs[data-key=${k}] .dot`).click(), k);
  }
  // legend focus
  await p.click('.lg[data-key=membrane]');
  await p.waitForTimeout(1500);
  await p.screenshot({ path: Q + `${tag}_05_animal_legendfocus.png` });
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#legend').offsetTop - 200));
  await p.waitForTimeout(300);
  await p.screenshot({ path: Q + `${tag}_06_explored.png` });
  // Venn: one wrong placement (tap), then all right (mix of tap & drag)
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#vennCard').offsetTop - 70));
  await p.waitForTimeout(300);
  await p.screenshot({ path: Q + `${tag}_07_venn_empty.png` });
  const zoneOf = { 'الغشاء البلازمي': 'both', 'النواة': 'both', 'الكروموسومات': 'both', 'السيتوبلازم': 'both', 'الميتوكندريا': 'both', 'الفجوات العصارية': 'both', 'الجدار الخلوي': 'plant', 'البلاستيدات الخضراء': 'plant', 'فجوة عصارية كبيرة': 'plant', 'فجوات عصارية صغيرة': 'animal' };
  const chip = t => p.locator('#pool .chip', { hasText: new RegExp('^' + t + '$') });
  await chip('الفجوات العصارية').click();
  await p.locator('.zone[data-zone=plant]').click({ position: { x: 20, y: 10 } });
  await p.waitForTimeout(500);
  await p.screenshot({ path: Q + `${tag}_08_venn_wrong.png` });
  const r1 = await p.evaluate(() => document.querySelector('#vfb').innerText);
  console.log('wrong fb:', r1);
  let i = 0;
  for (const [t, z] of Object.entries(zoneOf)) {
    const c = chip(t);
    if (i % 2 === 0) { await c.click(); await p.locator(`.zone[data-zone=${z}] .zt`).click(); }
    else { // drag with mouse
      const bb = await c.boundingBox(); const zb = await p.locator(`.zone[data-zone=${z}] .zt`).boundingBox();
      await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down();
      await p.mouse.move(bb.x + bb.width / 2 + 20, bb.y + bb.height / 2 + 20, { steps: 4 });
      await p.mouse.move(zb.x + zb.width / 2, zb.y + zb.height / 2 + 4, { steps: 8 });
      await p.mouse.up();
    }
    i++;
    if (i === 4) { await p.waitForTimeout(200); await p.screenshot({ path: Q + `${tag}_09_venn_partial.png` }); }
  }
  await p.waitForTimeout(400);
  console.log('venn count:', await p.evaluate(() => document.querySelector('#vcount').innerText));
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#vennCard').offsetTop - 70));
  await p.screenshot({ path: Q + `${tag}_10_venn_done.png`, fullPage: false });
  // Comparison: first a weak attempt, then a good one
  const fill = async (vals) => { const tas = await p.locator('#cmpCard textarea').all(); for (let k = 0; k < tas.length; k++) await tas[k].fill(vals[k]); };
  await fill(['في الخليتين نواة', 'في الخليتين كروموسومات', 'للخليتين جدار خلوي', 'للخلية النباتية بلاستيدات خضراء', 'في الخليتين ميتوكندريا', 'الفجوة']);
  await p.click('#check');
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#cmpCard').offsetTop - 70));
  await p.waitForTimeout(300);
  await p.screenshot({ path: Q + `${tag}_11_cmp_partial.png` });
  await p.click('#hintBtn'); await p.click('#hintBtn');
  await fill(['في الخليتين نواة فيها كروموسومات', 'لكل من الخليتين غشاء بلازمي يحيط بها', 'السيتوبلازم موجود في الخليتين', 'الخلية النباتية لها جدار خلوي، أما الحيوانية فليس لها جدار', 'في الخلية النباتية بلاستيدات خضراء تصنع الغذاء، ولا توجد في الحيوانية', 'الفجوة العصارية في الخلية النباتية كبيرة، وفي الحيوانية صغيرة']);
  await p.click('#check');
  await p.waitForTimeout(300);
  const sum = await p.evaluate(() => document.querySelector('#cmpSum').innerText);
  console.log('cmp:', sum);
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#cmpCard').offsetTop - 70));
  await p.screenshot({ path: Q + `${tag}_12_cmp_success.png` });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(300);
  await p.screenshot({ path: Q + `${tag}_13_bottom.png` });
  console.log('steps done:', await p.evaluate(() => [...document.querySelectorAll('.steps li.done')].map(l => l.id).join(',')));
  console.log('hscroll:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
