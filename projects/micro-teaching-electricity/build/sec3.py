# Slides 35-57: design thinking (poster), maths time, Arabic, citizenship, art, test, present, reflect, transfer, finale.
from common import *


def s35(D):
    s = divider(D, 'des', 'نصمّمُ بوسترًا', 'سفراءُ الطاقة', 'triangular_ruler', 'nouri_eng_wave', trans='glitter', label='التصميم والتقانة')
    s.notes('ننتقل من الاستقصاء إلى التصميم: سنستعمل ما اكتشفناه لنحل مشكلة المصابيح المضاءة في الفسحة.')


def s36(D):
    s = page(D, 'ماذا يحدثُ داخلَ المفتاح؟', 'des', 'eyes', label='نحدّدُ المشكلة')
    X0, Y0, Wi = 0.3, 1.4, 7.8; sc = Wi / 1400
    s.pic(art('switch_base'), X0, Y0, Wi, 880 * sc, name='base')
    glow(s, X0, Y0, sc)
    L = 800 * sc; px, py = X0 + 980 * sc, Y0 + 685 * sc
    s.pic(art('switch_lever'), px - L / 2, py - L / 2, L, L, name='lever')
    ln(s, X0 + 1241 * sc, 6.42, X0 + 1241 * sc, Y0 + 660 * sc, color=SUB['des'][0], w=3, name='ar', arrow=True)
    card(s, 3.9, 6.42, 4.4, 0.6, 'فجوةٌ من الهواء = عازل', size=20, bold=True, fill=TINT['des'], line=SUB['des'][0], name='air', align='c', p=0.05)
    card(s, 8.6, 1.4, 4.2, 1.1, [[('المفتاحُ مغلق', {'b': True, 'c': GREEN})], 'المصباحُ يضيء.'], size=21, fill=GREEN_L, name='k1')
    card(s, 8.6, 1.4, 4.2, 1.1, [[('المفتاحُ مفتوح', {'b': True, 'c': RED})], 'انطفأ المصباح!'], size=21, fill=RED_L, name='k2')
    chain = ['انفتحتِ الدائرة', 'توقّفَ التيار', 'لا هدرَ للكهرباء']
    for i, t in enumerate(chain):
        card(s, 8.95, 2.8 + i * 0.95, 3.5, 0.62, t, size=20, bold=True, fill=WHITE, line=SUB['des'][0], name=f'c{i}', align='c', p=0.04)
        if i: ln(s, 10.7, 2.8 + i * 0.95 - 0.33, 10.7, 2.8 + i * 0.95 - 0.02, color=SUB['des'][0], w=3, name=f'a{i}', arrow=True)
    irow(s, 8.6, 5.65, 4.2, 1.3, art('sw_off'), 'مقبضُ المفتاحِ من البلاستيكِ العازل؛ ليحمينا.', 'hand', size=18, fill=YEL_L, ic=0.95)
    s.fx(F('glow', 'pulse', 'with', scale=1.06, dur=700, repeat='loop'),
         F('lever', 'rotate', deg=-35, dur=600, sound='switch'), F('glow', 'fade_out', 'with', delay=250, dur=300, sound='light_off'), F('k2', 'fade', 'with', delay=250, dur=300),
         F('air', 'zoom', sound='pop'), F('ar', 'wipe', 'with', frm='bottom'),
         F('c0', 'zoom', sound='ding'), F('a1', 'wipe', 'after', frm='top', dur=250), F('c1', 'zoom', 'after'), F('a2', 'wipe', 'after', frm='top', dur=250), F('c2', 'zoom', 'after'),
         F('hand', 'rise'))
    s.notes('«عرفنا أن المادة العازلة في الفجوة توقف التيار؛ فماذا يحدث داخل المفتاح عندما نطفئ المصباح؟». نفتح مفتاح دائرة العرض أمامهم (وننقر هنا): '
            'ابتعدت قطعة المعدن الموصلة وتركت فجوة من الهواء، والهواء عازل؛ فانفتحت الدائرة وتوقف التيار وتوقف استهلاك الكهرباء. ولاحظوا أن مقبض المفتاح من البلاستيك العازل ليحمينا.')


def s37(D):
    s = page(D, 'مهمّتُكم: سفراءُ الطاقة!', 'des', 'ticket', label='بطاقةُ المهمّة')
    irow(s, 0.6, 1.35, 12.2, 1.3, fl('scroll'), 'صمّموا بوسترًا توعويًّا بعنوانٍ مبتكرٍ وشعارٍ قصير، يُعلَّقُ بجانبِ مفتاحِ الإنارة، ويُقنعُ زملاءَكم بترشيدِ استهلاكِ الكهرباءِ في المدرسةِ والمنزل.',
         'task', size=20, fill=TINT['des'], ic=0.8)
    s.word('يجبُ أن يحتويَ البوستر على:', 12.8, 2.82, size=22, color=DARK['des'], name='must')
    crit = [('des', 'عنوانٌ مبتكر، وأجزاءٌ مرتّبة يفهمُها زميلُك في دقيقة.'), ('sci', 'رسمٌ للمفتاحِ المفتوح يبيّنُ أنّ فتحَ الدائرةِ يوقفُ التيار.'),
            ('math', 'مدّةُ إضاءةِ المصابيحِ في الفسحة: يوميًّا وأسبوعيًّا بالدقائق.'), ('ar', 'ثلاثةُ إرشاداتٍ قصيرةٍ بفعلِ الأمر.'),
            ('cit', 'جملةٌ تبيّنُ لماذا نرشّد: الاعتدال (حاجةٌ أم إسراف).'), ('art', 'عنصرانِ ملوّنانِ بلونينِ أساسيينِ مختلفين.')]
    for i, (sb, t) in enumerate(crit):
        c, r = divmod(i, 3)
        x, y = (6.8 if c == 0 else 0.6), 3.42 + r * 0.96
        irow(s, x, y, 5.95, 0.84, fl(SUB[sb][2]), t, f'c{i}', size=17, ic=0.52, disc=TINT[sb])
        s.num(i + 1, x, y + 0.42, d=0.48, name=f'n{i}', size=18)
    irow(s, 6.8, 6.4, 5.95, 0.6, fl('page_facing_up'), 'ورقةُ A3، والموادُّ الموجودةُ فقط.', 'k1', size=17, fill=YEL_L, ic=0.42, bold=True)
    irow(s, 0.6, 6.4, 5.95, 0.6, fl('stopwatch'), '18 دقيقةً للإنجاز.', 'k2', size=17, fill=YEL_L, ic=0.42, bold=True)
    s.fx(*sum([[F(f'c{i}', 'rise', 'click' if i == 0 else 'after', dur=350, sound='pop' if i == 0 else None), F(f'n{i}', 'zoom', 'with', delay=150)] for i in range(6)], []),
         F('k1', 'zoom', sound='bell'), F('k2', 'zoom', 'with'))
    s.notes('نعيد طرح المشكلة: «لاحظتم أن أضواء صفكم تبقى مضاءة بعد خروجكم إلى الفسحة، وقد كلّفتكم إدارة المدرسة أن تكونوا سفراء الطاقة». '
            'يقرأ القائد بطاقة المهمة لفريقه، ويخط التلاميذ تحت المعايير. نؤكد القيود: ورقة A3 والمواد الموجودة فقط، و18 دقيقة.')


