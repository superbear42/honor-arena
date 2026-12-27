/* ================= 武器升級的外觀 =================
   放在 skillfx.js 區塊的最後面（新武器 arms2-view.js 之後），要在所有 weaponMesh 之後，新武器才吃得到。0 素刃（原樣）、1 精鍛、2 名鍛、3 絕世；階段由 tower-coin.js 的 towerForge 決定。
   不用替每把武器另外做模型：weaponMesh 做好以後，這裡看它的形狀再加工，所以新武器會自動有三階外觀。
   - 有用 blade() 做刀身的，沿著它的中線和刀鋒加工。
   - 沒有的（鎚、枴、拳套、弓…），從左右前後打射線找到表面，把銘文貼在上面。
   只加在表面，長度、握把、揮砍的面都不變，姿勢和防穿模不用改。
   想替某把武器指定樣子，在 GRX 加一筆：{skip:1} 不加工；{y:[低,高]} 指定銘文的範圍；{e:[顏色…]} 這些顏色的零件當成刃口，名鍛起會發光。 */
const GRC=['','#e8f2ff','#6ad0ff','#ffcf5a'],GRX={mac:{e:['#8a90c0']}};
/* 淬鍊的顏色：刀根的寶石和飄出來的光點。勾用粉色，不用原本的紫（紫色留給不能擋的招） */
const GTM={hui:'#a8f0ff',gou:'#ff9ab8',lie:'#ffb04a',gon:'#ffe27a',tan:'#ffd75a',jie:'#8fdc78',sui:'#c8d4e8',sho:'#ff5a4a'};
/* 金屬換色：[刀身暗、刀身亮、配件]。亮度照原本的高低對應，所以每把武器的明暗層次還在 */
const GST=[0,['#8fa2bc','#ffffff','#dfe8f4'],['#3a5a8c','#c8ecff','#e8f2ff'],['#3a2c30','#ffe9a8','#ffc83a']];
let GRL='',BLS=null;
{const b0=blade;blade=function(P,wb,we,th,...q){const L_=b0(P,wb,we,th,...q);if(BLS)L_[1].userData.bl={P,wb,we,th};return L_}}
const lum=c=>.3*c.r+.59*c.g+.11*c.b,gv_=new T.Vector3(),gq_=new T.Vector3(),gR=new T.Raycaster();
/* 把 m 的零件座標（blade 的 X 面）換到武器座標 */
const gput=(g,M)=>{g.applyMatrix4(M);return g};
/* 不受光的小方塊；hot 會泛光 */
const gcube=(w,h,d,c,hot)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),hot?HOT(c):mat(c,0,4));m.userData.id=0;return m};
/* 沿折線的細條：P 點、f(i) 粗細 */
const gline=(P,w,th,c,hot,M)=>P.slice(1).map((b,i)=>{const a=P[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),m=gcube(w,l+w*.3,th,c,hot);m.geometry.rotateZ(-Math.atan2(dx,dy)).translate((a[0]+b[0])/2,(a[1]+b[1])/2,0);gput(m.geometry,M);return m});
/* 折線上每隔 st 取一點：[x,y,方向x,方向y,寬度] */
function gwalk(B,st,a=.1,z=.86){const O=[],P=B.P;let L_=0;const S=P.slice(1).map((b,i)=>{const l=Math.hypot(b[0]-P[i][0],b[1]-P[i][1]);L_+=l;return l});
  for(let d=L_*a;d<L_*z;d+=st){let i=0,r=d;while(r>S[i]&&i<S.length-1)r-=S[i++];const k=r/S[i],p=P[i],q=P[i+1],w=v=>v[i]+(v[i+1]-v[i])*k;O.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,(q[0]-p[0])/S[i],(q[1]-p[1])/S[i],w(B.wb),w(B.we)])}return O}
