import * as THREE from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const W=1080,H=1920,FPS=30; const plan=await (await fetch('plan.json')).json(); const L={};plan.lines.forEach(l=>L[l.id]=l);
for(const [n,f] of [['Baloo','baloo-2-latin-800-normal.woff2'],['Lucky','luckiest-guy-latin-400-normal.woff2']]){const ff=new FontFace(n,`url(${f})`);await ff.load();document.fonts.add(ff)}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sm=x=>{x=cl(x);return x*x*(3-2*x)},back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)};
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
const s=new THREE.Scene();s.background=new THREE.Color(0x9fd8f5);s.fog=new THREE.Fog(0xbfe4ee,25,110);s.add(new THREE.HemisphereLight(0xdcefff,0x9a8a5a,1.7));
const sun=new THREE.DirectionalLight(0xffedc8,3);sun.position.set(-3,10,11);sun.target.position.set(1,0,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;s.add(sun,sun.target);
const cam=new THREE.PerspectiveCamera(40,W/H,.05,400);
const load=u=>new Promise((a,b)=>new GLTFLoader().load(u,a,undefined,b));
const K=await load('rumah.glb'),B=await load('budak.glb');const kg=K.scene;s.add(kg);
kg.getObjectByName('BudakKampung').visible=false; const boy=B.scene;s.add(boy);
[kg,boy].forEach(o=>o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}}));
const mix=new THREE.AnimationMixer(boy);const act={};B.animations.forEach(a=>{act[a.name]=mix.clipAction(a);act[a.name].play();act[a.name].weight=0});
const bn=n=>boy.getObjectByName(n);const bone={};['Pinggul','Badan','Kepala','BahuKanan','SikuKanan','TanganKanan','BahuKiri','SikuKiri','TanganKiri','MataKanan','MataKiri','Bibir','Mulut','Gigi'].forEach(n=>bone[n]=bn(n));
const brows=[];boy.traverse(o=>{if(o.name.startsWith('Kening'))brows.push(o)});
// --- motor
const moto=kg.getObjectByName('Kapcai');const motoP=moto.position.clone(),motoQ=moto.quaternion.clone();
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,flatShading:true,...o});
const face=new THREE.Group();moto.add(face);const eyes=[];
for(const x of [-.06,.06]){const g=new THREE.Group();g.position.set(x,1.0,.47);const w=new THREE.Mesh(new THREE.SphereGeometry(.056,20,14),M(0xffffff,{flatShading:false,roughness:.3}));const p=new THREE.Mesh(new THREE.SphereGeometry(.028,14,10),M(0x111111,{flatShading:false,roughness:.2}));p.scale.z=.5;const br=new THREE.Mesh(new THREE.BoxGeometry(.105,.022,.03),M(0x181818));br.position.set(0,.066,.028);g.add(w,p,br);face.add(g);eyes.push({g,p,br,x})}
const mg=new THREE.Group();mg.position.set(0,.888,.539);face.add(mg);const mth=new THREE.Mesh(new THREE.CircleGeometry(.05,22),new THREE.MeshBasicMaterial({color:0x3a0a0a}));const tng=new THREE.Mesh(new THREE.CircleGeometry(.026,16),new THREE.MeshBasicMaterial({color:0xe0506a}));tng.position.set(0,-.02,.002);const tth=new THREE.Mesh(new THREE.PlaneGeometry(.06,.014),new THREE.MeshBasicMaterial({color:0xffffff}));tth.position.set(0,.028,.003);mg.add(mth,tng,tth);
// --- ayam
const ayam=[];kg.traverse(o=>{if(/^Ayam/.test(o.name)&&o.children.length==2)ayam.push({o,p:o.position.clone(),r:o.rotation.y,q:o.quaternion.clone(),k:o.children[1],kr:o.children[1].rotation.x})});const jago=ayam[0];
// --- label textures
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const txt=(g,t,x,y,sz,col,f='Lucky')=>{g.font=`${sz}px ${f}`;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
function bottle(col,cap,label){const g=new THREE.Group();const sh=new THREE.Shape();[[-.055,0],[.055,0],[.055,.15],[.035,.19],[.018,.2],[-.03,.2],[-.055,.17]].forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));const b=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelSize:.006,bevelThickness:.006,bevelSegments:1}),M(col,{roughness:.4}));b.position.z=-.025;const c=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.03,10),M(cap));c.position.set(-.006,.222,0);const l=new THREE.Mesh(new THREE.PlaneGeometry(.102,.128),new THREE.MeshStandardMaterial({map:label,roughness:.6}));l.position.set(0,.08,.0325);g.add(b,c,l);g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g}
const lblCar=tex(408,512,(g,w,h)=>{g.fillStyle='#e8f1ff';g.fillRect(0,0,w,h);g.fillStyle='#1c4fa8';g.fillRect(0,0,w,150);txt(g,'MINYAK',w/2,80,92,'#fff');txt(g,'KERETA',w/2,215,98,'#1c4fa8');g.fillStyle='#1c4fa8';g.beginPath();g.roundRect(70,350,270,70,18);g.fill();g.beginPath();g.moveTo(120,350);g.lineTo(160,290);g.lineTo(260,290);g.lineTo(295,350);g.fill();g.fillStyle='#222';for(const x of[130,280]){g.beginPath();g.arc(x,425,32,0,7);g.fill()}});
const lblMot=code=>tex(408,512,(g,w,h)=>{const mb=code=='MB';g.fillStyle='#fff7df';g.fillRect(0,0,w,h);g.fillStyle=mb?'#7a2fa0':'#c3151c';g.fillRect(0,0,w,120);txt(g,mb?'SKUTER':'MOTOR',w/2,66,84,'#fff');txt(g,'JASO',w/2,190,84,'#222');txt(g,code,w/2,300,mb?150:138,mb?'#7a2fa0':'#c3151c');g.fillStyle='#222';g.fillRect(0,400,w,112);txt(g,mb?'IKUT MANUAL':'10W-40',w/2,460,mb?56:86,'#ffd23f')});
const bCar=bottle(0x2f6fd6,0x111111,lblCar),bMot=bottle(0xd8262c,0xf5c518,lblMot('MA2')),bMB=bottle(0x8c3fb5,0x111111,lblMot('MB')),bHand=bottle(0xd8262c,0xf5c518,lblMot('MA2'));s.add(bCar,bMot,bMB,bHand);
// buku manual
const book=new THREE.Group();{const lb=tex(512,680,(g,w,h)=>{g.fillStyle='#14786b';g.fillRect(0,0,w,h);g.strokeStyle='#ffe9a8';g.lineWidth=12;g.strokeRect(28,28,w-56,h-56);txt(g,'BUKU',w/2,190,130,'#ffe9a8');txt(g,'MANUAL',w/2,330,116,'#fff');txt(g,'BACALAH WAHAI TUAN',w/2,520,44,'#ffe9a8','Baloo')});const b=new THREE.Mesh(new THREE.BoxGeometry(.16,.21,.025),M(0xf4ecd8));const f=new THREE.Mesh(new THREE.PlaneGeometry(.164,.214),new THREE.MeshStandardMaterial({map:lb}));f.position.z=.0135;book.add(b,f);book.traverse(m=>m.castShadow=true)}s.add(book);
// tunggul + gelas
const ST=new THREE.Vector3(2.45,0,3.9);const stump=new THREE.Mesh(new THREE.CylinderGeometry(.3,.35,.5,11),M(0x7a4a26));stump.position.set(ST.x,.25,ST.z);const top=new THREE.Mesh(new THREE.CylinderGeometry(.285,.285,.012,11),M(0xd9a566));top.position.set(ST.x,.505,ST.z);[stump,top].forEach(m=>{m.castShadow=m.receiveShadow=true;s.add(m)});const TY=.512;
function glass(liq,mug){const g=new THREE.Group();const gl=new THREE.Mesh(new THREE.CylinderGeometry(.058,.047,.13,14,1,true),new THREE.MeshStandardMaterial({color:0xe8f6ff,transparent:true,opacity:.16,roughness:.1,side:2,depthWrite:false}));gl.position.y=.066;const lq=new THREE.Mesh(new THREE.CylinderGeometry(.052,.044,.1,14),new THREE.MeshStandardMaterial({color:liq,roughness:.55}));lq.position.y=.055;g.add(lq,gl);if(mug){const h=new THREE.Mesh(new THREE.TorusGeometry(.032,.008,8,14),M(0xdfeff5));h.position.set(.07,.066,0);g.add(h)}lq.castShadow=true;return g}
const gNew=glass(0xe8a01c),gOld=glass(0x120904,true);s.add(gNew,gOld);
// lopak minyak
const pud=new THREE.Mesh(new THREE.CircleGeometry(1,26),new THREE.MeshStandardMaterial({color:0x17100a,roughness:.12,metalness:.3}));pud.rotation.x=-Math.PI/2;{const p=pud.geometry.attributes.position;for(let i=1;i<p.count;i++){const k=.82+.3*rnd((i-1)%26);p.setXY(i,p.getX(i)*k,p.getY(i)*k)}}s.add(pud);
const drops=[...Array(8)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),M(0x17100a,{roughness:.1}));s.add(m);return m});
// asap
const puffs=[...Array(26)].map((_,i)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x8e9bb0,transparent:true,opacity:.6,flatShading:true,depthWrite:false}));s.add(m);return m});
const mw=(x,y,z)=>moto.localToWorld(new THREE.Vector3(x,y,z));
// ---- shots
const v=(...a)=>new THREE.Vector3(...a);const BP=v(-.28,0,3.2);
const C={two:[v(-1.35,1.45,7.0),v(-1.25,1.42,6.6),v(.2,1.02,2.6),v(.2,1.02,2.6)],
 boy:[v(-.75,1.55,5.45),v(-.68,1.55,5.15),v(-.24,1.38,3.2),v(-.24,1.4,3.2)],
 face:[v(.02,1.08,2.98),v(.12,1.06,2.88),v(1.02,.93,2.05),v(1.02,.93,2.05)],
 faceW:[v(-.3,1.22,3.42),v(-.2,1.2,3.3),v(1.1,.94,1.95),v(1.1,.94,1.95)],
 hen:[v(.35,1.35,2.75),v(.52,1.3,2.5),v(1.42,1.13,1.62),v(1.42,1.15,1.62)],
 eng:[v(2.75,.72,3.55),v(2.6,.66,3.4),v(1.5,.5,1.7),v(1.5,.48,1.7)],
 stump:[v(2.35,.9,5.3),v(2.4,.86,5.15),v(2.45,.6,3.9),v(2.45,.6,3.9)],
 stumpC:[v(2.38,.84,5.16),v(2.42,.8,5.02),v(2.45,.6,3.9),v(2.45,.6,3.9)],
 engL:[v(2.95,.75,3.95),v(2.8,.7,3.75),v(1.5,.4,1.75),v(1.5,.36,1.75)],
 end:[v(-.62,1.6,6.5),v(-.5,1.68,6.2),v(-.27,1.5,3.2),v(-.27,1.56,3.2)]};
