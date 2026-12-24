# gen_daemon.py <jobs.json> <model_dir> <threads>
# Works like gen_omni.py, but reads the job list again before every line: the order and the list can change while it runs.
# A line that comes out empty is tried again with other seeds. Ends when the file STOP exists, or when nothing was left to do for 20 minutes.
import sys,json,time,os,torch,soundfile as sf,numpy as np
torch.set_num_threads(int(sys.argv[3])); F=sys.argv[1]
import fastomni
m=fastomni.load(sys.argv[2],int(sys.argv[3]),os.environ.get('PREC','bf16')); P={}; bad={}; idle=0
print('ready',flush=True)
while idle<20 and not os.path.exists('STOP'):
    try: J=json.load(open(F))
    except Exception: time.sleep(2); continue
    j=next((x for x in J if not os.path.exists(x['out']) and bad.get(x['out'],0)<4),None)
    if not j: idle+=1; time.sleep(60); continue
    idle=0; t=time.time(); n=bad.get(j['out'],0); torch.manual_seed(j.get('seed',1)+1009*n); kw={}
    if j.get('ref'):
        k=(j['ref'],os.path.getmtime(j['ref']))
        if k not in P: P[k]=m.create_voice_clone_prompt(ref_audio=j['ref'],ref_text=j['ref_text'])
        kw['voice_clone_prompt']=P[k]
    for a,b in (('instruct','instruct'),('speed','speed'),('guidance','guidance_scale')):
        if j.get(a): kw[b]=j[a]
    try: a=np.asarray(m.generate(text=j['text'],language=j.get('lang','gulf arabic'),num_step=j.get('steps',24),**kw)[0],dtype=np.float32)
    except Exception as e: print('ERROR',j['out'],str(e)[:120],flush=True); bad[j['out']]=n+1; continue
    d=len(a)/m.sampling_rate
    if d<0.35 or np.abs(a).max()<0.02: bad[j['out']]=n+1; print('EMPTY',os.path.basename(j['out']),n,flush=True); continue
    os.makedirs(os.path.dirname(j['out']),exist_ok=True); tmp=j['out'][:-4]+'.part.wav'; sf.write(tmp,a,m.sampling_rate); os.replace(tmp,j['out'])
    print(os.path.basename(j['out']),round(d,2),'s in',round(time.time()-t,1),flush=True)
print('end',flush=True)
