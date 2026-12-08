# Shrink a built deck: run pngquant on every PNG inside ppt/media and keep the smaller file.
# usage: python3 build/shrink.py in.pptx out.pptx
import sys, zipfile, subprocess, concurrent.futures as cf


def q(data):
    p = subprocess.run(['pngquant', '--quality', '80-98', '--speed', '1', '--strip', '-'], input=data, capture_output=True)
    return p.stdout if p.returncode == 0 and p.stdout and len(p.stdout) < len(data) else data


def main(src, dst):
    zin = zipfile.ZipFile(src)
    items = zin.infolist()
    pngs = [i.filename for i in items if i.filename.startswith('ppt/media/') and i.filename.endswith('.png')]
    raw = {n: zin.read(n) for n in pngs}
    with cf.ThreadPoolExecutor(8) as ex:
        new = dict(zip(pngs, ex.map(lambda n: q(raw[n]), pngs)))
    with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as zout:
        for i in items:  # fresh ZipInfo: writestr mutates the one it is given
            zi = zipfile.ZipInfo(i.filename, date_time=i.date_time)
            zi.compress_type = zipfile.ZIP_STORED if i.filename.startswith('ppt/media/') else zipfile.ZIP_DEFLATED
            zout.writestr(zi, new.get(i.filename) or zin.read(i.filename))
    before = sum(len(v) for v in raw.values()); after = sum(len(v) for v in new.values())
    print(f'png {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
