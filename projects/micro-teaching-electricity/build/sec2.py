# Slides 13-34: guided inquiry (conductors & insulators) + data handling + assessment.
from common import *

STEPS = [('thinking_face', 'أتوقّعُ أيَّ الموادِّ ستضيءُ المصباح.'), ('light_bulb', 'أركّبُ دائرةً وأتأكّدُ أنّها تضيء.'),
         ('paperclip', 'أصِلُ كلَّ جسمٍ بطرفَي السلكينِ الحرّين.'), ('memo', 'أسجّلُ النتيجةَ في جدول.'),
         ('bookmark_tabs', 'أصنّفُ الأشياءَ إلى موصلةٍ وعازلة، وأقارنُ بتوقّعي معَ نتائجِ زملائي.')]


def glow(s, X0, Y0, sc, name='glow'):
    b = LAB['glow']['box']
    return s.pic(lab('glow'), X0 + b[0] * sc, Y0 + b[1] * sc, (b[2] - b[0]) * sc, (b[3] - b[1]) * sc, name=name)


def s13(D):
    s = divider(D, 'sci', 'نستقصي!', 'الموصلاتُ والعوازل', 'microscope', 'nouri_think', label='العلوم')
    s.notes('ننتقل إلى الاستقصاء: سنكون علماء نختبر المواد بأيدينا لنعرف أيها يوصل الكهرباء.')


def s14(D):
    s = page(D, 'نراقبُ الدائرة', 'sci', 'eyes', label='نطرحُ السؤال')
    X0, Y0, Wi = 0.4, 1.5, 7.75; sc = Wi / 1400
    s.pic(art('circuit_closed'), X0, Y0, Wi, 880 * sc, name='closed')
    s.pic(art('circuit_open'), X0, Y0, Wi, 880 * sc, name='open')
    glow(s, X0, Y0, sc)
    gx, gy = X0 + 1050 * sc, Y0 + 675 * sc
    s.box(gx - 0.85, gy - 0.5, 1.7, 1.0, fill=None, line=RED, lw=4.5, shape=MSO_SHAPE.OVAL, shadow=False, name='ring')
    card(s, 8.45, 1.5, 4.35, 1.15, [[('دائرةٌ مغلقة', {'b': True, 'c': GREEN})], 'المصباحُ يضيء.'], size=22, fill=GREEN_L, name='k1')
    card(s, 8.45, 1.5, 4.35, 1.15, [[('دائرةٌ مفتوحة', {'b': True, 'c': RED})], 'انطفأ المصباح!'], size=22, fill=RED_L, name='k2')
    s.bubble(8.45, 2.95, 4.35, 1.0, 'لماذا انطفأ المصباح؟', size=23, tail='left', name='q', fill=YEL_L, line='F59E0B')
    card(s, 8.45, 4.2, 4.35, 1.2, [[('لأنّ الدائرةَ صارتْ ', {}), ('مفتوحة', {'b': True, 'c': RED}), ('؛ فيها فجوة.', {})]], size=21, fill=WHITE, line=RED, name='ans')
    irow(s, 8.45, 5.65, 4.35, 1.3, fl('red_question_mark'), 'لو سددنا الفجوةَ بموادَّ مختلفة، هل يضيءُ المصباحُ في كلِّ مرة؟', 'next', size=18, fill=TINT['sci'], ic=0.55)
    s.fx(F('glow', 'pulse', 'with', scale=1.06, dur=700, repeat='loop'),
         F('open', 'fade', dur=300, sound='light_off'), F('glow', 'fade_out', 'with', dur=300), F('k2', 'fade', 'with', dur=300),
         F('q', 'zoom', sound='question'), F('ring', 'zoom', sound='pop'), F('ans', 'rise', 'with'), F('ring', 'pulse', 'after', scale=1.08, repeat=3),
         F('next', 'rise'))
    s.notes('نعرض دائرة حقيقية مغلقة يضيء فيها المصباح، ثم نفصل السلكين أمامهم (ننقر هنا في اللحظة نفسها). نسأل: انطفأ المصباح؛ لماذا؟ '
            'ننتظر: «الدائرة صارت مفتوحة». ثم نرفع المواد الخمس: لو سددنا الفجوة بكل واحدة منها، هل يضيء المصباح في كل مرة؟')


def s15(D):
    s = page(D, 'سؤالُ الاستقصاء', 'sci', 'red_question_mark', label='نطرحُ السؤال')
    irow(s, 0.6, 1.35, 12.2, 1.45, fl('magnifying_glass_tilted_left'), 'هل يؤثّرُ نوعُ المادةِ الموضوعةِ في الدائرةِ الكهربائيةِ في إضاءةِ المصباح؟',
         'iq', size=26, fill=SUB['sci'][0], color=WHITE, disc=WHITE, bold=True, ic=0.85)
    cols = [('counterclockwise_arrows_button', 'ما الذي نغيّره؟', 'نوعُ المادةِ في الفجوة'),
            ('eyes', 'ما الذي نلاحظه؟', 'هل يضيءُ المصباح؟'),
            ('locked', 'ما الذي نُبقيه كما هو؟', 'البطارية، والأسلاك، والمصباح، وطولُ الفجوة')]
    for i, (ic, q, a) in enumerate(cols):
        x, y, w, h = 12.8 - 3.95 - i * 4.125, 3.05, 3.95, 3.9
        with s.group(f'h{i}'):
            s.box(x, y, w, h, fill=WHITE)
            s.pic(fl(ic), x + w / 2 - 0.42, y + 0.18, 0.84, 0.84)
            s.text(x + 0.1, y + 1.08, w - 0.2, 0.6, q, size=22, bold=True, align='c', color=DARK['sci'])
        with s.group(f'a{i}'):
            s.box(x + 0.2, y + 1.8, w - 0.4, 1.9, fill=TINT['sci'], shadow=False)
            if i == 0:
                s.text(x + 0.3, y + 1.85, w - 0.6, 0.8, a, size=21, bold=True, align='c', anchor='m')
                for j, k in enumerate(['clip', 'ruler', 'paper_l']):
                    iw, ih = fit(lab(k), 0.95, 0.6); s.pic(lab(k), x + 0.45 + j * 1.05 + (0.95 - iw) / 2, y + 2.75 + (0.7 - ih) / 2, iw, ih)
            elif i == 1:
                s.text(x + 0.3, y + 1.85, w - 0.6, 0.8, a, size=21, bold=True, align='c', anchor='m')
                s.pic(fl('light_bulb'), x + w / 2 - 0.85, y + 2.7, 0.75, 0.75); s.pic(fl('red_question_mark'), x + w / 2 + 0.1, y + 2.75, 0.65, 0.65)
            else:
                s.text(x + 0.3, y + 1.85, w - 0.6, 1.8, a, size=21, bold=True, align='c', anchor='m')
    s.fx(F('iq', 'zoom', 'with', sound='question'), *[F(f'a{i}', 'wipe', frm='top', sound='ding') for i in range(3)])
    s.notes('نصوغ معهم سؤال الاستقصاء، ثم نسأل عن كل بطاقة قبل إظهار إجابتها: ما الذي نغيّره؟ (نوع المادة في الفجوة) ما الذي نلاحظه؟ (هل يضيء المصباح) '
            'ما الذي نُبقيه كما هو؟ (البطارية والأسلاك والمصباح وطول الفجوة).')