def s38(D):
    s = page(D, 'نولّدُ الأفكار: العصفُ الذهني', 'des', 'brain', label='نولّدُ الأفكار')
    irow(s, 0.6, 1.35, 12.2, 1.1, fl('high_voltage'), [[('أكبرُ عددٍ من الأفكار… ', {'b': True}), ('ولا ننتقدُ أيَّ فكرة!', {'b': True, 'c': RED})],
                                                       [('قلْ: «نعم، و…» لتبنيَ على فكرةِ زميلِك.', {'s': 18, 'c': SLATE})]], 'rule', size=24, fill=YEL_L, ic=0.75)
    roles = [(art('nouri_eng'), 'قائدُ الفريق', 'يديرُ الوقت، ويعطي الدورَ لكلِّ عضو.'), (fl('writing_hand'), 'الكاتب', 'يسجّلُ كلَّ فكرةٍ كما قالها صاحبُها.'),
             (fl('paintbrush'), 'المصمّم', 'يرسمُ رسمًا سريعًا صغيرًا لكلِّ فكرة.'), (fl('bar_chart'), 'محلّلُ البيانات', 'يضعُ إشارةَ عدٍّ لكلِّ فكرةٍ جديدة.'),
             (fl('man_mechanic'), 'فنيُّ الدائرة', 'يراقبُ القاعدةَ ويقول: «فكرةٌ مقبولة… أضفْ عليها!»')]
    for i, (ic, a, b) in enumerate(roles):
        irow(s, 4.85, 2.65 + i * 0.87, 7.95, 0.78, ic, [[(a + ': ', {'b': True, 'c': DARK['des']}), (b, {})]], f'r{i}', size=18, ic=0.58)
    with s.group('ideas'):
        s.box(0.6, 2.65, 4.0, 3.2, fill=WHITE)
        s.text(0.75, 2.72, 3.7, 0.55, 'أفكارٌ للبوستر', size=21, bold=True, color=DARK['des'], align='c')
        for j, (ic, t) in enumerate([('memo', 'عنوانٌ مبتكر'), ('paintbrush', 'رسمٌ معبّر'), ('megaphone', 'شعارٌ قصير')]):
            s.pic(fl(ic), 3.6, 3.35 + j * 0.8, 0.6, 0.6)
            s.text(0.8, 3.33 + j * 0.8, 2.7, 0.62, t, size=19, bold=True, anchor='m')
    timer(s, 180000, y=6.65, x1=0.75, x2=3.6, label='3 دقائق')
    s.fx(F('rule', 'zoom', 'with', sound='pop'), *[F(f'r{i}', 'rise', 'click' if i == 0 else 'after', dur=350) for i in range(5)], F('ideas', 'rise'))
    s.notes('قاعدة المرحلة: نريد أكبر عدد من الأفكار، ولا ننتقد أي فكرة الآن؛ كل فكرة مقبولة، ونختار بعد ذلك. نوزع أدوار العصف الذهني، ثم نشغّل مؤقت 3 دقائق (انقر ساعة الإيقاف) '
            'لجولة دائرية: يقترح كل عضو بدوره فكرة (عنوانًا أو رسمًا أو شعارًا)، ويجوز البناء على فكرة زميله بقول: «نعم، و…».')


def s39(D):
    s = page(D, 'نختارُ الفكرةَ الأفضل', 'des', 'star', label='نختار')
    irow(s, 0.6, 1.35, 12.2, 1.15, fl('glowing_star'), 'يضعُ كلُّ تلميذٍ نجمتَيه على الفكرتينِ اللتينِ يفضّلُهما.', 'stars', size=24, fill=YEL_L, ic=0.75)
    for k in range(2): s.pic(fl('star'), 1.0 + k * 0.85, 1.55, 0.75, 0.75, name=f'st{k}')
    qs = [('eyes', 'هل تجذبُ الانتباه؟'), ('telescope', 'هل يفهمُها زميلُنا من بعيد؟'), ('hourglass_not_done', 'هل نستطيعُ إنجازَها في الوقتِ المحدّد؟')]
    for i, (ic, t) in enumerate(qs):
        x = 12.8 - 3.95 - i * 4.125
        with s.group(f'q{i}'):
            s.box(x, 2.8, 3.95, 2.65, fill=WHITE)
            s.pic(fl(ic), x + 3.95 / 2 - 0.55, 2.95, 1.1, 1.1)
            s.text(x + 0.15, 4.15, 3.65, 1.2, t, size=21, bold=True, align='c', anchor='m')
    irow(s, 0.6, 5.7, 12.2, 0.85, fl('puzzle_piece'), 'نختارُ فكرةً… أو ندمجُ فكرتين، ونبرّرُ اختيارَنا.', 'pick', size=22, fill=TINT['des'], ic=0.6, bold=True)
    timer(s, 120000)
    s.fx(F('st0', 'bounce', 'with'), F('st1', 'bounce', 'with', delay=250),
         *[F(f'q{i}', 'zoom', 'click' if i == 0 else 'after', sound='pop') for i in range(3)], F('pick', 'rise'))
    s.notes('دقيقتان للاختيار (المؤقت): يضع كل تلميذ نجمتيه على الفكرتين اللتين يفضّلهما، ويناقش الفريق الفكرة الأعلى بالأسئلة الثلاثة، ثم يختار فكرة أو يدمج فكرتين ويبرر اختياره. '
            'يعدّ محلل البيانات الأفكار: «أنتجنا … فكرة».')


def s40(D):
    s = page(D, 'أنا أنفّذ: مدّةُ الفسحة', 'math', None, bg='bg_math', label='الرياضيات', inv=True, trans='push', tsound='whoosh', tdur=700)
    s.box(0.5, 1.4, 5.9, 5.55, fill=WHITE, name='p1')
    clock(s, 3.45, 4.17, 5.0, 180, 285)
    s.box(6.65, 1.4, 6.15, 5.55, fill=WHITE, name='p2')
    s.pic(fl('bell'), 11.85, 1.6, 0.7, 0.7, name='bl')
    s.text(6.85, 1.55, 4.9, 0.95, [[('تبدأُ الفسحة ', {}), ('9:30', {'b': True, 'c': DARK['math']}), (' وتنتهي ', {}), ('9:50', {'b': True, 'c': DARK['math']})]],
           size=24, anchor='m', name='t')
    s.word('نعدُّ بالخمسات:', 12.55, 2.55, size=22, color=SLATE, name='cnt')
    times = ['9:35', '9:40', '9:45', '9:50']
    for i, t in enumerate(times):
        x = 12.55 - 1.3 - i * 1.43
        with s.group(f'k{i}'):
            b = s.box(x, 3.15, 1.3, 1.15, fill=TINT['math'], line=SUB['math'][0], lw=2.5)
            s.text(0, 0, 0, 0, [[(t, {'b': True, 's': 22})], [('+5', {'s': 15, 'c': DARK['math'], 'b': True})]], align='c', anchor='m', box=b, size=22)
    s.word('4 خمسات = 20 دقيقة', 9.72, 4.55, size=40, color=DARK['math'], anchor='tc', name='res')
    s.text(6.85, 5.65, 5.75, 1.1, 'تبقى المصابيحُ مضاءةً 20 دقيقةً كلَّ يوم!', size=22, bold=True, align='c', anchor='m', name='res2', color=RED)
    e = []
    for i in range(4):
        e += [F('cm', 'rotate', deg=30, dur=700, sound='tick'), F('ch', 'rotate', 'with', deg=2.5, dur=700), F(f'k{i}', 'zoom', 'with', delay=300)]
    e += [F('res', 'zoom', sound='correct'), F('res2', 'rise', 'after')]
    s.fx(*e)
    s.notes('أنا أنفّذ على الساعة التعليمية: «تبدأ الفسحة 9:30 وتنتهي 9:50. أعدّ من 9:30 بالخمسات» (مع كل نقرة يتحرك عقرب الدقائق خمس دقائق): 35، 40، 45، 50؛ '
            'أربع خمسات = 20 دقيقة. إذن تبقى المصابيح مضاءة 20 دقيقة كل يوم. دعم: ساعة تعليمية يحرّك التلميذ عقربها بالخمسات.')


