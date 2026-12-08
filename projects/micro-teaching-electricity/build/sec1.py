# Slides 1-12: opening, empathy, diagnosis, problem, roles, rules, safety, success criteria.
from common import *


def s01(D):
    s = D.slide('bg_night', None)
    for i, (ic, x, y, h) in enumerate([('glowing_star', 1.0, 0.5, 0.55), ('sparkles', 12.05, 0.55, 0.5), ('sparkles', 3.2, 6.6, 0.42),
                                       ('glowing_star', 12.3, 6.45, 0.5), ('sparkles', 6.7, 0.32, 0.36)]):
        s.pic(fl(ic), x, y, h, h, name=f'st{i}')
    s.mascot('nouri_wave', 0.45, 1.35, h=4.75, name='nouri')
    s.word('هل كلُّ الموادِّ توصلُ الكهرباء؟', 12.75, 1.2, size=54, color=WHITE, maxw=8.3, name='t1', glow=True)
    s.word('ومتى نطفئُ المصباح؟', 12.75, 3.3, size=42, color='FFD84D', maxw=8.3, name='t2', glow=True)
    labels = [('sci', 'العلوم'), ('math', 'الرياضيات'), ('ar', 'العربية'), ('cit', 'المواطنة'), ('art', 'الفنية'), ('des', 'التصميم')]
    for i, (sb, lb) in enumerate(labels):
        cx, cy = 12.15 - i * 1.3, 4.95
        with s.group(f'sb{i}'):
            s.box(cx - 0.48, cy - 0.48, 0.96, 0.96, fill=SUB[sb][0], shape=MSO_SHAPE.OVAL, shadow=(76200, 19050, 30000))
            s.pic(fl(SUB[sb][2]), cx - 0.32, cy - 0.32, 0.64, 0.64)
            s.word(lb, cx, cy + 0.53, size=14, color=WHITE, anchor='tc')
    s.text(4.6, 6.55, 7.4, 0.5, 'العلوم • الصف الثالث • الوحدة السادسة: القوى والطاقة', size=16, color='C7D2FE')
    s.fx(F('nouri', 'bounce', 'with', sound='intro', dur=1200), F('t1', 'rise', 'after', dur=700), F('t2', 'zoom', 'after'),
         *[F(f'sb{i}', 'zoom', 'after', dur=300, sound='pop' if i == 0 else None) for i in range(6)],
         *[F(f'st{i}', 'pulse', 'with', scale=1.25, dur=700, repeat='loop', delay=i * 350) for i in range(5)])
    s.trans('fade', 1000)
    s.notes('مرحبًا بكم يا مهندسي الطاقة! نقدّم لهم «نوري» المصباح الذكي الذي يرافقنا اليوم. نقرأ العنوان: هل كل المواد توصل الكهرباء؟ ومتى نطفئ المصباح؟ '
            'نسأل: من يتوقع الإجابة؟ (لا نصحح الآن). نشير إلى الرموز: سنحتاج اليوم العلوم والرياضيات والعربية والمواطنة والفنية والتصميم لنحل مشكلة حقيقية في مدرستنا.')