def s16(D):
    s = page(D, 'أدواتُ الاستقصاء', 'sci', 'hammer_and_wrench', label='نخطّط')
    with s.group('kit'):
        s.box(7.0, 1.4, 5.8, 5.55, fill=WHITE)
        s.word('لكلِّ مجموعة', 9.9, 1.5, size=22, color=DARK['sci'], anchor='tc')
        s.pic(art('circuit_open'), 7.3, 2.05, 5.2, 5.2 * 880 / 1400)
        s.text(7.15, 5.35, 5.5, 1.5, ['مصباحٌ صغيرٌ بحامل، وبطاريةٌ بحامل', 'سلكانِ معزولان، طولُ كلٍّ منهما 20 سم', 'بطاقةُ اختبارٍ عليها علامتان'],
               size=17, align='c', line=1.05, space=3)
    s.word('موادُّ نختبرُها', 6.6, 1.38, size=22, color=DARK['sci'], name='mt')
    core = ['clip', 'foil', 'paper', 'ruler', 'pencil']
    for i, k in enumerate(core):
        r, c = divmod(i, 3)
        tile(s, 4.65 - c * 2.05, 1.95 + r * 1.52, 1.95, 1.42, k, f't{i}', size=13)
    s.pic(fl('rocket'), 6.0, 4.98, 0.5, 0.5, name='rk')
    s.word('للاستكشافِ الإضافي', 5.95, 5.0, size=19, color=DARK['gen'], name='xt')
    for i, k in enumerate(['eraser', 'key', 'cloth']):
        tile(s, 4.65 - i * 2.05, 5.5, 1.95, 1.42, k, f'x{i}', fill=TINT['gen'], size=13)
    s.fx(*[F(f't{i}', 'zoom', 'click' if i == 0 else 'after', dur=300, sound='pop') for i in range(5)],
         F('rk', 'fade'), F('xt', 'fade', 'with'), *[F(f'x{i}', 'zoom', 'after', dur=300, sound='sparkle' if i == 0 else None) for i in range(3)])
    s.notes('نعرض أدوات كل مجموعة كما في ص 124، ثم المواد الخمس التي سنختبرها. والفرق المتقدمة تختبر بعدها الممحاة والمفتاح المعدني وقطعة القماش، بعد أن تكتب توقعها.')


def step_card(s, i, x, y, rot=0):
    ic, t = STEPS[i]
    g = irow(s, x, y, 5.9, 0.98, fl(ic), t, f'!!st{i}', size=19, ic=0.62)
    if rot: g.rotation = rot
    return g


def s17(D):
    s = page(D, 'رتّبوا خطواتِ العالِم!', 'ar', 'puzzle_piece', label='قرائية: التتابع')
    irow(s, 0.6, 1.35, 12.2, 0.95, fl('speaker_high_volume'), 'يقرأُ القائدُ البطاقاتِ بصوتٍ مسموع، وترتّبُها المجموعة: أولًا، ثمّ، أخيرًا.', 'ins', size=21, fill=TINT['ar'], ic=0.62)
    for i, (x, y, r) in {2: (0.7, 2.6, -3), 0: (6.85, 2.8, 2), 4: (0.6, 4.05, 2), 1: (6.85, 4.35, -2), 3: (3.7, 5.75, 3)}.items():
        step_card(s, i, x, y, r)
    s.fx(F('ins', 'rise', 'with', sound='paper'))
    s.notes('نعطي كل مجموعة خمس بطاقات خطوات مبعثرة: اقرؤوا الخطوات ورتّبوها كما يفعلها العالِم. يقرأ القائد بصوت مسموع، وتستعمل المجموعة كلمات: أولًا، ثم، أخيرًا.')


def s18(D):
    s = page(D, 'خطواتُ العالِم بالترتيب', 'ar', 'puzzle_piece', label='قرائية: التتابع', trans='morph', tdur=900, tsound='sweep')
    words = ['أولًا', 'ثمّ', 'ثمّ', 'ثمّ', 'أخيرًا']
    for i in range(5):
        y = 1.45 + i * 1.1
        step_card(s, i, 5.15, y)
        with s.group(f'w{i}'):
            b = s.box(11.25, y + 0.09, 1.55, 0.8, fill=SUB['ar'][0], r=0.4)
            s.text(0, 0, 0, 0, f'{i + 1}. {words[i]}', size=20, bold=True, align='c', anchor='m', box=b, color=WHITE)
    s.mascot('nouri_point', 0.9, 2.6, h=3.6, name='nouri')
    s.bubble(0.6, 1.4, 3.9, 1.0, 'هكذا يعملُ العالِم!', size=21, tail='down', name='b')
    s.fx(*[F(f'w{i}', 'zoom', 'with' if i == 0 else 'after', dur=300, sound='ding' if i == 0 else None) for i in range(5)],
         F('nouri', 'bounce', 'after'), F('b', 'zoom', 'after'))
    s.notes('نراجع الترتيب معًا: أولًا أتوقع، ثم أركّب الدائرة وأتأكد أنها تضيء، ثم أصل كل جسم بطرفي السلكين، ثم أسجل النتيجة، وأخيرًا أصنّف وأقارن بتوقعي.')


def s19(D):
    s = page(D, 'أتوقّعُ قبلَ أن أختبر', 'sci', 'thinking_face', label='نخطّط ونتوقّع')
    cols = [('المادة', 2.6), ('توقّعي ✓ / ✗', 1.75), ('هل أضاء؟', 1.5), ('موصلة أم عازلة؟', 1.7)]
    X1, Y = 12.8, 1.4; rows = ['clip', 'foil', 'paper', 'ruler', 'pencil', None]
    s.box(X1 - 7.55, Y, 7.55, 0.75 + 6 * 0.78, fill=WHITE, r=0.05, name='tbl')
    x = X1
    for j, (t, w) in enumerate(cols):
        x -= w
        b = s.box(x, Y, w, 0.75, fill=SUB['sci'][0], r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line=WHITE, lw=1.5)
        s.text(0, 0, 0, 0, t, size=16, bold=True, align='c', anchor='m', box=b, color=WHITE)
        for i, k in enumerate(rows):
            yy = Y + 0.75 + i * 0.78
            c = s.box(x, yy, w, 0.78, fill=WHITE, r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line='CBD5E1', lw=1.2)
            if j == 0:
                if k:
                    path = lab('paper_l') if k == 'paper' else MAT[k][0]
                    iw, ih = fit(path, 0.7, 0.5); s.pic(path, x + w - 0.12 - iw, yy + (0.78 - ih) / 2, iw, ih)
                    s.text(x + 0.05, yy, w - 0.95, 0.78, MAT[k][1], size=15, bold=True, anchor='m')
                else:
                    s.text(x + 0.08, yy, w - 0.16, 0.78, 'مادةٌ إضافية: ……', size=15, bold=True, anchor='m')
    s.box(X1 - 2.6 - 1.75, Y, 1.75, 0.75 + 6 * 0.78, fill=YEL, alpha=0.3, r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line='F59E0B', lw=3, name='hl')
    s.pic(fl('pencil'), X1 - 2.6 - 1.2, Y + 0.95, 0.65, 0.65, name='pen')
    X0, Y0, Wi = 0.45, 1.45, 4.5; sc = Wi / 1400
    s.pic(art('circuit_open'), X0, Y0, Wi, 880 * sc, name='circ')
    s.word('طولُ الفجوةِ ثابت', X0 + 1050 * sc, Y0 + 805 * sc, size=17, color=DARK['sci'], anchor='tc', name='gl')
    card(s, 0.45, 4.6, 4.5, 1.15, 'لماذا يجبُ أن تبقى الفجوةُ بالطولِ نفسِه في كلِّ اختبار؟', size=19, bold=True, fill=YEL_L, line='F59E0B', name='q')
    irow(s, 0.45, 5.9, 4.5, 1.05, fl('balance_scale'), 'لتكونَ المقارنةُ عادلة: لا يتغيّرُ إلا نوعُ المادة.', 'a', size=17, fill=GREEN_L, ic=0.6)
    s.fx(F('hl', 'fade', sound='pop'), F('pen', 'bounce', 'with'), F('q', 'zoom', sound='question'), F('a', 'rise', sound='correct'))
    s.notes('يكتب كل تلميذ توقعه أمام كل مادة في عمود «توقّعي» فقط (✓ يضيء / ✗ لا يضيء). ويثبّت فني الدائرة الطرفين على علامتي بطاقة الاختبار. '
            'نسأل: لماذا يجب أن تبقى الفجوة بالطول نفسه؟ (لتكون المقارنة عادلة، فلا يتغير إلا نوع المادة).')