def s41(D):
    s = page(D, 'نحنُ ننفّذ: برنامجُ الرسوم', 'math', 'television', label='الرياضيات')
    s.box(0.5, 1.4, 5.9, 5.55, fill=WHITE, name='p1')
    clock(s, 3.45, 4.17, 5.0, 0, 120)
    irow(s, 6.65, 1.4, 6.15, 1.2, fl('television'), [[('برنامجُ رسومٍ متحرّكة: من ', {}), ('4:00', {'b': True, 'c': DARK['math']}), (' إلى ', {}), ('4:30', {'b': True, 'c': DARK['math']})]],
         'prog', size=21, ic=0.8)
    times = ['4:05', '4:10', '4:15', '4:20', '4:25', '4:30']
    for i, t in enumerate(times):
        r, c = divmod(i, 3)
        x = 12.6 - 1.65 - c * 1.95
        card(s, x, 2.95 + r * 1.3, 1.65, 1.1, [[(t, {'b': True, 's': 22})], [('+5', {'s': 15, 'c': DARK['math'], 'b': True})]], size=22, fill=TINT['math'],
             line=SUB['math'][0], name=f'k{i}', align='c', p=0.04)
    s.word('6 خمسات = 30 دقيقة', 9.72, 5.6, size=40, color=DARK['math'], anchor='tc', name='res')
    e = []
    for i in range(6):
        e += [F('cm', 'rotate', deg=30, dur=600, sound='tick'), F('ch', 'rotate', 'with', deg=2.5, dur=600), F(f'k{i}', 'zoom', 'with', delay=250)]
    e += [F('res', 'zoom', sound='correct')]
    s.fx(*e)
    s.notes('نحن ننفّذ (مثال خارجي): نحسب معًا مدة برنامج رسوم متحركة يبدأ 4:00 وينتهي 4:30، ويعدّ التلاميذ بالخمسات بصوت عالٍ مع كل نقرة: 5، 10، … 30؛ ست خمسات = 30 دقيقة.')


def s42(D):
    s = page(D, 'أنتَ تنفّذ: يومُ الأنشطة', 'math', 'spiral_calendar', label='الرياضيات')
    with s.group('sch'):
        s.box(0.5, 1.4, 4.95, 3.75, fill=WHITE)
        s.pic(fl('spiral_calendar'), 4.25, 1.55, 0.95, 0.95)
        s.text(0.7, 1.55, 3.5, 0.95, [[('الخميس', {'b': True, 's': 24, 'c': DARK['math']})], [('(يومُ الأنشطة)', {'s': 17})]], anchor='m', size=22)
        s.text(0.7, 2.65, 4.55, 0.7, [[('الفسحة: ', {}), ('10:00 – 10:15', {'b': True})]], size=23, align='c', anchor='m')
        s.text(0.7, 3.4, 4.55, 0.7, 'كم دقيقةً تبقى المصابيحُ مضاءة؟', size=19, bold=True, align='c', anchor='m', color=SLATE)
    card(s, 1.6, 4.2, 2.75, 0.75, '15 دقيقة', size=26, bold=True, fill=GREEN, color=WHITE, align='c', name='a1', p=0.04)
    days = [('الأحد', '20'), ('الاثنين', '20'), ('الثلاثاء', '20'), ('الأربعاء', '20'), ('الخميس', None)]
    X1, Y = 12.8, 1.4
    for j, (t, w) in enumerate((('اليوم', 3.4), ('دقائقُ الهدر', 3.6))):
        x = X1 - 3.4 - (3.6 if j else 0)
        b = s.box(x, Y, w, 0.6, fill=SUB['math'][0], r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line=WHITE, lw=1.5)
        s.text(0, 0, 0, 0, t, size=18, bold=True, align='c', anchor='m', box=b, color=WHITE)
    for i, (d, v) in enumerate(days):
        y = Y + 0.6 + i * 0.55
        for j, w in enumerate((3.4, 3.6)):
            x = X1 - 3.4 - (3.6 if j else 0)
            c = s.box(x, y, w, 0.55, fill=WHITE, r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line='CBD5E1', lw=1.2)
            if j == 0: s.text(0, 0, 0, 0, d, size=18, bold=True, align='c', anchor='m', box=c)
            elif v: s.text(0, 0, 0, 0, v, size=19, align='c', anchor='m', box=c)
    card(s, X1 - 7.0 + 1.3, Y + 0.6 + 4 * 0.55 + 0.04, 1.0, 0.47, '15', size=19, bold=True, fill=GREEN, color=WHITE, align='c', name='a2', p=0.02, shadow=False)
    card(s, X1 - 7.0, Y + 0.6 + 5 * 0.55 + 0.12, 7.0, 0.75, '20 + 20 + 20 + 20 + 15 = 95 دقيقة', size=24, bold=True, fill=TINT['math'], line=SUB['math'][0],
         name='sum', align='c', p=0.04)
    irow(s, 5.8, 5.8, 7.0, 1.15, fl('megaphone'), [[('جملةُ البوستر: ', {'b': True, 'c': DARK['math']}), ('مصابيحُ فصلِنا تُهدرُ …… دقيقةً كلَّ أسبوع!', {'b': True})]],
         'poster', size=20, fill=YEL_L, ic=0.75)
    irow(s, 0.5, 5.8, 4.95, 1.15, fl('rocket'), [[('للمتقدّم: ', {'b': True, 'c': DARK['gen']}), ('أيُّ يومٍ فيه هدرٌ أكثر؟ وبكم؟', {})]], 'adv', size=18, fill=TINT['gen'], ic=0.6)
    s.fx(F('a1', 'zoom', sound='correct'), F('a2', 'zoom', sound='ding'), F('sum', 'wipe', frm='right', dur=900, sound='correct'), F('poster', 'rise'), F('adv', 'rise'))
    s.notes('أنت تنفّذ: يحسب كل تلميذ في ورقته مدة إضاءة المصابيح في فسحة يوم الأنشطة (10:00 إلى 10:15 = 15 دقيقة)، ثم يحسب الفريق مجموع الأسبوع: '
            '20 + 20 + 20 + 20 + 15 = 95 دقيقة، ويكتب جملة البوستر. المتقدم: الأيام العادية أكثر هدرًا بـ 5 دقائق (20 − 15). '
            'إثراء: كم دقيقة نوفّر إذا أطفأنا المصابيح ثلاثة أيام فقط؟ (60 دقيقة).')


