/* ================= 新地圖：竹林、雪嶺、羅馬競技場 =================
   獨立模組。每張地圖＝一組圓柱形障礙物（遊戲規則用）＋一份立體場景（畫面用）。
   規則和畫面都讀 bgk 這個代號，所以換 bgk 就同時換了場景和障礙物；
   原本的 s、k、v 三張圖場地放大後也放了障礙物（X），場景仍由 view3.js 蓋。
   pol 的距離以半徑 8.7 的場地為準，會自動乘上 GS；場外佈景由 view3.js／build 整組往外拉。
   障礙物：x y 中心、r 半徑、h 高度、t 樣式。固定座標，每台電腦都一樣，不需要連線同步。
   擺放原則：離中心 3 公尺以上（火圈最小 2.6）、離圍欄至少 2 公尺、彼此至少隔 1.8 公尺（巨熊過得去）。 */
const MAP=(()=>{
const pol=(deg,d,r,h,t)=>({x:d*GS*Math.cos(deg*Math.PI/180),y:d*GS*Math.sin(deg*Math.PI/180),r,h,t});
const M={
  j:{nm:'青竹林',obs:[pol(45,5.3,.6,6,'bam'),pol(170,5.5,.6,6,'bam'),pol(285,5.1,.6,6,'bam'),pol(88,4.7,.36,1.7,'lan'),pol(214,4.8,.36,1.7,'lan'),pol(330,5.9,.36,1.7,'lan'),pol(130,3.3,.36,1.7,'lan'),pol(10,3.4,.36,1.7,'lan'),pol(248,3.5,.36,1.7,'lan'),pol(118,6.7,.6,6,'bam'),pol(8,6.7,.6,6,'bam'),pol(238,6.8,.6,6,'bam')],
    dust:'#a8b878',wx:['#b8d060','#e0c850'],wn:80,wv:[.35,-.5]},
  n:{nm:'雪嶺',obs:[pol(60,5.4,.85,1.2,'rock'),pol(195,5.5,.85,1.2,'rock'),pol(320,5,.85,1.2,'rock'),pol(148,4.8,.42,4.8,'pine'),pol(268,6,.42,4.8,'pine'),pol(20,6.6,.42,4.8,'pine'),pol(104,6.4,.85,1.2,'rock'),pol(232,6.4,.85,1.2,'rock'),pol(345,6.6,.42,4.8,'pine')],
    dust:'#ffffff',wx:['#ffffff','#e4f0ff'],wn:260,wv:[1.1,-1]},
  r:{nm:'羅馬競技場',obs:[pol(60,5.5,.5,3.6,'col'),pol(180,5.5,.5,3.6,'col'),pol(300,5.5,.5,3.6,'col'),pol(24,4.6,.55,1.05,'stub'),pol(144,4.6,.55,1.05,'stub'),pol(264,4.6,.55,1.05,'stub'),pol(0,6.7,.5,3.6,'col'),pol(120,6.7,.5,3.6,'col'),pol(240,6.7,.5,3.6,'col')],
    dust:'#e8c890',wx:['#ffe8b0','#e8c070'],wn:60,wv:[.5,.06]}};
const ALL=['j','n','r','s','k','v'],NM={s:'夕照',k:'城堡',v:'峽灣',j:'竹林',n:'雪嶺',r:'競技場'},NONE=[];
/* 舊三張圖的障礙物：夕照＝石燈籠、城堡＝斷柱和石柱、峽灣＝大石頭 */
const X={s:[0,1,2,3,4].map(i=>pol(i*72+36,4.9,.36,1.7,'lan')).concat([0,1,2].map(i=>pol(i*120+0,6.7,.36,1.7,'lan'))),
  k:[0,1,2,3].map(i=>pol(i*90+45,5.6,.5,3.6,'col')).concat([0,1,2,3].map(i=>pol(i*90+4,4.3,.55,1.05,'stub'))),
  v:[50,140,230,320].map(a=>pol(a,5.2,.85,1.2,'rock')).concat([5,95,185,275].map(a=>pol(a,6.5,.42,4.8,'pine')))};
const obs=()=>M[bgk]?M[bgk].obs:X[bgk]||NONE;
const BODY={w:.4,b:.55,t:.55,g:.9},body=o=>BODY[o.K]||(o.boss?.55:.42);

/* ---------- 規則 ---------- */
/* 把人推出障礙物。敵人（glide）會順著繞過去，不會卡在柱子正後方 */
function solve(o,glide){for(const q of obs()){const R=q.r+body(o),dx=o.x-q.x,dy=o.y-q.y,D=Math.hypot(dx,dy);if(D>=R)continue;
    const nx=D>.01?dx/D:1,ny=D>.01?dy/D:0,d=R-D;o.x=q.x+nx*R;o.y=q.y+ny*R;
    if(glide){const c=Math.cos(o.f)*-ny+Math.sin(o.f)*nx,into=-(Math.cos(o.f)*nx+Math.sin(o.f)*ny);if(into>.3){const s=Math.abs(c)>.12?Math.sign(c):(o.orb||1);o.x-=ny*s*d*.9;o.y+=nx*s*d*.9}}}}
/* 目標被柱子擋住時往旁邊跨，直到看得到人。每一步在敵人行動前呼叫；不用尋路，因為障礙物都是單獨的圓柱 */
function around(o,t,dt){if(!t||o.state!=='ready')return;const h=ray(o.x,o.y,t.x,t.y,o.K==='h'||o.w==='bow'?1.3:0,.15);if(!h){o.ms=0;return}
  const a=Math.atan2(t.y-o.y,t.x-o.x),nx=-Math.sin(a),ny=Math.cos(a);if(!o.ms)o.ms=(o.x-h.q.x)*nx+(o.y-h.q.y)*ny>=0?1:-1;const l=(o.vx||0)*nx+(o.vy||0)*ny;if(l*o.ms<0){o.vx-=l*nx;o.vy-=l*ny}const v=2.4*(o.sp||1)*dt*o.ms;o.x+=nx*v;o.y+=ny*v}
/* 衝撞中的野獸正面撞上障礙物了嗎 */
function bump(o){for(const q of obs())if(Math.hypot(o.x-q.x,o.y-q.y)<q.r+body(o)+.16&&Math.abs(wrap(Math.atan2(q.y-o.y,q.x-o.x)-o.f))<.95)return q;return null}
/* 兩點之間有沒有被擋住：回傳第一個擋住的障礙物，t＝在線段的哪裡（0–1）。high＝線的高度，矮石頭擋不到高處；pad＝加粗 */
function ray(x1,y1,x2,y2,high=0,pad=0){const dx=x2-x1,dy=y2-y1,A=dx*dx+dy*dy;let b=null,bt=2;if(A<1e-6)return null;
  for(const q of obs()){if(q.h<high)continue;const R=q.r+pad,fx=x1-q.x,fy=y1-q.y,B=fx*dx+fy*dy,C=fx*fx+fy*fy-R*R;if(C<0)continue;const D=B*B-A*C;if(D<0)continue;const t=(-B-Math.sqrt(D))/A;if(t>=0&&t<=1&&t<bt){bt=t;b=q}}
  return b?{q:b,t:bt,x:x1+dx*bt,y:y1+dy*bt}:null}
/* 飛撲的落點：路上有障礙物就停在前面 */
function clip(o){const h=ray(o.x,o.y,o.gx,o.gy,0,body(o));if(h){o.gx=h.x;o.gy=h.y}}
/* 物品掉在障礙物裡就挪出來；回傳自己 */
function free(i){for(const q of obs()){const D=Math.hypot(i.x-q.x,i.y-q.y),R=q.r+.6;if(D<R){const a=D>.01?Math.atan2(i.y-q.y,i.x-q.x):0;i.x=q.x+R*Math.cos(a);i.y=q.y+R*Math.sin(a)}}return i}
/* 選圖：set 0＝輪流（每波換一張，順序隨機、六張都輪過才重複），1–6＝固定。只有房主會呼叫 */
function next(c,set,wave){if(set>0)return ALL[set-1]||'s';if(!c.mo||wave>c.mo.length){const L=c.mo||[],s=[...ALL].sort(()=>Math.random()-.5);if(L.length&&s[0]===L[L.length-1])s.push(s.shift());c.mo=[...L,...s];if(wave>c.mo.length)return next(c,set,wave)}return c.mo[Math.max(1,wave)-1]}

/* ---------- 畫面 ---------- */
let T,grad;const built=new Map();
const A=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m},me=(g,c)=>{const m=new T.Mesh(g);m.c=c;return m};
const bx=(w,h,d,c)=>me(new T.BoxGeometry(w,h,d),c),cy=(a,b,h,c,n=7)=>me(new T.CylinderGeometry(a,b,h,n),c),co=(r,h,c,n=6)=>me(new T.ConeGeometry(r,h,n),c),ic=(r,c)=>me(new T.IcosahedronGeometry(r,0),c),G=(...m)=>{const g=new T.Group();m.forEach(x=>g.add(x));return g};
/* 把幾百個小零件烘成一個模型：整個場景只要畫一次，比原本的地圖還省 */
function bake(g,opt={}){g.updateMatrixWorld(true);const P=[],N=[],C=[],I=[],col=new T.Color();let o=0;
  g.traverse(m=>{if(!m.isMesh)return;const g0=m.geometry,q=new T.BufferGeometry();q.setAttribute('position',g0.attributes.position.clone());q.setAttribute('normal',g0.attributes.normal.clone());q.index=g0.index;q.applyMatrix4(m.matrixWorld);const p=q.attributes.position,n=q.attributes.normal;col.set(m.c);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(col.r,col.g,col.b)}if(q.index)for(let i=0;i<q.index.count;i++)I.push(q.index.getX(i)+o);else for(let i=0;i<p.count;i++)I.push(i+o);o+=p.count;q.dispose();m.geometry.dispose()});
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('normal',new T.Float32BufferAttribute(N,3));e.setAttribute('color',new T.Float32BufferAttribute(C,3));e.setIndex(I);
  const m=new T.Mesh(e,new T.MeshToonMaterial({vertexColors:true,gradientMap:grad,side:opt.two?T.DoubleSide:T.FrontSide}));m.castShadow=opt.cast!==false;m.receiveShadow=true;return m}
