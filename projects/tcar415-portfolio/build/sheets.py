import sys, glob
from PIL import Image
d = sys.argv[1]; fs = sorted(glob.glob(d + '/s*.png')); W, H = 560, 396
for k in range(0, len(fs), 12):
    sh = Image.new('RGB', (W * 3, H * 4), 'white')
    for j, f in enumerate(fs[k:k + 12]):
        sh.paste(Image.open(f).resize((W, H)), ((j % 3) * W, (j // 3) * H))
    sh.save(f'{d}/../sheet{k // 12 + 1:02d}.jpg', quality=80)
print(len(fs))