def s20(D):
    s = page(D, 'نختبرُ ونسجّل', 'sci', 'high_voltage', label='نستكشف')
    steps = [('light_bulb', 'نتأكّدُ أولًا أنّ المصباحَ يضيءُ عندما يتلامسُ الطرفانِ الحرّان.'),
             ('repeat_button', 'يختبرُ كلُّ عضوٍ مادةً واحدةً على الأقلّ، بالدَّور.'),
             ('paperclip', 'نضعُ المادةَ بين العلامتين، ويلمسُها الطرفانِ جيدًا.'),
             ('memo', 'نسجّلُ ✓ إذا أضاء المصباح، و✗ إذا لم يضئ.'),
             ('counterclockwise_arrows_button', 'إذا اختلفنا… نعيدُ الاختبار.')]
    for i, (ic, t) in enumerate(steps):
        y = 1.4 + i * 1.1
        irow(s, 5.15, y, 7.65, 0.95, fl(ic), t, f's{i}', size=20, ic=0.64)
        s.num(i + 1, 5.15, y + 0.475, d=0.55, name=f'n{i}')
    with s.group('adv'):
        s.box(0.5, 1.4, 4.25, 2.65, fill=TINT['gen'])
        s.pic(fl('rocket'), 3.85, 1.52, 0.7, 0.7)
        s.text(0.65, 1.5, 3.2, 0.6, 'للفرقِ المتقدّمة', size=20, bold=True, color=DARK['gen'], anchor='m')
        s.text(0.65, 2.15, 3.95, 1.0, 'اختبروا الممحاة، والمفتاحَ المعدني، وقطعةَ القماش… وتوقّعوا قبلَ الاختبار!', size=17, line=1.1)
        for j, k in enumerate(['eraser', 'key', 'cloth']):
            iw, ih = fit(MAT[k][0], 1.0, 0.6); s.pic(MAT[k][0], 0.75 + j * 1.3 + (1.0 - iw) / 2, 3.25 + (0.65 - ih) / 2, iw, ih)
    irow(s, 0.5, 4.3, 4.25, 0.9, fl('warning'), 'نمسكُ السلكَ من غطائِه.', 'safe', size=19, fill=YEL_L, ic=0.6)
    s.bubble(0.5, 5.5, 4.25, 1.4, ['هل يلمسُ طرفا السلكِ المادةَ جيدًا؟', 'هل وافقتِ النتيجةُ توقّعَك؟'], size=17, tail='up', name='tq')
    s.fx(*sum([[F(f's{i}', 'rise', sound='pop' if i == 0 else None), F(f'n{i}', 'zoom', 'with', delay=150)] for i in range(5)], []),
         F('safe', 'zoom', sound='bell'), F('adv', 'rise', sound='sparkle'), F('tq', 'zoom', sound='question'))
    s.notes('نشغّل المؤقت ونذكّر بقاعدة السلامة. يتأكد الفريق أولًا أن المصباح يضيء عندما يتلامس الطرفان الحرّان، ثم يختبر كل عضو مادة بالدور ويسجل ✓ أو ✗. '
            'نتجول ونسأل ولا نعطي الإجابة: هل يلمس طرفا السلك المادة جيدًا؟ لماذا أضاء مع ورق الألمنيوم ولم يضئ مع الورقة؟ هل وافقت النتيجة توقعك؟ '
            'تنبيه للقلم الخشبي: نجعل الطرفين يلمسان الخشب لا رأس الرصاص.')


def s21(D):
    s = page(D, 'المختبرُ الافتراضي', 'sci', 'desktop_computer', label='نتحقّقُ معًا')
    X0, Y0, Wi = 0.3, 1.55, 7.65; sc = Wi / 1400
    s.pic(art('circuit_open'), X0, Y0, Wi, 880 * sc, name='circ')
    glow(s, X0, Y0, sc)
    gx, gy = X0 + 1050 * sc, Y0 + 675 * sc
    s.pic(fl('cross_mark'), X0 + 850 * sc, Y0 + 40 * sc, 0.85, 0.85, name='bx')
    order = ['clip', 'paper', 'foil', 'ruler', 'pencil', 'key', 'eraser', 'cloth']
    trig = []
    for i, k in enumerate(order):
        c, r = divmod(i, 4)
        px, py, pw, ph = (10.6 if c == 0 else 8.25), 1.42 + r * 1.4, 2.2, 1.3
        s.box(px, py, pw, ph, fill=WHITE, r=0.2, name=f'pl{i}')
        s.text(px + 0.05, py + ph - 0.4, pw - 0.1, 0.36, MAT[k][1], size=14, bold=True, align='c', anchor='m', name=f'lb{i}')
        path = lab('paper_l') if k == 'paper' else MAT[k][0]
        iw0, ih0 = Image.open(path).size
        tw = 1.38 if iw0 / ih0 > 2 else 1.15
        iw, ih = fit(path, tw, 0.86)
        hx, hy = px + pw / 2, py + 0.1 + 0.86 / 2
        s.pic(path, hx - iw / 2, hy - ih / 2, iw, ih, name=f'm{i}')
        badge(s, MAT[k][2], px + 0.25, py + 0.25, d=0.42, name=f'bd{i}')
        dx, dy = (gx - hx) / W, (gy - hy) / H
        go, back = [(0, 0), (dx, dy)], [(dx, dy), (0, 0)]
        if MAT[k][2]:
            trig.append((f'm{i}', [F(f'm{i}', 'path', pts=go, dur=900), F('glow', 'fade', 'after', dur=300, sound='light_on'),
                                   F(f'bd{i}', 'zoom', 'with', delay=300, sound='ding'), F('glow', 'fade_out', 'after', delay=1000, dur=400),
                                   F(f'm{i}', 'path', 'with', delay=1000, pts=back, dur=900)]))
        else:
            trig.append((f'm{i}', [F(f'm{i}', 'path', pts=go, dur=900), F('bx', 'zoom', 'after', sound='nope'),
                                   F(f'bd{i}', 'zoom', 'with', delay=300), F('bx', 'fade_out', 'after', delay=800, dur=300),
                                   F(f'm{i}', 'path', 'with', delay=800, pts=back, dur=900)]))
    t = s.word('اضغطْ على المادة… وراقبِ المصباح!', 7.7, 6.45, size=20, color=DARK['sci'], name='ht')
    s.pic(fl('index_pointing_up'), (t.left / 914400 - 0.62) if t is not None else 1.0, 6.38, 0.55, 0.55, name='hint')
    for on, effs in trig: s.trig(on, *effs)
    s.fx(F('hint', 'teeter', 'with', repeat='loop', delay=600))
    s.notes('بعد أن تختبر المجموعات موادها، نتحقق معًا: تقول كل مجموعة نتيجتها، ثم ننقر على المادة نفسها في الشريحة (انقر على صورة المادة تمامًا، لا على الخلفية) '
            'فتنتقل إلى الفجوة: يضيء المصباح مع الموصل، ولا يضيء مع العازل، وتظهر ✓ أو ✗ على بطاقتها.')


