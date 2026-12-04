# توليد التعليق بدون Hugging Face: Piper (ar_JO-kareem، فصحى، من إصدارات GitHub لـsherpa-onnx) ثم kNN-VC
# (إصدارات GitHub) لتحويل نبرة الصوت إلى صوت سجاد من emotion_bank. فحص بـWhisper-small (sherpa-onnx).
# ~/tts/.venv/bin/python gen_piper_vc.py [ids...]
import json, sys, os, subprocess, tempfile, pathlib, re, numpy as np, soundfile as sf, librosa, torch, torchaudio
sys.path.insert(0, '/root/tts/models/knn-vc'); import hubconf
sys.path.insert(0, '/tmp/claude-0/s/301346807499/scratchpad/vo')
here = pathlib.Path(__file__).parent; OUT = here.parent / 'audio'; OUT.mkdir(exist_ok=True)
M = '/root/tts/models/vits-piper-ar_JO-kareem-medium/ar_JO-kareem-medium.onnx'
VC = os.environ.get('VC', '1') == '1'
torch.set_num_threads(4)
knn = hubconf.knn_vc(pretrained=True, prematched=True, device='cpu'); ms = torch.load('/root/tts/models/sajjad_matchset.pt')
import sherpa_onnx
W = '/root/tts/models/sherpa-onnx-whisper-small/'
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W + 'small-encoder.int8.onnx', decoder=W + 'small-decoder.int8.onnx', tokens=W + 'small-tokens.txt', language='ar', task='transcribe', num_threads=4)
def hear(w):
    s = rec.create_stream(); s.accept_waveform(16000, w); rec.decode_stream(s); return s.result.text.strip()
def norm(s):
    s = re.sub(r'[ً-ْٰـ]', '', s); s = re.sub('[إأآٱ]', 'ا', s).replace('ة', 'ه').replace('ى', 'ي'); return re.sub(r'[^ء-ي]', '', s)
def cer(a, b):
    a, b = norm(a), norm(b); d = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, cb in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (ca != cb))
    return d[len(b)] / max(1, len(a))
TMP = tempfile.mkdtemp(); SR = 16000
clips = json.load(open(here / 'chunks.json')); only = set(sys.argv[1:]); rep = {}
for c in clips:
    if only and c['id'] not in only: continue
    parts = [np.zeros(int(.15 * SR), np.float32)]
    for ch in c['chunks']:
        f = os.path.join(TMP, 'p.wav')
        subprocess.run([sys.executable, '-m', 'piper', '-m', M, '-c', M + '.json', '-f', f, '--length-scale', '1.12', '--sentence-silence', '0'], input=ch['text'].encode(), check=True, capture_output=True)
        w, _ = librosa.load(f, sr=SR); w, _ = librosa.effects.trim(w, top_db=40)
        parts += [w, np.zeros(int(ch['pause'] * SR), np.float32)]
    w = np.concatenate(parts[:-1] + [np.zeros(int(.2 * SR), np.float32)])
    src = os.path.join(TMP, 'src.wav'); sf.write(src, w, SR)
    if VC:
        q = knn.get_features(src); w = knn.match(q, ms, topk=4).numpy().astype(np.float32)
    text = ' '.join(x['text'] for x in c['chunks']); heard = hear(w); e = cer(text, heard)
    rep[c['id']] = {'cer': round(e, 3), 'heard': heard}
    fin = os.path.join(TMP, 'v.wav'); sf.write(fin, w, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', fin, '-af', 'highpass=f=60,acompressor=threshold=-20dB:ratio=2:attack=10:release=140,loudnorm=I=-16:TP=-1.5',
                    '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '56k', str(OUT / (c['id'] + '.mp3'))], check=True)
    print(c['id'], f'CER {e:.3f}', '⚠' if e > .12 else '', flush=True)
old = json.load(open(here / 'report.json')) if (here / 'report.json').exists() else {}
old.update(rep); json.dump(old, open(here / 'report.json', 'w'), ensure_ascii=False, indent=1)
have = sorted(p.stem for p in OUT.glob('*.mp3'))
(OUT / 'list.js').write_text('window.AUDIO_IDS = ' + json.dumps(have) + ';\n'); print('list.js', len(have))
