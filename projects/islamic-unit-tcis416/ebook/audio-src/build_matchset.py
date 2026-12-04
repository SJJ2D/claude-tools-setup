import sys, torch, glob
sys.path.insert(0, '/root/tts/models/knn-vc'); import hubconf
knn = hubconf.knn_vc(pretrained=True, prematched=True, device='cpu')
B = '/home/user/claude-tools-setup/skills/arabic-voiceover/emotion_bank/'; P = '/home/user/claude-tools-setup/projects/'
refs = [r for r in sorted(glob.glob(B + '*/*.wav')) if 'whisper' not in r]
gw = sorted(glob.glob(P + 'great-war-v2/voice/final/n*.flac')); gw = [f for f in gw if not (f.endswith('n1.flac'))]
refs += gw + sorted(glob.glob(P + 'gta6-voxel/vo/final/l*_core.flac'))
import soundfile as sf
refs = [r for r in refs if sf.info(r).duration > 1]
feats = []
for r in refs:
    try: feats.append(knn.get_features(r))
    except Exception as e: print('skip', r)
ms = torch.cat(feats, dim=0); print(len(refs), 'files', ms.shape[0] * .02, 's'); torch.save(ms, '/root/tts/models/sajjad_matchset.pt')
