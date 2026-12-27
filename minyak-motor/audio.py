import json,wave,numpy as np
from scipy.signal import butter,sosfilt
SR=44100;P=json.load(open('plan.json'));D=P['dur'];N=int(D*SR)+SR//2;L={l['id']:l for l in P['lines']};rg=np.random.default_rng(4)
F=lambda i,k:L[i]['s']+(L[i]['e']-L[i]['s'])*np.interp(k,*zip(*L[i]['warp']))
vo=np.zeros(N);fx=np.zeros(N);mu=np.zeros(N)
def add(b,x,t,g=1):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x)]+=x*g
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
for l in P['lines']:
    w=wave.open(f"vo/{l['id']}.wav");sr=w.getframerate();x=np.frombuffer(w.readframes(-1),np.int16)/32768
    x=x[int(l['a']*sr):int((l['a']+l['e']-l['s'])*sr)];x=np.interp(np.arange(int(len(x)*SR/sr))/SR,np.arange(len(x))/sr,x)
    f=int(.008*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    rms=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x*(.2/rms)*1.1)
    if l['who']=='motor': d=int(.011*SR);y=x.copy();y[d:]+=.28*x[:-d];x=y*.95
    add(vo,x,l['s'])
T=lambda d:np.arange(int(d*SR))/SR
def cluck(p=1,d=.13):
    t=T(d);f=(620+500*np.exp(-t*28))*p;ph=2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)+.6*np.sin(2*ph)+.35*np.sin(3*ph)+.25*rg.normal(size=len(t)))*np.minimum(1,t/.006)*np.exp(-t*26)
def squawk(d=.5):
    t=T(d);f=700+380*np.sin(np.pi*t/d)+40*np.sin(2*np.pi*31*t);ph=2*np.pi*np.cumsum(f)/SR;return (np.sin(ph)+.7*np.sin(2*ph)+.5*np.sin(3*ph)+.3*rg.normal(size=len(t)))*np.sin(np.pi*t/d)**.6*.5
def putt(d,r0,r1,sput=0):
    x=np.zeros(int(d*SR)+4000);t=0
    while t<d:
        r=r0+(r1-r0)*t/d
        if rg.random()>sput:
            n=T(.06);b=(np.sin(2*np.pi*(75+r*1.3)*n)+.5*np.sin(2*np.pi*(150+r*2.6)*n)+.7*bp(rg.normal(size=len(n)),200,1400))*np.exp(-n*60);i=int(t*SR);x[i:i+len(b)]+=b*(.7+.3*rg.random())
        t+=1/r
    return x
def cough():
    t=T(.22);return bp(rg.normal(size=len(t)),250,2200)*np.minimum(1,t/.004)*np.exp(-t*17)*2.2
def pop(f=420):
    t=T(.11);return np.sin(2*np.pi*np.cumsum(f+900*t/.11)/SR)*np.exp(-t*30)
def ding(f=1318):
    t=T(.7);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*8))*np.exp(-t*6)
def whoosh():
    t=T(.26);return bp(rg.normal(size=len(t)),500,4000)*np.sin(np.pi*t/.26)**2
def buzz():
    t=T(.42);return np.sign(np.sin(2*np.pi*140*t))*.5*np.minimum(1,(.42-t)/.05)
def splash():
    t=T(.8);return bp(rg.normal(size=len(t)),300,5000)*np.minimum(1,t/.03)*np.exp(-t*5)
def boing():
    t=T(.5);return np.sin(2*np.pi*np.cumsum(190+120*np.exp(-t*4)*np.sin(2*np.pi*13*t))/SR)*np.exp(-t*6)
add(fx,putt(.9,11,8,.3),0,.55);add(fx,putt(L['a2']['s']-.9,8,7,.35),.9,.2)
for t in(.1,.5):add(fx,cough(),t,.6)
add(fx,cough(),L['a2']['s']-.08,.5)
add(fx,buzz(),L['a4']['s']-.05,.22);add(fx,cluck(1.1),L['a4']['s']-.2,.4);add(fx,cluck(1.3),L['a4']['e']+.02,.4)
x=F('a5',.32);d=L['a5']['e']-x;add(fx,putt(d,16,75),x,.3)
add(fx,squawk(.4),F('b2',1)+.02,.35);add(fx,cluck(1.2),L['b2x']['e'],.5);add(fx,cluck(1.4),L['b2x']['e']+.14,.5);add(fx,boing(),L['b2x']['s']-.1,.35)
for i in('b1','b2','b3','b4'):add(fx,ding(),L[i]['s']-.12,.16)
for t in(F('b1',.18),F('b1',.6),L['b2']['s']+.05,F('b3',.17),F('b3',.37),F('b4',.42)):add(fx,pop(),t,.35)
add(fx,splash(),F('b3',.84),.4);add(fx,ding(1568),L['c1']['s']-.1,.14)
for k in range(9):add(fx,pop(260+rg.random()*160),F('b3',.42)+k*.21,.14)
add(fx,ding(1760),L['c2']['s'],.14);e=L['c2']['e'];add(fx,squawk(.38),e-.05,.45);add(fx,boing(),e+.28,.4)
for k,p in enumerate((1,1.15,1.35)):add(fx,cluck(p),e+.6+k*.17,.6)
def pl(f,d=.9,b=.5):
    n=int(SR/f);buf=rg.uniform(-1,1,n);out=np.zeros(int(d*SR))
    m=len(out)//n+1;c=[]
    for _ in range(m):c.append(buf);buf=.996*(b*buf+(1-b)*np.roll(buf,1))
    o=np.concatenate(c)[:len(out)];o[-900:]*=np.linspace(1,0,900);return o
nt=lambda m:440*2**((m-69)/12);bt=60/118;CH=[(48,[60,64,67]),(45,[60,64,69]),(53,[60,65,69]),(43,[59,62,67])]
MEL=[76,None,79,76,74,None,72,None,72,74,76,None,72,None,69,None,77,None,76,74,72,None,69,72,74,None,71,None,67,None,71,None]
t=0;b=0
while t<D:
    r,c=CH[(b//4)%4];add(mu,pl(nt(r-(0 if b%2==0 else 5)),.5,.6),t,.5)
    for o in(.5,.75)if b%2 else(.5,):
        for j,m in enumerate(c):add(mu,pl(nt(m),.35),t+o*bt+j*.008,.2)
    for h in(0,1):
        m=MEL[(b*2+h)%32]
        if m:add(mu,pl(nt(m),.7),t+h*bt/2,.3)
    n=T(.05);add(mu,bp(rg.normal(size=len(n)),3500,9000)*np.exp(-n*90),t+bt/2,.25);t+=bt;b+=1
for i in('a1','a2','a3','a4','a5','a6','b1','b2','b3','b4','c1','c2'):add(fx,whoosh(),L[i]['s']-.22,.1)
ev=np.abs(vo);w=int(.12*SR);ev=np.convolve(ev,np.ones(w)/w,'same');duck=1-.55*np.minimum(1,ev/.05)
fo=np.ones(N);k=int(.5*SR);e=int(D*SR);fo[e-k:e]=np.linspace(1,0,k);fo[e:]=0
m=(vo*1.0+fx*.55*(1-.35*np.minimum(1,ev/.05))+mu*.27*duck)*fo;m=m[:e];m=np.tanh(m*1.15);m*=.89/np.abs(m).max()
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype(np.int16).tobytes());w.close()
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);sp=ev>.03
print('vo/fx/mu dB while speaking',r(vo[sp]),r((fx*.45)[sp]),r((mu*.27*duck)[sp]))