def s22(D):
    s = page(D, 'أنا أنفّذ: إشاراتُ العدّ', 'math', 'abacus', label='الرياضيات')
    s.word('نتائجُ مجموعةٍ (مثال)', 4.6, 1.35, size=19, color=DARK['math'], name='dt')
    order = ['clip', 'foil', 'key', 'paper', 'ruler', 'pencil', 'eraser', 'cloth']
    for i, k in enumerate(order):
        c, r = divmod(i, 4)
        x, y = (2.6 if c == 0 else 0.5), 1.9 + r * 1.25
        tile(s, x, y, 1.95, 1.13, k, f'k{i}', size=13, mh=0.55)
        badge(s, MAT[k][2], x + 0.2, y + 0.2, d=0.38, name=f'kb{i}')
    X1 = 12.8; widths = [2.55, 3.65, 1.6]; heads = ['النتيجة', 'إشاراتُ العدّ', 'العدد']
    x = X1; xs = []
    for j, w in enumerate(widths):
        x -= w; xs.append(x)
        b = s.box(x, 1.55, w, 0.7, fill=SUB['math'][0], r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line=WHITE, lw=1.5)
        s.text(0, 0, 0, 0, heads[j], size=18, bold=True, align='c', anchor='m', box=b, color=WHITE)
        for r in range(2):
            s.box(x, 2.25 + r * 1.5, w, 1.5, fill=WHITE, r=0.0, shape=MSO_SHAPE.RECTANGLE, shadow=False, line='CBD5E1', lw=1.2)
    s.pic(lab('glow'), xs[0] + 1.75, 2.35, 0.7, 0.58, name='gi')
    s.text(xs[0] + 0.05, 2.25, 1.75, 1.5, 'أضاء المصباح', size=18, bold=True, anchor='m', align='c', name='r1')
    s.pic(art('nouri_sleep'), xs[0] + 1.85, 3.83, h=0.95, name='si')
    s.text(xs[0] + 0.05, 3.75, 1.75, 1.5, 'لم يضئ', size=18, bold=True, anchor='m', align='c', name='r2')
    cx = xs[1] + widths[1] / 2
    t1 = tally(s, cx, 3.0, 3, name='a'); t2 = tally(s, cx, 4.5, 5, name='b')
    s.word('3', xs[2] + 0.8, 3.0, size=44, color=DARK['math'], anchor='cc', name='n1')
    s.word('5', xs[2] + 0.8, 4.5, size=44, color=DARK['math'], anchor='cc', name='n2')
    irow(s, 5.0, 5.55, 7.8, 1.35, fl('abacus'), [[('كلُّ خطٍّ = مادةٌ واحدة.', {'b': True})], 'الخطُّ الخامسُ نرسمُه مائلًا فوقَ الأربعة، فتصبحُ حزمةً من 5.'],
         'rule', size=19, fill=TINT['math'], ic=0.75)
    e = []
    for j, nm in enumerate(t1):
        e += [F(f'k{j}', 'pulse', 'click' if j == 0 else 'after', scale=1.08), F(nm, 'wipe', 'with', frm='top', dur=250, sound='tick')]
    e += [F('n1', 'zoom', 'after', sound='ding')]
    for j, nm in enumerate(t2):
        if j < 4:
            e += [F(f'k{3 + j}', 'pulse', 'click' if j == 0 else 'after', scale=1.08), F(nm, 'wipe', 'with', frm='top', dur=250, sound='tick')]
        else:
            e += [F('k7', 'pulse', 'after', scale=1.08), F(nm, 'wipe', 'with', frm='left', dur=400, sound='pizz')]
    e += [F('n2', 'zoom', 'after', sound='ding'), F('rule', 'rise')]
    s.fx(*e)
    s.notes('أنا أنفّذ: نعدّ نتائج مجموعة (مثال) أمامهم بصوت مسموع: مع كل مادة أضاء معها المصباح نرسم خطًّا: واحد، اثنان، ثلاثة؛ ثلاث مواد. '
            'ثم المواد التي لم يضئ معها: أربعة خطوط، والخامس نرسمه مائلًا فوق الأربعة: خمس مواد. (هذه بيانات مثال وليست نتائج تلاميذ).')


def s23(D):
    s = page(D, 'نحنُ ننفّذ: نرسمُ الأعمدة', 'math', 'bar_chart', label='الرياضيات')
    base, unit, xa, xb = 6.3, 0.7, 5.55, 12.1
    for k in range(1, 7):
        y = base - k * unit
        ln(s, xa, y, xb, y, color='E2E8F0', w=1.2)
        s.text(xb + 0.05, y - 0.2, 0.45, 0.4, str(k), size=15, bold=True, align='c', anchor='m', color=SLATE)
    ln(s, xa, base, xb, base, color=INK, w=2.5); ln(s, xb, base, xb, base - 6.4 * unit, color=INK, w=2.5)
    s.text(xb + 0.05, base - 0.2, 0.45, 0.4, '0', size=15, bold=True, align='c', anchor='m', color=SLATE)
    s.word('عددُ الموادّ', 12.75, 1.25, size=16, color=SLATE, name='ax')
    bars = [(10.35, 3, '22C55E', 'أضاء المصباح'), (7.45, 5, 'A3AEC2', 'لم يضئ')]
    names = []
    for bi, (cx, n, col, lbl) in enumerate(bars):
        for k in range(n):
            nm = f'c{bi}_{k}'; names.append(nm)
            s.box(cx - 0.8, base - (k + 1) * unit + 0.04, 1.6, unit - 0.08, fill=col, r=0.06, shadow=False, line=WHITE, lw=1, name=nm)
        s.text(cx - 1.3, base + 0.08, 2.6, 0.45, lbl, size=18, bold=True, align='c', name=f'lb{bi}')
    qs = [('كم مادةً أضاء معها المصباح؟', '3'), ('كم مادةً لم يضئ معها؟', '5'), ('أيُّ العمودينِ أطول؟', 'لم يضئ'), ('كم مادةً اختبرنا كلَّها؟', '8')]
    e = []
    for bi, n in ((0, 3), (1, 5)):
        e += [F(f'c{bi}_{k}', 'wipe', 'click' if k == 0 else 'after', frm='bottom', dur=220, sound='pop') for k in range(n)]
    for i, (q, a) in enumerate(qs):
        y = 1.45 + i * 1.3
        irow(s, 0.5, y, 4.6, 1.1, fl('red_question_mark'), q, f'q{i}', size=17, ic=0.5)
        card(s, 0.55, y + 0.25, 0.95, 0.6, a, size=17 if len(a) > 2 else 22, bold=True, fill=GREEN, color=WHITE, align='c', name=f'a{i}', p=0.04, shadow=False)
        e += [F(f'q{i}', 'rise'), F(f'a{i}', 'zoom', sound='correct' if i == 3 else 'ding')]
    s.fx(*e)
    s.notes('نحن ننفّذ: نلوّن معهم مربعًا لكل مادة: عمود «أضاء» ثلاثة مربعات، وعمود «لم يضئ» خمسة. يعدّ التلاميذ بصوت عالٍ مع ظهور كل مربع. '
            'ثم نسأل الأسئلة الأربعة ونظهر الإجابة بعد أن يجيبوا: 3، 5، عمود «لم يضئ»، 3 + 5 = 8.')


