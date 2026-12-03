/* مغامرة المجهر: لعبة المسار الأول (تلعيب). كل الرسوم مرسومة بالكود (SVG و Canvas). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const nqt = n => (n >= 3 && n <= 10 ? n + ' نقاط' : n + ' نقطة');
const times = n => (n === 2 ? 'مرتين' : (n >= 3 && n <= 10) ? n + ' مرات' : n + ' مرة');

/* ---------------- الأيقونات ---------------- */
const STAR_D = 'M12 2.6l2.85 5.95 6.55.82-4.8 4.53 1.22 6.5L12 17.25 6.18 20.4l1.22-6.5-4.8-4.53 6.55-.82z';
const I = {
  star: on => `<svg class="ic-star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_D}"/></svg>`,
  bulb: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  map: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  spkOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  spkOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#f6c343" stroke="#d69e2e" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="#92400e" stroke-width="2.2" stroke-linecap="round"/></svg>',
  replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="#2b6cb0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  medal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2l4 7 4-7" fill="none" stroke="#c53030" stroke-width="2.4"/><circle cx="12" cy="15" r="7" fill="#f6c343" stroke="#b7791f" stroke-width="2"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/* ---------------- الأوسمة ---------------- */
const BADGES = [
  { name: 'خبير المجهر', c: '#4fd1c5', c2: '#0f766e', icon: '<path d="M-6-13l7 3-4 9-7-3z"/><path d="M-1-3c7 1 9 7 6 13"/><path d="M-9 5h11"/><path d="M-10 12h20"/>' },
  { name: 'عين العالِم', c: '#68d391', c2: '#2f855a', icon: '<path d="M-14 0c6-9 22-9 28 0c-6 9-22 9-28 0z"/><circle r="5"/>' },
  { name: 'حارس النظرية', c: '#b794f4', c2: '#6b46c1', icon: '<rect x="-10" y="-12" width="20" height="24" rx="3"/><path d="M-5-5h10M-5 0h10M-5 5h6"/>' },
  { name: 'بطل الفرز', c: '#f6ad55', c2: '#c05621', icon: '<path d="M-13-3h26l-4 14h-18z"/><path d="M-8-3l5-9M8-3l-5-9M-7 4h14"/>' },
  { name: 'نجم المغامرة', c: '#f6e05e', c2: '#b7791f', icon: '<path d="M0-13l3.8 7.9 8.6 1.1-6.3 6 1.6 8.6L0 6.4l-7.7 4.2 1.6-8.6-6.3-6 8.6-1.1z"/>' }
];
function medal(b, earned = true) {
  const c = earned ? b.c : '#e2e8f0', c2 = earned ? b.c2 : '#a0aec0';
  return `<svg class="medal" viewBox="0 0 80 100" aria-hidden="true">
    <path d="M24 56L13 96l14-7 8 10 7-36z" fill="${earned ? '#e53e3e' : '#cbd5e0'}"/>
    <path d="M56 56l11 40-14-7-8 10-7-36z" fill="${earned ? '#3182ce' : '#cbd5e0'}"/>
    <circle cx="40" cy="40" r="33" fill="${c2}"/><circle cx="40" cy="40" r="28" fill="${c}"/>
    <circle cx="40" cy="40" r="21" fill="#fff" opacity=".93"/>
    <g transform="translate(40 40)" fill="none" stroke="${c2}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${b.icon}</g>
  </svg>`;
}

/* ---------------- الصوت (WebAudio، مغلق في البداية) ---------------- */
const Snd = (() => {
  let ctx = null, on = false;
  const AC = window.AudioContext || window.webkitAudioContext;
  function tone(f, d = 0.12, type = 'sine', when = 0, vol = 0.12) {
    if (!on || !AC) return;
    try {
      ctx = ctx || new AC();
      const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.03);
    } catch (e) { /* الصوت اختياري */ }
  }
  return {
    toggle() { on = !on; if (on && AC) { try { ctx = ctx || new AC(); ctx.resume && ctx.resume(); } catch (e) {} } return on; },
    ok() { tone(660, 0.1); tone(880, 0.16, 'sine', 0.09); },
    bad() { tone(196, 0.2, 'square', 0, 0.05); },
    tap() { tone(520, 0.05, 'sine', 0, 0.05); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', i * 0.11)); }
  };
})();

/* ---------------- الحالة والحفظ ---------------- */
const KEY = 'cells-low-adventure-v1';
const fresh = () => ({ st: [0, 1, 2, 3].map(() => ({ done: false, stars: 0, pts: 0 })), refl: ['', '', ''], errs: {} });
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && Array.isArray(s.st) && s.st.length === 4) return Object.assign(fresh(), s); } catch (e) {} return fresh(); })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const totalPts = () => S.st.reduce((a, s) => a + s.pts, 0);
const totalStars = () => S.st.reduce((a, s) => a + s.stars, 0);
const unlocked = i => i === 0 || S.st[i - 1].done;
const allDone = () => S.st.every(s => s.done);
let R = null; // حالة المحاولة الحالية في المرحلة

/* ---------------- الشاشات ---------------- */
function show(id) {
  ['intro', 'stage', 'final'].forEach(k => { $('#scr-' + k).hidden = k !== id; });
  window.scrollTo(0, 0);
}
function fb(el, ok, html) { el.className = 'fb ' + (ok ? 'ok' : 'bad'); el.innerHTML = html; el.hidden = false; }
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function reveal(el) { setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }

/* ---------------- السحب أو الضغط ---------------- */
function dropAt(x, y) { const n = document.elementFromPoint(x, y); return n && n.closest('[data-drop]'); }
function pickable(el, { onTap, onDrop, touchDrag = false }) {
  let sx = 0, sy = 0, drag = false, ghost = null, pid = null, suppress = false;
  el.addEventListener('pointerdown', e => {
    if (e.button > 0 || el.disabled) return;
    if (e.pointerType === 'touch' && !touchDrag) return;
    sx = e.clientX; sy = e.clientY; pid = e.pointerId; drag = false;
    try { el.setPointerCapture(pid); } catch (er) {}
  });
  el.addEventListener('pointermove', e => {
    if (pid !== e.pointerId) return;
    if (!drag && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
      drag = true; ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.classList.remove('sel');
      ghost.style.width = el.getBoundingClientRect().width + 'px'; document.body.appendChild(ghost); el.classList.add('dragging');
    }
    if (drag) {
      ghost.style.left = (e.clientX - ghost.offsetWidth / 2) + 'px'; ghost.style.top = (e.clientY - ghost.offsetHeight / 2) + 'px';
      const t = dropAt(e.clientX, e.clientY);
      $$('.drop-hover').forEach(x => { if (x !== t) x.classList.remove('drop-hover'); }); if (t) t.classList.add('drop-hover');
    }
  });
  const end = e => {
    if (pid !== e.pointerId) return; pid = null;
    if (drag) {
      suppress = true; setTimeout(() => { suppress = false; }, 0);
      if (ghost) ghost.remove(); ghost = null; el.classList.remove('dragging'); $$('.drop-hover').forEach(x => x.classList.remove('drop-hover'));
      const t = e.type === 'pointerup' ? dropAt(e.clientX, e.clientY) : null;
      if (t) onDrop(t);
    }
    drag = false;
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('click', () => { if (suppress) { suppress = false; return; } onTap(); });
}
function keyActivate(el, fn) { el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); }

/* ---------------- رسوم مشتركة ---------------- */
function hexCells(r, W, H, jit, seed) {
  const out = [], w = Math.sqrt(3) * r, h = 1.5 * r;
  for (let j = -1; j * h < H + r; j++) for (let i = -1; i * w < W + w; i++) {
    const cx = i * w + (j & 1 ? w / 2 : 0), cy = j * h, pts = [];
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 180 * (60 * k - 30); let x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      const qx = Math.round(x * 10), qy = Math.round(y * 10);
      x += (hash(qx, qy + seed) - 0.5) * jit * r; y += (hash(qy + 7, qx + seed) - 0.5) * jit * r; pts.push([x, y]);
    }
    out.push({ cx, cy, pts });
  }
  return out;
}
const polyD = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';

function microSVG(p, interactive) {
  const labels = interactive ? `
    <path class="lead" d="M80 30h20M80 138h14M44 214v-14"/>
    <text x="40" y="24" text-anchor="middle">العدسة<tspan x="40" dy="22">العينية</tspan></text>
    <text x="40" y="126" text-anchor="middle">العدسة<tspan x="40" dy="21">الشيئية</tspan></text>
    <text x="44" y="234" text-anchor="middle">المنضدة</text>` : '';
  const zones = interactive ? `
    <rect class="m-zone" data-drop="eyepiece" x="96" y="2" width="36" height="120" role="button" tabindex="0" aria-label="العدسة العينية"/>
    <rect class="m-zone" data-drop="lamp" x="90" y="205" width="48" height="36" role="button" tabindex="0" aria-label="مصدر الضوء"/>
    <rect class="m-zone" data-drop="base" x="44" y="241" width="166" height="34" role="button" tabindex="0" aria-label="قاعدة المجهر"/>
    <rect class="m-zone" data-drop="stage" x="38" y="160" width="158" height="44" role="button" tabindex="0" aria-label="المنضدة"/>
    <rect class="m-hl" x="40" y="162" width="154" height="40" rx="8"/>` : '';
  return `<svg class="micro" viewBox="-14 0 254 282" role="img" aria-label="مجهر ضوئي">
  <defs>
    <linearGradient id="${p}Metal" x1="0" x2="1"><stop offset="0" stop-color="#3f6178"/><stop offset=".45" stop-color="#7aa3bd"/><stop offset="1" stop-color="#36546a"/></linearGradient>
    <linearGradient id="${p}Arm" x1="0" x2="1"><stop offset="0" stop-color="#4b7089"/><stop offset="1" stop-color="#2f4b5f"/></linearGradient>
    <radialGradient id="${p}Glow"><stop offset="0" stop-color="#fff6b0"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="128" cy="276" rx="96" ry="5" fill="#000" opacity=".12"/>
  <path d="M44 258q0-14 20-16h124q20 2 20 16v6q0 7-7 7H51q-7 0-7-7z" fill="#2f4458"/>
  <path d="M178 246C204 202 204 124 160 80" fill="none" stroke="url(#${p}Arm)" stroke-width="24" stroke-linecap="round"/>
  <circle cx="190" cy="168" r="14" fill="#24374a"/><circle cx="190" cy="168" r="6" fill="#7aa3bd"/>
  <circle class="m-glow" cx="114" cy="222" r="36" fill="url(#${p}Glow)" opacity="0"/>
  <rect x="96" y="228" width="36" height="16" rx="4" fill="#24374a"/>
  <circle class="m-lamp" cx="114" cy="226" r="11" fill="#a0aec0" stroke="#24374a" stroke-width="3"/>
  <path class="m-beam" d="M107 214h14l-3-15h-8z" fill="#fff3a6" opacity="0"/>
  <rect x="46" y="186" width="142" height="13" rx="4" fill="#24374a"/>
  <rect x="58" y="180" width="28" height="6" rx="2" fill="#8a9bb0"/><rect x="148" y="180" width="28" height="6" rx="2" fill="#8a9bb0"/>
  <g class="m-slide" opacity="0"><rect x="74" y="176" width="80" height="9" rx="2" fill="#d4ecf9" stroke="#6fa8c8" stroke-width="1.5"/><ellipse cx="114" cy="180.5" rx="10" ry="3.2" fill="#a8703d"/></g>
  <rect x="128" y="66" width="44" height="18" rx="5" fill="#2f4b5f"/>
  <rect x="100" y="42" width="28" height="80" rx="6" fill="url(#${p}Metal)"/>
  <rect x="104" y="12" width="20" height="34" rx="4" fill="#24374a"/><ellipse cx="114" cy="13" rx="10" ry="3.5" fill="#111827"/>
  <path d="M90 120h48l-7 13h-34z" fill="#24374a"/>
  <rect class="m-obj" data-m="4" x="96" y="132" width="10" height="12" rx="2"/>
  <rect class="m-obj" data-m="10" x="109" y="132" width="10" height="21" rx="2"/>
  <rect class="m-obj" data-m="40" x="122" y="132" width="10" height="31" rx="2"/>
  ${labels}${zones}
</svg>`;
}

