/* ================= 立體畫面 =================
   用 three.js 以低解析度畫，再加描邊與抖色，維持像素風。
   角色座標：r＝右、u＝上、f＝前（公尺）。 */
const V3=(()=>{
if(!window.THREE)return null;const T=THREE;let R,rt,post,scene3,cam,sun,hemi,sky,floor,theme='',props,ok=false,RW=480,RH=270,hurt=0,grey=0;const rigs=new Map(),deb=[],trails=[];
const L=(r,u,f)=>new T.Vector3(r,u,-f),C=h=>new T.Color(h);
const grad=new T.DataTexture(new Uint8Array([70,70,70,255,140,140,140,255,205,205,205,255,255,255,255,255]),4,1);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
const mats=new Map();function mat(c,tex){const k=c+(tex||'');let m=mats.get(k);if(!m){m=new T.MeshToonMaterial({color:C(c),gradientMap:grad,map:tex?TX[tex]:null});mats.set(k,m)}return m}
function ctex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t}
const fill=(q,c,...r)=>{q.fillStyle=c;q.fillRect(...r)};
const TX={
  tiger:ctex(8,8,q=>{fill(q,'#fff',0,0,8,8);fill(q,'#3a2030',0,1,5,1);fill(q,'#3a2030',3,4,5,1);fill(q,'#3a2030',0,6,2,1)},2,3),
  lace:ctex(8,8,q=>{fill(q,'#fff',0,0,8,8);fill(q,'#5a3038',0,0,8,2);fill(q,'#ffb090',1,4,2,2);fill(q,'#ffb090',5,4,2,2)},2,3),
  mail:ctex(4,4,q=>{fill(q,'#fff',0,0,4,4);fill(q,'#8088a0',0,0,2,1);fill(q,'#8088a0',2,2,2,1)},4,5),
  pleat:ctex(8,4,q=>{fill(q,'#fff',0,0,8,4);fill(q,'#7078a0',0,0,1,4)},2,1),
  quilt:ctex(8,8,q=>{fill(q,'#fff',0,0,8,8);q.fillStyle='#907060';for(let i=0;i<8;i++){q.fillRect(i,i,1,1);q.fillRect(7-i,i,1,1)}},2,2),
  ...Object.fromEntries(['#2c55a8','#9a2f36','#3c7050','#5b4180'].map((c,i)=>['shield'+i,ctex(16,16,q=>{fill(q,'#dfe2e2',0,0,16,16);fill(q,c,8,0,8,8);fill(q,c,0,8,8,8);fill(q,'#f0c14b',7,0,2,16);fill(q,'#f0c14b',0,7,16,2)})])),
  wood:ctex(8,8,q=>{fill(q,'#fff',0,0,8,8);fill(q,'#a07060',0,0,1,8);fill(q,'#a07060',4,0,1,8)},2,1)};
let VAR=0;
const PAL={'#bd3530':['#bd3530','#3b4f8f','#46424f','#3f6e4c'],'#47589a':['#47589a','#6b3a3a','#5a5470','#6a5a3a'],'#8a1f2b':['#8a1f2b','#d8d0c0','#8a1f2b','#c98a2b'],
  '#2c55a8':['#2c55a8','#9a2f36','#3c7050','#5b4180'],'#d02a2a':['#d02a2a','#e8dcc0','#e0a02a','#d02a2a'],
  '#4f8560':['#4f8560','#7a4a3a','#5a6284','#6a6248'],'#df7a2e':['#df7a2e','#d8b45a','#4a3a38','#a8432a'],'#b24c22':['#b24c22','#b08a3a','#2e2428','#7a2c1c']};
const vc=c=>PAL[c]?PAL[c][VAR]:c;
let box=(w,h,d,c,t)=>new T.Mesh(new T.BoxGeometry(w,h,d),mat(vc(c),t));
let cyl=(a,b,h,c,t,n=8)=>new T.Mesh(new T.CylinderGeometry(a,b,h,n),mat(vc(c),t));
let ball=(r,c,t,n=8)=>new T.Mesh(new T.SphereGeometry(r,n,Math.max(4,n*.7|0)),mat(vc(c),t));
const at=(m,r,u,f,rx=0,ry=0,rz=0)=>{m.position.copy(L(r,u,f));m.rotation.set(rx,ry,rz);return m};
const grp=(...m)=>{const o=new T.Group();m.forEach(x=>o.add(x));return o};
let bone=(a,b,c,t)=>{const m=cyl(a,b,1,c,t,7);return m};      // 長度 1，之後拉到兩點之間
const UP=new T.Vector3(0,1,0),tv=new T.Vector3();
function span(m,a,b){tv.subVectors(b,a);const l=tv.length()||.01;m.position.addVectors(a,b).multiplyScalar(.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(UP,tv.divideScalar(l))}
function face(skin,hair,iris,o){const F={eye:[],brow:[],mouth:null};o.face=F;const q=grp(at(ball(.135,skin),0,0,0),at(ball(.143,hair),0,.032,-.032),at(box(.035,.05,.04,skin),0,-.012,.135));
  for(const s of[-1,1]){const e=grp(at(box(.056,.046,.02,'#fff8e8'),0,0,0),at(box(.026,.046,.022,iris||'#201420'),-s*.006,0,.004));at(e,s*.056,.024,.127);F.eye.push(e);const b=at(box(.07,.018,.024,hair),s*.056,.066,.13);b.s=s;F.brow.push(b);q.add(e,b)}
  F.mouth=at(box(.06,.016,.02,'#5a1a24'),0,-.066,.122);q.add(F.mouth);return q}
/* 表情：[眼睛開合, 眉毛角度, 眉毛高度, 嘴寬, 嘴高] */
const EXPR={calm:[1,0,0,.7,1],angry:[.75,.45,-.012,1,1.4],shout:[.85,.5,-.012,1.1,4.6],pain:[.18,-.45,.004,1.2,3],happy:[.28,-.2,.014,1.5,2.6],laugh:[.15,-.25,.02,1.5,4.6],scared:[1.35,-.5,.02,.7,2.2],dead:[.12,-.15,0,.8,1],smug:[.5,.2,.006,1.2,1.2]};
function setFace(o,ex,dt){const F=o.face,k=Math.min(1,dt*16);o.bl=(o.bl||rnd(1,4))-dt;if(o.bl<-.12)o.bl=rnd(1.6,4.5);const E=EXPR[ex]||EXPR.calm,bl=o.bl<0?.1:1,v=o.fx||(o.fx=[...EXPR.calm]);for(let i=0;i<5;i++)v[i]+=(E[i]-v[i])*k;
  for(const e of F.eye)e.scale.y=Math.max(.1,v[0]*bl);for(const b of F.brow){b.rotation.z=b.s*v[1];b.position.y=(b.y0??(b.y0=b.position.y))+v[2]}if(F.mouth)F.mouth.scale.set(v[3],v[4],1)}
/* ---- 三個角色的模型 ---- */
/* ---- 野獸：四隻腳，用同一套骨架，換尺寸和配色 ---- */
const BST={w:{len:.92,hip:.62,r:.17,leg:.33,col:'#6c7086',dk:'#3c3f54',lt:'#a8acc0',head:.8,eye:'#ffd75a'},b:{len:.95,hip:.56,r:.27,leg:.28,col:'#5c3c34',dk:'#33211f',lt:'#8a6450',head:1.05,eye:'#ff5a3a'},t:{len:1.3,hip:.76,r:.22,leg:.41,col:'#e08030',dk:'#2c1a1e',lt:'#f6ead0',head:1.05,eye:'#a8f05a',tx:'tiger'},g:{len:1.5,hip:1.02,r:.42,leg:.53,col:'#5a3f34',dk:'#2e1f20',lt:'#8f6e58',head:1.6,eye:'#ff5a3a'}};
function beast(K){VAR=0;const S=BST[K],r=S.r,root=new T.Group(),up=new T.Group(),hd=new T.Group(),nk=new T.Group(),o={K,S,beast:1,root,up,hd,nk,gear:{},th:[],sh:[],foot:[],va:0};root.add(up);up.add(nk);nk.add(hd);
  const Q=Math.PI/2,l=S.len;up.add(at(cyl(r*1.12,r,l*.55,S.col,S.tx),0,r*.12,l*.24,-Q),at(cyl(r,r*1.04,l*.55,S.col,S.tx),0,0,-l*.24,-Q),at(ball(r*1.02,S.col,S.tx),0,-.01,-l*.48),at(ball(r*1.1,S.col,S.tx),0,r*.12,l*.46),at(box(r*1.2,r*.5,l*.8,S.lt),0,-r*.75,0));
  if(K==='b')for(let i=0;i<6;i++)up.add(at(box(.05,.16,.14,S.dk),0,r*1.05,l*(.45-i*.15),-.5));
  if(K==='g')up.add(at(ball(r*.8,S.col),0,r*.75,l*.3),at(box(r*.9,.08,.3,S.lt),0,r*.3,l*.62));
  if(K==='w')up.add(at(cyl(r*1.25,r*1.05,.3,S.dk,0,7),0,r*.2,l*.42,-Q));
  nk.position.copy(L(0,r*.45,l*.5));const h=S.head,H=(m,...a)=>{hd.add(at(m,...a.map((v,i)=>i<3?v*h:v)));return m};nk.add(at(cyl(r*.62,r*.85,.3*h,S.col,S.tx),0,.06*h,.1*h,-.9));hd.position.copy(L(0,.17*h,.22*h));
  H(box(.24*h,.2*h,.22*h,S.col,S.tx),0,0,.02);const sn={w:[.12,.1,.2],b:[.14,.14,.34],t:[.17,.11,.12],g:[.15,.12,.16]}[K];H(box(sn[0]*h,sn[1]*h,sn[2]*h,K==='b'?S.lt:K==='t'?S.lt:S.lt),0,-.03,.12+sn[2]/2);H(box(sn[0]*h*.5,.045*h,.03*h,'#181018'),0,.01,.13+sn[2]);
  o.jaw=new T.Group();o.jaw.position.copy(L(0,-.08*h,.08*h));o.jaw.add(at(box(sn[0]*h*.85,.04*h,sn[2]*h*1.15,S.dk),0,0,sn[2]*h*.55),at(box(sn[0]*h*.6,.02*h,sn[2]*h,'#c0384a'),0,.025*h,sn[2]*h*.5));hd.add(o.jaw);
  for(const s of[-1,1]){H(box(.045*h,.035*h,.03*h,S.eye),s*.075,.045,.135);H(box(.07*h,.02*h,.03*h,S.dk),s*.078,.075,.135);H(box(.02*h,.05*h,.02*h,'#fff8e8'),s*sn[0]*.36,-.085,.1+sn[2]*.85);
    if(K==='w'){const e=new T.Mesh(new T.ConeGeometry(.05*h,.16*h,4),mat(S.dk));H(e,s*.08,.16,-.04)}else H(ball((K==='g'?.06:.05)*h,S.dk,0,6),s*.11,.12,-.03);if(K==='b')hd.add(at(cyl(.01*h,.03*h,.22*h,'#fff8e8',0,5),s*.11*h,.0*h,.38*h,.5,0,-s*.35))}
  if(K==='t')for(const s of[-1,1])H(box(.1*h,.09*h,.05*h,S.lt),s*.09,-.05,.12);
  if(K==='g'){nk.add(at(cyl(r*.86,r*.98,.12,'#3a3244',0,8),0,.02,.04,-.9));for(let i=0;i<7;i++){const a=-1.5+i*.5,c=new T.Mesh(new T.ConeGeometry(.045,.18,4),mat('#f0c14b'));nk.add(at(c,Math.sin(a)*r*.98,.04+Math.cos(a)*r*.8,.06+Math.cos(a)*.25,-.5,0,-a))}H(box(.02*h,.2*h,.02*h,'#e0808a'),.06,.02,.135,0,0,.5)}
  o.tail=new T.Group();o.tail.position.copy(L(0,r*.5,-l*.55));const tl={w:[.03,.07,.45],b:[.012,.015,.2],t:[.03,.035,.75],g:[.06,.06,.1]}[K];o.tail.add(at(cyl(tl[0],tl[1],tl[2],S.col,S.tx),0,0,-tl[2]/2,Q));up.add(o.tail);
  for(let i=0;i<4;i++){const f=i<2;o.th[i]=bone(r*.34,r*(f?.42:.56),S.col,S.tx);o.sh[i]=bone(r*.24,r*.32,K==='t'?S.col:S.dk,S.tx);o.foot[i]=box(r*.62,.09*h,r*.85,K==='t'?S.lt:S.dk);root.add(o.th[i],o.sh[i],o.foot[i])}
  for(const q of[up,nk,hd,o.jaw,o.tail])bake(q);Object.assign(o,{v:{pt:0,dr:0,z:0,hp:0,ny:0,jw:0,af:0,ah:0,tw:0},ph:0,px:null,sp:0,fall:0});root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});scene3.add(root);return o}
/* pt 前身抬高、dr 壓低、z 往前、hp 抬頭、jw 張嘴、af ah 前後腳離地 */
function beastPose(K,st,ad,t,dur){const S=Math.sin,P={pt:0,dr:0,z:0,hp:0,jw:.05,af:0,ah:0,tw:0,k:12,hop:0},claw=(K==='t'||K==='g')&&ad!=='U',s=side(ad)*-1;
  if(st==='wind'){P.k=14;P.jw=.5;if(claw){P.pt=K==='g'?.55:.3;P.paw=[s,0];P.tw=-s*.3}else{P.dr=.16;P.z=-.16;P.hp=-.1;P.jw=.7}}
  else if(st==='strike'){P.k=40;const q=Math.min(1,t/.13);if(claw){P.pt=.3-.25*q;P.z=.2;P.paw=[s,q];P.tw=s*.35*q;P.jw=.8}else{P.z=.35;P.pt=.12;P.jw=t<.24?1:.1;P.af=P.ah=dur>.3&&t<.34?1:0;P.hop=dur>.3?.35*Math.max(0,S(Math.min(1,t/.36)*3.14)):0;P.hp=K==='b'?.5*q:0}}
  else if(st==='scrape'){P.hp=-.55;P.dr=.06;P.scr=S(t*17);P.jw=.3}
  else if(st==='rush'){P.hp=-.45;P.run=1;P.jw=.5;P.k=20}
  else if(st==='crouch'){P.dr=.3;P.z=-.2;P.hp=.05;P.jw=.4;P.tw=.05*S(t*24);P.k=9}
  else if(st==='leap'){const q=t/dur;P.k=30;P.af=P.ah=1;P.hop=(K==='g'?1:1.05)*S(Math.min(1,q)*3.14);P.pt=.45-.9*q;P.z=.1;P.jw=1;P.str=1}
  else if(st==='spin'){P.k=9;P.pt=1.12;P.af=1;P.jw=1;P.hp=.1;P.up=1}
  else if(st==='spinning'){P.k=38;P.pt=-.05;P.hp=-.4;P.jw=.6}
  else if(st==='roar'){P.k=10;P.pt=K==='g'?1:.15;P.af=K==='g'?1:0;P.up=K==='g'?1:0;P.hp=.4+.03*S(t*50);P.jw=1.1}
  else if(st==='emote'){P.pt=.5;P.dr=.1;P.hp=.75;P.jw=.7;P.k=6}
  else if(st==='hit'){P.k=30;P.tw=.4;P.hp=-.3;P.z=-.12;P.jw=.8}
  else if(st==='stag'){P.dr=.14;P.hp=-.45;P.tw=.18*S(t*9);P.jw=.3}
  else if(st==='hop'||st==='back'||st==='roll'){P.af=P.ah=1;P.hop=.3*S(Math.min(1,t/.36)*3.14);P.pt=.15;P.k=22}
  else if(st==='fear'){P.dr=.15;P.hp=-.3}else if(st==='dead'){P.hp=-.2;P.jw=.4;P.k=6}
  return P}
