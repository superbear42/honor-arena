/* ================= 武器技能（E、C）的動作和特效 =================
   放在 view3.js 最後面，要先有 motion2.js（ULT、UP_）、pixel.js、scene-night.js（Q_）。
   只算外觀：傷害、範圍、起手時間都在 gear.js、arsenal.js、classes.js、duel.js，這裡只讀 st、ad、cs、t。
   特效由角色的動作時間觸發，所以隊友和對手放招時，每台電腦都看得到。
   規則：特效不可以用紫色，紫色只留給「不能擋」的提醒；一閃就收，不蓋住人。 */
{
/* ---------- 每招的顏色：[最亮, 主色, 暗色] ---------- */
const HUE={steel:['#ffffff','#a8e4ff','#2f7fc0'],gold:['#fffbe0','#ffd75a','#c07a1c'],fire:['#fff3c0','#ff9a3a','#b8321e'],red:['#ffe8d8','#ff5a4a','#8a1420'],soul:['#f0fff4','#7ff0b0','#1c7a5c'],moon:['#ffffff','#fff0a8','#2f8fa8'],wind:['#ffffff','#b8f4e4','#3a9a94'],sand:['#fff4d8','#e8c078','#8a6034'],smoke:['#dfe6f0','#8d98ae','#3a4256']};
const TINT={iai:'steel',coun:'steel',bash:'gold',wall:'gold',whirl:'fire',leap:'fire',tri:'steel',swp:'gold',flur:'steel',step:'smoke',quake:'fire',rage:'red',hund:'gold',bang:'fire',whrl:'wind',guar:'wind',reap:'soul',phan:'soul',line:'steel',moon:'moon',mill:'wind',lift:'wind',hook:'smoke',chai:'smoke',net:'sand',hurl:'gold',rain:'gold',back:'wind',burst:'fire',pier:'steel',fan:'steel',shad:'red',
  kick:'gold',phal:'gold',laso:'sand',gall:'wind',pnce:'red',gash:'red',drag:'soul',bann:'red',thro:'gold',swee:'sand',disa:'steel',sand:'sand',toss:'fire',brea:'wind'};
const hue=id=>HUE[TINT[id]||'steel'];

/* ---------- 工具 ---------- */
const VM=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,fog:false}),DK=new T.MeshBasicMaterial({color:'#170e14',side:T.DoubleSide,transparent:true,opacity:.72,depthWrite:false,fog:false}),live=[];
/* 飄到鏡頭前的刀光淡掉，不蓋住畫面 */
VM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('void main() {','varying float nZ;void main() {').replace('#include <project_vertex>','#include <project_vertex>\nnZ=-mvPosition.z;');s.fragmentShader=s.fragmentShader.replace('void main() {','varying float nZ;void main() {').replace('#include <alphatest_fragment>','diffuseColor.a*=smoothstep(1.4,3.4,nZ);\n#include <alphatest_fragment>')};
function put_(m,l,fn){m.frustumCulled=false;scene3.add(m);live.push({m,l,t:0,fn});while(live.length>46)drop_(live.shift());return m}
function drop_(q){scene3.remove(q.m);if(!q.keep&&q.m.geometry)q.m.geometry.dispose()}
/* 平面色塊網格：L=[[四個點], 顏色, 透明度]，每塊各自一個顏色，不漸層 */
function flat(L,mix){if(mix)for(let i=L.length;i-->1;){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}const P=[],K=[],I=[];L.forEach(([q,c,a=.92],i)=>{const k=C(c);for(const v of q){P.push(...v);K.push(k.r,k.g,k.b,a)}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,4));g.setIndex(I);return new T.Mesh(g,VM)}
/* pitch：正面的刀光前緣往上抬，玩家從背後看也看得到整片，不會只剩一條線 */
/* 弧形刀光。a0→a1 從正前方起算（正的是右邊），tilt 往右傾、R 半徑、w 寬度。先掃出來，再從尾巴一格一格消失 */
function arcFx(x,y,f,{R,w=.5,a0,a1,u=1.1,tilt=0,pitch=Math.abs(tilt)>1?0:Math.abs(a1-a0)>4?-.09:.28,c,l=.26,dash=0,fwd=0}){const n=Math.max(8,Math.round(Math.abs(a1-a0)*4.2)),big=Math.abs(a1-a0)>4,L=[],at_=(i,r)=>{const a=a0+(a1-a0)*i/n;return[r*Math.cos(a),0,r*Math.sin(a)]};
  for(let i=0;i<n;i++){const W=q=>w*(big?Math.pow(q/n,.9)*(q>n-1?.35:1):Math.pow(Math.sin(Math.PI*clamp(.06+.9*q/n,0,1)),.7)),p=W(i),q=W(i+1),e=dash&&i%2;for(const[s,z,k,o]of[[0,.24,0,.95],[.24,.6,1,.85],[.6,1,2,.5]])L.push([e?[[0,0,0],[0,0,0],[0,0,0],[0,0,0]]:[at_(i,R-p*s),at_(i+1,R-q*s),at_(i+1,R-q*z),at_(i,R-p*z)],c[k],o])}
  const m=flat(L);m.position.set(x,u,y);m.rotation.order='YXZ';m.rotation.set(tilt,-f,pitch);return put_(m,l,(m,k)=>{const h=Math.ceil(n*Math.min(1,(k+.08)/.36)),e=k<.4?0:Math.floor(n*(k-.4)/.6);m.geometry.setDrawRange(e*18,Math.max(0,h-e)*18);if(fwd){m.position.x=x+Math.cos(f)*fwd*k;m.position.z=y+Math.sin(f)*fwd*k}})}
/* 地上一圈鋸齒衝擊波：分幾格長大，再碎掉 */
function burst_(x,y,R,c,l=.42,u=.05){const n=22,L=[],r=Array.from({length:n},(_,i)=>.86+(i%2?.12:0)+rnd(0,.05));for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,A=(q,s)=>[s*Math.cos(q),0,s*Math.sin(q)],p=r[i],q=r[(i+1)%n];L.push([[A(a,p),A(b,q),A(b,q-.07),A(a,p-.07)],c[0]],[[A(a,p-.07),A(b,q-.07),A(b,q-.2),A(a,p-.2)],c[1],.7])}
  const m=flat(L,1);m.position.set(x,u,y);return put_(m,l,(m,k)=>{const q=Math.ceil(k*8)/8;m.scale.setScalar(R*Math.sqrt(q)*1.05);m.geometry.setDrawRange(0,Math.ceil(n*2*(k<.45?1:1-(k-.45)/.55))*6)})}
/* 立起來、面向前方的氣環：拳、盾、射擊用 */
function hoop(x,u,y,f,r0,r1,c,l=.24,go=0){const n=14,L=[],A=(i,s)=>[0,s*Math.sin(i/n*6.283),s*Math.cos(i/n*6.283)];for(let i=0;i<n;i++)L.push([[A(i,1),A(i+1,1),A(i+1,.88),A(i,.88)],c[0]],[[A(i,.88),A(i+1,.88),A(i+1,.72),A(i,.72)],c[1],.6]);
  const m=flat(L,1);m.position.set(x,u,y);m.rotation.y=-f;return put_(m,l,(m,k)=>{m.scale.setScalar(r0+(r1-r0)*Math.sqrt(k));m.position.x=x+Math.cos(f)*go*k;m.position.z=y+Math.sin(f)*go*k;m.geometry.setDrawRange(0,Math.ceil(n*2*(k<.4?1:1-(k-.4)/.6))*6)})}
/* 張開飛出去的網 */
function web(x,u,y,f,R,c,l,go){const n=10,L=[],A=(i,s)=>[.25*s*s,s*Math.sin(i/n*6.283),s*Math.cos(i/n*6.283)],w=.035;for(let i=0;i<n;i++){for(const s of[.35,.68,1])L.push([[A(i,s),A(i+1,s),A(i+1,s-w),A(i,s-w)],c[s<1?1:0]]);L.push([[A(i-.04,1),A(i+.04,1),A(i+.12,.12),A(i-.12,.12)],c[1]])}
  const m=flat(L,1);m.position.set(x,u,y);m.rotation.y=-f;return put_(m,l,(m,k)=>{const e=Math.sqrt(k);m.scale.set(1,R*(.15+.85*e),R*(.15+.85*e));m.rotation.x=k*2;m.position.set(x+Math.cos(f)*go*e,u-.5*k*k,y+Math.sin(f)*go*e);m.geometry.setDrawRange(0,Math.ceil(L.length*(k<.6?1:1-(k-.6)/.4))*6)})}
/* 直線的銳利光條：突刺、居合、一文字、穿心箭。立面加平面交叉 */
function lance(x,u,y,f,R,w,c,l=.2,flatOnly=0){const L=[],n=8,W=i=>w*[.1,.7,1,.95,.85,.7,.5,.28,0][i];for(let i=0;i<n;i++)for(const v of flatOnly?[0]:[0,1])for(const[s,k,o]of[[1,1,.6],[.45,0,.95]]){const a=W(i)*s,b=W(i+1)*s,p=(q,z)=>v?[q*R/n,z,0]:[q*R/n,s<1?.004:0,z];L.push([[p(i,-a),p(i+1,-b),p(i+1,b),p(i,a)],c[k],o])}
  const N_=L.length/n,m=flat(L);m.position.set(x,u,y);m.rotation.y=-f;return put_(m,l,(m,k)=>{const h=Math.ceil(n*Math.min(1,(k+.1)/.3)),e=k<.45?0:Math.floor(n*(k-.45)/.55);m.geometry.setDrawRange(e*N_*6,Math.max(0,h-e)*N_*6);m.scale.y=m.scale.z=k<.3?1:1-.6*(k-.3)})}