function heroArt() {
  const cells = hexCells(16, 140, 140, 0.25, 11).map(c => `<path d="${polyD(c.pts.map(q => [q[0] + 192, q[1] + 15]))}"/>`).join('');
  const floatCell = (x, y, r, cls, fill, nuc) => `<g class="floaty ${cls}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="2" opacity=".95"/><circle cx="${x + r * 0.2}" cy="${y - r * 0.1}" r="${r * 0.32}" fill="${nuc}"/></g>`;
  return `<svg class="hero-art" viewBox="0 0 360 170" role="img" aria-label="مجهر يكشف خلايا صغيرة في الفلين">
    <defs><clipPath id="hClip"><circle cx="262" cy="85" r="60"/></clipPath>
      <radialGradient id="hLight"><stop offset="0" stop-color="#fffdf3"/><stop offset="1" stop-color="#efdfb8"/></radialGradient></defs>
    ${floatCell(28, 34, 13, '', '#c6f6d5', '#2f855a')}${floatCell(170, 148, 10, 'd2', '#fed7d7', '#9f7aea')}${floatCell(338, 30, 11, 'd3', '#bee3f8', '#2b6cb0')}${floatCell(340, 140, 8, '', '#fefcbf', '#c05621')}
    <path d="M150 30L206 46L206 124L150 112Z" fill="#fff" opacity=".55"/>
    <svg x="44" y="8" width="118" height="156" viewBox="-14 0 254 282">${microSVG('h', false).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>
    <circle cx="262" cy="85" r="60" fill="url(#hLight)"/>
    <g clip-path="url(#hClip)"><g fill="#f5e6c6" stroke="#8b5a2b" stroke-width="3.2" stroke-linejoin="round">${cells}</g></g>
    <circle cx="262" cy="85" r="62" fill="none" stroke="#1a202c" stroke-width="7"/>
  </svg>`;
}

function viewSVG() {
  const blob = 'M-36-4C-35-22-16-30 3-28C22-26 38-17 37 0C36 15 25 26 6 27C-13 28-31 21-35 7Z';
  const h10 = hexCells(7, 240, 240, 0.3, 3).map(c => polyD(c.pts)).join('');
  const h40 = hexCells(28, 240, 240, 0.24, 5);
  const c40 = h40.map((c, i) => `<path d="${polyD(c.pts)}" fill="url(#${hash(i, 9) < 0.22 ? 'vCellD' : 'vCell'})"/>`).join('');
  const w40 = h40.map(c => polyD(c.pts)).join('');
  return `<svg class="eyeview" data-s="off" viewBox="0 0 240 240" aria-hidden="true">
  <defs>
    <clipPath id="vClip"><circle cx="120" cy="120" r="114"/></clipPath>
    <clipPath id="vBlob10"><path d="${blob}" transform="translate(120 120) scale(2.5)"/></clipPath>
    <radialGradient id="vLight"><stop offset="0" stop-color="#fffdf2"/><stop offset=".75" stop-color="#f7edd2"/><stop offset="1" stop-color="#e5d4a8"/></radialGradient>
    <radialGradient id="vCell"><stop offset="0" stop-color="#fcf3e0"/><stop offset="1" stop-color="#e8cd9c"/></radialGradient>
    <radialGradient id="vCellD"><stop offset="0" stop-color="#efd9b0"/><stop offset="1" stop-color="#cfa66b"/></radialGradient>
    <filter id="vB4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="vB10" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.8"/></filter>
    <radialGradient id="vVig"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
  </defs>
  <g clip-path="url(#vClip)">
    <rect width="240" height="240" fill="#1d2630"/>
    <rect class="v-light" width="240" height="240" fill="url(#vLight)"/>
    <g class="v-l4" filter="url(#vB4)"><path d="${blob}" transform="translate(120 120)" fill="#ad7643"/><path d="${blob}" transform="translate(122 119) scale(.62)" fill="#c49360"/></g>
    <g class="v-l10" filter="url(#vB10)"><path d="${blob}" transform="translate(120 120) scale(2.5)" fill="#ecd5aa"/><path d="${h10}" fill="none" stroke="#9a6534" stroke-width="2.2" clip-path="url(#vBlob10)"/></g>
    <g class="v-l40">${c40}<path d="${w40}" fill="none" stroke="#8b5a2b" stroke-width="5" stroke-linejoin="round"/></g>
    <rect width="240" height="240" fill="url(#vVig)"/>
  </g>
  <circle cx="120" cy="120" r="115" fill="none" stroke="#111827" stroke-width="9"/>
</svg>`;
}

const SLIDE_SVG = `<svg viewBox="0 0 150 48" aria-hidden="true"><rect x="3" y="10" width="144" height="28" rx="4" fill="#d4ecf9" stroke="#6fa8c8" stroke-width="2"/><rect x="10" y="14" width="34" height="20" rx="2" fill="#fff" opacity=".6"/><path d="M62 24c0-8 10-11 18-10s16 4 15 11-9 10-17 10-16-3-16-11z" fill="#a8703d"/><path d="M70 22c4-3 10-3 14 0" stroke="#c49360" stroke-width="2" fill="none"/></svg>`;

