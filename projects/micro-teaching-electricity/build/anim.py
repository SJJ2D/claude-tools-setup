# PowerPoint animation / transition / sound injector for python-pptx slides.
# Effects are listed per slide as dicts; see apply_timing().
from lxml import etree
from pptx.opc.package import Part
from pptx.opc.packuri import PackURI

NS_P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
NS_MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006'
NS_P14 = 'http://schemas.microsoft.com/office/powerpoint/2010/main'
NS_P159 = 'http://schemas.microsoft.com/office/powerpoint/2015/09/main'
RT_AUDIO = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio'
DECL = f'xmlns:p="{NS_P}" xmlns:a="{NS_A}" xmlns:r="{NS_R}"'

_media = {}


def sound_rid(prs, slide, path):
    """Embed a WAV once per package and relate it from this slide; returns rId."""
    if path not in _media:
        name = 'snd_' + path.split('/')[-1]
        part = Part(PackURI('/ppt/media/' + name), 'audio/wav', prs.part.package, open(path, 'rb').read())
        _media[path] = part
    return slide.part.relate_to(_media[path], RT_AUDIO)


class _Ids:
    def __init__(self): self.n = 0
    def __call__(self): self.n += 1; return self.n


def _tgt(spid):
    return f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'


def _set_vis(ids, spid, val, delay=0):
    st = f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst>'
    return (f'<p:set><p:cBhvr><p:cTn id="{ids()}" dur="1" fill="hold">{st}</p:cTn>{_tgt(spid)}'
            f'<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:to><p:strVal val="{val}"/></p:to></p:set>')


def _fade(ids, spid, dur, out=False, delay=0):
    st = f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst>' if delay else ''
    return (f'<p:animEffect transition="{"out" if out else "in"}" filter="fade"><p:cBhvr>'
            f'<p:cTn id="{ids()}" dur="{dur}">{st}</p:cTn>{_tgt(spid)}</p:cBhvr></p:animEffect>')


def _anim(ids, spid, attr, keys, dur, delay=0, extra=''):
    """keys: list of (tm 0..100000, value str/float)."""
    tav = ''.join(
        f'<p:tav tm="{int(t)}"><p:val>' + (f'<p:fltVal val="{v}"/>' if isinstance(v, (int, float)) else f'<p:strVal val="{v}"/>') + '</p:val></p:tav>'
        for t, v in keys)
    st = f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst>' if delay else ''
    return (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="{ids()}" dur="{dur}" fill="hold"{extra}>{st}</p:cTn>'
            f'{_tgt(spid)}<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst>{tav}</p:tavLst></p:anim>')


def _rot(ids, spid, deg, dur, delay=0, extra=''):
    st = f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst>' if delay else ''
    return (f'<p:animRot by="{int(deg * 60000)}"><p:cBhvr><p:cTn id="{ids()}" dur="{dur}" fill="hold"{extra}>{st}</p:cTn>'
            f'{_tgt(spid)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>')


def _motion(ids, spid, pts, dur, extra=''):
    path = 'M ' + ' L '.join(f'{x:.4f} {y:.4f}' for x, y in pts) + ' E'
    return (f'<p:animMotion origin="layout" path="{path}" pathEditMode="relative" rAng="0" ptsTypes="{"A" * len(pts)}">'
            f'<p:cBhvr><p:cTn id="{ids()}" dur="{dur}" fill="hold"{extra}/>{_tgt(spid)}'
            f'<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:rCtr x="0" y="0"/></p:animMotion>')


