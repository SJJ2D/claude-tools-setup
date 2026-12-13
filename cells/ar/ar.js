// واجهة الهدف التعليمي: الخليتان على مكتبي
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cellsAR.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cellsAR.' + k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ } }
  };

  // ---------------- التراكيب (من الكتاب ص 20-23) ----------------
  // الرقم واللون نفسهما للتركيب نفسه في النموذجين
  const S = {
    membrane: { n: 1, c: '#f3a712', dark: true, name: 'الغشاء البلازمي' },
    cytoplasm: { n: 2, c: '#f4e3a1', dark: true, name: 'السيتوبلازم', fn: 'مادة هلامية معظمها ماء، تقع بين النواة والغشاء البلازمي، وفيها أجزاء الخلية الداخلية.' },
    nucleus: { n: 3, c: '#7b4fc9', name: 'النواة', fn: 'لمعظم الخلايا نواة تعمل مركزَ تحكم فيها؛ تنظم تفاعلاتها الكيميائية، وتخزن المعلومات اللازمة لانقسامها.' },
    chromosomes: { n: 4, c: '#d6246e', name: 'الكروموسومات', fn: 'أشرطة طويلة داخل النواة، تحمل المعلومات الوراثية.' },
    mitochondria: { n: 5, c: '#ea5a2a', name: 'الميتوكندريا', fn: 'مصدر طاقة الخلية؛ أجسام عصوية تحوّل الطاقة الكيميائية في الغذاء إلى طاقة تستعملها الخلية، بعملية التنفس الهوائي.' },
    vacuole: { n: 6, c: '#45aee8', dark: true },
    wall: { n: 7, c: '#9cc23a', dark: true, name: 'الجدار الخلوي', fn: 'طبقة صلبة تحيط بالغشاء البلازمي، تدعم الخلية النباتية وتكسبها شكلها وتحميها من الظروف البيئية.' },
    chloroplast: { n: 8, c: '#2f9e44', name: 'البلاستيدات الخضراء', fn: 'فيها الكلوروفيل الذي يمتص ضوء الشمس لصنع الغذاء بعملية البناء الضوئي، ويكسب النبات لونه الأخضر.' },
  };
  const MODELS = {
    plant: {
      title: 'الخلية النباتية',
      names: { vacuole: 'الفجوة العصارية الكبيرة' },
      fns: {
        membrane: 'يحيط بالخلية تحت الجدار الخلوي، ويتحكم في دخول المواد إليها وخروجها منها.',
        vacuole: 'تشبه البالون، تخزن الماء والغذاء وبعض الفضلات. وهي في الخلية النباتية كبيرة.',
      },
      // مواضع النقاط بالمتر في إحداثيات النموذج (من سكربت البناء)
      hs: {
        membrane: { p: [-0.065, 0.0614, 0], n: [0, 0, 1] },
        cytoplasm: { p: [-0.035, -0.0016, 0.03], n: [0, 1, 0] },
        nucleus: { p: [-0.1, 0.0213, -0.0045], n: [0, 0.9, -0.43] },
        chromosomes: { p: [-0.0846, -0.0166, 0.0018], n: [0, 1, 0] },
        mitochondria: { p: [0.012, 0, 0.062], n: [0, 1, 0] },
        vacuole: { p: [0.04, 0, 0.012], n: [0, 1, 0] },
        wall: { p: [0.06, 0.075, -0.05], n: [0, 1, 0] },
        chloroplast: { p: [0.062, 0, 0.059], n: [0, 1, 0] },
      },
    },
    animal: {
      title: 'الخلية الحيوانية',
      names: { vacuole: 'الفجوات العصارية الصغيرة' },
      fns: {
        membrane: 'يحيط بالخلية ويعطيها شكلها، ويتحكم في دخول المواد إليها وخروجها منها. لا يحيط به جدار خلوي.',
        vacuole: 'تشبه البالون، تخزن الماء والغذاء وبعض الفضلات. وهي في الخلية الحيوانية صغيرة.',
      },
      hs: {
        membrane: { p: [0.0208, 0.0663, -0.0457], n: [0, 1, 0] },
        cytoplasm: { p: [0.03, -0.0016, 0.035], n: [0, 1, 0] },
        nucleus: { p: [-0.024, 0.023, -0.006], n: [0, 0.9, -0.43] },
        chromosomes: { p: [-0.0147, -0.0119, 0.0047], n: [0, 1, 0] },
        mitochondria: { p: [-0.072, 0, 0.045], n: [0, 1, 0] },
        vacuole: { p: [0.088, 0, 0.038], n: [0, 1, 0] },
      },
    },
  };
  const ORDER = ['membrane', 'cytoplasm', 'nucleus', 'chromosomes', 'mitochondria', 'vacuole', 'wall', 'chloroplast'];
  const nameOf = (m, k) => (MODELS[m].names[k] || S[k].name);
  const fnOf = (m, k) => (MODELS[m].fns[k] || S[k].fn);
  const keysOf = m => ORDER.filter(k => MODELS[m].hs[k]);

  // ---------------- المسرح: الخليتان معًا في مشهد واحد (CellHub) ----------------
  // على الشاشة يدير التلميذ الخليتين معًا ويضغط أرقامهما، وبزر واحد يضعهما معًا على مكتبه بالواقع المعزز
  const seen = store.get('seen', { plant: [], animal: [] });
  let current = 'plant', hub = null, active = null;
  const viewer = $('#viewer');
  const spotsOf = m => keysOf(m).map(k => ({ key: k, n: S[k].n, c: S[k].c, dark: !!S[k].dark, p: MODELS[m].hs[k].p, nrm: MODELS[m].hs[k].n,
    label: `${S[k].n}: ${nameOf(m, k)}، في ${MODELS[m].title}` }));

  function marks() {
    if (!hub) return;
    for (const m of ['plant', 'animal']) {
      keysOf(m).forEach(k => {
        const e = hub.spot(m, k).el;
        e.classList.toggle('seen', seen[m].includes(k));
        e.classList.toggle('on', !!active && active.m === m && active.k === k);
      });
      const it = hub.item(m);
      it.lbl.classList.toggle('on', m === current);
      it.lbl.classList.toggle('seen', keysOf(m).every(k => seen[m].includes(k)));
      it.lbl.setAttribute('aria-pressed', String(m === current));
    }
  }

  function renderLegend() {
    const L = $('#legend'); L.innerHTML = '';
    L.setAttribute('aria-labelledby', 'tab-' + current);
    keysOf(current).forEach(k => {
      const s = S[k];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lg' + (seen[current].includes(k) ? ' seen' : '') + (active && active.m === current && active.k === k ? ' on' : '');
      b.dataset.key = k; b.style.setProperty('--c', s.c);
      b.innerHTML = `<span class="num${s.dark ? ' dark' : ''}">${s.n}</span>${nameOf(current, k)}`;
      b.addEventListener('click', () => select(current, k, true));
      L.appendChild(b);
    });
  }

  function select(m, k, fromLegend) {
    if (!hub) return;
    if (m !== current) showModel(m, true);
    const s = S[k];
    active = { m, k };
    hub.showCard(`<button class="x" type="button" aria-label="إغلاق">×</button><h3><span class="num${s.dark ? ' dark' : ''}">${s.n}</span>${nameOf(m, k)}<small class="of">${MODELS[m].title}</small></h3><p>${fnOf(m, k)}</p>`, s.c);
    if (fromLegend) hub.focus(m);   // من مفتاح الألوان: نقرّب الخلية كي يظهر رقمها
    if (!seen[m].includes(k)) { seen[m].push(k); store.set('seen', seen); }
    $$('.lg').forEach(h => { h.classList.toggle('on', h.dataset.key === k); if (seen[current].includes(h.dataset.key)) h.classList.add('seen'); });
    marks(); updateExplore();
  }
  function closeInfo() {
    active = null;
    if (hub) hub.hideCard();
    $$('.lg').forEach(h => h.classList.remove('on'));
    marks();
  }

  function updateExplore() {
    const done = {}, cnt = {};
    for (const m of ['plant', 'animal']) {
      const tot = keysOf(m).length, n = seen[m].filter(k => MODELS[m].hs[k]).length;
      done[m] = n >= tot; cnt[m] = `${n}/${tot}`;
      $('#cnt-' + m).textContent = done[m] ? 'اكتمل الاستكشاف' : `استكشفت ${n} من ${tot}`;
      $('#tab-' + m).classList.toggle('all', done[m]);
    }
    $('#st1').classList.toggle('done', done.plant);
    $('#st2').classList.toggle('done', done.animal);
    if (hub) hub.status(`النباتية ${cnt.plant} · الحيوانية ${cnt.animal}`);
    const msg = $('#exploreMsg');
    if (done.plant && done.animal) {
      msg.className = 'fb ok explore-msg';
      msg.innerHTML = 'أحسنت! استكشفت الخليتين كلتيهما. هل لاحظت أن الرقمين 7 و8 لا يظهران في الخلية الحيوانية؟ انتقل الآن إلى <a href="#vennCard">شكل فن</a>.';
      if (hub && !store.get('bothToast', false) && hub.mode()) { store.set('bothToast', true); hub.toast('أحسنت! استكشفت الخليتين. هل لاحظت أن الرقمين 7 و8 لا يظهران في الخلية الحيوانية؟'); }
    } else if (done.plant && current === 'plant') {
      msg.className = 'note explore-msg';
      msg.textContent = 'ممتاز! استكشفت كل أجزاء الخلية النباتية. اضغط الآن على أرقام الخلية الحيوانية وقارن.';
    } else if (done.animal && current === 'animal' && !done.plant) {
      msg.className = 'note explore-msg';
      msg.textContent = 'ممتاز! استكشفت الخلية الحيوانية. عد إلى الخلية النباتية وأكمل أجزاءها.';
    }
  }

  function showModel(m, keepCamera) {
    if (m !== current) { if (active) closeInfo(); current = m; }
    for (const k of ['plant', 'animal']) $('#tab-' + k).setAttribute('aria-selected', String(k === m));
    if (hub && !keepCamera) hub.focus(m);
    renderLegend(); updateExplore(); marks();
  }
  $$('.tab').forEach(t => t.addEventListener('click', () => showModel(t.dataset.model)));
  $('#resetView').addEventListener('click', () => { closeInfo(); if (hub) hub.overview(); });
  $('#arBtn').addEventListener('click', () => { if (hub) hub.startAR(); });

  // هل يدعم الجهاز الواقع المعزز؟ إن لم يدعمه نعرض رمز QR وطريقة الاستكشاف على الشاشة
  let qrDone = false;
  function arCheck(kind) {
    if (kind) { $('#arBtn').hidden = false; $('#desk').classList.remove('on'); $('.arline').hidden = false; return; }
    $('#arBtn').hidden = true; $('#desk').classList.add('on'); $('#how').open = true;
    // جوال أو جهاز لوحي بلا واقع معزز: لا زر أخضر ولا فأرة، فلا نعرض رمز QR ولا تعليمات الحاسوب
    if (window.matchMedia && matchMedia('(pointer: coarse)').matches) {
      $('.arline').hidden = true;
      $('#qr').style.display = 'none';
      $('.howsteps').hidden = true;
      $('#desk p').textContent = 'جهازك لا يدعم الواقع المعزز، فاستكشف الخليتين هنا على الشاشة: اسحبهما بإصبعك يمينًا ويسارًا لتدويرهما، وباعد بين إصبعيك لتكبيرهما.';
      return;
    }
    if (!qrDone && window.qrcode) {
      qrDone = true;
      try {
        const q = qrcode(0, 'M'); q.addData(location.href.split('#')[0]); q.make();
        const cv = $('#qr'), ctx = cv.getContext('2d'), n = q.getModuleCount(), sz = cv.width, cell = sz / (n + 2);
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, sz, sz); ctx.fillStyle = '#1a202c';
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(Math.floor((c + 1) * cell), Math.floor((r + 1) * cell), Math.ceil(cell), Math.ceil(cell));
      } catch (e) { $('#qr').style.display = 'none'; }
    }
  }
  function viewerFail() {
    $('#loadbar').classList.add('hide');
    const w = $('#vwait'); w.hidden = false;
    w.textContent = 'تعذّر تحميل الخليتين. تأكد من اتصالك بالإنترنت، ثم أعد تحميل الصفحة.';
  }

  function boot() {
    const T = window.THREE;
    if (!T || !T.GLTFLoader || !window.CellHub) { viewerFail(); return; }
    const loader = new T.GLTFLoader(), prog = { plant: 0, animal: 0 }, bar = $('#loadbar i');
    const load = m => new Promise((ok, no) => loader.load(`models/${m}_cell.glb`, g => ok(g.scene), e => {
      if (e && e.total) { prog[m] = e.loaded / e.total; bar.style.width = ((prog.plant + prog.animal) * 50) + '%'; }
    }, no));
    Promise.all([load('plant'), load('animal')]).then(([plant, animal]) => {
      $('#loadbar').classList.add('hide'); $('#vwait').hidden = true;
      hub = CellHub.create({
        THREE: T, container: viewer, pbr: true, exposure: 1.02, fov: 30, theta: -12, phi: 50, gap: 0.05, labelPos: 'front',
        name: 'Cells_on_my_desk', arTitle: 'الخليتان على مكتبي', accent: '#2f855a', cardClass: 'info', usdz: 'models/cells_hub.usdz',
        alt: 'نموذجان ثلاثيا الأبعاد جنبًا إلى جنب: الخلية النباتية على اليمين والخلية الحيوانية على اليسار، قُطع جزء من أعلى كل منهما لتظهر تراكيبها الداخلية. على كل تركيب رقم يُضغط لمعرفة اسمه ووظيفته.',
        items: [
          { key: 'plant', title: MODELS.plant.title, color: '#2f9e44', object: plant, spots: spotsOf('plant') },
          { key: 'animal', title: MODELS.animal.title, color: '#dd6b20', object: animal, spots: spotsOf('animal') }
        ],
        strings: {
          find: 'وجّه الكاميرا إلى سطح مكتبك، وحرّك الجهاز ببطء حتى تظهر الدائرة، ثم اضغط على الشاشة لتضع الخليتين.',
          placed: 'الخليتان على مكتبك الآن. دُر حولهما واقترب منهما، واضغط على أرقام الأجزاء. اسحب بإصبع واحد لتدويرهما، وباعد بين إصبعيك لتكبيرهما.',
          fail: 'تعذّر تشغيل الواقع المعزز على هذا الجهاز، فاستكشف الخليتين هنا على الشاشة.',
          ql: 'تعذّر تتبّع المكان على هذا الجهاز، فسأفتح عارض أبل لتضع الخليتين على مكتبك.'
        },
        toast: msg => toast(`<div class="fb ok">${msg}</div>`, 6000),
        on: {
          spot: (m, k) => select(m, k, false),
          item: m => { showModel(m); },
          empty: () => closeInfo(),
          cardclose: () => closeInfo(),
          arfail: () => { $('#arFail').style.display = 'block'; },
          noar: () => { $('#how').open = true; $('#how').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
        }
      });
      marks(); renderLegend(); updateExplore();
      hub.arSupport.then(arCheck);
      window.__cells = { hub, select, showModel, seen: () => seen };
    }, viewerFail);
  }

  if (store.get('quizPassed', false)) $('#st5').classList.add('done');
  renderLegend(); updateExplore();
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);

  // ---------------- المؤقت (اختياري) ----------------
  const LIMIT = 15 * 60 * 1000;
  let t0 = store.get('t0', null), tick = null;
  const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function runTimer() {
    const T = $('#timer'), txt = $('#timerTxt');
    T.classList.add('on'); document.body.classList.add('timing');
    $('#timerBtn').textContent = 'أعد المؤقت من البداية';
    clearInterval(tick);
    const upd = () => {
      const left = LIMIT - (Date.now() - t0);
      if (left <= 0) {
        txt.textContent = 'انتهى الوقت'; T.classList.add('late');
        $('#timerHint').textContent = 'انتهت الدقائق الخمس عشرة. لا تقلق، أكمل عملك بهدوء.';
        clearInterval(tick);
      } else { txt.textContent = fmt(left); T.classList.remove('late'); }
    };
    upd(); tick = setInterval(upd, 1000);
  }
  $('#timerBtn').addEventListener('click', () => {
    t0 = Date.now(); store.set('t0', t0);
    $('#timerHint').textContent = 'بدأ المؤقت. خذ وقتك في الاستكشاف، ثم انتقل إلى المقارنة.';
    runTimer();
  });
  if (t0 && Date.now() - t0 < LIMIT * 3) runTimer(); else t0 = null;

  // ---------------- شكل فن ----------------
  const CARDS = [
    { id: 'memb', t: 'الغشاء البلازمي', z: 'both', ok: 'صحيح. لكل خلية غشاء بلازمي يحيط بها.', bad: { plant: 'ليس صحيحًا. الخلية الحيوانية لها غشاء بلازمي أيضًا، وهو الذي يحيط بها.', animal: 'ليس صحيحًا. الخلية النباتية لها غشاء بلازمي أيضًا، يقع تحت الجدار الخلوي مباشرة.' } },
    { id: 'nuc', t: 'النواة', z: 'both', ok: 'صحيح. في كل من الخليتين نواة، وهي مركز التحكم.', bad: { any: 'انظر إلى النموذجين مرة أخرى: النواة (الرقم 3) موجودة في الخليتين.' } },
    { id: 'chr', t: 'الكروموسومات', z: 'both', ok: 'صحيح. الكروموسومات داخل النواة في الخليتين.', bad: { any: 'الكروموسومات توجد داخل النواة، والنواة موجودة في الخليتين.' } },
    { id: 'cyt', t: 'السيتوبلازم', z: 'both', ok: 'صحيح. السيتوبلازم يملأ الخليتين، وفيه أجزاؤهما الداخلية.', bad: { any: 'السيتوبلازم (الرقم 2) موجود في الخليتين، وفيه أجزاء الخلية.' } },
    { id: 'mit', t: 'الميتوكندريا', z: 'both', ok: 'صحيح. في الخليتين ميتوكندريا، فكلتاهما تحتاج إلى الطاقة.', bad: { plant: 'الخلية الحيوانية فيها ميتوكندريا أيضًا. ابحث عن الرقم 5 في النموذج الحيواني.', animal: 'الخلية النباتية فيها ميتوكندريا أيضًا، فهي تحتاج إلى الطاقة. ابحث عن الرقم 5 في النموذج النباتي.' } },
    { id: 'vac', t: 'الفجوات العصارية', z: 'both', ok: 'صحيح. في الخليتين فجوات عصارية، لكنها تختلف في الحجم.', bad: { plant: 'انتبه! الخلية الحيوانية فيها فجوات عصارية أيضًا، لكنها صغيرة. ابحث عن الرقم 6 في النموذج الحيواني.', animal: 'الخلية النباتية فيها فجوة عصارية أيضًا، بل هي كبيرة.' } },
    { id: 'wall', t: 'الجدار الخلوي', z: 'plant', ok: 'صحيح. الجدار الخلوي في الخلية النباتية فقط.', bad: { both: 'الخلية الحيوانية ليس لها جدار خلوي؛ يحيط بها الغشاء البلازمي فقط.', animal: 'الجدار الخلوي يوجد في الخلية النباتية، لا في الحيوانية.' } },
    { id: 'chl', t: 'البلاستيدات الخضراء', z: 'plant', ok: 'صحيح. البلاستيدات الخضراء في الخلية النباتية فقط، وبها تصنع الخلية غذاءها.', bad: { any: 'الخلية الحيوانية لا تصنع غذاءها، وليس فيها بلاستيدات خضراء.' } },
    { id: 'bigv', t: 'فجوة عصارية كبيرة', z: 'plant', ok: 'صحيح. الفجوة العصارية الكبيرة تميّز الخلية النباتية.', bad: { any: 'الفجوات في الخلية الحيوانية صغيرة. أما الفجوة الكبيرة ففي الخلية النباتية فقط.' } },
    { id: 'smallv', t: 'فجوات عصارية صغيرة', z: 'animal', ok: 'صحيح. فجوات الخلية الحيوانية صغيرة، أما الخلية النباتية ففيها فجوة عصارية كبيرة.', bad: { any: 'الفجوات الصغيرة صفة الخلية الحيوانية، أما الخلية النباتية فتتميز بفجوة عصارية كبيرة. انظر إلى الرقم 6 في النموذجين.' } },
  ];
  const ZONE_NAME = { plant: 'نباتية فقط', both: 'مشتركة', animal: 'حيوانية فقط' };
  let placed = store.get('venn', {}), errors = 0, selChip = null;
  const pool = $('#pool');

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function buildVenn() {
    pool.innerHTML = ''; $$('.zc').forEach(z => z.innerHTML = '');
    shuffle(CARDS.slice()).forEach(c => {
      const ch = document.createElement('span');
      ch.className = 'chip'; ch.textContent = c.t; ch.dataset.id = c.id;
      ch.setAttribute('role', 'button'); ch.tabIndex = 0;
      if (placed[c.id]) { ch.classList.add('good'); $(`.zone[data-zone=${c.z}] .zc`).appendChild(ch); }
      else { pool.appendChild(ch); bindChip(ch); }
    });
    vProgress();
  }
  function setSel(ch) {
    if (selChip) selChip.classList.remove('sel');
    selChip = ch && ch !== selChip ? ch : null;
    if (selChip) selChip.classList.add('sel');
    $$('.zone').forEach(z => z.classList.toggle('target', !!selChip));
  }
  function bindChip(ch) {
    let sx = 0, sy = 0, drag = false, ghost = null, pid = null;
    ch.addEventListener('pointerdown', e => {
      if (ch.classList.contains('good')) return;
      sx = e.clientX; sy = e.clientY; drag = false; pid = e.pointerId;
      ch.setPointerCapture(pid);
    });
    ch.addEventListener('pointermove', e => {
      if (pid === null || e.pointerId !== pid) return;
      if (!drag && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
        drag = true; setSel(null);
        ghost = ch.cloneNode(true); ghost.classList.add('ghost', 'sel'); document.body.appendChild(ghost);
        ch.style.opacity = '.35';
      }
      if (drag) {
        ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
        const z = zoneAt(e.clientX, e.clientY);
        $$('.zone').forEach(x => x.classList.toggle('drop', x === z));
      }
    });
    const end = e => {
      if (pid === null) return;
      pid = null;
      if (drag) {
        const z = zoneAt(e.clientX, e.clientY);
        ghost && ghost.remove(); ghost = null; ch.style.opacity = '';
        $$('.zone').forEach(x => x.classList.remove('drop'));
        if (z) place(ch, z.dataset.zone);
      } else setSel(ch);
      drag = false;
    };
    ch.addEventListener('pointerup', end);
    ch.addEventListener('pointercancel', e => { if (ghost) { ghost.remove(); ghost = null; ch.style.opacity = ''; } pid = null; drag = false; $$('.zone').forEach(x => x.classList.remove('drop')); });
    ch.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(ch); } });
  }
  function zoneAt(x, y) {
    const el = document.elementFromPoint(x, y);
    return el ? el.closest('.zone') : null;
  }
  $$('.zone').forEach(z => {
    const go = () => { if (selChip) place(selChip, z.dataset.zone); };
    z.addEventListener('click', go);
    z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  function place(ch, zone) {
    const c = CARDS.find(x => x.id === ch.dataset.id);
    const fb = $('#vfb');
    setSel(null);
    if (zone === c.z) {
      placed[c.id] = true; store.set('venn', placed);
      ch.classList.add('good'); ch.tabIndex = -1;
      $(`.zone[data-zone=${zone}] .zc`).appendChild(ch);
      fb.innerHTML = `<div class="fb ok">✔ (${c.t}) في منطقة (${ZONE_NAME[zone]}). ${c.ok}</div>`;
      toast(fb.innerHTML);
    } else {
      errors++;
      ch.classList.remove('shake'); void ch.offsetWidth; ch.classList.add('shake');
      const msg = c.bad[zone] || c.bad.any;
      fb.innerHTML = `<div class="fb bad">✘ لا تنتمي بطاقة (${c.t}) إلى منطقة (${ZONE_NAME[zone]}). ${msg} حاول مرة أخرى.</div>`;
      toast(fb.innerHTML, 6000);
    }
    vProgress();
  }
  let toastT = null;
  function toast(html, ms = 3800) {
    const t = $('#toast'); t.innerHTML = html; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
  }
  function vProgress() {
    const n = Object.keys(placed).length;
    $('#vbar').style.width = (n / CARDS.length * 100) + '%';
    $('#vcount').textContent = `صنّفت ${n} من ${CARDS.length}`;
    const done = n === CARDS.length;
    $('#toCmp').style.display = done ? '' : 'none';
    $('#st3').classList.toggle('done', done);
    if (done) {
      $('#vfb').innerHTML = `<div class="fb ok"><b>ممتاز! صنّفت كل البطاقات تصنيفًا صحيحًا.</b><br>لاحظ: بطاقات المنطقة المشتركة هي <b>أوجه التشابه</b>، وبطاقات المنطقتين الجانبيتين هي <b>أوجه الاختلاف</b>. استعملها في جدول المقارنة.</div>`;
    }
  }
  $('#vreset').addEventListener('click', () => { placed = {}; errors = 0; store.set('venn', placed); $('#vfb').innerHTML = ''; buildVenn(); });
  buildVenn();

  // ---------------- جدول المقارنة ----------------
  // @judge-start: مدقق الجمل، بلا اعتماد على الصفحة (يختبره qa/fix/ar/judge.test.js في node)
  const norm = s => (s || '').replace(/[‌-‏]/g, '').replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/\s+/g, ' ').trim();
  const R = {
    membrane: /غشا/,
    nucleus: /نواه|انويه|كرو?موسوم|كرو?موزوم/,
    cytoplasm: /سا?يتو?بلا?[زس]م|ستوبلا?[زس]م/,
    mito: /م[اي]?ي?تو?كو?ندر|متقدر/,
    vacuole: /فجو/,
    wall: /جدار|جدر/,
    chloro: /بلاستيد|بلاستد|كلوروفي?ل|كلوروبلاست|صانعات خضر/,
    food: /(تصنع|يصنع|صنع|تكوين|تنتج|ينتج|انتاج)(\s\S+){0,3}\s(ال|لل|ب)?غذا|بنا\S* ?ال?ضوئ?ي|تمثيل ال?ضوئ?ي/,
    shape: /شكل|اشكال|منتظم/,
    size: /كبير|صغير|حجم|اكبر|اصغر|ضخم|كبار|صغار/,
    plant: /نبات/, animal: /حيوان/,
  };
  const SIM_NAME = { membrane: 'الغشاء البلازمي', nucleus: 'النواة', cytoplasm: 'السيتوبلازم', mito: 'الميتوكندريا', vacuole: 'الفجوات العصارية' };
  const DIF_MSG = {
    wall: 'الجدار الخلوي في الخلية النباتية فقط، وهو يدعمها ويكسبها شكلها ويحميها.',
    chloro: 'البلاستيدات الخضراء في الخلية النباتية فقط، وبها تصنع غذاءها، أما الحيوان فيحصل على غذائه من مخلوقات أخرى.',
    vsize: 'الفجوة العصارية كبيرة في الخلية النباتية وصغيرة في الخلية الحيوانية، وهي تخزن الماء والغذاء.',
    shape: 'الجدار الخلوي يكسب الخلية النباتية شكلها، أما الخلية الحيوانية فلا جدار لها، فيحدد الغشاء البلازمي وحده شكلها، ولذلك تتنوع أشكالها.',
  };
  // وظيفة كل تركيب (شرط الهدف: أن يستند كل اختلاف إلى وظيفة التركيب)
  const FN = {
    wall: /دعم|داعم|سند|حمي|حماي|وقاي|يقي|تقي|قوي|قوه|صلاب|صلب|يحفظ|تحفظ|يحافظ|تحافظ|شكلها|شكل ال?خلي|(يكسب|تكسب|يعطي|تعطي|يحدد|تحدد)\S*( \S+){0,2} ال?شكل/,
    chloro: t => R.food.test(t) || /ضو|شمس/.test(t),
    vsize: /خز|ماء|مياه|فضل|تحفظ|يحفظ|تمتلئ|يمتلئ|ممتلئ/,
    shape: t => R.wall.test(t) || (R.membrane.test(t) && (R.animal.test(t) || VARY.test(t) || /اشكال/.test(t))),
  };
  const FN_MSG = {
    wall: 'ذكرت الجدار الخلوي، وبقي أن تذكر وظيفته: ماذا يقدّم للخلية النباتية؟ (اضغط الرقم 7 في نموذج الخلية النباتية).',
    chloro: 'ذكرت البلاستيدات الخضراء، وبقي أن تذكر وظيفتها: ماذا تصنع بها الخلية النباتية؟ (اضغط الرقم 8 في نموذج الخلية النباتية).',
    vsize: 'ذكرت اختلاف حجم الفجوة العصارية، وبقي أن تذكر وظيفتها: ماذا تخزّن في الخلية؟ (اضغط الرقم 6 في أحد النموذجين).',
    shape: 'ذكرت اختلاف الشكل، وبقي أن تذكر التركيب المسؤول عنه: ما الذي يكسب الخلية النباتية شكلها الثابت؟',
  };
  const ATT_MSG = {
    wall: 'وضّح في أي الخليتين يوجد الجدار الخلوي، مثل: للخلية النباتية ...، أما الخلية الحيوانية ...',
    chloro: 'وضّح في أي الخليتين توجد البلاستيدات الخضراء، مثل: في الخلية النباتية ...، أما الخلية الحيوانية ...',
    vsize: 'وضّح في أي الخليتين تكون الفجوة العصارية كبيرة، وفي أيهما تكون صغيرة.',
    shape: 'وضّح الفرق بين شكل الخلية النباتية وشكل الخلية الحيوانية.',
  };
  const REV_MSG = {
    wall: 'تأكد: الجدار الخلوي يوجد في الخلية النباتية فقط، ولا يوجد في الخلية الحيوانية.',
    chloro: 'تأكد: البلاستيدات الخضراء توجد في الخلية النباتية فقط، ولا توجد في الخلية الحيوانية.',
    vsize: 'تأكد: الفجوة العصارية كبيرة في الخلية النباتية، وصغيرة في الخلية الحيوانية.',
    shape: 'تأكد: شكل الخلية النباتية ثابت لأن لها جدارًا خلويًا، أما الخلايا الحيوانية فتتنوع أشكالها.',
    food: 'تأكد: الخلية النباتية هي التي تصنع غذاءها، أما الخلية الحيوانية فلا تصنعه.',
  };
  const MSG = {
    simEmpty: 'اكتب وجه تشابه في هذه الخانة.',
    difEmpty: 'اكتب وجه اختلاف في هذه الخانة.',
    simWall: 'الجدار الخلوي في الخلية النباتية فقط، فهو وجه اختلاف لا تشابه.',
    simChloro: 'البلاستيدات الخضراء في الخلية النباتية فقط، فهي وجه اختلاف لا تشابه.',
    simFood: 'الخلية النباتية وحدها تصنع غذاءها، في البلاستيدات الخضراء، فهذا وجه اختلاف لا تشابه.',
    simSize: 'حجم الفجوة يختلف بين الخليتين. اكتب هنا فقط أن في الخليتين فجوات عصارية.',
    simShape: 'شكل الخليتين مختلف، فهو وجه اختلاف.',
    simNeg: 'وجه التشابه تركيب موجود في الخليتين كلتيهما، فلا تنفِ وجوده في إحداهما.',
    simEnergy: 'تأكد: الميتوكندريا هي مصدر طاقة الخلية. راجع وظيفة التركيب الذي ذكرته.',
    simFnWrong: 'التركيب موجود في الخليتين، لكن الوظيفة التي ذكرتها ليست وظيفته. اضغط رقمه في النموذج واقرأ وظيفته، أو اكتفِ بذكر وجوده في الخليتين.',
    simOne: 'اذكر الخليتين معًا في وجه التشابه، مثل: في الخليتين كلتيهما ...',
    simNone: 'لم أجد اسم تركيب. اذكر تركيبًا تجده في الخليتين، مثل ما وضعته في المنطقة المشتركة.',
    simDup: 'هذا التركيب ذكرته في خانة أخرى. اختر تركيبًا مختلفًا.',
    simChr: 'الكروموسومات داخل النواة، فهما وجه تشابه واحد. اختر تركيبًا آخر.',
    difVac: 'الخليتان فيهما فجوات عصارية. ما الذي يختلف فيها؟ فكّر في حجمها.',
    difFood: 'صحيح أن الخلية النباتية تصنع غذاءها. اذكر اسم التركيب الذي تصنع به الغذاء.',
    difFoodWrong: 'تأكد: صنع الغذاء وظيفة البلاستيدات الخضراء. راجع وظيفة التركيب الذي ذكرته.',
    difNone: 'لم أجد تركيبًا يختلف بين الخليتين. انظر إلى المنطقتين الجانبيتين في شكل فن.',
    difDup: 'هذا الاختلاف ذكرته في خانة أخرى. اكتب اختلافًا آخر.',
  };
  const sharedMsg = k => `تأكد: (${SIM_NAME[k]}) تركيب موجود في الخليتين كلتيهما.`;
  const sharedInDif = k => `(${SIM_NAME[k]}) تركيب موجود في الخليتين، فهو وجه تشابه. اكتب هنا شيئًا يختلف بينهما.`;

  // ----- تقسيم الجملة إلى عبارات، ومعرفة الخلية التي تتحدث عنها كل عبارة -----
  const STRUCT = /غشا|نواه|كرو?مو|سا?يتو?بلا|ستوبلا|م[اي]?ي?تو?كو?ندر|فجو|جدار|جدر|بلاستيد|بلاستد|كلوروفي?ل|كلوروبلاست/;
  const W_CONTRAST = /^[وف]?(اما|بينما|لكن|لكنها|لكنه|لكنهما|بعكس|عكس|بخلاف|بل|فيما|انما)$/;
  const W_CAUSE = /^[وف]?(لان|لانها|لانه|لانهما|بسبب|بفضل|حيث|اذ|لكي|كي|لذلك|لذا)$/;
  const W_AND = /^و((ال|لل|ل|ب|في)?(خلي|خلايا|نبات|حيوان)|(لا|ليس|ليست|لم|غير|بدون|بلا|دون|عدم|ما|مافيها)$|(فيها|لها|بها|لديها|عندها|يوجد|توجد|تحتوي|يحتوي|تملك|يملك|يكون|تكون|في|عند|لدي)$|(ال)?(كبير|صغير|اكبر|اصغر))/;
  const W_CELL = /^[وفلب]?(ال|لل|ل)?(خلي(ه|تين|تان|تي)?|خلايا)$/;
  const FN_W = new Set('في ب عند لدي داخل من منها منه منهما عن مع علي يوجد توجد يوجدان توجدان موجود موجوده موجودان يحتوي تحتوي تحتويه يحتويه تحتويها يحتويها تحتويان تملك يملك تملكه يملكه تمتلك يمتلك عليه عليها فيه فيها فيهما لها له لهما بها به لا ليس ليست لم دون بدون بلا غير اما ف و او كل كلا كلتا كلتي اي هي هو هما ان ايضا كذلك ذلك التي الذي حين'.split(' '));
  const LABEL_W = new Set('في ب عند لدي من اما ف و ان كل كلا كلتا تحتوي يحتوي تملك يملك اي هي هو'.split(' '));
  const DIFFV = /^[وف]?(تختلف|يختلف|تختلفان|يختلفان|مختلف|مختلفه|مختلفتان|مختلفان|اختلاف|الاختلاف|فرق|الفرق|تتميز|يتميز|تمتاز|يمتاز|تنفرد|ينفرد)$/;
  const DIST = /^[وف]?(تتميز|يتميز|تمتاز|يمتاز|تنفرد|ينفرد)$/;
  const NEG_W = /^[وف]?(لا|ليس|ليست|ليسا|ليستا|لم|لن|ما|مب|مو|غير|بلا|بدون|دون|عدم|بعدم|لعدم|تخلو|يخلو|تخلوان|خاليه|خالي|تفتقر|يفتقر|تفتقد|يفتقد|بدل|بدلا|عوضا|مافي|مافيها|مافيه|ماعندها|مالها|لاتوجد|لايوجد|لاتحتوي|لايحتوي)$/;
  const NEG_X = /^(تختلف|يختلف|تختلفان|يختلفان|تخلو|يخلو|تخلوان|تستغني|يستغني|تستغنيان|بد|غني|شك)$/;
  const NEG_NEAR = /^[وف]?(لا|ليس|ليست|ليسا|ليستا|لم|غير|بلا|بدون|دون)$/;
  const EXIST = /^[وف]?(يوجد|توجد|يوجدان|توجدان|موجود|موجوده|موجودان|موجودين|متوفر|متوفره|تحتوي|يحتوي|تحتويان|يحتويان|تملك|يملك|تمتلك|يمتلك|يكون|تكون|لها|له|لهما|فيها|فيه|فيهما|بها|به|عندها|عنده|لديها|لديه|يظهر|تظهر|نجد|تجد|يتواجد|تتواجد|يحيط|تحيط|يحيطها|تحيطها)$/;
  const BOTH = /خليتين|خليتان|كلت[اي]|(^| )كلا( |$)|كلاهما|كليهما|كل خليه|كل الخلايا|جميع الخلايا|كل من|مشترك|تشترك|يشترك|النوعين|الاثنين|الاثنتين|كذلك|ايضا|مثل|كما/;
  const BIG = /كبير|اكبر|ضخم|عملاق|واسع|كبار/, SMALL = /صغير|اصغر|صغار|ضئيل/;
  const FIXW = /ثابت|منتظم|مستطيل|مربع|صندوق|مكعب/;
  const VARY = /متنوع|تتنوع|يتنوع|متغير|يتغير|تتغير|متعدد|تتعدد|دائري|كروي|بيضاوي|بيضوي|مرن|يتشكل|تتشكل/;
  const cellOf = w => (R.plant.test(w) ? 'p' : R.animal.test(w) ? 'a' : null);
  const isFn = w => FN_W.has(w) || (w.length > 2 && /^[وف]/.test(w) && FN_W.has(w.slice(1)));
  const isLabel = w => cellOf(w) || W_CELL.test(w) || LABEL_W.has(w) || (w.length > 2 && /^[وف]/.test(w) && LABEL_W.has(w.slice(1)));

  // مواضع النفي في العبارة: any = كل نفي، ex = نفي الوجود (ليس لها، لا يوجد، بلا ...)
  function negInfo(w) {
    const any = [], ex = [];
    for (let i = 0; i < w.length; i++) {
      const m = w[i].match(NEG_W); if (!m) continue;
      const core = m[1], nx = w[i + 1] || '';
      if (NEG_X.test(nx)) { i++; continue; } // لا تختلف، لا تخلو: ليست نفيًا
      if (core === 'ما' && !EXIST.test(nx)) continue;
      if (w.slice(i + 1).includes('الا')) continue; // لا يوجد إلا في ...: معناها (فقط)
      any.push(i);
      const strong = !/^(لا|لم|لن|غير|ما)$/.test(core);
      const exist = core === 'غير' ? /^(موجود|متوفر)/.test(nx)
        : (!nx || EXIST.test(nx) || STRUCT.test(nx) || (nx === 'علي' && STRUCT.test(w[i + 2] || '')));
      if (strong || exist) ex.push(i);
    }
    return { any, ex };
  }
  function negBefore(w, i) {
    for (let j = i - 1; j >= 0 && j >= i - 5; j--) {
      if (NEG_NEAR.test(w[j])) return true;
      if (/^و/.test(w[j])) return false;
    }
    return false;
  }
  function clauses(t) {
    const raw = [];
    t.split(/[؟?!،,.؛;:()«»"'\/\-–_]+/).forEach((seg, si) => {
      const ws = seg.split(' ').filter(Boolean);
      let cur = { w: [], ty: si ? 'p' : 's' };
      ws.forEach((w, i) => {
        let ty = null;
        if (W_CONTRAST.test(w) || (w === 'حين' && ws[i - 1] === 'في')) ty = 'x';
        else if (W_CAUSE.test(w)) ty = 'c';
        else if (W_AND.test(w)) ty = 'n';
        if (ty) {
          if (w === 'حين') cur.w.pop();
          if (cur.w.length) raw.push(cur);
          cur = { w: [], ty };
        }
        cur.w.push(w);
      });
      if (cur.w.length) raw.push(cur);
    });
    // عبارة تذكر الخليتين معًا تُقسم عند ذكر الخلية الثانية، إلا إن كانت مقارنة صريحة (تختلف، تتميز ...)
    const res = [];
    for (const c of raw) {
      const w = c.w, frame = w.some(x => DIFFV.test(x));
      let start = 0, type = null, last = -1;
      for (let i = 0; i < w.length; i++) {
        const ct = cellOf(w[i]);
        if (!ct) continue;
        if (type && ct !== type && !frame) {
          let j = i;
          while (j - 1 > last && (isFn(w[j - 1]) || W_CELL.test(w[j - 1]))) j--;
          res.push({ w: w.slice(start, j), ty: start ? 'k' : c.ty });
          start = j;
        }
        type = ct; last = i;
      }
      res.push({ w: w.slice(start), ty: start ? 'k' : c.ty });
    }
    // اسم خلية وحده بلا خبر (الخلية النباتية: ...) يُضم إلى العبارة التالية
    for (let i = 0; i < res.length - 1; i++) {
      if (res[i].w.some(cellOf) && res[i].w.every(isLabel)) {
        res[i + 1] = { w: res[i].w.concat(res[i + 1].w), ty: res[i].ty };
        res.splice(i, 1); i--;
      }
    }
    // عبارة بلا خلية تبدأ بـ(و) أو (لأن) تعود إلى خلية العبارة السابقة
    let prev = null;
    return res.filter(c => c.w.length).map(c => {
      let p = c.w.some(x => R.plant.test(x)), a = c.w.some(x => R.animal.test(x));
      if (!p && !a && prev && (c.ty === 'n' || c.ty === 'c')) { p = prev.p; a = prev.a; }
      const ng = negInfo(c.w);
      const o = { w: c.w, s: c.w.join(' '), p, a, one: p !== a, any: ng.any.length > 0, ex: ng.ex.length > 0 };
      prev = o; return o;
    });
  }
  const hasW = (c, re) => c.w.some(x => re.test(x));
  function sizeOf(w) {
    let big = false, small = false;
    w.forEach((x, i) => {
      const b = BIG.test(x), s = SMALL.test(x);
      if (!b && !s) return;
      const n = negBefore(w, i);
      if ((b && !n) || (s && n)) big = true;
      if ((s && !n) || (b && n)) small = true;
    });
    return { big, small };
  }
  function shapeOf(c) {
    let fix = false, vary = false;
    c.w.forEach((x, i) => {
      const f = FIXW.test(x), v = VARY.test(x);
      if (!f && !v) return;
      const n = negBefore(c.w, i);
      if ((f && !n) || (v && n)) fix = true;
      if ((v && !n) || (f && n)) vary = true;
    });
    if (/(^| )[وفب]?اشكال/.test(c.s) && !fix) vary = true;
    return { fix, vary };
  }
  // نفي تركيب مشترك (الخلية الحيوانية ليس لها غشاء ...) خطأ علمي في أي عمود
  function falseShared(cl) {
    for (const c of cl) {
      if (!c.ex || hasW(c, R.wall) || hasW(c, R.chloro)) continue;
      for (const k of Object.keys(SIM_NAME)) {
        if (!hasW(c, R[k])) continue;
        if (k === 'vacuole' && hasW(c, R.size)) continue;
        return k;
      }
    }
    return null;
  }
  // جملة مقارنة صريحة: (تختلف/تتميز الخلية X عن الخلية Y ...) يعيد نوع الخلية الأولى، وإلا null
  function compSubj(c) {
    const w = c.w, i1 = w.findIndex(cellOf);
    if (i1 < 0) return null;
    const t1 = cellOf(w[i1]), i2 = w.findIndex((x, i) => i > i1 && cellOf(x) && cellOf(x) !== t1);
    if (i2 < 0) return null;
    const between = w.slice(i1, i2);
    if (!w.some(x => DIFFV.test(x)) || !between.some(x => /^(عن|من)$/.test(x))) return null;
    return t1;
  }
  // هل ذُكرت وظيفة التركيب مثبتةً؟ (نفي الوظيفة لا يُحسب، إلا إذا كان النفي عن الخلية الحيوانية)
  const FN_WORD = { wall: /دعم|داعم|سند|حمي|حماي|وقاي|يقي|تقي|قوي|قوه|صلاب|صلب|يحفظ|تحفظ|يحافظ|تحافظ|شكل|يكسب|تكسب|يعطي|تعطي|يحدد|تحدد/, vsize: FN.vsize, chloro: /صنع|تكوين|تنتج|ينتج|انتاج|غذا|ضو|شمس|تمثيل/ };
  function fnHit(k, t, cl) {
    const whole = typeof FN[k] === 'function' ? FN[k](t) : FN[k].test(t);
    if (!whole || k === 'shape') return whole;
    return cl.some(c => c.w.some((x, i) => FN_WORD[k].test(x) && (!negBefore(c.w, i) || (c.a && !c.p))));
  }
  // هل نُسب التركيب إلى خليته الصحيحة؟ يعيد rev (معكوس) و att (منسوب بوضوح)
  function placeOf(cl, key) {
    let rev = false, att = false;
    const anyHas = (key === 'wall' || key === 'chloro') && cl.some(c => hasW(c, R[key]));
    for (const c of cl) {
      if (key === 'wall' || key === 'chloro') {
        const has = hasW(c, R[key]);
        if (c.one) {
          if (c.a && has && !c.ex) rev = true;
          if (c.p && has && c.ex) rev = true;
          if (c.p && c.ex && !has && c.w.every(x => isLabel(x) || NEG_W.test(x))) rev = true; // ... والنباتية لا
          if (c.p && !c.ex && (has || /(^| )(فقط|وحدها|فحسب)( |$)/.test(c.s))) att = true;
          if (c.p && !c.ex && anyHas && c.w.some(x => EXIST.test(x))) att = true; // الجدار الخلوي: يوجد في الخلية النباتية ...
          if (c.a && c.ex) att = true;
        } else if (c.p && c.a && has && compSubj(c)) {
          // تتميز/تختلف الخلية النباتية عن الحيوانية بـ ...: الخلية الأولى هي صاحبة الصفة
          const sp = compSubj(c) === 'p';
          if (sp !== c.ex) att = true; else rev = true;
        }
      } else if (key === 'vsize') {
        const z = sizeOf(c.w);
        if (!c.one && compSubj(c)) {
          const sp = compSubj(c) === 'p';
          if ((sp && z.big && !z.small) || (!sp && z.small && !z.big)) att = true;
          if ((sp && z.small && !z.big) || (!sp && z.big && !z.small)) rev = true;
          continue;
        }
        if (!c.one) continue;
        if ((c.p && z.small && !z.big) || (c.a && z.big && !z.small)) rev = true;
        if ((c.p && z.big && !z.small) || (c.a && z.small && !z.big)) att = true;
      } else if (key === 'shape') {
        if (!c.one) continue;
        const f = shapeOf(c);
        if ((c.p && f.vary && !f.fix) || (c.a && f.fix && !f.vary)) rev = true;
      } else if (key === 'food') {
        if (!c.one || !R.food.test(c.s)) continue;
        if ((c.a && !c.any) || (c.p && c.any)) rev = true;
      }
    }
    return { rev, att };
  }

  // يحلل جملة تشابه: إما رفض برسالة، أو قائمة التراكيب المشتركة التي تصلح لها
  function evalSim(t) {
    if (!t) return { m: MSG.simEmpty };
    if (R.wall.test(t)) return { m: MSG.simWall };
    if (R.chloro.test(t)) return { m: MSG.simChloro };
    if (R.food.test(t)) return { m: MSG.simFood };
    if (R.vacuole.test(t) && R.size.test(t)) return { m: MSG.simSize };
    // الشكل: يُقبل فقط مع الغشاء البلازمي الذي يعطي كل خلية شكلها (الكتاب ص 22)
    const sameShape = /(نفس|ذات) ال?شكل|ال?شكل (نفسه|ذاته)|شكل\S* (واحد|متشابه|متماثل|مثل)|(تتشابه|يتشابه|متشابه|متماثل)\S*( \S+){0,2} (في )?ال?شكل/;
    if (R.shape.test(t) && (!R.membrane.test(t) || sameShape.test(t))) return { m: MSG.simShape };
    const cl = clauses(t);
    const found = Object.keys(SIM_NAME).filter(k => R[k].test(t));
    const fs = falseShared(cl);
    if (fs) return { m: sharedMsg(fs) };
    if (cl.some(c => c.one && c.ex)) return { m: found.length ? sharedMsg(found[0]) : MSG.simNeg };
    if (!found.length) return { m: MSG.simNone };
    if (/(تنتج|ينتج|تصنع|يصنع|تولد|يولد|مصدر|تعطي|يعطي|تحول|يحول|تحرر|يحرر)( \S+)? ?(ال)?طاق/.test(t) && !found.includes('mito')) return { m: MSG.simEnergy };
    if (R.plant.test(t) !== R.animal.test(t) && /(^| )(فقط|وحدها|وحده|فحسب)( |$)/.test(t)) return { m: sharedMsg(found[0]) };
    if (R.plant.test(t) !== R.animal.test(t) && !BOTH.test(t)) return { m: MSG.simOne };
    const WRONG = { nucleus: /تخزن ال?(ماء|غذاء)|طاق/, mito: /تخزن|تتحكم|يتحكم|مركز ال?تحكم|وراث/, cytoplasm: /تتحكم|يتحكم|مركز ال?تحكم|وراث|طاق/, membrane: /طاق|وراث|تخزن ال?(ماء|غذاء)/, vacuole: /تتحكم|يتحكم|مركز ال?تحكم|وراث|طاق/ };
    if (found.length === 1 && WRONG[found[0]] && WRONG[found[0]].test(t)) return { m: MSG.simFnWrong };
    const chr = found.includes('nucleus') && /كرو?موسوم|كرو?موزوم/.test(t);
    return { c: found, dup: chr ? MSG.simChr : MSG.simDup };
  }
  // يحلل جملة اختلاف: إما رفض برسالة، أو قائمة الاختلافات التي تحققت شروطها (الخلية الصحيحة + الوظيفة)
  function evalDif(t) {
    if (!t) return { m: MSG.difEmpty };
    const cl = clauses(t);
    const fs = falseShared(cl);
    if (fs) return { m: sharedMsg(fs) };
    const keys = [];
    if (R.wall.test(t)) keys.push('wall');
    if (R.chloro.test(t)) keys.push('chloro');
    if (R.vacuole.test(t) && R.size.test(t)) keys.push('vsize');
    if (R.shape.test(t)) keys.push('shape');
    if (R.food.test(t) && placeOf(cl, 'food').rev) return { m: REV_MSG.food };
    if (!keys.length) {
      if (R.food.test(t)) return { m: MSG.difFood };
      if (R.vacuole.test(t)) return { m: MSG.difVac };
      const sh = Object.keys(SIM_NAME).find(k => R[k].test(t));
      return { m: sh ? sharedInDif(sh) : MSG.difNone };
    }
    // صنع الغذاء منسوب إلى تركيب غير البلاستيدات الخضراء
    if (!keys.includes('chloro') && cl.some(c => R.food.test(c.s) && STRUCT.test(c.s))) return { m: MSG.difFoodWrong };
    const pl = {};
    for (const k of keys) { pl[k] = placeOf(cl, k); if (pl[k].rev) return { m: REV_MSG[k] }; }
    const ok = [], why = [];
    for (const k of keys) {
      const fn = fnHit(k, t, cl);
      if (k === 'shape') {
        // الشكل وجه اختلاف مستقل إذا وُصف شكل الخلية الحيوانية أيضًا؛ وإلا فهو جزء من وظيفة الجدار
        const diff = R.membrane.test(t) || VARY.test(t) || /غير (منتظم|ثابت)|اشكال|مختلف|يختلف|تختلف|اختلاف|فرق/.test(t);
        if (!diff) { if (!keys.includes('wall')) why.push(ATT_MSG.shape); continue; }
        if (!fn) { why.push(FN_MSG.shape); continue; }
      } else {
        if (!pl[k].att) { why.push(ATT_MSG[k]); continue; }
        if (!fn) { why.push(FN_MSG[k]); continue; }
      }
      ok.push(k);
    }
    return ok.length ? { c: ok, dup: MSG.difDup } : { m: why[0] };
  }
  // يوزع التراكيب على الخانات بحيث لا يُحسب التركيب مرتين، وتُقبل أكثر الخانات
  function assign(rs) {
    let best = null;
    (function go(i, used, pick) {
      if (i === rs.length) { const n = pick.filter(Boolean).length; if (!best || n > best.n) best = { n, pick: pick.slice() }; return; }
      for (const k of (rs[i].c || [])) if (!used.has(k)) { used.add(k); pick.push(k); go(i + 1, used, pick); pick.pop(); used.delete(k); }
      pick.push(null); go(i + 1, used, pick); pick.pop();
    })(0, new Set(), []);
    return best.pick;
  }
  function judgeCol(texts, ev, okMsg) {
    const nt = texts.map(x => norm(x).replace(/[^\u0621-\u064a ]/g, '').replace(/\s+/g, ' ').trim());
    const rs = texts.map((x, i) => (nt[i] && nt.indexOf(nt[i]) < i ? { m: ev === evalSim ? MSG.simDup : MSG.difDup } : ev(norm(x))));
    const pick = assign(rs);
    return rs.map((r, i) => (r.m ? { ok: false, m: r.m } : pick[i] ? { ok: true, m: okMsg(pick[i]), k: pick[i] } : { ok: false, m: r.dup }));
  }
  const simOk = k => `صحيح: ${SIM_NAME[k]} في الخلية النباتية والخلية الحيوانية.`;
  const difOk = k => 'صحيح: ' + DIF_MSG[k];
  const judgeAll = (sims, difs) => ({ sim: judgeCol(sims, evalSim, simOk), dif: judgeCol(difs, evalDif, difOk) });
  // للاختبار: حكم على جملة واحدة مع التراكيب المستعملة قبلها
  function judgeOne(ev, okMsg, t, used) {
    const r = ev(t);
    if (r.m) return { ok: false, m: r.m };
    const k = r.c.find(x => !used.has(x));
    if (!k) return { ok: false, m: r.dup };
    used.add(k);
    return { ok: true, m: okMsg(k), k };
  }
  const judgeSim = (t, used) => judgeOne(evalSim, simOk, t, used);
  const judgeDif = (t, used) => judgeOne(evalDif, difOk, t, used);
  // @judge-end

  function mkLines(id, kind, ph) {
    const box = $('#' + id), saved = store.get('cmp', {});
    for (let i = 0; i < 3; i++) {
      const d = document.createElement('div'); d.className = 'line';
      const key = kind + i;
      d.innerHTML = `<label><span class="n">${i + 1}</span><textarea rows="3" data-k="${key}" placeholder="${ph[i]}" aria-label="${kind === 's' ? 'وجه التشابه' : 'وجه الاختلاف'} رقم ${i + 1}"></textarea></label><div class="lfb"></div>`;
      const ta = $('textarea', d); ta.value = saved[key] || '';
      ta.addEventListener('input', () => { const s = store.get('cmp', {}); s[key] = ta.value; store.set('cmp', s); d.classList.remove('good', 'badl'); $('.lfb', d).textContent = ''; });
      box.appendChild(d);
    }
  }
  mkLines('simLines', 's', ['مثال: في الخليتين ...', 'في الخليتين ...', 'في الخليتين ...']);
  mkLines('difLines', 'd', ['مثال: للخلية النباتية ... ووظيفته ...، أما الخلية الحيوانية ...', 'في الخلية النباتية ... ووظيفتها ...، أما الخلية الحيوانية ...', 'الخلية النباتية ...، أما الخلية الحيوانية ... (واذكر الوظيفة)']);

  let tries = 0, hintLevel = 0;
  $('#check').addEventListener('click', () => {
    tries++;
    $('#toast').classList.remove('on');
    const sl = $$('#simLines .line'), dl = $$('#difLines .line');
    const J = judgeAll(sl.map(l => $('textarea', l).value), dl.map(l => $('textarea', l).value));
    sl.forEach((l, i) => mark(l, J.sim[i])); dl.forEach((l, i) => mark(l, J.dif[i]));
    const s = J.sim.filter(r => r.ok).length, d = J.dif.filter(r => r.ok).length;
    const win = s >= 3 && d >= 3;
    $('#cmpSum').innerHTML = `<div class="fb ${win ? 'ok' : 'bad'}">أوجه التشابه الصحيحة: <b>${s} من 3</b> · أوجه الاختلاف الصحيحة (مع الوظيفة): <b>${d} من 3</b>${win ? '' : '. عدّل الخانات الحمراء، ثم تحقّق مرة أخرى.'}</div>`;
    $('#st4').classList.toggle('done', win);
    $('#hintBtn').style.display = win ? 'none' : '';
    const sc = $('#success');
    if (win) {
      let extra = 'كتبت 3 أوجه تشابه و3 أوجه اختلاف صحيحة، وربطت كل اختلاف بوظيفة التركيب.';
      if (t0) { const min = Math.max(1, Math.round((Date.now() - t0) / 60000)); extra += min <= 15 ? ` وأنهيت في ${min === 1 ? 'دقيقة واحدة' : min === 2 ? 'دقيقتين' : min + (min <= 10 ? ' دقائق' : ' دقيقة')} تقريبًا، ضمن الوقت المحدد.` : ' أكملت المهمة، وفي المرة القادمة حاول أن تنهيها خلال 15 دقيقة.'; }
      $('#successTxt').innerHTML = extra + ' انتقل الآن إلى (تحدي المقارنة) في الأسفل.';
      sc.classList.add('on');
      $('#hintBox').innerHTML = '';
      store.set('cmpDone', true);
    } else sc.classList.remove('on');
  });
  function mark(l, r) { l.classList.toggle('good', r.ok); l.classList.toggle('badl', !r.ok); $('.lfb', l).textContent = (r.ok ? '✔ ' : '✘ ') + r.m; }
  $('#hintBtn').addEventListener('click', () => {
    hintLevel = Math.min(hintLevel + 1, 2);
    const h = $('#hintBox');
    if (hintLevel === 1) h.innerHTML = '<div class="note" style="margin-top:10px"><b>تلميح 1:</b> عد إلى شكل فن. كل بطاقة في المنطقة المشتركة تعطيك وجه تشابه، وكل بطاقة في المنطقتين الجانبيتين تعطيك وجه اختلاف. ومع كل اختلاف اذكر وظيفة التركيب، وتجدها في بطاقته عندما تضغط رقمه في النموذج.</div>';
    else h.innerHTML = '<div class="note" style="margin-top:10px"><b>تلميح 2:</b> هذه كلمات تساعدك. اختر منها، واكتب كل كلمة في جملة:<div class="bank">' +
      ['الغشاء البلازمي', 'النواة', 'السيتوبلازم', 'الميتوكندريا', 'الفجوات العصارية', 'الجدار الخلوي', 'البلاستيدات الخضراء', 'حجم الفجوة العصارية', 'شكل الخلية'].map(w => `<span class="chip">${w}</span>`).join('') +
      '</div>وهذه كلمات تساعدك على ذكر الوظيفة:<div class="bank">' +
      ['يدعم الخلية ويحميها', 'يكسبها شكلها', 'تصنع الغذاء', 'تمتص ضوء الشمس', 'تخزّن الماء والغذاء'].map(w => `<span class="chip">${w}</span>`).join('') + '</div></div>';
  });
})();
