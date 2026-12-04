# استيراد تسجيل سجاد: ملف لكل قسم (l1 l2 l3 l4 rv) بأي صيغة، والمقاطع بالترتيب مفصولة بسكوت ≥ 1.8 ث.
# ~/tts/.venv/bin/python import_recording.py <مجلد التسجيلات>   (أسماء الملفات تبدأ بـ l1 / l2 / l3 / l4 / rv)
# يقصّ عند السكوت، ينظّف الضجيج بـffmpeg (afftdn)، يوحّد العلوّ −16 LUFS، ويكتب ../audio/<id>.mp3 و ../audio/list.js.
import json, sys, glob, os, subprocess, pathlib, tempfile, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; OUT = here.parent / 'audio'; OUT.mkdir(exist_ok=True)
S = json.load(open(here / 'script.json')); SR = 44100
groups = {}
for x in S: groups.setdefault(x['id'].split('-')[0], []).append(x['id'])
def load(f):
    t = tempfile.mktemp(suffix='.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=70,afftdn=nf=-25', t], check=True)
    w, _ = sf.read(t, dtype='float32'); os.remove(t); return w
def split(w, min_sil=1.8, thr_db=-40):
    hop = int(.02 * SR); fr = np.lib.stride_tricks.sliding_window_view(w[: len(w) // hop * hop], hop)[::hop]
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9); loud = db > max(thr_db, db.max() - 38)
    segs, start, quiet = [], None, 0
    for i, l in enumerate(loud):
        if l:
            if start is None: start = i
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * .02 >= min_sil: segs.append((start, i - quiet + 1)); start, quiet = None, 0
    if start is not None: segs.append((start, len(loud)))
    return [w[max(0, (a - 8) * hop):min(len(w), (b + 12) * hop)] for a, b in segs if (b - a) * .02 > .4]
done = []
for g, ids in groups.items():
    fs = sorted(glob.glob(os.path.join(sys.argv[1], g + '*')))
    if not fs: print('لا ملف لـ', g); continue
    parts = [p for f in fs for p in split(load(f))]
    if len(parts) != len(ids):
        print(f'{g}: وجدت {len(parts)} مقطعاً والمتوقع {len(ids)}، راجع السكتات (لم أكتب شيئاً لهذا القسم)'); continue
    for i, p in zip(ids, parts):
        t = tempfile.mktemp(suffix='.wav'); sf.write(t, np.concatenate([np.zeros(int(.12 * SR), np.float32), p]), SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-af', 'acompressor=threshold=-20dB:ratio=2:attack=10:release=140,loudnorm=I=-16:TP=-1.5',
                        '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', str(OUT / (i + '.mp3'))], check=True); os.remove(t); done.append(i)
    print(g, 'ok', len(ids))
have = sorted(p.stem for p in OUT.glob('*.mp3'))
(OUT / 'list.js').write_text('window.AUDIO_IDS = ' + json.dumps(have) + ';\n')
print('list.js:', len(have), 'مقطعاً')
