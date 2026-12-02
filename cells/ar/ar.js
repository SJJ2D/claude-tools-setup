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

  // ---------------- العارض والنقاط ----------------
  const seen = store.get('seen', { plant: [], animal: [] });
  let current = 'plant';
  const mv = { plant: $('#mv-plant'), animal: $('#mv-animal') };
  const DEFAULT_ORBIT = '-22deg 56deg 96%';

  function buildHotspots(m) {
    const el = mv[m];
    keysOf(m).forEach(k => {
      const d = MODELS[m].hs[k], s = S[k];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hs' + (s.dark ? ' dark' : '') + (seen[m].includes(k) ? ' seen' : '');
      b.slot = 'hotspot-' + k;
      b.dataset.position = d.p.map(v => v + 'm').join(' ');
      b.dataset.normal = d.n.map(v => v + 'm').join(' ');
      b.dataset.key = k;
      b.style.setProperty('--c', s.c);
      b.setAttribute('aria-label', s.n + ': ' + nameOf(m, k));
      b.innerHTML = `<span class="dot">${s.n}</span>`;
      b.addEventListener('click', e => { e.stopPropagation(); select(m, k, false); });
      el.appendChild(b);
    });
    // إغلاق البطاقة عند الضغط على مساحة فارغة
    el.addEventListener('click', e => { if (e.target === el) closeInfo(m); });
    // شريط التحميل
    const bar = $('.loadbar i', el), wrap = $('.loadbar', el);
    el.addEventListener('progress', e => { const p = e.detail.totalProgress; bar.style.width = (p * 100) + '%'; wrap.classList.toggle('hide', p >= 1); });
    el.addEventListener('ar-status', e => { if (e.detail.status === 'failed') { $('#arFail').style.display = 'block'; $('#how').open = true; } });
    el.addEventListener('load', () => { arCheck(); });
  }

  function renderLegend() {
    const L = $('#legend'); L.innerHTML = '';
    keysOf(current).forEach(k => {
      const s = S[k];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lg' + (seen[current].includes(k) ? ' seen' : '');
      b.dataset.key = k; b.style.setProperty('--c', s.c);
      b.innerHTML = `<span class="num${s.dark ? ' dark' : ''}">${s.n}</span>${nameOf(current, k)}`;
      b.addEventListener('click', () => select(current, k, true));
      L.appendChild(b);
    });
  }

  function select(m, k, focus) {
    const el = mv[m], s = S[k];
    el.autoRotate = false;
    $$('.hs', el).forEach(h => h.classList.toggle('on', h.dataset.key === k));
    $$('.lg').forEach(h => h.classList.toggle('on', h.dataset.key === k));
    const info = $('.info', el);
    info.style.setProperty('--c', s.c);
    info.innerHTML = `<button class="x" type="button" aria-label="إغلاق">×</button><h3><span class="num${s.dark ? ' dark' : ''}">${s.n}</span>${nameOf(m, k)}</h3><p>${fnOf(m, k)}</p>`;
    info.classList.add('on');
    $('#viewer').classList.add('infoOn');
    $('.x', info).onclick = e => { e.stopPropagation(); closeInfo(m); };
    if (focus) { // من مفتاح الألوان: نعيد النموذج إلى الزاوية التي تظهر فيها كل الأرقام
      el.cameraTarget = 'auto auto auto';
      el.cameraOrbit = DEFAULT_ORBIT;
    }
    if (!seen[m].includes(k)) { seen[m].push(k); store.set('seen', seen); }
    $$('.hs', el).forEach(h => { if (seen[m].includes(h.dataset.key)) h.classList.add('seen'); });
    $$('.lg').forEach(h => { if (seen[m].includes(h.dataset.key)) h.classList.add('seen'); });
    updateExplore();
  }
  function closeInfo(m) {
    const el = mv[m];
    $('.info', el).classList.remove('on');
    $('#viewer').classList.remove('infoOn');
    $$('.hs', el).forEach(h => h.classList.remove('on'));
    $$('.lg').forEach(h => h.classList.remove('on'));
  }

  function updateExplore() {
    const done = {};
    for (const m of ['plant', 'animal']) {
      const tot = keysOf(m).length, n = seen[m].filter(k => MODELS[m].hs[k]).length;
      done[m] = n >= tot;
      $('#cnt-' + m).textContent = done[m] ? 'اكتمل الاستكشاف' : `استكشفت ${n} من ${tot}`;
      $('#tab-' + m).classList.toggle('all', done[m]);
    }
    $('#st1').classList.toggle('done', done.plant);
    $('#st2').classList.toggle('done', done.animal);
    const msg = $('#exploreMsg');
    if (done.plant && done.animal) {
      msg.className = 'fb ok explore-msg';
      msg.innerHTML = 'أحسنت! استكشفت الخليتين كلتيهما. هل لاحظت أن الرقمين 7 و8 لا يظهران في الخلية الحيوانية؟ انتقل الآن إلى <a href="#vennCard">شكل فن</a>.';
    } else if (done.plant && current === 'plant') {
      msg.className = 'note explore-msg';
      msg.textContent = 'ممتاز! استكشفت كل أجزاء الخلية النباتية. اضغط الآن على تبويب (الخلية الحيوانية) وقارن.';
    } else if (done.animal && current === 'animal' && !done.plant) {
      msg.className = 'note explore-msg';
      msg.textContent = 'ممتاز! استكشفت الخلية الحيوانية. عد إلى الخلية النباتية وأكمل أجزاءها.';
    }
  }

  function showModel(m) {
    if (m === current) return;
    closeInfo(current);
    current = m;
    for (const k of ['plant', 'animal']) {
      mv[k].hidden = k !== m;
      $('#tab-' + k).setAttribute('aria-selected', String(k === m));
    }
    renderLegend();
    updateExplore();
  }
  $$('.tab').forEach(t => t.addEventListener('click', () => showModel(t.dataset.model)));
  $('#resetView').addEventListener('click', () => {
    const el = mv[current];
    closeInfo(current);
    el.cameraTarget = 'auto auto auto';
    el.cameraOrbit = DEFAULT_ORBIT;
    el.fieldOfView = '30deg';
    el.autoRotate = true;
  });

  // هل يدعم الجهاز الواقع المعزز؟ إن لم يدعمه نعرض رمز QR وطريقة الاستكشاف على الشاشة
  let qrDone = false;
  function arCheck() {
    const el = mv[current];
    if (el.canActivateAR) { $('#desk').classList.remove('on'); return; }
    $('#desk').classList.add('on'); $('#how').open = true;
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

  // تقليل الحركة لمن يفضّل ذلك
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) Object.values(mv).forEach(el => el.removeAttribute('auto-rotate'));

  buildHotspots('plant'); buildHotspots('animal');
  if (store.get('quizPassed', false)) $('#st5').classList.add('done');
  renderLegend(); updateExplore();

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
      fb.innerHTML = `<div class="fb bad">✘ (${c.t}) ليس مكانه منطقة (${ZONE_NAME[zone]}). ${msg} حاول مرة أخرى.</div>`;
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
  const norm = s => (s || '').replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
  const R = {
    membrane: /غشاء|غشا/,
    nucleus: /نواه|انويه|كروموسوم|كرموسوم|كروموزوم/,
    cytoplasm: /سيتوبلازم|سايتوبلازم|سيتوبلزم|ستوبلازم|سيتوبلاسم/,
    mito: /ميتوكندري|ميتوكوندري|ميتوكندر|متقدر/,
    vacuole: /فجو/,
    wall: /جدار|جدر/,
    chloro: /بلاستيد|كلوروفيل|كلوروفل|يصنع غذا|تصنع غذا|البناء الضوئي|بناء ضوئي/,
    shape: /شكل|منتظم/,
    size: /كبير|صغير|حجم|اكبر|اصغر/,
    neg: /(^|\s)(لا|ليس|ليست|بلا|بدون|ما فيها|ما فيه|ماعندها|لاتوجد|لايوجد)(\s|$)/,
    plant: /نبات/, animal: /حيوان/,
  };
  const SIM_NAME = { membrane: 'الغشاء البلازمي', nucleus: 'النواة', cytoplasm: 'السيتوبلازم', mito: 'الميتوكندريا', vacuole: 'الفجوات العصارية' };
  const DIF_MSG = {
    wall: 'الجدار الخلوي في الخلية النباتية فقط، وهو يدعمها ويكسبها شكلها ويحميها.',
    chloro: 'البلاستيدات الخضراء في الخلية النباتية فقط، وبها تصنع غذاءها، أما الحيوان فيحصل على غذائه من مخلوقات أخرى.',
    vsize: 'الفجوة العصارية كبيرة في الخلية النباتية وصغيرة في الخلية الحيوانية، وهي تخزن الماء والغذاء.',
    shape: 'الجدار الخلوي يكسب الخلية النباتية شكلها، أما الخلية الحيوانية فلا جدار لها، فيحدد الغشاء البلازمي وحده شكلها، ولذلك تتنوع أشكالها.',
  };
  function mkLines(id, kind, ph) {
    const box = $('#' + id), saved = store.get('cmp', {});
    for (let i = 0; i < 3; i++) {
      const d = document.createElement('div'); d.className = 'line';
      const key = kind + i;
      d.innerHTML = `<label><span class="n">${i + 1}</span><textarea rows="2" data-k="${key}" placeholder="${ph[i]}" aria-label="${kind === 's' ? 'وجه التشابه' : 'وجه الاختلاف'} رقم ${i + 1}"></textarea></label><div class="lfb"></div>`;
      const ta = $('textarea', d); ta.value = saved[key] || '';
      ta.addEventListener('input', () => { const s = store.get('cmp', {}); s[key] = ta.value; store.set('cmp', s); d.classList.remove('good', 'badl'); $('.lfb', d).textContent = ''; });
      box.appendChild(d);
    }
  }
  mkLines('simLines', 's', ['مثال: في الخليتين ...', 'في الخليتين ...', 'في الخليتين ...']);
  mkLines('difLines', 'd', ['مثال: في الخلية النباتية ... ووظيفته ...، أما الخلية الحيوانية ...', 'الخلية النباتية ...، أما الخلية الحيوانية ...', 'الخلية النباتية ...، أما الخلية الحيوانية ...']);

  function judgeSim(t, used) {
    if (!t) return { ok: false, m: 'اكتب وجه تشابه في هذه الخانة.' };
    if (R.wall.test(t)) return { ok: false, m: 'الجدار الخلوي في الخلية النباتية فقط، فهو وجه اختلاف لا تشابه.' };
    if (R.chloro.test(t)) return { ok: false, m: 'البلاستيدات الخضراء في الخلية النباتية فقط، فهي وجه اختلاف لا تشابه.' };
    if (R.vacuole.test(t) && R.size.test(t)) return { ok: false, m: 'حجم الفجوة يختلف بين الخليتين. اكتب هنا فقط أن في الخليتين فجوات عصارية.' };
    if (R.shape.test(t)) return { ok: false, m: 'شكل الخليتين مختلف، فهو وجه اختلاف.' };
    const found = Object.keys(SIM_NAME).filter(k => R[k].test(t));
    if (!found.length) return { ok: false, m: 'لم أجد اسم تركيب. اذكر تركيبًا تجده في الخليتين، مثل ما وضعته في المنطقة المشتركة.' };
    const fresh = found.find(k => !used.has(k));
    if (!fresh) return { ok: false, m: found.includes('nucleus') && /كروموسوم|كرموسوم|كروموزوم/.test(t) ? 'الكروموسومات داخل النواة، فهما وجه تشابه واحد. اختر تركيبًا آخر.' : 'هذا التركيب ذكرته في خانة أخرى. اختر تركيبًا مختلفًا.' };
    used.add(fresh);
    return { ok: true, m: `صحيح: ${SIM_NAME[fresh]} في الخلية النباتية والخلية الحيوانية.` };
  }
  function judgeDif(t, used) {
    if (!t) return { ok: false, m: 'اكتب وجه اختلاف في هذه الخانة.' };
    const keys = [];
    if (R.wall.test(t)) keys.push('wall');
    if (R.chloro.test(t)) keys.push('chloro');
    if (R.vacuole.test(t) && R.size.test(t)) keys.push('vsize');
    if (R.shape.test(t)) keys.push('shape');
    if (!keys.length) {
      if (R.vacuole.test(t)) return { ok: false, m: 'الخليتان فيهما فجوات عصارية. ما الذي يختلف فيها؟ فكّر في حجمها.' };
      const sh = Object.keys(SIM_NAME).find(k => R[k].test(t));
      if (sh) return { ok: false, m: `${SIM_NAME[sh]} موجود في الخليتين، فهو وجه تشابه. اكتب هنا شيئًا يختلف بينهما.` };
      return { ok: false, m: 'لم أجد تركيبًا يختلف بين الخليتين. انظر إلى المنطقتين الجانبيتين في شكل فن.' };
    }
    // أخطاء شائعة في الاتجاه
    const onlyAnimal = R.animal.test(t) && !R.plant.test(t) && !R.neg.test(t);
    if ((keys.includes('wall') || keys.includes('chloro')) && onlyAnimal) return { ok: false, m: keys.includes('wall') ? 'تأكد: الجدار الخلوي في الخلية النباتية، لا في الحيوانية.' : 'تأكد: البلاستيدات الخضراء في الخلية النباتية، لا في الحيوانية.' };
    if (keys.includes('shape') && R.plant.test(t) && !R.animal.test(t) && /غير منتظم/.test(t)) return { ok: false, m: 'تأكد: الجدار الخلوي يكسب الخلية النباتية شكلها الثابت، أما الخلايا الحيوانية فتتنوع أشكالها.' };
    const fresh = keys.find(k => !used.has(k));
    if (!fresh) return { ok: false, m: 'هذا الاختلاف ذكرته في خانة أخرى. اكتب اختلافًا آخر.' };
    used.add(fresh);
    return { ok: true, m: 'صحيح: ' + DIF_MSG[fresh] };
  }
  let tries = 0, hintLevel = 0;
  $('#check').addEventListener('click', () => {
    tries++;
    $('#toast').classList.remove('on');
    const usedS = new Set(), usedD = new Set(); let s = 0, d = 0;
    $$('#simLines .line').forEach(l => { const r = judgeSim(norm($('textarea', l).value), usedS); if (r.ok) s++; mark(l, r); });
    $$('#difLines .line').forEach(l => { const r = judgeDif(norm($('textarea', l).value), usedD); if (r.ok) d++; mark(l, r); });
    const win = s >= 3 && d >= 3;
    $('#cmpSum').innerHTML = `<div class="fb ${win ? 'ok' : 'bad'}">أوجه التشابه الصحيحة: <b>${s} من 3</b> · أوجه الاختلاف الصحيحة: <b>${d} من 3</b>${win ? '' : '. عدّل الخانات الحمراء، ثم تحقّق مرة أخرى.'}</div>`;
    $('#st4').classList.toggle('done', win);
    $('#hintBtn').style.display = win ? 'none' : '';
    const sc = $('#success');
    if (win) {
      let extra = 'كتبت 3 أوجه تشابه و3 أوجه اختلاف صحيحة.';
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
    if (hintLevel === 1) h.innerHTML = '<div class="note" style="margin-top:10px"><b>تلميح 1:</b> عد إلى شكل فن. كل بطاقة في المنطقة المشتركة تعطيك وجه تشابه، وكل بطاقة في المنطقتين الجانبيتين تعطيك وجه اختلاف.</div>';
    else h.innerHTML = '<div class="note" style="margin-top:10px"><b>تلميح 2:</b> هذه كلمات تساعدك. اختر منها، واكتب كل كلمة في جملة:<div class="bank">' +
      ['الغشاء البلازمي', 'النواة', 'السيتوبلازم', 'الميتوكندريا', 'الفجوات العصارية', 'الجدار الخلوي', 'البلاستيدات الخضراء', 'حجم الفجوة العصارية', 'شكل الخلية'].map(w => `<span class="chip">${w}</span>`).join('') + '</div></div>';
  });
})();