def build_effect(ids, e, spid):
    """Return (presetID, presetClass, presetSubtype, behaviours_xml, duration_ms)."""
    k = e['fx']; d = e.get('dur')
    if k == 'appear':
        return 1, 'entr', 0, _set_vis(ids, spid, 'visible'), 1
    if k == 'fade':
        d = d or 500; return 10, 'entr', 0, _set_vis(ids, spid, 'visible') + _fade(ids, spid, d), d
    if k == 'zoom':  # pop in with a small overshoot
        d = d or 550; o = e.get('over', 1.12)
        keys = lambda v: [(0, 0), (70000, f'#{v}*{o}'), (100000, f'#{v}')]
        return 53, 'entr', 16, (_set_vis(ids, spid, 'visible') + _anim(ids, spid, 'ppt_w', keys('ppt_w'), d)
                                + _anim(ids, spid, 'ppt_h', keys('ppt_h'), d) + _fade(ids, spid, int(d * 0.5))), d
    if k == 'bounce':  # drop from above and bounce
        d = d or 1100; h = e.get('h', 0.22)
        ks = [(0, -h), (15000, -h * 0.88), (30000, -h * 0.52), (45000, 0), (53000, -h * 0.16), (60000, -h * 0.2),
              (67000, -h * 0.15), (75000, 0), (82000, -h * 0.05), (88000, -h * 0.06), (94000, -h * 0.02), (100000, 0)]
        keys = [(t, f'#ppt_y{v:+.4f}' if v else '#ppt_y') for t, v in ks]
        return 26, 'entr', 0, (_set_vis(ids, spid, 'visible') + _fade(ids, spid, 250) + _anim(ids, spid, 'ppt_y', keys, d)), d
    if k == 'rise':  # float up into place
        d = d or 700; dy = e.get('dy', 0.08)
        return 42, 'entr', 0, (_set_vis(ids, spid, 'visible') + _fade(ids, spid, d)
                               + _anim(ids, spid, 'ppt_y', [(0, f'#ppt_y+{dy}'), (100000, '#ppt_y')], d, extra=' decel="100000"')), d
    if k == 'fly':  # from right / left / top / bottom
        d = d or 650; side = e.get('from', 'right')
        sx = {'right': '1+#ppt_w/2', 'left': '0-#ppt_w/2'}.get(side, '#ppt_x')
        sy = {'top': '0-#ppt_h/2', 'bottom': '1+#ppt_h/2'}.get(side, '#ppt_y')
        sub = {'right': 2, 'left': 8, 'top': 1, 'bottom': 4}[side]
        return 2, 'entr', sub, (_set_vis(ids, spid, 'visible')
                                + _anim(ids, spid, 'ppt_x', [(0, sx), (100000, '#ppt_x')], d, extra=' decel="60000"')
                                + _anim(ids, spid, 'ppt_y', [(0, sy), (100000, '#ppt_y')], d, extra=' decel="60000"')), d
    if k == 'wipe':  # direction the reveal travels from: bottom/left/right/top
        d = d or 600; side = e.get('from', 'bottom')
        filt = {'bottom': 'wipe(up)', 'top': 'wipe(down)', 'left': 'wipe(right)', 'right': 'wipe(left)'}[side]
        sub = {'bottom': 4, 'top': 1, 'left': 8, 'right': 2}[side]
        return 22, 'entr', sub, (_set_vis(ids, spid, 'visible') +
                                 f'<p:animEffect transition="in" filter="{filt}"><p:cBhvr><p:cTn id="{ids()}" dur="{d}"/>{_tgt(spid)}</p:cBhvr></p:animEffect>'), d
    if k == 'spin_in':  # grow & turn
        d = d or 700
        return 31, 'entr', 0, (_set_vis(ids, spid, 'visible')
                               + _anim(ids, spid, 'ppt_w', [(0, 0), (100000, '#ppt_w')], d)
                               + _anim(ids, spid, 'ppt_h', [(0, 0), (100000, '#ppt_h')], d)
                               + _anim(ids, spid, 'style.rotation', [(0, -90.0), (100000, 0.0)], d)
                               + _fade(ids, spid, d)), d
    # ---- emphasis
    if k == 'pulse':
        d = d or 300; s = int(e.get('scale', 1.1) * 100000)
        return 6, 'emph', 0, (f'<p:animScale><p:cBhvr><p:cTn id="{ids()}" dur="{d}" autoRev="1" fill="hold"/>{_tgt(spid)}</p:cBhvr>'
                              f'<p:by x="{s}" y="{s}"/></p:animScale>'), 2 * d
    if k == 'teeter':
        d = 100; a = e.get('deg', 6)
        b = (_rot(ids, spid, a, d) + _rot(ids, spid, -2 * a, 2 * d, delay=d) + _rot(ids, spid, 2 * a, 2 * d, delay=3 * d)
             + _rot(ids, spid, -2 * a, 2 * d, delay=5 * d) + _rot(ids, spid, a, d, delay=7 * d))
        return 32, 'emph', 0, b, 8 * d
    if k == 'rotate':  # clock hands, levers (positive = clockwise)
        d = d or 600
        return 8, 'emph', 0, _rot(ids, spid, e['deg'], d, extra=e.get('ease', ' accel="20000" decel="40000"')), d
    if k == 'spin':
        d = d or 1000
        return 8, 'emph', 0, _rot(ids, spid, e.get('deg', 360), d), d
    # ---- exit
    if k == 'fade_out':
        d = d or 450; return 10, 'exit', 0, _fade(ids, spid, d, out=True) + _set_vis(ids, spid, 'hidden', delay=d - 1), d
    if k == 'zoom_out':
        d = d or 450
        return 53, 'exit', 16, (_anim(ids, spid, 'ppt_w', [(0, '#ppt_w'), (100000, 0)], d) + _anim(ids, spid, 'ppt_h', [(0, '#ppt_h'), (100000, 0)], d)
                                + _fade(ids, spid, d, out=True) + _set_vis(ids, spid, 'hidden', delay=d - 1)), d
    if k == 'wipe_out':
        d = d or 600; side = e.get('from', 'left')
        filt = {'bottom': 'wipe(up)', 'top': 'wipe(down)', 'left': 'wipe(right)', 'right': 'wipe(left)'}[side]
        sub = {'bottom': 4, 'top': 1, 'left': 8, 'right': 2}[side]
        return 22, 'exit', sub, (f'<p:animEffect transition="out" filter="{filt}"><p:cBhvr><p:cTn id="{ids()}" dur="{d}"/>{_tgt(spid)}</p:cBhvr></p:animEffect>'
                                 + _set_vis(ids, spid, 'hidden', delay=d - 1)), d
    if k == 'float_away':  # rise up & fade (balloon)
        d = d or 1800; dy = e.get('dy', 0.7)
        return 42, 'exit', 0, (_anim(ids, spid, 'ppt_y', [(0, '#ppt_y'), (100000, f'#ppt_y-{dy}')], d, extra=' accel="40000"')
                               + _anim(ids, spid, 'ppt_x', [(0, '#ppt_x'), (30000, '#ppt_x+0.015'), (65000, '#ppt_x-0.015'), (100000, '#ppt_x+0.01')], d)
                               + _fade(ids, spid, int(d * 0.35), out=True, delay=int(d * 0.65)) + _set_vis(ids, spid, 'hidden', delay=d - 1)), d
    # ---- motion path (pts relative to the shape's layout position, fractions of slide W/H)
    if k == 'path':
        d = d or 800
        return 0, 'path', 0, _motion(ids, spid, e['pts'], d, extra=e.get('ease', ' accel="30000" decel="50000"')), d
    raise ValueError(k)