def s02(D):
    s = page(D, 'ماذا تلاحظ؟', 'gen', 'eyes', tsound='bell', tdur=700, label='هيا نبدأ')
    X0, Y0, Wc = 0.5, 1.45, 8.3; sc = Wc / 1600; Hc = 900 * sc
    s.pic(art('classroom'), X0, Y0, Wc, Hc, name='room')
    s.pic(art('classroom_light'), X0, Y0, Wc, Hc, name='cones')
    card(s, 1.0, 5.45, 2.6, 0.62, 'الفصلُ فارغ!', size=20, bold=True, fill=WHITE, line=SUB['sci'][0], name='tag1', align='c', p=0.08)
    card(s, 0.8, 2.0, 2.9, 0.62, 'المصابيحُ مضاءة!', size=20, bold=True, fill=YEL_L, line='F59E0B', name='tag2', align='c', p=0.08)
    cx, cy = X0 + 1210 * sc, Y0 + 120 * sc
    card(s, cx - 0.35 - 2.55, cy + 0.3, 2.55, 0.95, ['الساعة 9:35', [('وقتُ الفسحة', {'b': True, 'c': DARK['gen']})]], size=18, fill=WHITE, line=DARK['gen'], name='tag3', align='c', p=0.06)
    s.mascot('nouri_worried', 9.6, 3.9, h=3.0, name='nouri')
    s.bubble(9.0, 1.45, 3.8, 1.75, ['من يدفعُ ثمنَ', 'هذه الكهرباء؟'], size=22, tail='down', name='q', color=INK)
    s.pic(fl('money_with_wings'), 11.8, 3.35, 0.9, 0.9, name='m1'); s.pic(fl('money_with_wings'), 9.1, 3.55, 0.75, 0.75, name='m2')
    s.fx(F('cones', 'fade', 'with', delay=900, dur=900, sound='light_on'),
         F('tag1', 'zoom', sound='pop'), F('tag2', 'zoom', sound='pop'), F('tag3', 'zoom', sound='pop'),
         F('nouri', 'rise'), F('q', 'zoom', 'after', sound='question'),
         F('m1', 'zoom', 'after'), F('m2', 'zoom', 'with', delay=200), F('m1', 'float_away', 'after', dy=0.45), F('m2', 'float_away', 'with', delay=250, dy=0.5))
    s.notes('نعرض الصورة وننتظر قليلًا: ماذا تلاحظ؟ نستمع لثلاث ملاحظات، ونظهر البطاقات بالنقر: الفصل فارغ، والمصابيح مضاءة، والساعة 9:35 وقت الفسحة. '
            'ثم نسأل: من يدفع ثمن هذه الكهرباء؟ (لا نصحح؛ نجمع الإجابات).')


def s03(D):
    s = page(D, 'رسالةٌ وصلتْنا!', 'gen', 'envelope', label='هيا نبدأ')
    s.pic(fl('envelope'), 0.65, 1.55, 2.1, 2.1, name='env')
    with s.group('letter'):
        s.box(3.0, 1.35, 9.8, 3.95, fill=WHITE, line='FFD66B', lw=3)
        s.pic(fl('seedling'), 11.95, 1.5, 0.62, 0.62)
        s.text(3.3, 1.5, 8.55, 0.6, [[('من: ', {'b': True}), ('نادي أصدقاءِ البيئة', {'b': True, 'c': GREEN})]], size=21)
        s.text(3.25, 2.1, 9.35, 3.1, ['أصدقاءَنا تلاميذَ الصفِّ الثالث،',
                                    'لاحظنا في جولتِنا أثناءَ الفسحة أنّ مصابيحَ بعضِ الفصولِ تبقى مضاءةً والفصولُ فارغة.',
                                    'الكهرباءُ تقطعُ رحلةً طويلةً من محطةِ التوليدِ إلى مدرستِنا، وتوليدُها يكلّفُ مملكتَنا مالًا كثيرًا.',
                                    [('نريدُ منكم بوستراتٍ تُقنعُ زملاءَكم بترشيدِ استهلاكِ الكهرباء، وإطفاءِ ما لا يحتاجونه. ', {}),
                                     ('هل تساعدوننا؟', {'b': True, 'c': DARK['gen']})]], size=20, line=1.18, space=4)
    # the journey of electricity (right to left)
    ys = 5.95
    ln(s, 11.35, ys, 8.88, 5.68, color='475569', w=2.5, name='w1'); ln(s, 8.88, 5.68, 6.18, 5.68, color='475569', w=2.5, name='w2')
    ln(s, 6.18, 5.68, 2.55, ys, color='475569', w=2.5, name='w3')
    s.pic(fl('factory'), 11.25, 5.4, 1.45, 1.45, name='fac'); s.pic(art('pylon'), 8.4, 5.45, h=1.55, name='py1')
    s.pic(art('pylon'), 5.7, 5.45, h=1.55, name='py2'); s.pic(fl('school'), 1.2, 5.4, 1.45, 1.45, name='sch')
    s.text(10.75, 6.85, 2.4, 0.4, 'محطةُ التوليد', size=14, bold=True, align='c', name='l1', color=SLATE)
    s.text(0.7, 6.85, 2.4, 0.4, 'مدرستُنا', size=14, bold=True, align='c', name='l2', color=SLATE)
    s.pic(fl('high_voltage'), 11.0, 5.65, 0.6, 0.6, name='bolt')
    pts = [(0, 0), ((8.88 - 11.3) / W, (5.4 - 5.95) / H), ((6.18 - 11.3) / W, (5.4 - 5.95) / H), ((2.6 - 11.3) / W, 0)]
    jr = ['w1', 'w2', 'w3', 'fac', 'py1', 'py2', 'sch', 'l1', 'l2']
    s.fx(F('env', 'zoom', 'with', sound='paper'), F('letter', 'wipe', 'after', frm='top', dur=900),
         F(jr[0], 'fade'), *[F(k, 'fade', 'with') for k in jr[1:]],
         F('bolt', 'appear', 'after'), F('bolt', 'path', 'with', pts=pts, dur=3200, repeat='loop', ease=''))
    s.notes('نقرأ الرسالة بصوت واضح. ثم ننقر لتظهر رحلة الكهرباء ونسأل: كيف تصل الكهرباء إلى مدرستنا؟ (من محطة التوليد عبر الأسلاك والأبراج). '
            'وماذا يكلّف توليدها؟ (مالًا كثيرًا تدفعه المملكة).')