function animateB(o,a,dt){const{x,y,f,st,ad,t,dur}=a,S=o.S,v=o.v;let sp=0,fw=0,rt_=0;if(o.px!==null&&dt>0){const dx=x-o.px,dy=y-o.py;sp=Math.min(11,Math.hypot(dx,dy)/dt);fw=(dx*Math.cos(f)+dy*Math.sin(f))/dt;rt_=(-dx*Math.sin(f)+dy*Math.cos(f))/dt}o.px=x;o.py=y;o.sp+=(sp-o.sp)*Math.min(1,dt*10);
  const P=beastPose(o.K,st,ad,t,dur||1),k=Math.min(1,dt*P.k);for(const q in v)v[q]+=((P[q]||0)-v[q])*k;const run=o.sp>3.2||P.run,ct=o.cut>0?o.cut:0,nc=[2,4,8,16].filter(b=>ct&b).length;o.ph+=dt*Math.min(o.sp,9)*(run?2.1:3.6)/(S.len*.5+.45);
  const dead=st==='dead';o.fall+=((dead?1:0)-o.fall)*Math.min(1,dt*(dead?6:9));const l=S.len/2,gal=run&&!dead?Math.min(1,o.sp/5):0,bob=gal*.07*Math.sin(o.ph*1)+(o.sp<.4?Math.sin(clock_t*2.4+x)*.01:0),pt=v.pt+gal*.13*Math.cos(o.ph),drop=v.dr*S.hip+(nc?.12:0)*S.hip;
  o.root.rotation.order='YXZ';o.root.position.set(x,(P.hop||0)+o.fall*S.r*.55,y);o.root.rotation.set(0,-f-Math.PI/2,o.fall*1.5);
  qa.setFromEuler(el.set(pt,-v.tw,0,'YXZ'));o.up.quaternion.copy(qa);o.up.position.set(0,S.hip+bob-drop+Math.sin(pt)*l*(pt>0?1:-.6)-o.fall*S.hip*.55,-v.z+(1-Math.cos(pt))*l*(pt>0?1:0));
  o.nk.rotation.set(-pt*.55+v.hp*.7,v.tw*.5,0);o.hd.rotation.set(v.hp*.6-pt*.2,(a.look||0),0);o.jaw.rotation.x=-v.jw*.7;o.tail.rotation.set(-.75+.25*gal+(st==='crouch'?.5:0),.35*Math.sin(clock_t*(st==='crouch'?11:3)+x),0);
  const A0=new T.Vector3(),E=new T.Vector3(),F=new T.Vector3(),pole=new T.Vector3(),df=o.sp>.2?fw/o.sp:0,dr=o.sp>.2?rt_/o.sp:0,mv=Math.min(1,o.sp/1.6),stp=(run?.62:.3)*S.leg*1.5*mv;
  for(let i=0;i<4;i++){const s=i%2?-1:1,fr=i<2;A0.set(s*S.r*.72,-S.r*.25,(fr?-1:1)*l*.9).applyQuaternion(qa).add(o.up.position);
    const ph=o.ph+(run?(fr?0:2.5)+(i%2?.5:0):(i===0||i===3?0:Math.PI)),sw=Math.sin(ph)*stp,lift=Math.max(0,Math.cos(ph))*.32*S.leg*mv,air=fr?v.af:v.ah;
    F.set(A0.x*1.08+sw*dr,.05*S.head+lift,(fr?-1:1)*l*.9-v.z*.5-sw*df+(fr?.09:.04));
    if(P.scr&&i===0){F.z+=.16*P.scr;F.y+=.1*Math.max(0,-P.scr)}
    if(air>.02){const T_=pole.set(A0.x*(P.up?1.35:1),A0.y-S.leg*(P.up?.5:P.str?.55:1),A0.z+(fr?-1:1)*S.leg*(P.up?1.1:P.str?1.25:.5));F.lerp(T_,air)}
    if(P.paw&&fr&&(s===P.paw[0])){const q=P.paw[1];F.set(s*(S.r*1.5-q*S.r*2.6),S.hip*(q?1.25-.75*q:1.5),-l-S.leg*(q?1.25:.5));if(st==='strike'){o.root.updateMatrixWorld();const b=o.root.localToWorld(F.clone().add(new T.Vector3(0,.12,0))),c=o.root.localToWorld(F.clone().add(new T.Vector3(0,-.14,-.12)));trail(o,b,c,a.hv?2:1)}}
    if(o.fall>.1){F.lerp(E.set(A0.x,A0.y-S.leg*1.6,A0.z+(fr?-.25:.25)*S.leg),o.fall)}
    pole.set(0,.1,fr?1:-1);ik(A0,F,S.leg,S.leg,pole,E);if(ct&[2,4,8,16][i]){E.lerp(A0,.35);o.cap[['l','r','tl','tr'][i]].position.copy(E)}span(o.th[i],A0,E);span(o.sh[i],E,F);o.foot[i].position.copy(F).add(new T.Vector3(0,-.01,-S.r*.18))}
  if(ct&1)o.cap.h.position.copy(L(0,S.r*.45,l*1.15)).applyQuaternion(qa).add(o.up.position)}
function rig(K,boss,va=0){if(BST[K])return beast(K);VAR=va;const root=new T.Group(),up=new T.Group(),hd=new T.Group(),gear={},P={s:{arm:'#47589a',fore:'#2b2940',leg:'#47589a',shin:'#2b2940',boot:'#7d6f80'},k:{arm:'#8a93a8',fore:'#aeb9c8',leg:'#7a8498',shin:'#6e3f2b',boot:'#9cabbd'},v:{arm:'#e6a878',fore:'#7a4a2c',leg:'#4f8560',shin:'#6e3f2b',boot:'#5a3424'},n:{arm:'#2f3350',fore:'#4a4e6a',leg:'#2f3350',shin:'#4a4e6a',boot:'#1c1c2c'},m:{arm:'#e8d8b0',fore:'#e6a878',leg:'#c8682a',shin:'#e8dcc0',boot:'#7a4a2c'},d:{arm:'#c98858',fore:'#a8782c',leg:'#c98858',shin:'#a8782c',boot:'#6e3f2b'},h:{arm:'#4c6a44',fore:'#6e4a2c',leg:'#6a5238',shin:'#4a3426',boot:'#3a2820'},l:{arm:'#c23a4a',fore:'#8a93a8',leg:'#e0b040',shin:'#3a3450',boot:'#2b2433'},...XPAL}[K];
  root.add(up);up.add(hd);hd.position.y=1.62;const G=(k,...m)=>{gear[k]=grp(...m);return gear[k]};
  const o={K,root,up,hd,gear,ua:[],fa:[],hand:[],th:[],sh:[],foot:[]};
  for(let i=0;i<2;i++){const s=i?-1:1;                                     // 0＝右手邊
    o.ua[i]=bone(.075,.085,P.arm,K==='k'?'mail':0);o.fa[i]=bone(.055,.07,P.fore);o.hand[i]=ball(.065,'vmd'.includes(K)?(K==='d'?'#c98858':'#e6a878'):K==='k'?'#9cabbd':'#6e3f2b',0,6);
    o.th[i]=bone(.11,K==='s'||K==='m'?.17:K==='l'?.16:.13,P.leg,'sml'.includes(K)?'pleat':0);o.sh[i]=bone(.08,.075,P.shin);o.foot[i]=box(.13,.09,.27,P.boot);
    root.add(o.ua[i],o.fa[i],o.hand[i],o.th[i],o.sh[i],o.foot[i])}
  if(K==='s'){
    up.add(at(cyl(.2,.17,.5,'#957d88'),0,1.2,0),at(box(.1,.3,.05,'#e6a878'),0,1.3,.17),at(cyl(.2,.21,.1,'#dfe2e2'),0,.98,0),at(box(.12,.12,.06,'#ffffff'),0,.97,.2));
    up.add(G('b',at(cyl(.25,.22,.42,'#bd3530','lace',8),0,1.24,0),at(cyl(.15,.19,.08,'#191627'),0,1.47,0),at(box(.2,.26,.05,'#bd3530','lace'),0,.8,.22,-.15)));
    for(const[k,s]of[['l',1],['r',-1]])up.add(G(k,at(box(.09,.34,.3,'#bd3530','lace'),s*.34,1.26,0,0,0,s*.22),at(box(.12,.05,.32,'#f0c14b'),s*.31,1.44,0,0,0,s*.22)));
    for(const[k,s]of[['tl',1],['tr',-1]])up.add(G(k,at(box(.2,.3,.05,'#bd3530','lace'),s*.15,.8,.17,-.18,0,s*.1),at(box(.05,.3,.3,'#bd3530','lace'),s*.27,.8,0,0,0,s*.2),at(box(.24,.3,.05,'#bd3530','lace'),s*.13,.8,-.17,.18)));
    hd.add(face('#e6a878','#2b2940','',o),at(ball(.05,'#2b2940',0,6),0,.18,-.03),at(box(.16,.07,.05,'#8a1f2b'),0,-.07,.11));
    const horn=new T.Mesh(new T.TorusGeometry(.17,.022,4,10,Math.PI*.95),mat('#f0c14b'));
    hd.add(G('h',at(ball(.175,'#474660'),0,.06,0),at(cyl(.17,.27,.15,'#2b2940'),0,-.04,-.03),at(box(.32,.035,.1,'#f0c14b'),0,.06,.16),at(horn,0,.3,.15,0,0,Math.PI*1.02),at(ball(.035,'#fff0a0',0,6),0,.12,.18),at(box(.15,.08,.05,'#bd3530'),0,-.07,.13),at(box(.13,.02,.03,'#ffffff'),0,-.04,.16)));
  }else if(K==='k'){
    up.add(at(cyl(.21,.18,.5,'#8f7259','quilt'),0,1.2,0),at(cyl(.19,.24,.24,'#8f7259','quilt'),0,.86,0),at(cyl(.2,.2,.07,'#6e3f2b'),0,.98,0));
    up.add(G('b',at(cyl(.25,.22,.42,'#2c55a8'),0,1.24,0),at(cyl(.22,.3,.3,'#2c55a8','pleat'),0,.84,0),at(box(.06,.28,.03,'#f0c14b'),0,1.26,.24),at(box(.18,.06,.03,'#f0c14b'),0,1.31,.24),at(box(.06,.28,.03,'#f0c14b'),0,1.26,-.24)));
    for(const[k,s]of[['l',1],['r',-1]])up.add(G(k,at(ball(.14,'#9cabbd'),s*.3,1.45,0),at(ball(.12,'#66738f'),s*.33,1.36,0)));
    for(const[k,s]of[['tl',1],['tr',-1]])up.add(G(k,at(box(.17,.24,.06,'#aeb9c8'),s*.13,.72,.16,-.12)));
    hd.add(face('#e6a878','#7a4a2c','#2a5a9a',o),at(cyl(.15,.2,.1,'#8a93a8','mail'),0,-.13,0));
    const pl=new T.Mesh(new T.TorusGeometry(.17,.05,5,8,Math.PI*.75),mat('#d02a2a'));
    hd.add(G('h',at(cyl(.15,.165,.3,'#9cabbd'),0,.02,0),at(ball(.152,'#d6e2e6'),0,.15,0),at(box(.26,.045,.03,'#0c0a16'),0,.05,.155),...(o.slit=[-1,1].map(s=>at(box(.05,.024,.03,'#ffe8a0'),s*.062,.05,.16))),at(box(.035,.32,.03,'#f0c14b'),0,.03,.165),at(pl,0,.26,-.06,0,Math.PI/2,.4)));
  }else if(NEWR[K])NEWR[K](up,hd,G,o);
  else{
    up.add(at(cyl(.27,.2,.5,'#e6a878'),0,1.2,0),at(cyl(.21,.21,.09,'#6e3f2b'),0,.98,0),at(ball(.06,'#f0c14b',0,6),0,.98,.2));
    up.add(G('b',at(cyl(.29,.24,.44,'#5c6880','mail'),0,1.22,0),at(box(.08,.5,.03,'#6e3f2b'),0,1.24,.27,0,0,.6),at(box(.08,.5,.03,'#6e3f2b'),0,1.24,-.27,0,0,-.6)));
    const fur=(s)=>[at(new T.Mesh(new T.IcosahedronGeometry(.19,0),mat('#8f7259')),s*.27,1.45,.02,.3),at(new T.Mesh(new T.IcosahedronGeometry(.16,0),mat('#634b42')),s*.2,1.47,-.12,.8)];
    up.add(G('l',...fur(1)),G('r',...fur(-1)));
    for(const[k,s]of[['tl',1],['tr',-1]])up.add(G(k,at(box(.2,.28,.05,'#5c6880','mail'),s*.13,.8,.18,-.12),at(box(.05,.28,.28,'#5c6880','mail'),s*.25,.8,0,0,0,s*.15),at(box(.2,.28,.05,'#5c6880','mail'),s*.13,.8,-.18,.12)));
    hd.add(face('#e6a878','#b24c22','#1c7a8a',o));const bd=new T.Mesh(new T.ConeGeometry(.14,.36,6),mat('#df7a2e'));hd.add(at(bd,0,-.2,.08,Math.PI+.15),at(box(.07,.03,.07,'#f0c14b'),0,-.27,.1));
    hd.add(G('h',at(ball(.17,'#9cabbd'),0,.06,-.01),at(cyl(.172,.172,.045,'#f0c14b'),0,.05,-.01),at(box(.035,.2,.33,'#f0c14b'),0,.13,-.01),at(box(.035,.12,.03,'#d6e2e6'),0,.0,.16)));
  }
  o.va=va;setWeapon(o,CW[K]);
  if(boss){root.scale.setScalar(1.28);hd.add(at(cyl(.2,.16,.1,'#f0c14b',0,6),0,.27,0))}
  hd.children.forEach(q=>{if(q.isGroup&&!Object.values(gear).includes(q))bake(q)});bake(up);bake(hd);for(const q in gear)bake(gear[q],o.slit||[]);hd.scale.setScalar(1.17);if(o.slit)o.face.slit=o.slit;o.free=0;o.g=L(0,1.1,.4);o.d=L(0,1,.2).normalize();o.sg=L(-.3,1.1,.35);o.lean=0;o.tw=0;o.ph=0;o.px=null;o.sp=0;o.fall=0;o.cr=0;root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});scene3.add(root);return o}