/* رسوم المخلوقات */
const ORG_SVG = {
  bac: `<svg viewBox="0 0 100 76" aria-hidden="true"><path d="M23 42c-7-5-11 5-17-1s-3-9-3-13" fill="none" stroke="#6b46c1" stroke-width="2.4" stroke-linecap="round"/><rect x="22" y="24" width="64" height="30" rx="15" fill="#dccdf3" stroke="#6b46c1" stroke-width="3"/><path d="M34 34c8 6 16-6 26 2s14 4 18 0" fill="none" stroke="#8b6fd0" stroke-width="2.4" stroke-linecap="round"/><g fill="#a48ad8"><circle cx="32" cy="45" r="2"/><circle cx="46" cy="47" r="2"/><circle cx="63" cy="44" r="2"/><circle cx="75" cy="46" r="2"/><circle cx="55" cy="31" r="1.8"/></g></svg>`,
  para: (() => { const d = 'M10 40C10 22 40 14 66 16C88 18 96 30 93 42C90 56 72 62 52 60C40 59 42 48 30 51C20 54 10 52 10 40Z'; return `<svg viewBox="0 0 100 76" aria-hidden="true"><path d="${d}" fill="none" stroke="#2b6cb0" stroke-width="8" stroke-dasharray="1.2 3.4" stroke-linecap="round"/><path d="${d}" fill="#d3eaf7" stroke="#2b6cb0" stroke-width="2.4"/><path d="M40 53C44 46 48 42 54 40" fill="none" stroke="#2b6cb0" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="38" r="4.5" fill="#fff" stroke="#63a4d8" stroke-width="1.6"/><circle cx="86" cy="38" r="4.2" fill="#fff" stroke="#63a4d8" stroke-width="1.6"/><ellipse cx="64" cy="34" rx="11" ry="6.5" fill="#9f7aea" opacity=".85"/><g fill="#90cdf4"><circle cx="36" cy="30" r="2.4"/><circle cx="46" cy="26" r="2"/><circle cx="74" cy="48" r="2.2"/></g></svg>`; })(),
  eug: `<svg viewBox="0 0 100 76" aria-hidden="true"><path d="M86 36c7-9 1-19 10-27" fill="none" stroke="#2f855a" stroke-width="2.2" stroke-linecap="round"/><path d="M8 42C24 22 62 20 87 36C64 56 28 60 8 42Z" fill="#cdf0b9" stroke="#2f855a" stroke-width="2.6"/><g fill="#38a169"><ellipse cx="30" cy="42" rx="5" ry="3"/><ellipse cx="42" cy="34" rx="5" ry="3"/><ellipse cx="50" cy="45" rx="5" ry="3"/><ellipse cx="62" cy="36" rx="5" ry="3"/><ellipse cx="22" cy="38" rx="3.6" ry="2.4"/></g><circle cx="78" cy="36" r="2.8" fill="#e53e3e"/></svg>`,
  hum: `<svg viewBox="0 0 100 76" aria-hidden="true"><path d="M44 52v19M56 52v19" stroke="#2b6cb0" stroke-width="7" stroke-linecap="round"/><path d="M39 32L27 46M61 32l12 14" stroke="#f2c6a0" stroke-width="6" stroke-linecap="round"/><rect x="38" y="26" width="24" height="28" rx="8" fill="#38b2ac" stroke="#0f766e" stroke-width="2"/><circle cx="50" cy="15" r="10" fill="#f2c6a0" stroke="#a86b45" stroke-width="2"/><path d="M40 13c1-9 19-9 20 0c-5-4-15-4-20 0z" fill="#4a3426"/><circle cx="46.5" cy="16" r="1.4" fill="#1a202c"/><circle cx="53.5" cy="16" r="1.4" fill="#1a202c"/><path d="M47 20q3 2 6 0" stroke="#a86b45" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`,
  palm: `<svg viewBox="0 0 100 76" aria-hidden="true"><path d="M46 75L49 30h6l3 45z" fill="#a0703f"/><path d="M47 66h10M47.5 58h9M48 50h8M48.5 42h7M49 36h6" stroke="#7b5230" stroke-width="1.6"/><g fill="none" stroke="#2f855a" stroke-width="5" stroke-linecap="round"><path d="M52 29C40 17 24 17 12 27"/><path d="M52 29C64 17 80 17 90 27"/><path d="M52 29C46 18 40 10 29 6"/><path d="M52 29C58 18 64 10 75 6"/><path d="M52 29C40 31 28 37 22 47"/><path d="M52 29C64 31 76 37 82 47"/></g><g fill="#c05621"><circle cx="47" cy="35" r="3"/><circle cx="52" cy="37" r="3"/><circle cx="57" cy="35" r="3"/></g></svg>`,
  cat: `<svg viewBox="0 0 100 76" aria-hidden="true"><path d="M70 66c14 2 21-10 14-21" fill="none" stroke="#c77d32" stroke-width="5" stroke-linecap="round"/><ellipse cx="52" cy="55" rx="20" ry="16" fill="#f0a858" stroke="#c77d32" stroke-width="2.2"/><path d="M37 22l-2-15 13 8zM63 22l2-15-13 8z" fill="#f0a858" stroke="#c77d32" stroke-width="2.2" stroke-linejoin="round"/><circle cx="50" cy="29" r="15" fill="#f0a858" stroke="#c77d32" stroke-width="2.2"/><circle cx="44" cy="27" r="2.4" fill="#1a202c"/><circle cx="56" cy="27" r="2.4" fill="#1a202c"/><path d="M48 33l2 2 2-2z" fill="#c53030"/><path d="M36 33h8M36 36l8-1M64 33h-8M64 36l-8-1" stroke="#7b4a1d" stroke-width="1"/></svg>`
};
function volvoxSVG() {
  let dots = '';
  for (let i = 1; i < 110; i++) { const r = 47 * Math.sqrt(i / 110), a = i * 2.39996; dots += `<circle cx="${(60 + r * Math.cos(a)).toFixed(1)}" cy="${(60 + r * Math.sin(a)).toFixed(1)}" r="2.2"/>`; }
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53" fill="#d9f7e2" stroke="#2f855a" stroke-width="3"/><g fill="#38a169">${dots}</g>
    <circle cx="44" cy="52" r="12" fill="#68d391" stroke="#276749" stroke-width="2"/><circle cx="74" cy="72" r="10" fill="#68d391" stroke="#276749" stroke-width="2"/><circle cx="70" cy="38" r="7" fill="#68d391" stroke="#276749" stroke-width="2"/></svg>`;
}
const EX_SVG = [
  (() => { const hx = hexCells(6, 30, 30, 0.1, 2).filter(c => Math.hypot(c.cx - 14, c.cy - 14) < 14).map(c => `<path d="${polyD(c.pts.map(q => [q[0] + 30, q[1] + 8]))}"/>`).join(''); return `<svg viewBox="0 0 64 44" aria-hidden="true"><circle cx="12" cy="22" r="9" fill="#fde8e8" stroke="#c53030" stroke-width="2"/><circle cx="13" cy="21" r="3" fill="#c53030"/><g fill="#c6f6d5" stroke="#2f855a" stroke-width="1.4">${hx}</g></svg>`; })(),
  `<svg viewBox="0 0 64 44" aria-hidden="true"><g fill="#e8a07a" stroke="#9c4221" stroke-width="1.4"><rect x="4" y="4" width="18" height="10" rx="1"/><rect x="23" y="4" width="18" height="10" rx="1"/><rect x="42" y="4" width="18" height="10" rx="1"/><rect x="-5" y="16" width="18" height="10" rx="1"/><rect x="14" y="16" width="18" height="10" rx="1"/><rect x="33" y="16" width="18" height="10" rx="1"/><rect x="52" y="16" width="18" height="10" rx="1"/><rect x="4" y="28" width="18" height="10" rx="1"/><rect x="23" y="28" width="18" height="10" rx="1"/><rect x="42" y="28" width="18" height="10" rx="1"/></g></svg>`,
  `<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M8 22c0-10 10-14 18-11c3 1 5 4 6 6c1-2 3-5 6-6c8-3 18 1 18 11s-10 14-18 11c-3-1-5-4-6-6c-1 2-3 5-6 6c-8 3-18-1-18-11z" fill="#dccdf3" stroke="#6b46c1" stroke-width="2"/><circle cx="20" cy="22" r="3.5" fill="#6b46c1"/><circle cx="44" cy="22" r="3.5" fill="#6b46c1"/></svg>`
];
const BASKET_SVG = c => `<svg class="bk" viewBox="0 0 80 44" aria-hidden="true"><path d="M6 12h68l-8 30H14z" fill="${c}" opacity=".25" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 22h60M12 32h56M24 12l4 30M40 12v30M56 12l-4 30" stroke="${c}" stroke-width="1.6" opacity=".7"/><path d="M18 12C18 0 62 0 62 12" fill="none" stroke="${c}" stroke-width="3"/></svg>`;

/* ---------------- رأس المرحلة والنقاط ---------------- */
const runPts = () => Math.max(0, R.pts - 5 * R.hints);
const liveStars = () => { const p = R.mis + R.hints; return p === 0 ? 3 : p <= 2 ? 2 : 1; };
function upd() {
  $('#rpts').textContent = runPts(); { const _n = runPts(); const _u = document.getElementById('rptsu'); if (_u) _u.textContent = _n >= 3 && _n <= 10 ? 'نقاط' : 'نقطة'; }
  $('#rprog').style.width = Math.min(100, R.done / R.total * 100) + '%';
  const s = liveStars(), ls = $('.live-stars');
  ls.innerHTML = [0, 1, 2].map(k => I.star(k < s)).join(''); ls.setAttribute('aria-label', `النجوم الآن: ${s} من 3`);
}
function instr(html, key) { $('#instr').innerHTML = html; R.key = key; $('#hintbox').hidden = true; $('#hintb').disabled = !STAGES[R.i].hints[key]; }
function useHint() {
  const h = STAGES[R.i].hints[R.key]; if (!h) return;
  if (!R.hinted[R.key]) { R.hinted[R.key] = 1; R.hints++; upd(); }
  const hb = $('#hintbox'); hb.innerHTML = `${I.bulb}<span>${h}</span>`; hb.hidden = false; Snd.tap();
}
function good(n = 10) { R.pts += n; R.done++; upd(); Snd.ok(); }
function bad(key, fix) { R.mis++; S.errs[R.i + ':' + key] = fix; save(); upd(); Snd.bad(); }

function startStage(i) {
  if (!unlocked(i)) return;
  const st = STAGES[i];
  R = { i, pts: 0, mis: 0, hints: 0, key: '', hinted: {}, done: 0, total: st.steps };
  $('#scr-stage').innerHTML = `
    <div class="card shead" style="--acc:${st.acc}">
      <div class="srow">
        <span class="pill">المرحلة ${i + 1} من 4</span>
        <span class="live-stars" role="img"></span>
        <span class="pts-pill"><b id="rpts">0</b> <span id="rptsu">نقطة</span></span>
      </div>
      <h2>${st.title}</h2>
      <p class="sub">${st.sub}</p>
      <div class="progress" aria-hidden="true"><i id="rprog"></i></div>
      <div id="instr" class="instr" aria-live="polite"></div>
      <div class="row tools">
        <button class="btn alt sm" id="hintb" type="button">${I.bulb} تلميح <small>(يكلّف 5 نقاط)</small></button>
        <button class="btn alt sm" id="mapb" type="button">${I.map} الخريطة</button>
      </div>
      <div id="hintbox" class="hintbox" hidden aria-live="polite"></div>
    </div>
    <div id="sbody"></div>`;
  show('stage');
  $('#hintb').onclick = useHint; $('#mapb').onclick = goMap;
  upd();
  st.render($('#sbody'));
}

function finishStage() {
  const stars = liveStars(), total = runPts() + stars * 5, s = S.st[R.i];
  s.done = true; s.stars = Math.max(s.stars, stars); s.pts = Math.max(s.pts, total); save();
  const i = R.i, b = BADGES[i], star12 = totalStars() === 12;
  const colors = ['#f6c343', '#38a169', '#3182ce', '#e53e3e', '#9f7aea', '#ed8936'];
  const conf = Array.from({ length: 26 }, (_, k) => `<i style="left:${(k * 37) % 100}%;background:${colors[k % 6]};animation-delay:${(k % 9) * 0.12}s"></i>`).join('');
  const m = $('#modal');
  m.innerHTML = `<div class="mcard">
      <div class="confetti" aria-hidden="true">${conf}</div>
      <h2 id="mtitle">أنهيت المرحلة ${i + 1}!</h2>
      <div class="bigstars" role="img" aria-label="${stars} من 3 نجوم">${[0, 1, 2].map(k => I.star(k < stars)).join('')}</div>
      <p style="margin:4px 0">نقاط هذه المحاولة: <b>${total}</b> <span class="mut">(منها ${nqt(stars * 5)} مكافأةً على النجوم)</span></p>
      <div class="won">${medal(b)}<div><div class="mut" style="font-size:14px">ربحت وسام</div><b>${b.name}</b></div></div>
      ${star12 ? `<div class="won">${medal(BADGES[4])}<div><div class="mut" style="font-size:14px">جمعت 12 نجمة! ربحت وسام</div><b>${BADGES[4].name}</b></div></div>` : ''}
      <p class="mut" style="margin:6px 0 0">${stars < 3 ? 'تستطيع أن تعيد المرحلة لتجمع 3 نجوم. نحسب لك أفضل نتيجة.' : 'ثلاث نجوم كاملة! عمل رائع.'}</p>
      <div class="row">
        ${i < 3 ? '<button class="btn" id="m-next" type="button">المرحلة التالية</button>' : '<button class="btn" id="m-next" type="button">اعرض نتيجتي النهائية</button>'}
        ${stars < 3 ? '<button class="btn alt" id="m-retry" type="button">أعد المرحلة</button>' : ''}
        <button class="btn alt" id="m-map" type="button">الخريطة</button>
      </div></div>`;
  m.hidden = false; Snd.win();
  const close = () => { m.hidden = true; m.innerHTML = ''; };
  $('#m-next').onclick = () => { close(); i < 3 ? startStage(i + 1) : showFinal(); };
  const rt = $('#m-retry'); if (rt) rt.onclick = () => { close(); startStage(i); };
  $('#m-map').onclick = () => { close(); goMap(); };
  setTimeout(() => $('#m-next').focus(), 50);
}

