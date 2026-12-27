/* ================= 場景破壞 =================
   獨立模組，放在 ENV 之後。場內每個障礙物都有耐久：剩一半出現裂痕並傾斜，歸零就碎掉或倒下，之後可以走過去、不再擋刀擋箭。
   作法：壞掉的障礙物把座標移到場外（AWAY），順序不變，所以原本的碰撞、視線、雷達、AI 都不用改。
   連線：打到的人送事件 {k:'ds'}，大家扣一樣的耐久；房主封包 w.d 另帶一份，漏掉事件的人會補上（只會往低的補）。
   復原：每一波、每次重來、換地圖都全部復原（key 不同就重設）。 */
const BRK=(()=>{
const AWAY=99,HP={lan:38,stl:30,brl:24,stub:46,rock:70,pine:56,col:85,bam:64},FALL={col:3.6,pine:4.6,bam:5.2},FT=.75,VR={lan:.26,stl:.56,brl:.5,stub:.44,rock:.66,pine:.24,col:.42,bam:.5};
/* 碎塊的三個顏色；要配不同地圖的色調改這裡 */
const COL={lan:['#8f9688','#646c62','#a8ae9e'],stl:['#b07a44','#c8382c','#f0dcb4'],brl:['#a8703c','#7a4e2c','#5a5668'],stub:['#e4d6ba','#bfa988','#a89272'],rock:['#6c7a96','#50607c','#f0f6ff'],pine:['#5a3e3c','#2c5a54','#f0f8ff'],col:['#ece0c8','#c8b494','#b09a78'],bam:['#8cb848','#6fa03c','#c8a868']};
const D={key:'',fall:[],used:new Set()},live=()=>coop&&!coop.over&&(coop.ph==='fight'||!!coop.prac),list=()=>MAP.obs();
/* 每張圖最多多三個攤子、三堆木桶：自動找離別的障礙物夠遠的位置。每台電腦算出來都一樣 */
const spikes=[102,222,342].map(d=>({x:4.2*GS*Math.cos(d*Math.PI/180),y:4.2*GS*Math.sin(d*Math.PI/180)}));
for(const k of MAP.ALL){const L=MAP.M[k]?MAP.M[k].obs:MAP.X[k];if(!L)continue;const add=[];for(const[t,r,h]of[['stl',.62,2.1],['brl',.55,1.15],['stl',.62,2.1],['brl',.55,1.15],['stl',.62,2.1],['brl',.55,1.15]]){let best=null,bs=0;for(const d of[8.5,7.4,6.2,5])for(let a=3;a<360;a+=9){const x=d*Math.cos(a*Math.PI/180),y=d*Math.sin(a*Math.PI/180),g=Math.min(...L.map(q=>Math.hypot(x-q.x,y-q.y)-q.r-r)),z=Math.min(9,...add.map(q=>Math.hypot(x-q.x,y-q.y)));if(g<1.9||k==='r'&&spikes.some(s=>Math.hypot(x-s.x,y-s.y)<2.2))continue;const s=z+g*.3+d*.05;if(s>bs){bs=s;best={x,y,r,h,t}}}if(best){add.push(best);L.push(best)}}}
{const{A,bx,cy,G}=MAP.kit;
MAP.OB.stl=()=>G(A(bx(1.05,.62,.62,'#9a6238'),0,.31,0),A(bx(1.15,.08,.74,'#d0965a'),0,.66,0),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>A(cy(.035,.045,1.9,'#6a4028',5),a*.5,.95,b*.34)),...[0,1,2,3,4].map(i=>A(bx(.25,.05,1,i%2?'#f4e4c4':'#c8382c'),-.5+i*.25,1.95,0,.14)),...[0,1,2,3,4].map(i=>A(bx(.25,.18,.03,i%2?'#f4e4c4':'#c8382c'),-.5+i*.25,1.8,.5)),...[-.36,-.12,.14,.38].map((x,i)=>A(cy(.09,.07,.14,['#e8a83c','#d85a34','#8cb848','#f0dcb4'][i],7),x,.77,.12)),A(cy(.1,.1,.2,'#ffb868',8),-.42,1.62,.5),A(cy(.1,.1,.2,'#ff8a5a',8),.42,1.62,.5));
MAP.OB.brl=()=>{const b=(x,y,z,c)=>[A(cy(.24,.24,.56,c,9),x,y,z),A(cy(.262,.262,.06,'#4a4658',9),x,y+.15,z),A(cy(.262,.262,.06,'#4a4658',9),x,y-.15,z),A(cy(.2,.2,.02,'#d8a868',9),x,y+.285,z)];return G(...b(-.26,.28,-.14,'#a8703c'),...b(.26,.28,-.14,'#98602f'),...b(0,.28,.28,'#b07a44'),...b(0,.85,.02,'#a8703c'))}}

/* ---------- 狀態 ---------- */
const key=()=>coop?bgk+(coop.prac?'b':coop.wave):'';
function restore(q){if(q.ox!==undefined){q.x=q.ox;q.y=q.oy}q.hp=HP[q.t]||60;q.bk=0;q.ck=0;q.cut=0}
function reset(){for(const q of D.used)restore(q);D.used.clear();D.fall=[];D.key=key();D.rv=(D.rv||0)+1;if(V3&&V3.lampOn)V3.lampOn()}
const touch=q=>{if(q.ox===undefined){q.ox=q.x;q.oy=q.y}if(q.hp===undefined)q.hp=HP[q.t]||60;D.used.add(q)};
const check=()=>{if(key()!==D.key)reset()};
/* 打到第 i 個：自己先算，再通知別人 */
function hit(q,v,a,by=''){const i=list().indexOf(q);if(i<0||q.bk||!live()||!(v>0))return;check();v=Math.round(v);Net.send({k:'ds',y:D.key,i,v,a:R2(a),by:by==='me'?Net.me:by});apply(q,v,a,by)}
function apply(q,v,a,by){if(q.bk)return;touch(q);q.hp-=v;const n=Math.hypot(q.x-p.x,q.y-p.y)<8;if(q.hp<=0)return wreck(q,a,by);if(FX)FX.chips(q,3,1.1);if(!q.ck&&q.hp<=HP[q.t]/2){q.ck=1;q.ca=a;V3.dust(q.x,q.y,10,1.2);if(n){sfx.crack();shake=Math.max(shake,2)}if(FX)FX.chips(q,6,1.6)}}
function wreck(q,a,by,quiet){touch(q);const x=q.ox,y=q.oy,n=Math.hypot(x-p.x,y-p.y)<8,L=FALL[q.t];q.hp=0;q.bk=1;q.ca=a;q.x=AWAY;q.y=AWAY;if(q.t==='lan'&&V3.lampOff)V3.lampOff(x,y);if(quiet){if(L)D.fall.push({q,x,y,a,t:9,h:1,L});return}
  if(L){D.fall.push({q,x,y,a,t:0,h:0,L,by});sfx.crack();if(n)shake=Math.max(shake,3);return}
  /* 碎掉：附近的人被碎塊噴到 */
  const w=q.t==='stl'||q.t==='brl';w?sfx.wood():sfx.brk();if(n)shake=Math.max(shake,5);V3.dust(x,y,18,1.9);if(FX)FX.chips({...q,x,y},10,2.6);coop.hype=Math.min(1.3,coop.hype+.3);
  for(const o of locals())if(Math.hypot(o.x-x,o.y-y)<q.r+.9){const b=Math.atan2(o.y-y,o.x-x);if(Math.abs(wrap(b-a))<1.2&&ENV.harm(o,w?4:7,b,{by,stag:.35,po:8})&&o.state!=='dead')ENV.knock(o,b,.5,by)}
  if(q.t==='lan')ENV.zone('fire',x,y,1,3,'ln'+list().indexOf(q)+(coop.wave|0));
  if(q.t==='stl'&&Net.state.host&&!coop.prac&&yes(.35))addItem('h',0,x,y,15)}
const locals=()=>{const L=upAll().filter(f=>f.owner===Net.me);if(alive())L.push(p);return L};
/* 柱子、松樹、竹叢倒下：先晃 0.75 秒，有圈提示，再砸一整排 */
function fallStep(dt){for(const b of D.fall){b.t+=dt;if(b.h||b.t<FT)continue;b.h=1;const c=Math.cos(b.a),s=Math.sin(b.a);sfx.brk();sfx.drum(.9);if(Math.hypot(b.x-p.x,b.y-p.y)<9)shake=Math.max(shake,7);for(let i=1;i<b.L;i++)V3.dust(b.x+c*i,b.y+s*i,7,1.6);if(!live())continue;coop.hype=1.3;
    for(const o of locals()){const u=(o.x-b.x)*c+(o.y-b.y)*s,v=(o.y-b.y)*c-(o.x-b.x)*s;if(u>-.2&&u<b.L+.4&&Math.abs(v)<.8&&ENV.harm(o,b.q.t==='col'?16:12,b.a,{by:b.by,stag:.8,po:25})){if(o===p)say('被倒下的東西壓到','#ff9a5a',0,120);if(o.state!=='dead')ENV.knock(o,b.a+(v<0?-1.57:1.57),.6,b.by)}}
    if(Net.state.host){for(const q of[...ENV.E.props]){const u=(q.x-b.x)*c+(q.y-b.y)*s,v=(q.y-b.y)*c-(q.x-b.x)*s;if(u>0&&u<b.L&&Math.abs(v)<.7)ENV.smash(q)}
      /* 倒下時砸到別的障礙物：連鎖 */
      for(const q of[...list()]){if(q.bk)continue;const u=(q.x-b.x)*c+(q.y-b.y)*s,v=(q.y-b.y)*c-(q.x-b.x)*s;if(u>0&&u<b.L+q.r&&Math.abs(v)<q.r+.45)hit(q,45,b.a,b.by)}}}}

/* ---------- 誰會打壞東西（由 env.js 的掛接點呼叫，只在出手那台電腦） ---------- */
const E=ENV.E;
E.hitS=(o,f,R,arc,by)=>{for(const q of[...list()]){if(q.bk)continue;const D_=Math.hypot(q.x-o.x,q.y-o.y),a=Math.atan2(q.y-o.y,q.x-o.x);if(D_-q.r>R*.8||arc<3&&Math.abs(wrap(a-f))>Math.max(.35,Math.min(arc,.9)))continue;
    hit(q,o===p?11*(wp.dmg||1)*(wp.arm>1.2?1.6:1)*(p.fin||p.pow>1.2?1.5:1):arc>3?30:(o.boss?20:9),a,by)}};
E.clk=(f,q,a)=>hit(q,f.boss?20:9,a,'');
E.ram=(q,sp,a,by)=>hit(q,16+sp*3.5,a,by);
E.blast=(K,x,y,by)=>{const R=[.9,.9,2.5,1.8][K],v=[10,4,58,60][K];for(const q of[...list()])if(!q.bk&&Math.hypot(q.x-x,q.y-y)-q.r<R)hit(q,v,Math.atan2(q.y-y,q.x-x),by)};
{const b0=MAP.bump;MAP.bump=o=>{const q=b0(o);if(q&&o.owner===Net.me)hit(q,o.boss?70:38,o.f,'');return q}}

/* ---------- 每一步、重來、連線 ---------- */
{const s0=stepCoop;stepCoop=function(dt){check();s0(dt);if(coop)fallStep(dt)}}
{const s0=startCoop;startCoop=function(pr){D.key='';for(const q of D.used)restore(q);D.used.clear();D.fall=[];s0(pr);reset()}}
{const p0=phase;phase=function(ph){p0(ph);if(ph==='fight'&&coop&&!coop.prac)reset()}}
{const e0=endCoop;endCoop=function(){e0();reset()}}
{const e0=coopEvent;coopEvent=function(id,q){if(!q||q.k!=='ds')return e0(id,q);if(!coop)return;check();if(q.y!==D.key||!live())return;const o=list()[num(q.i,0,40)|0],by=typeof q.by==='string'?q.by.slice(0,40):'';if(o)apply(o,num(q.v,0,90),num(q.a,-7,7),by===Net.me?'me':by)}}
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&d.g.w&&coop)d.g.w.d=[D.key,list().map(q=>Math.max(0,Math.round(q.hp??HP[q.t])))];return s0.call(this,d)}}
{const r0=readCoop;readCoop=function(id,raw,s){const o=r0(id,raw,s),d=raw&&raw.w&&raw.w.d;if(coop&&s.host&&!Net.state.host&&Array.isArray(d)&&Array.isArray(d[1])){check();if(d[0]===D.key)list().forEach((q,i)=>{const h=d[1][i];if(q.bk||!Number.isFinite(h))return;const now=q.hp??HP[q.t];if(h>=now)return;touch(q);
    /* 事件通常先到；真的漏了才走這裡，安靜補上 */
    if(clock-(q.lt||0)>.6){if(q.lt){q.lt=0;if(h<=0)wreck(q,0,'',1);else{q.hp=h;if(h<=HP[q.t]/2){q.ck=1;q.ca=q.ca||0}}}else q.lt=clock}})}return o}}