const wp=(W,k,i,o)=>{for(let j=1;j<W.length;j++)if(k<=W[j][i]||j==W.length-1){const a=W[j-1],b=W[j];return a[o]+(b[o]-a[o])*(k-a[i])/(b[i]-a[i])}};const f=(id,k)=>L[id].s+(L[id].e-L[id].s)*wp(L[id].warp,k,0,1);
const cuts=[[0,'two'],[L.a2.s-.12,'face'],[L.a3.s-.1,'boy'],[L.a4.s-.12,'hen'],[L.a5.s-.12,'faceW'],[f('a5',.32),'eng'],[L.a6.s-.1,'boy'],[L.b1.s-.12,'stump'],[L.b2.s-.12,'stumpC'],[f('b2',.62),'faceW'],[L.b2x.s-.12,'hen'],[L.b3.s-.3,'engL'],[f('b3',.57),'face'],[f('b3',.84),'boy'],[L.b4.s-.12,'stump'],[L.c1.s-.15,'two'],[L.c2.s-.12,'end']];
window.cuts=cuts;window.dur=plan.dur;
const shotAt=t=>{let i=0;while(i+1<cuts.length&&cuts[i+1][0]<=t)i++;return {n:cuts[i][1],i,a:cuts[i][0],b:i+1<cuts.length?cuts[i+1][0]:plan.dur}};
const env=(who,t)=>{for(const l of plan.lines)if(l.who==who&&t>=l.s&&t<l.e){const x=(t-l.s)*FPS,i=Math.floor(x);return lerp(l.env[i]||0,l.env[i+1]||0,x-i)}return 0};
const talk=(who,t)=>plan.lines.some(l=>l.who==who&&t>=l.s-.05&&t<l.e+.05);
const pose=(R,l,h)=>({R,L:l,h});const rest=null;
// [bahu x,y,z, siku x,y,z]
const P={kepala:pose([-.25,0,-2.25,0,0,-1.75],[-.25,0,2.25,0,0,1.75],[.05,0]),
 tunjuk:pose([-1.0,0,-.12,-1.25,0,.1],[-.35,0,.75,-1.5,0,-.2],[0,.0]),
 angkat:pose([-.45,0,-.65,-1.75,0,-.5],[-.45,0,.65,-1.75,0,.5],[.08,0]),
 fikir:pose([-.95,.35,.1,-2.05,0,.35],[-.45,0,.1,-1.35,0,-.9],[-.1,.1]),
 tabik:pose([-.35,0,-1.85,0,0,-2.15],[-.95,0,.1,-1.0,0,0],[0,0])};