def s43(D):
    s = page(D, 'أنا أنفّذ: إرشادٌ بفعلِ الأمر', 'ar', None, bg='bg_ar', label='اللغة العربية', inv=True, trans='push', tsound='whoosh', tdur=700)
    s.box(0.5, 1.4, 12.3, 5.55, fill=WHITE, name='panel')
    sent = '{7C3AED|أطفئ} المصباحَ عندما تخرجُ من الفصل.'
    r = wpath(sent, 42, INK, 11.6)
    s.word(sent, 6.65, 1.75, size=42, color=INK, maxw=11.6, anchor='tc', name='ex')
    vx = (6.65 + r[1] / 2 - 0.75) if r else 9.5
    ln(s, vx, 2.95, vx, 2.62, color=SUB['ar'][0], w=3, name='ar', arrow=True)
    card(s, vx - 0.9, 2.95, 1.8, 0.6, 'فعلُ أمر', size=20, bold=True, fill=SUB['ar'][0], color=WHITE, align='c', name='tag', p=0.03)
    blocks = [('فعلُ أمر', 'أطفئ', 'ar'), ('ماذا؟', 'المصباح', 'sci'), ('متى؟', 'عندما تخرجُ من الفصل', 'des')]
    xs = [9.55, 6.0, 1.0]; ws = [2.9, 2.9, 4.4]
    for i, (a, b, sb) in enumerate(blocks):
        card(s, xs[i], 3.85, ws[i], 1.25, [[(a, {'s': 16, 'c': WHITE})], [(b, {'b': True, 's': 24, 'c': WHITE})]], fill=SUB[sb][0], name=f'b{i}', align='c', p=0.05)
        if i < 2: s.word('+', xs[i] - 0.33, 4.47, size=36, color=SLATE, anchor='cc', name=f'p{i}')
    s.mascot('nouri_point', 0.85, 5.15, h=1.7, name='nouri')
    s.bubble(2.4, 5.35, 6.6, 1.25, 'ما الكلمةُ التي يبدأُ بها الإرشاد؟', size=23, tail='left', name='q', fill=YEL_L, line='F59E0B')
    s.fx(F('ex', 'fade', 'with', dur=600), F('q', 'zoom', sound='question'), F('tag', 'zoom', sound='ding'), F('ar', 'wipe', 'with', frm='bottom'),
         F('b0', 'rise', sound='pop'), F('p0', 'fade', 'after', dur=200), F('b1', 'rise', 'after'), F('p1', 'fade', 'after', dur=200), F('b2', 'rise', 'after'))
    s.notes('أنا أنفّذ (بالربط بدرس «معًا نحافظ على بيئتنا»): الإرشاد جملة قصيرة تبدأ بفعل الأمر: «أطفئ المصباحَ عندما تخرج من الفصل». '
            'نسأل: ما الكلمة التي يبدأ بها الإرشاد؟ (أطفئ: فعل أمر). ملاحظة نطق: إذا وصلنا الفعل بـ«المصباح» نكسر آخره: «أطفئِ المصباح».')


def s44(D):
    s = page(D, 'نحنُ ننفّذ… ثمّ أنتَ تنفّذ', 'ar', 'writing_hand', label='اللغة العربية')
    V = SUB['ar'][0]
    s.word('نحنُ ننفّذ: نرشّدُ الماء', 12.75, 1.35, size=22, color=DARK['ar'], name='h1')
    irow(s, 6.8, 1.95, 5.95, 1.05, fl('potable_water'), [[('أغلق', {'b': True, 'c': V}), (' الصنبورَ جيدًا.', {})]], 'w1', size=24, ic=0.72)
    irow(s, 6.8, 3.15, 5.95, 1.05, fl('toothbrush'), [[('استعملْ', {'b': True, 'c': V}), (' كوبًا عند تنظيفِ أسنانِك.', {})]], 'w2', size=24, ic=0.72)
    s.mascot('nouri_present', 7.0, 4.5, h=2.45, name='nouri')
    s.bubble(9.05, 4.7, 3.7, 1.5, 'الإرشادُ جملةٌ قصيرة تبدأُ بفعلِ أمر.', size=19, tail='left', name='tip')
    s.word('أنتَ تنفّذ:', 6.55, 1.35, size=22, color=DARK['ar'], name='h2')
    irow(s, 0.6, 1.95, 5.95, 1.05, fl('high_voltage'), 'اكتبْ ثلاثةَ إرشاداتٍ لترشيدِ الكهرباءِ في المدرسةِ والمنزل.', 'task', size=19, fill=TINT['ar'], ic=0.6, bold=True)
    s.text(0.6, 3.12, 5.95, 0.45, 'بنكُ الأفعال:', size=17, bold=True, color=SLATE, name='vb')
    verbs = [('أطفئْ', 'light_bulb'), ('افصلْ', 'electric_plug'), ('أغلقْ', 'door'), ('تذكّرْ', 'bell'), ('وفّرْ', 'coin')]
    for i, (v, ic) in enumerate(verbs):
        x = 6.55 - 1.15 - i * 1.2
        with s.group(f'v{i}'):
            s.box(x, 3.6, 1.12, 1.15, fill=WHITE, line=V, lw=2)
            s.pic(fl(ic), x + 0.31, 3.66, 0.5, 0.5)
            s.text(x + 0.02, 4.17, 1.08, 0.5, v, size=17, bold=True, align='c', anchor='m', color=V)
    irow(s, 0.6, 5.0, 5.95, 0.85, fl('busts_in_silhouette'), 'اقرأْ إرشادَك لزميلِك: هل فهمَه؟', 'peer', size=19, ic=0.55)
    irow(s, 0.6, 6.0, 5.95, 0.95, fl('rocket'), [[('للمتقدّم: ', {'b': True, 'c': DARK['gen']}), ('أضفْ إرشادًا رابعًا معلَّلًا بـ«لأنّ…».', {})]], 'adv', size=18, fill=TINT['gen'], ic=0.55)
    s.fx(F('w1', 'rise', sound='pop'), F('w2', 'rise', 'after'), F('nouri', 'bounce', 'after'), F('tip', 'zoom', 'after'),
         F('task', 'zoom', sound='paper'), *[F(f'v{i}', 'zoom', 'click' if i == 0 else 'after', dur=250, sound='pop2' if i == 0 else None) for i in range(5)],
         F('peer', 'rise'), F('adv', 'rise'))
    s.notes('نحن ننفّذ (مثال خارجي): نكتب معًا إرشادين لترشيد الماء: «أغلق الصنبور جيدًا»، «استعملْ كوبًا عند تنظيف أسنانك». '
            'أنت تنفّذ: يكتب كل تلميذ ثلاثة إرشادات لترشيد الكهرباء في المدرسة والمنزل، ويختار الكاتب مع الفريق أفضل ثلاثة للبوستر. '
            'دعم: بطاقة أفعال أمر مصوّرة. ومن الإجابات المتوقعة: «افصلِ الشاحن بعد الشحن».')