/* 銘文：每個字是一直一橫，看起來像刻上去的字；s 字高 */
const GLY=[[[0,0,.2,1],[.12,.25,.7,.2]],[[0,0,.2,1],[-.12,-.2,.7,.2],[.1,.3,.5,.2]],[[-.2,0,.2,.9],[.22,0,.2,.6]],[[0,.32,.8,.2],[0,-.1,.2,.8]],[[0,0,.8,.2],[0,0,.2,1]]];
const glyph=(i,s,th,c,X)=>GLY[i%GLY.length].map(([x,y,w,h])=>{const m=gcube(w*s,h*s,th,c,1);m.geometry.translate(x*s,y*s,0);m.geometry.applyMatrix4(X);return m});
/* 光暈：和神兵覺醒用同一種材質，中間亮、邊緣透明。很薄，中間會被刀身擋住，所以只有外圍一圈光，刀身的紋路還看得到 */
function gaura(P,W,c,M){const mt=auraM(c);return blade(P,W,W,.004).map(m=>{const p=m.geometry.attributes.position,q=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)q.fill(Math.min(1,Math.abs(p.getZ(i))/.002),i*3,i*3+3);m.geometry.setAttribute('color',new T.BufferAttribute(q,3));gput(m.geometry,M);m.position.set(0,0,0);m.rotation.set(0,0,0);m.material=mt;m.userData.id=0;m.userData.ga=1;return m})}
/* 沒有刀身的武器，光暈是把零件外殼撐大一點、只畫背面，剩下輪廓外的一圈 */
const AUB={},shellM=c=>AUB[c]||(AUB[c]=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.42,side:T.BackSide,depthWrite:false,fog:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));
function gshell(L_,c,d){const P=[];for(const m of L_){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)P.push(p.getX(i)+n.getX(i)*d,p.getY(i)+n.getY(i)*d,p.getZ(i)+n.getZ(i)*d);g.dispose()}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.Mesh(g,shellM(c));m.userData.id=0;return[m]}
/* 沿著方塊、圓柱、圓球零件本身的大小加一圈亮邊 */
function gbelt(m,lv,c,hot){const g=m.geometry,q=g.parameters||{},w=lv>2?.018:.013,e=.007,mk=(a,b,d,x,y,z)=>{const k=gcube(a,b,d,c,hot);k.geometry.translate(x,y,z);gput(k.geometry,m.matrixWorld);return k};
  if(g.type==='BoxGeometry'){const S=[q.width,q.height,q.depth],i=S.indexOf(Math.min(...S));if(Math.max(...S)<.12)return[];const D=S.map(v=>v+e);D[i]=w;return[mk(...D,0,0,0)]}
  if(g.type==='CylinderGeometry'){if(Math.max(q.radiusTop,q.radiusBottom)<.024||q.height>.3)return[];return(lv>1?[-1,1]:[1]).map(s=>{const r=(s>0?q.radiusTop:q.radiusBottom)+.005,k=new T.Mesh(new T.CylinderGeometry(r,r,w,10),hot?HOT(c):mat(c,0,4));k.userData.id=0;k.geometry.translate(0,s*(q.height/2-w/2),0);gput(k.geometry,m.matrixWorld);return k})}
  if(g.type==='SphereGeometry'&&q.radius>.05){const k=new T.Mesh(new T.CylinderGeometry(q.radius+.004,q.radius+.004,w,12),hot?HOT(c):mat(c,0,4));k.userData.id=0;gput(k.geometry,m.matrixWorld);return[k]}return[]}