def s04(D):
    s = page(D, 'فكّرْ… زاوجْ… شاركْ', 'gen', 'thought_balloon', label='هيا نبدأ')
    for i, (ic, a, b) in enumerate([('thinking_face', '1. فكّرْ وحدَك', 'دقيقةً واحدة'), ('busts_in_silhouette', '2. زاوجْ', 'تحدّثْ معَ زميلِك'),
                                    ('megaphone', '3. شاركْ', 'معَ الفصل')]):
        irow(s, 12.8 - 3.75 - i * 3.98, 1.35, 3.75, 1.0, fl(ic), [[(a, {'b': True})], [(b, {'s': 16, 'c': SLATE})]], f'p{i}', size=21, fill=TINT['gen'], ic=0.72)
    qs = [('money_with_wings', 'من يدفعُ ثمنَ هذه الكهرباء؟'), ('high_voltage', 'كيف تصلُ الكهرباءُ إلى مدرستِنا؟ وماذا يكلّفُ توليدُها؟'),
          ('slightly_frowning_face', 'بماذا تشعرُ وأنتَ ترى المصابيحَ مضاءةً ولا أحدَ يحتاجُها؟')]
    for i, (ic, q) in enumerate(qs):
        irow(s, 0.9, 2.65 + i * 1.12, 11.9, 0.95, fl(ic), q, f'q{i}', size=23, ic=0.7)
        s.num(i + 1, 0.9, 2.65 + i * 1.12 + 0.475, d=0.56, name=f'n{i}')
    timer(s, 60000, label='دقيقةٌ للتفكير')
    s.fx(*sum([[F(f'q{i}', 'rise', sound='pop'), F(f'n{i}', 'zoom', 'with', delay=200)] for i in range(3)], []))
    s.notes('فكّر، زاوج، شارك: نعطي دقيقة للتفكير الفردي (نقر ساعة الإيقاف لتشغيل المؤقت)، ثم يتحدث كل زوج، ثم نختار بالأسماء العشوائية (Classroomscreen) من يشارك. '
            'نُظهر الأسئلة واحدًا واحدًا.')


def s05(D):
    s = page(D, 'لماذا نطفئُ المصباح؟', 'gen', 'pushpin', label='هيا نبدأ')
    irow(s, 0.6, 1.35, 12.15, 1.05, fl('memo'), [[('اكتبْ معَ زميلِك على الورقةِ اللاصقة ', {}), ('سببًا واحدًا', {'b': True, 'c': DARK['gen']}),
                                                  (' يجعلُنا نطفئُ المصباح، ثمّ الصقْها على اللوحة.', {})]], 'task', size=22, fill=YEL_L, ic=0.75)
    s.box(0.6, 2.65, 12.15, 4.4, fill='E6C29A', line='B98552', lw=5, r=0.18, name='board')
    cols = ['FFF176', 'FFB3C7', 'A7F3D0', 'BAE6FD', 'FDE68A', 'DDD6FE', 'FECACA', 'C7F9CC']
    rots = [-4, 3, -2, 5, 2, -5, 4, -3]
    for i in range(8):
        r, c = divmod(i, 4)
        x = 12.75 - 0.66 - 2.2 - c * 2.87
        y = 3.0 + r * 2.0
        with s.group(f'n{i}') as g:
            b = s.box(x, y, 2.2, 1.55, fill=cols[i], r=0.06, shadow=(76200, 38100, 25000))
            s.text(0, 0, 0, 0, '؟', size=40, bold=True, align='c', anchor='m', box=b, color='9AA3B2')
            s.pic(fl('pushpin'), x + 0.85, y - 0.22, 0.5, 0.5)
        g.rotation = rots[i]
    s.fx(*[F(f'n{i}', 'zoom', 'click' if i == 0 else 'after', dur=280, sound='bubbles' if i == 0 else None) for i in range(8)])
    s.notes('يكتب كل زوج سببًا واحدًا على ورقة لاصقة ويلصقها على لوحة «لماذا نطفئ؟». من الإجابات المتوقعة: «نوفّر الكهرباء»، «توليدها يكلّف مالًا». '
            'نقرأ بعض الأوراق بصوت مسموع ونشكر الأزواج على أسبابهم.')