/* 新職業的身體：n 忍者、m 僧兵、d 角鬥士、h 獵人、l 傭兵 */
const cone=(r,h,c,n=6,t=0)=>new T.Mesh(new T.ConeGeometry(r,h,n),mat(c,t)),two=fn=>{fn('l',1,'tl');fn('r',-1,'tr')};
const NEWR={
  n(up,hd,G,o){up.add(at(cyl(.2,.17,.5,'#2f3350'),0,1.2,0),at(cyl(.21,.21,.1,'#8a2430'),0,.98,0),at(box(.05,.4,.03,'#8a2430'),.12,.78,-.2,.2),at(cyl(.2,.24,.2,'#2f3350'),0,.86,0),at(box(.05,.5,.03,'#4a4e6a'),0,1.24,.2,0,0,.7),at(box(.05,.5,.03,'#4a4e6a'),0,1.24,.2,0,0,-.7));
    up.add(G('b',at(cyl(.23,.2,.34,'#3c4066','mail'),0,1.27,0)));two((k,s,t)=>{up.add(G(k,at(box(.13,.16,.22,'#4a4e6a'),s*.3,1.4,0,0,0,s*.3)));up.add(G(t,at(box(.17,.2,.05,'#4a4e6a'),s*.13,.76,.17,-.12)))});
    hd.add(face('#e6a878','#1c1c2c','#c03040',o),at(cyl(.145,.13,.15,'#2f3350'),0,-.075,.012),at(cyl(.13,.17,.1,'#2f3350'),0,-.15,0),at(box(.05,.05,.42,'#8a2430'),.05,-.13,-.24,-.5,.3),at(box(.05,.05,.34,'#8a2430'),-.05,-.15,-.2,-.8,-.3));
    hd.add(G('h',at(ball(.162,'#2f3350'),0,.05,-.015),at(cyl(.166,.166,.05,'#1c1c2c'),0,.09,.0),at(box(.15,.07,.03,'#9fb0cc'),0,.1,.155)))},
  m(up,hd,G,o){up.add(at(cyl(.23,.2,.5,'#e8d8b0'),0,1.2,0),at(cyl(.23,.27,.26,'#c8682a','pleat'),0,.84,0),at(cyl(.22,.22,.08,'#6e3f2b'),0,.98,0));for(let i=0;i<9;i++){const a=-1.6+i*.4;up.add(at(ball(.035,'#5a2c1c',0,5),Math.sin(a)*.17,1.36-.13*Math.cos(a),.13+.1*Math.cos(a)))}
    up.add(G('b',at(box(.2,.62,.04,'#c8682a'),0,1.22,.2,0,0,.62),at(box(.2,.62,.04,'#c8682a'),0,1.22,-.2,0,0,-.62)));two((k,s,t)=>{up.add(G(k,at(ball(.14,k==='l'?'#c8682a':'#e8d8b0'),s*.29,1.42,0)));up.add(G(t,at(box(.2,.34,.04,'#c8682a','pleat'),s*.13,.76,.2,-.12)))});
    hd.add(face('#e6a878','#e6a878','#4a2a1a',o),at(box(.025,.025,.02,'#c03040'),0,.1,.13));for(const f of o.face.brow)f.material=mat('#4a2a1a');
    hd.add(G('h',at(cone(.33,.2,'#c8a050',10),0,.17,-.01),at(cyl(.335,.335,.02,'#8a6430',0,10),0,.07,-.01)))},
  d(up,hd,G,o){up.add(at(cyl(.27,.2,.5,'#c98858'),0,1.2,0),at(cyl(.2,.25,.2,'#8a2430','pleat'),0,.84,0),at(cyl(.22,.22,.1,'#a8782c'),0,.97,0),at(ball(.055,'#f0c14b',0,6),0,.97,.21));
    up.add(G('b',at(box(.09,.6,.04,'#6e3f2b'),0,1.22,.24,0,0,.75),at(box(.09,.6,.04,'#6e3f2b'),0,1.22,-.24,0,0,-.75),at(cyl(.1,.1,.03,'#f0c14b',0,8),0,1.25,.26,Math.PI/2)));
    up.add(G('l',at(ball(.17,'#c8963a'),.3,1.42,0),at(cyl(.12,.15,.1,'#a8782c'),.35,1.3,0,0,0,.3),at(box(.03,.2,.22,'#f0c14b'),.2,1.54,0)),G('r',at(cyl(.095,.095,.06,'#6e3f2b'),-.3,1.36,0,0,0,-.2)));two((k,s,t)=>up.add(G(t,at(box(.09,.32,.04,'#6e3f2b'),s*.08,.76,.21,-.1),at(box(.09,.3,.04,'#6e3f2b'),s*.19,.77,.16,-.1,s*.5),at(box(.05,.05,.03,'#f0c14b'),s*.08,.64,.24))));
    hd.add(face('#c98858','#2b1a18','#3a5a2a',o));hd.add(G('h',at(ball(.172,'#c8963a'),0,.05,-.01),at(cyl(.27,.27,.02,'#c8963a',0,10),0,.05,0),at(box(.045,.19,.4,'#c22f38'),0,.25,-.03),at(box(.06,.05,.42,'#a8782c'),0,.17,-.03),at(cyl(.155,.15,.13,'#a8782c'),0,-.07,.01),at(box(.24,.05,.03,'#0c0a16'),0,.012,.158),...(o.slit=[-1,1].map(s=>at(box(.05,.026,.03,'#ffe8a0'),s*.06,.012,.163)))))},
  h(up,hd,G,o){up.add(at(cyl(.2,.17,.5,'#4c6a44'),0,1.2,0),at(cyl(.19,.25,.22,'#4c6a44'),0,.86,0),at(cyl(.21,.21,.08,'#6e4a2c'),0,.98,0),at(cyl(.07,.06,.46,'#6e4a2c'),-.1,1.26,-.24,0,0,.35));for(let i=0;i<4;i++)up.add(at(box(.015,.16,.05,i%2?'#e8dcc0':'#bd3530'),-.2+i*.03,1.55,-.24+.02*(i%2),0,0,.35));
    up.add(G('b',at(cyl(.225,.2,.36,'#8a6038'),0,1.26,0),at(box(.05,.52,.03,'#4a3426'),0,1.24,.22,0,0,-.7)));two((k,s,t)=>{up.add(G(k,at(ball(.12,'#8a6038'),s*.28,1.42,0)));up.add(G(t,at(box(.16,.26,.05,'#8a6038'),s*.13,.75,.17,-.12)))});
    hd.add(face('#e6a878','#a8642c','#3a7a3a',o),at(cyl(.15,.24,.12,'#3c5636'),0,-.16,-.02));hd.add(G('h',at(ball(.172,'#3c5636'),0,.045,-.03),at(cone(.15,.3,'#3c5636',7),0,.13,-.16,.95),at(box(.02,.2,.05,'#e8dcc0'),.16,.16,-.05,.4,0,-.2)))},
  l(up,hd,G,o){up.add(at(cyl(.22,.18,.5,'#c23a4a','pleat'),0,1.2,0),at(cyl(.2,.27,.24,'#e0b040','pleat'),0,.86,0),at(cyl(.21,.21,.08,'#3a2430'),0,.98,0),at(ball(.13,'#e0b040','pleat'),.31,1.38,0),at(ball(.13,'#c23a4a','pleat'),-.31,1.38,0));
    up.add(G('b',at(cyl(.245,.21,.4,'#9cabbd'),0,1.24,0),at(cyl(.25,.25,.05,'#f0c14b'),0,1.42,0),at(box(.03,.34,.03,'#d6e2e6'),0,1.25,.235)));two((k,s,t)=>{up.add(G(k,at(box(.2,.09,.24,'#9cabbd'),s*.31,1.5,0,0,0,s*-.35)));up.add(G(t,at(box(.17,.26,.05,'#8a93a8'),s*.13,.74,.19,-.14)))});
    hd.add(face('#e6a878','#5a3424','#4a6a9a',o),at(box(.12,.05,.05,'#5a3424'),0,-.115,.12),at(box(.09,.02,.03,'#5a3424'),0,-.042,.145));
    hd.add(G('h',at(cyl(.3,.3,.035,'#3a2a50',0,10),0,.1,0),at(cyl(.17,.18,.1,'#3a2a50',0,8),0,.15,0),at(box(.05,.06,.44,'#e0b040'),-.17,.2,-.12,.3,.3),at(box(.05,.06,.34,'#c23a4a'),-.11,.24,-.14,.5,.1)))}};
/* 武器模型：原點在握把，刀身朝 +Y */
function weaponMesh(id,va=0){VAR=va;const w=new T.Group(),o={w,len:.85,hold:-.17};
  if(id==='kat'){w.add(at(cyl(.018,.018,.3,'#2b2940'),0,-.12,0),at(cyl(.05,.05,.015,'#f0c14b'),0,.05,0),at(box(.018,.8,.05,'#d6e2e6'),0,.46,0),at(box(.02,.78,.015,'#ffffff'),0,.46,.022));o.len=.86}
  else if(id==='sns'){w.add(at(cyl(.02,.02,.18,'#6e3f2b'),0,-.05,0),at(ball(.035,'#f0c14b',0,6),0,-.16,0),at(box(.26,.03,.04,'#f0c14b'),0,.06,0),at(box(.065,.72,.02,'#d6e2e6'),0,.44,0),at(box(.02,.6,.025,'#ffffff'),0,.4,0));o.len=.8;
    const s=new T.Group(),sh=new T.Shape();sh.moveTo(-.26,.3);sh.lineTo(0,.34);sh.lineTo(.26,.3);sh.lineTo(.26,-.02);sh.lineTo(.16,-.26);sh.lineTo(0,-.4);sh.lineTo(-.16,-.26);sh.lineTo(-.26,-.02);const fr=(sc,c,t)=>{const ge=new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});const uv=ge.attributes.uv,ps=ge.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/.56+.5,ps.getY(i)/.76+.53);const m=new T.Mesh(ge,mat(vc(c),t));m.scale.set(sc,sc,1);return m};
    s.add(at(fr(1,'#9cabbd'),0,0,0),at(fr(.88,'#ffffff','shield'+VAR),0,0,.035),at(fr(.88,'#a87440','wood'),0,0,-.012),at(ball(.05,'#f0c14b',0,6),0,-.02,.06));s.children[0].position.z=-.02;s.children[1].position.z=-.035;s.children[1].rotation.y=0;s.children[2].position.z=.0;
    o.shield=s}
  else if(id==='axe'){w.add(at(cyl(.022,.022,1.15,'#7a4a2c'),0,.2,0),at(box(.05,.12,.07,'#66738f'),0,.72,0));const a=new T.Shape();a.moveTo(.02,.07);a.lineTo(.26,.2);a.quadraticCurveTo(.34,0,.22,-.24);a.lineTo(.02,-.06);const m=new T.Mesh(new T.ExtrudeGeometry(a,{depth:.03,bevelEnabled:false}),mat('#d6e2e6'));m.position.set(0,.72,-.015);w.add(m);o.axe=1;o.hold=-.3;o.len=.85}
  else if(id==='spr'){w.add(at(cyl(.02,.02,2.05,'#8a3a2c'),0,.45,0),at(cyl(.035,.03,.1,'#f0c14b'),0,1.44,0),at(ball(.06,'#bd3530',0,6),0,1.36,0));const m=new T.Mesh(new T.ConeGeometry(.05,.36,4),mat('#d6e2e6'));w.add(at(m,0,1.66,0));o.len=1.8;o.hold=.42}
  else if(id==='dul'){const b=()=>grp(at(cyl(.018,.018,.18,'#2b2940'),0,-.05,0),at(cyl(.045,.045,.015,'#f0c14b'),0,.05,0),at(box(.018,.52,.048,'#d6e2e6'),0,.31,0),at(box(.02,.5,.014,'#ffffff'),0,.31,.022));w.add(b());o.off=b();o.len=.58}
  else if(id==='fst'){const b=()=>grp(at(box(.15,.15,.16,'#8a2430'),0,.02,0),at(box(.17,.05,.18,'#d6e2e6'),0,.1,0),...[-1,0,1].map(i=>at(cone(.022,.07,'#ffffff',4),i*.055,.155,0)),at(cyl(.075,.065,.12,'#f0c14b'),0,-.09,0));w.add(b());o.off=b();o.len=.2}
  else if(id==='ton'){const b=()=>grp(at(cyl(.026,.026,.66,'#7a4a2c'),0,.16,.05),at(cyl(.02,.02,.14,'#2b2940'),0,0,-.01,Math.PI/2),at(cyl(.032,.032,.05,'#f0c14b'),0,.47,.05),at(cyl(.032,.032,.05,'#f0c14b'),0,-.15,.05));w.add(b());o.off=b();o.len=.5}
  else if(id==='scy'){w.add(at(cyl(.022,.026,1.75,'#3a2430'),0,.35,0),at(cyl(.04,.04,.1,'#c0a0ff'),0,1.16,0));const a=new T.Shape();a.moveTo(-.04,.06);a.quadraticCurveTo(.5,.2,.86,-.3);a.quadraticCurveTo(.46,-.02,-.02,-.08);const m=new T.Mesh(new T.ExtrudeGeometry(a,{depth:.03,bevelEnabled:false}),mat('#d6e2e6'));m.position.set(0,1.2,-.015);w.add(m);const e=m.clone();e.material=mat('#c0a0ff');e.scale.set(.97,.5,.5);e.position.set(0,1.21,-.03);w.add(e);o.axe=1;o.hold=-.42;o.len=1.25}
  else if(id==='odc'){w.add(at(cyl(.022,.022,.5,'#8a2430'),0,-.2,0),at(cyl(.065,.065,.02,'#f0c14b'),0,.07,0),at(box(.022,1.3,.065,'#d6e2e6'),0,.74,0),at(box(.024,1.27,.018,'#ffffff'),0,.74,.03),at(box(.021,.16,.05,'#d6e2e6'),0,1.44,-.02,-.2),at(ball(.035,'#f0c14b',0,6),0,-.46,0));o.len=1.42;o.hold=-.32}
  else if(id==='nag'){w.add(at(cyl(.021,.021,1.75,'#2b2940'),0,.25,0),at(cyl(.045,.03,.12,'#f0c14b'),0,1.12,0),at(box(.02,.36,.075,'#d6e2e6'),0,1.34,.0),at(box(.02,.2,.06,'#d6e2e6'),0,1.58,-.05,-.4),at(box(.022,.36,.018,'#ffffff'),0,1.34,.034),at(cyl(.032,.032,.06,'#f0c14b'),0,-.6,0));o.len=1.6;o.hold=-.4}
  else if(id==='kus'){w.add(at(cyl(.02,.022,.5,'#6e3f2b'),0,.06,0));const a=new T.Shape();a.moveTo(-.02,.05);a.quadraticCurveTo(.26,.08,.36,-.16);a.quadraticCurveTo(.2,0,-.02,-.03);const m=new T.Mesh(new T.ExtrudeGeometry(a,{depth:.022,bevelEnabled:false}),mat('#d6e2e6'));m.position.set(0,.3,-.011);w.add(m);o.axe=1;const q=new T.Group();for(let i=0;i<7;i++)q.add(at(box(i%2?.045:.02,.05,i%2?.02:.045,'#aeb9c8'),0,.06+i*.055,0));q.add(at(ball(.07,'#474660',0,6),0,.5,0));o.off=q;o.len=.45}
  else if(id==='trd'){w.add(at(cyl(.02,.02,1.9,'#8a6430'),0,.4,0),at(box(.36,.04,.04,'#c8963a'),0,1.36,0));for(const s of[-1,0,1])w.add(at(cyl(.014,.018,s?.26:.36,'#d6e2e6',0,5),s*.16,s?1.5:1.55,0),at(cone(.034,.12,'#ffffff',4),s*.16,s?1.66:1.76,0));o.len=1.8;o.hold=.42}
  else if(id==='bow'){w.add(at(cyl(.009,.009,.74,'#e8dcc0',0,5),0,.3,0),at(cone(.024,.08,'#d6e2e6',4),0,.7,0),at(box(.06,.1,.01,'#bd3530'),0,-.02,0));const q=new T.Group(),P=[[0,0],[.3,.05],[.55,-.05],[.72,-.17]];for(const s of[-1,1])for(let i=0;i<3;i++){const[a,b]=P[i],[c,d]=P[i+1],m=bone(.022-.004*i,.026-.004*i,i?'#8a5a2c':'#4a2a1a');span(m,L(0,s*a,b),L(0,s*c,d));q.add(m)}o.off=q;o.bow=1;o.len=.7}
  else if(id==='xbw'){w.add(at(box(.06,.72,.07,'#7a4a2c'),0,.16,0),at(box(.03,.5,.02,'#e8dcc0'),0,.36,.045),at(box(.03,.12,.09,'#4a2a1a'),0,-.02,-.06));for(const s of[-1,1])w.add(at(box(.3,.045,.04,'#9cabbd'),s*.15,.46,.01,0,0,-s*.25),at(box(.32,.008,.01,'#f6ead0'),s*.15,.3,.02,0,0,s*.27));w.add(at(cyl(.011,.011,.44,'#e8dcc0',0,5),0,.4,.065),at(cone(.025,.07,'#d6e2e6',4),0,.65,.065));o.hold=.3;o.len=.6;o.xbow=1}
  else if(id==='knf'){const b=()=>grp(at(cyl(.014,.014,.1,'#2b2940'),0,-.02,0),at(box(.012,.2,.04,'#d6e2e6'),0,.13,0),at(cone(.02,.06,'#ffffff',4),0,.25,0),at(new T.Mesh(new T.TorusGeometry(.022,.007,4,8),mat('#aeb9c8')),0,-.09,0));w.add(b());o.off=b();o.len=.28}
  else if(id==='non'){o.len=.2}
  else{w.add(at(cyl(.026,.026,1.2,'#6e3f2b'),0,.2,0),at(box(.2,.2,.42,'#66738f'),0,.8,0),at(box(.22,.22,.08,'#aeb9c8'),0,.8,.2),at(box(.22,.22,.08,'#aeb9c8'),0,.8,-.2),at(cyl(.05,.05,.26,'#f0c14b'),0,.8,0));o.hold=-.3;o.len=.95}
  return o}
