# يحوّل script.json إلى مقاطع جاهزة لـChatterbox: وقف بالسكون قبل كل علامة ترقيم ثم تقسيم ودمج المقاطع القصيرة.
import json, re, sys, unicodedata, pathlib
sys.path.insert(0, '/home/user/claude-tools-setup/skills/arabic-voiceover/scripts')
from prep_text import strip_last, sentences, normalize
here = pathlib.Path(__file__).parent
S = json.load(open(here / 'script.json'))
out = []
for c in S:
    t = normalize(unicodedata.normalize('NFC', c['text']), 'msa')
    t = re.sub(r'(\S+?)(\s*[،؛:.؟!…])', lambda m: strip_last(m.group(1)) + m.group(2), t)
    if not re.search(r'[.؟!…:]$', t): t = strip_last(t.split()[-1]).join(t.rsplit(t.split()[-1], 1)) if False else t
    ws = t.split(); ws[-1] = re.sub(r'([ء-ي])[ًٌٍَُِ]+([.؟!…:،]*)$', r'\1\2', ws[-1]); t = ' '.join(ws)
    out.append({'id': c['id'], 'text': t, 'chunks': sentences(t, 'chatterbox')})
json.dump(out, open(here / 'chunks.json', 'w'), ensure_ascii=False, indent=1)
n = sum(len(c['chunks']) for c in out); print(len(out), 'clips', n, 'chunks')
print(out[0]['chunks']); print(out[3]['text'])
