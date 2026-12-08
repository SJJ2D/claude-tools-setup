/* سوق الفطور: رسومات SVG أصلية (ملصقات الطعام، أيقونات الأجزاء، الشخصية (شحنة)) */
(function () {
  'use strict';
  var INK = '#13262B';

  // كل رسمة داخل مربع 100×100، وتُلفّ بفلتر (الملصق) (حدّ أبيض سميك + ظل ناعم)
  var FOODS = {
    khubz_asmar:
      '<path d="M40 40c-8 0-11-14-2-18 8-9 30-11 40-3 12 0 16 15 8 21v34q0 4-4 4H44q-4 0-4-4z" transform="translate(-4 -6)" fill="#C8894B" stroke="#7E4520" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M22 50c-8 0-11-15-1-19 8-10 30-12 41-4 12 0 16 16 8 23v32q0 4-4 4H26q-4 0-4-4z" fill="#D9A467" stroke="#8A4E24" stroke-width="6" stroke-linejoin="round"/>' +
      '<g fill="#F4DDB0"><ellipse cx="34" cy="54" rx="3" ry="1.6" transform="rotate(-30 34 54)"/><ellipse cx="50" cy="62" rx="3" ry="1.6" transform="rotate(20 50 62)"/><ellipse cx="40" cy="74" rx="3" ry="1.6" transform="rotate(-10 40 74)"/><ellipse cx="56" cy="46" rx="3" ry="1.6" transform="rotate(35 56 46)"/><ellipse cx="58" cy="76" rx="3" ry="1.6" transform="rotate(-40 58 76)"/></g>' +
      '<g fill="#A8703C"><circle cx="44" cy="44" r="1.6"/><circle cx="30" cy="66" r="1.6"/><circle cx="52" cy="70" r="1.6"/><circle cx="62" cy="58" r="1.6"/></g>',

    tannour:
      '<ellipse cx="50" cy="54" rx="42" ry="34" fill="#E2A65E"/>' +
      '<ellipse cx="50" cy="52" rx="35" ry="27" fill="#F0C687"/>' +
      '<g fill="#C9803A" opacity=".85"><ellipse cx="34" cy="44" rx="6" ry="3.5"/><ellipse cx="60" cy="38" rx="5" ry="3"/><ellipse cx="66" cy="60" rx="7" ry="4"/><ellipse cx="42" cy="64" rx="5" ry="3"/><ellipse cx="52" cy="52" rx="3.5" ry="2.2"/></g>' +
      '<g fill="#8E4E1E"><circle cx="36" cy="44" r="1.8"/><circle cx="64" cy="61" r="2"/><circle cx="58" cy="38" r="1.4"/><circle cx="44" cy="64" r="1.5"/><circle cx="26" cy="56" r="1.3"/><circle cx="74" cy="48" r="1.3"/></g>' +
      '<path d="M16 60q34 22 68 0" fill="none" stroke="#C9803A" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>',

    shofan:
      '<rect x="66" y="10" width="7" height="40" rx="3.5" transform="rotate(28 69 30)" fill="#B9C3CC"/>' +
      '<ellipse cx="73" cy="12" rx="7" ry="9" transform="rotate(28 73 12)" fill="#CDD5DC"/>' +
      '<path d="M18 50c4-14 60-14 64 0z" fill="#EED7A6"/>' +
      '<path d="M12 50h76c0 22-17 36-38 36S12 72 12 50z" fill="#3BA7D9"/>' +
      '<path d="M15 60h70" stroke="#2A88B6" stroke-width="5"/>' +
      '<ellipse cx="50" cy="50" rx="38" ry="5" fill="#2A88B6"/>' +
      '<path d="M16 49c6-12 62-12 68 0q-34 6-68 0z" fill="#EED7A6"/>' +
      '<g fill="#D6B577"><ellipse cx="34" cy="44" rx="4" ry="2" transform="rotate(-20 34 44)"/><ellipse cx="48" cy="41" rx="4" ry="2" transform="rotate(15 48 41)"/><ellipse cx="62" cy="44" rx="4" ry="2" transform="rotate(-10 62 44)"/><ellipse cx="42" cy="47" rx="3.5" ry="1.8"/><ellipse cx="56" cy="47" rx="3.5" ry="1.8" transform="rotate(30 56 47)"/></g>' +
      '<g fill="#FFF3D9"><ellipse cx="40" cy="42" rx="2.6" ry="1.4"/><ellipse cx="54" cy="43" rx="2.6" ry="1.4"/><ellipse cx="68" cy="47" rx="2.4" ry="1.3"/></g>' +
      '<g fill="#fff" opacity=".35"><path d="M20 58q4 14 16 20" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>',

    croissant:
      '<ellipse cx="17" cy="66" rx="9" ry="12" transform="rotate(-48 17 66)" fill="#D88D33"/>' +
      '<ellipse cx="83" cy="66" rx="9" ry="12" transform="rotate(48 83 66)" fill="#D88D33"/>' +
      '<ellipse cx="31" cy="58" rx="14" ry="18" transform="rotate(-28 31 58)" fill="#E7A24A"/>' +
      '<ellipse cx="69" cy="58" rx="14" ry="18" transform="rotate(28 69 58)" fill="#E7A24A"/>' +
      '<ellipse cx="50" cy="54" rx="17" ry="22" fill="#F0B65E"/>' +
      '<g fill="none" stroke="#C47B26" stroke-width="2.4" stroke-linecap="round"><path d="M40 40q10 6 20 0"/><path d="M38 66q12 6 24 0"/><path d="M24 48q6 8 4 20"/><path d="M76 48q-6 8-4 20"/></g>' +
      '<path d="M22 50l8-6 6 8 7-9 7 8 7-8 7 9 6-8 8 6" fill="none" stroke="#5B2E14" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<ellipse cx="45" cy="36" rx="6" ry="2.4" fill="#FFE0A6" opacity=".7"/>',

    bayda:
      '<ellipse cx="62" cy="40" rx="20" ry="26" fill="#F3E3CB"/>' +
      '<ellipse cx="56" cy="34" rx="5" ry="8" fill="#FFF7EA"/>' +
      '<path d="M66 64a20 26 0 0 0 16-24" fill="none" stroke="#E1CBA8" stroke-width="3"/>' +
      '<ellipse cx="42" cy="62" rx="27" ry="21" fill="#FFFFFF" stroke="#E2DACB" stroke-width="3"/>' +
      '<circle cx="42" cy="62" r="12.5" fill="#F7B500"/>' +
      '<circle cx="40" cy="60" r="7" fill="#FFCF4A"/>' +
      '<circle cx="37" cy="57" r="2.4" fill="#FFF0B3"/>',

    jibn:
      '<path d="M14 52L66 28l22 16z" fill="#FFDD6B"/>' +
      '<path d="M14 52l74-8v30l-74 8z" fill="#F6BE34"/>' +
      '<g fill="#D99A16"><ellipse cx="30" cy="66" rx="6" ry="5"/><ellipse cx="54" cy="58" rx="4.5" ry="4"/><ellipse cx="72" cy="66" rx="5" ry="4.5"/><ellipse cx="46" cy="73" rx="3" ry="2.6"/></g>' +
      '<g fill="#F0B024"><ellipse cx="52" cy="40" rx="4" ry="2"/><ellipse cx="68" cy="36" rx="3" ry="1.5"/></g>' +
      '<path d="M18 52l66-7" stroke="#FFF0B0" stroke-width="3" stroke-linecap="round"/>',

    labna:
      '<path d="M14 52h72c0 20-16 32-36 32S14 72 14 52z" fill="#F7F1E7"/>' +
      '<path d="M17 62h66" stroke="#D9483B" stroke-width="5" stroke-dasharray="7 5"/>' +
      '<ellipse cx="50" cy="52" rx="36" ry="9" fill="#E8E0D2"/>' +
      '<path d="M22 50c4-16 52-18 56 0q-28 8-56 0z" fill="#FFFFFF"/>' +
      '<path d="M34 46q16-12 30 0q-12-6-22 2" fill="none" stroke="#E6DDCD" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="44" rx="9" ry="3.4" fill="#D6C23B" opacity=".9"/>' +
      '<ellipse cx="66" cy="40" rx="5" ry="6.5" fill="#5D6E24" transform="rotate(25 66 40)"/>' +
      '<path d="M30 40c2-9 12-12 16-10-1 8-9 13-16 10z" fill="#3FA35B"/>' +
      '<path d="M31 39q6-3 13-8" stroke="#2C7A42" stroke-width="1.6" fill="none"/>',

    laban:
      '<path d="M40 14h20v10c10 6 14 14 14 24v32q0 8-8 8H34q-8 0-8-8V48c0-10 4-18 14-24z" fill="#FFFFFF" stroke="#E0DAD0" stroke-width="3"/>' +
      '<rect x="39" y="8" width="22" height="10" rx="3" fill="#3FA35B"/>' +
      '<rect x="26" y="50" width="48" height="24" fill="#3FA35B"/>' +
      '<path d="M26 60q8-6 16 0t16 0 16 0v14H26z" fill="#2C7A42"/>' +
      '<circle cx="50" cy="58" r="6" fill="#FFFFFF"/>' +
      '<path d="M34 30q-4 6-4 14" stroke="#EEE8DE" stroke-width="4" fill="none" stroke-linecap="round"/>',

    bajilla:
      '<path d="M12 50h76c0 22-17 36-38 36S12 72 12 50z" fill="#B5643C"/>' +
      '<path d="M16 64h68" stroke="#8C4527" stroke-width="4"/>' +
      '<path d="M22 72h56" stroke="#D9875A" stroke-width="2.5" stroke-dasharray="4 4"/>' +
      '<ellipse cx="50" cy="50" rx="38" ry="10" fill="#9E7A42"/>' +
      '<g fill="#CDAE6E" stroke="#9E7A42" stroke-width="1.5">' +
        '<ellipse cx="30" cy="46" rx="7" ry="5" transform="rotate(-20 30 46)"/><ellipse cx="44" cy="42" rx="7" ry="5" transform="rotate(15 44 42)"/>' +
        '<ellipse cx="58" cy="44" rx="7" ry="5" transform="rotate(-10 58 44)"/><ellipse cx="70" cy="48" rx="6.5" ry="4.6" transform="rotate(25 70 48)"/>' +
        '<ellipse cx="38" cy="51" rx="7" ry="5" transform="rotate(10 38 51)"/><ellipse cx="52" cy="52" rx="7" ry="5" transform="rotate(-25 52 52)"/>' +
        '<ellipse cx="50" cy="36" rx="6.5" ry="4.6" transform="rotate(30 50 36)"/></g>' +
      '<g stroke="#7A5A2A" stroke-width="1.4" stroke-linecap="round"><path d="M28 45l3 2"/><path d="M43 41l3 2"/><path d="M57 43l3 1"/><path d="M37 50l3 1"/><path d="M51 51l3 1"/></g>' +
      '<g fill="#7A4E20"><circle cx="36" cy="40" r="1"/><circle cx="62" cy="38" r="1"/><circle cx="64" cy="53" r="1"/><circle cx="24" cy="52" r="1"/></g>' +
      '<path d="M74 34a12 12 0 0 1 14 14z" fill="#F7D33A" stroke="#E8B814" stroke-width="2"/>',

    nakhi:
      '<path d="M12 52h76c0 20-17 34-38 34S12 72 12 52z" fill="#2E8C83"/>' +
      '<path d="M16 64h68" stroke="#1E6C64" stroke-width="4"/>' +
      '<path d="M20 70l6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4" fill="none" stroke="#8FD1C8" stroke-width="2"/>' +
      '<ellipse cx="50" cy="52" rx="38" ry="9" fill="#C9963F"/>' +
      '<g fill="#E8B865" stroke="#C9963F" stroke-width="1.4">' +
        '<circle cx="26" cy="49" r="6"/><circle cx="38" cy="47" r="6.4"/><circle cx="50" cy="46" r="6.4"/><circle cx="62" cy="47" r="6.4"/><circle cx="74" cy="49" r="6"/>' +
        '<circle cx="32" cy="40" r="6.2"/><circle cx="44" cy="38" r="6.4"/><circle cx="56" cy="38" r="6.4"/><circle cx="68" cy="40" r="6.2"/>' +
        '<circle cx="50" cy="30" r="6.2"/><circle cx="39" cy="31" r="5.8"/><circle cx="61" cy="31" r="5.8"/></g>' +
      '<g fill="#FFE2A8"><circle cx="36" cy="45" r="1.6"/><circle cx="48" cy="44" r="1.6"/><circle cx="60" cy="45" r="1.6"/><circle cx="42" cy="36" r="1.6"/><circle cx="54" cy="36" r="1.6"/><circle cx="48" cy="28" r="1.6"/></g>' +
      '<g fill="#D9483B"><circle cx="30" cy="44" r="1.2"/><circle cx="58" cy="41" r="1.2"/><circle cx="66" cy="46" r="1.2"/><circle cx="46" cy="33" r="1.2"/></g>',

    khiyar:
      '<path d="M16 72q-4-12 8-18L66 26q12-8 18 2t-6 18L36 76q-12 8-20-4z" fill="#3FA35B"/>' +
      '<g stroke="#2C7A42" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M28 62l30-20"/><path d="M34 70l34-22"/><path d="M24 54l30-20"/></g>' +
      '<g fill="#A6D98A"><circle cx="40" cy="58" r="1.4"/><circle cx="54" cy="46" r="1.4"/><circle cx="62" cy="40" r="1.4"/><circle cx="46" cy="64" r="1.4"/></g>' +
      '<ellipse cx="80" cy="32" rx="5" ry="6" fill="#6BBE5A" transform="rotate(30 80 32)"/>' +
      '<circle cx="70" cy="74" r="14" fill="#E6F5CF" stroke="#3FA35B" stroke-width="4"/>' +
      '<circle cx="70" cy="74" r="8" fill="#CBEAA4"/>' +
      '<g fill="#F4FBE8"><ellipse cx="66" cy="72" rx="1.6" ry="2.4"/><ellipse cx="74" cy="72" rx="1.6" ry="2.4"/><ellipse cx="70" cy="78" rx="2.4" ry="1.6"/></g>',

    tamatim:
      '<ellipse cx="50" cy="58" rx="36" ry="30" fill="#E5452F"/>' +
      '<path d="M78 46q10 20-8 34-14 9-30 6 28-6 38-40z" fill="#C2311F"/>' +
      '<ellipse cx="34" cy="48" rx="8" ry="5" transform="rotate(-30 34 48)" fill="#FF8C72"/>' +
      '<circle cx="28" cy="56" r="2.4" fill="#FFB6A4"/>' +
      '<path d="M50 30l6 4 9-2-5 7 6 6-9-1-5 7-3-8-9 1 6-6-5-7 9 3z" fill="#3FA35B" stroke="#2C7A42" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M50 34q0-10 6-14" stroke="#2C7A42" stroke-width="4" stroke-linecap="round" fill="none"/>',

    tamr:
      '<ellipse cx="50" cy="72" rx="42" ry="14" fill="#F4E5C6"/>' +
      '<ellipse cx="50" cy="70" rx="34" ry="9" fill="#E8D3A6"/>' +
      '<g><ellipse cx="32" cy="58" rx="12" ry="19" transform="rotate(-35 32 58)" fill="#7A3A18"/>' +
      '<ellipse cx="68" cy="58" rx="12" ry="19" transform="rotate(35 68 58)" fill="#6B3014"/>' +
      '<ellipse cx="50" cy="48" rx="13" ry="21" fill="#8A4420"/></g>' +
      '<g fill="none" stroke="#5A260E" stroke-width="2" stroke-linecap="round"><path d="M46 38q4 6 0 12"/><path d="M54 46q3 6 0 12"/><path d="M28 54q5 3 4 10"/><path d="M70 52q-5 4-3 10"/></g>' +
      '<ellipse cx="45" cy="38" rx="3.5" ry="7" fill="#B86A3A" opacity=".8"/>' +
      '<ellipse cx="27" cy="52" rx="2.6" ry="5" transform="rotate(-35 27 52)" fill="#A55A2E" opacity=".8"/>' +
      '<ellipse cx="65" cy="52" rx="2.6" ry="5" transform="rotate(35 65 52)" fill="#A55A2E" opacity=".7"/>' +
      '<rect x="47" y="25" width="6" height="4" rx="1.5" fill="#C9A15E"/>',

    mawz:
      '<path d="M18 30q2 40 38 50 22 6 32-8-16 4-30-4C40 58 30 46 28 28z" fill="#F7D23E"/>' +
      '<path d="M24 34q4 30 30 42 16 6 28-1-18 2-30-8C36 58 30 46 28 30z" fill="#E7B91D"/>' +
      '<path d="M22 32q3 26 22 38" stroke="#FFF0A0" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M18 30q-2-8 4-14l6 4-2 10z" fill="#7C9A2E"/>' +
      '<rect x="20" y="12" width="7" height="8" rx="2" transform="rotate(-20 23 16)" fill="#5E4520"/>' +
      '<circle cx="87" cy="72" r="3" fill="#5E4520"/>',

    burtuqala:
      '<circle cx="45" cy="54" r="32" fill="#F39A1E"/>' +
      '<path d="M70 36q10 22-6 40-14 14-34 10 34-6 40-50z" fill="#DE8310"/>' +
      '<g fill="#E28A12"><circle cx="34" cy="62" r="1.4"/><circle cx="44" cy="70" r="1.4"/><circle cx="56" cy="58" r="1.4"/><circle cx="30" cy="46" r="1.4"/><circle cx="52" cy="44" r="1.4"/></g>' +
      '<ellipse cx="33" cy="42" rx="7" ry="4.5" transform="rotate(-35 33 42)" fill="#FFC56B"/>' +
      '<path d="M46 22q0-6 4-10" stroke="#5E4520" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M48 22c6-12 20-12 24-8-6 10-18 12-24 8z" fill="#3FA35B"/>' +
      '<circle cx="76" cy="74" r="16" fill="#FFC069" stroke="#F39A1E" stroke-width="4"/>' +
      '<g stroke="#FFF2D6" stroke-width="2"><path d="M76 60v28"/><path d="M62 74h28"/><path d="M66 64l20 20"/><path d="M86 64L66 84"/></g>' +
      '<circle cx="76" cy="74" r="2.5" fill="#FFF2D6"/>',

    tuffaha:
      '<path d="M50 32c-10-8-34-6-34 22 0 22 16 36 34 30 18 6 34-8 34-30 0-28-24-30-34-22z" fill="#E0392B"/>' +
      '<path d="M76 40q10 26-10 40-10 6-16 4c22-6 28-22 26-44z" fill="#B82A1F"/>' +
      '<ellipse cx="30" cy="46" rx="6" ry="9" transform="rotate(25 30 46)" fill="#FF7A66"/>' +
      '<path d="M50 34q0-12 6-18" stroke="#5E4520" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M54 22c4-12 18-14 24-10-4 10-16 14-24 10z" fill="#3FA35B"/>' +
      '<path d="M56 21q8-4 18-8" stroke="#2C7A42" stroke-width="1.5" fill="none"/>',

    maa:
      '<path d="M40 12h20v8q14 6 14 20v42q0 8-8 8H34q-8 0-8-8V40q0-14 14-20z" fill="#D7F1FF"/>' +
      '<path d="M26 50h48v32q0 8-8 8H34q-8 0-8-8z" fill="#8FD3F5"/>' +
      '<rect x="38" y="6" width="24" height="10" rx="3" fill="#0E5E6F"/>' +
      '<rect x="26" y="52" width="48" height="20" fill="#3BA7D9"/>' +
      '<path d="M50 55q6 7 0 13-6-6 0-13z" fill="#FFFFFF"/>' +
      '<g stroke="#B5E4FA" stroke-width="2.5"><path d="M30 78h40"/><path d="M30 84h40"/></g>' +
      '<path d="M33 30q-3 8-2 16" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/>',

    haleeb:
      '<path d="M26 38h36v52H26z" fill="#FFFFFF" stroke="#E0DAD0" stroke-width="2"/>' +
      '<path d="M62 38l14-8v52l-14 8z" fill="#DDE7EE"/>' +
      '<path d="M26 38l18-20 18 20z" fill="#3BA7D9"/>' +
      '<path d="M62 38L44 18l14-8 18 20z" fill="#2A88B6"/>' +
      '<rect x="40" y="12" width="8" height="6" fill="#2A88B6"/>' +
      '<rect x="26" y="52" width="36" height="22" fill="#3BA7D9"/>' +
      '<path d="M37 56h14l-2 15H39z" fill="#FFFFFF"/>' +
      '<path d="M38 60h12" stroke="#D7F1FF" stroke-width="2"/>' +
      '<path d="M62 52l14-8v22l-14 8z" fill="#2A88B6"/>',

    aseer:
      '<path d="M60 28l6-20h6" fill="none" stroke="#3BA7D9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M28 32h38v58H28z" fill="#F39A1E"/>' +
      '<path d="M66 32l12-7v58l-12 7z" fill="#C9740C"/>' +
      '<path d="M28 32l12-7h38l-12 7z" fill="#F8BE6A"/>' +
      '<circle cx="47" cy="61" r="13" fill="#FFFFFF"/>' +
      '<circle cx="47" cy="61" r="10" fill="#FFB547"/>' +
      '<g stroke="#FFFFFF" stroke-width="1.8"><path d="M47 51v20"/><path d="M37 61h20"/><path d="M40 54l14 14"/><path d="M54 54L40 68"/></g>' +
      '<path d="M28 80h38" stroke="#FFD08A" stroke-width="4"/>' +
      '<path d="M34 36l-2 40" stroke="#FFC27A" stroke-width="3" opacity=".6"/>',

    ghazi:
      '<rect x="28" y="18" width="44" height="72" rx="8" fill="#E2475E"/>' +
      '<rect x="28" y="18" width="44" height="72" rx="8" fill="url(#canShine)"/>' +
      '<ellipse cx="50" cy="19" rx="22" ry="6" fill="#C9D1D9"/>' +
      '<ellipse cx="50" cy="19" rx="16" ry="3.6" fill="#AEB8C2"/>' +
      '<rect x="44" y="15" width="12" height="4" rx="2" fill="#E8EDF1"/>' +
      '<path d="M28 52q11-10 22 0t22 0v14q-11 10-22 0t-22 0z" fill="#FFFFFF"/>' +
      '<g fill="#FFFFFF" opacity=".85"><circle cx="38" cy="36" r="3"/><circle cx="46" cy="30" r="2"/><circle cx="60" cy="38" r="2.6"/><circle cx="62" cy="78" r="2.4"/><circle cx="38" cy="80" r="2"/></g>' +
      '<g fill="#BDE7FA"><circle cx="78" cy="14" r="3"/><circle cx="84" cy="24" r="2"/><circle cx="20" cy="12" r="2.4"/></g>',

    chips:
      '<path d="M26 20h48l-3 8q8 26 0 52l3 8H26l3-8q-8-26 0-52z" fill="#F2A93B"/>' +
      '<path d="M26 20l4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6" fill="none" stroke="#C47F16" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M26 88l4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6" fill="none" stroke="#C47F16" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="55" r="17" fill="#D9483B"/>' +
      '<path d="M38 56q6-12 18-10 6 2 4 8-8 8-22 2z" fill="#FFE07A" stroke="#E0A21A" stroke-width="1.5"/>' +
      '<path d="M44 64q8-6 16-2-2 6-10 6-4 0-6-4z" fill="#FFD24F" stroke="#E0A21A" stroke-width="1.5"/>' +
      '<path d="M34 30q-4 22 0 46" stroke="#FFD08A" stroke-width="3" fill="none" opacity=".8"/>',

    halwa:
      '<path d="M66 40l14 40" stroke="#F4EFE6" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="64" cy="30" r="17" fill="#8E7CC3"/>' +
      '<path d="M64 30m-12 0a12 12 0 1 1 12 12a8 8 0 1 1-8-8a4 4 0 1 1 4 4" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M22 62l-12-10v24z" fill="#F7A8CC" stroke="#E07AAA" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M66 62l12-10v24z" fill="#F7A8CC" stroke="#E07AAA" stroke-width="2" stroke-linejoin="round"/>' +
      '<ellipse cx="44" cy="64" rx="24" ry="17" fill="#E86FA6"/>' +
      '<g stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".9"><path d="M30 54l8 22"/><path d="M42 48l8 30"/><path d="M54 48l6 24"/></g>' +
      '<ellipse cx="34" cy="56" rx="5" ry="2.4" fill="#FFD3E6" transform="rotate(-25 34 56)"/>',

    donut:
      '<path fill-rule="evenodd" d="M50 24c22 0 40 13 40 32S72 88 50 88 10 75 10 56s18-32 40-32zm0 24c-7 0-12 3-12 7s5 7 12 7 12-3 12-7-5-7-12-7z" fill="#D9984E"/>' +
      '<path fill-rule="evenodd" d="M50 28c19 0 34 11 34 26 0 6-4 8-8 6-3 6-8 2-11 6-4 4-8 0-13 3-5-3-9 1-13-3-3-4-8 0-11-6-4 2-8 0-8-6 0-15 15-26 34-26zm0 20c-7 0-12 3-12 7s5 7 12 7 12-3 12-7-5-7-12-7z" fill="#F07FB0"/>' +
      '<g stroke-width="3" stroke-linecap="round"><path d="M30 42l4-3" stroke="#F2A93B"/><path d="M44 34l5 1" stroke="#3BA7D9"/><path d="M62 36l4 3" stroke="#3FA35B"/><path d="M72 48l2 4" stroke="#FFFFFF"/><path d="M24 54l1 4" stroke="#3BA7D9"/><path d="M68 62l4-2" stroke="#F2A93B"/><path d="M36 64l-4 2" stroke="#FFFFFF"/><path d="M56 30l3-2" stroke="#F2A93B"/><path d="M28 48l3 2" stroke="#3FA35B"/></g>' +
      '<ellipse cx="34" cy="36" rx="6" ry="2.4" fill="#FFC4DD" transform="rotate(-20 34 36)"/>'
  };

  function food(id, cls) {
    var inner = FOODS[id] || '';
    return '<svg class="sticker ' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g filter="url(#stk)">' + inner + '</g></svg>';
  }

  // أيقونات الأجزاء (24×24، بالخط) — تصلح للتلوين في التقويم المطبوع
  var ICONS = {
    taqa: '<path d="M12 22V8"/><path d="M12 9c-3-1-4-4-4-6 3 0 4 3 4 6zM12 9c3-1 4-4 4-6-3 0-4 3-4 6z"/><path d="M12 14c-3-1-5-3-5-6 3 0 5 3 5 6zM12 14c3-1 5-3 5-6-3 0-5 3-5 6z"/><path d="M12 19c-3-1-5-3-5-6 3 0 5 3 5 6zM12 19c3-1 5-3 5-6-3 0-5 3-5 6z"/>',
    bina: '<rect x="3" y="15" width="8" height="5" rx="1"/><rect x="13" y="15" width="8" height="5" rx="1"/><rect x="8" y="9.5" width="8" height="5" rx="1"/><rect x="5.5" y="4" width="8" height="5" rx="1" transform="rotate(-8 9.5 6.5)"/>',
    wiqaya: '<path d="M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z"/><path d="M8.5 14.5c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5z"/><path d="M8.5 14.5l4-3.5"/>',
    maa: '<path d="M12 2.5c4 5 7 8.5 7 12a7 7 0 0 1-14 0c0-3.5 3-7 7-12z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
    ahyanan: '<ellipse cx="12" cy="12" rx="5" ry="4"/><path d="M7 12l-4.5-3.5v7zM17 12l4.5-3.5v7z"/><path d="M10 9l2 6M13 8.5l1.5 5"/>'
  };

  function icon(part, cls) {
    return '<svg class="picon ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[part] + '</svg>';
  }

  // أيقونات بطاقات الطلب
  var ORDER_ICONS = {
    ball: '<circle cx="50" cy="50" r="34" fill="#FFFFFF" stroke="' + INK + '" stroke-width="5"/><path d="M50 30l14 10-5 16H41l-5-16z" fill="' + INK + '"/><path d="M50 30V16M64 40l14-4M59 56l9 12M41 56l-9 12M36 40l-14-4" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>',
    noegg: '<ellipse cx="50" cy="54" rx="24" ry="30" fill="#F3E3CB" stroke="#C9A879" stroke-width="3"/><ellipse cx="42" cy="44" rx="6" ry="9" fill="#FFF8EC"/><circle cx="50" cy="52" r="38" fill="none" stroke="#D9483B" stroke-width="8"/><path d="M24 26l52 52" stroke="#D9483B" stroke-width="8" stroke-linecap="round"/>',
    purse: '<path d="M22 40h56l-4 40q-1 6-7 6H33q-6 0-7-6z" fill="#F2A93B" stroke="#C47F16" stroke-width="4" stroke-linejoin="round"/><path d="M36 40q0-18 14-18t14 18" fill="none" stroke="#C47F16" stroke-width="5"/><circle cx="50" cy="62" r="11" fill="#FFE08A" stroke="#C47F16" stroke-width="3"/><path d="M47 57h6M47 62h6M47 67h6" stroke="#C47F16" stroke-width="2.4"/>',
    nosugar: '<path d="M30 40l20-10 20 10v26L50 76 30 66z" fill="#FFFFFF" stroke="#B7AFA4" stroke-width="3" stroke-linejoin="round"/><path d="M30 40l20 10 20-10M50 50v26" fill="none" stroke="#B7AFA4" stroke-width="3"/><circle cx="50" cy="52" r="38" fill="none" stroke="#8E7CC3" stroke-width="8"/><path d="M24 26l52 52" stroke="#8E7CC3" stroke-width="8" stroke-linecap="round"/>',
    bus: '<rect x="14" y="24" width="72" height="46" rx="10" fill="#F2A93B" stroke="#C47F16" stroke-width="3"/><rect x="22" y="32" width="16" height="14" rx="3" fill="#D7F1FF"/><rect x="42" y="32" width="16" height="14" rx="3" fill="#D7F1FF"/><rect x="62" y="32" width="16" height="14" rx="3" fill="#D7F1FF"/><path d="M14 56h72" stroke="#C47F16" stroke-width="3"/><circle cx="30" cy="72" r="8" fill="' + INK + '"/><circle cx="70" cy="72" r="8" fill="' + INK + '"/><circle cx="30" cy="72" r="3" fill="#FFFFFF"/><circle cx="70" cy="72" r="3" fill="#FFFFFF"/>',
    fruit: '<path d="M50 36c-8-6-28-5-28 18 0 18 13 30 28 25 15 5 28-7 28-25 0-23-20-24-28-18z" fill="#E0392B"/><path d="M50 38q0-10 5-15" stroke="#5E4520" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M53 27c3-10 15-12 20-8-3 8-13 11-20 8z" fill="#3FA35B"/><path d="M40 52q3 6 10 6t10-6" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="45" r="3" fill="#FFFFFF"/><circle cx="60" cy="45" r="3" fill="#FFFFFF"/>'
  };
  function orderIcon(name) {
    return '<svg class="oicon" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + ORDER_ICONS[name] + '</svg>';
  }

  function star(on) {
    return '<svg class="star ' + (on ? 'on' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.2l-5.8 3.2 1.2-6.5L2.6 9.4l6.5-.8z"/></svg>';
  }
  function stars(n, label) {
    var s = '';
    for (var i = 0; i < 3; i++) s += star(i < n);
    return '<span class="stars" role="img" aria-label="' + (label || '') + '">' + s + '</span>';
  }

  // (شحنة): بطارية ودودة. level: 0..4 مقاطع، mood: happy | wow | calm
  function mascot(level, mood, cls) {
    var cols = ['#F2A93B', '#D9483B', '#3FA35B', '#3BA7D9']; // من الأسفل: طاقة، بناء، وقاية، ماء
    var segs = '';
    for (var i = 0; i < 4; i++) {
      var y = 160 - i * 33;
      segs += '<rect class="mseg mseg' + i + (i < level ? ' on' : '') + '" x="64" y="' + y + '" width="72" height="29" rx="7" fill="' + cols[i] + '"/>';
    }
    var mouth = mood === 'wow'
      ? '<ellipse cx="100" cy="128" rx="9" ry="11" fill="' + INK + '"/><ellipse cx="100" cy="133" rx="5" ry="4" fill="#F28C8C"/>'
      : mood === 'calm'
        ? '<path d="M88 126q12 8 24 0" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/><path d="M88 126q12 8 24 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
        : '<path d="M84 122q16 20 32 0z" fill="' + INK + '" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/><path d="M92 132q8 5 16 0" fill="#F28C8C"/>';
    return '<svg class="mascot ' + (cls || '') + '" viewBox="0 0 200 250" aria-hidden="true" focusable="false">' +
      '<ellipse cx="100" cy="240" rx="58" ry="7" fill="' + INK + '" opacity=".12"/>' +
      '<g stroke="#0A4A58" stroke-width="9" stroke-linecap="round" fill="none"><path d="M82 208v20"/><path d="M118 208v20"/></g>' +
      '<ellipse cx="78" cy="232" rx="14" ry="7" fill="#F2A93B"/><ellipse cx="122" cy="232" rx="14" ry="7" fill="#F2A93B"/>' +
      '<path d="M52 128q-26-6-30-34" stroke="#0A4A58" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="22" cy="90" r="10" fill="#FBF6EE" stroke="#0A4A58" stroke-width="4"/>' +
      '<g class="mascot-wave"><path d="M148 128q26-6 30-34" stroke="#0A4A58" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="178" cy="90" r="10" fill="#FBF6EE" stroke="#0A4A58" stroke-width="4"/></g>' +
      '<rect x="80" y="20" width="40" height="22" rx="7" fill="#0A4A58"/>' +
      '<rect x="50" y="34" width="100" height="178" rx="28" fill="#0E5E6F"/>' +
      '<rect x="60" y="46" width="80" height="150" rx="16" fill="#0A4A58"/>' + segs +
      '<rect x="58" y="44" width="10" height="120" rx="5" fill="#FFFFFF" opacity=".16"/>' +
      '<g class="mascot-eyes"><ellipse cx="82" cy="98" rx="12" ry="13" fill="#FFFFFF"/><ellipse cx="118" cy="98" rx="12" ry="13" fill="#FFFFFF"/>' +
      '<circle cx="84" cy="100" r="6.5" fill="' + INK + '"/><circle cx="116" cy="100" r="6.5" fill="' + INK + '"/>' +
      '<circle cx="86" cy="97" r="2.2" fill="#FFFFFF"/><circle cx="118" cy="97" r="2.2" fill="#FFFFFF"/></g>' +
      '<ellipse cx="70" cy="118" rx="7" ry="4.5" fill="#F28C8C" opacity=".85"/><ellipse cx="130" cy="118" rx="7" ry="4.5" fill="#F28C8C" opacity=".85"/>' +
      mouth +
      '<path d="M104 8l-12 16h9l-5 14 14-18h-9z" fill="#F2A93B" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" class="mascot-bolt"/>' +
      '</svg>';
  }

  // شعار صغير للشريط العلوي
  function logo() {
    return '<svg class="logo" viewBox="0 0 40 56" aria-hidden="true"><rect x="13" y="1" width="14" height="7" rx="2.5" fill="#F2A93B"/><rect x="3" y="6" width="34" height="48" rx="9" fill="#FBF6EE"/>' +
      '<rect x="8" y="41" width="24" height="8" rx="2.5" fill="#F2A93B"/><rect x="8" y="31" width="24" height="8" rx="2.5" fill="#D9483B"/><rect x="8" y="21" width="24" height="8" rx="2.5" fill="#3FA35B"/><rect x="8" y="11" width="24" height="8" rx="2.5" fill="#3BA7D9"/></svg>';
  }

  // السلة المنسوجة لـ(أحيانًا)
  function basket() {
    return '<svg class="basket-art" viewBox="0 0 120 70" aria-hidden="true"><path d="M30 26q30-30 60 0" fill="none" stroke="#B0793F" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M8 26h104l-10 38q-2 6-8 6H26q-6 0-8-6z" fill="#D9A15C"/>' +
      '<g stroke="#B0793F" stroke-width="3"><path d="M12 38h96M15 50h90M18 62h84"/></g>' +
      '<g stroke="#E9BC7E" stroke-width="3"><path d="M28 26l4 44M46 26l2 44M64 26v44M82 26l-2 44M98 26l-4 44"/></g>' +
      '<rect x="6" y="20" width="108" height="10" rx="5" fill="#8E7CC3"/></svg>';
  }

  window.SOUQ_ART = { food: food, icon: icon, orderIcon: orderIcon, stars: stars, mascot: mascot, logo: logo, basket: basket, FOODS: FOODS };
})();
