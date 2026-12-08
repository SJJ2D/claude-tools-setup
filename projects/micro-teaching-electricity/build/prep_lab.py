# Tight, horizontal versions of the test materials (so they lie across the circuit gap) + a cropped bulb glow.
import numpy as np, json
from PIL import Image
SRC = {'clip': 'fl/paperclip', 'foil': 'm_foil', 'key': 'fl/key', 'paper': 'fl/page_facing_up', 'ruler': 'm_ruler',
       'pencil': 'fl/pencil', 'eraser': 'm_eraser', 'cloth': 'm_cloth', 'nail': 'm_nail', 'stick': 'm_stick',
       'spoon': 'fl/spoon', 'pspoon': 'm_pspoon'}
info = {}
for k, src in SRC.items():
    im = Image.open(f'assets/png/{src}.png').convert('RGBA')
    a = np.asarray(im)[:, :, 3] > 40
    ys, xs = np.nonzero(a); cx, cy = xs.mean(), ys.mean()
    cov = np.cov(np.vstack([xs - cx, ys - cy])); ev, vec = np.linalg.eigh(cov)
    ratio = ev[1] / max(ev[0], 1e-6); v = vec[:, 1]; th = np.degrees(np.arctan2(v[1], v[0]))
    if th > 90: th -= 180
    if th < -90: th += 180
    rot = th if ratio > 2.2 and k != 'paper' else 0.0   # PIL rotates counter-clockwise for +angle
    r = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    r = r.crop(r.getbbox()); r.save(f'assets/png/lab/{k}.png')
    info[k] = dict(size=r.size, rot=round(float(rot), 1), ratio=round(float(ratio), 1))
g = Image.open('assets/png/bulb_lit.png').convert('RGBA'); bb = g.getbbox()
cx = (bb[0] + bb[2]) / 2; cy = (bb[1] + bb[3]) / 2; half = max(cx - bb[0], bb[2] - cx); halfy = max(cy - bb[1], bb[3] - cy)
box = (int(700 - half), int(bb[1]), int(700 + half), int(bb[3]))
g.crop(box).save('assets/png/lab/glow.png'); info['glow'] = dict(box=box)
json.dump(info, open('assets/png/lab/info.json', 'w'), indent=0); print(info)