/* 沒有刀身的武器：從四個方向打射線，把銘文貼在表面 */
function gface(G,Ms,lv,c,sh,rg){const bx=new T.Box3(),b1=new T.Box3();for(const m of Ms){b1.setFromObject(m);bx.union(b1)}if(bx.isEmpty())return[];if(!rg&&!sh&&bx.max.y>.7&&bx.min.y<0)rg=[.27,9];/* 握把上下留空，手才不會碰到字 */if(rg){bx.min.y=Math.max(bx.min.y,rg[0]);bx.max.y=Math.min(bx.max.y,rg[1])}
  const s=bx.getSize(new T.Vector3()),o=bx.getCenter(new T.Vector3()),O=[],ax=sh?['z']:s.x<s.z*.7?['x']:s.z<s.x*.7?['z']:['x','z'];
  for(const a of ax){const t=a==='x'?'z':'x',up=s.y>=s[t],L_=up?s.y:s[t],n=Math.max(1,Math.min(9,Math.floor(L_*.84/.062))),z=Math.min(.05,(up?s[t]:s.y)*.5);
    for(const d of[-1,1])for(let i=0;i<n;i++){const k=n>1?(i/(n-1)-.5)*L_*.76:0,hit=q=>{gv_.copy(o);gv_[up?'y':t]+=k;gv_[t]+=q;gv_[a]=o[a]+d*2;gq_.set(0,0,0);gq_[a]=-d;gR.set(gv_,gq_);return gR.intersectObjects(Ms,false)[0]};
      /* 彎的武器（弓）中線不在正中間，往兩邊找 */
      let h=null;for(const q of[0,.04,-.04,.08,-.08,.13,-.13])if(h=hit(up?q*(s[t]>.12?1:0):0))break;if(!h)continue;
      const X=new T.Matrix4().makeRotationY(a==='x'?Math.PI/2:0);X.setPosition(h.point);O.push(...glyph(i,Math.max(.022,z*.8),.012,c,X))}}
  return O}
/* 盾：沿著外框走一圈 */
function grim(S,lv,c,hot){const V_=[],n=32,R_=Array(n).fill(0),Z=Array(n).fill(0);S.updateMatrixWorld(true);S.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,p=g.attributes.position,ix=g.index,n_=ix?ix.count:p.count,at_=i=>gv_.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(m.matrixWorld).toArray();for(let i=0;i+2<n_;i+=3){const t=[at_(i),at_(i+1),at_(i+2)];for(let e=0;e<3;e++){const a=t[e],b=t[(e+1)%3];for(let k=0;k<6;k++)V_.push(a.map((v,j)=>v+(b[j]-v)*k/6))}}});
  for(const[x,y,z]of V_){const r=Math.hypot(x,y),i=Math.round(Math.atan2(y,x)/6.2832*n+n)%n;if(r>R_[i]){R_[i]=r;Z[i]=z}}
  const Q=R_.map((r,i)=>{if(!r)r=Math.max(R_[(i+1)%n],R_[(i+n-1)%n]);const a=i/n*6.2832;return[r*.985*Math.cos(a),r*.985*Math.sin(a),Z[i]]}),O=[];
  for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(lv===1&&i%4===3)continue;const m=gcube(l*1.04,lv>2?.022:.016,.05,c,hot);m.geometry.rotateZ(Math.atan2(b[1]-a[1],b[0]-a[0])).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);O.push(m)}return O}