const seq=[[0,'kepala',.55],[L.a3.s-.3,'tunjuk',.2],[L.a4.s-.1,'angkat',.0],[L.a6.s-.2,'fikir',.4],[f('b3',.8),'kepala',.1],[L.c1.s-.25,'tabik',.4],[L.c2.s-.25,'x',-.2]];
let sm1=null;const tmpE=new THREE.Euler();
const raw=new Map();function setBoy(t){let i=0;while(i+1<seq.length&&seq[i+1][0]<=t)i++;const [t0,n,yaw]=seq[i];const k=back((t-t0)/.35);const wave=n=='x';
 act.Berdiri.weight=wave?0:1;act.Lambai.weight=wave?1:0;act.Jalan.weight=0;act.Berdiri.time=t%4;act.Lambai.time=t%2;raw.forEach((v,b)=>{b.rotation.copy(v.r);b.position.copy(v.p);b.scale.copy(v.s)});mix.update(0);Object.values(bone).forEach(b=>raw.set(b,{r:b.rotation.clone(),p:b.position.clone(),s:b.scale.clone()}));
 boy.position.copy(BP);boy.rotation.y=yaw-.1;const e=env('budak',t),tk=talk('budak',t);
 const ap=(p,S,E)=>{if(!p)return;const jig=n=='kepala'?Math.sin(t*22)*.05:n=='tunjuk'||n=='angkat'?Math.sin(t*7)*.07:0;const kk=cl(k,0,1.15);const b=bone[S].rotation,c=bone[E].rotation;b.set(p[0]*kk+jig,p[1]*kk,p[2]*kk+jig*.5);c.set(p[3]*kk,p[4]*kk,p[5]*kk)};
 const p=P[n];if(p){ap(p.R,'BahuKanan','SikuKanan');ap(p.L,'BahuKiri','SikuKiri');bone.Kepala.rotation.x+=p.h[0]}
 if(tk){bone.Kepala.rotation.x+=Math.sin(t*9)*.05-e*.06;bone.Kepala.rotation.z+=Math.sin(t*5.3)*.06;bone.Badan.rotation.z+=Math.sin(t*4.1)*.02}
 if(n=='tunjuk'||n=='angkat')bone.Kepala.rotation.y-=.3;if(n=='fikir')bone.Kepala.rotation.y+=.25;
 const panic=n=='kepala';const mo=tk?.45+e*2.1:panic?1.5:1;for(const m of['Bibir','Mulut','Gigi']){const sc=m=='Gigi'?1:m=='Bibir'?lerp(1,mo,.8):mo;bone[m].scale.y=sc;bone[m].position.y=(m=='Mulut'?.112:.110)*(1-sc)}
 if(panic){bone.MataKanan.scale.setScalar(1.18);bone.MataKiri.scale.setScalar(1.18)}else{bone.MataKanan.scale.x=bone.MataKanan.scale.z=bone.MataKiri.scale.x=bone.MataKiri.scale.z=1}
 brows.forEach((b,j)=>b.position.y=panic?.03:tk?.012*e+(n=='fikir'&&j?.02:0):0);
 boy.updateMatrixWorld(true);
 const inHand=(o,h,on)=>{o.visible=on;if(!on)return;const w=bone[h].getWorldPosition(new THREE.Vector3());o.position.set(w.x,w.y-.06,w.z).add(v(-.02,0,.05));o.rotation.set(0,-.25+Math.sin(t*6)*.08,Math.sin(t*5)*.06);o.scale.setScalar(1.25)};
 inHand(bCar,'TanganKanan',n=='tunjuk'||n=='angkat');inHand(bHand,'TanganKiri',n=='tabik');}