/* 固定亂數：每台電腦長得一樣 */
function rng(s){return()=>{s=s*16807%2147483647;return s/2147483647}}
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],px=(q,c,x,y,w=1,h=1)=>{q.fillStyle=c;q.fillRect(x|0,y|0,w|0,h|0)};
function tex(c){const t=new T.CanvasTexture(c);t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;return t}
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
/* 遠景：1280 寬、左右相接。st＝天空由上到下的顏色，抖色過渡 */
const SW=1280,SH=170;
function skyMesh(st,paint){const[c,q]=cnv(SW,SH);for(let y=0;y<SH;y++){const v=y/SH*(st.length-1),i=Math.min(st.length-2,v|0),f=(v-i)*16;px(q,st[i],0,y,SW,1);q.fillStyle=st[i+1];for(let x=0;x<4;x++)if(BY[(y&3)*4+x]<f)q.fillRect(x,y,1,1)}
  for(let w=4;w<SW;w*=2)q.drawImage(c,0,0,w,SH,w,0,w,SH);   // 網點每四格重複，畫一份再往右複製
  paint(q);const t=tex(c);t.wrapS=T.RepeatWrapping;t.repeat.x=-1;const h=26*2*Math.PI*SH/SW,m=new T.Mesh(new T.CylinderGeometry(26,26,h,48,1,true),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false}));m.position.y=(h/2-.8)*GS;m.scale.y=GS;return m}