/* 對一組零件加工 */
function gdeck(G,id,lv,tm,art,main){G.updateMatrixWorld(true);const Ms=[],B=[],X_=GRX[id]||{},N=[],c=GRC[lv],hot=lv>1;G.traverse(m=>{if(m.isMesh&&!m.material.transparent){Ms.push(m);if(m.userData.bl)B.push(m)}});if(!Ms.length)return;
  /* 1. 金屬換色。神兵保留自己的顏色 */
  const GLE=new Set();if(!art)for(const m of Ms){const u=m.material.userData;if(!u||u.k!==1||m.material.map)continue;const q=m.material.color,h=Math.max(q.r,q.g,q.b)-Math.min(q.r,q.g,q.b),S=GST[lv],gold=h>.25;if(lum(q)>.6&&/Extrude|Cone/.test(m.geometry.type))GLE.add(m);m.material=mat(gold?S[2]:lum(q)>.6?S[1]:S[0],0,1)}
  let L_=0;for(const m of B){const P=m.userData.bl.P;let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);m.userData.bl.l=l;L_=Math.max(L_,l)}
  const big=B.filter(m=>m.userData.bl.l>(main===2?.08:.14)),I=new T.Matrix4();let gem_=null;const GLO_=[];
  for(const m of big){const b=m.userData.bl,M=m.matrixWorld,ed=[1,...(b.wb.every((v,i)=>Math.abs(v-b.we[i])<.002)?[-1]:[])];
    /* 2. 刃口的亮線 */
    for(const s of ed){const P=b.P.map((p,i)=>{const a=b.P[Math.max(0,i-1)],e=b.P[Math.min(b.P.length-1,i+1)],x=e[0]-a[0],y=e[1]-a[1],l=Math.hypot(x,y)||1,w=(s>0?b.we[i]:-b.wb[i])*.96;return[p[0]+y/l*w,p[1]-x/l*w]});N.push(...gline(P,[0,.006,.007,.011][lv],[0,.007,.008,.012][lv],lv===1?'#ffffff':c,hot,M))}
    /* 3. 銘文：名鍛開始有。神兵已經有自己的紋路，不再刻字 */
    if(lv>1&&!art){const g=lv>2?.052:.064;gwalk(b,g).forEach(([x,y,dx,dy,wb,we],i)=>{const s=Math.min(.034,(wb+we)*.62);if(s<.012)return;const off=(we-wb)/2*.5,X=new T.Matrix4().makeRotationZ(-Math.atan2(dx,dy));X.setPosition(x+dy*off,y-dx*off,0);N.push(...glyph(i,s,b.th+.006,lv>2?'#fff0b0':c,X.premultiply(M)))})}
    /* 4. 絕世：整把刀的光暈 */
    if(lv>2){const W=b.P.map((_,i)=>i===b.P.length-1?0:Math.max(b.wb[i],b.we[i])+(i?.045:.02));N.push(...gaura(b.P,W,c,M))}
    if(!gem_||b.l>gem_.l)gem_={l:b.l,p:gv_.set(b.P[0][0],b.P[0][1],0).applyMatrix4(M).clone(),w:Math.max(b.wb[0],b.we[0])}}
  if(!big.length||X_.y){const top=Ms.filter(m=>{new T.Box3().setFromObject(m).getCenter(gv_);return gv_.y>.07}),me_=top.filter(m=>m.material.userData&&m.material.userData.k===1),T_=G.userData.bow||!top.length?Ms:me_.length?me_:top;
    if(lv>1&&!art)N.push(...gface(G,G.userData.bow||!top.length?Ms:top,lv,lv>2?'#fff0b0':c,0,X_.y));
    /* 沒有刀鋒：淺色的刃片直接發亮，方塊和圓柱零件加一圈亮邊 */
    const E_=X_.e||[],lit=m=>GLE.has(m)||E_.some(e=>m.material===mat(vc(e)));for(const m of Ms)if(lit(m))GLO_.push(m);else if(m.material.userData&&m.material.userData.k===1)N.push(...gbelt(m,lv,lv===1?'#ffffff':c,hot));
    const bx=new T.Box3();for(const m of T_)bx.union(new T.Box3().setFromObject(m));const s=bx.getSize(new T.Vector3()),o=bx.getCenter(new T.Vector3());gem_={p:G.userData.bow?new T.Vector3(0,.11,.022):new T.Vector3(o.x,bx.min.y+.07,o.z),w:G.userData.bow?.028:Math.min(s.x,s.z)/2};
    if(lv>2&&!art)N.push(...gshell(T_,c,.02));for(const m of GLO_){m.material=hot?HOT(c):mat('#ffffff',0,4);m.userData.id=0}}
  /* 神兵的造型保留，用輪廓外的一圈光分階段 */
  if(art&&hot){const t=Ms.filter(m=>new T.Box3().setFromObject(m).getCenter(gv_).y>.07);N.push(...gshell(!t.length||G.userData.bow?Ms:t,c,lv>2?.026:.017))}
  /* 5. 刀根的箍：幾階就幾道，遠遠也數得出來；淬鍊過就鑲上那種顏色的寶石 */
  if(gem_&&main!==2){const p=gem_.p,r=Math.max(.026,Math.min(.05,gem_.w*.8));if(big.length)for(let i=0;i<lv;i++){const m=new T.Mesh(new T.CylinderGeometry(r,r,.011,8),mat(lv>2?'#ffc83a':'#eef4ff',0,1));m.position.set(p.x,p.y-.012-i*.019,p.z);N.push(m)}
    tm.forEach((k,i)=>{for(const s of[-1,1])for(const a of[0,1]){const m=glow(new T.OctahedronGeometry(.016),GTM[k]||c);const q=r+.004;m.position.set(p.x+(a?s*q:0),p.y-.012-i*.034,p.z+(a?0:s*q));N.push(m)}})}
  G.add(...N)}
{const old=weaponMesh;weaponMesh=function(id,va=0){const[l,t]=GRL.split('|'),lv=+l||0,tm=t?t.split(','):[];if(!lv&&!tm.length)return old(id,va);BLS=1;let o;try{o=old(id,va)}finally{BLS=null}if((GRX[id]||{}).skip)return o;const r_=RIG;RIG=1;try{
  if(o.off)o.off.userData.bow=o.bow;if(lv){gdeck(o.w,id,lv,tm,ARTC,o.bow?2:1);if(o.off)gdeck(o.off,id,lv,tm,ARTC,1);if(o.shield)o.shield.add(...grim(o.shield,lv,lv===1?'#ffffff':GRC[lv],lv>1))}
  else{/* 只淬鍊、還沒升階：只鑲寶石 */const y=.055;tm.forEach((k,i)=>{for(const s of[-1,1]){const m=glow(new T.OctahedronGeometry(.015),GTM[k]);m.position.set(0,y-i*.034,s*.03);(o.bow?o.off:o.w).add(m)}})}}finally{RIG=r_}
  return o}}
{const s0=setWeapon;setWeapon=function(o,id,art,g=''){if((o.gr||'')!==g){if(o.wid===id)o.wid=null;o.gr=g}GRL=g;const was=o.wp;try{s0(o,id,art)}finally{GRL=''}
  /* 鏈錘的鏈子、蛇腹劍的劍節是每格重算位置的零件（o.flx），一節一節加工，光才會跟著彎 */
  const lv=+g[0]||0;if(!lv||o.wp===was||!o.flx||typeof flexPart!=='function')return;const r_=RIG;RIG=1;try{o.flx.s.forEach((q,i)=>{const v=q.visible,P=q.position.clone(),R_=q.quaternion.clone();free(q);q.clear();BLS=1;let L_;try{L_=flexPart(id,i)}finally{BLS=null}q.position.set(0,0,0);q.quaternion.identity();q.add(...L_);q.parent.remove(q);gdeck(q,id,lv,[],'',2);bake(q);q.traverse(m=>{if(m.isMesh){m.castShadow=!m.material.transparent;m.receiveShadow=true}});q.position.copy(P);q.quaternion.copy(R_);q.visible=v;o.root.add(q)})}finally{RIG=r_}}}
