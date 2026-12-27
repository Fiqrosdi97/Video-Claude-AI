import json,subprocess,numpy as np,wave
SR=24000;P=json.load(open('../cb/pick.json'));ch={'a5':[20/90],'b1':[39/70],'b3':[58/103]}
rd=lambda f,af:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def trim(x):
    h=240;e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);k=np.where(e>.035*e.max()+.002)[0];return x[max(0,k[0]*h-480):min(len(x),k[-1]*h+1700)]
def sv(i,x):
    w=wave.open(f'vo/{i}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x/np.abs(x).max()*.9,-1,1)*32767).astype(np.int16).tobytes())
parts={}
for i,fs in P.items():
    o=[];t=0
    for n,f in enumerate(fs):
        x=trim(rd(f'../cb/o/{f}.wav','atempo=1.14'))
        if n:parts[i]=[[ch[i][n-1],t]];g=np.zeros(int(.16*SR),np.float32);o.append(g);t+=.16
        o.append(x);t+=len(x)/SR
    if i=='a6':o=[o[0][:int(1.68*SR)]]
    sv(i,np.concatenate(o));print(i,round(t,2))
for i in('a4','b2x'):x=trim(rd(f'../tts/mv/{i}.wav','asetrate=24000*1.45,aresample=24000,atempo=0.85'));sv(i,x);print(i,round(len(x)/SR,2))
json.dump(parts,open('parts.json','w'))