/* 地面裂痕：先發亮，再變成暗裂縫慢慢收掉。sp 限制角度（只往前裂） */
function crack(x,y,f,R,c,n=7,sp=3.14,l=1.3){const L=[];for(let i=0;i<n;i++){let a=f+(n>1?(i/(n-(sp>3?0:1))*2-1)*sp:0)+rnd(-.16,.16),px=x+.15*Math.cos(a),pz=y+.15*Math.sin(a),w=.1*(.7+.12*R);const len=R*rnd(.7,1.05),s=5;for(let j=0;j<s;j++){const b=a+rnd(-.55,.55),q=len/s,nx=px+q*Math.cos(b),nz=pz+q*Math.sin(b),w2=j===s-1?0:w*.72,sx=-Math.sin(b),cx=Math.cos(b);L.push([[[px+sx*w,0,pz+cx*w],[nx+sx*w2,0,nz+cx*w2],[nx-sx*w2,0,nz-cx*w2],[px-sx*w,0,pz-cx*w]],c[j<2?0:1]]);if(j===2&&i%2){const e=b+(Math.random()<.5?.9:-.9);L.push([[[nx+.03,0,nz],[nx+q*.8*Math.cos(e),0,nz+q*.8*Math.sin(e)],[nx,0,nz+.05],[nx-.04,0,nz-.02]],c[1]])}px=nx;pz=nz;w=w2}}
  const N_=L.length,m=flat(L);m.position.y=.035;return put_(m,l*(Q_()<.5?.6:1),(m,k)=>{if(k>.2&&m.material!==DK)m.material=DK;m.geometry.setDrawRange(0,k<.07?Math.ceil(N_*k/.07)*6:N_*6);if(k>.75)m.position.y=.035-.05*(k-.75)*4})}
/* 殘影：把當下的姿勢印成單色剪影 */
const GM=new Map(),gmat=c=>{let m=GM.get(c);if(!m)GM.set(c,m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.22,depthWrite:false,fog:false}));return m};
function shade(o,c,l=.26){if(Q_()<.5)return;if(rigs.get('me')===o)l*=.5;/* 自己的殘影會擋在鏡頭前，收快一點 */const G=new T.Group();o.root.updateMatrixWorld();o.root.traverse(m=>{if(!m.isMesh||!m.visible)return;const q=new T.Mesh(m.geometry,gmat(c));q.matrixAutoUpdate=false;q.matrix.copy(m.matrixWorld);G.add(q)});scene3.add(G);live.push({m:G,l,t:0,keep:1,fn:(g,k)=>{g.visible=k<.5||(k*12|0)%2===0}})}

/* ---------- 方塊粒子：一個批次畫完。普通碎塊、會往目標收攏的、從地面突起的石柱 ---------- */
const NB=240,bk=[];let BM=null,bi=0;const bM=new T.Matrix4(),bQ=new T.Quaternion(),bS=new T.Vector3(),bP=new T.Vector3(),bV=new T.Vector3(),cc=new Map(),col=c=>cc.get(c)||(cc.set(c,C(c).clone()),cc.get(c));
function bits(){if(BM&&BM.parent===scene3)return;BM=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({fog:false}),NB);BM.frustumCulled=false;BM.castShadow=false;bM.makeScale(0,0,0);bk.length=0;for(let i=0;i<NB;i++){BM.setMatrixAt(i,bM);BM.setColorAt(i,C('#ffffff'));bk.push(null)}scene3.add(BM)}
function bit(q){bits();q.L=q.l;q.s=q.s||.05;bk[bi++%NB]=q}
const many=n=>Math.max(1,Math.round(n*(.35+.65*Q_())));
/* 往某個方向噴的碎塊：a 方向、sp 張開角度、v 速度、up 往上 */
function spray(x,u,y,a,sp,v,up,n,c,{l=.4,s=.05,g=9,st=0}={}){n=many(n);for(let i=0;i<n;i++){const b=a+rnd(-sp,sp),w=v*rnd(.45,1);bit({x,y:u+rnd(-.08,.08),z:y,vx:w*Math.cos(b),vy:up*rnd(.35,1),vz:w*Math.sin(b),g,l:l*rnd(.7,1.15),s:s*rnd(.7,1.3),c,st})}}
/* 繞著一圈往外或往內 */
function around(x,u,y,r,v,up,n,c,o={}){n=many(n);const a0=rnd(0,6.283);for(let i=0;i<n;i++){const a=a0+i/n*6.283+rnd(-.12,.12);bit({x:x+r*Math.cos(a),y:u+rnd(0,.15),z:y+r*Math.sin(a),vx:v*Math.cos(a),vy:up*rnd(.5,1),vz:v*Math.sin(a),g:o.g??6,l:(o.l||.4)*rnd(.8,1.1),s:(o.s||.05)*rnd(.7,1.3),c,st:o.st||0})}}
/* 石柱：從地面刺出來，停一下再縮回去 */
function spike(x,y,a,h,s,c,wait=0){bit({k:1,x,z:y,y:0,a,h,s,l:.62+wait,w:wait,c})}
const BROWN=['#e8c8a0','#a8805c','#5c4238'];
function stepBits(dt){if(!BM)return;let any=0;for(let i=0;i<NB;i++){const q=bk[i];if(!q)continue;any=1;q.l-=dt;if(q.l<=0){bk[i]=null;bM.makeScale(0,0,0);BM.setMatrixAt(i,bM);continue}const k=1-q.l/q.L;
    if(q.k){const t=q.L-q.l-q.w,e=t<0?0:t<.07?t/.07:t>.38?Math.max(0,1-(t-.38)/.24):1;bV.set(Math.cos(q.a)*.55,1,Math.sin(q.a)*.55).normalize();bQ.setFromUnitVectors(UP,bV);bM.compose(bP.set(q.x,q.h*(e-.5)*.92,q.z),bQ,bS.set(q.s*(e?1:0),q.h,q.s*(e?1:0)));BM.setColorAt(i,col(q.c[t<.1?0:t<.24?1:2]))}
    else{q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.03&&q.vy<0){q.y=.03;q.vy*=-.35;q.vx*=.5;q.vz*=.5}const v=Math.hypot(q.vx,q.vy,q.vz),s=q.s*(k<.6?1:k<.8?.7:.45);bV.set(q.vx,q.vy,q.vz);if(v>.01)bV.divideScalar(v);else bV.copy(UP);bQ.setFromUnitVectors(UP,bV);bM.compose(bP.set(q.x,q.y,q.z),bQ,bS.set(s,s+q.st*v*(1-k),s));BM.setColorAt(i,col(q.c[Math.min(2,k*3.2|0)]))}
    BM.setMatrixAt(i,bM)}
  if(any||BM.dirty){BM.instanceMatrix.needsUpdate=true;BM.instanceColor.needsUpdate=true}BM.dirty=any;BM.visible=!!any}
const fxs=stepFx;stepFx=function(dt,cm){fxs(dt,cm);for(let i=live.length;i--;){const q=live[i];q.t+=dt;if(q.t>=q.l){drop_(q);live.splice(i,1)}else q.fn(q.m,q.t/q.l)}stepBits(dt)};
const clr=clear;clear=function(){clr();for(const q of live)drop_(q);live.length=0;for(let i=0;i<bk.length;i++)if(bk[i])bk[i].l=0};

/* ---------- 姿勢 ----------
   g 右手、d 武器方向、sg 左手（右、上、前）。P1 單手（左手自由）、P2 雙手握。
   cut(t,起,訖,[[g,d]…]) 讓刀沿著弧線走，不會直直穿過身體 */
