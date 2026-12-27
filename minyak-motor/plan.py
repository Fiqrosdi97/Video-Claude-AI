import json,wave,numpy as np,sys
L=json.load(open('lines.json'));import os;PT=json.load(open('parts.json')) if os.path.exists('parts.json') else {}; FPS=30
gap={'a1':.9,'a2':.25,'a3':.2,'a4':.25,'a5':.25,'a6':.2,'b1':.3,'b2':.3,'b2x':.25,'b3':.55,'b4':.3,'c1':.35,'c2':.3}
t=0;out=[]
for l in L:
    w=wave.open(f"vo/{l['id']}.wav"); sr=w.getframerate(); x=np.frombuffer(w.readframes(-1),np.int16)/32768
    nz=np.where(np.abs(x)>.012)[0]; a,b=max(0,nz[0]-int(.02*sr)),min(len(x),nz[-1]+int(.06*sr)); x=x[a:b]
    t+=gap[l['id']]; d=len(x)/sr; h=sr//FPS
    e=[float(np.sqrt((x[i:i+h]**2).mean())) for i in range(0,len(x),h)]; m=max(e)
    W=[[0,0]]+[[c,min(.98,max(.02,(q-a/sr)/d))] for c,q in PT.get(l['id'],[])]+[[1,1]]
    out.append({'warp':W,**l,'s':round(t,3),'e':round(t+d,3),'a':a/sr,'env':[round(v/m,2) for v in e]}); t+=d
json.dump({'lines':out,'dur':round(t+1.9,2)},open('plan.json','w'))
for o in out: print(o['id'],o['s'],o['e'],o['cap'][:40])
print('dur',t+1.9)
