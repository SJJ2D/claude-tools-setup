# OmniVoice with the transformer in OpenVINO: the conditional and the unconditional pass run without padding, so a line costs a fraction of the original
import math,torch,openvino as ov,os
from omnivoice import OmniVoice
from omnivoice.models import omnivoice as O
def load(model_dir,threads=4,prec='bf16',xml=None):
    m=OmniVoice.from_pretrained(model_dir,device_map='cpu',dtype=torch.float32); m.eval()
    core=ov.Core(); core.set_property({'CACHE_DIR':model_dir+'/ovcache'})
    k=core.compile_model(xml or model_dir+'/core.xml','CPU',{'INFERENCE_PRECISION_HINT':prec,'INFERENCE_NUM_THREADS':threads,'PERFORMANCE_HINT':'LATENCY'})
    C,V=m.config.num_audio_codebook,m.config.audio_vocab_size
    def run(ids,am):
        r=torch.from_numpy(k([ids.numpy(),am.numpy()])[0].copy()).float(); return r.view(1,ids.shape[-1],C,V).permute(0,2,1,3)
    m.ov_run=run
    def gen(task,gc):
        out=[]
        for i in range(task.batch_size):
            inp=m._prepare_inference_inputs(task.texts[i],task.target_lens[i],task.ref_texts[i],task.ref_audio_tokens[i],task.langs[i],task.instructs[i],gc.denoise)
            ids,am=inp['input_ids'].clone(),inp['audio_mask'].bool(); T=task.target_lens[i]; c=ids.shape[2]; M=m.config.audio_mask_id
            tok=torch.full((1,C,T),M,dtype=torch.long); ts=O._get_time_steps(t_start=0.0,t_end=1.0,num_step=gc.num_step,t_shift=gc.t_shift).tolist(); rem=tot=T*C; lay=torch.arange(C).view(1,-1,1)
            for s in range(gc.num_step):
                n=rem if s==gc.num_step-1 else min(math.ceil(tot*(ts[s+1]-ts[s])),rem); rem-=n
                if n<=0: continue
                cl=run(ids,am)[:,:,c-T:c,:]; ul=run(ids[:,:,c-T:],am[:,c-T:]) if gc.guidance_scale!=0 else cl
                p,sc=m._predict_tokens_with_scoring(cl,ul,gc); sc=sc-lay*gc.layer_penalty_factor
                if gc.position_temperature>0: sc=O._gumbel_sample(sc,gc.position_temperature)
                sc.masked_fill_(tok!=M,-float('inf')); ix=torch.topk(sc.flatten(),n)[1]; f=tok.flatten(); f[ix]=p.flatten()[ix]; tok=f.view_as(tok); ids[:,:,c-T:c]=tok
            out.append(tok[0])
        return out
    m._generate_iterative=gen
    return m