def s45(D):
    s = page(D, 'أنا أنفّذ: قيمةُ الاعتدال', 'cit', None, bg='bg_cit', label='التربية للمواطنة', inv=True, trans='push', tsound='whoosh', tdur=700)
    s.box(0.5, 1.4, 12.3, 5.55, fill=WHITE, name='panel')
    s.pic(fl('balance_scale'), 0.95, 1.75, 3.0, 3.0, name='bs')
    s.bubble(0.8, 5.0, 3.6, 1.1, 'ما معنى الاعتدال؟', size=22, tail='up', name='q', fill=YEL_L, line='F59E0B')
    s.word('الاعتدال', 12.4, 1.6, size=40, color=DARK['cit'], name='h')
    s.text(4.7, 2.55, 7.8, 0.8, 'نستعملُ ما نحتاجُه… دونَ إسراف.', size=28, bold=True, name='d1')
    s.text(4.7, 3.35, 7.8, 1.1, 'الكهرباءُ موردٌ عامّ يكلّفُ المملكة، والمحافظةُ عليه مسؤوليتُنا جميعًا.', size=21, name='d2', color=SLATE)
    irow(s, 8.7, 4.75, 3.8, 1.9, fl('check_mark_button'), [[('حاجة', {'b': True, 'c': GREEN, 's': 22})], 'نستعملُ الكهرباءَ لأنّنا نحتاجُها.'], 'n1', size=18, fill=GREEN_L, ic=0.6)
    irow(s, 4.7, 4.75, 3.8, 1.9, fl('cross_mark'), [[('إسراف', {'b': True, 'c': RED, 's': 22})], 'نتركُ الكهرباءَ تعملُ ولا أحدَ يحتاجُها.'], 'n2', size=18, fill=RED_L, ic=0.6)
    s.fx(F('bs', 'teeter', 'with', deg=4, repeat='loop'), F('q', 'zoom', sound='question'), F('h', 'fade'), F('d1', 'rise', 'with'), F('d2', 'rise', 'after'),
         F('n1', 'zoom', sound='pop'), F('n2', 'zoom', 'after', sound='pop'))
    s.notes('أنا أنفّذ: نسأل أولًا: ما معنى الاعتدال؟ ثم نشرح: «نستعمل ما نحتاجه دون إسراف؛ فالكهرباء مورد عام يكلّف المملكة، والمحافظة عليه مسؤوليتنا جميعًا». '
            'ونوضح الفرق بين الحاجة والإسراف قبل نشاط البطاقات.')


SIT = [('c1', ['school', 'light_bulb'], 'مصباحٌ مضاء، والفصلُ فارغ.', False), ('c2', ['open_book', 'crescent_moon'], 'مصباحٌ مضاء لأقرأَ قصّةً في الليل.', True),
       ('c3', ['television', 'zzz'], 'تلفازٌ يعمل، ولا أحدَ يشاهدُه.', False), ('c4', ['hot_face', 'snowflake'], 'مكيّفٌ يعمل في يومٍ حارّ، والتلاميذُ يدرسون.', True)]


def sit_card(s, k, x, y, rot=0):
    nm, ics, t, _ = [z for z in SIT if z[0] == k][0]
    with s.group('!!' + nm) as g:
        s.box(x, y, 2.75, 2.0, fill=WHITE)
        for j, ic in enumerate(ics): s.pic(fl(ic), x + 0.55 + j * 0.9, y + 0.15, 0.75, 0.75)
        s.text(x + 0.1, y + 0.95, 2.55, 0.98, t, size=16, bold=True, align='c', anchor='m', line=1.05)
    if rot: g.rotation = rot
    return g


def baskets(s):
    for nm, x, fill, col, t, ic in (('kR', 6.8, GREEN_L, GREEN, 'حاجة', 'check_mark_button'), ('kL', 0.6, RED_L, RED, 'إسراف', 'cross_mark')):
        s.box(x, 3.75, 5.95, 3.2, fill=fill, line=col, lw=3, name=nm)
        s.pic(fl(ic), x + 5.95 - 0.75, 3.85, 0.55, 0.55, name=nm + 'i')
        s.text(x + 0.2, 3.82, 4.9, 0.6, t, size=24, bold=True, color=col, name=nm + 't')


def s46(D):
    s = page(D, 'نحنُ ننفّذ: حاجةٌ أم إسراف؟', 'cit', 'balance_scale', label='التربية للمواطنة')
    baskets(s)
    for k, x, r in (('c1', 9.95, -3), ('c2', 6.95, 2), ('c3', 3.95, -2), ('c4', 0.95, 3)):
        sit_card(s, k, x, 1.5, r)
    s.notes('نحن ننفّذ: نقرأ البطاقات الأربع، ويصنّفها التلاميذ إلى «حاجة» و«إسراف» ويعلّلون كل اختيار (ننقر لنرى التصنيف).')


def s47(D):
    s = page(D, 'نحنُ ننفّذ: حاجةٌ أم إسراف؟', 'cit', 'balance_scale', label='التربية للمواطنة', trans='morph', tdur=1000, tsound='sweep')
    baskets(s)
    for k, x in (('c2', 9.85), ('c4', 6.95), ('c1', 3.65), ('c3', 0.75)):
        sit_card(s, k, x, 4.55)
    irow(s, 0.6, 1.45, 12.15, 0.9, fl('red_question_mark'), 'لماذا؟ علّلْ اختيارَك لكلِّ بطاقة.', 'why', size=22, ic=0.6)
    card(s, 0.6, 2.5, 12.15, 1.05, [[('أكملْ على البوستر: ', {'b': True, 'c': DARK['cit']}), ('نطفئُ المصباحَ الذي لا نحتاجُه؛ لأنّ ……………', {'b': True})]],
         size=23, fill=YEL_L, line='F59E0B', name='frame', align='c')
    s.fx(F('why', 'rise', sound='question'), F('frame', 'zoom', sound='pop'))
    s.notes('نسأل عن كل بطاقة: حاجة أم إسراف؟ ولماذا؟ ثم يكتب الفريق على البوستر جملة تبرر الترشيد. '
            'ملاحظة: البطاقة الأولى من الخطة، وأضفنا ثلاث بطاقات للتدريب (القراءة ليلًا = حاجة، التلفاز بلا مشاهد = إسراف، المكيف في يوم حار أثناء الدراسة = حاجة).')


def s48(D):
    s = page(D, 'أنا أنفّذ: الألوانُ الأساسية', 'art', None, bg='bg_art', label='التربية الفنية', inv=True, trans='push', tsound='whoosh', tdur=700)
    s.box(0.5, 1.4, 5.65, 5.55, fill=WHITE, name='p1')
    cx, cy, d = 3.32, 4.25, 4.1
    s.pic(art('wheel'), cx - d / 2, cy - d / 2, d, d, name='wheel')
    import math
    for i, (t, ang, fill, tc) in enumerate((('الأصفر', 0, 'FACC15', INK), ('الأحمر', 120, 'EF4444', WHITE), ('الأزرق', 240, '3B82F6', WHITE))):
        rr = d / 2 + 0.05
        lx, ly = cx + rr * math.sin(math.radians(ang)), cy - rr * math.cos(math.radians(ang))
        card(s, lx - 0.7, ly - 0.27, 1.4, 0.54, t, size=17, bold=True, fill=fill, color=tc, align='c', name=f'l{i}', p=0.02)
    s.box(6.4, 1.4, 6.4, 5.55, fill=WHITE, name='p2')
    s.word('الألوانُ الأساسيةُ ثلاثة:', 12.55, 1.55, size=28, color=DARK['art'], name='h')
    for i, (t, col) in enumerate((('الأحمر', 'EF4444'), ('الأصفر', 'FACC15'), ('الأزرق', '3B82F6'))):
        x = 11.35 - i * 1.85
        with s.group(f'c{i}'):
            s.box(x, 2.35, 1.0, 1.0, fill=col, shape=MSO_SHAPE.OVAL)
            s.text(x - 0.3, 3.4, 1.6, 0.45, t, size=18, bold=True, align='c')
    s.text(6.6, 3.95, 6.0, 0.95, 'تُسمّى أساسيةً؛ لأنّها أساسُ تكوينِ الألوانِ الأخرى.', size=21, bold=True, name='why', align='c', anchor='m')
    mixes = [('EF4444', 'FACC15', 'F97316', 'برتقالي'), ('FACC15', '3B82F6', '22C55E', 'أخضر'), ('3B82F6', 'EF4444', '8B5CF6', 'بنفسجي')]
    for i, (a, b, c, t) in enumerate(mixes):
        y = 5.0 + i * 0.62
        with s.group(f'm{i}'):
            for j, (col, txt) in enumerate(((a, None), ('+', None), (b, None), ('=', None), (c, None))):
                x = 11.9 - j * 0.75
                if col in '+=': s.text(x - 0.05, y, 0.55, 0.52, col, size=22, bold=True, align='c', anchor='m', color=SLATE)
                else: s.box(x, y + 0.03, 0.46, 0.46, fill=col, shape=MSO_SHAPE.OVAL, shadow=False)
            s.text(7.0, y, 1.8, 0.52, t, size=18, bold=True, anchor='m', align='r')
    s.fx(F('wheel', 'spin_in', 'with', sound='sparkle'), *[F(f'l{i}', 'zoom', 'click' if i == 0 else 'after', sound='pop') for i in range(3)],
         F('h', 'fade'), *[F(f'c{i}', 'zoom', 'after', dur=300) for i in range(3)], F('why', 'rise'),
         *[F(f'm{i}', 'wipe', 'click' if i == 0 else 'after', frm='right', dur=500) for i in range(3)])
    s.notes('أنا أنفّذ: نعرض دائرة الألوان ونشير إلى موقع الأحمر والأصفر والأزرق: هي الألوان الأساسية، وتُسمّى أساسية لأنها أساس تكوين الألوان الأخرى، '
            'فمثلًا: الأصفر مع الأزرق يكوّنان الأخضر.')


