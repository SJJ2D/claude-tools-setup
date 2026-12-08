import os, sys, urllib.request, urllib.parse, ssl, concurrent.futures as cf
SHA='1ffb34c752ecf5d402f04cfb4b392c77f57c54bc'
BASE=f'https://raw.githubusercontent.com/microsoft/fluentui-emoji/{SHA}/assets/'
CA=os.path.expanduser('~/tools/ca-all.pem'); CTX=ssl.create_default_context(cafile=CA) if os.path.exists(CA) else None
OUT='assets/fluent'
names = sys.argv[1:]
def slug(n): return n.lower().replace(' ','_').replace('-','_').replace(':','').replace("’","").replace("'","")
def get(n):
    tone = None
    if '@' in n: n, tone = n.split('@')
    s = slug(n)
    if tone:
        path = f"{n}/{tone}/Color/{s}_color_{tone.lower()}.svg"
    else:
        path = f"{n}/Color/{s}_color.svg"
    dest = os.path.join(OUT, s + '.svg')
    if os.path.exists(dest): return n, 'cached'
    url = BASE + urllib.parse.quote(path)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent':'deck-builder'}), context=CTX, timeout=40) as r:
            open(dest,'wb').write(r.read()); return n, 'ok'
    except Exception as e:
        return n, f'FAIL {e}'
with cf.ThreadPoolExecutor(8) as ex:
    for n, st in ex.map(get, names):
        if st != 'ok' and st != 'cached': print(n, st)
print('done', len(os.listdir(OUT)))