def _effect_par(ids, e, spid, node, grp, sound_rid=None, sound_name=''):
    cid = ids()
    pid, pcls, psub, beh, d = build_effect(ids, e, spid)
    rep = ' repeatCount="indefinite"' if e.get('repeat') == 'loop' else (f' repeatCount="{int(e["repeat"] * 1000)}"' if e.get('repeat') else '')
    extra = ''
    snd = ''
    if sound_rid:
        snd = (f'<p:subTnLst><p:audio><p:cMediaNode showWhenStopped="0"><p:cTn id="{ids()}" display="0" masterRel="sameClick">'
               f'<p:stCondLst><p:cond delay="0"/></p:stCondLst>'
               f'<p:endCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:endCondLst></p:cTn>'
               f'<p:tgtEl><p:sndTgt r:embed="{sound_rid}" name="{sound_name}"/></p:tgtEl></p:cMediaNode></p:audio></p:subTnLst>')
    xml = (f'<p:par><p:cTn id="{cid}" presetID="{pid}" presetClass="{pcls}" presetSubtype="{psub}"{rep}{extra} fill="hold" grpId="{grp}" nodeType="{node}">'
           f'<p:stCondLst><p:cond delay="{e.get("delay", 0)}"/></p:stCondLst><p:childTnLst>{beh}</p:childTnLst>{snd}</p:cTn></p:par>')
    return xml, e.get('delay', 0) + d