def s49(D):
    s = page(D, 'نحنُ ننفّذ: أيَّ بالونٍ نستبعد؟', 'art', None, label='التربية الفنية')
    balloons = [('red', 10.75), ('green', 8.2), ('yellow', 5.65), ('blue', 3.1)]
    h = 3.5; w = h * 600 / 1120
    for i, (c, cx) in enumerate(balloons):
        s.pic(art(f'balloon_{c}'), cx - w / 2, 1.45, w, h, name=f'bl{i}')
        if c != 'green':
            card(s, cx - 0.95, 4.98, 1.9, 0.5, 'لونٌ أساسي!', size=15, bold=True, fill=WHITE, line=SUB['art'][0], color=DARK['art'], align='c', name=f'tg{i}', p=0.02, shadow=False)
    card(s, 8.2 - 1.45, 2.0, 2.9, 2.3, [[('الأخضرُ ليس لونًا أساسيًّا', {'b': True, 'c': '15803D'})], 'يتكوّنُ من الأصفرِ والأزرق.'], size=18, fill=GREEN_L, line=GREEN, name='exp', align='c')
    s.mascot('nouri_think', 0.55, 5.15, h=1.8, name='nouri')
    s.bubble(2.3, 5.6, 10.45, 1.25, 'هل جميعُ الألوانِ المعروضةِ أساسية؟ أيَّ بالونٍ نستبعد؟ ولماذا؟', size=22, tail='left', name='q', fill=YEL_L, line='F59E0B')
    s.fx(*[F(f'bl{i}', 'path', 'with', pts=[(0, 0), (0, -0.018), (0, 0)], dur=2600, delay=i * 400, repeat='loop', ease='') for i in range(4)],
         F('q', 'zoom', sound='question'))
    s.trig('bl1', F('bl1', 'float_away', sound='rise', dur=1800, dy=0.75), F('exp', 'zoom', 'after', sound='correct'))
    for i in (0, 2, 3):
        s.trig(f'bl{i}', F(f'bl{i}', 'teeter', sound='boing'), F(f'tg{i}', 'zoom', 'with'))
    s.notes('نحن ننفّذ: نسأل: هل جميع الألوان المعروضة ألوان أساسية؟ أي بالون نستبعد؟ ولماذا؟ عندما يجيب التلاميذ ننقر على البالون الذي اختاروه: '
            'الأحمر والأصفر والأزرق تهتز وتُظهر «لونٌ أساسي!»، والأخضر يطير بعيدًا ويظهر السبب: يتكوّن من الأصفر والأزرق.')


def s50(D):
    s = page(D, 'أنتَ تنفّذ: عنصرانِ بلونينِ أساسيين', 'art', 'crayon', label='التربية الفنية', size=34)
    with s.group('e1'):
        s.box(6.8, 1.4, 5.95, 3.75, fill=WHITE)
        s.pic(art('classroom'), 7.35, 1.6, 4.85, 4.85 * 900 / 1600)
        s.pic(art('classroom_light'), 7.35, 1.6, 4.85, 4.85 * 900 / 1600)
        s.text(7.0, 4.4, 5.55, 0.7, 'عنصرٌ يُظهرُ هدرَ الكهرباء في الصفِّ الخالي.', size=18, bold=True, align='c', anchor='m')
    with s.group('e2'):
        s.box(0.6, 1.4, 5.95, 3.75, fill=WHITE)
        s.pic(fl('door'), 1.55, 1.75, 2.1, 2.1); s.pic(art('sw_off'), 3.95, 1.95, h=1.75)
        s.text(0.8, 4.4, 5.55, 0.7, 'عنصرٌ يذكّرُ بإطفاءِ المصابيحِ عند الخروج.', size=18, bold=True, align='c', anchor='m')
    for nm, x in (('s1', 6.8), ('s2', 0.6)):
        card(s, x + 5.95 / 2 - 0.85, 5.0, 1.7, 0.55, 'لونٌ أساسي' + (' 1' if nm == 's1' else ' 2'), size=15, bold=True, fill=WHITE, line='94A3B8', name=nm, align='c', p=0.02)
    with s.group('pal'):
        s.box(0.6, 5.85, 12.15, 1.1, fill=TINT['art'])
        s.text(6.3, 5.85, 6.25, 1.1, 'اختاروا لونينِ أساسيينِ مختلفين:', size=21, bold=True, anchor='m', color=DARK['art'])
        for i, col in enumerate(('EF4444', 'FACC15', '3B82F6')):
            s.box(4.6 - i * 1.0, 6.08, 0.66, 0.66, fill=col, shape=MSO_SHAPE.OVAL, shadow=False)
        s.pic(fl('crayon'), 1.0, 6.0, 0.8, 0.8)
    s.fx(F('e1', 'rise', sound='pop'), F('s1', 'zoom', 'after'), F('e2', 'rise', sound='pop'), F('s2', 'zoom', 'after'), F('pal', 'wipe', frm='right', sound='sparkle'))
    s.notes('أنت تنفّذ: يختار الفريق في القسم الفني من البوستر عنصرًا يبيّن هدر الكهرباء في الصف الخالي وقت الفسحة، وآخر يذكّر بإطفاء المصابيح عند الخروج، '
            'ويلوّن كل عنصر بلون أساسي مختلف من اختيارهم، ثم يبيّنون كيف يوضّحان المشكلة والحل.')


