import sys,os,time,torch
R=os.path.expanduser('~/tools/ACE-Step-1.5'); sys.path.insert(0,R); os.chdir(R)
torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music
seed=int(sys.argv[1]); t=time.time()
dit=AceStepHandler(); print(dit.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu'))
llm=LLMHandler()
lyrics=open('/tmp/claude-0/s/385337670850/scratchpad/al2/lyrics.txt',encoding='utf-8').read()
p=GenerationParams(caption="fun comedic Arabic party song, bouncy Khaleeji pop, cheeky playful Gulf male vocal singing in Arabic with laughing ad-libs, handclaps, tambourine, darbuka, whistles, plucky marimba and brass stabs, upbeat happy groove, funny cartoonish energy, wedding party vibe, bright radio-ready mix",
 lyrics=lyrics,bpm=124,duration=int(os.environ.get("DUR","58")),vocal_language='ar',inference_steps=8,seed=seed,thinking=False)
c=GenerationConfig(batch_size=1,audio_format='wav')
r=generate_music(dit,llm,p,c,save_dir='/tmp/claude-0/s/385337670850/scratchpad/al2/out')
print('done',time.time()-t,r.success,[a.get('path') for a in r.audios] if r.success else r.error)
if r.success:
  import shutil; shutil.copy(r.audios[0]['path'],f'/tmp/claude-0/s/385337670850/scratchpad/al2/take{seed}.wav')
