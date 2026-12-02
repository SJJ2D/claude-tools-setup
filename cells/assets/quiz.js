// Shared quiz engine. Usage: <div id="quiz"></div><script>Quiz.mount('#quiz', {title, pass, next:{href,label}, retry:true, questions:[...]})</script>
// question types: {type:'mcq', q, options:[...], answer:index, why}  |  {type:'order', q, items:[correct order...], why}
const Quiz = (() => {
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  function mount(sel, cfg) {
    const root = document.querySelector(sel); let i = 0, score = 0; const qs = cfg.questions;
    const bar = `<div class="progress"><i></i></div>`;
    function render() {
      const q = qs[i]; root.innerHTML = bar + `<div class="card"><div class="mut">السؤال ${i + 1} من ${qs.length}</div><h2>${q.q}</h2><div class="opts"></div><div class="fbx"></div><div class="row" style="margin-top:12px"><button class="btn" id="chk">تحقّق</button></div></div>`;
      root.querySelector('.progress i').style.width = (i / qs.length * 100) + '%';
      const box = root.querySelector('.opts'), chk = root.querySelector('#chk'); let picked = null, order = [];
      if (q.type === 'order') {
        const pool = shuffle(q.items.slice());
        box.innerHTML = `<div class="note">اضغط البطاقات بالترتيب الصحيح.</div><div class="pool"></div><div class="ans card" style="min-height:56px;margin:8px 0"></div>`;
        const P = box.querySelector('.pool'), A = box.querySelector('.ans');
        pool.forEach(t => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = t; c.onclick = () => { if (c.parentNode === P) { A.appendChild(c); order.push(t) } else { P.appendChild(c); order = order.filter(x => x !== t) } }; P.appendChild(c) });
      } else {
        q.options.map((t, k) => [t, k]).forEach(([t, k]) => { const b = document.createElement('button'); b.className = 'opt'; b.textContent = t; b.onclick = () => { box.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); picked = k }; box.appendChild(b) });
      }
      chk.onclick = () => {
        let right;
        if (q.type === 'order') { if (order.length < q.items.length) return; right = order.join('|') === q.items.join('|') }
        else { if (picked === null) return; right = picked === q.answer; box.querySelectorAll('.opt').forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add('right'); else if (k === picked) b.classList.add('wrong') }) }
        if (right) score++;
        root.querySelector('.fbx').innerHTML = `<div class="fb ${right ? 'ok' : 'bad'}">${right ? '✔ إجابة صحيحة. ' : '✘ ليست الإجابة الصحيحة. '}${q.why || ''}${!right && q.type === 'order' ? '<br>الترتيب الصحيح: ' + q.items.join(' ← ') : ''}</div>`;
        chk.textContent = i < qs.length - 1 ? 'السؤال التالي' : 'النتيجة'; chk.onclick = () => { i++; i < qs.length ? render() : done() };
      };
    }
    function done() {
      const passed = score >= cfg.pass;
      root.innerHTML = `<div class="progress"><i style="width:100%"></i></div><div class="card" style="text-align:center"><h2>نتيجتك: ${score} من ${qs.length}</h2>
      <p class="${passed ? 'ok' : 'bad'}">${passed ? (cfg.passMsg || 'أحسنت! أتقنت مهارات هذا المسار.') : (cfg.failMsg || 'تحتاج إلى مراجعة النشاط مرة أخرى قبل الانتقال.')}</p>
      <div class="row" style="justify-content:center">${passed && cfg.next ? `<a class="btn" href="${cfg.next.href}">${cfg.next.label}</a>` : ''}
      ${!passed && cfg.back ? `<a class="btn amber" href="${cfg.back.href}">${cfg.back.label}</a>` : ''}<button class="btn alt" onclick="location.reload()">أعيد التقييم</button></div></div>`;
    }
    render();
  }
  return { mount };
})();
