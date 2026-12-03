# Generate Chatterbox V2 takes (built-in default voice, no cloning) for each chunk in sents.json.
# usage: gen.py sents.json raw_dir [--only 2,5] [--seeds 11,22]
import sys, json, os, time, torch, torchaudio as ta
torch.set_num_threads(4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

a = sys.argv[1:]
opt = lambda k, d: a[a.index(k) + 1] if k in a else d
S = json.load(open(a[0], encoding='utf-8')); RAW = a[1]
only = [int(x) for x in opt('--only', '').split(',') if x != '']
seeds = [int(x) for x in opt('--seeds', '11,22').split(',')]
cfg = float(opt('--cfg', '0.5'))
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')  # V2 default + built-in conds.pt voice
for i, s in enumerate(S):
    if only and i not in only:
        continue
    for sd in seeds:
        out = f'{RAW}/{i}_s{sd}.wav'
        if os.path.exists(out):
            continue
        torch.manual_seed(sd)
        t0 = time.time()
        w = m.generate(s['text'], language_id='ar', exaggeration=0.4, cfg_weight=cfg, temperature=0.7)
        ta.save(out, w, m.sr)
        print(f'{i} s{sd} {w.shape[-1] / m.sr:.1f}s audio in {time.time() - t0:.0f}s', flush=True)
print('DONE', flush=True)