def s24(D):
    s = page(D, 'أنتَ تنفّذ: مثّلْ نتائجَ مجموعتِك', 'math', 'writing_hand', label='الرياضيات', size=34)
    steps = [('memo', 'عُدَّ ✓ و✗ في جدولِ نتائجِك.'), ('pencil', 'ارسمْ إشاراتِ العدّ.'), ('crayon', 'لوّنْ مربعًا لكلِّ مادةٍ لترسمَ العمودين.'),
             ('writing_hand', 'أكملِ الجملة:')]
    for i, (ic, t) in enumerate(steps):
        y = 1.4 + i * 1.0
        irow(s, 5.3, y, 7.5, 0.85, fl(ic), t, f's{i}', size=21, ic=0.58)
        s.num(i + 1, 5.3, y + 0.425, d=0.5, name=f'n{i}')
    card(s, 5.3, 5.3, 7.5, 1.45, 'أضاء المصباحُ معَ …… موادّ، ولم يضئ معَ …… موادّ، والفرقُ …… .', size=22, bold=True, fill=YEL_L, line='F59E0B', name='frame', align='c')
    with s.group('grid'):
        s.box(0.5, 1.4, 4.5, 4.15, fill=WHITE)
        for bi, cx in enumerate((3.55, 1.95)):
            for k in range(6):
                s.box(cx - 0.55, 4.75 - (k + 1) * 0.52, 1.1, 0.48, fill=WHITE, r=0.04, shadow=False, line='94A3B8', lw=1.5)
        s.text(3.0, 4.8, 1.1, 0.5, 'أضاء', size=16, bold=True, align='c')
        s.text(1.4, 4.8, 1.1, 0.5, 'لم يضئ', size=16, bold=True, align='c')
    irow(s, 0.5, 5.75, 2.2, 1.15, fl('raised_hand'), [[('دعم', {'b': True})], [('شبكةٌ جاهزة', {'s': 14})]], 'sup', size=16, fill=TINT['math'], ic=0.45)
    irow(s, 2.8, 5.75, 2.2, 1.15, fl('rocket'), [[('إثراء', {'b': True})], [('أضفِ الموادَّ الإضافية', {'s': 14})]], 'enr', size=16, fill=TINT['gen'], ic=0.45)
    s.fx(*[F(f's{i}', 'rise', sound='pop' if i == 0 else None) for i in range(4)], F('frame', 'zoom', 'after'))
    s.notes('أنت تنفّذ: يمثّل كل تلميذ نتائج مجموعته في ورقته. دعم: شبكة أعمدة مرسومة بعناوينها. إثراء: يضيف نتائج المواد الإضافية ويعيد رسم العمودين. '
            'نتجول ونسأل: كم مربعًا لوّنت؟ هل يساوي عدد الخطوط في إشارات العدّ؟')


SORT = ['paper', 'clip', 'ruler', 'foil', 'pencil', 'eraser', 'key', 'cloth']


def boards(s):
    for nm, x, fill, line_, txt, col in (('bR', 6.8, GREEN_L, GREEN, 'أضاء المصباح', '15803D'), ('bL', 0.6, 'F1F5F9', GREY, 'لم يضئ', '475569')):
        s.box(x, 1.4, 5.95, 3.45, fill=fill, line=line_, lw=3, name=nm)
        s.text(x + 0.2, 1.45, 4.6, 0.6, txt, size=24, bold=True, color=col, name=nm + 't')
    s.pic(lab('glow'), 12.0, 1.42, 0.68, 0.57, name='gI'); s.pic(art('nouri_sleep'), 6.0, 1.45, h=0.6, name='sI')


def s25(D):
    s = page(D, 'نحنُ ننفّذ: نكوّنُ الاستنتاج', 'sci', 'thinking_face', label='التفسير')
    boards(s)
    rots = [4, -3, 2, -4, 3, -2, 4, -3]
    for i, k in enumerate(SORT):
        g = tile(s, 12.75 - 1.45 - i * 1.52, 5.35, 1.45, 1.3, k, f'!!m{k}', size=12, mh=0.62)
        g.rotation = rots[i]
    s.notes('نرسم على السبورة عمودين: «أضاء المصباح» و«لم يضئ»، ويضع كل فريق بطاقات مواده تحت العمود المناسب (ننقر للشريحة التالية لنرى الفرز).')


def s26(D):
    s = page(D, 'نحنُ ننفّذ: نكوّنُ الاستنتاج', 'sci', 'thinking_face', label='التفسير', trans='morph', tdur=1000, tsound='sweep')
    boards(s)
    cond = [k for k in SORT if MAT[k][2]]; ins = [k for k in SORT if not MAT[k][2]]
    for i, k in enumerate(cond): tile(s, 11.2 - i * 1.55, 2.15, 1.45, 1.3, k, f'!!m{k}', size=12, mh=0.62)
    for i, k in enumerate(ins):
        r, c = divmod(i, 3)
        tile(s, 4.95 - c * 1.55 - (0.78 if r else 0), 2.1 + r * 1.38, 1.45, 1.3, k, f'!!m{k}', size=12, mh=0.62)
    card(s, 7.3, 3.62, 4.95, 1.0, [[('كلُّها معادن!', {'b': True, 's': 24, 'c': '15803D'})]], fill=WHITE, line=GREEN, name='a1', align='c', shadow=False)
    s.pic(fl('nut_and_bolt'), 11.4, 3.7, 0.8, 0.8, name='nb')
    irow(s, 6.8, 5.1, 5.95, 0.95, fl('red_question_mark'), 'ما الذي تشتركُ فيه الموادُّ التي أضاء معها المصباح؟', 'q1', size=18, ic=0.5)
    irow(s, 0.6, 5.1, 5.95, 0.95, fl('red_question_mark'), 'ومن أيِّ شيءٍ صُنعتِ الموادُّ الأخرى؟', 'q2', size=18, ic=0.5)
    card(s, 0.6, 6.15, 5.95, 0.82, 'ورق، وبلاستيك، وخشب، ومطاط، وقماش… ليستْ معادن.', size=17, bold=True, fill=WHITE, line=GREY, name='a2', align='c')
    s.fx(F('q1', 'rise', sound='question'), F('a1', 'zoom', sound='correct'), F('nb', 'spin_in', 'with'), F('q2', 'rise', sound='question'), F('a2', 'zoom', sound='ding'))
    s.notes('نسأل: ما الذي تشترك فيه المواد التي أضاء معها المصباح؟ (كلها معادن). ومن أي شيء صُنعت المواد الأخرى؟ (ليست معادن: ورق، بلاستيك، خشب، مطاط، قماش). '
            'نُظهر كل إجابة بعد أن يقولها التلاميذ.')