/* ---- 斷肢：切下來的部分變成碎塊飛出去，身上留下切口 ---- */
const BL={l:0,r:1,tl:2,tr:3},LIMB={l:0,r:1,tl:0,tr:1};
/* 把不會動的零件併成一個網格，減少繪圖次數；顏色改存在頂點上 */
const vmats=new Map();function vmat(tx){let m=vmats.get(tx);if(!m){m=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad,map:tx||null});vmats.set(tx,m)}return m}
function bake(G,keep=[]){const by=new Map();for(const m of G.children)if(m.isMesh&&!m.isInstancedMesh&&!keep.includes(m)&&m.material.isMeshToonMaterial&&!m.material.vertexColors&&m.visible&&!m.children.length){const k=m.material.map||null;if(!by.has(k))by.set(k,[]);by.get(k).push(m)}
  for(const[k,L]of by){if(L.length<2)continue;const P=[],N_=[],U=[],Cc=[];for(const m of L){m.updateMatrix();const q=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix),a=q.attributes,c=m.material.color;for(const v of a.position.array)P.push(v);for(const v of a.normal.array)N_.push(v);for(const v of a.uv.array)U.push(v);for(let i=0;i<a.position.count;i++)Cc.push(c.r,c.g,c.b);G.remove(m)}
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('normal',new T.Float32BufferAttribute(N_,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setAttribute('color',new T.Float32BufferAttribute(Cc,3));const r=new T.Mesh(ge,vmat(k));r.castShadow=L[0].castShadow;r.receiveShadow=L[0].receiveShadow;r.baked=1;G.add(r)}return G}
function free(root){root.traverse(m=>{if(m.isMesh)m.geometry.dispose()})}
function limbParts(o,k){if(o.beast)return k==='h'?[o.hd]:[o.sh[BL[k]],o.foot[BL[k]]];const i=LIMB[k];return k==='h'?[o.hd]:k[0]==='t'?[o.sh[i],o.foot[i]]:i?[o.fa[i],o.hand[i],o.shield,o.off]:[o.fa[i],o.hand[i],o.wp]}
function setCut(o,c){o.cut=c;o.cap=o.cap||{};for(const k of CUTS){const on=!!(c&CB[k]);for(const m of limbParts(o,k))if(m)m.visible=!on;if(on&&!o.cap[k]){const m=o.cap[k]=ball(k==='h'?.1:.075,SET.blood?'#a01824':'#e8dcc0',0,6);o.root.add(m)}if(o.cap[k])o.cap[k].visible=on}}
function sever(id,k){const o=rigs.get(id);if(!ok||!o||!SET.limb)return;o.root.updateMatrixWorld();const w=new T.Group(),P=limbParts(o,k).filter(m=>m&&m.visible),b=new T.Box3();if(!P.length)return;for(const m of P)b.expandByObject(m);const c=b.getCenter(new T.Vector3());w.position.copy(c);
  for(const m of P){const q=m.clone(true),src=[];m.traverse(x=>src.push(x));let i=0;q.traverse(x=>{const y=src[i++];if(y.om&&o.fl)x.material=y.om});m.matrixWorld.decompose(q.position,q.quaternion,q.scale);q.position.sub(c);w.add(q)}
  scene3.add(w);const a=Math.atan2(c.z-cam.position.z,c.x-cam.position.x)+rnd(-.9,.9),v=k==='h'?1.6:1.9;deb.push({w,v:new T.Vector3(Math.cos(a)*v,k==='h'?4.4:rnd(2.8,3.8),Math.sin(a)*v),r:rnd(-9,9),q:rnd(-9,9),l:4,bl:1.1});
  (o.jet||(o.jet=[])).push({k,t:k==='h'?2.2:1.5});blood({x:c.x,u:c.y,y:c.z},26)}
function jets(o,dt){if(!o.jet||!SET.blood)return;for(const j of o.jet){j.t-=dt;const m=o.cap&&o.cap[j.k];if(j.t<=0||!m)continue;if(Math.random()<dt*70*(.4+.6*Math.abs(Math.sin(j.t*9)))){m.getWorldPosition(tv);put(tv.x,tv.y,tv.z,[rnd(-.7,.7),j.k==='h'?rnd(2,3.6)*Math.min(1,j.t):rnd(.3,1.6),rnd(-.7,.7)],pick(['#8a1420','#c0242c','#e0484a']),rnd(.5,.9),10,Math.random()<.3)}}o.jet=o.jet.filter(j=>j.t>0)}
function setWeapon(o,id){if(o.wid===id)return;for(const m of[o.wp,o.shield,o.off])if(m){free(m);o.root.remove(m)}const q=weaponMesh(id,o.va);bake(q.w);if(q.off)bake(q.off);for(const m of o.str||[])o.root.remove(m);o.str=q.bow?[0,1].map(()=>{const m=bone(.005,.005,'#f6ead0');o.root.add(m);return m}):null;o.wid=id;o.cut=-1;o.wp=q.w;o.shield=q.shield||null;o.off=q.off||null;o.axe=q.axe;o.len=q.len;o.hold=q.hold;for(const m of[o.wp,o.shield,o.off])if(m){m.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true}});o.root.add(m)}o.tr=null}
/* 換護甲：把另一種身體的盔甲零件移過來 */
function setSuit(o,k){if(o.sk===k)return;if(!o.sk&&k===o.K){o.sk=k;return}const r=rig(k,false,0);scene3.remove(r.root);for(const q in o.gear)if(o.gear[q].parent)o.gear[q].parent.remove(o.gear[q]);o.gear=r.gear;for(const q in o.gear)(q==='h'?o.hd:o.up).add(o.gear[q]);o.sk=k}

/* ---- 姿勢：握把位置、刀的方向（s＝＋1 右、－1 左） ---- */
const side=a=>a.endsWith('L')?-1:a.endsWith('R')?1:0;
function pose(st,ad,t,dur,mir,shield,W){if(st==='skill')return skillPose(ad,t,mir,shield,W);{const q=newPose(W,st,ad,t,dur,mir)||(W==='spr'||W==='trd')&&spearPose(st,ad,t,dur);if(q)return q}let s=side(ad)*mir,U=ad[0]==='U',H=ad==='U',g,d,rl=0,lg=0,lean=0,tw=0,sg=[-.32,1.12,.36],k=18,cr=.04;
  const S=(r,u,f)=>[r*s,u,f];
  if(st==='wind'&&ad!=='S'){k=16;/* 起手：整個人往出刀的反方向擰，刀舉到最高最遠，遠處和被圍的時候都看得出方向 */
    lg=.3;rl=-s*.2;k=13;if(ad==='T'){g=[.46,1.5,-.2];d=[-.12,-.04,1];tw=-1;lean=.06;cr=.24;sg=[-.1,1.45,.55]}else if(H){g=[.06,2.02,-.02];d=[.04,1,-.22];lean=-.3;cr=.12;sg=[-.2,1.85,.1]}else if(U){g=S(.62,1.8,-.04);d=S(.85,.9,-.12);tw=-s*.8;lean=-.16;cr=.14}else{g=S(.7,.86,-.12);d=S(1.2,-.32,-.22);tw=-s*1.05;lean=.16;cr=.26}}
  else if((st==='strike'||st==='recover')&&ad!=='S'){lg=-.32;rl=s*.18;const q=st==='recover'?1:clamp(t/.15,0,1);k=60;
    if(ad==='T'){g=[.04,1.24,.3+.62*q];d=[-.02,.02,1];lean=.42;tw=.55;cr=.24}
    else{const mid=H?[[0,1.45,.62],[0,.35,1]]:U?[S(.08,1.3,.68),S(.15,.12,1)]:[S(.1,1.1,.66),S(.25,.0,1)],a=H?[[.02,2.0,.05],[0,.9,-.3]]:U?[S(.6,1.8,.05),S(.9,.7,-.15)]:[S(.68,.88,.0),S(1.1,-.2,-.1)],b=H?[[0,.7,.62],[0,-.75,.7]]:U?[S(-.5,.72,.4),S(-.95,-.5,.2)]:[S(-.5,1.68,.36),S(-.9,.8,.15)];
      const m=(p,q2,x)=>p.map((v,i)=>v+(q2[i]-v)*x),h=q<.5?q*2:q*2-1;g=q<.5?m(a[0],mid[0],h):m(mid[0],b[0],h);d=q<.5?m(a[1],mid[1],h):m(mid[1],b[1],h);tw=s*(-.9+1.9*q);lean=.12+(H?.34:.22)*q;cr=H||U?.14+.1*q:.24-.08*q}
    if(st==='recover'&&t>dur*.6){k=12;return pose('ready',ad==='T'?'U':ad,0,1,mir,shield,W)}}
  else if(st==='block'||ad==='S'&&(st==='wind'||st==='strike'||st==='recover')){k=30;cr=.08;if(shield){g=[.42,1.0,.0];d=[.3,.85,-.2];sg=ad==='S'?(st==='strike'||st==='recover'?[0,1.3,.85]:[-.3,1.2,.1]):H?[-.02,1.62,.48]:[s*.2,U?1.35:1.0,.52];if(ad==='S'&&st==='strike')lean=.3}
    else if(H||ad==='T'){g=[.32,1.68,.42];d=[-1,.12,.1]}else{g=S(.34,1.08,.45);d=S(.08,1,.12)}}
  else if(st==='hit'){k=26;g=[.3,.95,.28];d=[.6,-.3,.4];lean=-.32;tw=.4;sg=[-.45,.95,.1]}
  else if(st==='stag'||st==='back'){k=20;g=[.5,1.5,.02];d=[.55,.7,-.2];lean=-.3;sg=[-.5,1.3,.0];if(st==='back'){lean=-.1;g=[.2,1.2,.35];d=[.2,.9,.2]}}
  else if(st==='dead'){k=8;g=[.35,.75,.3];d=[.2,-.8,.5];sg=[-.4,.7,.2]}
  else if(st==='charge'){k=14;const j=Math.sin(t*22)*.03;g=[.2,1.72+j,.05];d=[.35,.75,-.5];lean=.34;sg=[-.35,1.5,.3]}
  else if(st==='spin'){k=20;g=[.62,1.12,.1];d=[1,-.02,.05];lean=.12;sg=[-.6,1.1,.1];cr=.14}
  else if(st==='roar'){k=10;const j=Math.sin(t*40)*.02;g=[.62+j,1.35,-.05];d=[.8,.45,-.1];sg=[-.62-j,1.35,-.05];lean=-.28;return{g,d,lean,tw:0,sg,k,cr:.12,free:1,hd:-.45}}
  else if(st==='roll'){k=30;return{g:[.2,1.0,.4],d:[.3,.2,-.9],lean:1.15,tw:0,sg:[-.2,.95,.4],k,cr:.36,free:1,hd:-.5,roll:1}}
  else if(st==='hop'){k=18;g=[.2,1.15,.35];d=[.15,.9,.25];lean=.16;cr=.16}
  else if(st==='guard'&&shield){k=12;g=[.42,1.05,.05];d=[.3,.85,-.2];sg=[-.04,1.22,.5];lean=.12;cr=.1}
  else if(st==='emote'||st==='fear')return emotePose(st==='fear'?'fear':ad,t,shield)
  else if(st==='run'){k=12;g=[.36,.95,-.02];d=[.25,-.25,-.8];lean=.3;sg=[-.36,1.05,.2]}
  else{k=11;if(H||ad==='T'||ad==='S'){g=[.04,1.12,.42];d=[0,.92,.35]}else if(U){g=S(.26,1.28,.34);d=S(.38,.9,.05)}else{g=S(.3,.92,.3);d=S(.5,-.42,.6)}if(shield)sg=H?[-.12,1.42,.42]:[s*.16-.1,U?1.25:.95,.44];if(shield)g=[g[0]*.4+.3,g[1],g[2]]}
  if(shield&&st==='strike')g=[g[0]+.08,g[1],g[2]];return{g,d,lean,tw,sg,k,cr,rl,lg}}