def s06(D):
    s = page(D, 'ماذا يوجدُ داخلَ السلك؟', 'gen', 'magnifying_glass_tilted_left', label='ماذا نعرف؟')
    X0, Y0, Wi = 1.9, 1.45, 9.6; sc = Wi / 1400
    s.pic(art('wire_cut'), X0, Y0, Wi, 440 * sc, name='wire')
    gx, gy = X0 + 1035 * sc, Y0 + 220 * sc; m = 1.55
    s.pic(fl('magnifying_glass_tilted_left'), 2.3, gy - 0.4 * m, m, m, name='mag')
    tx = (gx - 0.4 * m) - 2.3
    irow(s, 6.75, 5.05, 6.05, 1.2, fl('eyes'), 'ماذا ترونَ داخلَ السلك؟', 'q1', size=24, fill=TINT['gen'], ic=0.75)
    irow(s, 0.55, 5.05, 6.0, 1.2, fl('thinking_face'), 'لماذا غُطّيَ بالبلاستيك؟', 'q2', size=24, fill=TINT['gen'], ic=0.75)
    s.fx(F('mag', 'fade', 'with', delay=300), F('mag', 'path', pts=[(0, 0), (tx / W, 0)], dur=1600),
         F('mag', 'pulse', 'after', scale=1.08), F('q1', 'rise', sound='question'), F('q2', 'rise'))
    s.notes('تقويم تشخيصي: نعرض سلكًا مقطوعًا حقيقيًا ونحرّك العدسة إلى داخله. نسأل: ماذا ترون داخل السلك؟ ولماذا غُطّي بالبلاستيك؟ '
            'نسجّل الإجابات على السبورة دون تصحيح؛ سنعود إليها بعد الاستقصاء.')


def s07(D):
    s = page(D, 'توقّعْ: معَ أيِّ ملعقةٍ يضيءُ المصباح؟', 'gen', None, label='ماذا نعرف؟', size=34)
    X0, Y0, Wi = 0.35, 1.6, 5.3; sc = Wi / 1400
    s.pic(art('circuit_open'), X0, Y0, Wi, 880 * sc, name='circ')
    s.pic(fl('red_question_mark'), X0 + 1050 * sc - 0.42, Y0 + 675 * sc - 1.0, 0.84, 0.84, name='qm')
    opts = [('1', 'index_pointing_up', 'الملعقةُ المعدنية', 'ارفعْ إصبعًا واحدًا', ['spoon']),
            ('2', 'victory_hand', 'الملعقةُ البلاستيكية', 'ارفعْ إصبعين', ['pspoon']),
            ('3', None, 'الاثنتان', 'ارفعْ ثلاثةَ أصابع', ['spoon', 'pspoon'])]
    for i, (n, ic, a, b, sp) in enumerate(opts):
        x, y, w, h = 5.95, 1.5 + i * 1.52, 6.85, 1.36
        with s.group(f'o{i}'):
            s.box(x, y, w, h, fill=WHITE)
            s.box(x + w - 0.98, y + 0.26, 0.84, 0.84, fill=YEL, shape=MSO_SHAPE.OVAL, shadow=False)
            s.word(n, x + w - 0.56, y + h / 2, size=30, color=INK, anchor='cc')
            if ic: s.pic(fl(ic), x + w - 1.85, y + 0.3, 0.76, 0.76)
            s.text(x + 1.95, y + 0.1, w - (3.9 if ic else 3.05), h - 0.2, [[(a, {'b': True})], [(b, {'s': 17, 'c': SLATE})]], size=21, anchor='m')
            for j, k in enumerate(sp):
                iw, ih = fit(lab(k), 1.6 if len(sp) == 1 else 0.82, 0.95)
                s.pic(lab(k), x + 0.18 + j * 0.86 + ((1.6 - iw) / 2 if len(sp) == 1 else 0), y + (h - ih) / 2, iw, ih)
    s.bubble(5.95, 6.15, 6.85, 0.85, 'لماذا توقّعتَ ذلك؟', size=23, tail='left', name='why', fill=YEL_L, line='F59E0B')
    s.fx(F('qm', 'pulse', 'with', scale=1.15, dur=500, repeat='loop'),
         F('o0', 'zoom', sound='pop'), F('o1', 'zoom', 'after', sound='pop'), F('o2', 'zoom', 'after', sound='pop'),
         F('why', 'zoom', sound='question'))
    s.notes('نرفع ملعقة معدنية وملعقة بلاستيكية: لو وضعنا كل واحدة في فجوة دائرة المصباح، فمع أيهما يضيء؟ إصبع للمعدنية، وإصبعان للبلاستيكية، وثلاثة إذا توقعتم الاثنتين. '
            'ثم: لماذا؟ نسجّل التوقعات وأسبابها على السبورة دون تصحيح. القرار: نلاحظ هل ينتشر المفهوم الخاطئ «كل المواد الصلبة توصل» لنركّز عليه في الاستقصاء.')