/* 山稜線：整數倍頻的正弦相加，左右自然相接 */
const ridge=(R,b,L)=>{const p=L.map(()=>R()*6.283);return x=>b+L.reduce((a,[n,k],i)=>a+k*Math.sin(x/SW*6.2832*n+p[i]),0)};
const jag=(R,b,L)=>{const p=L.map(()=>R());return x=>b+L.reduce((a,[n,k],i)=>a+k*(1-2*Math.abs(((x/SW*n+p[i])%1)*2-1)),0)};
function hill(q,f,c,lit,lw=0){for(let x=0;x<SW;x++){const y=f(x)|0;px(q,c,x,y,1,SH-y);if(lit){const s=f(x+3)<f(x)?lw:lw*.35;px(q,lit,x,y,1,Math.max(1,s*(.6+.4*Math.sin(x*1.7))))}}}
/* 地面：中間 24 公尺是專屬圖案，外圈是同色大平面 */
const FS=256,FM=24;function ground(base,paint,outer){const[c,q]=cnv(FS,FS);px(q,base,0,0,FS,FS);paint(q);const f=new T.Mesh(new T.PlaneGeometry(FM,FM),new T.MeshLambertMaterial({map:tex(c)}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;const o=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshLambertMaterial({color:outer||base}));o.rotation.x=-Math.PI/2;o.position.y=-.04;return[f,o]}
const m2=v=>FS/2+v*FS/FM,ell=(q,c,x,y,a,b=a)=>{for(let j=Math.ceil(-b);j<=b;j++){const w=a*Math.sqrt(Math.max(0,1-j*j/(b*b)));px(q,c,Math.round(x-w),Math.round(y+j),Math.round(w*2),1)}};
/* 觀眾：會跳的放 crowd（沿用原本的動畫），遠處的不動 */
function crowd(P,L,n,skin,cl,hat){const hn=L.length,h=new T.InstancedMesh(new T.SphereGeometry(.16,6,4),new T.MeshLambertMaterial(),hn),b=new T.InstancedMesh(new T.CylinderGeometry(.15,.25,.8,6),new T.MeshLambertMaterial(),hn),c=new T.Color();L.forEach((q,i)=>{h.setColorAt(i,c.set(hat&&i%3?hat[i%hat.length]:skin[i%skin.length]));b.setColorAt(i,c.set(cl[(i*7)%cl.length]))});h.frustumCulled=b.frustumCulled=false;P.add(h,b);
  if(n)P.crowd={h,b,d:L};else{const m=new T.Matrix4();L.forEach((q,i)=>{h.setMatrixAt(i,m.makeScale(1/GS,1,1/GS).setPosition(q.x,q.y+1.5,q.z));b.setMatrixAt(i,m.makeScale(1/GS,1,1/GS).setPosition(q.x,q.y+.98,q.z))})}}
const seatAt=(R,a,r,y)=>({x:r*Math.cos(a),z:r*Math.sin(a),y,ph:R()*6,v:.6+R()*.8});
function fire(P,x,y,z,s=1){const f=new T.Mesh(new T.ConeGeometry(.3*s,.85*s,6),new T.MeshBasicMaterial({color:'#ffb040',fog:false}));f.position.set(x,y,z);P.add(f);(P.fires||(P.fires=[])).push(f)}

const OB={
  bam(R,q){const g=G(A(cy(.62,.72,.22,'#4a4a3c',9),0,.09,0),A(cy(.5,.6,.2,'#5c6a34',9),0,.2,0));for(let i=0;i<8;i++){const a=i*.785+R()*.4,d=i?.2+R()*.24:0,h=5+R()*1.6,l=(R()-.5)*.12,c=['#6fa03c','#8cb848','#5a8a38'][i%3];const s=G(A(cy(.055,.075,h,c,6),0,h/2,0));for(let k=.7;k<h;k+=.75)s.add(A(cy(.082,.082,.05,'#c8d878',6),0,k,0));for(let k=0;k<5;k++){const b=R()*6.28,u=h*(.58+k*.1);s.add(A(bx(.7,.015,.13,k%2?'#4f8a34':'#7cb040'),.34*Math.cos(b),u,.34*Math.sin(b),0,-b,-.35))}g.add(A(s,d*Math.cos(a),0,d*Math.sin(a),l,0,l))}
    g.add(A(cy(.5,.5,.1,'#c8a868',9),0,1.05,0),A(cy(.5,.5,.03,'#8a6a3c',9),0,1.12,0));return g},
  lan(){const s='#8f9688',d='#646c62';return G(A(cy(.34,.4,.16,d,6),0,.08,0),A(cy(.13,.17,.75,s,6),0,.5,0),A(cy(.3,.18,.14,s,6),0,.92,0),A(bx(.36,.32,.36,'#ffdc88'),0,1.14,0),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>A(bx(.07,.34,.07,d),a*.18,1.14,b*.18)),A(co(.46,.28,d,6),0,1.44,0),A(cy(.05,.08,.14,s,6),0,1.63,0),A(cy(.4,.44,.05,'#6a8a3c',6),0,.02,0))},
  rock(R){const g=G();for(let i=0;i<4;i++){const a=i*1.57+R(),d=i?.38:0,s=i?.42+R()*.12:.72,c=ic(s,['#5e6c88','#6c7a96','#50607c'][i%3]);c.scale.y=i?.8:1.15;g.add(A(c,d*Math.cos(a),i?.22:.42,d*Math.sin(a),R(),R()*6,R()));const w=ic(s*.8,'#f4faff');w.scale.set(1,.42,1);g.add(A(w,d*Math.cos(a),(i?.22:.42)+s*(i?.55:.85),d*Math.sin(a),0,R()*6,0))}return G(...g.children.slice(),A(cy(.85,1.05,.12,'#eef6ff',10),0,.03,0))},
  pine(R,q,H=4.8){const g=G(A(cy(.17,.28,2.2,'#4a3238',7),0,1.05,0),A(cy(.55,.75,.14,'#eef6ff',9),0,.04,0));for(let i=0;i<4;i++){const r=1-i*.21,y=2.35+i*.6;g.add(A(co(r,.95,i%2?'#2c5a54':'#24504c',8),0,y,0,0,R()*2,0),A(co(r*.74,.62,'#f0f8ff',8),0,y+.2,0,0,R()*2,0))}g.scale.y=H/4.8;return g},
  col(){const m='#ece0c8',d='#c8b494',g=G(A(bx(1.15,.2,1.15,d),0,.1,0),A(cy(.5,.56,.18,m,12),0,.29,0),A(cy(.4,.46,2.6,m,12),0,1.65,0),A(cy(.56,.42,.22,d,12),0,3.04,0),A(bx(1.1,.18,1.1,m),0,3.24,0),A(bx(.95,.12,.95,'#b8433a'),0,3.38,0));for(let i=0;i<12;i++){const a=i*.5236;g.add(A(bx(.05,2.5,.05,d),.445*Math.cos(a),1.65,.445*Math.sin(a),0,-a,0))}for(const s of[-1,1])for(const t of[-1,1])g.add(A(cy(.13,.13,.2,m,8),s*.42,3.04,t*.42,Math.PI/2));return g},
  stub(R){const m='#e4d6ba',d='#bfa988',g=G(A(bx(1.15,.18,1.15,d),0,.09,0),A(cy(.46,.54,.16,m,12),0,.25,0),A(cy(.42,.45,.5,m,12),0,.55,0));for(let i=0;i<6;i++){const a=i*1.047,h=.1+R()*.32;g.add(A(bx(.3,h,.26,i%2?m:d),.24*Math.cos(a),.8+h/2-.02,.24*Math.sin(a),0,-a,0))}return g}};

