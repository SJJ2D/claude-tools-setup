import sys; sys.path.insert(0, 'build')
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE
import anim
prs = Presentation(); prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
blank = prs.slide_layouts[6]
s1 = prs.slides.add_slide(blank)
p = s1.shapes.add_picture('assets/png/nouri_wave.png', Inches(1), Inches(1), height=Inches(3)); p.name = 'mascot'
b = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6), Inches(1), Inches(4), Inches(1.5)); b.name = 'card'; b.text_frame.text = 'مرحبا'
c = s1.shapes.add_shape(MSO_SHAPE.OVAL, Inches(6), Inches(4), Inches(1), Inches(1)); c.name = 'dot'
g = s1.shapes.add_picture('assets/png/fl/check_mark_button.png', Inches(9), Inches(4), height=Inches(1)); g.name = 'ok'
anim.apply_timing(prs, s1, [
  {'target': 'mascot', 'fx': 'bounce', 'start': 'after', 'sound': 'intro'},
  {'target': 'card', 'fx': 'zoom', 'start': 'after', 'sound': 'pop'},
  {'target': 'mascot', 'fx': 'teeter', 'start': 'click'},
  {'target': 'card', 'fx': 'pulse', 'start': 'with', 'repeat': 2},
  {'target': 'dot', 'fx': 'path', 'pts': [(0, 0), (0.2, -0.1), (0.3, 0)], 'start': 'click', 'sound': 'whoosh'},
  {'target': 'card', 'fx': 'fade_out', 'start': 'after'},
], triggers=[{'on': 'dot', 'effects': [{'target': 'ok', 'fx': 'zoom', 'sound': 'correct'}, {'target': 'ok', 'fx': 'spin', 'start': 'after'}]}])
s2 = prs.slides.add_slide(blank)
p2 = s2.shapes.add_picture('assets/png/nouri_wave.png', Inches(8), Inches(2), height=Inches(4)); p2.name = '!!mascot'
anim.set_transition(prs, s2, 'morph', 1200, sound='whoosh')
s3 = prs.slides.add_slide(blank)
p3 = s3.shapes.add_picture('assets/png/nouri_cheer.png', Inches(4), Inches(2), height=Inches(4)); p3.name = 'm3'
anim.set_transition(prs, s3, 'vortex', 1500, sound='sparkle')
anim.apply_timing(prs, s3, [{'target': 'm3', 'fx': 'pulse', 'start': 'with', 'repeat': 'loop'}])
s4 = prs.slides.add_slide(blank); anim.set_transition(prs, s4, 'push', 700, sound='pop')
prs.save('qa/test_anim.pptx'); print('saved')