/* ---------------- سؤال اختيار من متعدد ---------------- */
function mcq(host, o) {
  const card = document.createElement('div');
  card.className = 'card qcard pop' + (o.bonus ? ' bonus' : '');
  card.innerHTML = `${o.bonus ? '<span class="bonus-tag">سؤال المكافأة (+10)</span>' : ''}<h3>${o.q}</h3>${o.img ? `<div class="qimg">${o.img}</div>` : ''}<div class="opts"></div><div class="fb" hidden aria-live="polite"></div>`;
  host.appendChild(card);
  const box = $('.opts', card), f = $('.fb', card); let tries = 0;
  shuffle(o.options.map((t, k) => k)).forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = o.options[k];
    b.onclick = () => {
      if (k === o.answer) {
        $$('.opt', card).forEach(x => { x.disabled = true; }); b.classList.add('right');
        fb(f, true, '✔ ' + o.why);
        if (o.bonus) { if (tries === 0) { R.pts += 10; upd(); } Snd.ok(); } else good(tries === 0 ? 10 : 5);
        if (o.onDone) setTimeout(o.onDone, 650);
      } else {
        tries++; b.classList.add('wrong'); b.disabled = true; shake(b);
        fb(f, false, (o.wrongs && o.wrongs[k]) || 'ليست هذه الإجابة. اقرأ السؤال مرة أخرى، ثم جرّب.');
        if (o.bonus) Snd.bad(); else bad(o.key, o.fix || o.why);
      }
    };
    box.appendChild(b);
  });
  instr(o.instr || 'اقرأ السؤال، ثم اضغط الإجابة التي تراها صحيحة.', o.key);
  if (!o.noReveal) reveal(card);
  return card;
}

/* =====================================================================
   المرحلة 1: أجهّز المجهر
   ===================================================================== */
