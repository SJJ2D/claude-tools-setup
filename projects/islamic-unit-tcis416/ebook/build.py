# يبني index.html من index.src.html بإدراج مكتبة رموز SVG من الكتيب
import re, pathlib
here = pathlib.Path(__file__).parent
defs = (here.parent / 'src' / '01-defs.html').read_text()
defs = re.sub(r'<pattern.*?</pattern>', '', defs, flags=re.S)
src = (here / 'index.src.html').read_text()
(here / 'index.html').write_text(src.replace('<!--DEFS-->', defs))
print('ok', len(src) + len(defs))