def s27(D):
    s = page(D, 'لغزٌ صغير!', 'sci', 'face_with_monocle', label='التفسير')
    for nm, k, x, ok, txt in (('f', 'foil', 7.35, True, 'ورقُ ألمنيوم: أضاء'), ('p', 'paper_l', 1.85, False, 'ورقة: لم يضئ')):
        with s.group(nm):
            s.box(x, 1.45, 4.15, 2.75, fill=WHITE, line=GREEN if ok else RED, lw=4)
            path = lab(k); iw, ih = fit(path, 2.4, 1.7)
            s.pic(path, x + (4.15 - iw) / 2, 1.6 + (1.75 - ih) / 2, iw, ih)
            s.text(x + 0.2, 3.45, 3.75, 0.6, txt, size=22, bold=True, align='c', color='15803D' if ok else 'B91C1C')
        badge(s, ok, x + 0.35, 1.8, d=0.55, name=nm + 'b')
    card(s, 6.18, 2.42, 0.9, 0.8, '؟', size=34, bold=True, fill=YEL, align='c', name='vs', p=0.02, r=0.4)
    s.word('كلاهما ورق… فلماذا اختلفتِ النتيجة؟', 6.67, 4.45, size=32, color=DARK['sci'], anchor='tc', name='q', maxw=12)
    irow(s, 1.85, 5.65, 9.65, 1.15, fl('light_bulb'), [[('ورقُ الألمنيوم ', {}), ('معدنٌ رقيق', {'b': True, 'c': '15803D'}), ('، أمّا الورقةُ ', {}), ('فليستْ معدنًا', {'b': True, 'c': 'B91C1C'}), ('.', {})]],
         'ans', size=23, fill=GREEN_L, ic=0.75)
    s.fx(F('vs', 'pulse', 'with', scale=1.15, dur=600, repeat='loop'), F('q', 'zoom', sound='question'), F('ans', 'rise', sound='correct'))
    s.notes('نعالج المفهوم الخاطئ «ورق الألمنيوم ورق فلا يوصل»: كلاهما ورق… فلماذا اختلفت النتيجة؟ نترك التلاميذ يفكرون بالرجوع إلى جداولهم، ثم نُظهر التفسير.')


def s28(D):
    s = page(D, 'نكتبُ استنتاجَنا', 'sci', 'writing_hand', label='التفسير')
    with s.group('fr'):
        s.box(0.6, 1.45, 12.15, 2.6, fill=WHITE, line=SUB['sci'][0], lw=3)
        s.text(0.9, 1.6, 11.6, 2.3, [[('وجدنا أنّ ', {'b': True, 'c': DARK['sci']}), ('…………………………………', {'c': GREY})],
                                    [('والدليلُ ', {'b': True, 'c': DARK['sci']}), ('…………………………………', {'c': GREY})]], size=30, anchor='m', line=1.3, space=14)
    hints = [('light_bulb', 'ماذا حدثَ للمصباح؟'), ('nut_and_bolt', 'ما نوعُ المادة؟'), ('bar_chart', 'جدولُنا وعمودا الرسم')]
    for i, (ic, t) in enumerate(hints):
        irow(s, 12.75 - 3.9 - i * 4.125, 4.3, 3.9, 0.95, fl(ic), t, f'h{i}', size=19, fill=TINT['sci'], ic=0.6)
    s.mascot('nouri_think', 0.7, 5.25, h=1.75, name='nouri')
    s.bubble(2.35, 5.45, 10.4, 1.4, [[('من غيّرَ رأيَه بعدَ الاختبار؟ ولماذا؟', {'b': True})], [('نعودُ إلى توقّعاتِنا على السبورة.', {'s': 18, 'c': SLATE})]],
             size=23, tail='left', name='b')
    s.fx(*[F(f'h{i}', 'rise', sound='pop' if i == 0 else None) for i in range(3)], F('b', 'zoom', sound='question'))
    s.notes('نقدم إطار الجملة «وجدنا أن… والدليل…» ويكتبه كل فريق. ثم نعود إلى توقعات البداية: من غيّر رأيه بعد الاختبار؟ ولماذا؟ '
            'نشجع تعديل التوقع دون حرج: «العالِم يغيّر رأيه عندما يرى الدليل».')


def s29(D):
    s = page(D, 'أنا أنفّذ: موصلٌ أم عازل؟', 'sci', 'high_voltage', label='المفاهيم')
    panels = [('pC', 6.8, GREEN_L, GREEN, 'المادةُ الموصلة', '15803D', 'تسمحُ للتيارِ الكهربائيِّ بالمرورِ فيها، فتكتملُ الدائرةُ ويضيءُ المصباح.',
               'مثل المعادن: النحاس، والحديد، والألمنيوم.', [fl('coin'), lab('nail'), lab('foil'), lab('clip')], 'clip', 'التيارُ يمرّ'),
              ('pI', 0.6, RED_L, 'F43F5E', 'المادةُ العازلة', 'BE123C', 'لا تسمحُ للتيارِ الكهربائيِّ بالمرورِ فيها، فتبقى الدائرةُ مفتوحة.',
               'مثل البلاستيك، والخشب، والورق، والمطاط.', [lab('ruler'), lab('stick'), lab('paper_l'), lab('eraser')], 'eraser', 'التيارُ يتوقّف')]
    for nm, x, fill, line_, head, hc, d1, d2, ims, blk, lbl in panels:
        w = 5.95
        with s.group(nm):
            s.box(x, 1.4, w, 5.55, fill=fill, line=line_, lw=3)
            s.word(head, x + w - 0.25, 1.5, size=30, color=hc)
            s.text(x + 0.25, 2.2, w - 0.5, 1.05, d1, size=20, line=1.12)
            for j, p in enumerate(ims):
                iw, ih = fit(p, 1.1, 0.7); s.pic(p, x + w - 0.35 - (j + 1) * 1.3 + (1.1 - iw) / 2, 3.35 + (0.75 - ih) / 2, iw, ih)
            s.text(x + 0.25, 4.15, w - 0.5, 0.55, d2, size=18, bold=True, color=hc)
            s.box(x + 0.35, 5.95, w - 0.7, 0.2, fill='334155', r=0.1, shadow=False)
            iw, ih = fit(lab(blk), 1.2, 0.62); s.pic(lab(blk), x + w / 2 - iw / 2, 6.05 - ih / 2, iw, ih)
            s.text(x + 0.25, 5.05, w - 0.5, 0.45, lbl, size=17, bold=True, color=hc, align='c')
    dots = []
    for k in range(3):
        s.box(6.8 + 0.4, 5.93, 0.24, 0.24, fill='FFD43B', line='F59E0B', lw=1.5, shape=MSO_SHAPE.OVAL, shadow=False, name=f'dc{k}')
        s.box(0.6 + 0.4, 5.93, 0.24, 0.24, fill='FFD43B', line='F59E0B', lw=1.5, shape=MSO_SHAPE.OVAL, shadow=False, name=f'di{k}')
    run = (5.95 - 0.8 - 0.24) / W
    stop = ((0.6 + 5.95 / 2 - 0.62) - (0.6 + 0.4 + 0.24)) / W
    e = [F('pC', 'rise', sound='correct')]
    e += sum([[F(f'dc{k}', 'appear', 'with'), F(f'dc{k}', 'path', 'with', pts=[(0, 0), (run, 0)], dur=2100, delay=k * 700, repeat='loop', ease='')] for k in range(3)], [])
    e += [F('pI', 'rise', sound='boing')]
    e += sum([[F(f'di{k}', 'appear', 'with'), F(f'di{k}', 'path', 'with', pts=[(0, 0), (stop, 0), (0, 0)], dur=1500, delay=k * 500, repeat='loop', ease='')] for k in range(3)], [])
    s.fx(*e)
    s.notes('أنا أنفّذ: «المادة التي تسمح للتيار الكهربائي بالمرور فيها فتكمل الدائرة ويضيء المصباح تسمى مادة موصلة، مثل المعادن: النحاس والحديد والألمنيوم. '
            'والمادة التي لا تسمح للتيار بالمرور فتبقى الدائرة مفتوحة تسمى مادة عازلة، مثل البلاستيك والخشب والورق والمطاط». '
            'النقاط الصفراء تمثّل التيار: تمرّ عبر المشبك، وترتدّ عند الممحاة.')


