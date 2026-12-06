"""Generate Arabic voice lines with VoiceStudio's OmniVoice engine (MSA and Bahraini).

Install once per session:  bash installers/on-demand.sh voicestudio
Run:  ~/tts/ovenv/bin/python -I skills/arabic-voiceover/scripts/omnivoice_gen.py lines.json OUTDIR [--takes 2]

lines.json: [{"id": "1_sad", "text": "...", "dialect": "bahraini"|"msa", "emotion": "sad"}, ...]
  - emotion picks the reference clip emotion_bank/<dialect>/<emotion>.wav (its transcript is in refs.json).
  - or give "ref": "/path/to/clip.wav" and "ref_text": "its exact transcript" (e.g. a recording of the user).
  - inline non-verbal tags work: [laughter] [sigh] [surprise-ah] [surprise-oh] [dissatisfaction-hnn] [question-ah]
Writes OUTDIR/<id>.wav (or <id>_t<k>.wav with --takes > 1). Check every take with faster-whisper before use.
"""
import argparse, json, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
BANK = os.path.join(HERE, '..', 'emotion_bank')
VS = os.path.expanduser('~/tools/VoiceStudio')
OV_REV = '3fc979d1cd72492cd679c5ac2611e0d7ac047ba1'
HIGGS_REV = '0e3a9177c2991016b8e5e17d23aa474ee665bef2'

ap = argparse.ArgumentParser()
ap.add_argument('lines'); ap.add_argument('outdir'); ap.add_argument('--takes', type=int, default=1)
a = ap.parse_args()
sys.path.insert(0, VS)
os.environ.setdefault('HF_HUB_DISABLE_TELEMETRY', '1')
import numpy as np, soundfile as sf, torch
from omnivoice.models.omnivoice import OmniVoice

torch.set_num_threads(os.cpu_count() or 4)
refs = json.load(open(os.path.join(BANK, 'refs.json'), encoding='utf-8'))
m = OmniVoice.from_pretrained('k2-fsa/OmniVoice', revision=OV_REV, tokenizer_fallback_revision=HIGGS_REV,
                              device_map='cpu', dtype=torch.float32, allow_tokenizer_fallback=True)
os.makedirs(a.outdir, exist_ok=True)
for L in json.load(open(a.lines, encoding='utf-8')):
    if 'ref' in L:
        ref, rt = L['ref'], L['ref_text']
    else:
        d, e = L.get('dialect', 'bahraini'), L.get('emotion', 'warm')
        ref, rt = os.path.join(BANK, d, e + '.wav'), refs[d][e]
    for k in range(a.takes):
        t = time.time()
        w = m.generate(text=L['text'], ref_audio=ref, ref_text=rt)[0]
        w = w.detach().cpu().numpy() if hasattr(w, 'detach') else np.asarray(w)
        name = L['id'] + (f'_t{k + 1}' if a.takes > 1 else '') + '.wav'
        sf.write(os.path.join(a.outdir, name), w.squeeze().astype('float32'), m.sampling_rate or 24000)
        print(f'{name}  {time.time() - t:.0f}s', flush=True)
