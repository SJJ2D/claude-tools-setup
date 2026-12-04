# تجميع دفعي لكل مقاطع الكتيب (نفس منطق skills/arabic-voiceover/scripts/assemble_vo.py مع تحميل Whisper مرة واحدة).
# يكتب ../audio/<id>.mp3 و report.json؛ ويطبع المقاطع التي CER فيها > 0.08 في redo.txt لإعادة توليدها ببذرة أخرى.
import json, glob, os, sys, subprocess, tempfile, pathlib, numpy as np, librosa, soundfile as sf
src = open('/home/user/claude-tools-setup/skills/arabic-voiceover/scripts/assemble_vo.py').read()
helpers = src[src.index('def digits'):src.index('parts, timing, rep')]
SR = 24000; TMP = tempfile.mkdtemp()
from faster_whisper import WhisperModel
asr = WhisperModel('medium', device='cpu', compute_type='int8')
exec(helpers)
here = pathlib.Path(__file__).parent; RAW = here.parent.parent / 'build' / 'raw'; OUT = here.parent / 'audio'; OUT.mkdir(exist_ok=True)
TEMPO = 1.0  # للأطفال: بلا تسريع
clips = json.load(open(here / 'chunks.json')); rep = {}; redo = []
only = set(sys.argv[1:])
prev = json.load(open(here / 'report.json')) if (here / 'report.json').exists() else {}
for c in clips:
    if only and c['id'] not in only: rep[c['id']] = prev.get(c['id']); continue
    parts, r = [], []
    for i, s in enumerate(c['chunks']):
        best = None
        for f in sorted(glob.glob(f"{RAW}/{c['id']}/{i}_s*.wav")):
            w, _ = librosa.load(f, sr=SR); w, _ = librosa.effects.trim(w, top_db=38); ws = words(w)
            if not ws: continue
            w = w[:int(min(len(w) / SR, ws[-1][1] + .12) * SR)]; w = squeeze(w); ws = words(w)
            cc = cer(s['text'], ' '.join(x[2] for x in ws)); sc = -cc - 0.02 * len(w) / SR
            if best is None or sc > best[0]: best = (sc, f, w, cc, ws)
        if best is None: print('NO TAKE', c['id'], i); redo.append(f"{c['id']}:{i}"); continue
        _, f, w, cc, ws = best
        for k, hold in sorted(s.get('holds', []), reverse=True):
            if 0 < k < len(ws):
                cut = int((ws[k - 1][1] + ws[k][0]) / 2 * SR); w = np.concatenate([w[:cut], np.zeros(int(hold * SR), np.float32), w[cut:]])
        parts += [w, np.zeros(int(s['pause'] * SR), np.float32)]
        r.append({'i': i, 'take': os.path.basename(f), 'cer': round(cc, 3), 'heard': ' '.join(x[2] for x in ws)})
        if cc > .08: redo.append(f"{c['id']}:{i}")
    rep[c['id']] = r
    if not parts: continue
    raw = os.path.join(TMP, 'core.wav'); sf.write(raw, np.concatenate([np.zeros(int(.15 * SR), np.float32)] + parts[:-1]), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'aresample=44100,highpass=f=55,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2:attack=10:release=140,loudnorm=I=-16:TP=-1.5',
                    '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '56k', str(OUT / f"{c['id']}.mp3")], check=True)
    print(c['id'], [x['cer'] for x in r], flush=True)
json.dump(rep, open(here / 'report.json', 'w'), ensure_ascii=False, indent=1)
open(here / 'redo.txt', 'w').write('\n'.join(redo)); print('redo', len(redo))
