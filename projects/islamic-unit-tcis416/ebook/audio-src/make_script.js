// يستخرج نصوص التعليق الصوتي من content.js: مقطع لكل كتلة. لا تُقرأ الآيات ولا الأحاديث آلياً.
global.window = {}; require('../content.js'); const B = window.BOOK;
const out = []; const add = (id, ...t) => out.push({ id, text: t.filter(Boolean).join(' ').replace(/ﷺ/g, 'صَلّى اللهُ عَلَيْهِ وَسَلَّمَ').replace(/[«»"]/g, '').replace(/\s+/g, ' ').trim() });
const end = s => /[.؟!:]$/.test(s.trim()) ? s : s + '.';
for (const L of B.lessons) {
  add(`${L.id}-goals`, 'أَهْدافي في هذا الدَّرْسِ: أَسْتَطيعُ أَنْ:', ...L.goals);
  add(`${L.id}-hook`, L.hook.text, L.hook.q);
  add(`${L.id}-hooka`, L.hook.a);
  L.learn.forEach((b, i) => { const k = `${L.id}-b${i}`;
    if (b.t === 'p' || b.t === 'box') add(k, b.x);
    if (b.t === 'pillar') add(k, 'الرُّكْنُ ' + ['الأَوَّلُ','الثّاني','الثّالِثُ','الرّابِعُ','الخامِسُ'][+'١٢٣٤٥'.indexOf(b.n)] + ': ' + end(b.name), b.x);
    if (b.t === 'list') add(k, 'مِنْ آدابِ الإِحْسانِ إِلى الجيرانِ أَنْ:', ...b.items);
    if (b.t === 'steps' || b.t === 'photos') b.list.forEach((x, j) => add(`${k}-${j}`, x[1]));
    if (b.t === 'img') add(k, end(b.cap));
  });
  L.vocab.forEach(([t, d], i) => add(`${L.id}-v${i}`, end(t), d));
  L.act.forEach((a, j) => { add(`${L.id}-a${j}`, end(a.title), a.task); (a.qs || []).forEach((q, k) => add(`${L.id}-a${j}q${k}`, q.q, ...q.o.map((o, n) => (n ? 'أَوْ: ' : '') + end(o)))); if (a.story) add(`${L.id}-a${j}s`, a.story); });
  L.quiz.forEach((q, k) => add(`${L.id}-q${k}`, q.q.replace(/…/g, '، '), ...(q.type === 'mcq' ? q.o.map((o, n) => (n ? 'أَوْ: ' : '') + end(o)) : q.type === 'tf' ? ['صَحيحٌ أَمْ خَطَأٌ؟'] : [])));
  add(`${L.id}-sum`, 'تَعَلَّمْتُ:', ...L.sum.learn, 'أُطَبِّقُ في حَياتي:', ...L.sum.apply);
}
B.review.forEach((q, k) => add(`rv-q${k}`, q.q.replace(/…/g, '، '), ...(q.type === 'mcq' ? q.o.map((o, n) => (n ? 'أَوْ: ' : '') + end(o)) : ['صَحيحٌ أَمْ خَطَأٌ؟'])));
require('fs').writeFileSync(__dirname + '/script.json', JSON.stringify(out, null, 1));
const words = out.reduce((s, x) => s + x.text.split(' ').length, 0);
console.log(out.length, 'clips', words, 'words');
