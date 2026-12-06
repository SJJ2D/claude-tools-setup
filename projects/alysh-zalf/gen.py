import sys,os,time,torch
R=os.path.expanduser('~/tools/ACE-Step-1.5'); sys.path.insert(0,R); os.chdir(R)
torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music
seed=int(sys.argv[1]) if len(sys.argv)>1 else 42; think=(len(sys.argv)>2 and sys.argv[2]=='lm')
t=time.time()
dit=AceStepHandler(); print(dit.initialize_service(project_root=R,config_path='acestep-v15-turbo',device='cpu'))
llm=LLMHandler()
if think: print(llm.initialize(checkpoint_dir=os.path.join(R,'checkpoints'),lm_model_path='acestep-5Hz-lm-0.6B',backend='pt',device='cpu'))
print('init',time.time()-t,flush=True)
lyrics=open('/tmp/claude-0/s/385337670850/scratchpad/alysh/lyrics.txt',encoding='utf-8').read()
_unused="""
I see crumbs of breakfast in your beard
Your selfie from the ceiling's lookin' weird
That hoodie's older than your granddad, boss
Now you're his servant, and he's the boss

[Pre-Chorus]
Barber, please, just find his face inside

[Chorus]
My glasses fog, 'cause my ghutra's too tight
Trapped in his camera roll with a hundred pics of roofs
Can't see through the beard's disguise
Only blue-light glasses eyes"""
lyrics=open('/tmp/claude-0/s/385337670850/scratchpad/alysh/lyrics.txt',encoding='utf-8').read()
p=GenerationParams(caption="catchy Arabic electronic synth-pop, Gulf Khaleeji male vocal singing in Arabic, autotuned glossy pop vocal, light khaleeji percussion groove, punchy four-on-the-floor drums, deep sub bass, bright arpeggiated synths, cinematic, playful and comedic, radio-ready mix",
 lyrics=lyrics,bpm=128,duration=42,vocal_language='ar',inference_steps=8,seed=seed,thinking=think,
 reference_audio='/tmp/claude-0/s/385337670850/scratchpad/song/ref.wav')
c=GenerationConfig(batch_size=1,audio_format='wav')
r=generate_music(dit,llm,p,c,save_dir='/tmp/claude-0/s/385337670850/scratchpad/alysh/out')
print('done',time.time()-t,r.success,[a.get('path') for a in r.audios] if r.success else r.error)
