/* سحب وإفلات بأحداث المؤشر (فأرة ولمس وقلم)، مع النقر كبديل كامل.
   النقر بالمؤشر يُعالج هنا مباشرة (لا ننتظر حدث click) لأن بعض متصفحات اللمس
   تُسقط click إذا جاء مباشرة بعد سحب. لوحة المفاتيح تبقى على click العادي. */
(function () {
  'use strict';
  var THRESHOLD = 8;

  function attach(root, opts) {
    var st = null;            // حالة السحب
    var tap = null;           // حالة النقر الجاري
    var swallow = null;       // { el, until } لمنع click المكرر بعد نقرة عالجناها

    function zoneAt(x, y) {
      var el = document.elementFromPoint(x, y);
      return el ? el.closest(opts.zoneSelector) : null;
    }

    /* ---------- النقر ---------- */
    function tapDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      var el = opts.tapSelector ? e.target.closest(opts.tapSelector) : null;
      tap = el && root.contains(el) ? { el: el, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false } : null;
    }
    function tapMove(e) {
      if (tap && e.pointerId === tap.id && Math.abs(e.clientX - tap.x) + Math.abs(e.clientY - tap.y) >= THRESHOLD) tap.moved = true;
    }
    function tapUp(e) {
      if (!root.isConnected) { detachDoc(); return; }
      var t = tap; tap = null;
      if (!t || e.pointerId !== t.id || t.moved || (st && st.dragging)) return;
      var under = document.elementFromPoint(e.clientX, e.clientY);
      if (!under || !t.el.contains(under) || !t.el.isConnected) return;
      swallow = { el: t.el, until: Date.now() + 900 };
      opts.onTap(t.el, e);
    }
    function tapCancel() { tap = null; }
    function detachDoc() {
      document.removeEventListener('pointermove', tapMove, true);
      document.removeEventListener('pointerup', tapUp, true);
      document.removeEventListener('pointercancel', tapCancel, true);
    }
    if (opts.onTap) {
      root.addEventListener('pointerdown', tapDown);
      document.addEventListener('pointermove', tapMove, true);
      document.addEventListener('pointerup', tapUp, true);
      document.addEventListener('pointercancel', tapCancel, true);
    }

    /* ---------- السحب ---------- */
    function onDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      var item = e.target.closest(opts.itemSelector);
      if (!item || !root.contains(item)) return;
      if (opts.canDrag && !opts.canDrag(item, e)) return;
      st = { item: item, id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, dragging: false, ghost: null, hover: null, raf: 0 };
      document.addEventListener('pointermove', onMove, { passive: false });
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onCancel);
    }

    function startDrag() {
      var r = st.item.getBoundingClientRect();
      var g = st.item.cloneNode(true);
      g.removeAttribute('id');
      g.classList.add('drag-ghost');
      g.setAttribute('aria-hidden', 'true');
      g.style.width = r.width + 'px';
      g.style.height = r.height + 'px';
      g.style.left = r.left + 'px';
      g.style.top = r.top + 'px';
      document.body.appendChild(g);
      st.ghost = g;
      st.ox = st.sx - r.left;
      st.oy = st.sy - r.top;
      st.left = r.left; st.top = r.top;
      st.dragging = true;
      tap = null;
      st.item.classList.add('is-dragging');
      document.body.classList.add('dragging-now');
      if (opts.onStart) opts.onStart(st.item);
      tick();
    }

    function tick() {
      if (!st || !st.dragging) return;
      // تمرير تلقائي قرب حافتي الشاشة (للهاتف)، ولا تمرير ما دام الإصبع فوق منطقة إفلات
      var edge = 70, sp = 0;
      if (!st.hover) {
        if (st.y > window.innerHeight - edge) sp = Math.min(18, (st.y - (window.innerHeight - edge)) / 3);
        else if (st.y < edge + 40) sp = -Math.min(18, ((edge + 40) - st.y) / 3);
        if (sp) window.scrollBy(0, sp);
      }
      st.raf = requestAnimationFrame(tick);
    }

    function onMove(e) {
      if (!st || e.pointerId !== st.id) return;
      st.x = e.clientX; st.y = e.clientY;
      if (!st.dragging) {
        if (Math.abs(st.x - st.sx) + Math.abs(st.y - st.sy) < THRESHOLD) return;
        startDrag();
      }
      e.preventDefault();
      var dx = st.x - st.ox - st.left, dy = st.y - st.oy - st.top;
      st.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.08) rotate(-3deg)';
      var z = zoneAt(st.x, st.y);
      if (z !== st.hover) {
        if (st.hover) st.hover.classList.remove('drop-hover');
        if (z) z.classList.add('drop-hover');
        st.hover = z;
      }
    }

    function cleanup() {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      if (st) {
        cancelAnimationFrame(st.raf);
        if (st.hover) st.hover.classList.remove('drop-hover');
        st.item.classList.remove('is-dragging');
      }
      document.body.classList.remove('dragging-now');
    }

    function flyBack(g, item) {
      var r = item.getBoundingClientRect();
      g.style.transition = 'transform .28s cubic-bezier(.3,1.4,.6,1), opacity .28s';
      g.style.transform = 'translate(' + (r.left - parseFloat(g.style.left)) + 'px,' + (r.top - parseFloat(g.style.top)) + 'px)';
      setTimeout(function () { g.remove(); }, 300);
    }

    function onUp(e) {
      if (!st || e.pointerId !== st.id) return;
      var s = st;
      cleanup();
      st = null;
      if (!s.dragging) return; // نقرة عادية: يتولاها tapUp أو click
      swallow = { el: s.item, until: Date.now() + 600 };
      var z = zoneAt(s.x, s.y);
      var accepted = z ? opts.onDrop(s.item, z) : false;
      if (accepted) {
        s.ghost.style.transition = 'transform .18s ease-in, opacity .18s';
        s.ghost.style.opacity = '0';
        s.ghost.style.transform += ' scale(.6)';
        setTimeout(function () { s.ghost.remove(); }, 200);
      } else if (s.item.isConnected) {
        flyBack(s.ghost, s.item);
      } else {
        s.ghost.remove();
      }
    }

    function onCancel(e) {
      if (!st || e.pointerId !== st.id) return;
      var s = st;
      cleanup();
      st = null;
      if (s.ghost) s.ghost.remove();
    }

    root.addEventListener('pointerdown', onDown);
    // click بعد نقرة أو سحب عالجناه: يُتجاهل (أما click من لوحة المفاتيح فيمر)
    root.addEventListener('click', function (e) {
      if (swallow && Date.now() < swallow.until && swallow.el.contains(e.target) && e.detail !== 0) {
        swallow = null; e.stopPropagation(); e.preventDefault();
      }
    }, true);
    root.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest(opts.itemSelector)) e.preventDefault(); });
  }

  window.SOUQ_DRAG = { attach: attach };
})();