function setMoto(t,sh){moto.position.copy(motoP);moto.quaternion.copy(motoQ);const e=env('motor',t);let j=.004;const cough=t<L.a2.s+.5&&(Math.sin(t*9)>.3);const slip=t>f('a5',.32)&&t<L.a5.e;if(cough)j=.016;if(slip)j=.02;
 moto.position.y+=Math.abs(Math.sin(t*41))*j+e*.012;moto.rotateZ(Math.sin(t*37)*j*.9);moto.rotateX(-e*.02);
 const bl=((t*1.0+.3)%3.1)<.12?.1:1;const angry=t>L.a5.s-.2&&t<L.a6.s?1:t<L.a3.s?-.7:.25;const look=sh.n=='two'?-.3:0;
 eyes.forEach(({g,p,br,x})=>{const S=Math.sign(x);g.scale.set(1,bl,1);p.position.set(.018*look+Math.sin(t*1.7)*.008,Math.cos(t*1.3)*.006,.047);br.rotation.z=S*.42*angry;br.position.y=.066+(angry<0?.02:0)+e*.012});
 const o=talk('motor',t)?.2+e*.95:.16;mg.scale.set(talk('motor',t)?.85+.15*Math.sin(t*13):.8,o,1);tth.visible=o>.45;tng.visible=o>.35;moto.updateMatrixWorld(true)}
