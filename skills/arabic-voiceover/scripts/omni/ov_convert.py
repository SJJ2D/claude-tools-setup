# ov_convert.py <model_dir> <out.xml> : the text+audio transformer of OmniVoice as an OpenVINO graph (one sequence, no padding)
import sys,time,torch,openvino as ov
from omnivoice import OmniVoice
m=OmniVoice.from_pretrained(sys.argv[1],device_map='cpu',dtype=torch.float32); m.eval()
class Core(torch.nn.Module):
    def __init__(s,m): super().__init__(); s.m=m
    def forward(s,ids,am):
        e=s.m._prepare_embed_inputs(ids,am); B,T,_=e.shape
        h=s.m.llm(inputs_embeds=e,attention_mask=torch.ones((B,1,T,T),dtype=torch.bool),return_dict=True,position_ids=torch.arange(T)[None],use_cache=False)[0]
        return s.m.audio_heads(h)
c=Core(m); ids=torch.randint(0,1000,(1,8,37)); am=torch.zeros((1,37),dtype=torch.bool); am[:,10:]=True
with torch.no_grad():
    t=time.time(); y=c(ids,am); print('torch',round(time.time()-t,2),y.shape,flush=True)
    t=time.time(); g=ov.convert_model(c,example_input=(ids,am),input=[ov.PartialShape([1,8,-1]),ov.PartialShape([1,-1])]); ov.save_model(g,sys.argv[2],compress_to_fp16=True); print('converted',round(time.time()-t,1),flush=True)
    k=ov.Core().compile_model(sys.argv[2],'CPU',{'INFERENCE_PRECISION_HINT':'bf16','INFERENCE_NUM_THREADS':4,'PERFORMANCE_HINT':'LATENCY'})
    for T in (37,61,190,300):
        a=torch.randint(0,1000,(1,8,T)); b=torch.zeros((1,T),dtype=torch.bool); b[:,20:]=True
        k([a.numpy(),b.numpy()]); t=time.time(); 
        for _ in range(3): r=k([a.numpy(),b.numpy()])[0]
        print('T',T,'ov',round((time.time()-t)/3,3),'s',flush=True)
        if T in(37,190): z=c(a,b).numpy(); print('   max diff',abs(z-r).max(),'argmax same',(z.argmax(-1)==r.argmax(-1)).mean(),flush=True)
