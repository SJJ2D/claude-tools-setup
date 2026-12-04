# توليد المقاطع بصوت سجاد (بنك msa/warm) عبر Chatterbox V3 على CPU. يستأنف ويتخطى الموجود.
# python gen.py [seed] [ids_file]   (ids_file: قائمة "clip:i" لإعادة توليد مقاطع بعينها فقط)
import json, sys, os, torch, torchaudio as ta, pathlib, time
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C
here = pathlib.Path(__file__).parent; RAW = here.parent.parent / 'build' / 'raw'
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 0
only = set(open(sys.argv[2]).read().split()) if len(sys.argv) > 2 else None
REF = '/home/user/claude-tools-setup/skills/arabic-voiceover/emotion_bank/msa/warm.wav'
torch.set_num_threads(os.cpu_count())
m = C.from_pretrained(device='cpu', t3_model='v3')
clips = json.load(open(here / 'chunks.json'))
for c in clips:
    d = RAW / c['id']; d.mkdir(parents=True, exist_ok=True)
    for i, ch in enumerate(c['chunks']):
        f = d / f'{i}_s{seed}.wav'
        if f.exists() or (only is not None and f"{c['id']}:{i}" not in only): continue
        t0 = time.time(); torch.manual_seed(1000 * seed + i)
        w = m.generate(ch['text'], language_id='ar', audio_prompt_path=REF, exaggeration=.45, cfg_weight=.5, temperature=.7)
        ta.save(str(f), w, m.sr); print(c['id'], i, f'{time.time()-t0:.0f}s', flush=True)
