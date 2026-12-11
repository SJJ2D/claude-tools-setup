# python3 make_pptx.py <shotsDir> <out.pptx> : نسخة PPTX من صور السلايدات (للعرض؛ التعديل من deck.html)
import sys, glob
from pptx import Presentation
from pptx.util import Mm
prs = Presentation(); prs.slide_width, prs.slide_height = Mm(297), Mm(210)
for f in sorted(glob.glob(sys.argv[1] + "/s*.png")):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    s.shapes.add_picture(f, 0, 0, prs.slide_width, prs.slide_height)
prs.save(sys.argv[2])