def s08(D):
    s = page(D, 'مشكلتُنا اليوم', 'gen', 'light_bulb', label='المشكلة')
    s.mascot('nouri_eng', 0.55, 2.55, h=4.3, name='nouri')
    s.bubble(0.45, 1.3, 3.95, 1.15, ['مهندسُ الطاقة يدرسُ كلَّ يومٍ', 'كيف يقلّلُ الهدر!'], size=17, tail='down', name='b1')
    irow(s, 4.6, 1.4, 8.2, 1.95, fl('bullseye'), 'كيف نصمّمُ بوسترًا يقنعُ زملاءَنا بترشيدِ استهلاكِ الكهرباء؟', 'prob', size=28,
         fill='3730A3', color=WHITE, disc=WHITE, bold=True, ic=0.95)
    s.word('لكن أولًا… يجبُ أن نفهم:', 12.8, 3.6, size=26, color=DARK['gen'], name='first')
    irow(s, 8.85, 4.35, 3.95, 1.25, fl('check_mark_button'), 'ما الذي يسمحُ للكهرباءِ بالمرور؟', 'c1', size=21, fill=GREEN_L, ic=0.7)
    irow(s, 4.6, 4.35, 3.95, 1.25, fl('prohibited'), 'وما الذي يوقفُها؟', 'c2', size=21, fill=RED_L, ic=0.7)
    irow(s, 4.6, 5.9, 8.2, 1.0, fl('speech_balloon'), 'أعدِ المشكلةَ بكلماتِك.', 'again', size=23, fill=YEL_L, ic=0.7)
    s.fx(F('nouri', 'bounce', 'with'), F('b1', 'zoom', 'after'),
         F('prob', 'wipe', frm='right', dur=800, sound='paper'),
         F('first', 'fade'), F('c1', 'rise', 'after'), F('c2', 'rise', 'after'), F('again', 'zoom', sound='pop'))
    s.notes('«قبل أن نقنع زملاءنا بإطفاء المصباح، يجب أن نفهم نحن ما الذي يسمح للكهرباء بالمرور وما الذي يوقفها؛ ومهندس الطاقة يدرس هذا كل يوم ليقلل الهدر». '
            'نكتب المشكلة على السبورة ونطلب من تلميذين إعادتها بكلماتهما. إذا قال أحدهم: نكتب «أطفئوا المصابيح»، نسأل: وكيف نشرح لهم ماذا يحدث داخل الدائرة؟')