const BUILD={
  j(P,R){
    P.add(skyMesh(['#2f7a80','#5aa896','#a8d8a8','#f0f0b8','#ffe8a0','#d8e8a0'],q=>{ell(q,'#fff8d0',300,82,19);ell(q,'#fffef0',300,82,15);hill(q,ridge(R,104,[[3,9],[7,5],[13,2]]),'#8cc0a0');hill(q,ridge(R,118,[[4,8],[9,5],[17,2]]),'#5f9c84');
      for(const[c,n,b]of[['#4c8a70',150,34],['#326a56',120,14],['#204a40',90,0]])for(let i=0;i<n;i++){const x=R()*SW|0,w=1+(R()*2.4|0),y=b*(.3+R()*.7)|0;px(q,c,x,y,w,SH);for(let k=0;k<7;k++){const u=y+R()*70,s=R()<.5?-1:1;for(let e=0;e<7;e++)px(q,c,x+s*(1+e),u+e*.6,2,1)}}}));
    P.add(...ground('#7c8648',q=>{for(let i=0;i<2600;i++)px(q,['#6e7840','#8c9654','#66703c','#948c50'][R()*4|0],R()*FS,R()*FS,1+R()*3,1);for(let i=0;i<30;i++)ell(q,i%2?'#738040':'#86924a',R()*FS,R()*FS,4+R()*9,3+R()*5);
      ell(q,'#8a7c54',128,128,33);ell(q,'#94865c',128,128,30);for(let i=0;i<400;i++){const a=R()*6.28,d=R()*31;px(q,i%2?'#a09468':'#7e7049',128+d*Math.cos(a),128+d*Math.sin(a),2,1)}
      for(let i=0;i<22;i++){const a=i*.2856,x=128+32*Math.cos(a),y=128+32*Math.sin(a);ell(q,'#4c5238',x,y+1,4.2,3.6);ell(q,'#9ca08c',x,y,3.8,3);px(q,'#b8bca4',x-2,y-2,3,1)}
      for(let i=0;i<9;i++){const x=128+(i%2?3:-3),y=172+i*9;ell(q,'#4c5238',x,y+1,7,3.6);ell(q,'#949a86',x,y,6.5,3)}
      for(let i=0;i<500;i++)px(q,['#c8b848','#a8b840','#d8a840'][i%3],R()*FS,R()*FS,2,1)},'#7c8648'));
    const g=G();
    for(let i=0;i<40;i++){const a=i/40*6.283,x=9.6*Math.cos(a),z=9.6*Math.sin(a);g.add(A(cy(.06,.07,1.15+(i%2)*.15,i%2?'#a8b050':'#8c9c44',6),x,.55,z));if(i%2===0){const b=a+.157;for(const y of[.4,.85])g.add(A(bx(3.1,.08,.08,'#b8b058'),9.55*Math.cos(b),y,9.55*Math.sin(b),0,-b+Math.PI/2,0));g.add(A(bx(.14,.16,.14,'#3a2c28'),x,.85,z))}}
    // 鳥居兩座、紙燈籠
    for(const a of[Math.PI/2,-Math.PI/2]){const t=G(A(cy(.17,.2,4.2,'#c83c2c',8),-1.5,2.1,0),A(cy(.17,.2,4.2,'#c83c2c',8),1.5,2.1,0),A(bx(4.6,.28,.36,'#c83c2c'),0,4.2,0),A(bx(5,.14,.5,'#2a2430'),0,4.42,0),A(bx(3.7,.2,.22,'#c83c2c'),0,3.45,0),A(bx(.5,.5,.1,'#2a2430'),0,3.85,0),A(bx(.3,.3,.12,'#f0c14b'),0,3.85,0));g.add(A(t,10.1*Math.cos(a),0,10.1*Math.sin(a),0,-a+Math.PI/2,0))}
    for(let i=0;i<8;i++){const a=i*.785+.39,x=9.75*Math.cos(a),z=9.75*Math.sin(a);g.add(A(cy(.05,.06,2.7,'#3a2c28',5),x,1.35,z),A(cy(.2,.2,.42,i%2?'#ffb868':'#ff8a5a',8),x*.975,2.35,z*.975),A(cy(.13,.13,.52,'#2a2430',8),x*.975,2.35,z*.975))}
    P.add(bake(g));
    const st=G();let n=0;for(let i=0;i<210;i++){const a=R()*6.283,d=12.4+R()*8.5,h=7+R()*5,x=d*Math.cos(a),z=d*Math.sin(a);if(Math.abs(Math.cos(a))*d<2.4&&d<15)continue;const s=G(A(cy(.07,.1,h,['#5a8a38','#6fa03c','#487434','#86a848'][i%4],5),0,h/2,0));for(let k=0;k<(i%3?3:5);k++){const b=R()*6.28,u=h*(.62+R()*.36),w=1+R();s.add(A(bx(w,.03,.34,['#4f8a34','#7cb040','#3c7030'][k%3]),w*.45*Math.cos(b),u,w*.45*Math.sin(b),0,-b,-.35))}st.add(A(s,x,0,z,(R()-.5)*.1,0,(R()-.5)*.1));n++}
    P.add(bake(st));
    const L=[];for(let i=0;i<84;i++){const a=(i+R()*.6)/84*6.283;if(Math.abs(Math.cos(a))<.17)continue;L.push(seatAt(R,a,10.6+(i%2)*1,(i%2)*.3-.2))}crowd(P,L,1,['#c89070','#d8a888'],['#4a5a48','#6a4a48','#3c4a5c','#7a6a48'],['#d8c080','#c8a868'])},
  n(P,R){
    P.add(skyMesh(['#4a6ab0','#7a94d0','#b4bce4','#f0ccd8','#ffe0c8','#fff0e0'],q=>{for(let i=0;i<26;i++){const x=R()*SW,y=40+R()*50,w=20+R()*60;px(q,'#ffe8e4',x,y,w,2);px(q,'#fff8f0',x+6,y-2,w*.6,2)}
      const f=jag(R,78,[[7,22],[17,11],[41,4]]);hill(q,f,'#7088b8','#ffffff',22);const h=jag(R,106,[[11,14],[29,7],[61,3]]);hill(q,h,'#5a76a8','#e8f2ff',12);hill(q,ridge(R,136,[[5,5],[11,3]]),'#c8dcf0');
      for(let i=0;i<260;i++){const x=R()*SW|0,s=5+R()*9|0,y=138+R()*8|0;for(let k=0;k<s;k++)px(q,k<2?'#e8f4ff':'#2c4a64',x-k*.4,y-s+k,1+k*.8,1)}}));
    P.add(...ground('#dce8f6',q=>{for(let i=0;i<1500;i++)px(q,['#c8d8ec','#eef6ff','#ffffff','#d0dcf0'][R()*4|0],R()*FS,R()*FS,2+R()*4,1);for(let i=0;i<26;i++)ell(q,i%2?'#e8f2fc':'#ccdaee',R()*FS,R()*FS,6+R()*12,3+R()*4);
      const e=[...Array(7)].map(()=>R()*6.28);for(const[c,k]of[['#ffffff',3],['#a8cce4',0],['#8abada',-3]])for(let y=0;y<FS;y++)for(let x=0;x<FS;x++){const a=Math.atan2(y-128,x-128),r=42+4*Math.sin(a*3+e[0])+2.5*Math.sin(a*5+e[1])+k;if(Math.hypot(x-128,y-128)<r)px(q,c,x,y)}
      for(let i=0;i<34;i++){const a=R()*6.28,d=R()*30,x=128+d*Math.cos(a),y=128+d*Math.sin(a);for(let k=0;k<5+R()*9;k++)px(q,'#a4d0e8',x+k*2,y-k,3,1)}
      for(let i=0;i<9;i++){let a=i*.7+R(),x=128,y=128;for(let k=0;k<17;k++){a+=(R()-.5)*.8;const u=x,v=y;x+=2.4*Math.cos(a);y+=2.4*Math.sin(a);for(let s=0;s<3;s++)px(q,'#dff4ff',u+(x-u)*s/3,v+(y-v)*s/3)}}},'#d4e2f2'));
    const g=G();
    for(let i=0;i<76;i++){const a=i/76*6.283,h=.95+R()*.4,x=9.65*Math.cos(a),z=9.65*Math.sin(a);g.add(A(cy(.2,.24,h,['#6a4a44','#5a3e3c','#785448'][i%3],6),x,h/2,z,0,R(),0),A(co(.25,.2,'#f8fcff',6),x,h+.07,z))}
    for(let i=0;i<12;i++){const a=i/12*6.283+.12,x=9.95*Math.cos(a),z=9.95*Math.sin(a),c=['#2c4a8a','#a8323c'][i%2];g.add(A(cy(.07,.09,3.8,'#4a3238',6),x,1.9,z),A(bx(.95,1.5,.06,c),x*.985,2.75,z*.985,0,-a+Math.PI/2,0),A(bx(.95,.16,.08,'#f0dcb0'),x*.984,2.1,z*.984,0,-a+Math.PI/2,0),A(bx(.36,.36,.08,'#f0dcb0'),x*.983,2.85,z*.983,0,-a+Math.PI/2,.785),A(co(.13,.24,'#f8fcff',6),x,3.9,z))}
    for(let i=0;i<4;i++){const a=i*1.571+.5,x=9*Math.cos(a),z=9*Math.sin(a);g.add(A(cy(.4,.24,.3,'#3a3448',8),x,1,z),A(cy(.06,.14,.9,'#2a2438',6),x,.45,z),A(cy(.34,.34,.05,'#ff7a3a',8),x,1.15,z));fire(P,x,1.55,z)}
    for(let i=0;i<44;i++){const a=R()*6.283,d=12.9+R()*8,H=4.2+R()*3.8;g.add(A(OB.pine(R,0,H),d*Math.cos(a),.1,d*Math.sin(a),0,R()*6,0))}
    for(let i=0;i<16;i++){const a=i*.393+R()*.2,s=1.2+R()*1.3,m=ic(s,'#e8f2fc');m.scale.y=.45;g.add(A(m,(12.6+R())*Math.cos(a),0,(12.6+R())*Math.sin(a),0,R()*6,0))}
    P.add(bake(g));
    const L=[];for(let i=0;i<110;i++)L.push(seatAt(R,(i+R()*.6)/110*6.283,10.6+(i%2)*1.05,(i%2)*.42-.1));crowd(P,L,1,['#d8a888','#c89070'],['#6a4a48','#8a7060','#4a5478','#7a3a40','#5a4a58'],['#a08068','#e8e0d8','#6a5048'])},
  r(P,R){
    P.add(skyMesh(['#2468b8','#3c88d0','#64a8e0','#98cce8','#d0e8e8','#f8ecc8'],q=>{for(let i=0;i<13;i++){const x=R()*SW,y=30+R()*58,w=26+R()*40;for(let k=0;k<7;k++){const u=x+k*w/6,r=5+R()*8;ell(q,'#d8e8f4',u,y+3,r*1.7,r*.8);}for(let k=0;k<6;k++)ell(q,'#ffffff',x+k*w/6+3,y-1,(4+R()*7)*1.6,4+R()*3)}}));
    P.add(...ground('#dcb478',q=>{for(let i=0;i<2600;i++)px(q,['#d0a468','#e8c48c','#c89a60','#f0d09c'][R()*4|0],R()*FS,R()*FS,1+R()*4,1);for(let i=0;i<20;i++)ell(q,i%2?'#d4aa6e':'#e4be84',R()*FS,R()*FS,6+R()*13,2+R()*4);
      for(let i=0;i<1400;i++){const a=i/1400*6.2832;for(const[r,c]of[[33,'#a8543c'],[34,'#a8543c'],[36,'#c07850'],[88,'#b88850']])if(R()<.86)px(q,c,128+r*Math.cos(a),128+r*Math.sin(a))}
      for(let k=0;k<8;k++){const a=k*.785;for(let i=8;i<30;i++){const w=(30-i)*.16;for(let s=-w;s<=w;s++)if(R()<.8)px(q,k%2?'#c07850':'#a8543c',128+i*Math.cos(a)-s*Math.sin(a),128+i*Math.sin(a)+s*Math.cos(a),1,1)}}
      for(let i=0;i<14;i++){const a=R()*6.28,d=30+R()*55,x=128+d*Math.cos(a),y=128+d*Math.sin(a),b=R()*6.28;for(let k=0;k<14;k++)for(const s of[-2,2])px(q,'#c09058',x+k*Math.cos(b)-s*Math.sin(b),y+k*Math.sin(b)+s*Math.cos(b))}
      for(let i=0;i<5;i++)ell(q,'#a8664c',40+R()*176,40+R()*176,3+R()*4,2+R()*2)},'#d8b078'));
    const g=G(),ring=(r,h,y,c,n=48)=>{const m=me(new T.CylinderGeometry(r,r,h,n,1,true),c);return A(m,0,y+h/2,0)},flat=(a,b,y,c)=>A(me(new T.RingGeometry(a,b,48),c),0,y,0,-Math.PI/2);
    // 場邊石牆、五層看台、頂層拱廊
    g.add(ring(9.75,1.75,0,'#c89a6c'),ring(9.72,.22,1.3,'#a8382c'),ring(9.71,.1,.0,'#8a5c40'),ring(9.68,.16,1.68,'#f0dcb4'),flat(9.68,10.9,1.84,'#e4cc9c'));
    const row=i=>10.35+i*1.45,ry=i=>1.84+i*.85;for(let i=1;i<6;i++)g.add(ring(row(i)-.6,.85,ry(i-1),i%2?'#c8a878':'#bc9a6c'),flat(row(i)-.6,row(i)+.86,ry(i),i%2?'#ecd8ac':'#e0c898'));
    for(let i=0;i<48;i++){const a=i*.1309;g.add(A(bx(.07,.1,.05,'#8a5c40'),9.7*Math.cos(a),1.02,9.7*Math.sin(a),0,-a,0),A(bx(.03,1.2,.05,'#b08458'),9.73*Math.cos(a+.065),.65,9.73*Math.sin(a+.065),0,-a,0))}
    for(let k=0;k<8;k++){const a=k*.785+.3927;for(let i=1;i<6;i++)for(let s=0;s<2;s++)g.add(A(bx(.72,.42,1,'#a88860'),(row(i)-.95+s*.36)*Math.cos(a),ry(i-1)+.2+s*.4,(row(i)-.95+s*.36)*Math.sin(a),0,-a,0))}
    const wr=18.4,wy=ry(5);g.add(ring(wr+.5,5.4,wy,'#a87c54'),ring(wr,.7,wy+4.2,'#e8d0a0'),ring(wr-.05,.18,wy+4.9,'#fff0c8'));
    for(let i=0;i<40;i++){const a=i*.15708,c=Math.cos(a),s=Math.sin(a),b=a+.0785;g.add(A(cy(.2,.24,4.2,'#f0e0bc',7),wr*c,wy+2.1,wr*s),A(bx(.6,.22,.6,'#e0c898'),wr*c,wy+4.1,wr*s,0,-a,0),A(bx(.1,2.6,1.5,'#4a2c30'),(wr+.4)*Math.cos(b),wy+1.3,(wr+.4)*Math.sin(b),0,-b,0),A(cy(.75,.75,.1,'#4a2c30',12),(wr+.4)*Math.cos(b),wy+2.6,(wr+.4)*Math.sin(b),0,-b,Math.PI/2));
      if(i%2===0)g.add(A(cy(.05,.05,3,'#8a5c40',5),(wr+.2)*c,wy+6.2,(wr+.2)*s),A(bx(3.6,.05,2.1,i%4?'#c83c34':'#f4e4c4'),(wr-1.5)*c,wy+4.75,(wr-1.5)*s,0,-a,.16))}
    // 四道鐵柵門與戰旗
    for(let k=0;k<4;k++){const a=k*1.5708+.45,d=G(A(bx(.12,1.62,2.1,'#1e1620'),0,.81,0),A(bx(.2,1.75,.26,'#f0dcb4'),0,.87,-1.15),A(bx(.2,1.75,.26,'#f0dcb4'),0,.87,1.15),A(bx(.24,.24,2.7,'#f0dcb4'),0,1.75,0));for(let i=0;i<7;i++)d.add(A(bx(.06,1.6,.06,'#7a7888'),-.09,.8,-.9+i*.3));for(const y of[.4,.95,1.4])d.add(A(bx(.06,.06,2,'#7a7888'),-.09,y,0));g.add(A(d,9.68*Math.cos(a),0,9.68*Math.sin(a),0,-a,0))}
    for(let k=0;k<12;k++){const a=k*.5236+.19;if(k%3===0)continue;g.add(A(bx(.06,1.35,.8,'#b02c2c'),9.62*Math.cos(a),1.15,9.62*Math.sin(a),0,-a,0),A(bx(.08,.12,.8,'#f0c14b'),9.61*Math.cos(a),.52,9.61*Math.sin(a),0,-a,0),A(cy(.19,.19,.04,'#f0c14b',8),9.58*Math.cos(a),1.25,9.58*Math.sin(a),0,-a,Math.PI/2))}
    // 皇帝包廂
    {const e=G(A(bx(2.2,.5,3.4,'#f0e0bc'),0,.25,0),A(bx(2.3,.1,3.5,'#a8382c'),0,.52,0),A(bx(.7,1.1,.8,'#f0c14b'),.3,1.05,0),A(bx(.5,.3,.7,'#8a1f4a'),.1,.75,0),A(bx(2.6,.16,3.8,'#8a1f4a'),0,3.1,0),A(bx(.1,.34,3.8,'#f0c14b'),-1.28,2.95,0));for(const s of[-1,1])for(const t of[-1,1])e.add(A(cy(.11,.13,2.5,'#fff0d0',8),t*1.05,1.8,s*1.55));g.add(A(e,-11.6,ry(0)+.55,0,0,Math.PI,0))}
    P.add(bake(g,{two:1,cast:false}));
    const skin=['#c89070','#a87858','#e0b090'],cl=['#f4ecd8','#e8dcc0','#b83c34','#d8b060','#5a78a8','#f0e4cc'],a=[],b=[];const skip=q=>Math.abs(Math.sin(q))<.24&&Math.cos(q)<0;
    for(let i=0;i<120;i++){const q=(i+R()*.5)/120*6.283,w=i%2;if(skip(q))continue;a.push(seatAt(R,q,row(w)+.15,ry(w)-.55))}
    for(let i=0;i<430;i++){const w=2+i%4,q=R()*6.283;if(w<3&&skip(q))continue;b.push(seatAt(R,q,row(w)+.15,ry(w)-.55))}
    crowd(P,a,1,skin,cl);crowd(P,b,0,skin,cl)}};