const P1=(g,d,sg,q)=>UP_(g,d,sg,q),P2=(g,d,q)=>UP_(g,d,0,{free:0,...q});
const cut=(t,a,b,K,q0,q1,sg)=>{const q=clamp((t-a)/(b-a),0,1),x=q*(K.length-1),i=Math.min(K.length-2,x|0),e=x-i,m=(u,v)=>u.map((n,j)=>n+(v[j]-n)*e),r=UP_(m(K[i][0],K[i+1][0]),m(K[i][1],K[i+1][1]),sg||0,{free:sg?1:0,k:58});for(const n in q1)r[n]=(q0[n]||0)+(q1[n]-(q0[n]||0))*q;return r};
const yaw=(P,t,a)=>{const s=a/Math.max(t,.001);if(s>1)P.spin=s;return P},turn_=(t,a,b,n)=>n*6.2832*ease(clamp((t-a)/(b-a),0,1)),shk=(t,a=.012)=>a*Math.sin(t*46);
/* 一定要兩手的長柄橫掃：身體帶著武器轉 */
const wide=(u=1.1,q)=>P2([.48,u,.42],[1,.02,.08],{tw:-.35,k:26,cr:.2,lean:.14,...q});
// 揮砍路線：右上→左下、左下→右上、左→右、右→左、頭頂→地面
const RUDL=[[[.56,1.74,.02],[.8,.75,-.2]],[[.12,1.36,.56],[.2,.3,1]],[[-.34,.86,.36],[-.9,-.45,.3]]],DLUR=[[[-.3,.88,.3],[-.85,-.5,.1]],[[.08,1.2,.58],[-.05,.1,1]],[[.54,1.66,.22],[.8,.75,.1]]],LR=[[[-.24,1.16,.3],[-1,.05,.05]],[[.12,1.2,.58],[-.1,.04,1]],[[.62,1.26,.12],[1,.12,-.15]]],RL=[[[.6,1.24,.16],[1,.1,-.35]],[[.14,1.22,.58],[.1,.05,1]],[[-.3,1.12,.42],[-1,-.05,0]]],DOWN=[[[.08,2.0,-.02],[.04,1,-.45]],[[.05,1.62,.52],[0,.55,.9]],[[.04,.86,.56],[0,-.35,1]]],RISE=[[[.5,.72,.02],[.55,-.55,-.4]],[[.22,.98,.55],[.1,-.15,1]],[[.1,1.9,.24],[-.12,1,.1]]];
const fist=(R,ext,u=1.36,q)=>{const e=ext;return UP_(R?[.04+.12*(1-e),u,.24+.42*e]:[.2,1.3,.2],[-.05,.1,1],R?[-.2,1.3,.2]:[-.04-.12*(1-e),u,.24+.42*e],{od:[.05,.1,1],tw:(R?.7:-.7)*e,lean:.24,k:40,cr:.18,lg:R?-.22:.22,...q})};
const shoot_=(t,fire_,q)=>UP_(t<fire_?[.12,1.45,.08]:[.26,1.46,-.12],[-.14,0,1],[-.1,1.46,.6],{tw:-.45,up:1,draw:t<fire_?1:0,gone:t<fire_?0:1,k:t<fire_?22:40,...q});
const xb=(kick,q)=>P2([.14,1.42-.02*kick,.16-.1*kick],[-.05,.22*kick,1],{tw:-.2,k:44,lg:-.24,...q});
const K_=q=>ease(Math.min(1,q*1.5));
/* 每招：[起手(q 0→1, t), 施放(t)] */
const SKP={
  // 武士刀 居合：刀收在左腰，整個人壓低 → 衝過去橫拔 → 停住不動（殘心）
  iai:[(q,t)=>P2([-.3,1.02+shk(t,.004),.24],[-.42,-.1,-.88],{lean:.42,tw:.62,cr:.3,lg:-.36,k:15,hd:.12}),t=>t<.2?P2([-.3,.98,.24],[-.42,-.1,-.88],{lean:.56,tw:.72,cr:.34,lg:-.42,k:24}):t<.31?cut(t,.2,.3,LR,{tw:.7,lean:.5,cr:.32,lg:-.4},{tw:-.5,lean:.36,cr:.3,lg:-.46}):P1([.64,1.2,.06],[1,.06,-.35],[-.3,1.02,-.08],{lean:.3,tw:-.55,cr:.3,lg:-.46,k:13})],
  // 燕返：刀橫在肩前，刀尖朝對手，等你打過來
  coun:[0,t=>P2([.36,1.42,.22],[-.42,.08,.9],{tw:-.42,lean:-.04,cr:.2,lg:.26,k:24,hd:.05})],
  // 盾擊：盾先收到肩後 → 踏步整面撞出去
  bash:[q=>P1([.5,1.0,-.12],[.4,.7,-.6],[-.44,1.24,.1],{tw:.75*K_(q),lean:-.12,cr:.24,lg:.32,k:12}),t=>t<.1?P1([.5,1.0,-.12],[.4,.7,-.6],[-.42,1.24,.14],{tw:.8,cr:.26,lg:.3,k:20}):P1([.54,.95,-.24],[.5,.5,-.7],[.02,1.38,.66],{tw:-.75,lean:.44,cr:.2,lg:.42,k:t<.24?52:14})],
  // 盾牆衝鋒：縮在盾後面往前頂，腳步沉
  wall:[q=>P1([.42,1.16,-.2],[-.1,.12,1],[-.1,1.18,.42],{lean:.3*K_(q),cr:.34,lg:.36,k:12,hd:.1}),t=>P1([.44,1.2,-.1],[-.1,.1,1],[-.02,1.24+.03*SI(t*24),.52],{lean:.5,cr:.24+.03*SI(t*24),lg:.38*SI(t*17),tw:.12,k:26,hd:.2})],
  // 旋風斬：斧頭拖到身後擰緊 → 伸直手臂轉兩圈，第二圈壓低
  whirl:[q=>P2([.52,.98,-.16],[.75,-.12,-.8],{tw:-1.15*K_(q),lean:.16,cr:.26,lg:.3,k:12}),t=>yaw(wide(t<.44?1.3:.96,{cr:t<.44?.12:.32,lean:t<.44?.02:.24,k:t>.82?14:28}),t,turn_(t,-.04,.86,2))],
  // 躍擊：蹲到最低 → 跳到最高時斧頭在背後 → 整個人砸下來
  leap:[q=>P2([.3,.9,.2],[.5,-.3,-.6],{lean:.5*K_(q),cr:.42,k:15,hd:.2}),t=>t<.36?P2([.08,1.98,-.1],[.08,.35,-1],{lean:-.42,cr:.02,hop:1.35*SI(t/.46*Math.PI),k:20,lg:.34,hd:.15}):t<.52?cut(t,.38,.46,DOWN,{lean:-.3,cr:.05},{lean:.66,cr:.42,lg:-.42,hop:0}):P2([.06,.8,.52],[0,-.42,1],{lean:.62,cr:.42,lg:-.42,k:12,hd:.25})],
  // 三連突：高、低、最後全身壓上去
  tri:[q=>P2([.4,1.12,-.42],[-.12,.04,1],{tw:-.95*K_(q),lean:-.12,cr:.2,lg:.3,k:15}),t=>{const n=t<.27?0:t<.48?1:2,u=t-[.07,.29,.5][n],o=u>=0&&u<(n>1?.4:.11),y=[.26,-.16,.04][n];return o?P2([.12,1.22+y*.5,.62+(n>1?.16:0)],[-.05,y*.5,1],{lean:n>1?.6:.34,tw:.5,cr:n>1?.32:.18,lg:n>1?-.5:-.28,k:u<.08?56:16}):P2([.36,1.14+y*.4,-.36],[-.1,y*.5,1],{tw:-.8,lean:-.06,cr:.18,k:46,lg:.1})}],
  // 橫掃千軍：槍夾在腋下壓低 → 踩住轉一整圈
  swp:[q=>P2([.46,1.0,.12],[.9,-.06,-.62],{tw:-1.2*K_(q),lean:.2,cr:.32,lg:.34,k:12}),t=>yaw(wide(1.06,{cr:t<.34?.3:.2,k:t>.42?13:30,lg:.4}),t,turn_(t,.04,.44,1))],
  // 亂舞：左右手輪流，最後兩刀交叉劈開
  flur:[q=>P1([-.18,1.36,.36],[-.7,.7,.2],[.18,1.26,.38],{od:[.7,.7,.2],lean:.2,cr:.24,k:15,tw:.1}),t=>{const n=Math.floor((t-.06)/.125),u=((t-.06)%.125+.125)%.125/.125;if(t>.94)return P1([.62,1.1,.02],[.9,-.1,-.4],[-.62,1.1,.02],{od:[-.9,-.1,-.4],lean:.44,cr:.32,lg:-.4,k:t<1.02?56:13});if(n>=7||t<.06)return P1([-.3,1.6,.24],[-.7,.75,-.1],[.3,1.5,.28],{od:[.7,.75,-.1],lean:-.05,k:46});const R=n%2===0,lo=n%4>1,a=[.56,lo?.92:1.66,.08],b=[-.26,lo?1.5:.96,.42],m=[.1,1.3,.56],g=u<.45?a.map((v,i)=>v+(m[i]-v)*u/.45):m.map((v,i)=>v+(b[i]-v)*Math.min(1,(u-.45)/.4)),d=[.9-1.8*u,lo?-.5+1.1*u:.6-1.2*u,.35+.6*SI(u*3.14)],o_=[.46,1.3,.04],X=v=>[-v[0],v[1],v[2]];return P1(R?g:o_,R?d:[.6,.6,-.3],R?X(o_):X(g),{od:R?[-.6,.6,-.3]:X(d),tw:(R?1:-1)*(-.55+1.2*u),lean:.26,cr:.2,lg:R?-.26:.26,k:58})}],
  // 影步：貼地一縮，出現在背後時刀已經反握
  step:[q=>P1([.36,.86,.26],[.5,-.3,-.8],[-.36,.86,.26],{od:[-.5,-.3,-.8],lean:.66*K_(q),cr:.4,k:18,lg:.3,hd:.3}),t=>t<.1?P1([.4,.8,-.1],[.4,-.1,-1],[-.4,.8,-.1],{od:[-.4,-.1,-1],lean:.8,cr:.4,k:40,lg:.4,hd:.4}):P1([.42,1.4,.2],[-.3,.3,.95],[-.42,1.4,.2],{od:[.3,.3,.95],lean:.24,cr:.26,k:24,lg:-.26})],
  // 震地：鎚子掄過頭頂、踮腳 → 砸到地上，手被震得發抖
  quake:[q=>P2([.38,.96,-.08],[.7,-.2,-.75],{tw:-.75*K_(q),lean:.24,cr:.28,k:12,lg:.3}),t=>t<.34?P2([.06,2.0,-.04],[.04,.9,-.5],{lean:-.36,cr:0,k:14,lg:.2,hop:t>.2?.22*SI((t-.2)/.24*Math.PI):0,hd:-.15}):t<.46?cut(t,.34,.44,DOWN,{lean:-.3},{lean:.7,cr:.42,lg:.44}):P2([.05+(t<.62?shk(t):0),.82,.54],[0,-.42,1],{lean:.62-.2*clamp((t-.7)/.25,0,1),cr:.42,lg:.44,k:14,hd:.25})],
  // 戰吼：低頭蓄力 → 鎚子扛起、仰天大吼
  rage:[q=>P1([.36,.92,.24],[.5,-.3,.8],[-.3,1.0,.3],{lean:.5,cr:.3,hd:.45,k:18}),t=>t<.16?P1([.38,.95,.2],[.5,0,.8],[-.3,1.05,.3],{lean:.46,cr:.32,hd:.4,k:20}):P1([.64+shk(t,.016),1.66,.02],[.35,.95,-.1],[-.66-shk(t,.016),1.36,.0],{lean:-.36,cr:.2,hd:-.5,k:t<.28?32:12,lg:.3})],
  // 百裂拳：馬步固定，拳頭高中低輪流，最後一拳整個人送出去
  hund:[q=>P1([.26,1.02,.02],[0,.2,1],[-.26,1.02,.02],{od:[0,.2,1],lean:.1,cr:.32,k:16,lg:.24}),t=>{if(t>1.02)return fist(true,t<1.09?0:1,1.4,{lean:t<1.09?.05:.5,tw:t<1.09?-1:.9,cr:.26,lg:-.44,k:t<1.09?40:t<1.2?56:14});const n=Math.floor((t-.04)/.1),u=((t-.04)%.1+.1)%.1/.1;return fist(n%2===0,u<.6?1:.35,[1.5,1.22,1.36,1.08][(n+4)%4],{k:56,lean:.3,cr:.26})}],
  // 崩拳：拳收在腰邊沉馬步 → 衝進去打直，後手拉回腰
  bang:[q=>P1([.36,.98,-.16],[0,.1,1],[-.06,1.34,.52],{od:[0,.2,1],tw:-.9*K_(q),lean:.08,cr:.36,lg:.32,k:13}),t=>t<.36?P1([.38,.98+shk(t,.01),-.22],[0,.1,1],[-.04,1.34,.54],{od:[0,.2,1],tw:-1.05,lean:.14,cr:.38,lg:.34,k:18}):P1([.02,1.3,.68],[0,0,1],[-.36,1.0,-.12],{od:[0,.2,1],tw:.9,lean:.42,cr:.28,lg:-.52,k:t<.5?58:12})],
  // 旋棍：兩手輪流往外旋打
  whrl:[q=>P1([.2,1.34,.32],[.3,-.1,-1],[-.2,1.34,.32],{od:[-.3,-.1,-1],cr:.24,lean:.16,k:16}),t=>{const n=Math.floor((t-.05)/.12),u=((t-.05)%.12+.12)%.12/.12,R=n%2===0,w=u*5.2,a=[.36-.42*u,1.12+.28*(n%3)*.6,.3+.34*SI(u*3.14)],da=[SI(w),.1,-Math.cos(w)],o_=[.22,1.3,.26],od=[.25,-.15,-1],X=v=>[-v[0],v[1],v[2]];return P1(R?a:o_,R?da:od,R?X(o_):X(a),{od:R?X(od):X(da),tw:(R?1:-1)*(-.6+1.3*u),lean:.24,cr:.2,lg:(R?-1:1)*.28,k:56})}],
  // 封架：前臂立成一道門
  guar:[0,t=>P1([.15,1.26,.42],[.06,1,.12],[-.15,1.34,.46],{od:[-.06,1,.12],cr:.24,lean:.08,lg:.26,k:26,tw:.1*SI(t*5)})],
  // 收割：鐮刀掛在肩後 → 貼地轉一圈 → 往身邊一帶
  reap:[q=>P2([.52,1.42,-.18],[.72,.7,-.3],{tw:-1.1*K_(q),lean:-.08,cr:.22,lg:.32,k:13}),t=>t<.24?P2([.54,1.2,-.16],[1,.25,-.4],{tw:-1.2,lean:.12,cr:.32,lg:.34,k:18}):yaw(wide(t<.46?1.0:1.12,{cr:t<.46?.32:.16,k:t<.46?34:13,lean:t<.46?.26:-.06}),t,turn_(t,.2,.54,1))],
  // 死神步：鐮刀拖在身後飄過去
  phan:[q=>P2([.42,1.0,-.1],[.5,.2,-.9],{lean:.5*K_(q),tw:-.7,cr:.26,k:16,hd:.3}),t=>t<.31?P2([.46,1.02,-.16],[.45,.15,-1],{lean:.74,tw:-.75,cr:.22,k:30,lg:.46,hd:.4,hop:.12*SI(clamp(t/.3,0,1)*3.14)}):cut(t,.31,.4,RL,{tw:-.7,lean:.5,cr:.24},{tw:.5,lean:.2,cr:.26,lg:-.34})],
  // 一文字：大太刀舉到頭頂定住，越壓越靜 → 一刀到底
  line:[q=>P2([.1,1.9,.0],[.06,1,-.12],{lean:-.12,cr:.04,k:13,lg:.24}),t=>t<.42?P2([.08,2.0,-.02],[.04,1,-.3],{lean:-.26,cr:.02,k:12,lg:.3,hd:.05}):t<.54?cut(t,.42,.51,DOWN,{lean:-.24},{lean:.6,cr:.36,lg:-.48}):P2([.04,.84,.56],[0,-.3,1],{lean:.54,cr:.36,lg:-.48,k:11})],
  // 月輪：後跳時刀在身側畫圈 → 蹬回來橫斬一個大弧
  moon:[q=>P2([.3,1.1,.24],[.4,.9,-.2],{cr:.26,lean:.14,k:18}),t=>t<.22?P2([.44,1.4,-.06],[.7,.7,-.4],{lean:-.3,hop:.42*SI(t/.22*Math.PI),k:26,tw:-.6,lg:.3}):t<.42?P2([.58,1.12,.06],[1,-.05,-.55],{tw:-1.2,lean:.26,cr:.34,lg:.38,k:20}):t<.56?cut(t,.42,.52,RL,{tw:-1.1,lean:.3,cr:.3,lg:.3},{tw:1,lean:.32,cr:.28,lg:-.46}):P2([-.28,1.12,.42],[-1,.05,0],{tw:.95,lean:.26,cr:.26,lg:-.46,k:11})],
  // 風車：握中段在身前轉，邊走邊掃
  mill:[q=>P2([.34,1.3,.2],[.9,.5,-.2],{tw:-.7*K_(q),cr:.16,k:14,lg:.2}),t=>yaw(wide(1.18+.16*SI(t*12.56),{cr:.16,lean:.1,rl:.12*SI(t*12.56),k:28}),t,t<1.24?t*10.13:12.566)],
  // 挑飛：刀尖貼地 → 由下往上掀到頭頂
  lift:[q=>P2([.48,.8,-.12],[.5,-.45,-.75],{tw:-.95*K_(q),lean:.42,cr:.38,lg:.34,k:13}),t=>t<.12?P2([.5,.76,-.06],[.55,-.5,-.6],{tw:-1,lean:.46,cr:.42,lg:.3,k:22}):t<.28?cut(t,.12,.23,RISE,{tw:-.9,lean:.4,cr:.4},{tw:.35,lean:-.3,cr:0,lg:-.36}):P2([.12,1.92,.2],[-.12,1,.05],{tw:.3,lean:-.28,cr:0,lg:-.34,k:12,hd:-.25})],
  // 鎖喉：左手甩鎖鏈繞圈 → 擲出去 → 往回扯
  hook:[(q,t)=>P1([.36,1.06,.3],[.2,1,.1],[-.34,1.78,.0],{od:[SI(t*17),.15,Math.cos(t*17)],tw:.45,lean:-.08,cr:.14,k:16,lg:.24}),t=>t<.14?P1([.36,1.06,.2],[.2,1,0],[-.36,1.74,-.12],{od:[0,.2,-1],tw:.65,k:26,lean:-.12}):t<.3?P1([.38,1.04,.04],[.3,1,-.1],[-.04,1.42,.64],{od:[0,0,1],tw:-.6,lean:.36,k:54,lg:.4,cr:.18}):P1([.4,1.02,.1],[.3,1,0],[-.34,1.02,-.04],{od:[.1,.1,1],tw:.7,lean:-.28,k:28,lg:.34,cr:.26})],
  // 旋鎖：鎖鏈放長，壓低身體甩兩圈
  chai:[(q,t)=>P1([.3,1.1,.32],[.2,1,.1],[-.42,1.5,.06],{od:[SI(t*20),.1,Math.cos(t*20)],cr:.2,k:16,tw:.3}),t=>yaw(P1([.34,1.24,.2],[.4,.9,-.1],[-.6,t<.46?1.34:1.04,.1],{od:[-1,.02,.1],cr:t<.46?.14:.3,lean:.1,k:28}),t,turn_(t,-.06,.88,2))],
  // 撒網：網子從背後掄過肩 → 雙手撒開
  net:[q=>P1([.42,1.0,.1],[.2,1,-.1],[-.4,1.55,-.26],{tw:.85*K_(q),lean:-.18,cr:.2,k:13,lg:.24}),t=>t<.1?P1([.42,1.0,.1],[.2,1,-.1],[-.36,1.82,-.12],{tw:.9,lean:-.2,k:28}):P1([.44,1.02,-.02],[.3,1,-.2],[-.02,1.36,.64],{tw:-.7,lean:.38,cr:.16,lg:.42,k:t<.24?50:12})],
  // 擲戟：助跑的投槍姿勢，左手指著目標 → 丟完身體往前送
  hurl:[q=>P1([.42,1.6,-.2],[-.12,.12,1],[-.2,1.52,.56],{tw:-1*K_(q),lean:-.2,cr:.12,lg:.36,k:14}),t=>t<.27?P1([.46,1.68,-.3],[-.12,.14,1],[-.16,1.56,.58],{tw:-1.15,lean:-.3,cr:.16,lg:.42,k:18}):P1([-.02,1.12,.64],[0,-.3,1],[-.42,1.05,-.2],{tw:.95,lean:.55,cr:.2,lg:-.5,gone:1,k:t<.38?56:11})],
  // 箭雨：單膝壓低，弓抬到天上
  rain:[q=>UP_([.1,1.3,.3],[-.1,.5,.9],[-.16,1.5,.54],{up:1,draw:1,cr:.28,lean:-.05,k:16,tw:-.3,lg:.32}),t=>{const f_=t<.38;return UP_(f_?[.16,1.42,-.02]:[.36,1.24,-.16],[-.12,.86,.5],[-.12,1.86,.36],{up:1,draw:f_?1:0,gone:f_?0:1,lean:-.4,cr:.26,tw:-.4,k:f_?16:40,lg:.34,hd:-.4})}],
  // 後躍射：往後翻開，在空中拉弓
  back:[q=>UP_([.1,1.2,.3],[-.14,-.1,1],[-.16,1.24,.52],{up:1,draw:1,cr:.34,lean:.22,k:22}),t=>shoot_(t,.31,{hop:t<.3?.62*SI(t/.3*Math.PI):0,lean:t<.3?-.26:.05,cr:t<.3?.1:.3,lg:t<.3?.4:.36})],
  // 連弩：腰沉住，每發都往後頓一下
  burst:[q=>xb(0,{cr:.24,lean:.16}),t=>{const u=((t-.12)%.13+.13)%.13/.13;return xb(t>.12&&t<.8?Math.max(0,1-u*1.6):0,{cr:.26,lean:.18-.1*(t>.12&&u<.4?1:0)})}],
  // 穿心箭：跪姿瞄準，憋住 → 後座力把人往後推
  pier:[q=>xb(0,{cr:.36,lean:.12,lg:.42,k:16}),t=>t<.39?xb(0,{cr:.4,lean:.2+shk(t,.004),lg:.46,k:16,hd:.05}):xb(1.6,{cr:.34,lean:-.26,lg:.46,k:t<.48?52:11})],
  // 扇形飛刀：雙手抱胸 → 往兩邊一甩
  fan:[q=>P1([-.16,1.34,.36],[-.6,.8,.2],[.16,1.24,.38],{od:[.6,.8,.2],tw:.5*K_(q),lean:.18,cr:.24,k:17}),t=>t<.13?P1([-.2,1.36,.34],[-.7,.7,.2],[.18,1.22,.38],{od:[.7,.7,.2],tw:.7,lean:.2,cr:.26,k:24}):P1([.6,1.4,.26],[.8,.1,.6],[-.6,1.34,.2],{od:[-.8,.1,.6],tw:-.35,lean:.18,cr:.2,lg:-.34,gone:t<.34?1:0,k:t<.24?56:14})],
  // 影襲：縮進影子 → 背後冒出來往下一刺
  shad:[q=>P1([.3,.92,.26],[.3,-.8,.4],[-.3,.96,.3],{od:[-.3,-.8,.4],lean:.6*K_(q),cr:.42,hd:.25,k:18}),t=>t<.2?P1([.3,1.86,.0],[.1,-.6,.8],[-.3,1.4,.36],{od:[-.2,.8,.4],lean:-.14,cr:.06,k:34,lg:.2}):P1([.06,1.12,.6],[0,-.55,.85],[-.34,1.16,.14],{od:[-.2,.8,.4],lean:.5,tw:.5,cr:.24,lg:-.4,k:t<.3?56:13})],
  // 斯巴達踢（踢腿在 classes-view.js）：起手抬膝後仰
  kick:[q=>P1([.44,1.2,-.1],[.4,.8,-.3],[-.3,1.24,.34],{lean:-.2*K_(q),tw:-.3,cr:.12,k:13,lg:-.2}),0],
  // 方陣推進：盾貼住下巴、矛架在盾緣上
  phal:[q=>P1([.38,1.56,-.24],[-.1,-.04,1],[-.04,1.26,.5],{lean:.14,cr:.26,tw:-.3,k:15,lg:.3}),0],
  // 套馬索：繩圈在頭上轉
  laso:[(q,t)=>P1([.3+.05*Math.cos(t*16),1.84,.04+.05*SI(t*16)],[SI(t*16)*.8,.35,Math.cos(t*16)*.8],[-.32,1.12,.34],{lean:-.06,tw:-.35,cr:.12,k:18,lg:.2}),0],
  gall:[q=>P1([.1,1.4,.3],[-.16,0,1],[-.1,1.44,.6],{tw:-.4,cr:.2,lean:.06,k:16}),0],
  // 猛撲：四肢貼地 → 身體拉直飛出去 → 左右兩爪
  pnce:[q=>P1([.4,.62,.36],[.6,.1,-.6],[-.36,.48,.46],{lean:.96*K_(q),cr:.38,hd:.7,k:15,lg:.3,rl:.03*SI(q*20)}),t=>t<.34?P1([.34,1.62,.42],[.35,.8,.2],[-.3,1.56,.56],{lean:.86,hd:.5,hop:.95*SI(clamp(t/.36,0,1)*3.14),cr:.05,k:28,lg:.3}):t<.5?cut(t,.34,.42,RUDL,{lean:.7,tw:-.6,cr:.2},{lean:.6,tw:.6,cr:.38,lg:-.4},[-.46,1.24,.06]):cut(t,.5,.57,DLUR,{lean:.5,tw:.6,cr:.36},{lean:.2,tw:-.5,cr:.2,lg:.34},[-.46,1.1,.1])],
  // 剜割：兩刀交叉，第二刀跟著轉腰
  gash:[q=>P1([.54,1.56,-.12],[.75,.7,-.4],[-.3,1.24,.44],{tw:-.9*K_(q),lean:.16,cr:.26,lg:.28,k:15}),t=>t<.32?cut(t,.08,.2,RUDL,{tw:-.9,lean:.2,cr:.24,lg:.2},{tw:.75,lean:.42,cr:.32,lg:-.36},[-.42,1.2,.1]):cut(t,.33,.44,DLUR,{tw:.75,lean:.42,cr:.32,lg:-.36},{tw:-.7,lean:.1,cr:.2,lg:.4},[-.46,1.06,.04])],
  // 拖刀斬：刀頭拖在右後方跑 → 由下往上掄一大圈
  drag:[q=>P2([.52,.86,-.2],[.4,-.34,-.95],{tw:-1*K_(q),lean:.36,cr:.28,lg:.32,k:13}),t=>t<.5?P2([.5,.86,-.2],[.4,-.3,-.95],{lean:.56,tw:-.9,cr:.22,lg:.42*SI(t*18),k:22}):t<.66?cut(t,.5,.62,[RISE[0],[[.34,.96,.5],[.5,-.05,.9]],[[-.12,1.6,.42],[-.5,.75,.4]]],{tw:-.95,lean:.5,cr:.36},{tw:.8,lean:.04,cr:.08,lg:-.46}):P2([-.14,1.72,.32],[-.65,.8,.05],{tw:.75,lean:-.08,cr:.1,lg:-.44,k:11})],
  // 立戰旗：旗桿高舉 → 插進地裡，另一手張開
  bann:[q=>P2([.2,1.7,.12],[0,1,.06],{lean:-.18,cr:.02,k:13,lg:.2,hd:-.2}),t=>t<.26?P2([.2,1.96,.14],[0,1,.04],{lean:-.26,cr:0,k:18,hd:-.3}):P1([.22,1.16,.42],[0,1,.03],[-.62,1.44,.12],{lean:.12,cr:.32,lg:.38,k:t<.38?50:12,hd:-.1})],
  // ---- 武學 ----
  thro:[q=>P1([.34,1.2,.44],[.6,.6,-.2],[-.34,1.2,.44],{od:[-.6,.6,-.2],lean:.32*K_(q),cr:.3,k:13,lg:.3}),0],
  swee:[q=>P1([.44,1.24,.04],[.5,.7,-.3],[-.4,1.1,.24],{od:[-.5,.7,-.3],tw:-.8*K_(q),cr:.36,lean:.2,k:14,lg:.24}),t=>{const P=P1([.52,1.02,.1],[.7,.5,-.2],[-.5,.78,.12],{od:[-.7,.5,-.2],cr:.42,lean:.34,k:26,lg:.62});return yaw(P,t,turn_(t,0,.42,1))}],
  sand:[q=>P1([.42,1.04,.1],[.4,.8,-.2],[-.36,.52,.26],{lean:.6*K_(q),cr:.38,tw:.4,k:15}),t=>P1([.44,1.04,-.04],[.4,.8,-.3],t<.08?[-.38,.62,.2]:[-.08,1.44,.62],{lean:t<.08?.5:.1,cr:.2,tw:t<.08?.5:-.65,k:t<.2?48:12,lg:.34})],
  toss:[q=>P1([.44,1.66,-.22],[.1,.8,-.7],[-.18,1.46,.54],{tw:-.95*K_(q),lean:-.2,lg:.34,k:18}),0],
  brea:[0,t=>{const e=SI(clamp(t/.8,0,1)*Math.PI);return P1([.42+.12*e,.96+.34*e,.16],[.3,-.8+.3*e,.4],[-.42-.12*e,.96+.34*e,.16],{od:[-.3,-.8+.3*e,.4],lean:-.06*e,cr:.18-.12*e,k:11,hd:-.12*e})}]};