function setAyam(t){ayam.forEach((a,i)=>{a.o.position.copy(a.p);a.o.rotation.set(0,a.r,0);const ph=t*2.2+i*1.7;a.k.rotation.x=a.kr+Math.max(0,Math.sin(ph))*.35*(i?1:0);if(i){a.o.position.y+=0}});
 const e=env('ayam',t);const onHead=t>L.c2.e-.1;const a=jago;
 if(onHead){const k=cl((t-(L.c2.e-.1))/.38);const hd=bone.Kepala.getWorldPosition(v()).add(v(0,.375,0));a.o.position.set(hd.x+lerp(1.1,0,k),hd.y+Math.sin(k*Math.PI)*.35-(1-k)*.4,hd.z);a.o.rotation.y=-.5+Math.sin(t*2)*.15;a.o.children[0].rotation.z=k<1?Math.sin(t*50)*.15:0}
 else{const w=mw(0,.77,-.22);a.o.position.copy(w);a.o.rotation.y=-.77}
 a.k.rotation.set(-e*.35+Math.sin(t*3)*.04,(t>L.b2x.s-.25&&t<L.b3.s)?-.35*0+.12:Math.sign(Math.sin(t*1.9))*.18,Math.sin(t*2.3)*.1+(t>L.b2x.s-.3&&t<L.b3.s?.35:0));if(e>.05)a.o.position.y+=e*.03}