def s09(D):
    s = page(D, 'أدوارُنا في الفريق', 'gen', 'busts_in_silhouette', label='نستعد')
    roles = [('FFF3C4', 'قائدُ الفريق', 'مهندس/ة الطاقة', 'يقرأُ البطاقات، ويديرُ الأدوارَ والوقت.', [art('nouri_eng')]),
             ('FFE4E4', 'فنيُّ الدائرة', 'كهربائي/ة', 'يثبّتُ طولَ الفجوة، ويتأكّدُ من التلامس.', [fl('man_mechanic'), fl('woman_mechanic')]),
             ('DFF7E7', 'محلّلُ البيانات', 'محلّل/ة بيانات', 'يسجّلُ النتائج، ويمثّلُها بالأعمدة.', [fl('bar_chart')]),
             ('EEE8FF', 'الكاتب', 'محرّر/ة المحتوى', 'يسجّلُ التوقّعات، ويجمعُ الإرشادات.', [fl('writing_hand')]),
             ('E3EEFF', 'المصمّمُ والمتحدّث', 'مصمّم/ة جرافيكي', 'يخطّطُ البوستر، ويعرضُه.', [fl('artist_palette'), fl('microphone')])]
    for i, (fill, a, b, c, ims) in enumerate(roles):
        x, y, w, h = 12.78 - 2.33 - i * 2.45, 1.45, 2.33, 5.5
        with s.group(f'r{i}'):
            s.box(x, y, w, h, fill=fill)
            if len(ims) == 1:
                iw, ih = fit(ims[0], 1.5, 1.5); s.pic(ims[0], x + (w - iw) / 2, y + 0.25 + (1.5 - ih) / 2, iw, ih)
            else:
                for j, p in enumerate(ims): s.pic(p, x + 0.2 + j * 1.0, y + 0.45, 0.95, 0.95)
            s.text(x + 0.08, y + 1.9, w - 0.16, 3.45, [[(a, {'b': True, 's': 21})], [(f'({b})', {'c': DARK['gen'], 's': 16, 'b': True})], c],
                   size=18, align='c', line=1.15, space=10)
    s.fx(*[F(f'r{i}', 'rise', 'click' if i == 0 else 'after', dur=450, sound='pop2') for i in range(5)])
    s.notes('نوزع بطاقات الأدوار على المجموعات الخماسية، ونشرح كل دور بمثال، ويعيد كل تلميذ مهمته بكلماته. '
            'دعم: لصعوبة القراءة يقرأ القائد البطاقات بصوت مسموع مع صور المفردات.')


def s10(D):
    s = page(D, 'قوانينُ عملِنا', 'gen', 'clipboard', label='نستعد')
    rules = [('shushing_face', 'نتكلّمُ بصوتٍ هادئ.'), ('repeat_button', 'نختبرُ بالدَّور.'), ('memo', 'نسجّلُ كلَّ اختبار.'),
             ('electric_plug', 'نمسكُ السلكَ من غطائِه.'), ('basket', 'نعيدُ الأدواتِ إلى مكانِها.')]
    for i, (ic, t) in enumerate(rules):
        irow(s, 6.95, 1.4 + i * 1.08, 5.85, 0.92, fl(ic), t, f'r{i}', size=23, ic=0.68)
    s.box(0.55, 1.4, 6.1, 5.55, fill=TINT['gen'], name='panel')
    s.word('إشارةُ الانتباه', 3.6, 1.55, size=26, color=DARK['gen'], anchor='tc', name='sigt')
    s.pic(fl('megaphone'), 5.35, 2.45, 1.0, 1.0, name='meg')
    s.bubble(1.0, 2.35, 4.0, 1.05, 'يا مهندسين!', size=28, tail='right', name='call', fill=WHITE, line=DARK['gen'], color=DARK['gen'])
    s.pic(fl('busts_in_silhouette'), 0.85, 4.25, 1.0, 1.0, name='kids')
    s.bubble(2.2, 4.1, 4.1, 1.3, [[('نطفئُ ونسمع!', {'b': True, 's': 26})], [('ونضعُ الأدوات', {'s': 17, 'c': SLATE})]], size=24, tail='left', name='resp', fill=WHITE, line=GREEN)
    s.pic(art('sw_on'), 3.05, 5.55, h=1.25, name='swon'); s.pic(art('sw_off'), 3.05, 5.55, h=1.25, name='swoff')
    s.fx(*[F(f'r{i}', 'rise', sound='pop' if i == 0 else None) for i in range(5)],
         F('call', 'zoom', sound='bell'), F('resp', 'zoom', sound='switch'), F('swoff', 'fade', 'with', dur=250))
    s.notes('نقرأ القوانين معهم قانونًا قانونًا. ثم نجرب الإشارة: نقول «يا مهندسين!» فيجيبون «نطفئ ونسمع» ويضعون الأدوات. نكررها مرتين حتى تصبح سريعة.')