def _groups(effects):
    """Split effects into click-groups -> sub-groups (with/after)."""
    groups = []
    for e in effects:
        st = e.get('start', 'click')
        if st == 'click' or not groups:
            groups.append({'auto': st != 'click', 'subs': [[e]]})
        elif st == 'with':
            groups[-1]['subs'][-1].append(e)
        else:  # after
            groups[-1]['subs'].append([e])
    return groups


def _seq_body(ids, groups, spids, sounds, grp_of, first_cond_extra=''):
    out = []
    for gi, g in enumerate(groups):
        gid = ids()
        cond = '<p:cond delay="indefinite"/>' + (first_cond_extra if (gi == 0 and g['auto']) else '')
        pars = []; t = 0; prev_end = 0
        for si, sub in enumerate(g['subs']):
            off = 0 if si == 0 else prev_end
            sid = ids(); effs = []; end = 0
            for ei, e in enumerate(sub):
                if si == 0 and ei == 0:
                    node = 'clickEffect' if not g['auto'] else ('afterEffect' if e.get('start') == 'after' else 'withEffect')
                else:
                    node = 'withEffect' if ei > 0 else 'afterEffect'
                spid = spids[e['target']]
                rid, nm = sounds.get(id(e), (None, ''))
                x, d = _effect_par(ids, e, spid, node, grp_of(e['target']), rid, nm)
                effs.append(x); end = max(end, d)
            prev_end = off + end
            pars.append(f'<p:par><p:cTn id="{sid}" fill="hold"><p:stCondLst><p:cond delay="{off}"/></p:stCondLst>'
                        f'<p:childTnLst>{"".join(effs)}</p:childTnLst></p:cTn></p:par>')
        out.append((gid, cond, pars))
    return out


def apply_timing(prs, slide, effects=(), triggers=(), snd_dir='assets/snd'):
    """effects: main sequence list of dicts {target, fx, start: click|with|after, delay, dur, sound, ...}
       triggers: list of {'on': shape_name, 'effects': [...]} interactive sequences."""
    if not effects and not triggers:
        return
    shapes = {s.name: s for s in slide.shapes}
    spids = {n: s.shape_id for n, s in shapes.items()}
    sounds = {}
    for e in list(effects) + [x for t in triggers for x in t['effects']]:
        if e['target'] not in spids:
            raise KeyError(f"no shape named {e['target']!r}")
        if e.get('sound'):
            p = f"{snd_dir}/{e['sound']}.wav"
            sounds[id(e)] = (sound_rid(prs, slide, p), e['sound'] + '.wav')
    grp_counter = {}; used = []
    def grp_of(name):
        if shapes[name]._element.tag != f'{{{NS_P}}}sp':
            return 0
        g = grp_counter.get(name, -1) + 1; grp_counter[name] = g; used.append((spids[name], g)); return g
    ids = _Ids(); root_id = ids(); main_id = ids()
    body = ''
    if effects:
        gs = _seq_body(ids, _groups(effects), spids, sounds, grp_of, first_cond_extra=f'<p:cond evt="onBegin" delay="0"><p:tn val="{main_id}"/></p:cond>')
        inner = ''.join(f'<p:par><p:cTn id="{gid}" fill="hold"><p:stCondLst>{cond}</p:stCondLst><p:childTnLst>{"".join(pars)}</p:childTnLst></p:cTn></p:par>'
                        for gid, cond, pars in gs)
        body += (f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="{main_id}" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{inner}</p:childTnLst></p:cTn>'
                 '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
                 '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>')
    for t in triggers:
        tid = ids(); trig = spids[t['on']]
        es = [dict(x) for x in t['effects']]
        for i, x in enumerate(es):
            x.setdefault('start', 'click' if i == 0 else 'after')
            sounds[id(x)] = sounds.get(id(t['effects'][i]), (None, ''))
        gs = _seq_body(ids, _groups(es), spids, sounds, grp_of)
        g0 = gs[0]
        inner = f'<p:par><p:cTn id="{g0[0]}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{"".join(g0[2])}</p:childTnLst></p:cTn></p:par>'
        body += (f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="{tid}" restart="whenNotActive" fill="hold" evtFilter="cancelBubble" nodeType="interactiveSeq">'
                 f'<p:stCondLst><p:cond evt="onClick" delay="0"><p:tgtEl><p:spTgt spid="{trig}"/></p:tgtEl></p:cond></p:stCondLst>'
                 f'<p:endSync evt="end" delay="0"><p:rtn val="all"/></p:endSync><p:childTnLst>{inner}</p:childTnLst></p:cTn>'
                 f'<p:nextCondLst><p:cond evt="onClick" delay="0"><p:tgtEl><p:spTgt spid="{trig}"/></p:tgtEl></p:cond></p:nextCondLst></p:seq>')
    # build list: text-bearing sp shapes only
    blds = [f'<p:bldP spid="{sp}" grpId="{g}" animBg="1"/>' for sp, g in used]
    bld = f'<p:bldLst>{"".join(blds)}</p:bldLst>' if blds else ''
    xml = (f'<p:timing {DECL}><p:tnLst><p:par><p:cTn id="{root_id}" dur="indefinite" restart="never" nodeType="tmRoot">'
           f'<p:childTnLst>{body}</p:childTnLst></p:cTn></p:par></p:tnLst>{bld}</p:timing>')
    node = etree.fromstring(xml)
    sld = slide._element
    old = sld.find(f'{{{NS_P}}}timing')
    if old is not None:
        sld.remove(old)
    # timing must follow transition (if any) and precede extLst
    ext = sld.find(f'{{{NS_P}}}extLst')
    if ext is not None:
        ext.addprevious(node)
    else:
        sld.append(node)