/* 長槍：左鍵刺、右鍵橫掃 */
function spearPose(st,ad,t,dur){const P={g:[.2,1.02,.12],d:[-.1,.14,1],lean:.05,tw:-.25,sg:[-.3,1.1,.35],k:14,cr:.06},y=ad[0]==='U'?.24:ad[0]==='D'?-.24:.02,x=ad.endsWith('L')?.1:ad.endsWith('R')?-.12:0;
  if(st==='ready'){P.d=[-.1+x*.5,.14+y*.5,1];return P}
  if(st==='wind'){if(ad==='T'){P.g=[.6,1.12,-.22];P.d=[1.1,.05,-.55];P.tw=-1.15;P.cr=.16}else{P.g=[.4,1.16+y*.5,-.5];P.d=[-.14+x*.7,y*1.1,1];P.tw=-.95;P.lean=-.12;P.cr=.18}P.lg=.3;P.k=14;return P}
  if(st==='strike'||st==='recover'){const q=st==='recover'?1:clamp(t/.13,0,1);P.k=60;if(ad==='T'){const a=1.5-2.7*q;P.g=[.12*Math.cos(a),1.12,.36];P.d=[Math.sin(a),.02,Math.cos(a)];P.tw=-.6+1.2*q;P.lean=.12}else{P.g=[.12,1.15+y*.5,-.05+.85*q];P.d=[-.06+x*.3,y*.6,1];P.lean=.42;P.tw=.5;P.cr=.22}P.lg=-.34;if(st==='recover'&&t>dur*.5){P.k=12;return spearPose('ready',ad,0,1)}return P}
  if(st==='block'){P.g=[.42,1.12,.36];P.d=[-1,ad==='U'?.05:.45,.05];P.k=28;return P}
  return null}
/* 新武器的姿勢：fst 拳套、ton 雙枴棍、kus 鎖鐮、bow 弓、xbw 弩、knf 飛刀；od＝左手武器的方向 */
function newPose(W,st,ad,t,dur,mir){const S=Math.sin,s=(side(ad)||1)*mir,up=ad[0]==='U',lo=ad[0]==='D',rdy=st==='ready'||st==='emote0',W_=st==='wind',X=st==='strike'||st==='recover',q=st==='strike'?clamp(t/.11,0,1):1;if(st==='recover'&&t>dur*.55)return newPose(W,'ready',ad,t,1,mir);const P={g:0,d:[0,.2,1],sg:0,od:[0,.2,1],lean:.08,tw:0,k:16,cr:.06,free:1};
  if(W==='fst'||W==='ton'){const T_=W==='ton',b=.03*S(clock_t*7),R=s>0;if(rdy){P.g=[.2,1.3+b,.42];P.sg=[-.17,1.36-b,.5];P.cr=.1;P.lean=.12;if(T_){P.g=[.24,1.2+b,.42];P.sg=[-.24,1.28-b,.46];P.d=[.18,-.25,-1];P.od=[-.18,-.25,-1]}return P}
    if(st==='block'){P.k=30;P.cr=.12;P.g=[.12,up?1.5:1.3,.42];P.sg=[-.12,up?1.52:1.34,.42];P.d=T_?[.1,1,.1]:[-.1,1,.2];P.od=T_?[-.1,1,.1]:[.1,1,.2];return P}
    if(!W_&&!X)return null;const hi=ad==='U'?1.62:up?1.5:lo?1.05:1.35;let a,o_;if(W_){a=[.56,hi+(up?.14:0),-.34];P.tw=R?-1.1:1.1;P.k=15;P.lean=-.1;P.lg=.24;P.cr=lo?.3:.17}else{P.k=60;a=[-.02+.1*(1-q),lo?1.0+.5*q:ad==='U'?1.7-.3*q:1.38,.2+.68*q];P.tw=(R?1:-1)*q;P.lean=.34;P.lg=-.28;P.cr=.18}
    o_=[-.16,1.38,.36];const fd=T_?(W_?[.35,.15,-1]:[1.1*Math.cos(1.6*q),.05,-1+2*q]):[0,ad==='U'?-.3:lo&&X?.8:.05,1],gd=T_?[-.2,-.2,-1]:[0,.3,1];if(R){P.g=a;P.d=fd;P.sg=o_;P.od=gd}else{P.sg=[-a[0],a[1],a[2]];P.od=[-fd[0],fd[1],fd[2]];P.g=[.16,1.38,.36];P.d=[-gd[0],gd[1],gd[2]]}return P}
  if(W==='kus'){const a=clock_t*13;if(rdy||st==='run'){P.g=[.32,1.1,.34];P.d=[.1,1,.15];P.sg=[-.36,1.3,.2];P.od=[-.25,S(a),Math.cos(a)];P.cr=.08;P.k=st==='run'?12:14;return P}
    if(ad==='T'&&(W_||X)){P.g=[.34,1.1,.2];P.d=[.2,1,0];if(W_){P.sg=[-.3,1.75,.05];P.od=[S(a*1.4),.15,Math.cos(a*1.4)];P.tw=.4}else{P.k=60;P.sg=[-.02,1.35,.35+.5*q];P.od=[.04,0,1];P.tw=-.4;P.lean=.2}return P}return null}
  if(W==='bow'){if(rdy){P.g=[.26,1.02,.24];P.d=[-.35,-.35,1];P.sg=[-.28,1.12,.42];P.up=1;return P}
    if(ad==='T'&&(W_||X)){const d=W_?Math.min(1,t/.7):0;P.sg=[-.1,1.45,.6];P.g=W_?[.02+.16*d,1.45,.5-.46*d]:[.24,1.46,-.08];P.d=[-.16,0,1];P.tw=-.45;P.up=1;P.k=W_?22:40;P.draw=W_?1:0;P.lean=0;if(X)P.gone=1;return P}
    if(st==='block'){P.g=[.2,1.1,.3];P.d=[0,1,.2];P.sg=[-.05,1.35,.55];P.up=1;P.tilt=.9;return P}return null}
  if(W==='xbw'){P.free=0;P.od=0;if(rdy){P.g=[.2,1.08,.2];P.d=[-.12,-.12,1];return P}
    if(ad==='T'&&(W_||X)){P.g=X?[.14,1.44,.04+.06*q]:[.14,1.42,.16];P.d=[-.05,X?.25*(1-q):0,1];P.k=X?50:26;P.tw=-.2;return P}
    if(st==='recover'){P.g=[.2,1.0,.25];P.d=[-.1,-.7,.7];return P}return null}
  if(W==='knf'){if(rdy){P.g=[.26,1.18,.36];P.d=[.1,.8,.5];P.sg=[-.24,1.12,.38];P.od=[-.2,.8,.4];return P}
    if(ad==='T'&&(W_||X)){P.sg=[-.22,1.3,.4];P.od=[-.1,.8,.4];if(W_){P.g=[.34,1.7,-.12];P.d=[.1,.7,-.7];P.tw=-.5}else{P.k=60;P.g=[.02,1.4-.1*q,.3+.55*q];P.d=[0,.1,1];P.tw=.5;P.lean=.22;P.gone=1}return P}return null}
  if(W==='odc'&&rdy)return{...P,free:0,od:0,g:[.26,1.16,.26],d:[.22,.62,-.75],tw:-.2,cr:.08};
  if(W==='nag'&&rdy)return{...P,free:0,od:0,g:[.2,1.05,.3],d:[-.3,.62,.72],tw:-.25};
  if(W==='scy'&&rdy)return{...P,free:0,od:0,g:[.24,1.02,.32],d:[.3,.95,-.1],tw:-.15};
  return null}
function newSkillPose(id,t,sh,W,p_){const spin=r=>{const q=pose('spin','U',t,1,1,sh,'');q.spin=r;return q},shot=(a,x=9)=>{const u=t-a;return p_(u<0?'wind':'strike','T',Math.max(0,u<0?t*2.4:u))},hop=()=>pose('hop','U',t,1,1,sh,'');
  switch(id){case'hund':case'whrl':{const g=id==='hund'?.1:.12,n=Math.floor(t/g),q=p_('strike',['UR','UL','DR','DL'][n%4],t%g*1.3);return q}
    case'bang':{const q=p_(t<.42?'wind':'strike','UR',t<.42?.1:t-.42);q.cr=t<.42?.28:.1;q.lean=t<.42?.1:.35;return q}
    case'guar':{const q=p_('block','UR');q.tw=.25*Math.sin(t*9);return q}
    case'reap':return t<.28?p_('wind','UR'):spin(12);case'phan':{const q=hop();q.lean=.5;return q}
    case'line':return t<.46?p_('wind','U'):p_('strike','U',t-.46);case'moon':return t<.24?hop():t<.44?p_('wind','UR'):p_('strike','UR',t-.44);
    case'mill':return spin(13);case'lift':return t<.16?p_('wind','DR'):p_('strike','DR',t-.16);
    case'hook':return t<.12?p_('wind','T'):p_('strike','T',t-.12);case'chai':{const q=spin(13);q.od=[-1,0,0];return q}
    case'net':{const q=p_('ready','U');q.free=1;q.sg=t<.14?[-.4,1.7,-.1]:[-.05,1.4,.75];q.k=30;q.tw=t<.14?.5:-.4;return q}
    case'hurl':{const q=t<.28?{g:[.36,1.65,-.05],d:[-.1,.1,1],lean:-.15,tw:-.6,sg:[-.3,1.4,.5],k:18,cr:.08,free:1}:{g:[.05,1.35,.85],d:[0,-.1,1],lean:.4,tw:.5,sg:[-.3,1,0],k:50,cr:.1,free:1,gone:1};return q}
    case'rain':{const q=shot(.38);q.lean=-.35;return q}case'back':if(t<.28){const q=shot(.3);q.hop=.45*Math.sin(t/.28*3.14);return q}return shot(.3);
    case'burst':return p_(t%.13<.05?'strike':'wind','T',.06);case'pier':return shot(.38);case'fan':return shot(.14);case'shad':return t<.2?hop():p_('strike','DR',t-.2);
    case'eye':return{g:[.02,1.35,.42],d:[0,1,.05],lean:0,tw:0,sg:[-.1,1.2,.4],k:18,cr:.05,hd:.2};case'smok':return{g:[.3,1.1,.2],d:[.3,.8,0],lean:.35,tw:-.3,sg:t<.12?[-.3,1.8,.2]:[-.1,.7,.6],k:28,cr:.15,free:1};
    case'heal':return{g:[.3,.9,.2],d:[.2,1,.1],lean:.18,tw:0,sg:[0,1.28,.38],k:16,cr:.12,free:1,hd:.3};case'dule':return emotePose('point',t,sh);case'houn':{const q=emotePose('point',t,sh);q.sg=[-.05,1.55,.2];return q}case'inst':return emotePose('cheer',t,sh)}
  return null}
/* 技能姿勢 */
function skillPose(id,t,mir,sh,W){const p_=(s,a,q=.12)=>pose(s,a,q,.4,1,sh,W);
  {const q=newSkillPose(id,t,sh,W,p_);if(q)return q}
  if(id==='iai')return t<.2?{g:[-.24,.98,.12],d:[-.6,-.05,-.8],lean:.34,tw:.55,sg:[-.3,1,.2],k:26,cr:.18}:p_(t<.4?'strike':'recover','UR',(t-.2)*.7);
  if(id==='coun')return{g:[.18,1.32,.46],d:[-.9,.42,.12],lean:.05,tw:.3,sg:[-.3,1,.2],k:26,cr:.12};
  if(id==='shov')return p_(t<.1?'wind':'strike','S');if(id==='lob')return p_(t<.3?'wind':'strike','U',t<.3?.2:t-.3);
  if(id==='bash')return p_(t<.13?'wind':'strike','S');if(id==='wall'){const q=p_('strike','S');q.lean=.36;q.cr=.12;return q}
  if(id==='whirl'||id==='swp'){const q=pose('spin','U',t,1,1,sh,'');q.spin=1;return q}
  if(id==='leap'){const q=t<.45?p_('wind','U'):p_('strike','U',t-.45);q.hop=t<.45?1.15*Math.sin(t/.45*Math.PI):0;return q}
  if(id==='tri'){const u=(t-.02)%.22;return p_(u<.09?'wind':'strike','U',u-.09)}
  if(id==='flur'){const n=Math.floor(t/.125);return p_('strike',['UR','DL','UL','DR'][n%4],t%.125)}
  if(id==='step')return pose('hop','U',t,1,1,sh,'');if(id==='quake')return t<.42?p_('wind','U'):p_('strike','U',t-.42);
  return pose('roar','U',t,1,1,sh,'')}
/* 表情動作的姿勢 */
function emotePose(n,t,shield){const S=Math.sin,e=Math.min(1,t*4),P={g:[.36,.95,.12],d:[.25,-.85,.3],lean:0,tw:0,sg:[-.32,1.0,.15],k:14,cr:0,free:1,hd:0,hr:0,hop:0,sway:0,sit:0};
  if(n==='taunt'){P.sg=[-.12,1.3+.12*S(t*10),.55+.06*S(t*10)];P.g=[.52,1,-.02];P.d=[.75,-.5,.1];P.lean=-.1;P.tw=.25;P.hr=.18*S(t*5)}
  else if(n==='cheer'){const j=Math.abs(S(t*7));P.g=[.36,1.72+.14*j,.05];P.d=[.12,1,0];P.sg=[-.38,1.66+.16*j,.05];P.hop=.2*j;P.lean=-.1;P.hd=-.25}
  else if(n==='bow'){const q=Math.min(1,t*2.2,Math.max(0,(2.1-t)*2.6));P.lean=.95*q;P.g=[.27,.95,.16];P.d=[.1,-.9,.25];P.sg=[-.22,.95,.18];P.hd=.25*q}
  else if(n==='laugh'){const q=S(t*22);P.lean=-.2+.035*q;P.sg=[-.27,.98+.015*q,.2];P.g=[.42,.95,.08];P.hd=-.3+.06*q;P.hr=.08*S(t*4)}
  else if(n==='point'){P.g=[.14,1.45,.56];P.d=[-.02,.03,1];P.tw=.35;P.lean=.08;P.k=20;P.sg=[-.28,1,.1]}
  else if(n==='clap'){const q=.09*Math.abs(S(t*13));P.g=[.05+q,1.26,.46];P.d=[.9,.35,.1];P.sg=[-.05-q,1.26,.46];P.hop=.03*Math.abs(S(t*6.5))}
  else if(n==='dance'){const q=S(t*6.5),z=S(t*13);P.tw=.55*q;P.sway=.14*q;P.hop=.07*Math.abs(z);P.g=[.42,1.3+.38*q,.2];P.d=[.35,.9*Math.sign(q||1),.1];P.sg=[-.42,1.3-.38*q,.2];P.hr=.25*q;P.step=q}
  else if(n==='sit'){P.sit=e;P.g=[.34,.62,.3];P.d=[.9,.05,.3];P.sg=[-.26,.68,.34];P.hd=.06*S(t*1.6);P.lean=.06}
  else if(n==='fear'){P.g=[.22,1.2,.42];P.d=[.1,.95,.2];P.sg=[-.2,1.25,.42];P.lean=-.16;P.sway=.012*S(t*46);P.cr=.12;P.free=shield?1:0}
  return P}
