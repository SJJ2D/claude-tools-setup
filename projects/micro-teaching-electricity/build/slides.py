# Build the pupil-facing micro-teaching deck (two passes: queue Baloo text images, render, rebuild).
import sys, os, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from common import *

MODS = [m for m in ('sec1', 'sec2', 'sec3') if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), m + '.py'))]


def build():
    D = Deck()
    for m in MODS:
        for f in importlib.import_module(m).SLIDES:
            f(D)
    return D


EXIT = {'fade_out', 'zoom_out', 'wipe_out', 'float_away'}


def make_static(D):
    """Print/PDF variant: each slide shows its final state (shapes that end hidden are removed, no animations)."""
    for s in D.slides:
        last = {}
        for e in s._fx + [x for t in s._trig for x in t['effects']]:
            last[e['target']] = e['fx']
        gone = {n for n, fx in last.items() if fx in EXIT and not n.startswith('tbar')}
        turn = {}
        for e in s._fx:  # levers and clock hands end where the clicks leave them
            if e['fx'] == 'rotate': turn[e['target']] = turn.get(e['target'], 0) + e['deg']
        for shp in list(s.sl.shapes):
            if shp.name in gone: shp._element.getparent().remove(shp._element)
            elif shp.name in turn: shp.rotation = (shp.rotation + turn[shp.name]) % 360
        s._fx, s._trig = [], []


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'qa/deck.pptx'
    D = build()
    if kit.render_pending():
        D = build()
        assert not kit.PENDING, 'text images still pending'
    if '--static' in sys.argv: make_static(D)
    D.finish(out)
    print('slides:', len(D.slides), '->', out)