def s51(D):
    s = page(D, 'نختبرُ ونحسّن: تبادلوا البوسترات!', 'des', 'counterclockwise_arrows_button', label='نختبرُ ونحسّن', size=34)
    card(s, 6.8, 1.4, 5.95, 0.75, [[('للفريقِ الضيف', {'b': True, 'c': DARK['des']}), ('  (دقيقةٌ واحدة)', {'s': 17, 'c': SLATE})]], size=23, fill=TINT['des'], name='h1', align='c', p=0.04)
    gq = [('speech_balloon', 'ماذا يطلبُ منكَ البوستر؟'), ('stopwatch', 'كم دقيقةً تُهدرُ في الأسبوع؟'), ('light_bulb', 'كيف تطفئُ المصباح؟')]
    for i, (ic, t) in enumerate(gq):
        irow(s, 6.8, 2.35 + i * 1.05, 5.95, 0.92, fl(ic), t, f'g{i}', size=21, ic=0.62)
    card(s, 0.6, 1.4, 5.95, 0.75, 'لصاحبِ البوستر', size=23, bold=True, fill=TINT['sci'], color=DARK['sci'], name='h2', align='c', p=0.04)
    oq = [('red_question_mark', 'أيُّ سؤالٍ لم يستطعْ زملاؤكم الإجابةَ عنه؟ ولماذا؟'), ('hammer_and_wrench', 'ماذا ستغيّرون؟')]
    for i, (ic, t) in enumerate(oq):
        irow(s, 0.6, 2.35 + i * 1.18, 5.95, 1.05, fl(ic), t, f'o{i}', size=20, ic=0.62)
    card(s, 1.6, 4.85, 3.95, 0.75, 'تحسينٌ واحدٌ فقط!', size=23, bold=True, fill=YEL, name='one', align='c', p=0.04)
    timer(s, 60000, y=6.78, x1=7.0, x2=11.75)
    s.fx(*[F(f'g{i}', 'rise', 'click' if i == 0 else 'after', sound='pop' if i == 0 else None) for i in range(3)],
         *[F(f'o{i}', 'rise', 'click' if i == 0 else 'after', sound='pop' if i == 0 else None) for i in range(2)], F('one', 'zoom', 'after', sound='ding'))
    s.notes('يتبادل كل فريقين البوسترين، ويقرأ الفريق الضيف البوستر دقيقة واحدة (المؤقت) ثم يجيب عن الأسئلة الثلاثة. '
            'نسأل الفريق صاحب البوستر: أي سؤال لم يستطع زملاؤكم إجابته؟ لماذا؟ ماذا ستغيّرون؟ ولا نصلح بأيدينا؛ نسمح بتحسين واحد.')


def s52(D):
    s = page(D, 'نعرضُ البوستر', 'des', 'microphone', label='نعرض')
    steps = [('gen', 'مشكلتُنا…'), ('sci', 'وجدنا في الاستقصاء…'), ('math', 'حسبنا…'), ('des', 'لذلك صمّمنا…'), ('cit', 'نطلبُ منكم…')]
    for i, (sb, t) in enumerate(steps):
        y = 1.4 + i * 0.9
        with s.group(f's{i}'):
            b = card(s, 5.3, y, 7.45, 0.76, t, size=23, bold=True, fill=SUB[sb][0], color=WHITE, p=0.25)
            b.text_frame._txBody.find(f'{{{NS_A}}}bodyPr').set('rIns', str(int(0.85 * 914400)))
            s.num(i + 1, 12.3, y + 0.38, d=0.52, fill=WHITE, color=DARK[sb], size=19)
    s.mascot('nouri_present', 0.85, 1.4, h=3.0, name='nouri')
    irow(s, 0.6, 4.65, 4.4, 0.85, fl('stopwatch'), 'لكلِّ فريقٍ دقيقةٌ واحدة.', 'min', size=19, fill=YEL_L, ic=0.55, bold=True)
    s.bubble(0.6, 6.0, 12.15, 0.95, [[('سؤالٌ للمتحدّث: ', {'b': True, 'c': DARK['des']}), ('كيف يساعدُ بوسترُكم على ترشيدِ الكهرباء؟', {})]], size=22, tail='up', name='q')
    s.fx(*[F(f's{i}', 'rise', 'click' if i == 0 else 'after', dur=350, sound='pop' if i == 0 else None) for i in range(5)],
         F('min', 'zoom'), F('q', 'zoom', sound='question'))
    s.notes('نعلّق إطار العرض. لكل فريق دقيقة: يعرض المتحدث البوستر ويقرأ جملة المدة والإرشادات وجملة الاعتدال. ويقترح فريق آخر تحسينًا واحدًا. '
            'نقيّم بقائمة المعايير، ونسأل المتحدث: كيف يساعد بوستركم على ترشيد الكهرباء؟ ونصف ما تحقق ونحدد معيارًا واحدًا للتحسين.')


def s53(D):
    s = page(D, 'نتأمّلُ ونراجع', 'gen', 'thought_balloon', label='الختام')
    irow(s, 0.6, 1.4, 12.15, 1.15, fl('high_voltage'), 'ما الفرقُ بين المادةِ الموصلةِ والمادةِ العازلة؟', 'q1', size=24, ic=0.75)
    irow(s, 0.6, 2.75, 12.15, 1.15, art('sw_off'), 'ماذا يحدثُ للدائرةِ عندما نطفئُ المصباحَ بالمفتاح؟', 'q2', size=24, ic=0.85)
    with s.group('q3'):
        s.box(0.6, 4.15, 12.15, 2.8, fill=YEL_L, line='F59E0B', lw=2.5)
        s.pic(fl('woman_mechanic'), 11.15, 4.4, 1.3, 1.3); s.pic(fl('man_mechanic'), 11.15, 5.6, 1.2, 1.2)
        s.pic(art('nouri_eng'), 9.75, 4.45, h=1.7)
        s.text(0.85, 4.3, 8.75, 2.5, [[('سؤالُ المهنة', {'b': True, 'c': DARK['gen'], 's': 22})],
                                     'سمِّ أداةً يستعملُها الكهربائيُّ أو مهندسُ الطاقة، واشرحْ كيف تساعدُه، واذكرْ مكانًا آخرَ تُستعملُ فيه الفكرةُ نفسُها.'],
               size=22, anchor='m', line=1.15)
    s.fx(F('q1', 'rise', sound='question'), F('q2', 'rise'), F('q3', 'zoom', sound='sparkle'))
    s.notes('نراجع المفاهيم بسؤالين، ثم سؤال المهنة (المستوى الثالث). مثال إجابة: «الكهربائي يلبس قفازات مطاطية؛ لأن المطاط عازل فلا يمر فيه التيار إلى يده، '
            'ومثله مقبض المكواة في بيتنا مصنوع من البلاستيك». أو: «مهندس الطاقة يستعمل العداد، ومثله عداد الماء في بيتنا».')


def s54(D):
    s = page(D, 'تقويمي الذاتي', 'gen', 'smiling_face_with_smiling_eyes', label='الختام')
    faces = [('smiling_face_with_smiling_eyes', 'أستطيعُ وحدي', GREEN_L), ('neutral_face', 'أحتاجُ مساعدة', YEL_L), ('slightly_frowning_face', 'لم أستطعْ بعد', RED_L)]
    for i, (ic, t, fill) in enumerate(faces):
        irow(s, 12.75 - 3.95 - i * 4.1, 1.35, 3.95, 0.8, fl(ic), t, f'f{i}', size=20, fill=fill, ic=0.55, bold=True)
    rows = ['أصنّفُ الموادَّ إلى موصلةٍ وعازلة.', 'أشرحُ لماذا ينطفئُ المصباحُ عند فتحِ المفتاح.', 'أمثّلُ نتائجي بإشاراتِ العدِّ والأعمدة.',
            'أحسبُ المدّةَ بالدقائق.', 'أكتبُ إرشادًا بفعلِ الأمر.']
    for i, t in enumerate(rows):
        y = 2.4 + i * 0.9
        with s.group(f'r{i}'):
            s.box(0.6, y, 12.15, 0.78, fill=WHITE)
            s.text(4.3, y, 8.25, 0.78, t, size=21, anchor='m')
            for j, (ic, _, _) in enumerate(faces):
                alpha_pic(s.pic(fl(ic), 3.25 - j * 1.05, y + 0.09, 0.6, 0.6), 0.35)
    s.fx(*[F(f'r{i}', 'rise', 'click' if i == 0 else 'after', dur=300, sound='pop' if i == 0 else None) for i in range(5)])
    s.notes('يختار كل تلميذ وجهًا لكل جملة في ورقة التقويم الذاتي (الملحق 3). نناقش التلميذ إذا اختلف تقويمه الذاتي عن أدائه.')


