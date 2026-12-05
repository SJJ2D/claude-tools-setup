/* رسومات اللعبة: كلها SVG مرسومة يدويًا لهذه اللعبة (لا صور جاهزة). */
(function () {
  'use strict';
  var ink = '#2b2b3a';

  var FOOD = {
    apple:
      '<path d="M32 19c-6-5-19-4-21 8-2 12 5 26 13 27 3 0 5-1 8-1s5 1 8 1c8-1 15-15 13-27-2-12-15-13-21-8z" fill="#e8553d"/>' +
      '<path d="M32 19c0-5 1-9 4-12" stroke="#6b3f1d" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M35 13c3-6 10-7 14-5-2 5-9 7-14 5z" fill="#2e9e5b"/>' +
      '<ellipse cx="21" cy="29" rx="3" ry="6" fill="#fff" opacity=".45"/>',
    banana:
      '<path d="M11 18c1 21 17 37 40 33 4-1 5-4 2-5-19 3-31-9-34-27-1-5-8-5-8-1z" fill="#f5b82e"/>' +
      '<path d="M15 22c4 16 15 25 33 25" stroke="#d99a12" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M11 18l-2-6 6-1 2 6z" fill="#6b3f1d"/>' +
      '<path d="M51 51c3 0 5-1 5-3" stroke="#6b3f1d" stroke-width="3" stroke-linecap="round"/>',
    dates:
      '<ellipse cx="32" cy="52" rx="24" ry="5" fill="#e9dcc6"/>' +
      '<g transform="rotate(-25 21 34)"><ellipse cx="21" cy="34" rx="8" ry="15" fill="#7a3b1a"/><path d="M18 24c-1 6-1 14 1 20" stroke="#a0582c" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
      '<g transform="rotate(20 43 34)"><ellipse cx="43" cy="34" rx="8" ry="15" fill="#8c4520"/><path d="M40 24c-1 6-1 14 1 20" stroke="#b5683a" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
      '<g><ellipse cx="32" cy="40" rx="8" ry="14" fill="#6a3015"/><path d="M29 31c-1 5-1 12 1 17" stroke="#9a5228" stroke-width="2" fill="none" stroke-linecap="round"/></g>',
    grapes:
      '<path d="M32 14V5" stroke="#6b3f1d" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M33 9c5-6 13-5 16-2-4 5-11 5-16 2z" fill="#2e9e5b"/>' +
      '<g fill="#7b4fa0"><circle cx="25" cy="20" r="7"/><circle cx="39" cy="20" r="7"/><circle cx="18" cy="31" r="7"/><circle cx="32" cy="31" r="7"/><circle cx="46" cy="31" r="7"/><circle cx="25" cy="42" r="7"/><circle cx="39" cy="42" r="7"/><circle cx="32" cy="53" r="7"/></g>' +
      '<g fill="#fff" opacity=".4"><circle cx="23" cy="18" r="2"/><circle cx="37" cy="18" r="2"/><circle cx="16" cy="29" r="2"/><circle cx="30" cy="29" r="2"/><circle cx="44" cy="29" r="2"/><circle cx="23" cy="40" r="2"/><circle cx="37" cy="40" r="2"/><circle cx="30" cy="51" r="2"/></g>',
    carrot:
      '<path d="M40 22c4 2 6 6 4 10L21 57c-2 3-7 1-6-3l15-31c2-3 6-3 10-1z" fill="#f08a24"/>' +
      '<path d="M28 33l5 2M24 42l5 2M20 50l4 2" stroke="#c96a12" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M40 22c-2-8 0-14 4-17 1 6 0 12-4 17z" fill="#2e9e5b"/>' +
      '<path d="M41 23c4-6 10-9 16-8-3 6-9 9-16 8z" fill="#3fb36d"/>' +
      '<path d="M41 22c6-3 13-2 15 1-5 3-11 2-15-1z" fill="#2e9e5b"/>',
    cucumber:
      '<g transform="rotate(-28 27 30)"><rect x="5" y="22" width="46" height="17" rx="8.5" fill="#2e8b4f"/><path d="M11 27h34" stroke="#4fb26f" stroke-width="2.5" stroke-linecap="round"/><g fill="#1f6b3a"><circle cx="16" cy="34" r="1.2"/><circle cx="26" cy="35" r="1.2"/><circle cx="36" cy="34" r="1.2"/></g></g>' +
      '<circle cx="45" cy="45" r="13" fill="#2e8b4f"/><circle cx="45" cy="45" r="10.5" fill="#c9eab0"/><circle cx="45" cy="45" r="6" fill="#e3f5d3"/>' +
      '<g fill="#9cc77d"><ellipse cx="45" cy="40" rx="1.2" ry="2"/><ellipse cx="45" cy="50" rx="1.2" ry="2"/><ellipse cx="40" cy="45" rx="2" ry="1.2"/><ellipse cx="50" cy="45" rx="2" ry="1.2"/></g>',
    tomato:
      '<circle cx="32" cy="37" r="21" fill="#e8553d"/>' +
      '<ellipse cx="23" cy="31" rx="4" ry="6" fill="#fff" opacity=".4"/>' +
      '<path d="M32 17l3 6 7-3-4 6 7 2-8 2 1 6-6-5-6 5 1-6-8-2 7-2-4-6 7 3z" fill="#2e9e5b"/>' +
      '<path d="M32 18v-7" stroke="#2e9e5b" stroke-width="3" stroke-linecap="round"/>',
    lettuce:
      '<path d="M10 40c-3-14 6-26 22-27 16 1 25 13 22 27-2 9-11 15-22 15S12 49 10 40z" fill="#5fb84a"/>' +
      '<path d="M16 41c-2-10 5-19 16-20 11 1 18 10 16 20-2 7-8 11-16 11s-14-4-16-11z" fill="#8fd16a"/>' +
      '<path d="M22 42c-1-6 4-12 10-12s11 6 10 12c-1 5-5 7-10 7s-9-2-10-7z" fill="#c4eb94"/>' +
      '<path d="M32 30v19M32 38l-6-5M32 38l6-5M32 45l-7-4M32 45l7-4" stroke="#5fb84a" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    broccoli:
      '<path d="M27 36h10l3 20c0 2-2 3-4 3h-8c-2 0-4-1-4-3z" fill="#9bd27a"/>' +
      '<path d="M32 40v15" stroke="#7fbf5d" stroke-width="2" stroke-linecap="round"/>' +
      '<g fill="#2e8b4f"><circle cx="20" cy="30" r="10"/><circle cx="32" cy="22" r="12"/><circle cx="44" cy="30" r="10"/><circle cx="26" cy="36" r="8"/><circle cx="38" cy="36" r="8"/></g>' +
      '<g fill="#3fae64"><circle cx="28" cy="18" r="3"/><circle cx="18" cy="27" r="2.5"/><circle cx="42" cy="27" r="2.5"/><circle cx="36" cy="24" r="2"/></g>',
    bread:
      '<path d="M12 27c0-11 9-16 20-16s20 5 20 16c0 4-2 6-5 6v20c0 2-1 3-3 3H20c-2 0-3-1-3-3V33c-3 0-5-2-5-6z" fill="#9a5a26"/>' +
      '<path d="M17 27c0-8 7-12 15-12s15 4 15 12c0 3-2 4-4 4v19c0 1-1 2-2 2H23c-1 0-2-1-2-2V31c-2 0-4-1-4-4z" fill="#d7a265"/>' +
      '<g fill="#8a5022"><ellipse cx="26" cy="26" rx="1.3" ry="2"/><ellipse cx="36" cy="24" rx="1.3" ry="2"/><ellipse cx="31" cy="34" rx="1.3" ry="2"/><ellipse cx="38" cy="40" rx="1.3" ry="2"/><ellipse cx="26" cy="43" rx="1.3" ry="2"/></g>',
    rice:
      '<path d="M8 34h48c0 13-11 22-24 22S8 47 8 34z" fill="#3a8fd8"/>' +
      '<path d="M8 34h48" stroke="#2c74b5" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M12 34c1-10 9-17 20-17s19 7 20 17z" fill="#fff"/>' +
      '<g fill="#e6e0d2"><ellipse cx="22" cy="28" rx="2.6" ry="1.3" transform="rotate(-20 22 28)"/><ellipse cx="30" cy="23" rx="2.6" ry="1.3" transform="rotate(15 30 23)"/><ellipse cx="38" cy="27" rx="2.6" ry="1.3" transform="rotate(-30 38 27)"/><ellipse cx="44" cy="31" rx="2.6" ry="1.3"/><ellipse cx="18" cy="32" rx="2.6" ry="1.3" transform="rotate(25 18 32)"/><ellipse cx="32" cy="30" rx="2.6" ry="1.3"/></g>' +
      '<path d="M18 46c4 3 9 4 14 4" stroke="#fff" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/>',
    oats:
      '<path d="M44 10l-12 22" stroke="#b9c3cc" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M8 34h48c0 13-11 22-24 22S8 47 8 34z" fill="#f5b82e"/>' +
      '<path d="M8 34h48" stroke="#d99a12" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M12 34c1-8 9-13 20-13s19 5 20 13z" fill="#ead6ad"/>' +
      '<g fill="#c9a66b"><ellipse cx="20" cy="31" rx="3.5" ry="2"/><ellipse cx="28" cy="27" rx="3.5" ry="2" transform="rotate(20 28 27)"/><ellipse cx="37" cy="28" rx="3.5" ry="2" transform="rotate(-15 37 28)"/><ellipse cx="45" cy="31" rx="3.5" ry="2"/><ellipse cx="33" cy="32" rx="3.5" ry="2"/></g>' +
      '<g fill="#7b4fa0"><circle cx="24" cy="29" r="1.6"/><circle cx="40" cy="31" r="1.6"/></g>',
    laban:
      '<path d="M18 22l6-12h16l6 12z" fill="#dfe9f5"/>' +
      '<rect x="24" y="5" width="16" height="6" rx="2" fill="#3a8fd8"/>' +
      '<rect x="18" y="22" width="28" height="36" rx="3" fill="#fff" stroke="#cfdbe8" stroke-width="2"/>' +
      '<path d="M18 40c5-3 9 3 14 0s9-3 14 0v15c0 2-1 3-3 3H21c-2 0-3-1-3-3z" fill="#3a8fd8"/>' +
      '<text x="32" y="35" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="11" fill="#2c74b5">لبن</text>',
    cheese:
      '<path d="M8 40l40-22 10 6v22H8z" fill="#f5c542"/>' +
      '<path d="M8 40l40-22 10 6L18 40z" fill="#ffe08a"/>' +
      '<path d="M8 40h50" stroke="#e0a91e" stroke-width="2"/>' +
      '<g fill="#e0a91e"><circle cx="22" cy="48" r="3.5"/><circle cx="38" cy="45" r="2.5"/><circle cx="48" cy="51" r="3"/><ellipse cx="36" cy="31" rx="3" ry="1.5"/></g>',
    yogurt:
      '<path d="M14 24h36l-4 30c0 2-2 4-4 4H22c-2 0-4-2-4-4z" fill="#fff" stroke="#cfdbe8" stroke-width="2"/>' +
      '<path d="M16 36h32l-1 8H17z" fill="#7b4fa0" opacity=".85"/>' +
      '<rect x="11" y="19" width="42" height="7" rx="3.5" fill="#3a8fd8"/>' +
      '<path d="M40 19L52 6" stroke="#b9c3cc" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="53" cy="5" rx="4" ry="3" fill="#b9c3cc"/>',
    egg:
      '<ellipse cx="25" cy="34" rx="13" ry="17" fill="#f7efe3" stroke="#e3d3bc" stroke-width="2"/>' +
      '<ellipse cx="42" cy="40" rx="15" ry="13" fill="#fff" stroke="#e3d3bc" stroke-width="2"/>' +
      '<circle cx="42" cy="40" r="7" fill="#f5b82e"/><circle cx="40" cy="38" r="2" fill="#fff" opacity=".6"/>',
    chicken:
      '<path d="M44 20c-8-10-26-8-31 3-5 10 1 22 11 24l6 1 10-10c6-4 8-12 4-18z" fill="#c8742f"/>' +
      '<path d="M40 22c-6-6-17-5-20 2" stroke="#e39a55" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M34 44l12 12" stroke="#f5ede0" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="49" cy="55" r="4" fill="#f5ede0"/><circle cx="51" cy="51" r="4" fill="#f5ede0"/>',
    fish:
      '<path d="M8 32c8-12 24-14 36-6l12-8v28l-12-8C32 46 16 44 8 32z" fill="#3a8fd8"/>' +
      '<path d="M8 32c8 6 22 8 36 0" fill="#8cc3ef"/>' +
      '<path d="M24 22c3-4 8-6 12-5l-2 6" fill="#2c74b5"/>' +
      '<circle cx="17" cy="29" r="2.6" fill="#fff"/><circle cx="17" cy="29" r="1.3" fill="' + ink + '"/>' +
      '<path d="M28 26c2 4 2 8 0 12" stroke="#2c74b5" stroke-width="2" fill="none" stroke-linecap="round"/>',
    lentils:
      '<path d="M8 32h48c0 14-11 23-24 23S8 46 8 32z" fill="#a0632d"/>' +
      '<ellipse cx="32" cy="32" rx="24" ry="6" fill="#f08a24"/>' +
      '<g fill="#c9581a"><circle cx="22" cy="31" r="1.8"/><circle cx="30" cy="33" r="1.8"/><circle cx="38" cy="30" r="1.8"/><circle cx="44" cy="33" r="1.8"/><circle cx="26" cy="34" r="1.5"/><circle cx="35" cy="35" r="1.5"/></g>' +
      '<path d="M24 22c-2-4 2-6 0-10M34 22c-2-4 2-6 0-10" stroke="#b9c3cc" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>',
    water:
      '<rect x="26" y="4" width="12" height="7" rx="2" fill="#3a8fd8"/>' +
      '<path d="M25 11h14v5c6 3 8 8 8 13v25c0 3-2 5-5 5H22c-3 0-5-2-5-5V29c0-5 2-10 8-13z" fill="#d6ecfb" stroke="#8cc3ef" stroke-width="2"/>' +
      '<path d="M19 34h26v14H19z" fill="#3a8fd8"/>' +
      '<path d="M32 36c-3 4-4 6-4 8a4 4 0 0 0 8 0c0-2-1-4-4-8z" fill="#fff"/>' +
      '<path d="M22 24v6" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>',
    juice:
      '<path d="M38 14l6-11" stroke="#e8553d" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M18 16l4-4h20l4 4z" fill="#f4a63a"/>' +
      '<rect x="18" y="16" width="28" height="42" rx="3" fill="#f5b82e"/>' +
      '<circle cx="32" cy="38" r="9" fill="#f08a24"/><circle cx="32" cy="38" r="6.5" fill="#ffd27a"/>' +
      '<path d="M32 32v12M26 38h12M28 34l8 8M36 34l-8 8" stroke="#f08a24" stroke-width="1.3"/>' +
      '<rect x="18" y="50" width="28" height="4" fill="#e8553d" opacity=".8"/>',
    soda:
      '<path d="M20 12h24l2 4v38l-2 4H20l-2-4V16z" fill="#e8553d"/>' +
      '<rect x="20" y="8" width="24" height="5" rx="2" fill="#c9cfd6"/>' +
      '<path d="M18 30c6-4 12 4 18 0s8-2 10 0v8c-2-2-5-3-10 0s-12-4-18 0z" fill="#fff" opacity=".9"/>' +
      '<g fill="#fff" opacity=".7"><circle cx="26" cy="20" r="2"/><circle cx="33" cy="24" r="1.4"/><circle cx="38" cy="18" r="1.6"/><circle cx="30" cy="46" r="1.6"/><circle cx="37" cy="50" r="2"/></g>' +
      '<path d="M24 16v34" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>',
    chips:
      '<path d="M14 10l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3-3 22 3 22-4 3-4-3-4 3-4-3-4 3-4-3-4 3-4-3-4 3-4-3 3-22z" fill="#f5b82e"/>' +
      '<path d="M18 16h28M18 48h28" stroke="#e8553d" stroke-width="3"/>' +
      '<g><ellipse cx="27" cy="31" rx="7" ry="5" fill="#ffe08a" stroke="#d99a12" stroke-width="1.5" transform="rotate(-15 27 31)"/><ellipse cx="37" cy="36" rx="7" ry="5" fill="#ffe08a" stroke="#d99a12" stroke-width="1.5" transform="rotate(20 37 36)"/></g>',
    chocolate:
      '<rect x="14" y="8" width="36" height="48" rx="4" fill="#6b3a1f"/>' +
      '<g stroke="#4f2a15" stroke-width="2"><path d="M14 20h36M14 32h36M32 8v24"/></g>' +
      '<g fill="#8a4f2c"><rect x="17" y="11" width="12" height="6" rx="2"/><rect x="35" y="11" width="12" height="6" rx="2"/><rect x="17" y="23" width="12" height="6" rx="2"/><rect x="35" y="23" width="12" height="6" rx="2"/></g>' +
      '<path d="M12 34l4-2 4 2 4-2 4 2 4-2 4 2 4-2 4 2 4-2 4 2v20c0 2-2 4-4 4H16c-2 0-4-2-4-4z" fill="#7b4fa0"/>' +
      '<path d="M18 46h28" stroke="#f5b82e" stroke-width="3" stroke-linecap="round"/>',
    candy:
      '<path d="M18 32L5 21v22z" fill="#f5b82e"/><path d="M46 32l13-11v22z" fill="#f5b82e"/>' +
      '<circle cx="32" cy="32" r="15" fill="#e8553d"/>' +
      '<path d="M22 22c6 4 8 16 4 22M32 17c5 6 5 24 0 30M42 22c-5 5-6 16-2 22" stroke="#fff" stroke-width="3" fill="none" opacity=".85" stroke-linecap="round"/>',
    donut:
      '<circle cx="32" cy="34" r="22" fill="#d9a066"/>' +
      '<path d="M12 31c0-11 9-19 20-19s20 8 20 19c0 4-3 4-5 6-2 3-4 6-7 5-3-1-5 3-8 3s-5-4-8-3c-3 1-5-2-7-5-2-2-5-2-5-6z" fill="#f28fb1"/>' +
      '<circle cx="32" cy="32" r="7" fill="#fffaf2"/><circle cx="32" cy="32" r="7" fill="none" stroke="#e57aa0" stroke-width="2"/>' +
      '<g stroke-width="2.4" stroke-linecap="round"><path d="M20 22l3 2" stroke="#3a8fd8"/><path d="M40 18l3-1" stroke="#f5b82e"/><path d="M46 28l1 3" stroke="#2e9e5b"/><path d="M18 33l1 3" stroke="#7b4fa0"/><path d="M28 19l2-2" stroke="#2e9e5b"/><path d="M42 38l2 2" stroke="#3a8fd8"/></g>'
  };

  function food(key, extraClass) {
    return '<svg class="food-svg ' + (extraClass || '') + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + (FOOD[key] || '') + '</svg>';
  }

  /* صحّون: صحن مبتسم. mood: happy | cheer | think */
  function mascot(mood) {
    var mouth;
    if (mood === 'cheer') {
      mouth = '<path d="M46 68c3 14 25 14 28 0z" fill="#c2453a"/><path d="M52 76c4 3 12 3 16 0-3-3-13-3-16 0z" fill="#f28f86"/>';
    } else if (mood === 'think') {
      mouth = '<path d="M52 74c5-2 11-2 16 1" stroke="' + ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    } else {
      mouth = '<path d="M47 68c6 10 20 10 26 0" stroke="' + ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    }
    var dots = '';
    var cols = ['#e8553d', '#2e9e5b', '#f5b82e', '#7b4fa0', '#3a8fd8'];
    for (var i = 0; i < 10; i++) {
      var a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      dots += '<circle cx="' + (60 + Math.cos(a) * 42).toFixed(1) + '" cy="' + (62 + Math.sin(a) * 42).toFixed(1) + '" r="2.6" fill="' + cols[i % 5] + '"/>';
    }
    return '<svg class="mascot-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
      '<ellipse cx="60" cy="115" rx="34" ry="4.5" fill="#000" opacity=".08"/>' +
      '<g class="arm arm-l"><path d="M18 74L6 50" stroke="#aeb8c2" stroke-width="4.5" stroke-linecap="round"/><path d="M2 34v11M6 33v12M10 34v11" stroke="#aeb8c2" stroke-width="2.6" stroke-linecap="round"/><path d="M2 44c0 4 8 4 8 0" stroke="#aeb8c2" stroke-width="2.6" fill="none"/></g>' +
      '<g class="arm arm-r"><path d="M102 74l12-24" stroke="#aeb8c2" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="115" cy="41" rx="5" ry="8" fill="#aeb8c2"/></g>' +
      '<circle cx="60" cy="62" r="49" fill="#fff" stroke="#e6d6bd" stroke-width="3"/>' +
      '<circle cx="60" cy="62" r="35" fill="#fffaf2" stroke="#f0e4d0" stroke-width="2"/>' + dots +
      '<g class="eyes"><ellipse cx="47" cy="55" rx="4.6" ry="6.2" fill="' + ink + '"/><ellipse cx="73" cy="55" rx="4.6" ry="6.2" fill="' + ink + '"/>' +
      '<circle cx="48.6" cy="52.6" r="1.7" fill="#fff"/><circle cx="74.6" cy="52.6" r="1.7" fill="#fff"/></g>' +
      '<circle cx="38" cy="67" r="5.5" fill="#f7a6a0" opacity=".75"/><circle cx="82" cy="67" r="5.5" fill="#f7a6a0" opacity=".75"/>' +
      mouth + '</svg>';
  }

  var skin = '#f4c7a1', skinLine = '#d9a074';
  function hand(tx, ty, s, flip, rot) {
    var t = 'translate(' + tx + ' ' + ty + ') scale(' + (flip ? -s : s) + ' ' + s + ') rotate(' + (rot || 0) + ')';
    return '<g transform="' + t + '" fill="' + skin + '" stroke="' + skinLine + '" stroke-width="1.6">' +
      '<rect x="-2" y="-22" width="5.5" height="18" rx="2.75"/><rect x="4" y="-25" width="5.5" height="21" rx="2.75"/>' +
      '<rect x="10" y="-23" width="5.5" height="19" rx="2.75"/><rect x="16" y="-19" width="5" height="15" rx="2.5"/>' +
      '<rect x="-3" y="-8" width="25" height="22" rx="8"/>' +
      '<rect x="-10" y="-6" width="5.5" height="15" rx="2.75" transform="rotate(-35 -7 2)"/></g>';
  }
  function arrowArc(cx, cy, r, col) {
    return '<path d="M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 1 ' + r * 0.6 + ' ' + r * 0.8 + '" stroke="' + col + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + (cx - r * 0.4 - 4) + ' ' + (cy + r * 0.8 + 2) + 'l4-4 1 6z" fill="' + col + '"/>';
  }
  var drops = function (x, y) {
    return '<g fill="#3a8fd8"><path d="M' + x + ' ' + y + 'c-2 3-3 4-3 6a3 3 0 0 0 6 0c0-2-1-3-3-6z"/><path d="M' + (x + 8) + ' ' + (y + 4) + 'c-2 3-3 4-3 6a3 3 0 0 0 6 0c0-2-1-3-3-6z"/><path d="M' + (x - 8) + ' ' + (y + 5) + 'c-2 3-3 4-3 6a3 3 0 0 0 6 0c0-2-1-3-3-6z"/></g>';
  };
  var bubbles = '<g fill="#fff" stroke="#8cc3ef" stroke-width="1.5"><circle cx="16" cy="20" r="4"/><circle cx="48" cy="16" r="5"/><circle cx="52" cy="30" r="3"/><circle cx="12" cy="34" r="3"/></g>';
  var WASH = [
    '<path d="M10 8h26v6H22v6" stroke="#9aa6b2" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="30" y="4" width="10" height="6" rx="2" fill="#3a8fd8"/>' + drops(22, 24) + hand(22, 52, 0.95, false, 0),
    '<rect x="42" y="18" width="14" height="22" rx="4" fill="#7b4fa0"/><rect x="47" y="10" width="4" height="9" fill="#9aa6b2"/><path d="M47 11h-7" stroke="#9aa6b2" stroke-width="3" stroke-linecap="round"/>' + hand(16, 50, 0.95, false, 0) + bubbles,
    hand(16, 46, 0.9, false, 10) + hand(48, 46, 0.9, true, 10) + '<g opacity=".95">' + arrowArc(32, 22, 9, '#2e9e5b') + '</g>' + bubbles,
    hand(20, 44, 0.9, false, 25) + hand(44, 48, 0.9, true, -15) + '<path d="M22 56l20-14M24 60l20-14" stroke="#3a8fd8" stroke-width="2" stroke-dasharray="3 3"/>',
    hand(28, 46, 1.05, false, 0) + '<circle cx="20" cy="47" r="10" fill="none" stroke="#e8553d" stroke-width="2.6" stroke-dasharray="4 3"/><path d="M42 18l4-6M48 22l6-3M38 16l1-7" stroke="#f5b82e" stroke-width="2.6" stroke-linecap="round"/>',
    hand(14, 44, 0.85, false, 0) + '<rect x="34" y="16" width="22" height="36" rx="4" fill="#3a8fd8"/><path d="M34 24h22M34 44h22" stroke="#fff" stroke-width="3"/><path d="M45 8v8" stroke="#9aa6b2" stroke-width="3" stroke-linecap="round"/>'
  ];
  function wash(i) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + WASH[i] + '</svg>';
  }

  /* من اليمين إلى اليسار: حبّة كاملة ثم أربع قطع */
  var grapeCut = '<svg viewBox="0 0 160 64" aria-hidden="true" focusable="false">' +
    '<circle cx="132" cy="32" r="18" fill="#7b4fa0"/><circle cx="126" cy="25" r="5" fill="#fff" opacity=".35"/>' +
    '<path d="M102 32H74" stroke="#2b2b3a" stroke-width="3" stroke-linecap="round"/><path d="M76 26l-8 6 8 6z" fill="#2b2b3a"/>' +
    '<g fill="#9b6fc4" stroke="#7b4fa0" stroke-width="2"><path d="M31 29V13a16 16 0 0 0-16 16z"/><path d="M37 29h16a16 16 0 0 0-16-16z"/><path d="M31 35H15a16 16 0 0 0 16 16z"/><path d="M37 35v16a16 16 0 0 0 16-16z"/></g></svg>';

  var cube = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M6 10l10-5 10 5v12l-10 5-10-5z" fill="#fff" stroke="#c9cfd6" stroke-width="1.5"/><path d="M6 10l10 5 10-5M16 15v12" stroke="#c9cfd6" stroke-width="1.5" fill="none"/><path d="M16 15l10-5v12l-10 5z" fill="#eef1f4"/></svg>';

  var star = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="currentColor"/></svg>';

  window.ART = { FOOD: FOOD, food: food, mascot: mascot, wash: wash, grapeCut: grapeCut, cube: cube, star: star };
})();
