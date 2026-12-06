/* سوق الفطور: بيانات الدرس (مطابقة لـ SPEC.md: الأسعار والأجزاء والقاعدة) */
(function () {
  'use strict';

  var PARTS = {
    taqa:    { id: 'taqa',    name: 'طاقة',    def: 'الطاقة',    color: '#F2A93B', job: 'تعطيني طاقة للعب والتعلم' },
    bina:    { id: 'bina',    name: 'بناء',    def: 'البناء',    color: '#D9483B', job: 'تبني عضلاتي وعظامي' },
    wiqaya:  { id: 'wiqaya',  name: 'وقاية',   def: 'الوقاية',   color: '#3FA35B', job: 'تحميني وتقوي مناعتي' },
    maa:     { id: 'maa',     name: 'ماء',     def: 'الماء',     color: '#3BA7D9', job: 'الماء أفضل مشروب لجسمي' },
    ahyanan: { id: 'ahyanan', name: 'أحيانًا', def: 'سلة أحيانًا', color: '#8E7CC3', job: 'طعمها حلو، نتناولها أحيانًا وبكمية قليلة' }
  };
  var CORE_PARTS = ['taqa', 'bina', 'wiqaya', 'maa'];

  var STALLS = [
    { id: 'bakery',  name: 'المخبز',            color: '#F2A93B', dark: '#C47F16' },
    { id: 'protein', name: 'البروتين والألبان', color: '#D9483B', dark: '#A8301F' },
    { id: 'produce', name: 'الخضار والفواكه',   color: '#3FA35B', dark: '#2C7A42' },
    { id: 'drinks',  name: 'المشروبات',         color: '#3BA7D9', dark: '#227FAB' },
    { id: 'sweets',  name: 'بسطة «أحيانًا»',    color: '#8E7CC3', dark: '#6A57A3' }
  ];

  // kind: fruit | veg | other ; hand: يُؤكل باليد (لبطاقة الحافلة)
  // def: الاسم معرّفًا ؛ because: تكملة جملة «أضع … في … لأنه …» ؛ hint: تلميح لطيف عند الخطأ
  var ITEMS = [
    { id: 'khubz_asmar', name: 'خبز أسمر', def: 'الخبز الأسمر', stall: 'bakery', part: 'taqa', price: 100, kind: 'other', hand: true,
      because: 'لأنه من الحبوب ويعطيني طاقة', hint: 'الخبز من الحبوب، فهو من الطاقة.' },
    { id: 'tannour', name: 'خبز تنّور', def: 'خبز التنّور', stall: 'bakery', part: 'taqa', price: 100, kind: 'other', hand: true,
      because: 'لأنه من الحبوب ويعطيني طاقة', hint: 'خبز التنّور من الحبوب، فهو من الطاقة.' },
    { id: 'shofan', name: 'شوفان', def: 'الشوفان', stall: 'bakery', part: 'taqa', price: 150, kind: 'other', hand: false,
      because: 'لأنه من الحبوب ويعطيني طاقة', hint: 'الشوفان من الحبوب، فهو من الطاقة.' },
    { id: 'croissant', name: 'كرواسون بالشوكولاتة', def: 'الكرواسون بالشوكولاتة', stall: 'bakery', part: 'ahyanan', price: 250, kind: 'other', hand: true,
      because: 'لأن فيه سكرًا كثيرًا', hint: 'الكرواسون بالشوكولاتة فيه سكر كثير، فهو من «أحيانًا».' },

    { id: 'bayda', name: 'بيضة مسلوقة', def: 'البيضة', stall: 'protein', part: 'bina', price: 100, kind: 'other', hand: true, egg: true,
      because: 'لأنها تبني عضلاتي', hint: 'البيضة تبني العضلات، فهي من البناء.' },
    { id: 'jibn', name: 'جبن', def: 'الجبن', stall: 'protein', part: 'bina', price: 150, kind: 'other', hand: true,
      because: 'لأنه من الألبان ويبني عظامي', hint: 'الجبن من الألبان، فهو من البناء.' },
    { id: 'labna', name: 'لبنة', def: 'اللبنة', stall: 'protein', part: 'bina', price: 150, kind: 'other', hand: true,
      because: 'لأنها من الألبان وتبني عظامي', hint: 'اللبنة من الألبان، فهي من البناء.' },
    { id: 'laban', name: 'لبن', def: 'اللبن', stall: 'protein', part: 'bina', price: 100, kind: 'other', hand: true,
      because: 'لأنه من الألبان ويبني عظامي', hint: 'اللبن من الألبان، فهو من البناء وليس من الماء.' },
    { id: 'bajilla', name: 'باجلا (فول)', def: 'الباجلا', stall: 'protein', part: 'bina', price: 200, kind: 'other', hand: false,
      because: 'لأن فيها بروتينًا يبني عضلاتي', hint: 'الباجلا (الفول) فيها بروتين يبني العضلات، فهي من البناء.' },
    { id: 'nakhi', name: 'نخي (حمص)', def: 'النخي', stall: 'protein', part: 'bina', price: 200, kind: 'other', hand: false,
      because: 'لأن فيه بروتينًا يبني عضلاتي', hint: 'النخي (الحمص) فيه بروتين يبني العضلات، فهو من البناء.' },

    { id: 'khiyar', name: 'خيار', def: 'الخيار', stall: 'produce', part: 'wiqaya', price: 50, kind: 'veg', hand: true,
      because: 'لأنه من الخضار ويحميني', hint: 'الخيار من الخضار، فهو من الوقاية.' },
    { id: 'tamatim', name: 'طماطم', def: 'الطماطم', stall: 'produce', part: 'wiqaya', price: 50, kind: 'veg', hand: true,
      because: 'لأنها من الخضار وتحميني', hint: 'الطماطم من الخضار، فهي من الوقاية.' },
    { id: 'tamr', name: 'تمر', def: 'التمر', stall: 'produce', part: 'wiqaya', price: 100, kind: 'fruit', hand: true,
      because: 'لأنه فاكهة تحميني', hint: 'التمر فاكهة، فهو من الوقاية.' },
    { id: 'mawz', name: 'موز', def: 'الموز', stall: 'produce', part: 'wiqaya', price: 100, kind: 'fruit', hand: true,
      because: 'لأنه فاكهة تحميني', hint: 'الموز فاكهة، فهو من الوقاية.' },
    { id: 'burtuqala', name: 'برتقالة', def: 'البرتقالة', stall: 'produce', part: 'wiqaya', price: 100, kind: 'fruit', hand: true,
      because: 'لأنها فاكهة تحميني', hint: 'البرتقالة فاكهة، فهي من الوقاية.' },
    { id: 'tuffaha', name: 'تفاحة', def: 'التفاحة', stall: 'produce', part: 'wiqaya', price: 100, kind: 'fruit', hand: true,
      because: 'لأنها فاكهة تحميني', hint: 'التفاحة فاكهة، فهي من الوقاية.' },

    { id: 'maa', name: 'ماء', def: 'الماء', stall: 'drinks', part: 'maa', price: 50, kind: 'other', hand: true,
      because: 'لأنه أفضل مشروب', hint: 'الماء أفضل مشروب، فهو جزء الماء.' },
    { id: 'haleeb', name: 'حليب', def: 'الحليب', stall: 'drinks', part: 'bina', price: 150, kind: 'other', hand: true,
      because: 'لأنه يبني عظامي', hint: 'الحليب يبني العظام، فهو من البناء وليس من الماء.' },
    { id: 'aseer', name: 'عصير معلّب', def: 'العصير المعلّب', stall: 'drinks', part: 'ahyanan', price: 200, kind: 'other', hand: true, sugary: true,
      because: 'لأن فيه سكرًا مضافًا', hint: 'العصير المعلّب فيه سكر مضاف، فهو من «أحيانًا».' },
    { id: 'ghazi', name: 'مشروب غازي', def: 'المشروب الغازي', stall: 'drinks', part: 'ahyanan', price: 250, kind: 'other', hand: true, sugary: true,
      because: 'لأن فيه سكرًا كثيرًا', hint: 'المشروب الغازي فيه سكر كثير، فهو من «أحيانًا».' },

    { id: 'chips', name: 'شيبس', def: 'الشيبس', stall: 'sweets', part: 'ahyanan', price: 200, kind: 'other', hand: true,
      because: 'لأن فيه ملحًا كثيرًا', hint: 'الشيبس فيه ملح كثير، فهو من «أحيانًا».' },
    { id: 'halwa', name: 'حلوى', def: 'الحلوى', stall: 'sweets', part: 'ahyanan', price: 150, kind: 'other', hand: true,
      because: 'لأن فيها سكرًا كثيرًا', hint: 'الحلوى فيها سكر كثير، فهي من «أحيانًا».' },
    { id: 'donut', name: 'دونات', def: 'الدونات', stall: 'sweets', part: 'ahyanan', price: 250, kind: 'other', hand: true,
      because: 'لأن فيها سكرًا كثيرًا', hint: 'الدونات فيها سكر كثير، فهي من «أحيانًا».' }
  ];

  // المهمة ١: ١٢ طعامًا من فطور البحرين (منها ٢ من «أحيانًا»)
  var SORT_SET = ['tannour', 'shofan', 'bayda', 'bajilla', 'nakhi', 'haleeb', 'tamr', 'khiyar', 'tamatim', 'maa', 'aseer', 'croissant'];

  var ORDERS = [
    { id: 1, title: 'فطور يوم الرياضة', cond: 'اختر شيئين من الطاقة.', budget: 500, icon: 'ball' },
    { id: 2, title: 'صديقي عنده حساسية من البيض', cond: 'فطور بلا بيض.', budget: 500, icon: 'noegg', allergy: true },
    { id: 3, title: 'فطور بميزانية صغيرة', cond: 'الميزانية ٤٠٠ فلس فقط.', budget: 400, icon: 'purse' },
    { id: 4, title: 'فطور بلا سكر مضاف', cond: 'بلا «أحيانًا»، وبلا عصير أو مشروب غازي.', budget: 500, icon: 'nosugar' },
    { id: 5, title: 'فطور سريع للحافلة', cond: 'طعام يُؤكل باليد: بلا باجلا ولا نخي ولا شوفان.', budget: 500, icon: 'bus' },
    { id: 6, title: 'أخي لا يحب الخضار', cond: 'اختر فاكهة لجزء الوقاية.', budget: 500, icon: 'fruit' }
  ];

  var byId = {};
  ITEMS.forEach(function (it) { byId[it.id] = it; });

  window.SOUQ_DATA = { PARTS: PARTS, CORE_PARTS: CORE_PARTS, STALLS: STALLS, ITEMS: ITEMS, SORT_SET: SORT_SET, ORDERS: ORDERS, byId: byId };
})();