def s30(D):
    s = page(D, 'لماذا يُغطّى السلكُ بالبلاستيك؟', 'sci', None, label='المفاهيم', size=34)
    X0, Y0, Wi = 4.75, 1.4, 8.0; sc = Wi / 1400
    s.pic(art('wire_cut'), X0, Y0, Wi, 440 * sc, name='wire')
    ln(s, 10.95, 4.1, X0 + 1035 * sc, Y0 + 260 * sc, color='C97A32', w=3, name='l1')
    card(s, 9.05, 4.1, 3.7, 1.05, [[('النحاسُ في الداخل', {'b': True, 'c': '9A4B10'})], 'موصلٌ يمرّرُ التيار.'], size=19, fill='FDECDC', line='C97A32', name='t1', align='c')
    ln(s, 6.85, 4.1, X0 + 430 * sc, Y0 + 280 * sc, color=RED, w=3, name='l2')
    card(s, 4.95, 4.1, 3.7, 1.05, [[('البلاستيكُ في الخارج', {'b': True, 'c': 'B91C1C'})], 'عازلٌ يحمينا من الصعق.'], size=19, fill=RED_L, line=RED, name='t2', align='c')
    with s.group('phet'):
        s.box(0.5, 1.4, 4.0, 3.75, fill=WHITE)
        s.pic(fl('laptop'), 1.85, 1.55, 1.3, 1.3)
        s.text(0.65, 2.9, 3.7, 1.15, [[('نجرّبُ في المحاكاة', {'b': True, 'c': DARK['sci']})], [('نضعُ ممحاةً في الفجوة… ونراقبُ التيار.', {'s': 16})]], size=20, align='c')
        b = s.box(1.0, 4.2, 3.0, 0.68, fill=SUB['sci'][0], r=0.34, shadow=False)
        s.text(0, 0, 0, 0, 'افتحِ المحاكاة ▶', size=18, bold=True, align='c', anchor='m', box=b, color=WHITE)
        b.click_action.hyperlink.address = 'https://phet.colorado.edu/ar/simulations/circuit-construction-kit-dc'
    with s.group('mis'):
        s.box(0.5, 5.45, 12.25, 1.5, fill=WHITE)
        s.pic(fl('cross_mark'), 11.95, 5.85, 0.65, 0.65)
        s.text(6.75, 5.5, 5.1, 1.4, 'ليستْ كلُّ الموادِّ الصلبةِ موصلة.', size=21, bold=True, anchor='m', color='B91C1C')
        s.pic(fl('check_mark_button'), 5.85, 5.85, 0.65, 0.65)
        s.text(0.65, 5.5, 5.1, 1.4, 'المهمُّ نوعُ المادة… لا شكلُها ولا سُمكُها.', size=21, bold=True, anchor='m', color='15803D')
    s.fx(F('t1', 'zoom', sound='pop'), F('l1', 'fade', 'with'), F('t2', 'zoom', sound='pop'), F('l2', 'fade', 'with'), F('mis', 'rise', sound='ding'))
    s.notes('نعرض السلك المقطوع: النحاس في الداخل موصل يمرّر التيار، والبلاستيك في الخارج عازل يحمينا من الصعق. '
            'ونعرض في محاكاة PhET (رابط الزر) توقّف التيار عند وضع ممحاة في الفجوة. ونصحح المفهوم الخاطئ: ليست كل المواد الصلبة موصلة؛ فالمهم نوع المادة لا شكلها ولا سمكها. '
            'البديل عند انقطاع الإنترنت: الدائرة الحقيقية والرسم على السبورة.')


def s31(D):
    s = page(D, 'لماذا يلبسُ الكهربائيُّ قفازاتٍ مطاطية؟', 'sci', None, label='مِهَنٌ حولَنا', size=32)
    s.pic(fl('woman_mechanic'), 11.1, 1.4, 1.6, 1.6, name='w'); s.pic(fl('man_mechanic'), 9.4, 1.4, 1.6, 1.6, name='m')
    s.pic(fl('gloves'), 11.35, 3.1, 1.1, 1.1, name='gl'); s.pic(fl('screwdriver'), 9.65, 3.1, 1.1, 1.1, name='sd')
    s.bubble(4.2, 1.5, 4.8, 1.15, 'ويستعملُ مفكًّا بمقبضٍ بلاستيكي… لماذا؟', size=20, tail='right', name='q')
    irow(s, 4.2, 2.95, 4.8, 1.35, fl('check_mark_button'), 'لأنّ المطاطَ والبلاستيكَ عازلان؛ فلا يمرُّ التيارُ إلى يدِه.', 'a', size=19, fill=GREEN_L, ic=0.55)
    s.mascot('nouri_eng', 0.8, 1.35, h=3.0, name='nouri')
    s.word('جدارُ الكلمات', 12.75, 4.55, size=22, color=DARK['sci'], name='wt')
    words = ['الدائرةُ المغلقة', 'الدائرةُ المفتوحة', 'الفجوة', 'المادةُ الموصلة', 'المادةُ العازلة', 'التيارُ الكهربائي', 'المفتاحُ الكهربائي', 'ترشيدُ الاستهلاك']
    fills = [('E6F8EC', '15803D'), ('FFECEC', 'B91C1C'), ('FFF6D5', 'A16207'), ('E6F8EC', '15803D'), ('FFECEC', 'B91C1C'), ('FFF6D5', 'A16207'), ('E6EFFF', '1D4ED8'), ('FFF1E3', 'C2410C')]
    for i, wd in enumerate(words):
        r, c = divmod(i, 4)
        card(s, 12.75 - 2.95 - c * 3.07, 5.15 + r * 0.92, 2.95, 0.78, wd, size=19, bold=True, fill=fills[i][0], color=fills[i][1], align='c', name=f'wd{i}', p=0.05)
    s.fx(F('q', 'zoom', sound='question'), F('a', 'rise', sound='correct'),
         *[F(f'wd{i}', 'zoom', 'click' if i == 0 else 'after', dur=250, sound='pop' if i == 0 else None) for i in range(8)])
    s.notes('نربط بالمهنة: الكهربائي (رجلًا كان أو امرأة) يلبس قفازات مطاطية ويستعمل مفكًّا بمقبض بلاستيكي؛ لماذا؟ (لأنهما عازلان). '
            'ثم نضيف المفردات إلى جدار الكلمات، ويكمل التلميذ في ورقته: «المشبك مادة …؛ لأن المصباح …».')


