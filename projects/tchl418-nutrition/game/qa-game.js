// اختبار شامل للعبة «صحني الملوّن» بمقاسين: يكمل المهمات الثلاث ويلتقط صورًا.
// التشغيل: node qa-game.js  (يتطلب خادمًا على المنفذ 8850 من مجلد site)
const { chromium } = require('playwright');
const path = require('path');
const OUT = __dirname;
const URL = 'http://localhost:8850/nutrition-g2/';

const sizes = [
  { tag: 'desktop', viewport: { width: 1280, height: 800 }, touch: false },
  { tag: 'mobile', viewport: { width: 390, height: 844 }, touch: true }
];

(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const sz of sizes) {
    const ctx = await browser.newContext({ viewport: sz.viewport, hasTouch: sz.touch, isMobile: sz.touch, deviceScaleFactor: sz.touch ? 2 : 1, locale: 'ar-BH' });
    const page = await ctx.newPage();
    const errors = [], failed = [], hscroll = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('requestfailed', r => failed.push(r.url() + ' ' + (r.failure() || {}).errorText));
    page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
    const shot = async (name, full) => { await page.waitForTimeout(350); await page.screenshot({ path: path.join(OUT, name), fullPage: !!full }); };
    const checkScroll = async (where) => {
      const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth, bw: document.body.scrollWidth }));
      if (r.sw > r.w || r.bw > r.w) hscroll.push(where + ' ' + JSON.stringify(r));
    };
    const tap = async (sel) => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); if (sz.touch) await el.tap(); else await el.click(); };
    const cdp = sz.touch ? await ctx.newCDPSession(page) : null;
    const drag = async (srcSel, dstSel) => {
      const s = page.locator(srcSel).first(), d = page.locator(dstSel).first();
      await s.scrollIntoViewIfNeeded();
      const a = await s.boundingBox(), b = await d.boundingBox();
      const x1 = a.x + a.width / 2, y1 = a.y + a.height / 2, x2 = b.x + b.width / 2, y2 = b.y + b.height / 2;
      if (cdp) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
        for (let i = 1; i <= 12; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / 12, y: y1 + (y2 - y1) * i / 12 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(450); // Chrome يتجاهل لمسة تأتي خلال أقل من ~300ms بعد سحب لمسي
      } else {
        await page.mouse.move(x1, y1); await page.mouse.down();
        await page.mouse.move(x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2, { steps: 8 });
        await page.mouse.move(x2, y2, { steps: 8 }); await page.mouse.up();
      }
      await page.waitForTimeout(120);
    };
    const fb = (id) => page.locator(id + ' .fb-text').innerText();

    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await checkScroll('home');
    await shot(sz.tag === 'desktop' ? 'home.png' : 'm-home.png');
    if (sz.tag === 'mobile') await shot('m-home-full.png', true);

    /* المهمة ١ */
    await tap('[data-go="plate"]');
    await checkScroll('plate-start');
    if (sz.tag === 'mobile') await shot('m-plate-start.png');
    const GROUP = { dates: 'fruit', apple: 'fruit', carrot: 'veg', broccoli: 'veg', bread: 'grain', rice: 'grain', fish: 'protein', egg: 'protein', laban: 'dairy', cheese: 'dairy' };
    // خطأ مقصود لاختبار الرسالة
    await tap('#tray [data-key="cheese"]');
    await tap('#scr-plate [data-zone="grain"]');
    const wrongMsg = await fb('#fbPlate');
    const keys = Object.keys(GROUP);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (i % 2 === 0) await drag('#tray [data-key="' + k + '"]', '#scr-plate [data-zone="' + GROUP[k] + '"]');
      else { await tap('#tray [data-key="' + k + '"]'); await tap('#scr-plate [data-zone="' + GROUP[k] + '"]'); }
      if (i === 5) { await page.evaluate(() => window.scrollTo(0, 0)); await checkScroll('plate-mid'); await shot(sz.tag === 'desktop' ? 'plate.png' : 'm-plate.png'); }
    }
    const left1 = await page.locator('#tray .food-card').count();
    const sumVisible = await page.locator('#plateSummary').isVisible();
    await page.waitForTimeout(2500);
    await checkScroll('plate-done');
    await shot(sz.tag === 'desktop' ? 'plate-summary.png' : 'm-plate-summary.png', sz.tag === 'mobile');
    await tap('#plateSummary [data-go="home"]');

    /* المهمة ٢ */
    await tap('[data-go="sugar"]');
    const ORDER = ['juice', 'water', 'soda', 'laban'], N = { juice: 5, water: 0, soda: 9, laban: 2 };
    // اختبار: سطر خاطئ ثم تحقق قبل القراءة
    await tap('#nlabel [data-row="size"]');
    let sugarShot = false;
    for (let i = 0; i < 4; i++) {
      const k = ORDER[i];
      await tap('#nlabel [data-row="sugar"]');
      for (let c = 0; c < N[k]; c++) {
        if (c % 2 === 0) await drag('#sugarBowl', '#glass'); else await tap('#sugarBowl');
      }
      if (k === 'soda') { await tap('#cubePlus'); await tap('#cubeCheck'); await tap('#cubeMinus'); }
      await tap('#cubeCheck');
      const msg = await fb('#fbSugar');
      if (!/صحيح/.test(msg)) throw new Error(sz.tag + ' sugar check failed for ' + k + ': ' + msg);
      if (k === 'juice' && !sugarShot) { sugarShot = true; await page.evaluate(() => window.scrollTo(0, 0)); await checkScroll('sugar'); await shot(sz.tag === 'desktop' ? 'sugar.png' : 'm-sugar.png', sz.tag === 'mobile'); }
      if (k === 'laban') await shot(sz.tag === 'desktop' ? 'sugar-laban.png' : 'm-sugar-laban.png', sz.tag === 'mobile');
      await tap('#fbSugar .fb-actions .btn');
    }
    // الترتيب: خطأ ثم صحيح
    await tap('#rankPool [data-k="soda"]'); await tap('#rankPool [data-k="water"]'); await tap('#rankPool [data-k="laban"]'); await tap('#rankPool [data-k="juice"]');
    await tap('#rankCheck');
    await tap('#rankReset');
    await drag('#rankPool [data-k="water"]', '#rankSlots [data-slot="0"]');
    await tap('#rankPool [data-k="laban"]');
    await drag('#rankPool [data-k="juice"]', '#rankSlots [data-slot="2"]');
    await tap('#rankPool [data-k="soda"]');
    await tap('#rankCheck');
    await checkScroll('rank');
    await shot(sz.tag === 'desktop' ? 'sugar-rank.png' : 'm-sugar-rank.png', sz.tag === 'mobile');
    if (!/ترتيب صحيح/.test(await fb('#fbRank'))) throw new Error('rank failed: ' + await fb('#fbRank'));
    await tap('#fbRank .fb-actions .btn');
    await tap('#bestPick [data-k="juice"]');
    await tap('#bestPick [data-k="water"]');
    await page.waitForTimeout(600);
    await checkScroll('best');
    await shot(sz.tag === 'desktop' ? 'sugar-best.png' : 'm-sugar-best.png', sz.tag === 'mobile');
    await tap('#sugarDone [data-go="home"]');

    /* المهمة ٣ */
    await tap('[data-go="lunch"]');
    await page.waitForSelector('#dlgWash[open]');
    await checkScroll('wash');
    await shot(sz.tag === 'desktop' ? 'safety-wash.png' : 'm-safety-wash.png');
    await tap('#washStart');
    await page.waitForTimeout(8000);
    await shot(sz.tag === 'desktop' ? 'safety-wash-timer.png' : 'm-safety-wash-timer.png');
    await page.waitForFunction(() => !document.querySelector('#washDone').disabled, null, { timeout: 20000 });
    await tap('#washDone');
    await tap('#pantry [data-k="chips"]');
    const swapMsg = await fb('#fbLunch');
    await tap('#fbLunch .fb-actions .btn'); // بدّل الآن: خيار
    await drag('#pantry [data-k="bread"]', '#lunchbox');
    await tap('#pantry [data-k="cheese"]');
    await drag('#pantry [data-k="soda"]', '#lunchbox');
    await page.evaluate(() => window.scrollTo(0, 0));
    await checkScroll('lunch');
    await shot(sz.tag === 'desktop' ? 'lunchbox.png' : 'm-lunchbox.png', sz.tag === 'mobile');
    await tap('#fbLunch .fb-actions .btn'); // ماء بدل المشروب الغازي
    // استبدال الخيار بالعنب لإظهار تنبيه السلامة الثاني
    await tap('#lbSlots [data-slot="0"]');
    await tap('#pantry [data-k="grapes"]');
    await page.waitForSelector('#dlgShare[open]');
    await tap('#shareOpts [data-ok="0"]');
    await checkScroll('share');
    await shot(sz.tag === 'desktop' ? 'safety-share.png' : 'm-safety-share.png');
    await tap('#shareOpts [data-ok="1"]');
    await tap('#shareDone');
    const closeEnabled = await page.locator('#lunchClose').isEnabled();
    const meter = await page.locator('#meterVal').innerText();
    await tap('#lunchClose');
    await page.waitForTimeout(700);
    await shot(sz.tag === 'desktop' ? 'lunchbox-done.png' : 'm-lunchbox-done.png', sz.tag === 'mobile');
    const winMsg = await fb('#fbLunch');

    /* النهاية */
    await tap('#fbLunch .fb-actions .btn'); // شهادتي
    await page.waitForSelector('#scr-finish:not([hidden])');
    await tap('#days .day');
    await page.waitForTimeout(3500);
    await checkScroll('finish');
    await page.evaluate(() => window.scrollTo(0, 0));
    await shot(sz.tag === 'desktop' ? 'certificate.png' : 'm-certificate.png', sz.tag === 'mobile');
    const stars = await page.locator('#starsNow').innerText();
    if (sz.tag === 'desktop') {
      await page.emulateMedia({ media: 'print' });
      await shot('certificate-print-preview.png', true);
      await page.pdf({ path: path.join(OUT, 'certificate-print.pdf'), landscape: true, format: 'A4', printBackground: true });
      await page.emulateMedia({ media: 'screen' });
    }

    /* لوحة المفاتيح فقط: المهمة ١ من البداية */
    await tap('#btnHome');
    await page.locator('[data-go="plate"]').focus();
    await page.keyboard.press('Enter');
    let kbOK = true;
    for (const k of keys) {
      await page.locator('#tray [data-key="' + k + '"]').focus();
      await page.keyboard.press('Enter');
      await page.locator('#scr-plate [data-zone="' + GROUP[k] + '"]').focus();
      await page.keyboard.press(' ');
    }
    kbOK = (await page.locator('#tray .food-card').count()) === 0 && await page.locator('#plateSummary').isVisible();
    // ترتيب التنقل بمفتاح Tab في الرئيسية
    await tap('#btnHome');
    const tabOrder = [];
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    for (let i = 0; i < 9; i++) { await page.keyboard.press('Tab'); tabOrder.push(await page.evaluate(() => { const a = document.activeElement; return a.id || a.getAttribute('data-go') || a.className || a.tagName; })); }

    /* أصغر هدف لمس */
    const small = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('button, input, a').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width && r.height && (r.width < 44 || r.height < 44) && !el.classList.contains('skip')) out.push((el.id || el.className) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      });
      return out;
    });

    report.push({ size: sz.tag, errors, failed, hscroll, wrongMsg, left1, sumVisible, swapMsg, closeEnabled, meter, winMsg, stars, kbOK, tabOrder, smallTargets: small });
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 2));
})().catch(e => { console.error('QA FAILED', e); process.exit(1); });