def s11(D):
    s = page(D, 'السلامةُ أولًا!', 'gen', 'warning', label='نستعد')
    items = [(True, [fl('battery')], 'نختبرُ بالبطاريةِ فقط.'),
             (False, [fl('electric_plug')], 'لا نقتربُ من مقبسِ الكهرباءِ في الجدارِ أبدًا.'),
             (False, [fl('battery')], 'لا نصِلُ طرفَي البطاريةِ بسلكٍ وحدَه دونَ مصباح.'),
             (None, [fl('fire')], 'إذا سخنَ السلكُ نفصلُه فورًا.')]
    for i, (ok, ims, t) in enumerate(items):
        r, c = divmod(i, 2)
        x, y, w, h = (6.75 if c == 0 else 0.6), 1.45 + r * 2.7, 6.0, 2.45
        col = GREEN if ok else ('F59E0B' if ok is None else RED)
        with s.group(f'c{i}'):
            s.box(x, y, w, h, fill=WHITE, line=col, lw=4)
            s.pic(ims[0], x + w - 1.85, y + (h - 1.4) / 2, 1.4, 1.4)
            if ok is False: s.pic(fl('prohibited'), x + w - 1.98, y + (h - 1.66) / 2, 1.66, 1.66)
            s.pic(fl('check_mark_button' if ok else ('cross_mark' if ok is False else 'warning')), x + 0.18, y + 0.18, 0.58, 0.58)
            s.text(x + 0.85, y + 0.2, w - 2.85, h - 0.4, t, size=24, bold=True, anchor='m', color=INK)
    s.fx(*([F('ticon', 'teeter', 'with', repeat='loop')] if has(s, 'ticon') else []), *[F(f'c{i}', 'zoom', sound='pop') for i in range(4)])
    s.notes('نقرأ قواعد السلامة ويكررها التلاميذ. ننبّه: نختبر بالبطارية الصغيرة فقط ولا نقترب من مقبس الجدار أبدًا. '
            'ولا نصل طرفي البطارية بسلك وحده دون مصباح؛ فهذه «دائرة قصيرة» تُسخّن السلك. أما لمس الطرفين الحرّين والمصباح في الدائرة فهو آمن، وسنفعله للتأكد من أن الدائرة تعمل.')


def s12(D):
    s = page(D, 'ماذا سنتعلّمُ اليوم؟', 'gen', 'bullseye', label='معاييرُ النجاح')
    s.word('في نهايةِ الحصة سنستطيعُ أن:', 12.8, 1.38, size=24, color=INK, name='lead')
    pills = [('sci', 'نختبرَ ونصنّفَ', 'موادَّ موصلة وموادَّ عازلة'), ('math', 'نعدَّ ونمثّلَ', 'بإشاراتِ العدِّ والأعمدة'),
             ('math', 'نحسبَ المدّة', 'بالدقائق على الساعة'), ('des', 'نصمّمَ بوسترًا', 'يقنعُ زملاءَنا بالترشيد'),
             ('ar', 'نكتبَ إرشادات', 'بفعلِ الأمر'), ('cit', 'نرشّدَ الكهرباء', 'ونميّزَ الحاجةَ من الإسراف'), ('art', 'نلوّنَ', 'بلونينِ أساسيينِ مختلفين')]
    for i, (sb, a, b) in enumerate(pills):
        c, r = divmod(i, 4)
        x, y = (6.8 if c == 0 else 0.6), 2.2 + r * 1.18
        irow(s, x, y, 5.95, 1.04, fl(SUB[sb][2]), [[(a, {'b': True, 's': 22})], [(b, {'s': 17})]], f'p{i}', fill=SUB[sb][0], color=WHITE, disc=WHITE, ic=0.62, size=20)
    s.mascot('nouri_cheer', 2.9, 5.6, h=1.45, name='nouri')
    s.fx(*[F(f'p{i}', 'rise', 'click' if i == 0 else 'after', dur=350, sound='sparkle' if i == 0 else None) for i in range(7)], F('nouri', 'bounce', 'after'))
    s.notes('نعرض هدف كل مادة بلونها، ونقرأ معايير النجاح بلغة التلاميذ، ونسأل: كيف ستعرف أنك نجحت في كل واحد؟ ليعرف التلميذ قبل العمل كيف سيُقيَّم.')


SLIDES = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12]