function stage1(body) {
  body.innerHTML = `
  <div class="card">
    <div class="lab">
      <div class="a-mic">${microSVG('m', true)}</div>
      <div class="a-tray tray">
        <div class="tray-lbl">صندوق الشرائح</div>
        <button class="slide-item" id="slide" type="button" aria-label="شريحة رقيقة من الفلين">${SLIDE_SVG}<span>شريحة رقيقة من الفلين</span></button>
        <div class="tray-msg" id="trayMsg" hidden>الشريحة الآن على المنضدة، والمصباح يضيئها من أسفل.</div>
      </div>
      <div class="a-view">
        <div class="viewbox">${viewSVG()}<div class="v-msg" id="vmsg">ضع الشريحة على المنضدة أولًا</div></div>
        <div class="v-cap" id="vcap">ما أراه في العدسة</div>
      </div>
      <div class="a-ctl">
        <div class="mags">
          <span class="lbl">قوة التكبير:</span>
          <button class="mag" type="button" data-m="4" disabled>4 مرات</button>
          <button class="mag" type="button" data-m="10" disabled>10 مرات</button>
          <button class="mag" type="button" data-m="40" disabled>40 مرة</button>
        </div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn found" id="found" type="button" disabled>وجدتُها! أرى الخلايا</button></div>
      </div>
    </div>
    <div class="fb" id="f1" hidden aria-live="polite"></div>
  </div>
  <div id="s1q"></div>`;
  const mic = $('.micro', body), slide = $('#slide'), view = $('.eyeview', body), vmsg = $('#vmsg'), vcap = $('#vcap'), f = $('#f1');
  let selected = false, placed = false, mag = 0, found = false;
  instr('اسحب شريحة الفلين إلى <b>منضدة المجهر</b>. أو اضغط الشريحة، ثم اضغط المنضدة.', 'place');

  const arm = on => { selected = on; slide.classList.toggle('sel', on); mic.classList.toggle('armed', on); };
  const WRONG = {
    eyepiece: 'هذه العدسة العينية. ننظر منها بأعيننا، ولا نضع عليها الشريحة.',
    lamp: 'هذا مصدر الضوء. هو يضيء الشريحة من أسفل، والشريحة توضع فوقه على المنضدة.',
    base: 'هذه قاعدة المجهر. الشريحة توضع أعلى منها، على المنضدة تحت العدسة.'
  };
  function tryPlace(zone) {
    if (placed) return;
    const where = zone.dataset.drop;
    if (where === 'stage') {
      placed = true; arm(false); slide.classList.add('placed'); mic.classList.add('placed', 'lit'); $('#trayMsg').hidden = false; reveal($('.a-view', body));
      view.dataset.s = 'light'; vmsg.textContent = 'اختر قوة التكبير'; vmsg.classList.add('dark');
      $$('.mag', body).forEach(b => { b.disabled = false; });
      fb(f, true, '✔ أحسنت! وضعت الشريحة على المنضدة، فأضاء المصباح الشريحة من أسفل.');
      good();
      instr('اختر قوة التكبير، وانظر في دائرة العدسة. عندما ترى <b>صناديق صغيرة متراصة</b> اضغط (وجدتُها!).', 'mag');
    } else {
      arm(false); fb(f, false, WRONG[where]); bad('place', 'توضع الشريحة على المنضدة، وهي السطح المسطح تحت العدسة الشيئية.'); shake(slide);
    }
  }
  pickable(slide, { touchDrag: true, onTap: () => { if (placed) return; arm(!selected); Snd.tap(); if (selected) instr('الآن اضغط <b>المنضدة</b> في المجهر لتضع الشريحة عليها.', 'place'); }, onDrop: tryPlace });
  $$('.m-zone', mic).forEach(z => {
    const act = () => { if (placed) return; if (!selected) { instr('اضغط الشريحة أولًا، ثم اضغط المنضدة. أو اسحب الشريحة إليها.', 'place'); shake(slide); return; } tryPlace(z); };
    z.addEventListener('click', act); keyActivate(z, act);
  });

  $$('.mag', body).forEach(b => b.onclick = () => {
    if (found) return;
    if (+b.dataset.m === mag) return;
    mag = +b.dataset.m; Snd.tap();
    $$('.mag', body).forEach(x => x.classList.toggle('on', x === b));
    $$('.m-obj', mic).forEach(o => o.classList.toggle('on', +o.dataset.m === mag));
    view.dataset.s = 'm' + mag; vmsg.textContent = ''; vcap.textContent = 'التكبير الآن: ' + times(mag);
    $('#found').disabled = false; f.hidden = true;
  });
  $('#found').onclick = () => {
    if (found || !mag) return;
    if (mag !== 40) {
      fb(f, false, mag === 4 ? 'أرى قطعة صغيرة من الفلين فقط، ولا تظهر تفاصيلها. نحتاج إلى تكبير أكبر.' : 'اقتربنا! لكن التفاصيل ما زالت صغيرة وغير واضحة. جرّب تكبيرًا أكبر.');
      bad('mag', 'نحتاج إلى قوة تكبير كبيرة لنرى الخلايا، لأنها صغيرة جدًا.'); shake($('#found'));
      $('#found').disabled = true; // يغيّر قوة التكبير أولًا قبل أن يحاول مرة أخرى
      return;
    }
    found = true; $('#found').disabled = true; $$('.mag', body).forEach(x => { x.disabled = true; });
    vcap.textContent = 'خلايا الفلين مكبّرة 40 مرة';
    fb(f, true, '✔ رائع! هذه صناديق صغيرة متراصة تشبه خلايا النحل. هذا ما رآه العالِم روبرت هوك.');
    good();
    const q = $('#s1q');
    const fact = document.createElement('div'); fact.className = 'card factcard pop';
    fact.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fde68a"/><g fill="#fcf3e0" stroke="#8b5a2b" stroke-width="2.4">${hexCells(9, 64, 64, 0.15, 4).filter(c => Math.hypot(c.cx - 32, c.cy - 32) < 22).map(c => `<path d="${polyD(c.pts)}"/>`).join('')}</g></svg>
      <div><h3>بطاقة العالِم: روبرت هوك</h3><p>عالِم إنجليزي صنع مجهرًا عام 1665، وفحص به شريحة رقيقة من الفلين. شاهد جدران خلايا الفلين، ووصفها بأنها صناديق صغيرة متراصة تشبه خلايا النحل. وهو أول من أطلق عليها اسم (الخلية).</p></div>`;
    q.appendChild(fact); reveal(fact);
    setTimeout(() => mcq(q, {
      key: 'q1', noReveal: true, q: 'سمّى هوك هذه الصناديق الصغيرة التي رآها في الفلين باسم:',
      options: ['الخلايا', 'الفقاعات', 'الحبوب'], answer: 0,
      why: 'سمّاها هوك (خلايا). والخلية هي الوحدة الأساسية في بناء المخلوقات الحية.',
      wrongs: { 1: 'ليست فقاعات هواء. اقرأ بطاقة العالِم مرة أخرى.', 2: 'ليست حبوبًا. ابحث عن الاسم في بطاقة العالِم.' },
      fix: 'أطلق روبرت هوك على الصناديق الصغيرة في الفلين اسم (الخلايا).',
      onDone: () => mcq(q, {
        key: 'q2', q: 'لماذا لم يرَ الناس خلايا الفلين قبل اختراع المجهر؟',
        options: ['لأن معظم الخلايا صغيرة جدًا، فلا نراها بأعيننا وحدها', 'لأن الفلين لم يكن موجودًا قبل المجهر', 'لأن الخلايا تختفي في ضوء النهار'], answer: 0,
        why: 'معظم الخلايا لا نستطيع مشاهدتها بالعين المجردة؛ لذلك كان اختراع المجهر بداية الطريق إلى تعرّف الخلايا.',
        wrongs: { 1: 'الفلين موجود في الطبيعة منذ زمن بعيد. فكّر في حجم الخلية.', 2: 'الخلايا لا تختفي في الضوء، بل المجهر يحتاج إلى الضوء. فكّر في حجم الخلية.' },
        fix: 'نحتاج إلى المجهر لأن معظم الخلايا صغيرة جدًا لا تُرى بالعين المجردة.',
        onDone: () => setTimeout(finishStage, 500)
      })
    }), 500);
  };
}

/* =====================================================================
   المرحلة 2: ماذا أرى؟ (مجهر رقمي بشريط تكبير)
   ===================================================================== */
/* التكبير متسق في اللعبة كلها: خلايا الفلين في المرحلة 1 تظهر بتكبير 40 مرة، وكذلك خلايا الورقة والجلد هنا.
   ويتفق ذلك مع الكتاب (ص 21): ترى خلايا الورقة بالقوة الصغرى، ثم تكشف القوة الكبرى تفاصيل داخلها. */
const MAXM = 400, FOUNDM = 40;
const CELL_K = 2.4; // حجم الخلية في الرسم: عند 40 مرة تبدو الخلايا وحدات واضحة منفصلة، كما تبدو خلايا الفلين في المرحلة 1
function leafPath(c) { c.beginPath(); c.moveTo(0, -112); c.bezierCurveTo(58, -82, 76, 8, 0, 104); c.bezierCurveTo(-76, 8, -58, -82, 0, -112); c.closePath(); }
function leafMacro(c, m) {
  c.lineCap = 'round';
  c.strokeStyle = '#3c7a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 100); c.quadraticCurveTo(-2, 120, -8, 136); c.stroke();
  const g = c.createLinearGradient(-60, -110, 60, 110); g.addColorStop(0, '#74c84f'); g.addColorStop(1, '#2f8a3a');
  leafPath(c); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2a6e2e'; c.stroke();
  c.globalAlpha *= 1 - sstep(5, 16, m);
  c.strokeStyle = 'rgba(230,248,205,.85)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, -104); c.quadraticCurveTo(3, 0, 0, 100); c.stroke();
  c.lineWidth = 1.3; c.strokeStyle = 'rgba(230,248,205,.7)';
  for (const y of [-78, -50, -22, 6, 34, 62]) for (const sd of [-1, 1]) {
    const ex = sd * 44 * Math.sin(Math.PI * Math.min(1, Math.max(0, (y - 26 + 112) / 216)));
    c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(sd * 22, y - 8, ex, y - 26); c.stroke();
  }
}
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function handMacro(c, m) {
  const shapes = [
    () => rr(c, -55, -60, 23, 72, 11.5), () => rr(c, -28, -82, 24, 92, 12), () => rr(c, 2, -78, 24, 88, 12), () => rr(c, 31, -58, 22, 70, 11),
    () => { c.save(); c.translate(-62, 44); c.rotate(-0.75); rr(c, -12, -58, 25, 66, 12.5); c.restore(); },
    () => rr(c, -60, -14, 116, 112, 36), () => rr(c, -40, 80, 80, 60, 10)
  ];
  c.strokeStyle = '#c4895f'; c.lineWidth = 5; shapes.forEach(s => { s(); c.stroke(); });
  const g = c.createLinearGradient(-60, -80, 60, 120); g.addColorStop(0, '#f6d0ac'); g.addColorStop(1, '#e8b48a');
  c.fillStyle = g; shapes.forEach(s => { s(); c.fill(); });
  c.globalAlpha *= 1 - sstep(4, 14, m);
  c.strokeStyle = 'rgba(176,120,84,.55)'; c.lineWidth = 1.4; c.lineCap = 'round';
  [[-50, 30, 40, 18], [-46, 50, 30, 46], [-20, 66, 40, 70]].forEach(([x1, y1, x2, y2]) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 10, x2, y2); c.stroke(); });
  c.fillStyle = 'rgba(255,255,255,.55)'; [[-43.5, -54], [-16, -76], [14, -72], [42, -52]].forEach(([x, y]) => { rr(c, x - 7, y, 14, 12, 6); c.fill(); });
}
function leafCells(c, W, s, cam, a) {
  const cw = 0.27 * CELL_K, ch = 0.17 * CELL_K, hx = W / 2 / s, x0 = cam.x - hx, x1 = cam.x + hx, y0 = cam.y - hx, y1 = cam.y + hx, cpx = ch * s, gap = Math.max(0.6, cpx * 0.07);
  c.save(); c.globalAlpha = a; c.fillStyle = '#3f7f2c'; c.fillRect(0, 0, W, W);
  for (let j = Math.floor(y0 / ch) - 1; j <= Math.ceil(y1 / ch) + 1; j++) {
    const off = (j & 1) ? cw / 2 : 0;
    for (let i = Math.floor((x0 - off) / cw) - 1; i <= Math.ceil((x1 - off) / cw) + 1; i++) {
      const X = W / 2 + (i * cw + off - cam.x) * s, Y = W / 2 + (j * ch - cam.y) * s, w = cw * s, h = ch * s, hh = hash(i, j);
      c.fillStyle = hh < 0.5 ? '#d2ebab' : '#c7e49f';
      rr(c, X + gap, Y + gap, w - 2 * gap, h - 2 * gap, Math.min(cpx * 0.2, 14)); c.fill();
      if (cpx > 12) {
        const n = 6 + Math.floor(hh * 3), ix = X + gap + cpx * 0.15, iy = Y + gap + cpx * 0.15, iw = w - 2 * gap - cpx * 0.3, ih = h - 2 * gap - cpx * 0.3, per = 2 * (iw + ih);
        c.fillStyle = '#2f9e44';
        for (let q = 0; q < n; q++) {
          let d = ((q + hash(i * 7 + q, j)) / n) * per, px, py, rot;
          if (d < iw) { px = ix + d; py = iy; rot = 0; } else if ((d -= iw) < ih) { px = ix + iw; py = iy + d; rot = 1.57; } else if ((d -= ih) < iw) { px = ix + iw - d; py = iy + ih; rot = 0; } else { d -= iw; px = ix; py = iy + ih - d; rot = 1.57; }
          c.beginPath(); c.ellipse(px, py, cpx * 0.1, cpx * 0.065, rot, 0, 6.283); c.fill();
        }
        if (cpx > 26 && hash(j, i + 3) > 0.3) { c.fillStyle = 'rgba(124,104,168,.75)'; c.beginPath(); c.arc(X + w * (0.3 + 0.4 * hash(i, j + 5)), Y + h * (0.4 + 0.2 * hash(j, i + 9)), cpx * 0.11, 0, 6.283); c.fill(); }
      }
    }
  }
  c.restore();
}
function skinCells(c, W, s, cam, a) {
  const r = 0.105 * CELL_K, hw = Math.sqrt(3) * r, vh = 1.5 * r, hx = W / 2 / s, x0 = cam.x - hx, x1 = cam.x + hx, y0 = cam.y - hx, y1 = cam.y + hx, cpx = 2 * r * s;
  const jv = (x, y) => { const qx = Math.round(x * 1e4), qy = Math.round(y * 1e4); return [x + (hash(qx, qy) - 0.5) * 0.36 * r, y + (hash(qy + 3, qx) - 0.5) * 0.36 * r]; };
  c.save(); c.globalAlpha = a; c.fillStyle = '#c3897a'; c.fillRect(0, 0, W, W);
  c.lineWidth = Math.max(0.8, cpx * 0.035); c.strokeStyle = '#b06f60'; c.lineJoin = 'round';
  for (let j = Math.floor(y0 / vh) - 1; j <= Math.ceil(y1 / vh) + 1; j++) {
    const off = (j & 1) ? hw / 2 : 0;
    for (let i = Math.floor((x0 - off) / hw) - 1; i <= Math.ceil((x1 - off) / hw) + 1; i++) {
      const cx = i * hw + off, cy = j * vh, hh = hash(i + 31, j);
      c.beginPath();
      for (let k = 0; k < 6; k++) { const an = Math.PI / 180 * (60 * k - 30), p = jv(cx + r * Math.cos(an), cy + r * Math.sin(an)); const X = W / 2 + (p[0] - cam.x) * s, Y = W / 2 + (p[1] - cam.y) * s; k ? c.lineTo(X, Y) : c.moveTo(X, Y); }
      c.closePath(); c.fillStyle = hh < 0.5 ? '#f8dccd' : '#f2cfbd'; c.fill(); if (cpx > 6) c.stroke();
      if (cpx > 8) {
        const nx = W / 2 + (cx + (hash(i, j + 2) - 0.5) * r * 0.5 - cam.x) * s, ny = W / 2 + (cy + (hash(j, i + 4) - 0.5) * r * 0.5 - cam.y) * s;
        c.fillStyle = 'rgba(126,87,194,.85)'; c.beginPath(); c.ellipse(nx, ny, cpx * 0.15, cpx * 0.12, hh * 3, 0, 6.283); c.fill();
        if (cpx > 30) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(nx - cpx * 0.04, ny - cpx * 0.04, cpx * 0.04, 0, 6.283); c.fill(); }
      }
    }
  }
  c.restore();
}
function makeScope(canvas) {
  const ctx = canvas.getContext('2d');
  const st = { sample: 'leaf', m: 1, W: 300, dpr: 1 };
  const FP = { leaf: { x: 22, y: -12 }, skin: { x: 2, y: 40 } };
  let raf = 0;
  function draw() {
    raf = 0; const { W, m } = st, c = ctx;
    c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); c.clearRect(0, 0, W, W);
    c.save(); c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 6.283); c.clip();
    const g = c.createRadialGradient(W / 2, W / 2, W * 0.1, W / 2, W / 2, W / 2); g.addColorStop(0, '#fffdf3'); g.addColorStop(1, '#efe3c4'); c.fillStyle = g; c.fillRect(0, 0, W, W);
    const k = W * 0.8 / 250, s = k * m, fp = FP[st.sample], cam = { x: fp.x * (1 - 1 / m), y: fp.y * (1 - 1 / m) };
    const aCells = sstep(12, 36, m), aMacro = 1 - sstep(14, 36, m); // عند 40 مرة: الخلايا ظاهرة تمامًا، والصورة الكبيرة اختفت
    if (aCells > 0.01) (st.sample === 'leaf' ? leafCells : skinCells)(c, W, s, cam, aCells);
    if (aMacro > 0.01) { c.save(); c.globalAlpha = aMacro; c.translate(W / 2, W / 2); c.scale(s, s); c.translate(-cam.x, -cam.y); (st.sample === 'leaf' ? leafMacro : handMacro)(c, m); c.restore(); }
    const v = c.createRadialGradient(W / 2, W / 2, W * 0.34, W / 2, W / 2, W / 2); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = v; c.fillRect(0, 0, W, W);
    c.restore();
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function resize() { const r = canvas.getBoundingClientRect(); st.W = Math.max(120, r.width || 300); st.dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(st.W * st.dpr); canvas.height = canvas.width; draw(); }
  return { st, req, resize, draw };
}
function stage2(body) {
  body.innerHTML = `
  <div class="card s2">
    <div class="tabs" role="tablist">
      <button class="tab on" type="button" data-s="leaf" role="tab" aria-selected="true"><span class="tick">✓</span> ورقة نبات</button>
      <button class="tab" type="button" data-s="skin" role="tab" aria-selected="false"><span class="tick">✓</span> جلد الإنسان</button>
    </div>
    <div class="scope"><canvas id="scope" aria-label="ما أراه في المجهر"></canvas><div class="scope-flag" id="flag">ظهرت وحدات صغيرة تتكرر!</div></div>
    <div class="zwrap">
      <div class="zoom">
        <button class="zbtn" type="button" id="zminus" aria-label="تصغير">−</button>
        <input type="range" id="zr" min="0" max="100" step="1" value="0" aria-label="قوة التكبير">
        <button class="zbtn" type="button" id="zplus" aria-label="تكبير">+</button>
      </div>
      <div class="maglbl" id="zl">بالعين المجردة</div>
    </div>
    <div class="fb" id="f2" hidden aria-live="polite"></div>
  </div>
  <div id="s2q"></div>`;
  const sc = makeScope($('#scope')), zr = $('#zr'), zl = $('#zl'), f = $('#f2'), flag = $('#flag');
  const seen = { leaf: false, skin: false };
  let asked = false;
  instr('اختر عيّنة، ثم حرّك شريط التكبير ببطء حتى تظهر <b>أشكال صغيرة تتكرر</b>.', 'zoom');
  const roundM = m => (m < 10 ? Math.round(m) : m < 100 ? Math.round(m / 5) * 5 : Math.round(m / 10) * 10);
  const fmt = m => (m < 1.5 ? 'بالعين المجردة' : 'قوة التكبير: ' + times(roundM(m)));
  function setV(v) {
    v = Math.max(0, Math.min(100, v)); zr.value = v;
    const m = Math.pow(MAXM, v / 100); sc.st.m = m; zl.textContent = fmt(m); sc.req();
    if (roundM(m) >= FOUNDM && !seen[sc.st.sample]) { // الرقم المكتوب للتلميذ هو الذي يُقارَن
      seen[sc.st.sample] = true; flag.classList.add('show'); setTimeout(() => flag.classList.remove('show'), 2600);
      $(`.tab[data-s="${sc.st.sample}"]`, body).classList.add('done');
      fb(f, true, sc.st.sample === 'leaf' ? '✔ رائع! هذه خلايا ورقة النبات. لكل خلية حدود، والخلايا تتكرر جنبًا إلى جنب. كبّر أكثر لترى أجزاء صغيرة داخلها.' : '✔ رائع! هذه خلايا جلد الإنسان. هي أيضًا وحدات صغيرة تتكرر جنبًا إلى جنب. كبّر أكثر لترى أجزاء صغيرة داخلها.');
      good();
      if (seen.leaf && seen.skin) askQs();
      else instr('ممتاز! اختر الآن العيّنة الأخرى، وكبّرها حتى تظهر الأشكال الصغيرة.', 'zoom');
    }
  }
  zr.addEventListener('input', () => setV(+zr.value));
  $('#zplus').onclick = () => setV(+zr.value + 8);
  $('#zminus').onclick = () => setV(+zr.value - 8);
  $$('.tab', body).forEach(t => t.onclick = () => {
    if (sc.st.sample === t.dataset.s) return;
    $$('.tab', body).forEach(x => { const on = x === t; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    sc.st.sample = t.dataset.s; f.hidden = true; flag.classList.remove('show'); setV(0); Snd.tap();
  });
  requestAnimationFrame(() => sc.resize());
  window.addEventListener('resize', () => { if (document.body.contains(zr)) sc.resize(); });
  function askQs() {
    if (asked) return; asked = true;
    const q = $('#s2q');
    setTimeout(() => mcq(q, {
      key: 'q1', q: 'ما الوحدة الصغيرة التي تكرر ظهورها في ورقة النبات وفي جلد الإنسان؟',
      options: ['الخلية', 'حبة الرمل', 'قطرة الماء', 'الشعرة'], answer: 0,
      why: 'إنها الخلية. الخلية هي الوحدة الأساسية في بناء المخلوقات الحية؛ لذلك رأيتها تتكرر في الورقة وفي الجلد.',
      wrongs: { 1: 'حبات الرمل ليست جزءًا من جسم المخلوق الحي. ماذا رأيت يتكرر؟', 2: 'لم نرَ قطرات ماء، بل وحدات لها حدود وفي داخلها أجزاء.', 3: 'الشعرة لا تظهر في الورقة. ابحث عن شيء مشترك بين العيّنتين.' },
      fix: 'الخلية هي الوحدة الصغيرة التي تتكرر في أجسام المخلوقات الحية.',
      onDone: () => mcq(q, {
        key: 'q2', q: 'ماذا تستنتج من مشاهدتك للعيّنتين؟',
        options: ['النبات والإنسان كلاهما يتكوّنان من خلايا', 'النبات وحده يتكوّن من خلايا', 'الإنسان وحده يتكوّن من خلايا'], answer: 0,
        why: 'جميع المخلوقات الحية تتكوّن من خلية أو أكثر، النباتات والحيوانات معًا. وهذه فكرة من أفكار النظرية الخلوية، ستقابلها في المرحلة التالية.',
        wrongs: { 1: 'لكنك رأيت خلايا في جلد الإنسان أيضًا!', 2: 'لكنك رأيت خلايا في ورقة النبات أيضًا!' },
        fix: 'النباتات والحيوانات كلها تتكوّن من خلايا.',
        onDone: () => setTimeout(finishStage, 500)
      })
    }), 700);
  }
}

/* =====================================================================
   المرحلة 3: النظرية الخلوية (إكمال الأفكار ثم مطابقة الأمثلة)
   ===================================================================== */
const IDEAS = [
  { a: 'جميع المخلوقات الحية', b: 'تتكوّن من خلية أو أكثر.', ex: 'البكتيريا خلية واحدة، أما النخلة والقطة فخلايا كثيرة.',
    exWrong: 'هذا المثال يتحدث عن عدد الخلايا في المخلوقات. أيّ فكرة تقول مِمَّ تتكوّن المخلوقات الحية؟' },
  { a: 'الخلية هي الوحدة الأساسية', b: 'للتركيب والوظيفة في المخلوقات الحية.', ex: 'تبني الخلايا جسمك كما يبني الطوب الجدار، وكل خلية تقوم بعمل.',
    exWrong: 'هذا المثال يشبّه الخلية بالطوب الذي يبني الجدار. أيّ فكرة تتحدث عن وحدة البناء والعمل؟' },
  { a: 'تنتج الخلايا', b: 'من خلايا حية سابقة لها.', ex: 'تنقسم خلية البكتيريا فتصبح خليتين جديدتين.',
    exWrong: 'هذا المثال يوضّح من أين تأتي الخلايا الجديدة. ابحث عن الفكرة التي تتحدث عن ذلك.' }
];
const FAKE = 'من التربة والهواء والماء.';
function matchBoard(o) {
  // o: {pool:[{k,html,cls}], targets: NodeList, check(k, targetEl) -> {ok, msg, fix}, onOk(k, target, chip), done()}
  let sel = null;
  const armAll = on => o.targets.forEach(t => t.classList.toggle('armed', on));
  function attempt(chip, target) {
    if (!chip || !target || chip.disabled || !o.targets.includes(target)) return;
    if (['filled', 'done', 'used'].some(c => target.classList.contains(c))) return;
    const k = chip.dataset.k, r = o.check(k, target);
    if (r.ok) {
      const pts = chip.dataset.miss ? 5 : 10; chip.remove(); sel = null; armAll(false);
      o.onOk(k, target, pts, r.msg);
      if (!$$('.pick', o.poolEl).length) { o.poolEl.hidden = true; const l = o.poolEl.previousElementSibling; if (l && l.classList.contains('pool-lbl')) l.hidden = true; o.done(); }
    } else {
      chip.dataset.miss = '1'; chip.classList.remove('sel'); sel = null; armAll(false); shake(chip); shake(target); o.onBad(r);
    }
  }
  o.pool.forEach(p => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pick ' + (p.cls || ''); b.dataset.k = p.k; b.innerHTML = p.html;
    pickable(b, {
      onTap: () => { if (sel === b) { b.classList.remove('sel'); sel = null; armAll(false); return; } if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); armAll(true); Snd.tap(); if (o.onSelect) o.onSelect(); },
      onDrop: t => attempt(b, t)
    });
    o.poolEl.appendChild(b);
  });
  o.targets.forEach(t => {
    const act = () => { if (t.classList.contains('done') || (t.classList.contains('filled') && !o.allowFilled)) return; if (!sel) { o.onEmpty && o.onEmpty(); return; } attempt(sel, t); };
    t.addEventListener('click', act);
  });
}
function stage3(body) {
  body.innerHTML = `
  <div class="card" id="partA">
    <h3>أ) أكمل أفكار النظرية الخلوية</h3>
    <div class="slots">${IDEAS.map((d, i) => `<button type="button" class="slot" data-drop="s${i}" data-i="${i}"><span class="sa">${i + 1}) ${d.a} …</span><span class="sb">اضغط هنا لتضع نهاية الجملة</span><span class="sx"></span></button>`).join('')}</div>
    <button type="button" class="trash" data-drop="trash">${I.trash}<span>سلة البطاقات الدخيلة (ليست من النظرية الخلوية)</span></button>
    <div class="pool-lbl">بطاقات النهايات:</div>
    <div class="pool" id="poolA"></div>
    <div class="fb" id="f3" hidden aria-live="polite"></div>
  </div>
  <div id="s3b"></div>`;
  const f = $('#f3'), slots = $$('.slot', body), trash = $('.trash', body);
  const tellEmpty = () => instr('اختر بطاقة أولًا، ثم اضغط المكان المناسب لها.', R.key);
  instr('اضغط بطاقة من النهايات، ثم اضغط بداية الجملة التي تكمّلها. واحدة من البطاقات <b>دخيلة</b>: ضعها في السلة.', 'A');
  const ends = IDEAS.map((d, i) => ({ k: String(i), html: d.b })).concat([{ k: 'x', html: FAKE }]);
  matchBoard({
    pool: shuffle(ends), poolEl: $('#poolA'), targets: slots.concat([trash]),
    onEmpty: tellEmpty,
    check: (k, t) => {
      if (t === trash) return k === 'x' ? { ok: true } : { ok: false, tag: 'trash', msg: 'هذه الجملة جزء من النظرية الخلوية، فلا ترمها في السلة.', fix: 'للنظرية الخلوية ثلاث أفكار، ولا تذكر أيّ واحدة منها التربة أو الهواء.' };
      if (k === 'x') return { ok: false, tag: 'fake', msg: 'الخلايا لا تنتج من التربة ولا من الهواء ولا من الماء. هذه بطاقة دخيلة، فأين تضعها؟', fix: 'تنتج الخلايا من خلايا حية سابقة لها، لا من التربة أو الهواء أو الماء.' };
      return k === t.dataset.i ? { ok: true } : { ok: false, tag: 'mix', msg: 'هذه النهاية لا تكمّل المعنى هنا. اقرأ الجملة كاملة في سرّك، ثم جرّب مكانًا آخر.', fix: 'أفكار النظرية الخلوية: جميع المخلوقات الحية تتكوّن من خلية أو أكثر، والخلية هي الوحدة الأساسية للتركيب والوظيفة، وتنتج الخلايا من خلايا حية سابقة لها.' };
    },
    onOk: (k, t, pts) => {
      if (t === trash) { t.classList.add('used'); $('span', t).textContent = 'أحسنت! البطاقة الدخيلة: (' + FAKE.replace('.', '') + ')'; fb(f, true, '✔ صحيح! هذه البطاقة دخيلة، فالخلايا لا تنتج من التربة أو الهواء أو الماء.'); }
      else { t.classList.add('filled'); $('.sb', t).textContent = IDEAS[+k].b; fb(f, true, '✔ أحسنت! اكتملت فكرة من أفكار النظرية الخلوية.'); }
      good(pts);
    },
    onBad: r => { fb(f, false, r.msg); bad('A-' + r.tag, r.fix); },
    done: () => setTimeout(partB, 700)
  });
  function partB() {
    const host = $('#s3b'); f.hidden = true;
    slots.forEach(s => { s.classList.add('done'); s.classList.remove('armed'); $('.sa', s).textContent = (+s.dataset.i + 1) + ') ' + IDEAS[+s.dataset.i].a + ' ' + IDEAS[+s.dataset.i].b; $('.sb', s).remove(); });
    const card = document.createElement('div'); card.className = 'card pop';
    card.innerHTML = `<h3>ب) طابق كل فكرة بمثال يوضّحها</h3>
      <div class="slots">${IDEAS.map((d, i) => `<button type="button" class="slot" data-drop="e${i}" data-i="${i}"><span class="sa">${i + 1}) ${d.a} ${d.b}</span><span class="sb">اضغط هنا لتضع المثال</span><span class="sx"></span></button>`).join('')}</div>
      <div class="pool-lbl">بطاقات الأمثلة:</div><div class="pool" id="poolB"></div><div class="fb" id="f3b" hidden aria-live="polite"></div>`;
    host.appendChild(card); reveal(card);
    const fB = $('#f3b'), slotsB = $$('.slot', card);
    instr('اضغط بطاقة مثال، ثم اضغط الفكرة التي يوضّحها هذا المثال.', 'B');
    matchBoard({
      pool: shuffle(IDEAS.map((d, i) => ({ k: String(i), html: EX_SVG[i] + '<span>' + d.ex + '</span>', cls: 'ex' }))), poolEl: $('#poolB'), targets: slotsB,
      onEmpty: tellEmpty,
      check: (k, t) => (k === t.dataset.i ? { ok: true } : { ok: false, tag: k, msg: IDEAS[+k].exWrong, fix: 'المثال (' + IDEAS[+k].ex.replace(/\.$/, '') + ') يوضّح فكرة: ' + IDEAS[+k].a + ' ' + IDEAS[+k].b }),
      onOk: (k, t, pts) => { t.classList.add('filled', 'matched'); $('.sb', t).remove(); $('.sx', t).innerHTML = EX_SVG[+k] + '<span>' + IDEAS[+k].ex + '</span>'; fb(fB, true, '✔ مطابقة صحيحة!'); good(pts); },
      onBad: r => { fb(fB, false, r.msg); bad('B-' + r.tag, r.fix); },
      done: () => {
        const sum = document.createElement('div'); sum.className = 'card theory pop';
        sum.innerHTML = '<h3>النظرية الخلوية</h3><p style="margin:0">تتضمن النظرية الخلوية ثلاث أفكار رئيسة:</p><ol>' + IDEAS.map(d => `<li>${d.a} ${d.b}</li>`).join('') + '</ol>';
        host.appendChild(sum); reveal(sum); instr('أحسنت! اقرأ أفكار النظرية الخلوية الثلاث مرة أخيرة.', 'end');
        setTimeout(finishStage, 1800);
      }
    });
  }
}

/* =====================================================================
   المرحلة 4: فرز المخلوقات
   ===================================================================== */
const ORGS = [
  { id: 'bac', name: 'البكتيريا', uni: true, ok: 'صحيح! البكتيريا مخلوق وحيد الخلية، ولا نراها إلا بالمجهر.', no: 'البكتيريا خلية واحدة فقط، ولصغرها نحتاج إلى المجهر لنراها.' },
  { id: 'para', name: 'البراميسيوم', uni: true, ok: 'صحيح! البراميسيوم يعيش في الماء، وخليته الواحدة تقوم بكل ما يحتاج إليه ليبقى حيًّا.', no: 'البراميسيوم يتكوّن من خلية واحدة تقوم بكل أنشطته.' },
  { id: 'eug', name: 'اليوجلينا', uni: true, ok: 'صحيح! اليوجلينا مخلوق وحيد الخلية.', no: 'اليوجلينا خلية واحدة فقط، مثل البكتيريا والبراميسيوم.' },
  { id: 'hum', name: 'الإنسان', uni: false, ok: 'صحيح! جسم الإنسان فيه خلايا كثيرة مختلفة تكوّن الجلد والدم والعضلات والأعصاب.', no: 'جسمك ليس خلية واحدة! إنه مبني من خلايا كثيرة مختلفة.' },
  { id: 'palm', name: 'النخلة', uni: false, ok: 'صحيح! النخلة نبات كبير، وكل أجزائها مبنية من خلايا كثيرة.', no: 'النخلة كبيرة، وجذعها وسعفها مبنيان من خلايا كثيرة.' },
  { id: 'cat', name: 'القطة', uni: false, ok: 'صحيح! القطة حيوان متعدد الخلايا.', no: 'القطة حيوان كبير، وجسمها مبني من خلايا كثيرة.' }
];
function stage4(body) {
  body.innerHTML = `
  <div class="card">
    <div class="baskets">
      <button type="button" class="basket" data-drop="uni">${BASKET_SVG('#d97706')}<span class="bk-label">وحيد الخلية</span><span class="bk-sub">جسمه خلية واحدة</span><span class="bk-items"></span></button>
      <button type="button" class="basket multi" data-drop="multi">${BASKET_SVG('#0f766e')}<span class="bk-label">متعدد الخلايا</span><span class="bk-sub">جسمه خلايا كثيرة</span><span class="bk-items"></span></button>
    </div>
    <div class="orgs" id="orgs"></div>
    <div class="fb" id="f4" hidden aria-live="polite"></div>
  </div>
  <div id="s4q"></div>`;
  const f = $('#f4'), baskets = $$('.basket', body), grid = $('#orgs');
  const mouse = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const baseInstr = 'اضغط مخلوقًا، ثم اضغط السلة المناسبة له.' + (mouse ? ' ويمكنك أيضًا سحبه بالفأرة إلى السلة.' : '');
  instr(baseInstr, 'sort');
  let sel = null, left = ORGS.length;
  const armAll = on => baskets.forEach(b => b.classList.toggle('armed', on));
  function attempt(card, basket) {
    if (!card || !basket) return;
    const o = ORGS.find(x => x.id === card.dataset.id), right = (basket.dataset.drop === 'uni') === o.uni;
    if (right) {
      const pts = card.dataset.miss ? 5 : 10; card.remove(); sel = null; armAll(false);
      const mini = document.createElement('span'); mini.className = 'mini'; mini.innerHTML = ORG_SVG[o.id] + o.name; $('.bk-items', basket).appendChild(mini);
      fb(f, true, '✔ ' + o.ok); good(pts);
      if (--left === 0) setTimeout(bonus, 700);
    } else { card.dataset.miss = '1'; card.classList.remove('sel'); sel = null; armAll(false); instr(baseInstr, 'sort'); shake(card); fb(f, false, o.no); bad('sort-' + o.id, o.name + ': ' + (o.uni ? 'مخلوق وحيد الخلية.' : 'مخلوق متعدد الخلايا.')); }
  }
  shuffle(ORGS).forEach(o => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'org pick'; b.dataset.id = o.id; b.innerHTML = ORG_SVG[o.id] + '<span>' + o.name + '</span>';
    b.setAttribute('aria-label', o.name);
    pickable(b, {
      onTap: () => { if (sel === b) { b.classList.remove('sel'); sel = null; armAll(false); return; } if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); armAll(true); Snd.tap(); instr('الآن اضغط السلة التي تناسب (' + o.name + ').', 'sort'); },
      onDrop: t => attempt(b, t)
    });
    grid.appendChild(b);
  });
  baskets.forEach(bk => bk.addEventListener('click', () => { if (!sel) { instr('اختر مخلوقًا أولًا، ثم اضغط السلة.', 'sort'); return; } attempt(sel, bk); }));
  function bonus() {
    mcq($('#s4q'), {
      key: 'bonus', bonus: true, img: volvoxSVG(),
      q: 'هذا طحلب الفولفوكس، ويعيش في الماء. قد تضم مستعمرته أكثر من 500 خلية، ولكل خلية سوط. كيف نصفه؟',
      options: ['مستعمرة تعيش فيها مخلوقات وحيدة الخلية معًا', 'خلية واحدة كبيرة جدًا', 'حيوان له قلب ومعدة'], answer: 0,
      why: 'تعيش بعض المخلوقات الوحيدة الخلية معًا في مستعمرات، مثل مستعمرة طحلب الفولفوكس. وتتحرك أسواط خلاياه معًا فتدفع المستعمرة في الماء.',
      wrongs: { 1: 'انظر جيدًا: في الرسم خلايا كثيرة صغيرة، وليس خلية واحدة.', 2: 'الفولفوكس طحلب صغير يعيش في الماء، وليس له قلب ولا معدة.' },
      instr: 'سؤال مكافأة: لا يؤثر في نجومك، ويمنحك 10 نقاط إذا أجبت من المحاولة الأولى.',
      onDone: () => setTimeout(finishStage, 700)
    });
  }
}

/* ---------------- تعريف المراحل ---------------- */
const STAGES = [
  { title: 'أجهّز المجهر', sub: 'جهّز المجهر، وشاهد خلايا الفلين كما شاهدها العالِم روبرت هوك.', acc: '#0f766e', steps: 4, render: stage1,
    hints: { place: 'المنضدة هي السطح المسطح تحت العدسة الشيئية، وعليها ملقطان يثبّتان الشريحة.', mag: 'كلما زادت قوة التكبير ظهرت الأشياء الصغيرة أكبر. جرّب أكبر قوة تكبير.', q1: 'الاسم الذي اختاره هوك هو نفسه الكلمة الأولى في عنوان درسنا.', q2: 'هل تستطيع أن ترى خلية واحدة بعينك من دون مجهر؟' } },
  { title: 'ماذا أرى؟', sub: 'كبّر ورقة نبات وجلد إنسان، واكتشف ما يتكرر فيهما.', acc: '#2f855a', steps: 4, render: stage2,
    hints: { zoom: 'حرّك الشريط ببطء. تظهر الأشكال الصغيرة المتكررة عندما يصل التكبير إلى 40 مرة تقريبًا، وكلما زاد التكبير ظهرت تفاصيل أكثر داخلها.', q1: 'كل شكل صغير له حدود وفي داخله أجزاء، واسمه في عنوان درسنا.', q2: 'تذكّر: رأيت الخلايا في ورقة النبات وفي جلد الإنسان معًا.' } },
  { title: 'النظرية الخلوية', sub: 'أكمل أفكار النظرية الخلوية الثلاث، ثم طابق كل فكرة بمثال.', acc: '#6b46c1', steps: 7, render: stage3,
    hints: { A: 'ابدأ بالأسهل: (تنتج الخلايا) من أين؟ من خلايا حية سابقة لها. أما البطاقة التي تذكر التربة والهواء فهي دخيلة.', B: 'اقرأ المثال واسأل نفسك: هل يتحدث عن مِمَّ تتكوّن المخلوقات؟ أم عن البناء والعمل؟ أم عن الخلايا الجديدة؟' } },
  { title: 'فرز المخلوقات', sub: 'ضع كل مخلوق في السلة المناسبة: وحيد الخلية أو متعدد الخلايا.', acc: '#c05621', steps: 6, render: stage4,
    hints: { sort: 'المخلوق الذي جسمه خلية واحدة صغير جدًا، ولا نراه إلا بالمجهر. أما الإنسان والنخلة والقطة فأجسامها مبنية من خلايا كثيرة.' } }
];

/* ---------------- الخريطة والبداية ---------------- */
function goMap() { renderMap(); show('intro'); setTimeout(() => $('#map-card').scrollIntoView({ block: 'start' }), 30); }
function renderMap() {
  const next = S.st.findIndex(s => !s.done);
  $('#map').innerHTML = STAGES.map((st, i) => {
    const s = S.st[i], open = unlocked(i);
    return `<button type="button" class="node${open ? '' : ' locked'}${i === next ? ' next' : ''}" data-i="${i}" style="--acc:${st.acc}" ${open ? '' : 'disabled'}>
      <span class="num">${i + 1}</span><span class="ntitle">${st.title}</span>
      <span class="nstars" aria-label="${s.stars} من 3 نجوم">${[0, 1, 2].map(k => I.star(k < s.stars)).join('')}</span>
      ${open ? `<span class="nmeta">${s.done ? s.pts + ' نقطة · اضغط لتعيدها' : 'جاهزة للعب'}</span>` : `<span class="nlock">${I.lock} مغلقة</span>`}
    </button>`;
  }).join('') + (allDone() ? `<button type="button" class="node final" data-final="1">${medal(BADGES[4], totalStars() === 12)}<span><span class="ntitle">النتيجة النهائية</span><br><span class="nmeta">${totalPts()} نقطة · ${totalStars()} من 12 نجمة</span></span></button>` : '');
  $$('#map .node').forEach(b => { b.onclick = () => (b.dataset.final ? showFinal() : startStage(+b.dataset.i)); });
  const go = $('#go');
  go.textContent = next === -1 ? 'اعرض نتيجتي النهائية' : (next === 0 ? 'ابدأ المغامرة' : 'تابع المغامرة: المرحلة ' + (next + 1));
  go.onclick = () => (next === -1 ? showFinal() : startStage(next));
  $('#reset').hidden = !S.st.some(s => s.done);
}
function renderIntro() {
  $('#hero-art').innerHTML = heroArt();
  const rules = [
    [I.map.replace('class="ic"', ''), 'في المغامرة أربع مراحل، تُفتح كل مرحلة بعد أن تنهي التي قبلها.'],
    [I.coin, 'الإجابة الصحيحة من المحاولة الأولى تمنحك 10 نقاط، ومن المحاولة الثانية 5 نقاط.'],
    [I.star(true), 'في كل مرحلة 3 نجوم: بلا خطأ ولا تلميح تأخذ 3 نجوم، ومع خطأ أو خطأين تأخذ نجمتين، ومع أكثر من ذلك نجمة واحدة. وكل نجمة تضيف 5 نقاط.'],
    [I.bulb.replace('class="ic"', 'style="color:#d97706"'), 'التلميح يساعدك إذا تعثّرت، لكنه يكلّفك 5 نقاط ويُحسب مثل الخطأ في النجوم.'],
    [I.medal, 'تربح وسامًا في نهاية كل مرحلة. اجمع 12 نجمة لتربح وسام (نجم المغامرة).'],
    [I.replay, 'تستطيع أن تعيد أي مرحلة لتجمع 3 نجوم، ونحسب لك أفضل نتيجة.']
  ];
  $('#rules').innerHTML = rules.map(([ic, t]) => `<li><span class="ri">${ic}</span><span>${t}</span></li>`).join('');
  renderMap();
  $('#reset').onclick = () => { S = fresh(); save(); renderMap(); };
}

/* ---------------- الشاشة الأخيرة ---------------- */
function showFinal() {
  const tp = totalPts(), ts = totalStars(), errs = Object.values(S.errs).filter((v, i, a) => a.indexOf(v) === i);
  const starters = ['اكتشفتُ أنّ المخلوقات الحية تتكوّن من …', 'نحتاج إلى المجهر لكي …', 'الفرق بين المخلوق الوحيد الخلية والمخلوق المتعدد الخلايا هو …'];
  $('#scr-final').innerHTML = `
    <div class="card final-hero">
      <h2>أنهيت مغامرة المجهر!</h2>
      <div class="bigscore"><b>${tp}</b>${tp >= 3 && tp <= 10 ? 'نقاط' : 'نقطة'}</div>
      <div class="starsum">${I.star(true)} ${ts} من 12 نجمة</div>
      <div class="badges">${BADGES.map((b, i) => { const got = i < 4 ? S.st[i].done : ts === 12; return `<div class="bdg${got ? '' : ' off'}">${medal(b, got)}<span>${b.name}</span></div>`; }).join('')}</div>
    </div>
    <div class="card">
      <h2>لوحة النقاط</h2>
      <table class="board"><thead><tr><th>المرحلة</th><th>النجوم</th><th>النقاط</th></tr></thead>
      <tbody>${STAGES.map((st, i) => `<tr><td>${i + 1}) ${st.title}</td><td>${[0, 1, 2].map(k => I.star(k < S.st[i].stars)).join('')}</td><td>${S.st[i].pts}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>المجموع</td><td>${ts} من 12</td><td>${tp}</td></tr></tfoot></table>
    </div>
    <div class="card">
      <h2>أفكار أراجعها مع معلمي</h2>
      ${errs.length ? '<p class="mut" style="margin:0">أخطأت في مواقف تتعلق بهذه الأفكار. اقرأها جيدًا، وناقشها مع معلمك:</p><ul class="errs">' + errs.map(e => `<li>${e}</li>`).join('') + '</ul>' : '<p style="margin:0">لم تقع في أيّ خطأ. ممتاز!</p>'}
    </div>
    <div class="card refl">
      <h2>ماذا اكتشفت؟</h2>
      <p class="mut" style="margin:0">أكمل الجمل الثلاث بكلماتك أنت.</p>
      ${starters.map((t, i) => `<label for="r${i}">${i + 1}) ${t}</label><textarea id="r${i}" rows="2"></textarea>`).join('')}
      <div class="row" style="margin-top:10px"><button class="btn alt" id="saveRefl" type="button">احفظ بطاقتي</button><span class="saved" id="savedMsg" aria-live="polite"></span></div>
    </div>
    <div class="card">
      <h2>الخطوة التالية</h2>
      <p style="margin-top:0">أجب عن 6 أسئلة قصيرة، وبعد كل سؤال تظهر لك ملاحظة تشرح الإجابة. تنجح إذا أجبت عن 5 أسئلة على الأقل إجابة صحيحة.</p>
      <div class="row"><a class="btn" href="quiz.html">انتقل إلى التقييم القصير</a><button class="btn alt" id="backMap" type="button">أعد مرحلة لتحسين نجومك</button></div>
    </div>`;
  show('final');
  [0, 1, 2].forEach(i => { $('#r' + i).value = S.refl[i] || ''; });
  const keep =() => { S.refl = [0, 1, 2].map(i => $('#r' + i).value); save(); };
  $$('#scr-final textarea').forEach(t => t.addEventListener('input', keep));
  $('#saveRefl').onclick = () => { keep(); const filled = S.refl.filter(x => x.trim()).length; $('#savedMsg').textContent = filled === 3 ? 'حُفظت بطاقتك على هذا الجهاز. أحسنت!' : `حُفظت بطاقتك. أكملت ${filled} من 3 جمل.`; Snd.ok(); };
  $('#backMap').onclick = goMap;
}

/* ---------------- التشغيل ---------------- */
const sndBtn = $('#snd');
const paintSnd = on => { sndBtn.innerHTML = on ? I.spkOn : I.spkOff; sndBtn.setAttribute('aria-pressed', on); sndBtn.setAttribute('aria-label', on ? 'إيقاف الصوت' : 'تشغيل الصوت'); sndBtn.title = on ? 'الصوت يعمل' : 'الصوت مغلق'; };
paintSnd(false);
sndBtn.onclick = () => { const on = Snd.toggle(); paintSnd(on); if (on) Snd.ok(); };
renderIntro();
})();
