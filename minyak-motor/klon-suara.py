import sys,json,time,torch,soundfile as sf
torch.set_num_threads(4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C
m=C.from_local('m','cpu');jobs=json.load(open(sys.argv[1]));ref=None
for j in jobs:
    t=time.time();torch.manual_seed(j.get('seed',1))
    if ref!=(j['ref'],j.get('ex',.5)): m.prepare_conditionals(j['ref'],exaggeration=j.get('ex',.5));ref=(j['ref'],j.get('ex',.5))
    w=m.generate(j['text'],language_id='ms',exaggeration=j.get('ex',.5),cfg_weight=j.get('cfg',.5),temperature=j.get('temp',.7))
    sf.write(j['out'],w.squeeze(0).numpy(),m.sr);print(j['out'],round(w.shape[-1]/m.sr,2),'s took',round(time.time()-t),flush=True)