function setProps(t,sh){const st=sh.n=='stump'||sh.n=='stumpC';const inB1=t<f('b2',.62),inB4=t>L.b4.s-.2;
 bMot.visible=bMB.visible=st&&inB1;gNew.visible=gOld.visible=st&&inB4;book.visible=st&&inB1&&t>L.b2.s-.2;
 const pop=(o,t0,x,y,z,sc,ry=0)=>{const k=back((t-t0)/.35);o.scale.setScalar(Math.max(.001,sc*k));o.position.set(ST.x+x,TY+y+Math.max(0,1-(t-t0)/.35)*.15,ST.z+z);o.rotation.set(0,ry,0)};
 const swap=sm((t-(L.b2.s-.1))/.3);pop(bMot,L.b1.s-.05,lerp(-.11,-.12,swap),0,.05,1.3,-.05+Math.sin(t*2)*.05);
 pop(bMB,f('b1',.6),.12,0,-.02,1.2,-.15+Math.sin(t*2+1)*.05);if(t>L.b2.s-.1){bMB.visible=false;pop(book,L.b2.s,.1,.145,.03,1.35,-.18+Math.sin(t*2.4)*.05)}
 pop(gNew,L.b4.s-.05,-.12,0,.05,1.45);pop(gOld,f('b4',.42),.11,0,.03,1.45,-.4);
 const fl=t>f('b3',.42)&&t<L.b4.s;const fk=sm((t-f('b3',.42))/1.6);pud.visible=fl;const ew=mw(.02,.0,.0);pud.position.set(ew.x+.2,.035,ew.z+.3);pud.scale.set(.02+.7*fk,.02+.5*fk,1);
 drops.forEach((d,i)=>{d.visible=fl;const p=((t*2.1+i/8)%1);const q=mw(.02+(rnd(i)-.5)*.16,.27,.05+(rnd(i+9)-.5)*.25);d.position.set(q.x,q.y*(1-p*p),q.z);d.scale.set(1,1.5,1)});
 const ex=mw(.14,.4,-.9);const amt=t<L.a3.s?1:t<L.a5.s?.45:t<L.a6.s?.95:0;puffs.forEach((m,i)=>{const life=1.7,ph=((t+i/26*life)%life)/life,born=t-ph*life;const a2=born<0?.8:born<L.a3.s?1:born<L.a5.s?.4:born<L.a6.s-.3?.95:0;m.visible=a2>0&&(rnd(i+Math.floor((t+i/26*life)/life)*31)<a2);if(!m.visible)return;m.position.set(ex.x+.15*ph+(rnd(i)-.5)*.5*ph+.0,ex.y+ph*1.25,ex.z-.25*ph+(rnd(i+40)-.5)*.5*ph);m.scale.setScalar(.05+.26*Math.sqrt(ph));m.material.opacity=.62*(1-ph)*Math.min(1,ph*8);m.rotation.set(i,t+i,0)})}