const A=new T.Vector3(),B=new T.Vector3(),M=new T.Vector3(),N=new T.Vector3(),el=new T.Euler(),qa=new T.Quaternion();
function ik(S,Hn,a,b,pole,out){A.subVectors(Hn,S);let D=A.length();const mx=(a+b)*.995;if(D>mx){Hn.copy(S).addScaledVector(A,mx/D);D=mx}A.normalize();const k=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-k*k));M.copy(pole).addScaledVector(A,-pole.dot(A)).normalize();out.copy(S).addScaledVector(A,k).addScaledVector(M,h)}
const lerpV=(v,a,k)=>{v.x+=(a[0]-v.x)*k;v.y+=(a[1]-v.y)*k;v.z+=(-a[2]-v.z)*k};
function animate(o,a,dt){const{x,y,f,st,ad,t,dur}=a;let sp=0,fw=0,rt_=0;
  if(o.px!==null&&dt>0){const dx=x-o.px,dy=y-o.py;sp=Math.hypot(dx,dy)/dt;if(sp>9)sp=0;fw=(dx*Math.cos(f)+dy*Math.sin(f))/dt;rt_=(-dx*Math.sin(f)+dy*Math.cos(f))/dt}
  o.px=x;o.py=y;o.sp+=(sp-o.sp)*Math.min(1,dt*10);const run=(st==='ready'&&o.sp>3.6);o.ph+=dt*Math.min(o.sp,5)*3.1;
  const P=pose(run?'run':st,ad,t,dur||1,a.mir,!!o.shield,o.wid),k=Math.min(1,dt*P.k);lerpV(o.g,P.g,k);lerpV(o.d,P.d,k);lerpV(o.sg,P.sg,k);o.lean+=(P.lean-o.lean)*Math.min(1,dt*12);o.tw+=(P.tw-o.tw)*Math.min(1,dt*14);o.cr+=(P.cr-o.cr)*Math.min(1,dt*10);o.free+=((P.free||0)-o.free)*Math.min(1,dt*12);o.sit=(o.sit||0)+((P.sit||0)-(o.sit||0))*Math.min(1,dt*7);o.sway=(o.sway||0)+((P.sway||0)-(o.sway||0))*Math.min(1,dt*20);o.hdp=(o.hdp||0)+((P.hd||0)-(o.hdp||0))*Math.min(1,dt*12);o.hrl=(o.hrl||0)+((P.hr||0)-(o.hrl||0))*Math.min(1,dt*12);
  const bob=o.sp>.4?Math.abs(Math.sin(o.ph))*.035:Math.sin(clock_t*2.2+x)*.008,dead=st==='dead';o.fall+=((dead?1:0)-o.fall)*Math.min(1,dt*(dead?5:8));
  o.root.position.set(x,0,y);o.root.position.y=(P.hop||0)+(a.lf>0?1.5*Math.sin(Math.min(1,a.lf/.7)*3.14):0);o.root.rotation.set(0,-f-Math.PI/2+(st==='spinning'?-t*26:st==='skill'&&P.spin?-t*(P.spin>1?P.spin:ad==='swp'?11:15):0),0);const kneel=dead&&a.knee,drop=(kneel?.42:0)*o.fall+o.cr+.55*o.sit+.4*(o.lm||0);
  if(dead&&!a.knee){o.root.rotation.order='YXZ';o.root.rotation.x=o.fall*1.45;o.root.position.y=.12*o.fall}
  if(st==='roll'){const q=clamp(t/(dur*.86),0,1),th=-6.283*(q*q*(3-2*q)),h=.5;o.root.rotation.order='YXZ';o.root.rotation.x=th;const s=h*Math.sin(-th),c=h*Math.cos(th);o.root.position.set(x-Math.cos(f)*s,h-c-.16*Math.sin(q*3.14),y-Math.sin(f)*s);o.rl=1}else if(o.rl&&!dead){o.rl=0;o.root.rotation.x=0}
  const lame=!!(o.cut>0&&o.cut&24)&&!dead;o.lm=(o.lm||0)+((lame?1:0)-(o.lm||0))*Math.min(1,dt*7);
  const lean=o.lean+(kneel?.45*o.fall:0);o.up.position.set(o.sway,bob-drop,0);
  // 以腰為軸前傾、扭轉
  el.set(-lean,-o.tw,o.rol=(o.rol||0)+((P.rl||0)-(o.rol||0))*Math.min(1,dt*12),'YXZ');qa.setFromEuler(el);o.up.quaternion.copy(qa);B.set(0,.95,0);A.copy(B).applyQuaternion(qa);o.up.position.add(B).sub(A);
  o.hd.rotation.set(lean*.6-o.hdp,o.tw*.7+(a.look||0),o.hrl);
  const sh=(i,v)=>{v.set(i?-.25:.25,1.42,0).applyQuaternion(qa).add(o.up.position);return v};
  const d=N.copy(o.d).normalize(),gp=new T.Vector3(o.g.x,o.g.y-drop+bob,o.g.z),h0=gp.clone(),sgp=new T.Vector3(o.sg.x,o.sg.y-drop+bob,o.sg.z),h1=o.shield?sgp:gp.clone().addScaledVector(d,o.hold).lerp(sgp,o.free);if(o.off){h1.set(-gp.x-.04,gp.y-.02,gp.z+.03);if(o.free>.3)h1.lerp(sgp,o.free)}if(o.sit>.02){gp.y+=.45*o.sit;h0.y+=.45*o.sit;h1.y+=.45*o.sit}
  const S=new T.Vector3(),E=new T.Vector3(),pole=new T.Vector3(),ct=o.cut>0?o.cut:0;if(ct&2&&o.wid!=='non')h1.copy(gp);
  for(let i=0;i<2;i++){let hi=i?h1:h0;sh(i,S);pole.set(i?-.8:.8,-.7,.35);ik(S,hi,.31,.31,pole,E);if(ct&(i?4:2)){hi.set(S.x+(i?-.1:.1),S.y-.5,S.z-.05);ik(S,hi,.31,.31,pole,E);E.lerp(S,.25);o.cap[i?'r':'l'].position.copy(E)}span(o.ua[i],S,E);span(o.fa[i],E,hi);o.hand[i].position.copy(hi)}if(ct&1)o.cap.h.position.set(0,1.5,0).applyQuaternion(o.up.quaternion).add(o.up.position);
  o.wp.position.copy(h0);qa.setFromUnitVectors(UP,d);o.wp.quaternion.copy(qa);
  o.wp.visible=!(ct&2)&&!(P.gone);if(o.wid==='ton')o.wp.rotateY(1.57);
  if(o.axe){M.set(P.tw||.01,0,-1).applyQuaternion(qa.clone().invert());o.wp.rotateY(Math.atan2(-(-1),0)-0+(st==='strike'||st==='wind'?(side(ad)*a.mir>=0?Math.PI:0):0))}
  if(o.off){o.off.position.copy(h1);const V_=o.odv||(o.odv=new T.Vector3(0,1,0));if(P.od)lerpV(V_,P.od,k);else V_.set(-d.x,d.y,d.z);M.copy(V_).normalize();if(o.str){el.set(P.up?0:.4,0,P.tilt||.12);o.off.quaternion.setFromEuler(el);for(let i=0;i<2;i++){const z=i?-1:1;S.set(0,z*.72,.17).applyQuaternion(o.off.quaternion).add(h1);o.str[i].visible=!(ct&4);if(P.draw)E.copy(h0);else E.set(0,0,.17).applyQuaternion(o.off.quaternion).add(h1);span(o.str[i],S,E)}}else{qa.setFromUnitVectors(UP,M);o.off.quaternion.copy(qa)}}
  if(o.shield){o.shield.position.copy(h1).add(new T.Vector3(0,0,-.07));o.shield.rotation.set(0,-(h1.x)*.9,0)}
  // 腿
  const hp=.86-drop+bob;o.lg=(o.lg||0)+((P.lg||0)-(o.lg||0))*Math.min(1,dt*(st==='strike'?26:9));{const z=st==='wind'||st==='strike'?1.2:1;o.big=(o.big||1)+(z-(o.big||1))*Math.min(1,dt*10);o.wp.scale.setScalar(o.big)}const mv=Math.min(1,o.sp/2),stp=(run?.34:.24)*mv,df=o.sp>.2?fw/o.sp:0,dr=o.sp>.2?rt_/o.sp:0;
  for(let i=0;i<2;i++){const s=i?-1:1,ph=o.ph+(i?Math.PI:0),sw=Math.sin(ph)*stp,lift=Math.max(0,Math.cos(ph))*.14*mv;S.set(s*.11,hp,0);const kf=kneel?o.fall:0,F=L(s*(.15+.03*(1-mv)+.13*o.sit)+sw*dr+(P.step?.05*P.step:0),.09+lift+(P.step&&P.step*s>0?.1*Math.abs(P.step):0),(i?.1:-.1)*(1-mv)*(1.4-1.4*o.sit)+sw*df+(i?1:-1)*o.lg*(1-.5*mv)-(i?0:.35)*kf+.42*o.sit);pole.set(s*(.15+.9*o.sit),.5*o.sit,-1);ik(S,F,.43,.42,pole,E);if(ct&(i?16:8)){E.lerp(S,.3);o.cap[i?'tr':'tl'].position.copy(E)}span(o.th[i],S,E);span(o.sh[i],E,F);o.foot[i].position.copy(F).add(new T.Vector3(0,-.04,-.05))}
  if(a.arm)for(const q in o.gear)o.gear[q].visible=a.arm[q]>0;
  {const ex=a.ex||(dead?'dead':st==='hit'||st==='stag'?'pain':st==='strike'||st==='roar'||st==='charge'||st==='spinning'||st==='skill'?'shout':st==='wind'||st==='block'||a.rage?'angry':st==='fear'||a.tired?'scared':st==='emote'?({taunt:'smug',cheer:'happy',laugh:'laugh',clap:'happy',dance:'happy',point:'shout',sit:'calm',bow:'dead'})[ad]:'calm');setFace(o,ex,dt);
    if(o.slit){const c=ex==='angry'||ex==='shout'?1.5:ex==='pain'||ex==='dead'?.25:ex==='happy'||ex==='laugh'?.6:1;for(const q of o.slit){q.scale.y=o.bl<0?.1:c;q.visible=!dead}}}
  if(st!==o.lst){if(st==='wind'&&a.id!=='me'&&!a.gh&&o.wid!=='non'){o.glT=.1}o.lst=st}if(o.glT>0&&(o.glT-=dt)<=0&&st==='wind'){o.root.updateMatrixWorld();const c=o.wp.localToWorld(new T.Vector3(0,o.len*.9,0));star3({x:c.x,u:c.y,y:c.z},a.boss?1.1:.8,.24)}
  if((st==='strike'||st==='wind'&&t<.26&&ad!=='T'||st==='spinning'||st==='skill'&&!NOTR.has(ad)&&!(ad==='iai'&&t<.2)&&!(ad==='leap'&&t<.4)&&!(ad==='quake'&&t<.4))&&ad!=='S'&&o.wid!=='non'&&!(o.wp.visible===false)&&!(ad==='T'&&RNG.has(o.wid))&&o.wid!=='fst'){o.root.updateMatrixWorld();const b=o.wp.localToWorld(new T.Vector3(0,o.len*.36,0)),c=o.wp.localToWorld(new T.Vector3(0,o.len,0));trail(o,b,c,a.hv?2:a.foe)}
}
const NOTR=new Set(['coun','bash','wall','step','rage','guar','net','rain','back','burst','pier','fan','hook','hurl','bang','hund','eye','holy','bers','smok','heal','dule','houn','inst']),RNG=new Set(['bow','xbw','knf','kus']);
function trail(o,b,c,foe){let t=o.tr;if(!t||t.done){const n=14,ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));const ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);ge.setIndex(ix);
    t=o.tr={pts:[],m:new T.Mesh(ge,new T.MeshBasicMaterial({color:foe===2?'#c060ff':foe?'#ffb04a':'#ffffff',side:T.DoubleSide,transparent:true,opacity:.6})),n};t.m.frustumCulled=false;scene3.add(t.m);trails.push(t)}
  t.pts.push([b,c]);if(t.pts.length>t.n)t.pts.shift();t.l=.17}
function stepTrails(dt){for(let i=trails.length;i--;){const t=trails[i];t.l-=dt;if(t.l<.06&&t.pts.length>1)t.pts.shift();const a=t.m.geometry.attributes.position;for(let j=0;j<t.n;j++){const p=t.pts[Math.min(j,t.pts.length-1)];if(!p)continue;a.setXYZ(j*2,p[0].x,p[0].y,p[0].z);a.setXYZ(j*2+1,p[1].x,p[1].y,p[1].z)}a.needsUpdate=true;if(t.l<=0){t.done=1;scene3.remove(t.m);t.m.geometry.dispose();trails.splice(i,1)}}}
/* ---- 掉落的盔甲 ---- */
function dropGear(id,k){const o=rigs.get(id);if(!o||!o.gear[k])return;const m=o.gear[k].clone(true),src=[];o.gear[k].traverse(x=>src.push(x));let si=0;m.traverse(x=>{const y=src[si++];if(y.om&&o.fl)x.material=y.om});o.root.updateMatrixWorld();o.gear[k].matrixWorld.decompose(m.position,m.quaternion,m.scale);const b=new T.Box3().setFromObject(o.gear[k]),c=b.getCenter(new T.Vector3());const w=new T.Group();w.position.copy(c);m.visible=true;m.position.sub(c);w.add(m);scene3.add(w);
  const a=rnd(0,6.28);deb.push({w,v:new T.Vector3(Math.cos(a)*rnd(1,2.2),rnd(2.6,4),Math.sin(a)*rnd(1,2.2)),r:rnd(-9,9),q:rnd(-9,9),l:2.2});while(deb.length>14){scene3.remove(deb[0].w);deb.shift()}}