const LIGHT={j:{sun:'#fff0b0',si:2.6,sp:[-8,14,-5],sky:'#e0f4d0',gnd:'#6a8a58',hi:1.7,fog:'#b4d8a4',fn:9,ff:27,bg:'#2f7a80'},n:{sun:'#fff0dc',si:1.9,sp:[7,11,-7],sky:'#d8e4ff',gnd:'#8094c8',hi:1.5,fog:'#d8dcf0',fn:15,ff:44,bg:'#4a6ab0'},r:{sun:'#fff0c8',si:2.7,sp:[6,14,5],sky:'#e8f0ff',gnd:'#b08058',hi:1.5,fog:'#e8dcc0',fn:22,ff:60,bg:'#2468b8'}};
/* 場外佈景往外拉 GS 倍（只拉水平，高度不變），再把障礙物照實際大小放進去 */
function solids(P,L,R){const I=new T.Group();for(const m of P.children.slice())I.add(m);I.scale.set(GS,1,GS);P.add(I);P.back=I;P.solid=L.map(q=>{const g=OB[q.t](R,q);g.rotation.y=R()*6;const m=bake(G(g));m.position.set(q.x,0,q.y);P.add(m);return{q,m,o:1}})}
function init3(T_){T=T_;if(!grad){grad=new T.DataTexture(new Uint8Array([70,70,70,255,140,140,140,255,205,205,205,255,255,255,255,255]),4,1);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true}}
/* 蓋好的場景留著重複用，換波次時不會卡一下 */
function build(k,T_,scene,sun,hemi){init3(T_);
  const l=LIGHT[k];sun.color.set(l.sun);sun.intensity=l.si;sun.position.set(...l.sp);hemi.color.set(l.sky);hemi.groundColor.set(l.gnd);hemi.intensity=l.hi;scene.fog=new T.Fog(l.fog,l.fn*GS,l.ff*GS);scene.background=new T.Color(l.bg);
  let P=built.get(k);if(!P){P=new T.Group();const R=rng(k.charCodeAt(0)*7919);BUILD[k](P,R);solids(P,M[k].obs,R);built.set(k,P)}
  scene.add(P);return P}