// ---- 2D
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');document.body.append(cv);
const T=(t,x,y,sz,fill,{st='#1a1208',lw=sz*.2,font='Baloo',rot=0,sc=1,al=1}={})=>{g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(rot);g.scale(sc,sc);g.font=`${sz}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(lw){g.strokeStyle=st;g.lineWidth=lw;g.strokeText(t,0,0)}g.fillStyle=fill;g.fillText(t,0,0);g.restore()};
const pill=(x,y,w,h,c,rad=36)=>{g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,rad);g.fill()};
const COL={budak:'#ffffff',motor:'#ffd83d',ayam:'#ff9a3d'};
function chunks(l){const w=l.cap.split(' '),o=[];let c=[];for(const x of w){c.push(x);if(c.join(' ').length>=15||/[.!?,]$/.test(x)&&c.join(' ').length>6||/[.!?]$/.test(x)){o.push(c);c=[]}}if(c.length){if(c.join(' ').length<6&&o.length&&!/[.!?]$/.test(o[o.length-1].join(' ')))o[o.length-1].push(...c);else o.push(c)}const tot=o.reduce((a,c)=>a+c.join(' ').length+2,0);let k=0;return o.map(c=>{const n=c.join(' ').length+2,z={w:c,a:k/tot,b:(k+n)/tot};k+=n;return z})}
plan.lines.forEach(l=>l.ch=chunks(l));
function caption(t){const l=plan.lines.find(l=>t>=l.s-.03&&t<l.e+.14);if(!l)return;const k=cl(wp(l.warp,(t-l.s)/(l.e-l.s),1,0),0,.9999);const c=l.ch.find(c=>k>=c.a&&k<c.b);if(!c)return;const age=t-f(l.id,c.a);const sc=lerp(.82,1,back(age/.16));const kk=(k-c.a)/(c.b-c.a);const len=c.w.join(' ').length;let acc=0;let sz=92;g.font=`${sz}px Baloo`;const tw=g.measureText(c.w.join(' ')).width;if(tw>940)sz*=940/tw;g.save();g.translate(W/2,1370);g.scale(sc,sc);g.font=`${sz}px Baloo`;g.textBaseline='middle';g.textAlign='left';g.lineJoin='round';let x=-g.measureText(c.w.join(' ')).width/2;
 for(const w of c.w){const on=kk>=acc/len;acc+=w.length+1;const ww=g.measureText(w+' ').width;g.strokeStyle='#1a1208';g.lineWidth=sz*.24;g.strokeText(w,x,0);g.fillStyle=on?COL[l.who]:'#cfc8bb';g.fillText(w,x,0);x+=ww}g.restore()}
function badge(t,a,b,n,title,sub){if(t<a||t>b)return;const k=back((t-a)/.3),o=cl((b-t)/.12);g.save();g.globalAlpha=o;g.translate(W/2,300);g.scale(k,k);pill(0,0,900,sub?210:150,'rgba(20,14,8,.86)');g.fillStyle='#ffd83d';g.beginPath();g.arc(-360,0,66,0,7);g.fill();T(n,-360,8,92,'#1a1208',{lw:0,font:'Lucky'});T(title,65,sub?-34:8,72,'#fff',{lw:0,font:'Lucky'});if(sub)T(sub,65,46,46,'#ffd83d',{lw:0});g.restore()}
const pp=(t,a,b)=>t>=a&&t<b?back((t-a)/.25):0;
function overlay(t,sh){
 let k=pp(t,.0,L.a2.s-.12);if(k)T('MOTOR BATUK?!',W/2,330,132,'#ff4b3a',{font:'Lucky',st:'#fff',lw:30,rot:-.05+Math.sin(t*20)*.012,sc:Math.max(.9,k)});
 k=pp(t,L.a2.s+.05,L.a2.s+.75);if(k)T('UHUK!',300,520,150,'#ffd83d',{font:'Lucky',rot:-.25,sc:k});
 k=pp(t,L.a4.s,L.a5.s-.12);if(k)T('SALAH!',W/2,360,190,'#ff4b3a',{font:'Lucky',st:'#fff',lw:34,rot:.06,sc:k});
 k=pp(t,f('a5',.34),L.a6.s-.1);if(k){T('KLAC SELIP!',W/2,300,136,'#ff4b3a',{font:'Lucky',st:'#fff',lw:30,rot:Math.sin(t*30)*.012,sc:k});
  const q=sm((t-f('a5',.5))/1.2);const G=(x,lab,val,c)=>{pill(x,520,420,170,'rgba(20,14,8,.86)');T(lab,x,478,44,'#fff',{lw:0});g.fillStyle='#5a5048';g.beginPath();g.roundRect(x-170,520,340,46,23);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(x-170,520,Math.max(46,340*val),46,23);g.fill()};G(300,'PUSINGAN ENJIN',.35+.62*q+Math.sin(t*40)*.02,'#ff4b3a');G(780,'KELAJUAN',.05,'#5fd35f')}
 badge(t,L.b1.s,L.b2.s-.12,'1','CARI KOD JASO','ada pada label botol');
 k=pp(t,f('b1',.18),L.b2.s-.12);if(k){g.save();g.translate(270,515);g.scale(k,k);pill(0,0,440,150,'#c3151c');T('MA / MA2',0,-24,66,'#fff',{lw:0,font:'Lucky'});T('klac basah (kapcai)',0,38,42,'#ffe9a8',{lw:0});g.restore()}
 k=pp(t,f('b1',.66),L.b2.s-.12);if(k){g.save();g.translate(795,515);g.scale(k,k);pill(0,0,460,150,'#7a2fa0');T('MB',0,-24,66,'#fff',{lw:0,font:'Lucky'});T('kebanyakan skuter auto',0,38,40,'#ffe9a8',{lw:0});g.restore()}
 badge(t,L.b2.s,f('b2',.62),'2','IKUT KELIKATAN','contoh 10W-40, rujuk manual');
 k=pp(t,L.b2x.s-.05,L.b3.s-.3);if(k)T('BOK?!',W/2,380,200,'#ff9a3d',{font:'Lucky',rot:-.08,sc:k});
 badge(t,L.b3.s-.2,f('b3',.57),'3','IKUT SUKATAN','semak di atas tanah rata');
 if(t>L.b3.s&&t<f('b3',.57)){const kk=back((t-L.b3.s)/.3);const kur=f('b3',.17),leb=f('b3',.37);let lv=.5;lv=lerp(lv,.12,sm((t-kur)/.3));lv=lerp(lv,.93,sm((t-leb)/.5));const bad=lv<.27||lv>.75;g.save();g.translate(905,800);g.scale(kk,kk);pill(0,0,190,620,'rgba(20,14,8,.86)');g.fillStyle='#f4ecd8';g.beginPath();g.roundRect(-70,-270,64,540,30);g.fill();g.save();g.clip();g.fillStyle=bad?'#ff4b3a':'#e8a01c';g.fillRect(-70,270-540*lv,64,540*lv);g.restore();g.fillStyle='#fff';g.fillRect(-76,270-540*.75,84,7);g.fillRect(-76,270-540*.25,84,7);T('MAX',50,270-540*.75,40,'#fff',{lw:0});T('MIN',50,270-540*.25,40,'#fff',{lw:0});g.restore();
  const m=t>leb?'LEBIH!':t>kur?'KURANG!':'';if(m)T(m,360,560,130,'#ff4b3a',{font:'Lucky',st:'#fff',lw:28,rot:-.07,sc:back((t-(t>leb?leb:kur))/.25)})}
 k=pp(t,f('b3',.84),L.b4.s-.12);if(k)T('BANJIR!!',W/2,330,180,'#5cc8ff',{font:'Lucky',lw:36,rot:.05+Math.sin(t*24)*.015,sc:k});
 badge(t,L.b4.s,L.c1.s-.15,'4','TUKAR IKUT JADUAL','ikut km / bulan dalam manual');
 k=pp(t,L.b4.s+.2,L.c1.s-.15);if(k)T('BARU',330,1010,76,'#ffd83d',{font:'Lucky',sc:k});
 k=pp(t,f('b4',.5),L.c1.s-.15);if(k)T('KOPI O?',765,1010,76,'#fff',{font:'Lucky',sc:k,rot:.03});
 k=pp(t,L.c2.s,99);if(k){g.save();g.translate(W/2,lerp(330,1420,sm((t-L.c2.e-.1)/.3)));const q=k*(1+Math.sin(t*6)*.015);g.scale(q,q);pill(0,0,860,220,'#ffd83d',50);T('SIMPAN VIDEO INI',0,-34,88,'#1a1208',{lw:0,font:'Lucky'});T('sebelum servis motor!',0,52,60,'#a01217',{lw:0});g.restore()}
}
window.draw=t=>{const sh=shotAt(t);setMoto(t,sh);setBoy(t);setAyam(t);setProps(t,sh);boy.visible=!(['face','faceW','hen','eng','engL'].includes(sh.n));
 const c=C[sh.n];const k=sm((t-sh.a)/(sh.b-sh.a))*.9;const punch=.12*Math.pow(1-cl((t-sh.a)/.22),2);cam.position.lerpVectors(c[0],c[1],k);const tg=c[2].clone().lerp(c[3],k);cam.position.lerp(tg,-punch*.6);cam.position.x+=Math.sin(t*1.3)*.008;cam.position.y+=Math.sin(t*1.7)*.008;
 const shake=(t>f('a5',.32)&&t<L.a5.e)?.012:(t>f('b3',.84)&&t<L.b4.s-.1)?.008:0;cam.position.x+=Math.sin(t*61)*shake;cam.position.y+=Math.sin(t*53)*shake;cam.lookAt(tg);r.render(s,cam);g.drawImage(r.domElement,0,0);overlay(t,sh);caption(t);return sh.n};
window.jpg=(t,q=.93)=>{draw(t);return cv.toDataURL('image/jpeg',q).slice(23)};window.L=L;window.f=f;window.ready=1;
