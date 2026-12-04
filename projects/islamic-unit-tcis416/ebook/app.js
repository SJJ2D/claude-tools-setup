/* محرك الكتيب التفاعلي: الصفحات، التنقل، الأنشطة، التغذية الراجعة، الحفظ. */
(function () {
  'use strict';
  const B = window.BOOK, $ = (s, r) => (r || document).querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  function h(t, a, ...c) {
    const e = document.createElement(t);
    if (a) for (const k in a) { const v = a[k]; if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); }
    for (const x of c.flat(9)) { if (x == null || x === false) continue; e.append(x.nodeType ? x : document.createTextNode(x)); }
    return e;
  }
  function ico(id, cls) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ico ' + (cls || '')); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; }
  const starSvg = () => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'sst');
    s.innerHTML = '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#f2b632" stroke="#c48d10" stroke-width="1.2"/>'; return s; };
  const img = (n, alt, cls) => h('img', { src: 'img/' + n + '.jpg', alt: alt || '', class: cls || 'ph', loading: 'lazy', decoding: 'async' });
  const shuffle = (a, keepFirstDifferent) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    if (keepFirstDifferent && b.length > 1 && b.every((x, i) => x === a[i])) return shuffle(a, true); return b; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => (s || '').replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* ---------- الحفظ ---------- */
  const KEY = 'muslim-saghir-ebook-v1'; let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.stars = S.stars || {}; S.seen = S.seen || {}; S.self = S.self || {}; S.apply = S.apply || {}; S.fs = S.fs || 1;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  /* ---------- الصفحات ---------- */
  const P = [{ id: 'cover', t: 'الغِلافُ' }, { id: 'toc', t: 'الفِهْرِسُ التَّفاعُلِيُّ' }];
  const BOOKPAGES = { l1: [['l1-p1', '٣١'], ['l1-p2', '٣٢']], l2: [['l2-p1', '٤١'], ['l2-p2', '٤٢'], ['l2-p3', '٤٣']], l3: [['l3-p1', '٦٧'], ['l3-p2', '٦٨']], l4: [['l4-p1', '٧١'], ['l4-p2', '٧٢']] };
  B.lessons.forEach(L => {
    P.push({ id: L.id + '-book', L, k: 'book', t: 'صَفَحاتُ الدَّرْسِ مِنْ كِتابي' });
    P.push({ id: L.id + '-intro', L, k: 'intro', t: 'أَهْدافي وَتَهْيِئَةٌ' }, { id: L.id + '-learn', L, k: 'learn', t: 'أَتَعَلَّمُ' }, { id: L.id + '-words', L, k: 'words', t: 'كَلِماتي الجَديدَةُ' });
    L.act.forEach((a, j) => P.push({ id: L.id + '-act' + (j + 1), L, k: 'act', a, j, t: 'نَشاطٌ ' + AR(j + 1) + ': ' + a.title }));
    P.push({ id: L.id + '-quiz', L, k: 'quiz', t: 'أَخْتَبِرُ نَفْسي' }, { id: L.id + '-sum', L, k: 'sum', t: 'أَتَعَلَّمُ وَأُطَبِّقُ' });
  });
  P.push({ id: 'review', t: 'المُراجَعَةُ الشّامِلَةُ', k: 'review' }, { id: 'self', t: 'تَقْويمي الذّاتِيُّ', k: 'self' }, { id: 'glossary', t: 'كَشّافُ المُصْطَلَحاتِ', k: 'glossary' },
    { id: 'refs', t: 'المَراجِعُ', k: 'refs' }, { id: 'teacher', t: 'دَليلُ المُعَلِّمِ وَجَدْوَلُ المَعاييرِ', k: 'teacher' });
  const SHORT = { book: 'كِتابي', intro: 'البِدايَةُ', learn: 'أَتَعَلَّمُ', words: 'كَلِماتي', quiz: 'الاخْتِبارُ', sum: 'أُطَبِّقُ' };
  const LV = ['', 'سَهْلٌ', 'مُتَوَسِّطٌ', 'تَحَدٍّ'];
  const lessonKeys = L => [...L.act.map((_, j) => L.id + '-act' + (j + 1)), L.id + '-quiz'];
  const lessonStars = L => lessonKeys(L).filter(k => S.stars[k]).length;

  /* ---------- الأصوات (اختيارية، مغلقة افتراضيًا) ---------- */
  let ac = null; S.snd = !!S.snd;
  function sfx(ok) { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880, 1046] : [330, 262]; notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f;
      const t = ac.currentTime + i * .11; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3); }); } catch (e) {} }

  /* ---------- التغذية الراجعة ---------- */
  const PRAISE = ['أَحْسَنْتَ!', 'رائِعٌ، بارَكَ اللهُ فيكَ!', 'إِجابَةٌ صَحيحَةٌ، أَنْتَ نَجْمٌ!', 'مُمْتازٌ، أَحْسَنْتَ التَّفْكيرَ!'];
  const GENTLE = ['قَريبٌ! فَكِّرْ مَرَّةً أُخْرى.', 'لا بَأْسَ، جَرِّبْ مَرَّةً ثانِيَةً.', 'مُحاوَلَةٌ جَميلَةٌ، اِقْرَأْ بِهُدوءٍ وَجَرِّبْ.'];
  const fbBox = () => h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
  function say(box, kind, extra) { box.className = 'fb ' + (kind === true ? 'ok' : kind === false ? 'no' : 'info');
    box.replaceChildren(kind === 'info' ? '' : h('b', null, pick(kind ? PRAISE : GENTLE) + ' '), extra ? h('span', null, extra) : '');
    void box.offsetWidth; box.classList.add('pop'); if (kind !== 'info') sfx(kind); }
  function toast(t) { const d = h('div', { class: 'toast', role: 'status' }, t); document.body.append(d); setTimeout(() => d.remove(), 3200); }
  function award(key, wrap) { const first = !S.stars[key]; S.stars[key] = 1; save(); updateStars();
    const nx = P[cur + 1];
    wrap.append(h('div', { class: 'done-banner' }, h('span', { class: 'big' }, starSvg()),
      h('div', null, h('b', null, first ? 'أَحْسَنْتَ! حَصَلْتَ عَلى نَجْمَةٍ.' : 'أَحْسَنْتَ! أَكْمَلْتَ هذا النَّشاطَ مَرَّةً أُخْرى.'), h('br'),
        nx ? h('button', { class: 'btn main', style: 'margin-top:.4rem', onclick: () => go(nx.id) }, 'إِلى: ' + nx.t) : '')));
    sfx(true); }
  const hintBtn = (hint, box) => hint ? h('button', { class: 'btn soft', type: 'button', onclick: () => say(box, 'info', 'تَلْميحٌ: ' + hint) }, ico('bulb'), 'تَلْميحٌ') : '';

  /* ---------- التعليق الصوتي المسجّل (اختياري، لا يعمل إلا بضغطة) ---------- */
  const AUD = new Audio(); AUD.preload = 'none'; let audBtn = null, queue = [];
  const spk = () => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'sst');
    s.innerHTML = '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'; return s; };
  const readOff = () => { const b = $('#bRead'); b && b.setAttribute('aria-pressed', 'false'); };
  function audStop() { AUD.pause(); queue = []; if (audBtn) audBtn.classList.remove('on'); audBtn = null; }
  function audPlay(b) { if (audBtn) audBtn.classList.remove('on'); audBtn = b; b.classList.add('on'); AUD.src = 'audio/' + b.dataset.a + '.mp3';
    const pr = AUD.play(); pr && pr.catch(() => {}); }
  const audNext = () => { if (audBtn) audBtn.classList.remove('on'); audBtn = null; if (queue.length) audPlay(queue.shift()); else readOff(); };
  AUD.onended = audNext;
  AUD.onerror = () => { if (audBtn) audBtn.classList.add('hidden'); audNext(); };
  const hasAud = id => window.AUDIO_IDS && AUDIO_IDS.indexOf(id) >= 0;
  const listen = id => { if (!hasAud(id)) return ''; const b = h('button', { class: 'say', type: 'button', 'data-a': id, 'aria-label': 'اِسْتَمِعْ' }, spk(), h('span', null, 'اِسْتَمِعْ'));
    b.onclick = e => { e.stopPropagation(); if (audBtn === b && !AUD.paused) { audStop(); readOff(); return; } queue = []; readOff(); audPlay(b); }; return b; };

  /* ---------- سؤال اختيار / صح وخطأ ---------- */
  function choiceQ(q, n, onDone, aid) {
    const fb = fbBox(); let wrong = 0, done = false, showB = null;
    const tf = q.type === 'tf';
    let opts = tf ? [['صَحيحٌ', true, '✓'], ['خَطَأٌ', false, '✗']] : q.o.map((t, i) => [t, i]);
    if (!tf && !q.keep) opts = shuffle(opts);
    const btns = opts.map(([t, v, mark], i) => {
      const b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'bul ui' }, mark || 'أبجد'[i]), h('span', null, t));
      b.onclick = () => { if (done) return;
        if (v === q.a) { done = true; b.classList.add('right'); btns.forEach(x => x.disabled = true); showB && showB.remove(); say(fb, true); onDone && onDone(wrong); }
        else { wrong++; b.classList.add('wrong', 'shake'); b.disabled = true; say(fb, false, wrong === 1 && q.hint ? q.hint : '');
          if (wrong >= 2 && !showB && btns.filter(x => !x.disabled).length > 1) { showB = h('button', { class: 'btn', type: 'button', onclick: () => {
            done = true; btns.forEach((x, k) => { x.disabled = true; if (opts[k][1] === q.a) x.classList.add('right', 'reveal'); }); showB.remove();
            say(fb, 'info', 'هذِهِ هِيَ الإِجابَةُ الصَّحيحَةُ، تَذَكَّرْها وَسَتَنْجَحُ في المَرَّةِ القادِمَةِ.'); onDone && onDone(wrong); } }, 'أَرِني الإِجابَةَ');
            actions.append(showB); } } };
      return b; });
    const actions = h('div', { class: 'actbar' }, q.hint ? hintBtn(q.hint, fb) : '');
    return h('div', { class: 'q' }, h('div', { class: 'qt' }, n ? h('span', { class: 'qn ui' }, AR(n)) : '', h('span', null, q.q, aid ? listen(aid) : '')),
      tf ? h('div', { class: 'tfrow' }, btns) : btns, actions, fb);
  }
  /* ---------- إجابة قصيرة ---------- */
  function shortQ(q, n, onDone, aid) {
    const fb = fbBox(), ta = h('textarea', { 'aria-label': 'اكتب إجابتك', placeholder: 'اُكْتُبْ إِجابَتَكَ هُنا…' }); let tries = 0, done = false;
    const model = () => h('span', null, (q.open ? 'مِثالٌ: ' : 'إِجابَةٌ نَموذَجِيَّةٌ: '), h('b', null, q.model.replace(/^مِثالٌ: /, '')));
    const chk = h('button', { class: 'btn main', type: 'button', onclick: () => {
      const v = norm(ta.value); if (v.length < 3) { say(fb, 'info', 'اُكْتُبْ جُمْلَتَكَ أَوَّلًا، أَوْ قُلْها لِمُعَلِّمِكَ.'); return; }
      if (q.open || q.keys.some(k => v.includes(k))) { if (!done) { done = true; onDone && onDone(tries); } say(fb, true, ''); fb.append(h('br'), model()); return; }
      tries++; say(fb, false, 'فَكِّرْ: ما الَّذي تَعَلَّمْتَهُ في الدَّرْسِ عَنْ هذا؟');
      if (tries >= 2 && !$('.mdl', act)) act.append(h('button', { class: 'btn mdl', type: 'button', onclick: e => { e.target.remove(); say(fb, 'info', ''); fb.append(model()); if (!done) { done = true; onDone && onDone(tries); } } }, 'أَرِني إِجابَةً نَموذَجِيَّةً'));
    } }, 'تَحَقَّقْ');
    const act = h('div', { class: 'actbar' }, chk);
    return h('div', { class: 'q' }, h('div', { class: 'qt' }, n ? h('span', { class: 'qn ui' }, AR(n)) : '', h('span', null, q.q, aid ? listen(aid) : '')), ta, act, fb);
  }
  function anyQ(q, n, onDone, aid) { return q.type === 'short' ? shortQ(q, n, onDone, aid) : choiceQ(q, n, onDone, aid); }

  /* ---------- الأنشطة ---------- */
  const ACT = {};
  ACT.mcq = (a, area, fb, done, L, j) => { const pre = L.id + '-a' + j;
    if (a.story) area.append(h('div', { class: 'story' }, h('b', null, 'القِصَّةُ: '), a.story, listen(pre + 's')));
    let left = a.qs.length; a.qs.forEach((q, i) => area.append(choiceQ(Object.assign({ type: 'mcq' }, q), i + 1, () => { if (--left === 0) done(); }, pre + 'q' + i)));
  };
  ACT.match = (a, area, fb, done) => {
    const L = shuffle(a.pairs.map((p, i) => [p[0], i])), R = shuffle(a.pairs.map((p, i) => [p[1], i]), true);
    let sel = null, left = a.pairs.length; const wrongs = {};
    const lb = L.map(([t, i]) => { const b = h('button', { class: 'tile k', type: 'button' }, t); b.onclick = () => { if (b.disabled) return; lb.forEach(x => x.classList.remove('sel')); rb.forEach(x => x.classList.remove('glow')); sel = i; b.classList.add('sel'); }; b._i = i; return b; });
    const rb = R.map(([t, i]) => { const b = h('button', { class: 'tile', type: 'button' }, t); b.onclick = () => {
      if (b.disabled) return; if (sel === null) { say(fb, 'info', 'اِخْتَرْ أَوَّلًا بِطاقَةً مِنَ العَمودِ المُلَوَّنِ.'); return; }
      const l = lb.find(x => x._i === sel);
      if (i === sel) { [b, l].forEach(x => { x.disabled = true; x.classList.remove('sel', 'glow'); x.classList.add('done'); }); sel = null; say(fb, true); if (--left === 0) done(); }
      else { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); wrongs[sel] = (wrongs[sel] || 0) + 1; say(fb, false, wrongs[sel] === 1 ? (a.hint || '') : '');
        if (wrongs[sel] >= 2) { rb.find(x => x._i === sel).classList.add('glow'); say(fb, 'info', 'اُنْظُرْ إِلى البِطاقَةِ المُضيئَةِ، فَهِيَ الَّتي تُناسِبُ اخْتِيارَكَ.'); } } }; b._i = i; return b; });
    area.append(h('div', { class: 'match' }, h('div', { class: 'col' }, lb), h('div', { class: 'col' }, rb)));
  };
  ACT.cloze = (a, area, fb, done) => {
    const parts = a.text.split('_'), slots = [], bank = shuffle([...a.blanks, ...a.extra]); let tries = 0;
    const chips = bank.map(w => { const c = h('button', { class: 'tile', type: 'button' }, w); c.onclick = () => { const s = slots.find(x => !x._w); if (!s) return; s._w = w; s._c = c; s.textContent = w; c.classList.add('used'); s.classList.remove('no'); }; return c; });
    const line = h('div', { class: 'cloze' }); parts.forEach((p, i) => { line.append(p); if (i < parts.length - 1) { const s = h('button', { class: 'slot', type: 'button', 'aria-label': 'فراغ ' + (i + 1) }, '…');
      s.onclick = () => { if (!s._w || s.classList.contains('ok')) return; s._c.classList.remove('used'); s._w = null; s.textContent = '…'; }; s._k = a.blanks[i]; slots.push(s); line.append(s); } });
    const chk = h('button', { class: 'btn main', type: 'button', onclick: () => {
      if (slots.some(s => !s._w)) { say(fb, 'info', 'اِمْلَأِ الفَراغاتِ كُلَّها أَوَّلًا.'); return; }
      let bad = 0; slots.forEach(s => { if (s._w === s._k) { s.classList.add('ok'); s.disabled = true; } else { bad++; s.classList.add('no'); s._c.classList.remove('used'); s._w = null; s.textContent = '…'; } });
      if (!bad) { say(fb, true); chk.disabled = true; help && help.remove(); done(); return; }
      tries++; say(fb, false, (tries === 1 && a.hint ? a.hint + ' ' : '') + 'أَعَدْتُ الكَلِماتِ غَيْرَ المُناسِبَةِ إِلى مَكانِها.');
      if (tries >= 2 && !help) { help = h('button', { class: 'btn', type: 'button', onclick: () => { const s = slots.find(x => !x.classList.contains('ok')); if (!s) return;
        if (s._w) { s._c.classList.remove('used'); } const c = chips.find(x => x.textContent === s._k); c.classList.add('used'); s._w = s._k; s._c = c; s.textContent = s._k; s.classList.add('ok'); s.disabled = true; say(fb, 'info', 'مَلَأْتُ لَكَ فَراغًا، أَكْمِلِ الباقِيَ.');
        if (slots.every(x => x.classList.contains('ok'))) { help.remove(); chk.disabled = true; done(); } } }, 'ساعِدْني بِكَلِمَةٍ'); bar.append(help); } } }, 'تَحَقَّقْ');
    let help = null; const bar = h('div', { class: 'actbar' }, chk);
    area.append(line, h('p', { class: 'src' }, 'اِضْغَطْ عَلى كَلِمَةٍ لِتَضَعَها في الفَراغِ، وَاضْغَطْ عَلى الفَراغِ لِتُفْرِغَهُ.'), h('div', { class: 'bank' }, chips), bar);
  };
  ACT.order = (a, area, fb, done) => {
    const withImg = a.items.some(x => x[0]); let tries = 0, sel = null, help = null;
    const list = h('ol', { class: 'order' + (withImg ? '' : ' txt') });
    const items = a.items.map(([im, lab], i) => { const li = h('li', { tabindex: 0, role: 'button', 'aria-label': lab }, h('span', { class: 'pos' }), im ? img(im, lab, '') : '', h('span', null, lab)); li._i = i; return li; });
    shuffle(items, true).forEach(li => list.append(li));
    const renum = () => [...list.children].forEach((li, k) => { li.querySelector('.pos').textContent = AR(k + 1); });
    const clear = () => [...list.children].forEach(li => li.classList.remove('ok', 'no'));
    renum();
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (!li) return; clear();
      if (sel === null) { sel = li; li.classList.add('sel'); return; }
      if (sel !== li) { const a1 = sel, b1 = li, nxt = b1.nextSibling === a1 ? b1 : b1.nextSibling; list.insertBefore(b1, a1); list.insertBefore(a1, nxt); }
      sel.classList.remove('sel'); sel = null; renum(); });
    list.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } });
    if (window.Sortable) Sortable.create(list, { animation: 180, ghostClass: 'sortable-ghost', delay: 120, delayOnTouchOnly: true, onEnd: () => { renum(); clear(); if (sel) { sel.classList.remove('sel'); sel = null; } } });
    const chk = h('button', { class: 'btn main', type: 'button', onclick: () => {
      let bad = 0; [...list.children].forEach((li, k) => { const ok = li._i === k; li.classList.toggle('ok', ok); li.classList.toggle('no', !ok); if (!ok) bad++; });
      if (!bad) { say(fb, true, 'التَّرْتيبُ صَحيحٌ.'); chk.disabled = true; help && help.remove(); done(); return; }
      tries++; say(fb, false, 'البِطاقاتُ الخَضْراءُ في مَكانِها الصَّحيحِ، رَتِّبِ الباقِيَ. ' + (tries === 1 && a.hint ? a.hint : ''));
      if (tries >= 2 && !help) { help = h('button', { class: 'btn', type: 'button', onclick: () => { const kids = [...list.children]; const k = kids.findIndex((li, j) => li._i !== j); if (k < 0) return;
        const want = kids.find(li => li._i === k); list.insertBefore(want, kids[k]); renum(); clear(); [...list.children].slice(0, k + 1).forEach(li => li.classList.add('ok')); say(fb, 'info', 'وَضَعْتُ لَكَ بِطاقَةً في مَكانِها، أَكْمِلْ أَنْتَ.'); } }, 'ساعِدْني بِخُطْوَةٍ'); bar.append(help); } } }, 'تَحَقَّقْ');
    const bar = h('div', { class: 'actbar' }, chk);
    area.append(h('p', { class: 'src' }, 'اِضْغَطْ عَلى بِطاقَتَيْنِ لِتُبَدِّلَ مَكانَيْهِما، أَوِ اسْحَبْ بِإِصْبَعِكَ. الرَّقْمُ يُبَيِّنُ التَّرْتيبَ.'), list, bar);
  };
  ACT.sort = (a, area, fb, done) => {
    let sel = null, left = a.cards.length; const wrongs = new Map();
    const pool = h('div', { class: 'pool' }), bins = a.bins.map((t, i) => h('div', { class: 'bin b' + i, role: 'button', tabindex: 0, 'aria-label': t }, h('h4', null, t)));
    const place = (card, bi) => {
      bins.forEach(b => b.classList.remove('glow'));
      if (card._b === bi) { card.disabled = true; card.classList.remove('sel'); card.classList.add('done'); bins[bi].append(card); sel = null; say(fb, true); if (--left === 0) done(); return true; }
      const n = (wrongs.get(card) || 0) + 1; wrongs.set(card, n); pool.prepend(card); card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 450);
      say(fb, false, n >= 2 ? 'اُنْظُرْ إِلى السَّلَّةِ المُضيئَةِ.' : 'اِسْأَلْ نَفْسَكَ: هَلْ هذا يُفْرِحُ جاري أَمْ يُؤْذيهِ؟'); if (n >= 2) bins[card._b].classList.add('glow'); return false; };
    shuffle(a.cards).forEach(([t, b]) => { const c = h('button', { class: 'tile', type: 'button' }, t); c._b = b; c.onclick = () => { if (c.disabled) return; pool.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); sel = c; c.classList.add('sel'); }; pool.append(c); });
    bins.forEach((b, i) => { const go2 = () => { if (!sel) { say(fb, 'info', 'اِخْتَرْ سُلوكًا أَوَّلًا، ثُمَّ اضْغَطْ عَلى السَّلَّةِ.'); return; } place(sel, i); };
      b.addEventListener('click', e => { if (e.target.closest('.tile')) return; go2(); }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go2(); } });
      if (window.Sortable) Sortable.create(b, { group: { name: 'srt', pull: false, put: true }, sort: false, filter: 'h4', onAdd: ev => { place(ev.item, i); } }); });
    if (window.Sortable) Sortable.create(pool, { group: { name: 'srt', pull: true, put: false }, sort: false, animation: 150, delay: 120, delayOnTouchOnly: true, filter: '.done' });
    area.append(pool, h('div', { class: 'bins' }, bins));
  };
  ACT.pick = (a, area, fb, done) => {
    let tries = 0, help = null;
    const cards = a.cards.map(([im, lab, ok]) => { const c = h('button', { class: 'pk', type: 'button', 'aria-pressed': 'false' }, im ? img(im, lab, '') : '', h('span', { class: im ? '' : 'txtonly' }, lab));
      c._ok = ok; c.onclick = () => { if (c.disabled) return; c.classList.toggle('on'); c.classList.remove('no', 'glow'); c.setAttribute('aria-pressed', c.classList.contains('on')); }; return c; });
    const chk = h('button', { class: 'btn main', type: 'button', onclick: () => {
      const wrongSel = cards.filter(c => c.classList.contains('on') && !c._ok), miss = cards.filter(c => !c.classList.contains('on') && c._ok);
      if (!wrongSel.length && !miss.length) { cards.forEach(c => { c.disabled = true; if (c._ok) c.classList.add('okk'); }); say(fb, true, 'اخْتَرْتَ كُلَّ الآدابِ الصَّحيحَةِ.'); chk.disabled = true; help && help.remove(); done(); return; }
      tries++; wrongSel.forEach(c => c.classList.add('no'));
      say(fb, false, (wrongSel.length ? 'البِطاقاتُ البُرْتُقالِيَّةُ لَيْسَتْ مِنْ آدابِ المَسْجِدِ. ' : '') + (miss.length ? 'وَبَقِيَ ' + AR(miss.length) + ' مِنَ الآدابِ لَمْ تَخْتَرْها.' : ''));
      if (tries >= 2 && !help && miss.length) { help = h('button', { class: 'btn', type: 'button', onclick: () => { const m = cards.find(c => !c.classList.contains('on') && c._ok); if (m) { m.classList.add('glow'); say(fb, 'info', 'اُنْظُرِ البِطاقَةَ المُضيئَةَ.'); } } }, 'ساعِدْني'); bar.append(help); } } }, 'تَحَقَّقْ');
    const bar = h('div', { class: 'actbar' }, chk);
    area.append(h('div', { class: 'picks' }, cards), bar);
  };
  ACT.house3d = (a, area, fb, done, L) => {
    let next = 0; const wrongs = {};
    const sc = scene3d('house', area, { mode: 'build' }, 'اِضْغَطِ الأَرْكانَ بِالتَّرْتيبِ، وَأَدِرِ البَيْتَ بِإِصْبَعِكَ.');
    const btns = shuffle(a.items.map((t, i) => [t, i]), true).map(([t, i]) => { const b = h('button', { class: 'tile k', type: 'button' }, t); b._i = i;
      b.onclick = () => { if (b.disabled) return;
        if (i === next) { b.disabled = true; b.classList.remove('glow'); b.classList.add('done'); b.prepend(h('span', { class: 'ui' }, AR(i + 1) + ' ')); sc.build(i); next++; say(fb, true, next < 5 ? 'اِرْتَفَعَ عَمودُ «' + t + '».' : '');
          if (next === 5) { say(fb, true, 'اكْتَمَلَ بَيْتُ الإِسْلامِ عَلى أَرْكانِهِ الخَمْسَةِ.'); done(); } }
        else { wrongs[next] = (wrongs[next] || 0) + 1; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450);
          say(fb, false, wrongs[next] === 1 ? a.hint : 'اُنْظُرْ إِلى البِطاقَةِ المُضيئَةِ.'); if (wrongs[next] >= 2) btns.find(x => x._i === next).classList.add('glow'); } }; return b; });
    sc.ctl.append(h('div', { class: 'grid g3', style: 'grid-template-columns:repeat(auto-fit,minmax(120px,1fr))' }, btns));
    sc.reset();
  };

  /* ---------- المشاهد ثلاثية الأبعاد مع البدائل ---------- */
  function scene3d(kind, parent, opt, cap) {
    const view = h('div', { class: 'view', role: 'img', 'aria-label': cap }), ctl = h('div', { class: 'ctl' });
    const wrap = h('div', { class: 's3d' }, view, h('div', { class: 'cap' }, h('span', { class: 'tag3d' }, '3D'), h('span', null, cap)), ctl);
    parent.append(wrap);
    let api = null;
    const ok = window.Scenes3D && Scenes3D.ok;
    if (ok) { try { api = Scenes3D[kind](view, opt || {}); cleanup.push(() => api.dispose()); } catch (e) { api = null; } }
    if (!api) {
      view.style.cursor = 'default';
      if (kind === 'house') {
        const fh = h('div', { class: 'fbh' }, h('div', { class: 'roof' }, 'الإِسْلامُ'), h('div', { class: 'cols' }, [0, 1, 2, 3, 4].map(() => h('i')))); view.append(fh);
        const cols = [...fh.querySelectorAll('.cols i')], colors = ['#7fd3cf', '#8db9ec', '#f5cf6d', '#b9a3dc', '#f2a08f']; cols.forEach((c, i) => c.style.background = colors[i]);
        api = { reset() { cols.forEach(c => c.classList.remove('up')); fh.classList.add('miss'); }, build(i) { cols[i].classList.add('up'); if (cols.every(c => c.classList.contains('up'))) fh.classList.remove('miss'); },
          pull(i) { cols[i].classList.remove('up'); fh.classList.add('miss'); }, fix(i) { cols[i].classList.add('up'); fh.classList.remove('miss'); } };
        cols.forEach(c => c.classList.add('up')); fh.classList.remove('miss');
      } else { view.append(h('div', { class: 'nogl' }, h('div', null, ico(kind === 'mosque' ? 'mosque' : 'house'), h('p', null, 'العَرْضُ ثُلاثِيُّ الأَبْعادِ غَيْرُ مُتاحٍ في هذا الجِهازِ، اسْتَخْدِمِ الأَزْرارَ في الأَسْفَلِ.'))));
        api = { light() {}, open() {}, close() {}, foot() {} }; }
    }
    return Object.assign({}, api, { ctl, view });
  }
  function learnHouse(L, parent, cap) {
    const pillars = L.learn.filter(b => b.t === 'pillar'); const fb = fbBox();
    const info = i => { const p = pillars[i]; say(fb, 'info', ''); fb.append(h('b', null, 'الرُّكْنُ ' + p.n + ': ' + p.name), h('br'), p.x); };
    const sc = scene3d('house', parent, { mode: 'view', onPick: info }, cap);
    const chips = pillars.map((p, i) => h('button', { class: 'tile k', type: 'button', onclick: () => info(i) }, p.n + ' ' + p.name));
    let busy = false;
    const pull = h('button', { class: 'btn soft', type: 'button', onclick: () => { if (busy) return; busy = true; const i = Math.floor(Math.random() * 5); sc.pull(i);
      say(fb, 'info', 'سَحَبْنا عَمودَ «' + pillars[i].name + '» فَمالَ البَيْتُ! كَذلِكَ يُحافِظُ المُسْلِمُ عَلى أَرْكانِ الإِسْلامِ كُلِّها.'); setTimeout(() => { sc.fix(i); busy = false; }, 2600); } }, 'ماذا لَوْ سَحَبْنا عَمودًا؟');
    sc.ctl.append(h('div', { class: 'grid', style: 'grid-template-columns:repeat(auto-fit,minmax(130px,1fr))' }, chips), h('div', { class: 'actbar' }, pull), fb);
  }
  function learnFareej(L, parent, cap) {
    const fb = fbBox(), panel = h('div'); const lit = new Set();
    let sc;
    const open = i => { const s = L.fareej[i]; panel.replaceChildren(); fb.className = 'fb';
      if (lit.has(i)) { say(fb, 'info', 'هذا البَيْتُ مُضاءٌ بِالإِحْسانِ، اخْتَرْ بَيْتًا آخَرَ.'); return; }
      const opts = shuffle(s.o.map((t, k) => [t, k]));
      panel.append(h('p', null, h('b', null, 'البَيْتُ ' + AR(i + 1) + ': '), s.q, ' ماذا أَفْعَلُ؟'),
        ...opts.map(([t, k]) => { const b = h('button', { class: 'opt', type: 'button' }, t); b.onclick = () => {
          if (k === s.a) { lit.add(i); sc.light(i); houses[i].classList.add('done'); houses[i].disabled = true; panel.replaceChildren(); say(fb, true, 'أَضَأْتَ البَيْتَ بِإِحْسانِكَ.' + (lit.size === 4 ? ' أَضَأْتَ الفَريجَ كُلَّهُ، ما أَجْمَلَ الإِحْسانَ إِلى الجيرانِ!' : ''));
            if (lit.size === 4) S.stars[L.id + '-fareej'] = 1, save(); }
          else { b.classList.add('wrong', 'shake'); b.disabled = true; say(fb, false, 'هَلْ هذا يُفْرِحُ جارَكَ؟'); } }; return b; })); };
    sc = scene3d('fareej', parent, { onPick: open }, cap);
    const houses = L.fareej.map((_, i) => h('button', { class: 'tile k', type: 'button', onclick: () => open(i) }, ico('house'), 'البَيْتُ ' + AR(i + 1)));
    sc.ctl.append(h('div', { class: 'grid', style: 'grid-template-columns:repeat(4,1fr);gap:.4rem' }, houses), panel, fb);
  }
  function learnMosque(L, parent, cap) {
    const ph = L.learn.find(b => b.t === 'photos').list; const quote = id => { const m = (ph.find(x => x[0] === id) || [, ''])[1].match(/«([^»]+)»/); return m ? m[1] : ''; };
    const enterD = quote('l3-enter'), exitD = quote('l3-exit');
    const fb = fbBox(), panel = h('div'); const sc = scene3d('mosque', parent, {}, cap);
    const steps = [
      { q: 'أَنْتَ عِنْدَ بابِ المَسْجِدِ. بِأَيِّ رِجْلٍ تَدْخُلُ؟', o: ['اليُمْنى', 'اليُسْرى'], a: 0, ok: () => sc.foot('R'), msg: 'نَعَمْ، نُقَدِّمُ الرِّجْلَ اليُمْنى عِنْدَ الدُّخولِ.' },
      { q: 'ماذا تَقولُ وَأَنْتَ تَدْخُلُ؟', o: ['«' + enterD + '»', '«' + exitD + '»'], a: 0, ok: () => sc.open(), msg: 'فُتِحَ البابُ! أَهْلًا بِكَ في بَيْتِ اللهِ، صَلِّ رَكْعَتَيْنِ تَحِيَّةَ المَسْجِدِ.' },
      { q: 'انْتَهَتِ الصَّلاةُ. بِأَيِّ رِجْلٍ تَخْرُجُ؟', o: ['اليُمْنى', 'اليُسْرى'], a: 1, ok: () => sc.foot('L'), msg: 'نَعَمْ، نُقَدِّمُ الرِّجْلَ اليُسْرى عِنْدَ الخُروجِ.' },
      { q: 'ماذا تَقولُ وَأَنْتَ تَخْرُجُ؟', o: ['«' + enterD + '»', '«' + exitD + '»'], a: 1, ok: () => sc.close(), msg: 'طَبَّقْتَ آدابَ الدُّخولِ وَالخُروجِ.' }];
    let k = 0;
    const show = () => { panel.replaceChildren(); if (k >= steps.length) { panel.append(h('button', { class: 'btn', type: 'button', onclick: () => { k = 0; sc.foot(''); fb.className = 'fb'; fb.textContent = ''; show(); } }, 'أُعيدُ التَّجْرِبَةَ')); return; }
      const s = steps[k]; panel.append(h('p', null, h('b', null, AR(k + 1) + ' مِنْ ٤: '), s.q), ...s.o.map((t, i) => { const b = h('button', { class: 'opt', type: 'button' }, t);
        b.onclick = () => { if (i === s.a) { s.ok(); say(fb, true, s.msg); k++; show(); } else { b.classList.add('wrong', 'shake'); b.disabled = true; say(fb, false, k % 2 ? 'تَذَكَّرْ: عِنْدَ الدُّخولِ نَطْلُبُ الرَّحْمَةَ، وَعِنْدَ الخُروجِ نَطْلُبُ الفَضْلَ.' : 'تَذَكَّرْ صورَةَ الدُّخولِ وَالخُروجِ في الدَّرْسِ.'); } }; return b; })); };
    show(); sc.ctl.append(panel, fb);
  }

  /* ---------- عرض الكتل ---------- */
  function blocks(L, list, root) {
    let pillarGrid = null;
    list.forEach((b, bi) => { const id = L.id + '-b' + bi;
      if (b.t !== 'pillar') pillarGrid = null;
      switch (b.t) {
        case 'p': root.append(h('p', { class: 'lead' }, b.x, listen(id))); break;
        case 'hadith': root.append(h('blockquote', { class: 'hadith' }, h('div', null, 'قالَ رَسولُ اللهِ ﷺ: ', b.x), b.note ? h('div', { class: 'src', style: 'font-weight:400' }, b.note) : '', h('span', { class: 'cite' }, '(' + b.src + ')'))); break;
        case 'ayah': root.append(h('blockquote', { class: 'ayah' }, h('span', { class: 'q' }, '﴿' + b.x + '﴾'), h('span', { class: 'cite' }, '[' + b.src + ']'))); break;
        case 'box': root.append(h('div', { class: 'box' }, b.x, listen(id))); break;
        case 'note': root.append(h('div', { class: 'note' }, b.x)); break;
        case 'list': root.append(h('div', { class: 'card tint' }, h('b', null, 'مِنْ آدابِ الإِحْسانِ إِلى الجيرانِ أَنْ:'), listen(id), h('ul', { class: 'dots' }, b.items.map(x => h('li', null, x))))); break;
        case 'img': root.append(h('figure', { class: 'card', style: 'text-align:center;margin:1rem 0' }, img(b.img, b.cap), h('figcaption', null, b.cap, listen(id)))); break;
        case 'pillar': if (!pillarGrid) { pillarGrid = h('div', { class: 'pillars' }); root.append(pillarGrid); }
          pillarGrid.append(h('div', { class: 'pillar' }, h('span', { class: 'pn ui' }, b.n), h('h3', null, b.name), img(b.img, b.name), h('span', { class: 'tag-src' }, 'صورَةٌ مِنْ كِتابِ الطّالِبِ'), h('p', null, b.x), listen(id))); break;
        case 'steps': root.append(h('ol', { class: 'steps' }, b.list.map(([im, t], j) => h('li', null, img(im, t), h('div', null, t), listen(id + '-' + j))))); break;
        case 'photos': root.append(h('div', { class: 'photos' }, b.list.map(([im, t], j) => h('figure', { class: 'card', style: 'text-align:center' }, img(im, t), h('figcaption', null, t), listen(id + '-' + j))))); break;
        case '3d': { const fn = { house: learnHouse, fareej: learnFareej, mosque: learnMosque }[b.scene]; fn && fn(L, root, b.cap); break; }
      }
    });
  }

  /* ---------- قوالب الصفحات ---------- */
  function head(s, L, title, sub) {
    const d = L ? B.domains[L.dom] : null;
    s.append(h('div', { class: 'kick' }, d ? h('span', { class: 'chip' }, 'مَجالُ ' + d.name) : '', L ? h('span', { class: 'chip', style: 'background:#fff;border:1.5px solid var(--c)' }, L.title) : '', L ? h('span', { class: 'src' }, L.page) : ''),
      h('h1', { tabindex: -1 }, title), sub ? h('p', { class: 'src' }, sub) : '');
  }
  const R = {};
  R.cover = s => {
    s.classList.add('cover');
    const book = h('div', { class: 'book3d' }, h('div', { class: 'bk-back' }), h('div', { class: 'bk-pages' }), h('div', { class: 'bk-spine' }),
      h('div', { class: 'bk-front' }, h('div', { class: 'seal' }, ico('mosque')), h('h1', null, B.title), h('p', null, 'كِتابي التَّفاعُلِيُّ في التَّرْبِيَةِ الإِسْلامِيَّةِ')));
    const wrap = h('div', { class: 'book-wrap' }, book);
    if (!reduce) { const tilt = e => { const r = wrap.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; book.style.transform = `rotateY(${-22 + x * 30}deg) rotateX(${6 - y * 14}deg)`; };
      wrap.addEventListener('pointermove', tilt); wrap.addEventListener('pointerleave', () => book.style.transform = ''); }
    s.append(wrap, h('h2', { style: 'margin:.4rem 0 0' }, B.grade), h('p', { class: 'lead', style: 'margin:0' }, B.term),
      h('button', { class: 'start', type: 'button', onclick: () => go('toc') }, 'اِبْدَأِ الرِّحْلَةَ'),
      h('div', { class: 'cover-l' }, B.lessons.map(L => { const d = B.domains[L.dom]; return h('a', { href: '#' + L.id + '-intro', style: `border-color:${d.c};color:${d.c};background:${d.l}` }, ico(L.icon), L.title); })),
      h('p', { class: 'src', style: 'margin-top:1.2rem;max-width:560px' }, 'تَنَقَّلْ بِزِرَّيِ «التّالي» وَ«السّابِقُ» في الأَسْفَلِ، أَوْ مِنَ «الفِهْرِسِ» في الأَعْلى. زِرُّ «اِقْرَأْ لي» يَقْرَأُ الصَّفْحَةَ، وَ«ع+» يُكَبِّرُ الخَطَّ. يُحْفَظُ تَقَدُّمُكَ في هذا الجِهازِ.'));
  };
  R.toc = s => {
    head(s, null, 'الفِهْرِسُ التَّفاعُلِيُّ', 'اِضْغَطْ عَلى الدَّرْسِ لِتَبْدَأَهُ، أَوْ عَلى أَيِّ جُزْءٍ مِنْهُ لِتَنْتَقِلَ إِلَيْهِ مُباشَرَةً.');
    s.append(h('div', { class: 'grid g2' }, B.lessons.map((L, i) => { const d = B.domains[L.dom]; const pages = P.filter(p => p.L === L); const seen = pages.filter(p => S.seen[p.id]).length;
      return h('div', { class: 'toc-card', style: `--lc:${d.c};--ll:${d.l}` },
        h('a', { class: 'top', href: '#' + L.id + '-intro' }, h('span', { class: 'ic' }, ico(L.icon)), h('div', null, h('div', { class: 'dm' }, 'الدَّرْسُ ' + AR(i + 1) + ' · مَجالُ ' + d.name), h('h3', null, L.title), h('div', { class: 'src' }, L.page))),
        h('div', { class: 'meter', title: 'تقدمك' }, h('i', { style: `width:${Math.round(seen / pages.length * 100)}%` })),
        h('div', { class: 'src', style: 'display:flex;align-items:center;gap:.3rem' }, starSvg(), 'النُّجومُ: ' + AR(lessonStars(L)) + ' مِنْ ' + AR(lessonKeys(L).length)),
        h('nav', { class: 'subs', 'aria-label': 'أجزاء الدرس' }, pages.map(p => h('a', { href: '#' + p.id, class: S.seen[p.id] ? 'seen' : '' }, p.k === 'act' ? 'نَشاطٌ ' + AR(p.j + 1) : SHORT[p.k])))); })),
      h('h2', { style: 'margin-top:1.4rem' }, 'بَعْدَ الدُّروسِ'),
      h('div', { class: 'toc-more' }, P.filter(p => !p.L && p.k).map(p => h('a', { href: '#' + p.id }, ico({ review: 'star', self: 'heart', glossary: 'bulb', refs: 'screen', teacher: 'tree' }[p.k] || 'star'), p.t))));
    // لكل عنصر في الفهرس شكل SVG من مكتبة الرسوم (svg.ico)
    s.querySelectorAll('.toc-more svg').forEach(x => { x.style.width = '2rem'; x.style.height = '2rem'; });
  };
  R.book = (s, p) => { const L = p.L, pages = BOOKPAGES[L.id] || [];
    head(s, L, 'صَفَحاتُ الدَّرْسِ مِنْ كِتابي', 'هذِهِ صَفَحاتُ الدَّرْسِ كَما في كِتابِ الطّالِبِ. اِضْغَطْ عَلى الصَّفْحَةِ لِتُكَبِّرَها.');
    const open = i => { let k = i; const im = h('img', { alt: '' }), cap = h('b');
      const set = () => { im.src = 'img/page-' + pages[k][0] + '.jpg'; im.alt = 'صفحة ' + pages[k][1]; cap.textContent = 'صَفْحَةُ ' + pages[k][1]; im.classList.remove('z'); pv.disabled = k === 0; nx.disabled = k === pages.length - 1; };
      const close = () => { box.remove(); removeEventListener('keydown', key); };
      const key = e => { if (e.key === 'Escape') close(); };
      const pv = h('button', { class: 'tb', type: 'button', 'aria-label': 'الصفحة السابقة', onclick: () => { k--; set(); } }, '→'), nx = h('button', { class: 'tb', type: 'button', 'aria-label': 'الصفحة التالية', onclick: () => { k++; set(); } }, '←');
      im.onclick = () => im.classList.toggle('z');
      const box = h('div', { class: 'lightbox', role: 'dialog', 'aria-label': 'صفحة من الكتاب' }, h('div', { class: 'lb-bar' }, pv, cap, nx, h('button', { class: 'tb home', type: 'button', onclick: close }, 'إِغْلاقٌ ✕')), h('div', { class: 'lb-img' }, im), h('p', { class: 'lb-hint' }, 'اِضْغَطْ عَلى الصّورَةِ لِتَكْبيرِها أَكْثَرَ، وَاسْحَبْ لِتَتَحَرَّكَ فيها.'));
      box.addEventListener('click', e => { if (e.target === box) close(); }); addEventListener('keydown', key); cleanup.push(close);
      document.body.append(box); set(); };
    s.append(h('div', { class: 'bookpages' }, pages.map(([n, pg], i) => h('button', { class: 'bp', type: 'button', onclick: () => open(i), 'aria-label': 'كبّر صفحة ' + pg }, h('img', { src: 'img/page-' + n + '.jpg', alt: 'صفحة ' + pg + ' من كتاب الطالب', loading: 'lazy' }), h('span', null, 'صَفْحَةُ ' + pg)))),
      h('p', { class: 'src' }, 'المَصْدَرُ: كِتابُ التَّرْبِيَةِ الإِسْلامِيَّةِ، الصَّفُّ الثّاني الابْتِدائِيُّ، الفَصْلُ الدِّراسِيُّ الثّاني. صَفَحاتُ الأَنْشِطَةِ غَيْرُ مَعْروضَةٍ هُنا؛ أَنْشِطَةُ الدَّرْسِ داخِلَ هذا الكُتَيِّبِ.'));
  };
  R.intro = (s, p) => { const L = p.L, hk = L.hook;
    head(s, L, L.title);
    s.append(h('h2', null, 'أَهْدافي في هذا الدَّرْسِ ', listen(L.id + '-goals')), h('p', { class: 'src' }, 'في نِهايَةِ الدَّرْسِ أَسْتَطيعُ أَنْ:'),
      h('ol', { class: 'goals' }, L.goals.map((g, i) => h('li', null, h('span', { class: 'n ui' }, AR(i + 1)), h('span', null, g)))));
    const ans = h('div', { class: 'fb' }); let shown = false;
    s.append(h('h2', { style: 'margin-top:1.2rem' }, 'هَيّا نُفَكِّرُ'), h('div', { class: 'hook' }, h('svg', { class: 'av', 'aria-hidden': 'true', html: '<use href="#' + hk.who + '"/>' }),
      h('div', { class: 'bubble' }, h('p', null, hk.text), h('p', { class: 'qq' }, hk.q, listen(L.id + '-hook')),
        h('button', { class: 'btn soft', type: 'button', onclick: e => { if (shown) return; shown = true; e.currentTarget.remove(); say(ans, 'info', hk.a); ans.append(listen(L.id + '-hooka')); } }, 'فَكَّرْتُ، أَرِني الجَوابَ'), ans)));
  };
  R.learn = (s, p) => { head(s, p.L, 'أَتَعَلَّمُ: ' + p.L.title); blocks(p.L, p.L.learn, s); };
  R.words = (s, p) => { head(s, p.L, 'كَلِماتي الجَديدَةُ', 'اِضْغَطْ عَلى البِطاقَةِ لِتَقْلِبَها وَتَقْرَأَ مَعْناها، ثُمَّ اضْغَطْ مَرَّةً أُخْرى لِتُعيدَها.');
    s.append(h('div', { class: 'flips' }, p.L.vocab.map(([t, d], i) => { const b = h('button', { class: 'flip', type: 'button', 'aria-label': t + ': ' + d },
      h('div', { class: 'in' }, h('div', { class: 'f' }, t, h('small', null, 'اِقْلِبْني')), h('div', { class: 'b' }, d))); b.onclick = () => b.classList.toggle('on'); return h('div', { class: 'wcard' }, b, listen(p.L.id + '-v' + i)); }))); };
  R.act = (s, p) => { const a = p.a, L = p.L;
    head(s, L, a.title);
    const lv = h('span', { class: 'lvl', title: 'مستوى النشاط' }); for (let i = 0; i < 3; i++) { const st = starSvg(); if (i >= a.level) st.style.opacity = '.25'; lv.append(st); } lv.append(' ' + LV[a.level]);
    s.querySelector('.kick').append(lv);
    const fb = fbBox(), area = h('div'), wrap = h('div');
    s.append(h('p', { class: 'task' }, a.task, listen(L.id + '-a' + p.j)), h('div', { class: 'actbar' }, hintBtn(a.hint, fb)), area, fb, wrap);
    let fin = false; const done = () => { if (fin) return; fin = true; award(p.id, wrap); };
    (ACT[a.type] || (() => area.append('—')))(a, area, fb, done, L, p.j);
  };
  R.quiz = (s, p) => { const L = p.L; head(s, L, 'أَخْتَبِرُ نَفْسي', 'أَجِبْ عَنِ الأَسْئِلَةِ؛ تَظْهَرُ لَكَ النَّتيجَةُ فَوْرًا، وَيُمْكِنُكَ المُحاوَلَةُ مِنْ جَديدٍ.');
    const wrap = h('div'); let left = L.quiz.length, first = 0;
    L.quiz.forEach((q, i) => s.append(anyQ(q, i + 1, w => { if (!w) first++; if (--left === 0) { wrap.append(h('div', { class: 'box' }, 'أَجَبْتَ عَنْ ' + AR(first) + ' مِنْ ' + AR(L.quiz.length) + ' أَسْئِلَةٍ مِنَ المُحاوَلَةِ الأولى. كُلُّ مُحاوَلَةٍ تُعَلِّمُكَ شَيْئًا جَديدًا!')); award(p.id, wrap); } }, L.id + '-q' + i)));
    s.append(wrap); };
  R.sum = (s, p) => { const L = p.L; head(s, L, 'أَتَعَلَّمُ وَأُطَبِّقُ'); s.querySelector('h1').append(' ', listen(L.id + '-sum'));
    const ap = S.apply[L.id] = S.apply[L.id] || {};
    s.append(h('div', { class: 'sum2' },
      h('div', { class: 'card tint' }, h('h3', null, ico('bulb'), 'تَعَلَّمْتُ'), h('ul', { class: 'dots' }, L.sum.learn.map(x => h('li', null, x)))),
      h('div', { class: 'card' }, h('h3', null, ico('heart'), 'أُطَبِّقُ في حَياتي'), h('p', { class: 'src' }, 'ضَعْ عَلامَةً عَلى ما طَبَّقْتَهُ:'),
        h('ul', { class: 'apply' }, L.sum.apply.map((x, i) => { const b = h('button', { type: 'button', 'aria-pressed': ap[i] ? 'true' : 'false' }, h('span', { class: 'bx' }), x);
          b.onclick = () => { ap[i] = !ap[i]; b.setAttribute('aria-pressed', ap[i]); save(); if (ap[i]) sfx(true); }; return h('li', null, b); })))));
    const n = lessonStars(L), all = lessonKeys(L).length;
    if (n === all) s.append(h('div', { style: 'text-align:center' }, h('div', { class: 'stamp in' }, 'أَتْمَمْتُ', h('br'), 'دَرْسَ', h('br'), L.title.replace(/[ً-ْ]/g, '')), h('p', null, 'جَمَعْتَ كُلَّ نُجومِ الدَّرْسِ، بارَكَ اللهُ فيكَ!')));
    else s.append(h('div', { class: 'box', style: 'background:#fff8e6' }, 'جَمَعْتَ ' + AR(n) + ' مِنْ ' + AR(all) + ' نُجومٍ في هذا الدَّرْسِ. أَكْمِلْ: ',
      lessonKeys(L).filter(k => !S.stars[k]).map(k => { const pp = P.find(x => x.id === k); return h('a', { href: '#' + k, style: 'margin-inline:.3rem' }, pp.k === 'quiz' ? 'الاخْتِبارَ' : 'النَّشاطَ ' + AR(pp.j + 1)); })));
  };
  R.review = (s, p) => { head(s, null, 'المُراجَعَةُ الشّامِلَةُ', 'أَسْئِلَةٌ مِنَ الدُّروسِ الأَرْبَعَةِ. بِجانِبِ كُلِّ سُؤالٍ اسْمُ دَرْسِهِ لِتَعودَ إِلَيْهِ إِنِ احْتَجْتَ.');
    const wrap = h('div'); let left = B.review.length;
    B.review.forEach((q, i) => { const L = B.lessons.find(x => x.id === q.from), d = B.domains[L.dom];
      const el = anyQ(q, i + 1, () => { if (--left === 0) award('review', wrap); }, 'rv-q' + i);
      el.prepend(h('a', { href: '#' + L.id + '-learn', class: 'chip', style: `float:left;background:${d.l};color:${d.c};text-decoration:none` }, L.title)); s.append(el); });
    s.append(wrap); };
  const FACES = [['أَتْقَنْتُ', '<circle cx="12" cy="12" r="10" fill="#ffd166" stroke="#1d2a44" stroke-width="1.5"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M7.5 14q4.5 4 9 0" fill="none" stroke="#1d2a44" stroke-width="1.6" stroke-linecap="round"/>'],
    ['أَحْتاجُ تَدْريبًا', '<circle cx="12" cy="12" r="10" fill="#bde0fe" stroke="#1d2a44" stroke-width="1.5"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M8 15h8" stroke="#1d2a44" stroke-width="1.6" stroke-linecap="round"/>'],
    ['لَمْ أَفْهَمْ بَعْدُ', '<circle cx="12" cy="12" r="10" fill="#e9e3f7" stroke="#1d2a44" stroke-width="1.5"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M8 16q4-2.5 8 0" fill="none" stroke="#1d2a44" stroke-width="1.6" stroke-linecap="round"/>']];
  R.self = s => { head(s, null, 'تَقْويمي الذّاتِيُّ', 'لا تُوجَدُ إِجابَةٌ خاطِئَةٌ هُنا؛ اخْتَرْ بِصِدْقٍ ما يَصِفُكَ. تُحْفَظُ اخْتِياراتُكَ في هذا الجِهازِ.');
    B.lessons.forEach(L => { const d = B.domains[L.dom], st = S.self[L.id] = S.self[L.id] || { g: {}, t: '', w: '' };
      const sec = h('section', { class: 'self-l card', style: `border-color:${d.c}` }, h('h3', { style: `color:${d.c}` }, ico(L.icon), ' ', L.title));
      L.goals.forEach((g, gi) => { const row = h('div', { class: 'goal-row' }, h('p', null, g)); const fs = h('div', { class: 'faces', role: 'group', 'aria-label': g });
        FACES.forEach(([lab, svg], fi) => { const b = h('button', { class: 'face', type: 'button', 'aria-pressed': st.g[gi] === fi ? 'true' : 'false' }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', html: svg }), lab);
          b.onclick = () => { st.g[gi] = fi; save(); fs.querySelectorAll('.face').forEach((x, k) => x.setAttribute('aria-pressed', k === fi)); }; fs.append(b); });
        row.append(fs); sec.append(row); });
      const t1 = h('textarea', { placeholder: 'شَيْءٌ جَديدٌ تَعَلَّمْتُهُ…', 'aria-label': 'شيء جديد تعلمته' }); t1.value = st.t; t1.oninput = () => { st.t = t1.value; save(); };
      const t2 = h('textarea', { placeholder: 'سَأُطَبِّقُ في حَياتي…', 'aria-label': 'سأطبق في حياتي' }); t2.value = st.w; t2.oninput = () => { st.w = t2.value; save(); };
      sec.append(h('div', { class: 'grid g2', style: 'margin-top:.6rem' }, t1, t2)); s.append(sec); }); };
  R.glossary = s => { head(s, null, 'كَشّافُ المُصْطَلَحاتِ', 'كُلُّ الكَلِماتِ الجَديدَةِ مُرَتَّبَةً أَلِفْبائِيًّا. اُكْتُبْ في المُرَبَّعِ لِتَبْحَثَ.');
    const all = []; B.lessons.forEach(L => L.vocab.forEach(([t, d]) => all.push({ t, d, L })));
    const key = t => norm(t).replace(/^ال/, '');
    all.sort((a, b) => key(a.t).localeCompare(key(b.t), 'ar'));
    const box = h('input', { class: 'search', type: 'search', placeholder: 'اِبْحَثْ عَنْ كَلِمَةٍ…', 'aria-label': 'بحث' }), list = h('div', { class: 'gl' });
    const draw = () => { const q = norm(box.value); list.replaceChildren(...all.filter(e => !q || norm(e.t + ' ' + e.d).includes(q)).map(e => { const d = B.domains[e.L.dom];
      return h('div', { class: 'e', style: `--lc:${d.c}` }, h('b', null, e.t), h('span', null, e.d), h('a', { href: '#' + e.L.id + '-words' }, e.L.title)); }));
      if (!list.children.length) list.append(h('p', { class: 'src' }, 'لا تُوجَدُ نَتائِجُ، جَرِّبْ كَلِمَةً أُخْرى.')); };
    box.oninput = draw; draw(); s.append(box, list); };
  R.refs = s => { head(s, null, 'المَراجِعُ');
    s.append(h('ol', null, B.refs.map(r => h('li', { style: 'margin:.5rem 0' }, r))),
      h('div', { class: 'note' }, 'الصُّوَرُ الفوتوغْرافِيَّةُ في هذا الكُتَيِّبِ مَأْخوذَةٌ مِنْ صَفَحاتِ كِتابِ الطّالِبِ المَذْكورِ لِلِاسْتِخْدامِ التَّعْليمِيِّ داخِلَ الصَّفِّ. الرُّسومُ وَالمَشاهِدُ ثُلاثِيَّةُ الأَبْعادِ هَنْدَسِيَّةٌ مُبَسَّطَةٌ، وَلا تُصَوِّرُ الأَنْبِياءَ وَلا الذّاتَ الإِلهِيَّةَ.'),
      h('div', { class: 'note' }, 'نُصوصُ الآياتِ بِالرَّسْمِ العُثْمانِيِّ (رِوايَةُ حَفْصٍ)، وَطوبِقَتْ أَلْفاظُ الأَحاديثِ عَلى نُسَخِ الصَّحيحَيْنِ وَسُنَنِ ابْنِ ماجَهْ.')); };
  const CRIT = [
    ['الأَهْدافُ', 'صَفْحَةُ «أَهْدافي» في بِدايَةِ كُلِّ دَرْسٍ: ثَلاثَةُ أَهْدافٍ سُلوكِيَّةٍ بِصيغَةِ المُتَعَلِّمِ، مُتَدَرِّجَةٌ (تَذَكُّرٌ ← فَهْمٌ ← تَطْبيقٌ)، وَتُقاسُ في الأَنْشِطَةِ وَالاخْتِبارِ وَالتَّقْويمِ الذّاتِيِّ.', 1],
    ['تَكامُلُ المُحْتَوى', 'ثَلاثَةُ مَجالاتٍ مُتَرابِطَةٍ (الصَّلاةُ رُكْنٌ ← خُطُواتُها ← المَسْجِدُ وَآدابُهُ؛ الإِحْسانُ إِلى الجارِ)، وَرَبْطٌ بِالقُرْآنِ وَالسُّنَّةِ وَحَياةِ الطِّفْلِ (الأُسْرَةُ، الفَريجُ)، وَمُراجَعَةٌ شامِلَةٌ تَجْمَعُ الدُّروسَ.', 1],
    ['الإِبْداعُ', 'مَشاهِدُ ثُلاثِيَّةُ الأَبْعادِ تَفاعُلِيَّةٌ (بِناءُ بَيْتِ الإِسْلامِ، فَريجُ الإِحْسانِ، بابُ المَسْجِدِ)، وَتَقْليبُ صَفَحاتٍ، وَبِطاقاتُ مُفْرَداتٍ تَنْقَلِبُ، وَخَتْمُ إِتْمامِ الدَّرْسِ.', 1],
    ['الفِهْرِسُ وَكَشّافُ الاصْطِلاحاتِ', 'فِهْرِسٌ تَفاعُلِيٌّ بِرَوابِطَ لِكُلِّ جُزْءٍ وَمُؤَشِّرِ تَقَدُّمٍ، وَكَشّافُ مُصْطَلَحاتٍ أَلِفْبائِيٌّ بِبَحْثٍ وَرَوابِطَ إِلى دُروسِها.', 1],
    ['السَّلامَةُ اللُّغَوِيَّةُ', 'نُصوصٌ فَصيحَةٌ مَشْكولَةٌ، وَالآياتُ بِالرَّسْمِ العُثْمانِيِّ، وَأَلْفاظُ الأَحاديثِ مُطابَقَةٌ لِمَصادِرِها. (يُسْتَحْسَنُ مُراجَعَةٌ بَشَرِيَّةٌ أَخيرَةٌ لِلشَّكْلِ).', 1],
    ['الأَنْشِطَةُ', 'اثْنا عَشَرَ نَشاطًا مُتَدَرِّجًا (سَهْلٌ ← مُتَوَسِّطٌ ← تَحَدٍّ) بِسَبْعَةِ أَنْماطٍ: اخْتِيارٌ، تَوْصيلٌ، إِكْمالُ فَراغٍ، تَرْتيبٌ بِالسَّحْبِ، تَصْنيفٌ في سِلالٍ، اخْتِيارُ صُوَرٍ، بِناءٌ ثُلاثِيُّ الأَبْعادِ.', 1],
    ['الوَسائِطُ المُتَعَدِّدَةُ', 'صُوَرُ كِتابِ الطّالِبِ، وَرُسومٌ، وَمَشاهِدُ 3D، وَقِراءَةٌ صَوْتِيَّةٌ اخْتِيارِيَّةٌ («اِقْرَأْ لي»)، وَتَعْليقٌ صَوْتِيٌّ مُسَجَّلٌ لِلأَهْدافِ وَالشَّرْحِ وَالمُفْرَداتِ وَالأَنْشِطَةِ وَالأَسْئِلَةِ (زِرُّ «اِسْتَمِعْ» بِجانِبِ كُلِّ فِقْرَةٍ)، وَأَصْواتُ تَشْجيعٍ اخْتِيارِيَّةٌ.', 3],
    ['الفُروقُ الفَرْدِيَّةُ', 'تَلْميحاتٌ، وَ«أَرِني الإِجابَةَ» وَ«ساعِدْني» بَعْدَ مُحاوَلَتَيْنِ فَقَطْ، وَثَلاثَةُ مُسْتَوَياتٍ، وَتَكْبيرُ الخَطِّ، وَالقِراءَةُ الصَّوْتِيَّةُ، وَبَدائِلُ صُوَرِيَّةٌ وَنَصِّيَّةٌ، وَلا مُؤَقِّتَ وَلا عَدَّادَ أَخْطاءٍ.', 1],
    ['التَّقْويمُ', 'قَبْلِيٌّ (سُؤالُ التَّهْيِئَةِ)، وَتَكْوينِيٌّ (تَغْذِيَةٌ راجِعَةٌ فَوْرِيَّةٌ في كُلِّ نَشاطٍ)، وَخِتامِيٌّ (اخْتِبارُ كُلِّ دَرْسٍ وَالمُراجَعَةُ الشّامِلَةُ)، وَذاتِيٌّ (صَفْحَةُ تَقْويمي الذّاتِيِّ).', 1],
    ['العَرْضُ وَالإِخْراجُ', 'لَوْنٌ لِكُلِّ مَجالٍ، وَخَطٌّ عَرَبِيٌّ كَبيرٌ مِنَ اليَمينِ إِلى اليَسارِ، وَأَزْرارٌ كَبيرَةٌ لِلَّمْسِ، وَشَريطُ تَقَدُّمٍ، وَتَصْميمٌ مُتَجاوِبٌ لِلْحاسوبِ وَاللَّوْحِيِّ وَالهاتِفِ.', 1]];
  R.teacher = s => { head(s, null, 'دَليلُ المُعَلِّمِ وَجَدْوَلُ المَعاييرِ');
    s.append(h('h2', null, 'طَريقَةُ الاسْتِخْدامِ'), h('ul', { class: 'dots' },
      h('li', null, 'يَعْمَلُ الكُتَيِّبُ في المُتَصَفِّحِ عَلى الحاسوبِ وَالجِهازِ اللَّوْحِيِّ وَالهاتِفِ، وَيَحْتاجُ اتِّصالًا بِالإِنْتَرْنِتْ لِتَحْميلِ الخُطوطِ وَمَكْتَبَةِ العَرْضِ ثُلاثِيِّ الأَبْعادِ.'),
      h('li', null, 'لِكُلِّ دَرْسٍ تِسْعُ صَفَحاتٍ: صَفَحاتُ الدَّرْسِ مِنَ الكِتابِ، الأَهْدافُ وَالتَّهْيِئَةُ، أَتَعَلَّمُ، كَلِماتي، ثَلاثَةُ أَنْشِطَةٍ مُتَدَرِّجَةٍ، الاخْتِبارُ، أَتَعَلَّمُ وَأُطَبِّقُ.'),
      h('li', null, 'تُحْفَظُ النُّجومُ وَالتَّقْويمُ الذّاتِيُّ في المُتَصَفِّحِ نَفْسِهِ؛ وَلِلْبَدْءِ مِنْ جَديدٍ اسْتَخْدِمِ الزِّرَّ في أَسْفَلِ هذِهِ الصَّفْحَةِ.'),
      h('li', null, 'المَشاهِدُ ثُلاثِيَّةُ الأَبْعادِ تُدارُ بِالسَّحْبِ، وَلِكُلِّ مَشْهَدٍ أَزْرارٌ بَديلَةٌ تُؤَدّي الوَظيفَةَ نَفْسَها إِذا لَمْ يَدْعَمِ الجِهازُ العَرْضَ.')),
      h('h2', null, 'جَدْوَلُ المَعاييرِ'),
      h('div', { class: 'scroll-x' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'المِعْيارُ'), h('th', null, 'أَيْنَ طُبِّقَ في الكُتَيِّبِ'), h('th', null, 'الحالَةُ'))),
        h('tbody', null, CRIT.map(([c, w, st]) => h('tr', null, h('td', null, h('b', null, c)), h('td', null, w), h('td', { class: st === 1 ? 'ok-t' : 'part-t' }, st === 1 ? '✓ مُتَحَقِّقٌ' : '◐ مُتَحَقِّقٌ جُزْئِيًّا')))))),
      h('h2', null, 'حُدودٌ يَنْبَغي مَعْرِفَتُها'), h('ul', { class: 'dots' },
        h('li', null, 'صُوَرُ كِتابِ الطّالِبِ مُقْتَطَعَةٌ مِنْ صُوَرِ صَفَحاتٍ مُنْخَفِضَةِ الدِّقَّةِ، فَتَظْهَرُ صَغيرَةً.'),
        h('li', null, 'السُّلوكِيّاتُ الخاطِئَةُ في الأَنْشِطَةِ مَعْروضَةٌ نَصًّا لِعَدَمِ وُجودِ صُوَرٍ لَها في الكِتابِ.'),
        h('li', null, 'التَّعْليقُ الصَّوْتِيُّ مُوَلَّدٌ آلِيًّا بِالفُصْحى ثُمَّ حُوِّلَتْ نَبْرَتُهُ إِلى صَوْتِ المُعَلِّمِ، وَلا تُقْرَأُ الآياتُ وَالأَحاديثُ آلِيًّا؛ يَقْرَؤُها المُعَلِّمُ.')),
      h('div', { class: 'actbar', style: 'margin-top:1rem' }, h('button', { class: 'btn', type: 'button', onclick: e => { if (e.currentTarget.dataset.c) { try { localStorage.removeItem(KEY); } catch (x) {} S = { stars: {}, seen: {}, self: {}, apply: {}, fs: 1 }; updateStars(); toast('بَدَأْنا مِنْ جَديدٍ.'); go('cover'); } else { e.currentTarget.dataset.c = 1; e.currentTarget.textContent = 'اضْغَطْ مَرَّةً أُخْرى لِلتَّأْكيدِ'; } } }, 'مَسْحُ التَّقَدُّمِ وَالبَدْءُ مِنْ جَديدٍ'))); };

  /* ---------- التنقل ---------- */
  let cur = -1, cleanup = [];
  const go = id => { if (location.hash.slice(1) === id) route(); else location.hash = id; };
  function updateStars() { $('#starCount span').textContent = AR(Object.keys(S.stars).filter(k => S.stars[k] && P.some(p => p.id === k)).length); }
  function route() { const id = decodeURIComponent(location.hash.slice(1)) || 'cover'; let i = P.findIndex(p => p.id === id); if (i < 0) i = 0; show(i); }
  function show(i, quiet) {
    cleanup.forEach(f => { try { f(); } catch (e) {} }); cleanup = []; stopRead();
    const p = P[i], dir = i >= cur ? 'fwd' : 'back'; cur = i; S.seen[p.id] = 1; save();
    const d = p.L ? B.domains[p.L.dom] : null, root = document.documentElement.style;
    root.setProperty('--c', d ? d.c : '#6b4c9a'); root.setProperty('--cl', d ? d.l : '#f1ebf8');
    const stage = $('#stage'), old = stage.querySelector('.sheet:not(.leaving)');
    stage.querySelectorAll('.sheet.leaving').forEach(x => x.remove());
    const sheet = h('article', { class: 'sheet', id: 'sheet' });
    try { (R[p.k || p.id])(sheet, p); } catch (e) { sheet.append(h('p', null, 'حَدَثَ خَطَأٌ في عَرْضِ هذِهِ الصَّفْحَةِ.')); console.error(e); }
    if (old) { if (reduce || quiet) old.remove(); else { old.classList.add('leaving', 'out-' + dir); setTimeout(() => old.remove(), 560); } }
    if (!reduce && old && !quiet) sheet.classList.add('in-' + dir);
    stage.append(sheet);
    $('#crumbD').textContent = p.L ? 'مَجالُ ' + d.name + ' · ' + p.L.title : B.title;
    $('#crumbT').textContent = p.t;
    $('#pno').textContent = AR(i + 1) + ' / ' + AR(P.length);
    $('#progFill').style.width = ((i + 1) / P.length * 100) + '%';
    $('#bPrev').disabled = i === 0; $('#bNext').disabled = i === P.length - 1;
    document.title = p.t + ' | ' + B.title;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    const h1 = sheet.querySelector('h1'); h1 && h1.focus({ preventScroll: true });
  }
  $('#bPrev').onclick = () => cur > 0 && go(P[cur - 1].id);
  $('#bNext').onclick = () => cur < P.length - 1 && go(P[cur + 1].id);
  $('#bToc').onclick = () => go('toc');
  addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowLeft') $('#bNext').click(); if (e.key === 'ArrowRight') $('#bPrev').click(); });
  addEventListener('hashchange', route);

  /* ---------- حجم الخط، الصوت، القراءة ---------- */
  const setFs = v => { S.fs = Math.max(.85, Math.min(1.45, Math.round(v * 100) / 100)); document.documentElement.style.setProperty('--fs', S.fs); save(); };
  $('#bBig').onclick = () => setFs(S.fs + .1); $('#bSmall').onclick = () => setFs(S.fs - .1); setFs(S.fs);
  const sndUI = () => { $('#bSound').setAttribute('aria-pressed', S.snd); $('#sndWave').style.display = S.snd ? '' : 'none'; $('#sndOff').style.display = S.snd ? 'none' : ''; };
  $('#bSound').onclick = () => { S.snd = !S.snd; save(); sndUI(); if (S.snd) sfx(true); toast(S.snd ? 'أَصْواتُ التَّشْجيعِ تَعْمَلُ.' : 'أُطْفِئَتِ الأَصْواتُ.'); }; sndUI();
  function stopRead() { try { speechSynthesis.cancel(); } catch (e) {} audStop(); readOff(); }
  $('#bRead').onclick = () => {
    if ($('#bRead').getAttribute('aria-pressed') === 'true') { stopRead(); return; }
    const rec = [...document.querySelectorAll('#sheet .say:not(.hidden)')].filter(b => b.offsetParent);
    if (rec.length) { audStop(); $('#bRead').setAttribute('aria-pressed', 'true'); queue = rec.slice(1); audPlay(rec[0]); return; }
    if (!('speechSynthesis' in window)) { toast('القِراءَةُ الصَّوْتِيَّةُ غَيْرُ مُتاحَةٍ في هذا المُتَصَفِّحِ.'); return; }
    const c = $('#sheet').cloneNode(true); c.querySelectorAll('.hadith,.ayah,.s3d .view,.cap,svg,.src,.pos,.bul,.actbar,.say,script').forEach(x => x.remove());
    c.querySelectorAll('.flip .b').forEach(x => x.remove());
    const text = c.innerText || c.textContent; const voices = speechSynthesis.getVoices(); const v = voices.find(x => /^ar/i.test(x.lang));
    if (!v && voices.length) toast('لا يُوجَدُ صَوْتٌ عَرَبِيٌّ مُثَبَّتٌ في هذا الجِهازِ، وَقَدْ تَكونُ القِراءَةُ غَيْرَ واضِحَةٍ.');
    const chunks = text.replace(/\s+\n/g, '\n').split(/[\n.!؟?:]+/).map(x => x.trim()).filter(Boolean);
    $('#bRead').setAttribute('aria-pressed', 'true');
    chunks.forEach((t, k) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; if (v) u.voice = v; u.rate = .85; if (k === chunks.length - 1) u.onend = stopRead; speechSynthesis.speak(u); });
    if (!chunks.length) stopRead();
  };
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  updateStars();
  route();
  // إعادة رسم المشاهد بعد تحميل الخطوط لتظهر الكتابة العربية على اللوحات بالخط الصحيح
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (document.querySelector('.s3d canvas')) show(cur, true); });
})();