function stepDeb(dt){for(let i=deb.length;i--;){const q=deb[i];q.l-=dt;if(q.l<.4)q.w.scale.setScalar(Math.max(.01,q.l/.4));if(q.bl>0&&(q.bl-=dt)>0&&SET.blood&&Math.random()<dt*40)put(q.w.position.x,q.w.position.y,q.w.position.z,rv(.6),'#a01824',rnd(.4,.7),10,1);if(q.w.position.y>.1||q.v.y>0){q.v.y-=11*dt;q.w.position.addScaledVector(q.v,dt);q.w.rotation.x+=q.r*dt;q.w.rotation.z+=q.q*dt;if(q.w.position.y<=.1){q.w.position.y=.1;if(q.v.y<-2.5){q.v.y*=-.35;q.v.x*=.5;q.v.z*=.5}else q.v.set(0,0,0)}}if(q.l<=0){free(q.w);scene3.remove(q.w);deb.splice(i,1)}}}
/* ---- 場景 ---- */
const TH={s:{f:['#8f6a5c','#a07a66','#7c5a52'],fog:'#c8705a',sun:'#ffe2c0',amb:'#6a5a90',cloth:'#e8dcc0',dot:'#8a1f2b',flag:'#8a1f2b'},k:{f:['#687488','#76849a','#4c566c'],fog:'#7e98b0',sun:'#dfe8ff',amb:'#7484a0',cloth:'#5a3c34',dot:'#c98a2b',flag:'#2c55a8'},v:{f:['#a4c0d8','#c4d8e8','#7e9cc0'],fog:'#264a78',sun:'#ffd0a0',amb:'#5a78a8',cloth:'#4a2a24',dot:'#d06030',flag:'#1c5450'}};
function setTheme(k){if(theme===k)return;theme=k;if(MAP.has(k)){for(const m of[props,sky,floor])if(m)scene3.remove(m);props=MAP.build(k,T,scene3,sun,hemi);return}const t=TH[k];if(props)scene3.remove(props);props=new T.Group();scene3.add(props);sun.color.set(t.sun);hemi.groundColor.set(t.amb);hemi.color.set(k==='v'?'#a8c0ff':k==='k'?'#dfe6ff':'#f0e0f0');hemi.intensity=k==='v'?1.7:1.55;sun.intensity=k==='v'?1.5:k==='k'?1.8:2.3;sun.position.set(...{s:[-6,7,-4],k:[5,10,3],v:[4,8,-6]}[k]);scene3.fog=new T.Fog(t.fog,14*GS,40*GS);
  // 遠景：沿用原本的背景圖，裁掉地面
  const im=IM['bg_'+k],hz={s:127,k:130,v:122}[k],c=document.createElement('canvas');c.width=640;c.height=hz;c.getContext('2d').drawImage(im,0,0);const tx=new T.CanvasTexture(c);tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;tx.colorSpace=T.SRGBColorSpace;tx.wrapS=T.RepeatWrapping;tx.repeat.x=-2;
  if(sky){scene3.remove(sky);sky.material.map.dispose()}sky=new T.Mesh(new T.CylinderGeometry(26,26,26*Math.PI*hz/640,48,1,true),new T.MeshBasicMaterial({map:tx,side:T.BackSide,fog:false}));sky.position.y=(26*Math.PI*hz/640/2-.6)*GS;sky.scale.setScalar(GS);scene3.add(sky);scene3.background=C({s:'#2a1840',k:'#28344e',v:'#0a0e24'}[k]);
  const ft=ctex(128,128,q=>{fill(q,t.f[0],0,0,128,128);for(let i=0;i<420;i++){fill(q,t.f[1+(i%2)],Math.random()*128|0,Math.random()*128|0,1+Math.random()*(k==='k'?3:5)|0,1)}if(k==='k'){q.fillStyle=t.f[2];for(let i=0;i<128;i+=16){q.fillRect(0,i,128,1);for(let j=0;j<128;j+=32)q.fillRect(j+(i/16%2)*16,i,1,16)}}},9,9);
  if(floor){scene3.remove(floor);floor.material.map.dispose()}floor=new T.Mesh(new T.PlaneGeometry(54,54),new T.MeshLambertMaterial({map:ft}));floor.receiveShadow=true;floor.rotation.x=-Math.PI/2;floor.scale.set(GS,GS,1);scene3.add(floor);
  // 圍欄與旗子
  for(let i=0;i<24;i++){const a=i/24*6.283,a2=a+.1309;const m=box(2.55,.75,.06,t.cloth);m.position.set(9.6*Math.cos(a2),.45,9.6*Math.sin(a2));m.rotation.y=-a2+Math.PI/2;props.add(m);const dt=box(.4,.4,.08,t.dot);dt.position.copy(m.position);dt.rotation.y=m.rotation.y;props.add(dt);
    const po=box(.12,i%4?1.0:3.6,.12,'#2c1638');po.position.set(9.6*Math.cos(a),i%4?.5:1.8,9.6*Math.sin(a));props.add(po);if(i%4===0){const fl=box(.75,1.9,.05,t.flag);fl.position.set(9.6*Math.cos(a+.045),2.5,9.6*Math.sin(a+.045));fl.rotation.y=-a+Math.PI/2;props.add(fl);const mk=box(.3,.3,.07,'#f0dcb0');mk.position.copy(fl.position);mk.position.y+=.45;mk.rotation.y=fl.rotation.y;props.add(mk)}}
  // 觀眾兩排，會跟著戰況起立
  const hn=130,hg=new T.SphereGeometry(.16,6,4),bg=new T.CylinderGeometry(.15,.25,.8,6),wm=new T.MeshLambertMaterial(),cr=props.crowd={h:new T.InstancedMesh(hg,wm,hn),b:new T.InstancedMesh(bg,wm,hn),d:[]};cr.h.frustumCulled=cr.b.frustumCulled=false;
  for(let i=0;i<hn;i++){const row=i%2,a=(i+Math.random()*.6)/hn*6.283,r=10.5+row*1.05;cr.d.push({x:r*Math.cos(a),z:r*Math.sin(a),y:row*.42,ph:Math.random()*6,v:.6+Math.random()*.8});cr.h.setColorAt(i,C(['#c89070','#a87858','#d8a888'][i%3]));cr.b.setColorAt(i,C(['#6a3a5a','#7a4a48','#4a4470','#8a6a40','#3f5a5c'][(i*7)%5]))}props.add(cr.h,cr.b);
  for(let i=0;i<6;i++){const a=i*1.047+.26,d=grp(at(cyl(.42,.42,.5,'#8a2a2c',0,10),0,.85,0,Math.PI/2),at(cyl(.43,.43,.05,'#e8d8b0',0,10),0,.85,.26,Math.PI/2),at(box(.9,.5,.4,'#3a2430'),0,.25,0));d.position.set(8.95*Math.cos(a),0,8.95*Math.sin(a));d.rotation.y=-a-Math.PI/2;props.add(d)}
  props.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh){m.castShadow=true}});bake(props);
  if(k==='v')for(let i=0;i<4;i++){const a=i*1.571+.6,m=grp(at(cyl(.4,.25,.3,'#2a2438'),0,1,0),at(cyl(.05,.12,.9,'#1e1420'),0,.45,0));const fi=new T.Mesh(new T.ConeGeometry(.32,.9,6),new T.MeshBasicMaterial({color:'#ffb040',fog:false}));fi.position.y=1.5;m.add(fi);m.position.set(8.9*Math.cos(a),0,8.9*Math.sin(a));m.fire=fi;props.add(m);(props.fires||(props.fires=[])).push(fi)}
  MAP.solid(k,T,props);for(const s of props.solid)s.m.castShadow=true}
function init(){if(R)return ok;try{R=new T.WebGLRenderer({canvas:document.getElementById('v'),antialias:false,powerPreference:'high-performance'})}catch(e){R=1;return false}
  R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.BasicShadowMap;scene3=new T.Scene();cam=new T.PerspectiveCamera(58,16/9,.1,80);hemi=new T.HemisphereLight('#fff','#7a5a8a',1.5);scene3.add(hemi);sun=new T.DirectionalLight('#ffd8a0',2.2);sun.castShadow=true;sun.shadow.mapSize.set(1280,1280);Object.assign(sun.shadow.camera,{left:-10*GS,right:10*GS,top:10*GS,bottom:-10*GS,near:.5,far:45});sun.shadow.bias=-.002;sun.shadow.normalBias=.04;scene3.add(sun);
  rt=new T.WebGLRenderTarget(RW,RH,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(RW,RH)});
  post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:rt.texture},z:{value:rt.depthTexture},px:{value:new T.Vector2(1/RW,1/RH)},hurt:{value:0},grey:{value:0},th:{value:1}},depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 v;uniform sampler2D t,z;uniform vec2 px;uniform float hurt,grey,th;
