# Build the four lesson game pages from template.html + data-lN.js
import re, pathlib
here = pathlib.Path(__file__).parent
defs = (here.parent / 'src/01-defs.html').read_text()
tpl = (here / 'template.html').read_text()
L = {
 'l1': ('ابْنِ بَيْتَ الإِسْلامِ', 'الدَّرْسُ الأَوَّلُ: أَرْكانُ الإِسْلامِ', '#0f8b8d', '#e2f4f3', 'boy'),
 'l2': ('دَرْبُ الصَّلاةِ', 'الدَّرْسُ الثّاني: خُطُواتُ الصَّلاةِ', '#2f7fd1', '#e5f0fc', 'girl'),
 'l3': ('رِحْلَةٌ إِلى بَيْتِ اللهِ', 'الدَّرْسُ الثّالِثُ: آدابُ المَسْجِدِ', '#3a9d5d', '#e6f5eb', 'boy'),
 'l4': ('سَفيرُ الإِحْسانِ', 'الدَّرْسُ الرّابِعُ: الإِحْسانُ إِلى الجيرانِ', '#e2674f', '#fdebe6', 'girl'),
}
for k, (title, sub, c, cl, hero) in L.items():
    extra = here / f'extra-{k}.js'
    out = (tpl.replace('{{TITLE}}', title).replace('{{SUB}}', sub).replace('{{COLOR}}', c).replace('{{COLOR_L}}', cl)
              .replace('{{HERO}}', hero).replace('{{DEFS}}', defs)
              .replace('{{EXTRA}}', extra.read_text() if extra.exists() else '')
              .replace('{{DATA}}', (here / f'data-{k}.js').read_text().strip()))
    d = here / 'out' / k; d.mkdir(parents=True, exist_ok=True)
    (d / 'index.html').write_text(out)
print('built')
