# cer.py list.json out.json [threads] : quick check of the words only (transcript, character error rate, silence after the last word). Appends, so it can be stopped and continued.
import sys,json,os,re,numpy as np,soundfile as sf,librosa
from faster_whisper import WhisperModel
def norm(s):
    s=re.sub(r'[\u064b-\u0652\u0640\u0670]','',s); s=re.sub('[إأآٱ]','ا',s); s=s.replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace('گ','ق').replace('چ','ج')
    s=re.sub(r'[^\u0621-\u064a0-9 ]',' ',s); return re.sub(r'\s+',' ',s).strip()
def lev(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(q[-1]+1,p[j]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
L=json.load(open(sys.argv[1])); O=sys.argv[2]; T=int(sys.argv[3]) if len(sys.argv)>3 else 2
R=json.load(open(O)) if os.path.exists(O) else {}
W=WhisperModel(os.environ.get('WHISPER','large-v3-turbo'),device='cpu',compute_type='int8',cpu_threads=T)
for it in L:
    f=it['file']
    if not os.path.exists(f): continue
    st=os.stat(f); key=f"{int(st.st_mtime)}"
    if f in R and R[f].get('key')==key: continue
    y,sr=sf.read(f,dtype='float32'); y=y.mean(1) if y.ndim>1 else y
    if len(y)/sr<0.35: R[f]=dict(key=key,cer=1.0,hyp='',dur=round(len(y)/sr,2),empty=True)
    else:
        z=librosa.resample(y,orig_sr=sr,target_sr=16000); seg,_=W.transcribe(z,language='ar',beam_size=3,word_timestamps=True,condition_on_previous_text=False,vad_filter=False); seg=list(seg); w=[x for s in seg for x in (s.words or [])]; hyp=' '.join(s.text.strip() for s in seg)
        a,b=norm(it['text']).replace(' ',''),norm(hyp).replace(' ',''); R[f]=dict(key=key,cer=round(lev(a,b)/max(1,len(a)),3),hyp=hyp,dur=round(len(y)/sr,2),tail=round(float(len(y)/sr-w[-1].end),2) if w else None,words=[(x.word.strip(),round(x.start,2),round(x.end,2)) for x in w])
    print(f.split('/')[-1],R[f]['cer'],R[f]['dur'],'|',R[f]['hyp'],flush=True); json.dump(R,open(O,'w'),ensure_ascii=False)