/* 起手的 q 用這招真正的起手時間算，慢招就慢慢擰緊 */
for(const id in SKP){const[a,b]=SKP[id],dr=()=>(typeof CAST==='object'&&CAST[id])||.38;ULT[id]=[a?(q,t)=>a(clamp(t/dr(),0,1),t):(q,t)=>b(0),b||(()=>0)]}
/* 放招時也讓武器避開身體（原本只有站著、起手才會），而且追得快一點，跟得上招式 */
{const fit0=fitBody;fitBody=function(o,a,P,d,gp,h0,h1,dt){const c=a.st==='skill'&&SKP[a.ad]?1:a.st==='wind'&&SKP[a.cs]?2:0;return c?fit0(o,c>1?a:{...a,st:'sk'},P,d,gp,h0,h1,dt*2.4):fit0(o,a,P,d,gp,h0,h1,dt)}}
/* 這些招自己畫特效，不要再畫武器拖尾；其他的照原本 */
for(const k of['swee'])NOTR.add(k);

/* ---------- 特效時間表：[時間, (x,y,f,c,o,me)] ----------
   時間和範圍對齊 gear.js、arsenal.js、classes.js 的判定。加新招式：在 SKP、TINT、FXT 各加一行 */
const cs=Math.cos,at2=(x,y,f,d,s=0)=>[x+d*cs(f)-s*SI(f),y+d*SI(f)+s*cs(f)],shakeMe=(me,k)=>{if(me)shake=Math.max(shake,k)},ring2=6.6;
const rep=(a,g,n,fn)=>Array.from({length:n},(_,i)=>[a+g*i,(...q)=>fn(i,...q)]);
const slam=(x,y,f,c,R,n,rock)=>{crack(x,y,f,R,c,n);burst_(x,y,R,c);const k=many(rock);for(let i=0;i<k;i++){const a=i/k*6.283+rnd(-.2,.2),r=R*rnd(.42,.72);spike(x+r*cs(a),y+r*SI(a),a,rnd(.35,.7),rnd(.12,.2),BROWN,r*.05)}around(x,.1,y,.3,3.4,5.2,16,BROWN,{l:.6,s:.075,g:12})};
const FXT={
  iai:[[.2,(x,y,f,c,o)=>{o.sk0=[x,y];shade(o,c[1]);spray(x,.1,y,f+Math.PI,.5,4,1.6,10,HUE.sand,{l:.35})}],[.29,(x,y,f,c,o)=>shade(o,c[1],.2)],[.27,(x,y,f,c)=>arcFx(x,y,f,{R:1.75,w:.42,a0:-1.7,a1:1.5,u:1.2,tilt:-.08,c,l:.24})],
    // 收勢之後，剛才衝過的整條線才裂開
    [.42,(x,y,f,c,o,me)=>{const[a,b]=o.sk0||[x,y],D=Math.min(4.6,Math.hypot(x-a,y-b)+.8),g=Math.atan2(y-b,x-a);lance(a,1.12,b,D>1?g:f,D,.13,c,.26);for(let i=0;i<4;i++){const[u,v]=at2(a,b,D>1?g:f,D*(.2+.2*i));spray(u,1.1,v,f,3.1,1.6,1.6,3,c,{l:.35,s:.04,st:.03})}shakeMe(me,2.5)}]],
  coun:rep(.04,.42,2,(i,x,y,f,c)=>{const[u,v]=at2(x,y,f,.75);arcFx(x,y,f,{R:1.05,w:.12,a0:-.7,a1:.7,u:1.3,c,l:.3});star3({x:u,u:1.45,y:v},.7,.16)}),
  bash:[[.14,(x,y,f,c,o,me)=>{const[u,v]=at2(x,y,f,.85);hoop(u,1.2,v,f,.3,1.15,c,.24,.7);hoop(u,1.2,v,f,.2,.75,c,.3,1.2);spray(u,1.2,v,f,.8,5,2,14,c,{l:.3,st:.04});shakeMe(me,3)}]],
  wall:[...rep(.04,.15,5,(i,x,y,f,c)=>{const[u,v]=at2(x,y,f,.4);arcFx(u,v,f,{R:.72,w:.2,a0:-1.15,a1:1.15,u:.35+.42*(i%3),c,l:.2,fwd:.5});spray(x,.08,y,f+Math.PI,.7,3,1.8,5,HUE.sand,{l:.4,s:.06})})],
  whirl:[[.06,(x,y,f,c,o,me)=>{arcFx(x,y,f,{R:2.6,w:.75,a0:5,a1:5-ring2,u:1.32,tilt:.07,c,l:.34});shakeMe(me,2)}],[.46,(x,y,f,c,o,me)=>{arcFx(x,y,f,{R:2.6,w:.9,a0:5,a1:5-ring2,u:.82,tilt:-.06,c,l:.36});burst_(x,y,2.6,c,.36);around(x,.08,y,1.4,3.6,1.6,14,HUE.sand,{l:.45,s:.07});shakeMe(me,3.5)}]],
  leap:[[.04,(x,y,f)=>around(x,.05,y,.3,2,1.4,8,HUE.sand,{l:.4,s:.06})],[.37,(x,y,f,c)=>arcFx(x,y,f,{R:1.9,w:.7,a0:-2.0,a1:.5,u:1.15,tilt:Math.PI/2,c,l:.22})],[.46,(x,y,f,c)=>{const[u,v]=at2(x,y,f,.7);slam(u,v,f,c,2,7,8)}]],
  tri:rep(.1,.22,3,(i,x,y,f,c,o,me)=>{const b=i>1,u=[1.42,1.05,1.22][i],[a,d]=at2(x,y,f,.7),[e,g]=at2(x,y,f,b?2.3:1.9),k=b?HUE.gold:c;lance(a,u,d,f,b?3:2.5,b?.2:.11,k,b?.26:.16);hoop(e,u,g,f,.08,b?1.1:.6,k,.22,.4);if(b){spray(e,u,g,f,.4,6,1.4,10,k,{l:.3,st:.04});shakeMe(me,2.5)}}),
  swp:[[.1,(x,y,f,c)=>arcFx(x,y,f,{R:3.1,w:.62,a0:5,a1:5-ring2,u:1.02,c,l:.34})],[.2,(x,y,f,c,o,me)=>{burst_(x,y,3.1,c,.4);around(x,.08,y,2.1,4.4,1.8,20,HUE.sand,{l:.45,s:.07});shakeMe(me,3)}]],
  flur:rep(.08,.125,8,(i,x,y,f,c,o,me)=>{const k=i%2?HUE.steel:HUE.red;if(i<7)return arcFx(x,y,f,{R:1.75,w:.34,a0:i%2?-1.25:1.25,a1:i%2?1.25:-1.25,u:1.3,tilt:[-.75,.7,.45,-.5][i%4],pitch:.4,c:k,l:.17});for(const s of[1,-1])arcFx(x,y,f,{R:2.15,w:.5,a0:-1.35,a1:1.35,u:1.35,tilt:.8*s,pitch:.4,c:s>0?HUE.steel:HUE.red,l:.28});shakeMe(me,2.5)}),
  step:[[.02,(x,y,f,c,o)=>{shade(o,c[0],.34);around(x,.6,y,.2,1.6,1,10,c,{l:.4,s:.09,g:1})}],[.13,(x,y,f,c)=>{around(x,1.7,y,.7,-1.6,-2,10,c,{l:.3,s:.08,g:0});arcFx(x,y,f,{R:.8,w:.16,a0:-1.4,a1:1.4,u:1.35,c:HUE.steel,l:.2})}]],
  quake:[[.36,(x,y,f,c)=>arcFx(x,y,f,{R:2,w:.8,a0:-2.1,a1:.5,u:1.15,tilt:Math.PI/2,c,l:.2})],[.44,(x,y,f,c)=>{const[u,v]=at2(x,y,f,1);slam(u,v,f,c,2.9,9,14)}],[.54,(x,y,f,c)=>{const[u,v]=at2(x,y,f,1);burst_(u,v,2,c,.36)}]],
  rage:[[.2,(x,y,f,c)=>{burst_(x,y,2.4,c,.45);hoop(x,1.6,y,f,.2,.9,c,.3,.6)}],...rep(.2,.09,5,(i,x,y,f,c)=>around(x,.1,y,.55,.25,3.4,7,c,{l:.55,s:.07,g:-1,st:.02}))],
  hund:rep(.08,.1,11,(i,x,y,f,c,o,me)=>{const b=i>9,s=(i%2?-1:1)*(b?0:.42+.13*(i%3)),u=b?1.36:[1.85,1.45,1.68,1.3][i%4],[a,d]=at2(x,y,f,b?1:.85,s);hoop(a,u,d,f,.05,b?1.15:.4,c,b?.3:.16,b?1.4:.35);lance(...(q=>[q[0],u,q[1]])(at2(x,y,f,.35,s)),f,b?1.7:.9,b?.16:.07,c,b?.24:.12);if(b){hoop(a,u,d,f,.05,.6,c,.36,2);spray(a,u,d,f,.5,7,2,14,c,{l:.3,st:.05});shakeMe(me,5)}}),
  bang:[...rep(.02,.07,5,(i,x,y,f,c)=>{const[a,d]=at2(x,y,f,-.1,.36);around(a,1.0,d,.75,-2.6,0,5,c,{l:.24,s:.05,g:0,st:.03})}),[.36,(x,y,f,c,o)=>{shade(o,c[1],.22);crack(x,y,f+Math.PI,.9,c,3,.7,.9)}],[.44,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.9);for(const[r,g,l]of[[1.25,.9,.26],[.95,2,.32],[.6,3,.38]])hoop(a,1.3,d,f,.1,r,c,l,g);spray(a,1.3,d,f,.35,9,1.6,18,c,{l:.35,st:.05});crack(a,d,f,2,c,3,.35,1)}]],
  whrl:rep(.08,.12,7,(i,x,y,f,c,o,me)=>{const s=i%2?1:-1,b=i>5;arcFx(x,y,f,{R:b?2.1:1.65,w:b?.55:.42,a0:-1.5*s,a1:1.5*s,u:1.08+.14*(i%3),tilt:.22*s,pitch:.4,c,l:b?.28:.17});if(b){const[a,d]=at2(x,y,f,1.4);spray(a,1.2,d,f,.9,5,2,12,c,{l:.3,st:.04});shakeMe(me,2.5)}}),
  guar:rep(.03,.36,4,(i,x,y,f,c)=>{for(const u of[.85,1.3,1.75])arcFx(x,y,f,{R:1.15,w:.2,a0:-1.05,a1:1.05,u,c,l:.3})}),
  reap:[[.24,(x,y,f,c)=>arcFx(x,y,f,{R:3.3,w:.95,a0:5,a1:5-ring2,u:.92,tilt:.05,c,l:.42})],[.34,(x,y,f,c,o,me)=>{burst_(x,y,3.3,c,.36);shakeMe(me,3)}],[.44,(x,y,f,c)=>around(x,.9,y,2.7,-6.4,.4,22,c,{l:.4,s:.08,g:0,st:.035})]],
  phan:[...rep(.05,.07,4,(i,x,y,f,c,o)=>{shade(o,c[i%2?1:2],.32);spray(x,.5,y,f+Math.PI,.8,1.6,1.4,5,c,{l:.5,s:.08,g:-1})}),[.3,(x,y,f,c)=>arcFx(x,y,f,{R:2,w:.6,a0:1.6,a1:-1.7,u:1.15,tilt:.12,c,l:.26})]],
  line:[...rep(.04,.1,4,(i,x,y,f,c)=>around(x,1.9,y,1.1,-2.6,.2,4,c,{l:.38,s:.045,g:0,st:.03})),[.44,(x,y,f,c)=>arcFx(x,y,f,{R:2.5,w:.7,a0:-1.9,a1:.45,u:1.1,tilt:Math.PI/2,c,l:.22})],
    [.5,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.6);lance(a,.05,d,f,5.2,.3,c,.4,1);for(const s of[1,-1]){const[u,v]=at2(x,y,f,.7,.45*s);lance(u,.05,v,f+.1*s,4.4,.12,c,.34,1)}lance(a,1.0,d,f,5.2,.15,c,.22);crack(a,d,f,5,c,1,0,1.6);for(let i=1;i<6;i++){const[u,v]=at2(x,y,f,i);for(const s of[1.57,-1.57])spray(u,.1,v,f+s,.3,3.2,5.4,4,i%2?c:BROWN,{l:.5,s:.065,g:11})}}]],
  moon:[[.02,(x,y,f,c,o)=>{shade(o,c[2],.3);around(x,.05,y,.3,2,1,7,HUE.sand,{l:.35,s:.06})}],[.24,(x,y,f,c,o)=>arcFx(x,y,f,{R:1.35,w:.12,a0:0,a1:6.4,u:1.45,tilt:Math.PI/2,pitch:0,c,l:.3})],[.41,(x,y,f,c,o,me)=>{arcFx(x,y,f,{R:3,w:1.05,a0:1.75,a1:-1.75,u:1.15,tilt:.14,c,l:.34,fwd:.4});shakeMe(me,3)}]],
  mill:rep(.06,.25,5,(i,x,y,f,c,o,me)=>{arcFx(x,y,f,{R:2.95,w:.55,a0:[3,4,2.6,3.6,3][i],a1:[-1.6,-.8,-2,-1.2,-1.7][i],u:1.25,tilt:i%2?.13:-.13,c,l:.3});around(x,.08,y,1.8,2.6,1.6,7,HUE.sand,{l:.4,s:.06});if(!i)burst_(x,y,2.95,c,.36);shakeMe(me,1.5)}),
  lift:[[.13,(x,y,f,c)=>arcFx(x,y,f,{R:2.3,w:.75,a0:1.0,a1:-1.75,u:1.05,tilt:Math.PI/2,c,l:.3})],[.2,(x,y,f,c,o,me)=>{const[a,d]=at2(x,y,f,1.6);burst_(a,d,1,c,.32);around(a,.1,d,.35,.5,7,14,c,{l:.5,s:.055,g:9,st:.035});shakeMe(me,2.5)}]],
  hook:[[.14,(x,y,f,c,o,me)=>{const[a,d]=at2(x,y,f,.7);hoop(a,1.35,d,f,.05,.4,c,.18,.8);if(!me){const[u,v]=at2(x,y,f,4.4);chain(x,y,u,v)}}],[.32,(x,y,f,c)=>{const[a,d]=at2(x,y,f,1.3);spray(a,1.2,d,f+Math.PI,.4,3.4,1,8,c,{l:.3,st:.05})}]],
  chai:[[.08,(x,y,f,c)=>arcFx(x,y,f,{R:3.7,w:.34,a0:-5,a1:-5+ring2,u:1.3,dash:1,c,l:.36})],[.49,(x,y,f,c,o,me)=>{arcFx(x,y,f,{R:3.7,w:.42,a0:-5,a1:-5+ring2,u:.75,dash:1,c,l:.38});burst_(x,y,3.7,c,.4);shakeMe(me,2)}]],
  net:[[.12,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.8);web(a,1.4,d,f,1.25,c,.36,3.4);spray(a,1.35,d,f,.5,7,1.6,16,c,{l:.4,s:.045,st:.05})}]],
  hurl:[[.29,(x,y,f,c,o,me)=>{const[a,d]=at2(x,y,f,.8);hoop(a,1.35,d,f,.1,1.1,c,.28,1);hoop(a,1.35,d,f,.08,.5,c,.34,2.4);lance(a,1.35,d,f,3,.12,c,.2);crack(x,y,f+Math.PI,.8,c,3,.8,.8);shakeMe(me,3)}]],
  rain:[...rep(.04,.09,4,(i,x,y,f,c)=>{const[a,d]=at2(x,y,f,.5);around(a,2.0,d,.7,-2,0,4,c,{l:.28,s:.045,g:0,st:.03})}),[.39,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.6);star3({x:a,u:2.2,y:d},1.1,.18);spray(a,2.1,d,f,.5,3,13,9,c,{l:.5,s:.05,g:2,st:.06})}]],
  back:[[.02,(x,y,f,c,o)=>{shade(o,c[1],.28);spray(x,.08,y,f,.7,3.4,1.6,10,HUE.sand,{l:.4,s:.06})}],[.32,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.7);for(const s of[-.16,0,.16])lance(a,1.4,d,f+s,1.9,.07,c,.18);hoop(a,1.4,d,f,.08,.5,c,.2,.5)}]],
  burst:rep(.12,.13,5,(i,x,y,f,c,o,me)=>{const[a,d]=at2(x,y,f,1);star3({x:a,u:1.42,y:d},.8,.09);lance(a,1.42,d,f+(i%2?.03:-.03),1.8,.08,c,.12);const[u,v]=at2(x,y,f,.3,.2);spray(u,1.4,v,f+1.57,.4,2,2.4,2,HUE.gold,{l:.5,s:.045});shakeMe(me,1.2)}),
  pier:[...rep(.03,.07,5,(i,x,y,f,c)=>{const[a,d]=at2(x,y,f,.95);around(a,1.35,d,.6,-2.1,.1,4,c,{l:.26,s:.045,g:0,st:.03})}),[.4,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.9);lance(a,1.4,d,f,8,.13,c,.26);for(const[g,r]of[[.3,1],[2,.8],[3.8,.6]]){const[u,v]=at2(a,d,f,g);hoop(u,1.4,v,f,.08,r,c,.3,.5)}spray(x,.08,y,f+Math.PI,.6,3,1.4,8,HUE.sand,{l:.4,s:.06})}]],
  fan:[[.14,(x,y,f,c)=>{arcFx(x,y,f,{R:1.35,w:.3,a0:-1.1,a1:1.1,u:1.35,c,l:.2});const[a,d]=at2(x,y,f,.6);for(const s of[-.42,-.21,0,.21,.42])lance(a,1.35,d,f+s,1.7,.06,c,.16,1)}]],
  shad:[[.02,(x,y,f,c,o)=>{shade(o,'#3a2a38',.4);around(x,.5,y,.2,1.5,1,10,HUE.smoke,{l:.45,s:.09,g:1})}],[.13,(x,y)=>around(x,1.6,y,.7,-1.8,-1.6,9,HUE.smoke,{l:.28,s:.08,g:0})],[.22,(x,y,f,c)=>{arcFx(x,y,f,{R:1.5,w:.42,a0:-1.5,a1:.6,u:1.1,tilt:Math.PI/2,c,l:.22});const[a,d]=at2(x,y,f,1);spray(a,1.1,d,f,1.2,3.4,1.6,8,c,{l:.3,st:.03})}]],
  kick:[[.17,(x,y,f,c)=>{const[a,d]=at2(x,y,f,1.05);hoop(a,1.1,d,f,.1,1,c,.26,1.1);hoop(a,1.1,d,f,.08,.6,c,.32,2.2);spray(a,1.1,d,f,.5,7,2.2,14,c,{l:.35,st:.045});crack(x,y,f+Math.PI,.8,c,3,.9,.8)}]],
  phal:rep(.1,.42,5,(i,x,y,f,c)=>{const[a,d]=at2(x,y,f,.7);lance(a,1.52,d,f,2.4,.13,c,.18);arcFx(x,y,f,{R:.95,w:.16,a0:-.95,a1:.95,u:1.05,c,l:.24,fwd:.5});spray(x,.08,y,f+Math.PI,.6,2,1.4,4,HUE.sand,{l:.35,s:.06})}),
  laso:[[.23,(x,y,f,c,o,me)=>{const[a,d]=at2(x,y,f,.8);hoop(a,1.4,d,f,.1,.55,c,.26,2.2);if(!me){const[u,v]=at2(x,y,f,4.6);XFX.rope(x,y,u,v,.5)}}],[.42,(x,y,f,c)=>{arcFx(x,y,f,{R:1.9,w:.22,a0:-.6,a1:2.4,u:1.1,dash:1,c,l:.28});spray(x,.08,y,f,.9,3,1.6,8,HUE.sand,{l:.4,s:.06})}]],
  gall:rep(.17,.21,6,(i,x,y,f,c)=>{const[a,d]=at2(x,y,f,.8);lance(a,1.45,d,f,1.7,.07,c,.14);hoop(a,1.45,d,f,.06,.3,c,.16,.4)}),
  pnce:[[.05,(x,y,f,c,o)=>shade(o,c[1],.24)],[.17,(x,y,f,c,o)=>shade(o,c[1],.24)],[.36,(x,y,f,c)=>{arcFx(x,y,f,{R:1.7,w:.5,a0:1.3,a1:-1.3,u:1.05,tilt:.7,pitch:.4,c,l:.22});const[a,d]=at2(x,y,f,.6);crack(a,d,f,1.2,c,5,3.14,.9);around(a,.08,d,.3,2.8,2.4,10,HUE.sand,{l:.45,s:.07})}],[.51,(x,y,f,c)=>arcFx(x,y,f,{R:1.7,w:.5,a0:-1.3,a1:1.3,u:1.1,tilt:.7,pitch:.4,c,l:.24})]],
  gash:[[.12,(x,y,f,c)=>arcFx(x,y,f,{R:2.2,w:.5,a0:1.3,a1:-1.3,u:1.15,tilt:-.75,pitch:.4,c,l:.24})],[.36,(x,y,f,c)=>{arcFx(x,y,f,{R:2.3,w:.6,a0:-1.3,a1:1.3,u:1.15,tilt:.75,pitch:.4,c,l:.28});const[a,d]=at2(x,y,f,1.5);spray(a,1.1,d,f,1.4,3,2.6,12,c,{l:.45,s:.055})}]],
  drag:[...rep(.05,.1,5,(i,x,y,f,c)=>{const[a,d]=at2(x,y,f,-1.1,.5);crack(a,d,f,.8,HUE.fire,1,0,1.1);spray(a,.1,d,f+Math.PI,.5,2.6,2.6,5,HUE.fire,{l:.35,st:.03})}),[.52,(x,y,f,c)=>arcFx(x,y,f,{R:3.2,w:1.2,a0:1.75,a1:-1.75,u:1.05,tilt:-.5,c,l:.36})],[.58,(x,y,f,c)=>{const[a,d]=at2(x,y,f,1.2);crack(a,d,f,2,c,5,.8,1.2);burst_(a,d,1.8,c,.36);spray(a,.2,d,f,.8,4,6,16,BROWN,{l:.6,s:.08,g:12})}]],
  bann:[[.34,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.9);crack(a,d,f,1.6,c,7);burst_(a,d,3.4,HUE.gold,.5);around(a,.1,d,.5,.6,5.4,14,HUE.gold,{l:.7,s:.06,g:6,st:.02})}]],
  thro:[[.14,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.7);arcFx(a,d,f,{R:1.1,w:.3,a0:.7,a1:-2.4,u:1.0,tilt:Math.PI/2,c,l:.28})}],[.42,(x,y,f,c)=>{around(x,.06,y,.5,2.6,1.6,10,HUE.sand,{l:.4,s:.07})}]],
  swee:[[.06,(x,y,f,c)=>arcFx(x,y,f,{R:1.9,w:.45,a0:5,a1:5-ring2,u:.22,c,l:.34})],[.16,(x,y)=>around(x,.06,y,1.1,3,1.8,18,HUE.sand,{l:.45,s:.07})]],
  disa:[[.03,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.55);hoop(a,1.35,d,f,.5,.16,c,.26);star3({x:a,u:1.35,y:d},.6,.14)}]],
  sand:[[.1,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.5);spray(a,1.2,d,f,.6,6,2.4,34,c,{l:.55,s:.06,g:7});arcFx(x,y,f,{R:1.9,w:.7,a0:-.7,a1:.7,u:1.1,c,l:.26,fwd:.5})}]],
  toss:[[.16,(x,y,f,c)=>{const[a,d]=at2(x,y,f,.7);hoop(a,1.4,d,f,.1,.6,c,.24,1);lance(a,1.4,d,f,2.2,.1,c,.18)}]],
  brea:[...rep(.08,.16,4,(i,x,y,f,c)=>around(x,.2,y,.9,-.9,2,7,c,{l:.5,s:.05,g:0,st:.03})),[.66,(x,y,f,c)=>burst_(x,y,1.2,c,.36)]]};