def plickers(D, sub, qparas, opts, good, notes, label, draw_q=None):
    s = page(D, 'سؤالٌ لكلِّ واحد!', sub, 'raised_hand', label=label)
    irow(s, 0.6, 1.35, 12.2, 1.35, fl('red_question_mark'), qparas, 'q', size=23, fill=TINT[sub], ic=0.7, bold=True)
    if draw_q: draw_q(s)
    letters = ['أ', 'ب', 'ج']
    for i, (kind, v, lbl) in enumerate(opts):
        x, y, w, h = 12.8 - 3.85 - i * 4.15, 2.95, 3.85, 3.95
        with s.group(f'o{i}'):
            s.box(x, y, w, h, fill=WHITE)
            s.box(x + w - 0.95, y + 0.18, 0.75, 0.75, fill=SUB[sub][0], shape=MSO_SHAPE.OVAL, shadow=False)
            s.word(letters[i], x + w - 0.575, y + 0.555, size=24, color=WHITE, anchor='cc')
            if kind == 'img':
                iw, ih = fit(lab(v), 2.6, 1.6); s.pic(lab(v), x + (w - iw) / 2, y + 1.05 + (1.7 - ih) / 2, iw, ih)
            else:
                s.word(v, x + w / 2, y + 1.9, size=80, color=INK, anchor='cc')
            s.text(x + 0.15, y + h - 0.95, w - 0.3, 0.75, lbl, size=22, bold=True, align='c', anchor='m')
        badge(s, i == good, x + 0.45, y + 0.45, d=0.6, name=f'b{i}')
    gx = 12.8 - 3.85 - good * 4.15
    s.box(gx - 0.08, 2.87, 4.01, 4.11, fill=None, line=GREEN, lw=7, r=0.28, shadow=False, name='ok')
    for i in range(3):
        if i == good: s.trig(f'o{i}', F('ok', 'zoom', sound='correct'), F(f'b{i}', 'zoom', 'with'), F(f'o{i}', 'pulse', 'after', scale=1.05))
        else: s.trig(f'o{i}', F(f'o{i}', 'teeter', sound='nope'), F(f'b{i}', 'zoom', 'with'))
    s.notes(notes)
    return s


def s32(D):
    plickers(D, 'sci', 'أيُّ هذه الأشياءِ يضيءُ معه المصباحُ إذا وضعناه في فجوةِ الدائرة؟',
             [('img', 'nail', 'مسمارٌ حديدي'), ('img', 'eraser', 'ممحاة'), ('img', 'stick', 'عودٌ خشبي')], 0,
             'تقويم الهدف 1 (أساسي) ببطاقات Plickers: يرفع كل تلميذ بطاقته، ونمسحها بالهاتف، ثم ننقر على الإجابة المختارة لنرى التغذية الراجعة. '
             'الإجابة: (أ) المسمار الحديدي. نصف العمل بدل المديح العام: «اخترتَ الممحاة؛ من أي مادة صُنعت؟ ارجع إلى جدولك». '
             'القرار: إذا أخطأ أكثر من خُمس الصف، نعيد اختبار مادتين أمامهم قبل الانتقال إلى التصميم.', 'تقويم • Plickers')


def s33(D):
    plickers(D, 'math', [[('في جدولِ مجموعة: أضاء ', {}), ('|||', {'b': True, 'c': '15803D'}), ('  ولم يضئ ', {}), ('||||', {'b': True, 'c': 'B91C1C'})],
                         'كم مادةً أضاء معها المصباح؟'],
             [('num', '3', 'ثلاث موادّ'), ('num', '4', 'أربع موادّ'), ('num', '7', 'سبع موادّ')], 0,
             'الرياضيات (أساسي) ببطاقات Plickers. الإجابة: (أ) 3؛ لأن عدد إشارات «أضاء» ثلاث. من اختار 7 جمع العمودين، ومن اختار 4 قرأ العمود الآخر.', 'تقويم • Plickers')


def s34(D):
    s = page(D, 'أسئلةُ التحدّي', 'gen', 'glowing_star', label='تقويم كتابي')
    cols = [('sci', 6.8, [('متوسط', 2, 'وضعتْ سلمى قطعةَ مطاطٍ في الفجوة فلم يضئ المصباح. لماذا؟ وماذا تضعُ بدلَها ليضيء؟'),
                          ('متقدّم', 3, 'لماذا تُصنعُ الأسلاكُ من النحاس، وتُغطّى بالبلاستيك؟')]),
            ('math', 0.6, [('متوسط', 2, 'من الرسمِ بالأعمدة: موادُّ موصلة 3، وموادُّ عازلة 5. بكم يزيدُ عددُ الموادِّ العازلة؟'),
                           ('متقدّم', 3, 'اختبرتْ مجموعةٌ أخرى 9 موادّ، أضاء المصباحُ معَ 4 منها. ارسمْ عموديها، واكتبْ جملةً تقارنُ نتيجتَها بنتيجةِ المجموعةِ الأولى.')])]
    e = []
    for sb, x, qs in cols:
        card(s, x, 1.4, 5.95, 0.7, SUB[sb][1], size=22, bold=True, fill=SUB[sb][0], color=WHITE, align='c', name=f'h{sb}', p=0.05)
        for i, (lvl, st, q) in enumerate(qs):
            y = 2.3 + i * 2.35
            with s.group(f'{sb}{i}'):
                s.box(x, y, 5.95, 2.2, fill=WHITE)
                for k in range(st): s.pic(fl('glowing_star'), x + 5.95 - 0.55 - k * 0.42, y + 0.15, 0.4, 0.4)
                s.text(x + 5.95 - 0.6 - st * 0.42 - 1.4, y + 0.1, 1.4, 0.5, lvl, size=16, bold=True, color=DARK[sb], anchor='m')
                s.text(x + 0.2, y + 0.6, 5.55, 1.55, q, size=19, line=1.1)
            e.append(F(f'{sb}{i}', 'rise', sound='pop'))
    s.fx(*e)
    s.notes('الأسئلة المتمايزة كتابيًا (يقرأ المعلم السؤال لمن يحتاج). الإجابات: العلوم متوسط: المطاط عازل فبقيت الدائرة مفتوحة؛ تضع مادة معدنية موصلة مثل المشبك. '
            'العلوم متقدم: النحاس موصل يمرّر التيار فتكتمل الدائرة، والبلاستيك عازل يمنع التيار من الوصول إلى أيدينا. '
            'الرياضيات متوسط: 5 − 3 = 2. الرياضيات متقدم: عمودان 4 و5؛ «وجدت 4 مواد موصلة والأولى 3، أي أكثر بمادة».')


SLIDES = [s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24, s25, s26, s27, s28, s29, s30, s31, s32, s33, s34]