/* 這個人的階段和淬鍊："階段|淬鍊,淬鍊"。自己看 towerForge 和 ARMS，隊友看封包；敵人一律素刃 */
function gradeOf(a){if(a.foe||a.beast)return'';const F=window.towerForge,A=window.towerArms,me_=a.id==='me';let lv=0,t=[];
  if(me_)t=A&&RUN.on()?A.A.tm:[];else{const s=Net.peers.get(a.id),r=s&&s.g&&s.g.me;t=r&&r.gt||[];if(!r)return''}
  lv=F?me_?F.level():F.of(a.id):me_&&A&&RUN.on()?Math.min(3,A.A.tm.length+A.A.w.length):0;lv=Math.max(0,Math.min(3,lv|0));return lv||t.length?lv+'|'+t.join(','):''}
/* 會動的部分：刀上飄的光點、光暈一明一暗、升階那一下的光柱。隊友升階也看得到，因為是看階段變了沒有 */
const lvOf=o=>+(o.gr||'').split('|')[0]||0;
/* 升階：光環、螺旋往上的光點、一道光柱。不擋畫面，0.9 秒結束 */
function gradeUp(o,lv){const c=GRC[lv],p=o.root.position,n=Math.round((14+lv*10)*Q_());shock(p.x,p.z,1+.5*lv,c);if(lv>1)shock(p.x,p.z,.7+.3*lv,'#ffffff');
  for(let i=0;i<n;i++){const a=i*.62,r=.55-.25*i/n;put(p.x+Math.cos(a)*r,.1+1.5*i/n,p.z+Math.sin(a)*r,[-Math.sin(a)*1.1,rnd(.8,2),Math.cos(a)*1.1],i%3?c:'#ffffff',rnd(.5,.9),1.2)}
  const m=new T.Mesh(new T.CylinderGeometry(.34+.08*lv,.42+.08*lv,3.4,14,1,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.5,side:T.BackSide,depthWrite:false,fog:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));m.position.set(p.x,1.7,p.z);put_(m,.9,(_,k)=>{m.material.opacity=.5*(1-k);m.scale.set(1-.75*k,1,1-.75*k)});
  if(o.wp){o.root.updateMatrixWorld();const v=o.wp.localToWorld(new T.Vector3(0,o.len*.7,0));star3({x:v.x,u:v.y,y:v.z},.7+.25*lv,.28)}}
{const a0=animate,v=new T.Vector3();animate=function(o,a,dt){a0(o,a,dt);const lv=lvOf(o);if(o.glv!==undefined&&lv>o.glv&&!a.gh&&a.st!=='dead')gradeUp(o,lv);o.glv=lv;if(!o.gr||a.gh||a.hd||a.st==='dead'||!o.wp||!o.wp.visible)return;
  const tm=(o.gr.split('|')[1]||'').split(',').filter(Boolean),q=Q_(),at_=f=>{o.root.updateMatrixWorld();const w=o.str?o.off:o.off&&Math.random()<.5&&a.w!=='kus'?o.off:o.wp;return w.localToWorld(v.set(0,o.str?rnd(-.6,.6):o.len*f,0))};
  if(lv&&Math.random()<dt*.4){at_(rnd(.5,.95));star3({x:v.x,u:v.y,y:v.z},.16+.05*lv,.16)}
  if(lv>1&&Math.random()<dt*q*(lv>2?8:3)){at_(rnd(.25,1));put(v.x+rnd(-.04,.04),v.y,v.z+rnd(-.04,.04),[rnd(-.12,.12),rnd(.2,.6),rnd(-.12,.12)],lv>2&&Math.random()<.3?'#fff6d0':GRC[lv],rnd(.35,.75),-.3)}
  if(tm.length&&Math.random()<dt*q*2.5){at_(rnd(.1,.8));put(v.x,v.y,v.z,[rnd(-.2,.2),rnd(0,.35),rnd(-.2,.2)],GTM[tm[Math.random()*tm.length|0]]||'#ffffff',rnd(.3,.6),.6)}
  if(lv>2&&!o.sj)auraM(GRC[3]).opacity=.4+.14*Math.sin(clock_t*3.2)}}
/* 刀光：名鍛偏青白，絕世是金色。連段最後一刀和神兵照原本的顏色 */
{const t0=trail;trail=function(o,b,c,foe){const lv=lvOf(o),k=o.tc;if(foe||lv<2||o.sj||k)return t0(o,b,c,foe);o.tc=lv>2?'#ffd75a':'#8affea';t0(o,b,c,foe);o.tc=k}}
/* 測試用：指定 weaponMesh 要做哪一階 */
XFX.gradeLab=g=>{GRL=g};