float D(vec2 o){float d=texture2D(z,v+o*px).r;return .1*80./(80.-d*79.9);}
float B(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p/2.);float m=a.x*2.+a.y*3.-4.*a.x*a.y,n=b.x*2.+b.y*3.-4.*b.x*b.y;return (4.*m+n)/16.;}
void main(){vec3 c=texture2D(t,v).rgb;vec2 q=v*2.-1.;
vec3 bl=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;vec3 s=texture2D(t,v+vec2(cos(a),sin(a))*px*3.5).rgb;bl+=max(s-.82,0.);}c+=bl*.11;
c=pow(clamp(c,0.,1.),vec3(1./2.2));float d=D(vec2(0.)),m=max(max(D(vec2(th,0.)),D(vec2(-th,0.))),max(D(vec2(0.,th)),D(vec2(0.,-th))));
if(d<16.&&m-d>.16+d*.035)c=c*.2+vec3(.03,.015,.06);
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04-grey);c=mix(c,c*c*(3.-2.*c),.35);
float vg=dot(q,q);c*=1.-.2*vg*vg*.5;c=mix(c,vec3(.62,.05,.08),clamp(hurt*(vg*.75-.1),0.,.85));
c=floor(c*22.+B(gl_FragCoord.xy)*.95)/22.;gl_FragColor=vec4(c,1.);}`}));post.frustumCulled=false;post.sc=new T.Scene();post.sc.add(post);post.cam=new T.Camera();fxInit();ok=true;return true}
function resize(w,h){RW=w;RH=h;if(!ok)return;R.setSize(w,h,false);rt.setSize(w,h);post.material.uniforms.px.value.set(1/w,1/h);post.material.uniforms.th.value=h>300?1:1;cam.aspect=w/h;cam.updateProjectionMatrix()}
/* ---- 粒子：火花、血、塵土、天候、撞擊光、腳下光圈 ---- */
const NP=420,NW=260,fx=[],flashes=[],rings=new Map(),decal=[];let PT,WT,fi_=0,wth=[];
const starT=(()=>ctex(32,32,q=>{q.translate(16,16);for(const[c,r]of[['#ffb03a',16],['#fff0a0',11],['#ffffff',7]]){q.fillStyle=c;q.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,l=k%2?r*.28:k%4?r*.62:r;q.lineTo(l*Math.cos(a),l*Math.sin(a))}q.fill()}}))();
function pts(n,sz){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3).fill(-50),3));ge.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));const m=new T.Points(ge,new T.PointsMaterial({size:sz,vertexColors:true,sizeAttenuation:true,fog:false,depthWrite:false}));m.frustumCulled=false;scene3.add(m);return m}
function fxInit(){PT=pts(NP,.055);WT=pts(NW,.05);for(let i=0;i<NW;i++)wth.push({x:rnd(-8,8),y:rnd(0,6),z:rnd(-8,8),s:rnd(0,6)})}
const c3=new T.Color();
function put(x,u,z,v,c,l,gv=9,fl=0){const i=fi_++%NP;fx[i]={x,y:u,z,vx:v[0],vy:v[1],vz:v[2],l,g:gv,fl};c3.set(c);PT.geometry.attributes.color.setXYZ(i,c3.r,c3.g,c3.b);PT.geometry.attributes.color.needsUpdate=true}
function rv(v){const a=rnd(0,6.283),b=rnd(-.3,1.2);return[v*Math.cos(a)*Math.cos(b),v*Math.sin(b),v*Math.sin(a)*Math.cos(b)]}
function spark(q,n,k=1){if(!ok)return;for(let i=0;i<n;i++)put(q.x,q.u,q.y,rv(rnd(1.2,5)*k),pick(['#ffffff','#fff0a0','#ffb03a','#ff7a3a']),rnd(.18,.5)*k);star3(q,.55*k+.2,.13*k)}
function star3(q,s,l){if(!ok)return;const m=new T.Sprite(new T.SpriteMaterial({map:starT,depthTest:false,transparent:true,fog:false,rotation:rnd(0,1.5)}));m.position.set(q.x,q.u,q.y);scene3.add(m);flashes.push({m,s,l,t:0})}
function blood(q,n){if(!ok)return;star3(q,.4,.09);if(!SET.blood){for(let i=0;i<n/2;i++)put(q.x,q.u,q.y,rv(rnd(1,3)),pick(['#ffffff','#e8dcc0']),rnd(.2,.4));return}for(let i=0;i<n;i++)put(q.x,q.u,q.y,rv(rnd(.8,3.2)),pick(['#8a1420','#c0242c','#e0484a']),rnd(.5,.9),10,i%4===0)}
function dust(x,y,n=6,k=1){if(!ok)return;const c={s:'#d89a78',k:'#a8b0c0',v:'#e8f4ff'}[theme]||MAP.wx(theme)?.dust||'#ccc';for(let i=0;i<n;i++){const a=rnd(0,6.28);put(x+.2*Math.cos(a),.05,y+.2*Math.sin(a),[k*rnd(.4,1.5)*Math.cos(a),rnd(.3,1.1)*k,k*rnd(.4,1.5)*Math.sin(a)],c,rnd(.25,.55),2.5)}}
function shock(x,y,r,c){if(!ok)return;const m=new T.Mesh(new T.RingGeometry(.9,1,28),new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.05,y);scene3.add(m);flashes.push({m,s:r,l:.45,t:0,ring:1})}
function stain(x,z){const m=decal.length<30?new T.Mesh(new T.CircleGeometry(1,7),new T.MeshBasicMaterial({color:'#6a1420',transparent:true,opacity:.55,depthWrite:false})):decal.shift();m.rotation.x=-Math.PI/2;m.scale.setScalar(rnd(.05,.13));m.position.set(x,.008+decal.length*.0002,z);scene3.add(m);decal.push(m)}
function stepFx(dt,cm){const P=PT.geometry.attributes.position;for(let i=0;i<fx.length;i++){const q=fx[i];if(!q)continue;q.l-=dt;if(q.l<=0){P.setXYZ(i,0,-50,0);fx[i]=null;continue}q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.03){if(q.fl){stain(q.x,q.z);q.fl=0}q.y=.03;q.vy*=-.3;q.vx*=.4;q.vz*=.4}P.setXYZ(i,q.x,q.y,q.z)}P.needsUpdate=true;
  const Q=WT.geometry.attributes.position,V={s:[.5,-.55],k:[.25,.22],v:[.7,-.9]}[theme]||MAP.wx(theme).wv;for(let i=0;i<NW;i++){const q=wth[i];q.s+=dt*2;q.x+=(V[0]+.4*Math.sin(q.s))*dt;q.z+=.4*Math.cos(q.s*.7)*dt;q.y+=V[1]*(.7+(i%5)*.15)*dt;const w=(v,c)=>((v-c+8)%16+16)%16-8+c;q.x=w(q.x,cm.tx);q.z=w(q.z,cm.ty);if(q.y<0)q.y=6;if(q.y>6)q.y=0;const show=theme==='k'?i<70:theme==='s'?i<130:i<(MAP.wx(theme)?.wn??999);Q.setXYZ(i,q.x,show?q.y:-50,q.z)}Q.needsUpdate=true;
  for(let i=flashes.length;i--;){const f=flashes[i];f.t+=dt;const k=f.t/f.l;if(k>=1){scene3.remove(f.m);f.m.material.dispose();if(f.ring)f.m.geometry.dispose();flashes.splice(i,1);continue}if(f.ring){f.m.scale.setScalar(.3+f.s*Math.sqrt(k));f.m.material.opacity=1-k}else f.m.scale.setScalar(f.s*(1.4-k))}}
function weather(){const a=WT.geometry.attributes.color,c={s:['#ffc8d0','#f090a0'],k:['#ffd08a','#c8ccd8'],v:['#ffffff','#d8e8ff']}[theme]||MAP.wx(theme).wx;for(let i=0;i<NW;i++){c3.set(c[i%2]);a.setXYZ(i,c3.r,c3.g,c3.b)}a.needsUpdate=true;for(const d of decal)scene3.remove(d);decal.length=0}
/* 腳下光圈：鎖定目標黃色、隊友綠色、重擊範圍紫色 */
function ringAt(id,x,y,rad,c,dash){let m=rings.get(id);if(!m){m=new T.Mesh(dash?new T.RingGeometry(.86,1,4,1,0,5.5):new T.RingGeometry(.88,1,24),new T.MeshBasicMaterial({transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;scene3.add(m);rings.set(id,m)}m.material.color.set(c);m.position.set(x,.022,y);m.scale.setScalar(rad);if(dash)m.rotation.z=clock_t*1.6;m.keep=1}
/* list: [{id,K,boss,x,y,f,st,ad,t,dur,mir,arm,knee,foe}] */
function render(list,cm,dt){if(!init())return false;if(theme!==bgk){setTheme(bgk);sun.position.multiplyScalar(GS);weather()}MAP.fade(props,cm,coop?[p,L_()]:[],dt);const keep=new Set();
  for(const a of list){keep.add(a.id);let o=rigs.get(a.id);if(o&&o.K!==a.K){free(o.root);scene3.remove(o.root);rigs.delete(a.id);o=null}if(!o){o=rig(a.K,a.boss,a.va||0);rigs.set(a.id,o)}
    if(!o.beast){if(a.w)setWeapon(o,a.w);if(a.suit)setSuit(o,a.suit)}{const ct=SET.limb?a.cut|0:0;if(o.cut!==ct)setCut(o,ct);if(a.noSh&&o.shield&&!ct)o.shield.visible=false}(o.beast?animateB:animate)(o,a,dt);if(a.sk>0)o.root.position.y-=a.sk*a.sk*(o.beast?1.5:a.boss?.85:.7);jets(o,dt);
    const fl=a.flash>0&&!calm;if(fl)ghostly(o,false);if(fl!==!!o.fl){o.fl=fl;o.root.traverse(m=>{if(m.isMesh){if(fl){m.om=m.material;m.material=white}else if(m.om)m.material=m.om}})}ghostly(o,!!a.gh&&!fl);o.root.visible=!a.hide}
  for(const[id,o]of rigs)if(!keep.has(id)){free(o.root);scene3.remove(o.root);rigs.delete(id)}
  for(const q of cm.rings||[])ringAt(...q);for(const[id,m]of rings)if(m.keep)m.keep=0;else{scene3.remove(m);m.geometry.dispose();rings.delete(id)}
  stepFx(dt,cm);items(cm.items||[],dt);projs(cm.proj||[]);stepTmp(dt);
  stepTrails(dt);stepDeb(dt);{const c=props.crowd,M4=new T.Matrix4(),ex=cm.hype||0;c.d.forEach((q,i)=>{const j=Math.max(0,Math.sin(clock_t*(4+q.v*3)+q.ph))*(.05+.34*ex*q.v);M4.makeScale(1/GS,1,1/GS).setPosition(q.x,q.y+1.5+j,q.z);c.h.setMatrixAt(i,M4);M4.makeScale(1/GS,1,1/GS).setPosition(q.x,q.y+.98+j,q.z);c.b.setMatrixAt(i,M4)});c.h.instanceMatrix.needsUpdate=c.b.instanceMatrix.needsUpdate=true}if(props.fires)for(const q of props.fires)q.scale.set(1,.85+.25*Math.sin(clock_t*17+q.id),1);
  const sk=(cm.sk||0)*.012;cam.position.set(cm.x+rnd(-sk,sk),cm.h+rnd(-sk,sk),cm.y+rnd(-sk,sk));cam.lookAt(cm.tx,cm.th,cm.ty);cam.rotateZ(rnd(-sk,sk)*.3);const U=post.material.uniforms;hurt+=((cm.hurt||0)-hurt)*Math.min(1,dt*10);grey+=((cm.grey||0)-grey)*Math.min(1,dt*3);U.hurt.value=hurt;U.grey.value=grey;cam.updateMatrixWorld();if(cm.fov!==cam.fov){cam.fov=cm.fov;cam.updateProjectionMatrix()}
  R.setRenderTarget(rt);R.render(scene3,cam);present();return true}
const white=new T.MeshBasicMaterial({color:'#ffe680'});
/* 自己隱身時看自己是半透明的；別人的畫面完全不畫 */
const ghm=new Map(),ghMat=m=>{let q=ghm.get(m);if(!q){q=m.clone();q.transparent=true;q.opacity=.32;q.depthWrite=false;ghm.set(m,q)}return q};
function ghostly(o,on){if(!on&&!o.gho)return;o.gho=on;o.root.traverse(m=>{if(!m.isMesh)return;if(on){if(!m.gm){m.gm=m.material;m.material=ghMat(m.gm);m.gs=m.castShadow;m.castShadow=false}}else if(m.gm){m.material=m.gm;m.gm=null;m.castShadow=m.gs}})}
function project(x,u,y){if(!cam)return null;tv.set(x,u,y).project(cam);if(tv.z>1||tv.z<-1)return null;return{x:(tv.x+1)*W/2,y:(1-tv.y)*H/2}}
/* 飛行中的箭、飛刀、戟 */
const pjs=new Map();function pjMesh(k){const m=new T.Group(),u=new T.Group();if(k==='trd'){const q=weaponMesh('trd').w;q.position.y=-.6;u.add(bake(q))}else if(k==='knf'){const q=weaponMesh('knf').w;u.add(bake(q))}else{const n=k==='blt'?.45:.72;u.add(at(cyl(.014,.014,n,k==='blt'?'#5a3424':'#e8dcc0',0,5),0,0,0),at(cone(.032,.1,'#ffffff',4),0,n/2+.04,0),at(box(.08,.12,.012,k==='ear'?'#ff4a32':'#bd3530'),0,-n/2+.05,0),at(box(.012,.12,.08,k==='ear'?'#ff4a32':'#bd3530'),0,-n/2+.05,0))}
  u.rotation.x=-Math.PI/2;const s=new T.Mesh(new T.BoxGeometry(.03,.03,1.5),new T.MeshBasicMaterial({color:k==='ear'?'#ff9a5a':'#ffffff',transparent:true,opacity:.45,fog:false}));s.position.z=1;m.add(u,s);m.u=u;return m}
function projs(L){for(const q of L){let m=pjs.get(q);if(!m){m=pjMesh(q.k);pjs.set(q,m);scene3.add(m)}m.position.set(q.x,q.u,q.y);m.rotation.order='YXZ';m.rotation.set(Math.atan2(q.vu||0,q.v),-q.a-Math.PI/2,0);if(q.k==='knf'||q.k[1]==='_')m.u.rotation.x=-clock_t*(q.k==='knf'?30:20);m.keep=1}for(const[q,m]of pjs)if(m.keep)m.keep=0;else{scene3.remove(m);free(m);pjs.delete(q)}}
/* 短暫的特效物件：煙、鎖鏈、網子、箭雨、劍氣 */
const tmp=[];function add(m,l,fn){scene3.add(m);tmp.push({m,l,t:0,fn});while(tmp.length>70){const q=tmp.shift();scene3.remove(q.m)}}
function stepTmp(dt){for(let i=tmp.length;i--;){const q=tmp[i];q.t+=dt;if(q.t>=q.l){scene3.remove(q.m);q.m.traverse(x=>{if(x.isMesh){x.geometry.dispose();if(x.own)x.material.dispose()}});tmp.splice(i,1)}else q.fn(q.m,q.t/q.l,dt)}}
const own=(ge,c,op=1)=>{const m=new T.Mesh(ge,new T.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,side:T.DoubleSide,depthWrite:op>=1}));m.own=1;return m};
function smoke(x,y,k=1){if(!ok)return;for(let i=0,n=k<1?5:24;i<n;i++){const a=rnd(0,6.28),r=rnd(.1,.9)*k,m=ball(rnd(.1,.2),pick(['#6a6880','#8d8aa4','#4c4a60']),0,6);m.position.set(x+r*Math.cos(a),rnd(.2,1.5),y+r*Math.sin(a));const v=[Math.cos(a)*rnd(.3,1.2)*k,rnd(.2,.8),Math.sin(a)*rnd(.3,1.2)*k];add(m,rnd(.6,k<1?.8:1.8),(q,t,dt)=>{q.position.x+=v[0]*dt*(1-t);q.position.y+=v[1]*dt;q.position.z+=v[2]*dt*(1-t);q.scale.setScalar(Math.max(.01,(.6+1.4*Math.sqrt(t))*(t>.6?(1-t)/.4:1)))})}}
function chain(x,y,x2,y2){if(!ok)return;const G=new T.Group(),n=Math.max(4,Math.hypot(x2-x,y2-y)/.16|0);for(let i=0;i<n;i++)G.add(own(new T.BoxGeometry(i%2?.09:.035,.035,i%2?.035:.09),i%2?'#dfe6f0':'#8a93a8'));const b=own(new T.SphereGeometry(.1,6,5),'#e8dcc0');G.add(b);add(G,.32,(q,t)=>{const r=t<.35?t/.35:1-(t-.35)/.65*.75;q.children.forEach((c,i)=>{const f=Math.min(1,i/n)*r;c.position.set(x+(x2-x)*f,1.25+.12*Math.sin(f*9+t*12)*(1-t),y+(y2-y)*f)})})}
function net(x,y,l){if(!ok)return;const m=new T.Mesh(new T.SphereGeometry(.75,8,6,0,6.283,0,1.7),new T.MeshBasicMaterial({color:'#e8d8b0',wireframe:true,fog:false}));m.own=1;m.position.set(x,.9,y);add(m,l,(q,t)=>{const k=Math.min(1,t*8);q.scale.set(.5+.4*k,(1.5-.35*k)*(t>.9?(1-t)*10:1),.5+.4*k)})}
function rain(x,y,r){if(!ok)return;for(let i=0;i<9;i++){const a=rnd(0,6.28),d=r*Math.sqrt(Math.random()),m=own(new T.BoxGeometry(.03,.75,.03),pick(['#e8dcc0','#ffffff','#bd3530'])),h=rnd(3.5,5.5);m.position.set(x+d*Math.cos(a),h,y+d*Math.sin(a));m.rotation.set(rnd(-.12,.12),0,rnd(-.12,.12));add(m,rnd(.7,1.1),(q,t)=>{q.position.y=Math.max(.3,h-t*22)})}}
function slash(x,y,f,R){if(!ok)return;const m=own(new T.PlaneGeometry(R,1),'#dff4ff',.85),G=new T.Group();m.position.x=R/2;G.add(m);const n=own(new T.PlaneGeometry(R,.35),'#dff4ff',.7);n.rotation.x=Math.PI/2;n.position.set(R/2,-.85,0);G.add(n);G.position.set(x,.9,y);G.rotation.y=-f;add(G,.34,(q,t)=>{q.scale.set(Math.min(1,.4+t*4),Math.max(.02,1.9*(1-t)*(1-t)),Math.max(.05,1-t));for(const c of q.children)c.material.opacity=.85*(1-t)})}
/* 地上的裝備：立著慢慢轉，腳下有光圈 */
const its=new Map();function items(L,dt){const c=clock_t;for(const i of L){let m=its.get(i.id);if(!m){m=new T.Group();const u=new T.Group();if(i.k==='w'){const q=weaponMesh(i.v);if(q.len>1.2)u.scale.setScalar(.8);bake(q.w);if(q.off)bake(q.off);q.w.position.y=.35;q.w.rotation.z=.35;u.add(q.w);if(q.shield){q.shield.position.set(-.1,.6,.12);u.add(q.shield)}if(q.off){q.off.position.y=.35;q.off.rotation.z=-.35;u.add(q.off)}}
      else if(i.k==='a'){const r=rig(i.v);scene3.remove(r.root);for(const q of['b','l','r','h']){r.gear[q].position.y=q==='h'?.95:-.55;u.add(r.gear[q])}u.scale.setScalar(.8)}else{const b=new T.Mesh(new T.ConeGeometry(.17,.26,3),mat('#ffffff'));b.position.y=.4;u.add(b,at(box(.14,.1,.2,'#1c2a24'),0,.32,0))}
      m.u=u;m.add(u);const g_=new T.Mesh(new T.RingGeometry(.38,.45,20),new T.MeshBasicMaterial({color:i.k==='w'?'#ffd75a':i.k==='a'?'#8ab8ff':'#8fdc78',side:T.DoubleSide,fog:false}));g_.rotation.x=-Math.PI/2;g_.position.y=.02;m.add(g_);m.traverse(x=>{if(x.isMesh)x.castShadow=x!==g_});scene3.add(m);its.set(i.id,m)}
    m.u.scale.multiplyScalar((m.z_=i.ex?.72+.12*Math.sin(c*5):1)/(m.z0||1));m.z0=m.z_;m.position.set(i.x,0,i.y);m.u.rotation.y=c*1.4+i.x;m.u.position.y=.12+.06*Math.sin(c*3+i.y);m.keep=1}
  for(const[id,m]of its)if(m.keep)m.keep=0;else{free(m);scene3.remove(m);its.delete(id)}}
function clear(){for(const o of rigs.values()){free(o.root);scene3.remove(o.root)}rigs.clear();if(!ok)return;for(const q of tmp)scene3.remove(q.m);tmp.length=0;for(const q of deb)scene3.remove(q.w);deb.length=0}
/*VIEW2*/
/*VIEW3*/
/*ART*/
return{...XFX,get raw(){return{scene:scene3}},get info(){return R.info.render},get mem(){return R.info.memory},has:id=>rigs.has(id),shadow(n){if(!ok)return;shadowQ(n)},render,project,dropGear,sever,clear,init,resize,spark,blood,dust,shock,star3,smoke,chain,net,rain,slash}})();