for(const k in FXT)FXT[k].sort((a,b)=>a[0]-b[0]);

/* 每把武器拖尾的顏色跟著招式走 */
let cur='';const tr1=trail;trail=function(o,b,c,foe){const nu=!o.tr||o.tr.done;tr1(o,b,c,foe);if(nu&&cur&&TINT[cur]&&foe!==2&&o.tr){const a=o.tr.m.geometry.attributes.color,h=hue(cur).map(C);for(let i=0;i<a.count;i++){const k=h[[2,1,0][i%3]];a.setXYZ(i,k.r,k.g,k.b)}}};
const an1=animate;animate=function(o,a,dt){const id=a.st==='skill'&&FXT[a.ad]?a.ad:'',S=o.fxs||(o.fxs={id:'',t:0,n:0,g:0});
  if(id&&(S.id!==id||a.t<S.t-.05)){S.id=id;S.n=0;S.t=0;if(o.tr)o.tr.done=1;o.tr=null;o.sk0=null}else if(!id)S.id='';
  cur=id;an1(o,a,dt);cur='';if(a.hide&&a.id!=='me')return;
  if(id){S.t=a.t;const L=FXT[id],me=a.id==='me';while(S.n<L.length&&a.t>=L[S.n][0])L[S.n++][1](a.x,a.y,a.f,hue(id),o,me)}
  // 起手：同色的小方塊往武器上收，看得出是在準備哪一招
  else if(a.st==='wind'&&TINT[a.cs]&&(S.g-=dt)<=0){S.g=.07;const c=hue(a.cs),h=o.wp.position;o.root.updateMatrixWorld();const q=o.root.localToWorld(bV.copy(h));const x=q.x,u=q.y,z=q.z;around(x,u,z,.5,-1.9,.1,2,c,{l:.24,s:.045,g:0,st:.025})}};
/* 原本的細圓圈和一文字的平面光條，已經有新的就不重複畫 */
const OLD=new Set(['#ffe0a0','#ffb04a','#ff6a4a','#c0a0ff','#c0c8e0']),mineNow=(x,y)=>typeof p==='object'&&p&&p.state==='skill'&&FXT[p.skid]&&Math.hypot(p.x-x,p.y-y)<1.3;
const sh1=shock;shock=function(x,y,r,c){if(OLD.has(c)&&mineNow(x,y))return;sh1(x,y,r,c)};
const sl1=slash;slash=function(x,y,f,R){if(mineNow(x,y)&&p.skid==='line')return;sl1(x,y,f,R)};
const sm1=smoke;smoke=function(x,y,k){if(k===.5&&mineNow(x,y))return;sm1(x,y,k)};
/*ARMS2VIEW*/
XFX.sfxLab={ids:Object.keys(SKP),fx:FXT,tint:TINT,hue:HUE,get n(){return live.length},get b(){return bk.filter(Boolean).length},rigs,inBody,wpnOf,VM};
/*ARMGRADE*/
}