/* ---------- 畫面 ---------- */
let FX=null,P=null,T,S,mat;
if(V3&&V3.raw){const vis=new Map(),chips=[],geo={},{A,bx,cy,G}=MAP.kit,rnG=s=>()=>{s=s*16807%2147483647;return s/2147483647};let rv=-1,lastP=null,up;
  const f0=MAP.fade;MAP.fade=(P_,...a)=>{P=P_;return f0(P_,...a)};
  const mesh=(k,mk)=>{if(!geo[k])geo[k]=MAP.kit.bake(mk());const m=new T.Mesh(geo[k].geometry,geo[k].material);m.castShadow=false;m.receiveShadow=true;return m};
  /* 裂痕：貼著表面的深色折線 */
  const crack=(t,h)=>mesh('c'+t,()=>{const g=G(),R=rnG(t.length*97+t.charCodeAt(0)),r=VR[t]+.015,H=Math.min(h,2.4)*(t==='rock'?.55:t==='col'||t==='bam'||t==='pine'?1:.8);for(let k=0;k<5;k++){let a=k*1.257+R(),y=H*(.12+R()*.3);for(let i=0;i<5&&y<H*.95;i++){const l=.16+R()*.14,z=(i%2?1:-1)*(.35+R()*.4);g.add(A(bx(.035,l,.035,'#1c1420'),r*Math.cos(a),y,r*Math.sin(a),0,-a+Math.PI/2,z));y+=l*.75;a+=z*-.16/r}}return g});
  /* 碎石堆：很矮，走得過去，也不會蓋住地上的提示圈 */
  const rubble=t=>mesh('r'+t,()=>{const g=G(),R=rnG(t.length*31+t.charCodeAt(1)),r=(VR[t]+.1)*1.25;for(let i=0;i<9;i++){const a=i*.7+R(),d=r*(.25+R()*.75),w=.14+R()*.2;g.add(A(bx(w*1.5,.06+R()*.09,w,COL[t][i%3]),d*Math.cos(a),.05,d*Math.sin(a),0,R()*6,0))}return g});
  FX={chips(q,n,v){if(!S)return;const g=[1,.6,.3,.15][ql]??1,cap=70*g;n=Math.ceil(n*2*g);      // 自動降畫質時，碎片跟著減少
    for(let i=0;i<n;i++){while(chips.length>=cap)S.remove(chips.shift().m);const m=mesh('h'+q.t+i%3,()=>G(bx(.2,.09,.13,COL[q.t][i%3]))),a=rnd(0,6.28),s=rnd(.5,1)*v;m.position.set(q.x+q.r*.8*Math.cos(a),rnd(.3,Math.min(1.5,q.h)),q.y+q.r*.8*Math.sin(a));m.scale.setScalar(rnd(.7,1.5));S.add(m);chips.push({m,t:rnd(.5,.9),v:[s*Math.cos(a),rnd(1,3),s*Math.sin(a)],r:rnd(-9,9)})}}};
  const clear=()=>{for(const[m,e]of vis){m.visible=true;if(e.pos){m.position.copy(e.pos);m.quaternion.copy(e.q)}for(const x of[e.c,e.r])if(x)S.remove(x)}vis.clear()};
  function sync(cm,dt){if(!S){const r=V3.raw;if(!r.scene)return;S=r.scene;T=THREE;up=new T.Vector3()}
    if(rv!==D.rv||lastP!==P){clear();rv=D.rv;lastP=P}
    if(coop&&P&&P.solid)for(const s of P.solid){const q=s.q,m=s.m;if(!q.ck&&!q.bk)continue;let e=vis.get(m);if(!e){e={pos:m.position.clone(),q:m.quaternion.clone()};vis.set(m,e)}const x=q.ox,y=q.oy,a=q.ca||0;let tilt=q.t==='stl'||q.t==='brl'?.15:.07;
        if(!e.c&&q.t!=='stl'){e.c=crack(q.t,q.h);m.add(e.c)}
        if(q.bk){if(!e.r){e.r=rubble(q.t);e.r.position.set(x,0,y);S.add(e.r)}const b=D.fall.find(f=>f.q===q);if(!b||b.t>1.5){m.visible=false;continue}const k=Math.min(1,b.t/FT);tilt=.07+1.45*k*k*k;m.position.y=e.pos.y-Math.max(0,b.t-1)*1.4;
          if(!b.h&&cm.rings)for(let i=1;i<b.L;i+=1.15)cm.rings.push(['fl'+x.toFixed(1)+i,x+Math.cos(b.a)*i,y+Math.sin(b.a)*i,.66,'#ffb04a'])}
        up.set(Math.sin(a),0,-Math.cos(a));m.quaternion.setFromAxisAngle(up,tilt).multiply(e.q)}
    for(let i=chips.length;i--;){const c=chips[i],m=c.m;c.t-=dt;if(c.t<=0||!coop){S.remove(m);chips.splice(i,1);continue}c.v[1]-=11*dt;m.position.x+=c.v[0]*dt;m.position.y=Math.max(.05,m.position.y+c.v[1]*dt);m.position.z+=c.v[2]*dt;if(m.position.y>.05)m.rotation.x+=c.r*dt}}
  const r0=V3.render;V3.render=function(L,cm,dt){check();if(coop)sync(cm,dt);else if(vis.size||chips.length)sync(cm,dt);return r0(L,cm,dt)}}
return{D,HP,COL,hit,reset,list}})();
