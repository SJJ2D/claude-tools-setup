# Score every candidate take (ASR CER, same normalisation as assemble_vo.py) + median F0, then pick per chunk:
# among takes within 0.025 CER of the chunk's best (and <= 0.05), the one whose F0 is closest to the overall median.
# usage: select_takes.py sents.json cand_dir out_dir   (cand_dir: <i>_s<seed>.wav ; out_dir gets one symlink per chunk)
import sys, json, glob, os, re, numpy as np, librosa, parselmouth, soundfile as sf, tempfile
from faster_whisper import WhisperModel
S = json.load(open(sys.argv[1], encoding='utf-8')); C, OUT = sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
asr = WhisperModel('medium', device='cpu', compute_type='int8'); TMP = tempfile.mkdtemp()

def norm(s):
    s = re.sub(r'[ً-ْٰـ]', '', s); s = re.sub(r'(ون|ان)(?=\s|$)', 'ين', s)
    s = re.sub('[إأآ]', 'ا', s).replace('ة', 'ه').replace('ى', 'ي'); return re.sub(r'[^ء-ي]', '', s)
def cer(r, h):
    a, b = norm(r), norm(h); d = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, cb in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (ca != cb))
    return d[len(b)] / max(1, len(a))

rows = []
for i, s in enumerate(S):
    for f in sorted(glob.glob(f'{C}/{i}_s*.wav')):
        w, sr = librosa.load(f, sr=16000); w, _ = librosa.effects.trim(w, top_db=38)
        t = os.path.join(TMP, 'a.wav'); sf.write(t, w, sr)
        segs, _ = asr.transcribe(t, language='ar', beam_size=5, vad_filter=False)
        hyp = ' '.join(x.text.strip() for x in segs)
        p = parselmouth.Sound(w.astype(np.float64), sr).to_pitch(0.01, 75, 400).selected_array['frequency']; p = p[p > 0]
        rows.append({'i': i, 'f': f, 'cer': round(cer(s['text'], hyp), 3), 'f0': float(np.median(p)), 'asr': hyp})
        print(i, os.path.basename(f), rows[-1]['cer'], round(rows[-1]['f0']), hyp, flush=True)
target = float(np.median([r['f0'] for r in rows]))
print(f'target F0 {target:.0f} Hz')
pick = []
for i in range(len(S)):
    R = [r for r in rows if r['i'] == i]; best = min(r['cer'] for r in R)
    ok = [r for r in R if r['cer'] <= min(max(best + 0.025, best), max(0.05, best))]
    r = min(ok, key=lambda r: abs(12 * np.log2(r['f0'] / target)))
    pick.append(r)
    dst = f'{OUT}/{i}_s1.wav'
    if os.path.lexists(dst): os.remove(dst)
    os.symlink(os.path.abspath(r['f']), dst)
    print(f"pick {i}: {os.path.basename(os.path.realpath(r['f']))} cer {r['cer']} f0 {r['f0']:.0f} (best cer {best})")
json.dump({'target_f0': target, 'rows': rows}, open(f'{OUT}/../select_report.json', 'w'), ensure_ascii=False, indent=1)