/* 擋在鏡頭和人中間的柱子變半透明。L＝要看得到的點 */
function fade(P,cm,L,dt){if(!P||!P.solid)return;for(const s of P.solid){const q=s.q;let hid=false;const cl=Math.hypot(q.x-cm.x,q.y-cm.y)<q.r+1.6;if(q.h>1.3)for(const o of L){if(!o)continue;const dx=o.x-cm.x,dy=o.y-cm.y,A=dx*dx+dy*dy||1,t=clamp(((q.x-cm.x)*dx+(q.y-cm.y)*dy)/A,0,1),D=Math.hypot(cm.x+dx*t-q.x,cm.y+dy*t-q.y);if(t<.97&&D<q.r+(q.t==='pine'?.55:.3)){hid=true;break}}
    s.o+=((hid?cl?.06:.2:1)-s.o)*Math.min(1,dt*(hid?14:7));const m=s.m.material,t=s.o<.97;if(m.transparent!==t){m.transparent=t;m.depthWrite=!t;m.needsUpdate=true}m.opacity=t?s.o:1}}
return{M,X,OB,kit:{A,bx,cy,co,ic,G,bake},ALL,NM,solid:(k,T_,P)=>{init3(T_);solids(P,X[k]||NONE,rng(k.charCodeAt(0)*7919))},has:k=>!!M[k],obs,solve,around,bump,ray,clip,free,next,build,fade,body,name:k=>M[k]?M[k].nm:NM[k]||'',wx:k=>M[k]}})();
