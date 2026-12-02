// Playwright QA for the diagnostic pre-test (cells/test/)
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/cells/test/';
const OUT = '/home/user/work/tcit419/qa/test/';
const RIGHT = ["الخلية", "الخلية أصغر جزء في المخلوق الحي يستطيع القيام بعمليات الحياة", "جميع المخلوقات الحية تتكون من خلية أو أكثر", "التركيب والوظيفة في جميع المخلوقات الحية", "من خلايا الجلد الحية المجاورة للجرح", "المجهر", "معظم الخلايا صغيرة جدًا لا تُرى بالعين المجردة", "يتكون جسمه من أكثر من خلية", "البكتيريا", "تقوم بجميع أنشطة الحياة", "النسيج", "العضو", "خلية ← نسيج ← عضو ← جهاز ← مخلوق حي", "جهازًا حيويًّا", "المعدة", "البناء الضوئي", "ضوء الشمس والماء وثاني أكسيد الكربون", "لم تستطع صنع غذائها لغياب ضوء الشمس", "أكل نباتات أو حيوانات أخرى", "يحصل على الطاقة من أكل النباتات"];

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const sizes = [{ tag: 'm', w: 390, h: 844 }, { tag: 'd', w: 1280, h: 800 }];
  // pupils: which questions answered correctly
  const pupils = [
    { id: 'allwrong', name: 'سلمان', right: () => false, expect: { score: 0, path: 'low' } },
    { id: 'half', name: 'مريم', right: k => k < 10, expect: { score: 50, path: 'mid' } },
    { id: 'allright', name: '', right: () => true, expect: { score: 100, path: 'high' } },
  ];
  const summary = [];
  for (const sz of sizes) {
    for (const p of pupils) {
      const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, deviceScaleFactor: sz.tag === 'm' ? 2 : 1 });
      const page = await ctx.newPage();
      page.on('console', m => { if (m.type() === 'error') errors.push(`[${sz.tag}/${p.id}] console: ${m.text()}`); });
      page.on('pageerror', e => errors.push(`[${sz.tag}/${p.id}] pageerror: ${e.message}`));
      page.on('requestfailed', r => errors.push(`[${sz.tag}/${p.id}] reqfail: ${r.url()} ${r.failure() && r.failure().errorText}`));
      await page.goto(URL, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      if (p.id === 'allwrong') await page.screenshot({ path: `${OUT}${sz.tag}-01-intro.png`, fullPage: true });
      if (p.name) await page.fill('#nm', p.name);
      await page.click('#start');
      for (let k = 0; k < 20; k++) {
        await page.waitForSelector('#qt');
        const opts = page.locator('.opt');
        const texts = await opts.allTextContents();
        // strip the letter marker (first char)
        const clean = texts.map(t => t.slice(1));
        let idx = clean.indexOf(RIGHT[k]);
        if (idx < 0) throw new Error(`Q${k + 1}: right option not found in ${JSON.stringify(clean)}`);
        if (!p.right(k)) idx = (idx + 1) % 4;
        await opts.nth(idx).click();
        if (p.id === 'half' && k === 12) {
          await page.waitForTimeout(450); await page.screenshot({ path: `${OUT}${sz.tag}-02-question13.png`, fullPage: true });
        }
        // no right/wrong classes must appear during the test
        const leak = await page.locator('.opt.right, .opt.wrong, .fb').count();
        if (leak) errors.push(`[${sz.tag}/${p.id}] answer leak on Q${k + 1}`);
        await page.click('#next');
      }
      // confirm screen
      await page.waitForSelector('#send');
      if (p.id === 'half') {
        // go back from confirm to Q5 via navigator, change answer, come back
        await page.click('[data-go="4"]');
        await page.waitForSelector('#qt');
        const before = await page.locator('.opt.sel').textContent();
        const opts = page.locator('.opt');
        const clean = (await opts.allTextContents()).map(t => t.slice(1));
        await opts.nth((clean.indexOf(RIGHT[4]) + 2) % 4).click(); // wrong
        await opts.nth(clean.indexOf(RIGHT[4])).click(); // back to right
        const after = await page.locator('.opt.sel').textContent();
        if (before !== after) errors.push(`[${sz.tag}/half] change-answer roundtrip failed`);
        await page.click('[data-go="19"]');
        await page.click('#next');
        await page.waitForSelector('#send');
        await page.waitForTimeout(450); await page.screenshot({ path: `${OUT}${sz.tag}-03-confirm.png`, fullPage: true });
      }
      await page.click('#send');
      await page.waitForSelector('#decision');
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}${sz.tag}-result-${p.id}.png`, fullPage: true });
      const res = await page.evaluate(() => ({
        rec: document.querySelector('.path.rec')?.dataset.path,
        href: document.querySelector('.path.rec a')?.getAttribute('href'),
        why: document.querySelector('.why')?.textContent,
        stored: (() => { try { return JSON.parse(localStorage.getItem('cellsLesson.pretest')); } catch (e) { return null } })(),
        rows: [...document.querySelectorAll('tr[data-skill]')].map(r => r.dataset.skill + ':' + r.querySelector('td.n').childNodes[0].textContent.trim() + ':' + r.querySelector('.st').textContent),
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      }));
      if (res.stored?.score !== p.expect.score) errors.push(`[${sz.tag}/${p.id}] score ${res.stored?.score} != ${p.expect.score}`);
      if (res.rec !== p.expect.path) errors.push(`[${sz.tag}/${p.id}] path ${res.rec} != ${p.expect.path}`);
      if (res.overflowX) errors.push(`[${sz.tag}/${p.id}] horizontal overflow on result`);
      summary.push({ size: sz.tag, pupil: p.id, score: res.stored?.score, path: res.rec, href: res.href, rows: res.rows, why: res.why });
      // review screen
      await page.click('#review');
      await page.waitForSelector('.tabs');
      await page.waitForTimeout(450); await page.screenshot({ path: `${OUT}${sz.tag}-review-${p.id}.png`, fullPage: p.id !== 'allwrong' });
      if (p.id === 'half') {
        await page.click('[data-f="all"]');
        const n = await page.locator('.rv').count();
        if (n !== 20) errors.push(`[${sz.tag}/half] review all shows ${n}`);
        await page.click('[data-f="wrong"]');
        const w = await page.locator('.rv').count();
        if (w !== 10) errors.push(`[${sz.tag}/half] review wrong shows ${w}`);
      }
      await page.click('#toRes');
      await page.waitForSelector('#decision');
      // revisit intro: greeting from localStorage
      if (p.id === 'half') {
        await page.reload({ waitUntil: 'networkidle' });
        await page.waitForTimeout(450); await page.screenshot({ path: `${OUT}${sz.tag}-04-intro-returning.png`, fullPage: false });
      }
      await ctx.close();
    }
  }
  // boundary logic check on the decision rule, through the real UI (mobile)
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const bounds = [];
  for (const nRight of [4, 5, 15, 16]) {
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.click('#start');
    for (let k = 0; k < 20; k++) {
      await page.waitForSelector('#qt');
      const opts = page.locator('.opt');
      const clean = (await opts.allTextContents()).map(t => t.slice(1));
      let idx = clean.indexOf(RIGHT[k]); if (k >= nRight) idx = (idx + 1) % 4;
      await opts.nth(idx).click();
      await page.click('#next');
    }
    await page.click('#send');
    await page.waitForSelector('#decision');
    const r = await page.evaluate(() => [JSON.parse(localStorage.getItem('cellsLesson.pretest')).score, document.querySelector('.path.rec').dataset.path]);
    bounds.push(`${nRight} right -> ${r[0]} -> ${r[1]}`);
  }
  // skip test: unanswered counts as wrong
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.click('#start');
  await page.click('[data-go="19"]');
  await page.click('#next');
  await page.waitForSelector('#send');
  await page.waitForTimeout(450); await page.screenshot({ path: `${OUT}m-05-confirm-unanswered.png`, fullPage: true });
  await page.click('#send');
  await page.waitForSelector('#decision');
  bounds.push('skip all -> ' + await page.evaluate(() => JSON.parse(localStorage.getItem('cellsLesson.pretest')).score));
  await ctx.close();
  await browser.close();
  console.log(JSON.stringify({ errors, bounds, summary }, null, 1));
})().catch(e => { console.error('FATAL', e); process.exit(1); });