def s55(D):
    s = page(D, 'سلّمُ العملِ الجماعي', 'gen', 'busts_in_silhouette', label='الختام')
    heads = [('المعيار', 6.35, SUB['gen'][0]), ('دائمًا (3)', 1.95, GREEN), ('أحيانًا (2)', 1.95, 'F59E0B'), ('نادرًا (1)', 1.95, RED)]
    rows = ['أدّى كلُّ عضوٍ دورَه المهني.', 'اختبرَ كلُّ عضوٍ مادةً بنفسِه، وسجّلَ نتيجتَها.', 'تحدّثنا بالدَّور، واستمعنا لبعضِنا.', 'حسمنا الخلافَ بإعادةِ الاختبار، لا بالرأي.']
    X1, Y = 12.75, 1.45
    s.box(X1 - 12.2, Y, 12.2, 0.75 + 4 * 0.95, fill=WHITE, r=0.04, name='tb')
    x = X1
    for j, (t, w, col) in enumerate(heads):
        x -= w
        b = s.box(x, Y, w, 0.75, fill=col, r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line=WHITE, lw=1.5)
        s.text(0, 0, 0, 0, t, size=19, bold=True, align='c', anchor='m', box=b, color=WHITE)
        for i, rt in enumerate(rows):
            c = s.box(x, Y + 0.75 + i * 0.95, w, 0.95, fill=WHITE, r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line='CBD5E1', lw=1.2)
            if j == 0: s.text(0, 0, 0, 0, rt, size=20, anchor='m', box=c)
    irow(s, 0.6, 6.0, 12.15, 0.9, fl('bullseye'), 'نختارُ معيارًا واحدًا نحسّنُه في المرّةِ القادمة.', 'pick', size=22, fill=YEL_L, ic=0.6, bold=True)
    s.fx(F('pick', 'zoom', sound='ding'))
    s.notes('يملأ الفريق سلّم العمل الجماعي ثم نملؤه نحن، ويختار الفريق معيارًا واحدًا يحسّنه.')


def s56(D):
    s = page(D, 'ننقلُ تعلّمَنا', 'gen', 'house', label='الختام')
    cards = [([fl('pushpin'), art('sw_off')], 'نعلّقُ البوسترَ قربَ مفتاحِ الإنارة.'),
             ([fl('clipboard'), fl('spiral_calendar')], 'مراقبُ الإنارة يسجّلُ الأيامَ التي أطفأنا فيها المصابيحَ في الفسحة؛ لنحسبَ الدقائقَ التي وفّرناها.'),
             ([fl('house'), fl('television')], 'مهمّةٌ منزلية: ابحثْ معَ أسرتِك عن جهازٍ يُتركُ يعملُ دونَ حاجة.')]
    for i, (ims, t) in enumerate(cards):
        x = 12.75 - 3.95 - i * 4.1
        with s.group(f'c{i}'):
            s.box(x, 1.45, 3.95, 5.45, fill=WHITE)
            for j, p in enumerate(ims):
                iw, ih = fit(p, 1.35, 1.35); s.pic(p, x + 0.45 + j * 1.6 + (1.35 - iw) / 2, 1.75 + (1.35 - ih) / 2, iw, ih)
            s.num(i + 1, x + 3.95 / 2, 3.45, d=0.6, fill=SUB['gen'][0], color=WHITE)
            s.text(x + 0.2, 3.85, 3.55, 2.9, t, size=20, bold=True, align='c', line=1.15)
    s.fx(*[F(f'c{i}', 'rise', 'click' if i == 0 else 'after', sound='pop' if i == 0 else None) for i in range(3)])
    s.notes('نقل التعلم: يُعلَّق البوستر قرب مفتاح الإنارة، ويسجّل «مراقب الإنارة» في الأسبوع القادم الأيام التي أُطفئت فيها المصابيح أثناء الفسحة لنحسب الدقائق التي وفّرناها '
            'مقارنة بما قبل البوستر، ويبحث التلميذ مع أسرته عن جهاز يُترك يعمل دون حاجة في البيت.')


def s57(D):
    s = D.slide('bg_night', None)
    import random
    rnd = random.Random(7)
    cols = ['FF5A5F', 'FFC83D', '22C55E', '3B82F6', '8B5CF6', 'F97316', 'EC4899', '14B8A6']
    conf = []
    for i in range(18):
        x = 0.4 + i * 0.72 + rnd.uniform(-0.2, 0.2)
        nm = f'cf{i}'
        s.box(x, -0.5, 0.16, 0.3, fill=cols[i % len(cols)], r=0.04, shadow=False, name=nm, rot=rnd.randint(0, 80))
        conf.append((nm, rnd.uniform(0, 2500), rnd.uniform(2600, 4200), rnd.uniform(-0.05, 0.05)))
    s.mascot('nouri_cheer', 0.6, 1.5, h=4.9, name='nouri')
    s.word('أحسنتم يا سفراءَ الطاقة!', 12.7, 1.6, size=56, color=WHITE, maxw=8.0, glow=True, name='t1')
    s.word('نطفئُ ما لا نحتاجُه… كلَّ يوم!', 12.7, 4.05, size=34, color='FFD84D', maxw=8.0, glow=True, name='t2')
    s.pic(fl('party_popper'), 11.4, 5.3, 1.2, 1.2, name='pp1'); s.pic(fl('confetti_ball'), 5.6, 5.35, 1.1, 1.1, name='pp2')
    s.pic(fl('trophy'), 8.5, 5.3, 1.2, 1.2, name='tr')
    e = [F('nouri', 'bounce', 'with', sound='tada'), F('t1', 'rise', 'after'), F('t2', 'zoom', 'after'),
         F('pp1', 'zoom', 'after', sound='fanfare'), F('tr', 'zoom', 'with', delay=200), F('pp2', 'zoom', 'with', delay=400)]
    for nm, dl, du, dx in conf:
        e += [F(nm, 'path', 'with', pts=[(0, 0), (dx, 1.13)], dur=int(du), delay=int(dl), repeat='loop', ease=''),
              F(nm, 'spin', 'with', dur=int(du / 2), delay=int(dl), repeat='loop')]
    s.fx(*e)
    s.trans('vortex', 1400, 'sparkle')
    s.notes('نشكر الفرق ونصفّق لسفراء الطاقة. نذكّرهم بالمهمة المنزلية وبمراقب الإنارة.')


SLIDES = [s35, s36, s37, s38, s39, s40, s41, s42, s43, s44, s45, s46, s47, s48, s49, s50, s51, s52, s53, s54, s55, s56, s57]