TRANS = {  # name -> (p:transition inner xml, needs p14?)
    'fade': ('<p:fade/>', None), 'push': ('<p:push dir="r"/>', None), 'wipe': ('<p:wipe dir="l"/>', None),
    'cover': ('<p:cover dir="r"/>', None), 'zoom': ('<p:zoom/>', None), 'split': ('<p:split orient="vert" dir="out"/>', None),
    'circle': ('<p:circle/>', None),
    'ripple': ('<p14:ripple/>', 'p14'), 'vortex': ('<p14:vortex dir="r"/>', 'p14'), 'glitter': ('<p14:glitter pattern="hexagon" dir="r"/>', 'p14'),
    'reveal': ('<p14:reveal thruBlk="0" dir="r"/>', 'p14'), 'flythrough': ('<p14:flythrough/>', 'p14'),
    'gallery': ('<p14:gallery dir="r"/>', 'p14'), 'conveyor': ('<p14:conveyor dir="r"/>', 'p14'),
    'pan': ('<p14:pan dir="u"/>', 'p14'), 'shred': ('<p14:shred pattern="strip" dir="in"/>', 'p14'),
    'morph': ('<p159:morph option="byObject"/>', 'p159'),
}


def set_transition(prs, slide, kind='fade', dur=700, sound=None, snd_dir='assets/snd'):
    inner, req = TRANS[kind]
    snd = ''
    if sound:
        rid = sound_rid(prs, slide, f'{snd_dir}/{sound}.wav')
        snd = f'<p:sndAc><p:stSnd><p:snd r:embed="{rid}" name="{sound}.wav"/></p:stSnd></p:sndAc>'
    spd = 'fast' if dur < 600 else ('med' if dur < 1000 else 'slow')
    if req is None:
        xml = f'<p:transition {DECL} spd="{spd}">{inner}{snd}</p:transition>'
    else:
        xml = (f'<mc:AlternateContent xmlns:mc="{NS_MC}" {DECL}>'
               f'<mc:Choice xmlns:p14="{NS_P14}" xmlns:p159="{NS_P159}" Requires="{req}">'
               f'<p:transition spd="{spd}" p14:dur="{dur}">{inner}{snd}</p:transition></mc:Choice>'
               f'<mc:Fallback><p:transition spd="{spd}"><p:fade/>{snd}</p:transition></mc:Fallback></mc:AlternateContent>')
    node = etree.fromstring(xml)
    sld = slide._element
    for old in sld.findall(f'{{{NS_P}}}transition') + sld.findall(f'{{{NS_MC}}}AlternateContent'):
        sld.remove(old)
    clr = sld.find(f'{{{NS_P}}}clrMapOvr')
    clr.addnext(node)
