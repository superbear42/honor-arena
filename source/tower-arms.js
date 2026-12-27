/* ================= 爬塔的武器：神兵、覺醒、淬鍊 =================
   接在 tower-meta.js 後面。神兵不是新的武器種類，而是「某一把武器＋一套專屬機制」，拿著那把武器才有效，
   換成地上的武器時暫時失效，下一層開打會自己回到手上。
   節奏：每區第 3 層一次（沒有神兵就選一把，有了就二選一覺醒），打倒 BOSS 後選一種淬鍊。
   連線：每個人只算自己的神兵。對敵人的效果走 RUN.one、poise、push，本來就會轉給負責那個敵人的電腦。
   封包 me.ar 只放神兵編號和能量，給隊友看。 */
const ARMS=(()=>{
const on=RUN.on,H=RUN.hooks,rm=()=>RUN.R,sc=()=>RUN.scale();
/* b 底子武器、s 算哪一派（湊合體用）、c 顏色、mx 能量格數、d 機制、w 代價或弱點、A B 兩條覺醒 */
const ARM={
  lei:{n:'聽雷',b:'kat',s:'p',c:'#8ad4ff',mx:3,d:'彈刀存一道雷，下一刀全部劈出去',w:'不彈刀就沒有雷',A:['連鎖','每道雷再跳一個人'],B:['驚蟄','存滿時彈刀，周圍一起落雷']},
  zsh:{n:'鎮山',b:'sns',s:'p',c:'#ffd75a',mx:4,d:'格擋存力，右鍵刺出時震飛前方',w:'挨一刀，力就散掉一半',A:['反震','彈刀直接存滿'],B:['鐵壁','存滿時，格擋不耗體力']},
  yan:{n:'燕雙飛',b:'dul',s:'d',c:'#a8f0ff',mx:2,d:'閃過攻擊後，影子從背後跟著你砍',w:'影子只跟兩次',A:['群燕','影子跟四次'],B:['換位','閃過就繞到他背後']},
  duan:{n:'斷嶽',b:'ham',s:'h',c:'#ffb04a',mx:3,d:'每砸中一下留一道裂縫，第三道全部炸開',w:'裂縫二十秒後消失',A:['餘震','每道裂縫炸兩次'],B:['借山','把人撞上東西也留裂縫']},
  long:{n:'龍膽',b:'spr',s:'h',c:'#ff8a5a',mx:0,d:'用槍尖刺中，傷害加六成，更快破勢',w:'貼太近會很鈍',A:['穿雲','槍尖貫穿後面一排人'],B:['回馬','閃步後第一槍必中槍尖']},
  xing:{n:'連星',b:'bow',s:'b',c:'#c9a0ff',mx:0,d:'箭在敵人身上留星，近身一砍全部引爆',w:'每人最多三顆星',A:['流星','帶星的人倒下，星飛給旁邊'],B:['星雨','留下第三顆星，其他帶星的人也中箭']},
  yin:{n:'飲血',b:'scy',s:'b',c:'#ff4a5a',mx:5,d:'砍中會流血，砍流血的人回血',w:'六秒沒砍中，開始掉血',A:['血月','滿血時存血，五次後放出血浪'],B:['收魂','收掉流血的人，回一格鬥志']},
  gui:{n:'歸鞘',b:'odc',s:'b',c:'#dfe6f0',mx:0,d:'刀傷先存著，按住格擋收刀才一起裂開',w:'砍中當下只有六成傷害',A:['碎勢','裂開時大減架勢'],B:['居合','彈刀也會收刀，傷害加倍']},
  suo:{n:'同命鎖',b:'kus',s:'e',c:'#9ad86a',mx:0,d:'右鍵鎖住兩個人，打一個，另一個也受傷',w:'鎖鏈八秒後斷',A:['連坐','一次鎖三個人'],B:['殉葬','鎖住的人倒下，其他人破勢']},
  bud:{n:'不動',b:'fst',s:'e',c:'#ffe27a',mx:8,d:'連打八下，放出一圈震波',w:'挨打就從頭算',A:['寸勁','震波把人打去撞牆'],B:['狂拳','四下就震，但受傷多兩成']}};
const AID=Object.keys(ARM),LOCK={yin:3,gui:3,suo:4,bud:3};
/* 淬鍊：裝在任何武器上，最多兩種 */
const TMP={
  hui:{n:'迴響',c:'#a8f0ff',d:'每第四刀，刀影再砍一次'},
  gou:{n:'倒鉤',c:'#c9a0ff',d:'揮砍把人勾到面前'},
  lie:{n:'裂地',c:'#ffb04a',d:'突刺的力道衝出去，很遠',w:'突刺多耗體力'},
  gon:{n:'共鳴',c:'#ffe27a',d:'拼刀時，震開周圍的人'},
  tan:{n:'貪刃',c:'#ffd75a',d:'處決一次，多拿 6 銀兩'},
  jie:{n:'借風',c:'#8fdc78',d:'奔跑後第一刀，飛撲過去砍'},
  sui:{n:'碎甲',c:'#9fb0cc',d:'打掉的盔甲炸開，割傷旁邊的人'},
  sho:{n:'收割',c:'#ff5a4a',d:'快倒的敵人，砍中直接收掉',w:'對 BOSS 沒用'}};
const TID=Object.keys(TMP);
const fresh=()=>({id:'',w:'',n:0,tm:[],q:[],ck:[],mk:new Map(),st:new Map(),lk:[],lt:0,hit:0,run:0,rt:-9,ds:0,ev:-9,hn:0,at:0});
let A=fresh(),mul=1;
const cur=()=>ARM[A.id],act_=(id=A.id)=>on()&&A.id===id&&!!A.id&&p.w===ARM[id].b,wk=k=>A.w.includes(k),tm=id=>on()&&A.tm.includes(id);
const later=(t,f)=>A.q.push({t,f}),foes=(o,r)=>upFoes().filter(f=>dist(f,o)<r+(f.boss?.4:0));
/* 推開算我推的（撞牆傷害、協力武學才會算到我） */
const shov_=(f,a,v)=>{const E=ENV.E,o=E.src;E.src='me';try{push(f,a,v)}finally{E.src=o}};
/* 對一個敵人：傷害、架勢、推開 */
function zap(f,v,po=0){if(!f||f.state==='dead'||f.hp<=0)return;f.mine=clock;if(po)poise(f,po);if(v>0)RUN.one('hu',f,v*sc())}
function blast(o,r,v,po,pu,c,skip){fx('s',o.x,o.y,r,0,c);for(const f of foes(o,r)){if(f===skip)continue;zap(f,v,po);if(pu&&f.state!=='dead')shov_(f,dist(f,o)>.1?ang(o,f):p.f,pu)}}

/* ---------- 特效，也送給隊友看 ---------- */
const bolts=[];
function bolt(x,y,x2,y2,c,up){const S=V3&&V3.raw&&V3.raw.scene;if(!S||bolts.length>24)return;const n=7,P=[];let a=[x,up?7:1.3,y];for(let i=1;i<=n;i++){const k=i/n,j=i<n?.28:0,b=[x+(x2-x)*k+rnd(-j,j),(up?7-5.9*k:1.3)+rnd(-j,j),y+(y2-y)*k+rnd(-j,j)];P.push(...a,...b);a=b}
  const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const G=new THREE.Group();for(const[o,q]of[[0,'#ffffff'],[.03,c],[-.03,c],[.06,c]]){const m=new THREE.LineSegments(g_,new THREE.LineBasicMaterial({color:q,transparent:true,fog:false}));m.position.set(o,o,-o);G.add(m)}S.add(G);bolts.push({G,g:g_,t:.2,S})}
function fxDo(t,x,y,a,b,c){if(t==='s')V3.shock(x,y,a,c);else if(t==='b'){bolt(x,y,a,b,c);V3.star3({x:a,u:1.2,y:b},.9,.14)}else if(t==='l'){bolt(a,b,a,b,c,1);V3.star3({x:a,u:1.1,y:b},1.3,.18);V3.shock(a,b,1.1,c)}else if(t==='c')V3.slash(x,y,a,b)}
function fx(t,x,y,a=0,b=0,c='#ffffff'){fxDo(t,x,y,a,b,c);Net.send({k:'ta',t,x:R2(x),y:R2(y),a:R2(a),b:R2(b),c})}
const zapSnd=()=>{tone(1800,140,.16,.28,'sawtooth');hiss(5200,900,.2,.4,.8)};
{const e0=coopEvent;coopEvent=function(id,q){if(!q||q.k!=='ta')return e0(id,q);if(!on())return;const c=/^#[0-9a-f]{6}$/i.test(q.c)?q.c:'#ffffff';fxDo(String(q.t),num(q.x,-15,15),num(q.y,-15,15),num(q.a,-15,15),num(q.b,-15,15),c)}}

/* ---------- 拿到、覺醒、淬鍊 ---------- */
function hold(){const K=cur();if(K&&p.w!==K.b&&alive()){wield(K.b);p.am[K.b]=undefined}}
function setArm(id){if(!ARM[id])return;Object.assign(A,{id,w:'',n:0,ck:[],lk:[],lt:0});A.mk.clear();A.st.clear();hold();sfx.pick('w');say('得到神兵 '+ARM[id].n,ARM[id].c,0,120);sendCoop()}
const armOpt=(id,o={})=>{const K=ARM[id];return{n:K.n,d:K.d,w:K.w,c:K.c,tag:WPN[K.b].nm,f:()=>setArm(id),...o}};
const poolA=()=>AID.filter(id=>id!==A.id&&(!LOCK[id]||META.has('a_'+id)));
/* 三把裡保證一把是你現在拿的武器種類（有的話） */
function draw3(){const L=poolA().sort(()=>Math.random()-.5),m=L.findIndex(id=>ARM[id].b===p.w);if(m>2)L.unshift(...L.splice(m,1));return L.slice(0,3).sort(()=>Math.random()-.5)}
function newDlg(){const o=draw3().map(id=>armOpt(id,A.w?{w:'要重新覺醒'}:{}));
  if(A.w.length===1&&coop.wave>=30){const k=A.w==='A'?'B':'A',K=cur();o.splice(2,1,{n:K[k][0],d:K[k][1],c:K.c,tag:'雙覺醒',f:()=>wake(k)})}
  o.push({n:A.id?'留著'+cur().n:'不拿，換 15 銀兩',d:'',c:STEEL,small:1,f:()=>{if(!A.id)silver(15)}});return{t:A.id?'換一把神兵？':'選一把神兵',o,auto(){(A.id?o.at(-1):o[0]).f()}}}
const silver=n=>{const R=rm();R.ag=Math.max(0,(R.ag|0)+n);if(n>0)say('銀兩 +'+n,GOLD,0,120)};
function wake(k){A.w=[...new Set(A.w+k)].sort().join('');A.n=0;sfx.perfect();V3.shock(p.x,p.y,3,cur().c);say(cur().n+'覺醒：'+cur()[k][0],cur().c,0,120);sendCoop()}
function wakeDlg(){const K=cur(),o=['A','B'].map(k=>({n:K[k][0],d:K[k][1],c:K.c,tag:'覺醒',f:()=>wake(k)}));o.push({n:'換一把神兵',d:'',c:STEEL,small:1,f:()=>{rm().Q.splice(1,0,newDlg())}});return{t:K.n+'覺醒',o,auto(){o[0].f()}}}
function addT(id){A.tm.push(id);sfx.pick('w');say('武器淬上'+TMP[id].n,TMP[id].c,0,120);sendCoop()}
function temperDlg(t='淬鍊武器'){const L=TID.filter(id=>!A.tm.includes(id)).sort(()=>Math.random()-.5).slice(0,3),o=L.map(id=>({n:TMP[id].n,d:TMP[id].d,w:TMP[id].w,c:TMP[id].c,tag:'淬鍊',f:()=>{if(A.tm.length<2)return addT(id);
    const D={t:'最多兩種，換掉哪一種',o:A.tm.map((x,i)=>({n:TMP[x].n,d:TMP[x].d,c:TMP[x].c,tag:'換掉',f:()=>{A.tm.splice(i,1);addT(id)}})),auto(){}};D.o.push({n:'不換了',d:'',c:STEEL,small:1,f(){}});rm().Q.splice(1,0,D)}}));
  o.push({n:'不淬，換 10 銀兩',d:'',c:STEEL,small:1,f:()=>silver(10)});return{t,o,auto(){A.tm.length<2?o[0].f():o.at(-1).f()}}}
/* 階段：插在原本的獎勵和選路之間 */
H.build.arms=()=>[A.id&&!A.w?wakeDlg():newDlg()];
H.build.forge=()=>[temperDlg()];
{const n0=H.next;H.next=G=>{const R=rm(),n=coop.wave;
  if((G.k==='pick'||G.k==='room')&&n%10===3&&R.arN!==n){R.arN=n;R.arG=G;RUN.open('arms');return true}
  if(G.k==='pick'&&n&&n%10===0&&R.foN!==n){R.foN=n;R.arG=G;RUN.open('forge');return true}
  if(G.k==='start'&&n>=10&&!R.arS){R.arS=1;R.arG=G;RUN.open('arms');return true}
  if(G.k==='arms'||G.k==='forge')G=R.arG||{k:'pick',n};return n0(G)}}
{const b0=H.begin;H.begin=()=>{b0&&b0();A=fresh()}}
H.extra=s=>on()&&A.id&&cur().s===s?1:0;
H.tagOf=C=>{const id=C===rm().cards?A.id:(mates().find(m=>m.rn&&m.rn.c===C)||{}).ar?.id;return ARM[id]?ARM[id].n+'・':''};
for(const id in LOCK)META.ALL.push({id:'a_'+id,n:'神兵 '+ARM[id].n,d:WPN[ARM[id].b].nm+'，'+ARM[id].d,c:LOCK[id],g:'兵'});META.load();
{const p0=phase;phase=function(ph){p0(ph);if(!on())return;A.q=[];A.ck=[];A.lk=[];A.lt=0;A.mk.clear();A.st.clear();A.hit=clock;if(ph==='fight')hold()}}

/* ---------- 封包 ---------- */
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&on()&&A.id)d.g.me.ar=[AID.indexOf(A.id),act_()?1:0,['','A','B','AB'].indexOf(A.w)];return s0.call(this,d)}}
{const r0=readCoop;readCoop=function(id,raw,s){const o=r0(id,raw,s),a=raw&&raw.me&&raw.me.ar;if(o&&Array.isArray(a)&&AID[a[0]])o.me.ar={id:AID[a[0]],on:a[1]?1:0,w:num(a[2],0,3)|0};return o}}

/* 淬鍊種類給隊友看：me.gt 放編號，最多兩個 */
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&on()&&A.tm.length)d.g.me.gt=A.tm.slice(0,2).map(k=>TID.indexOf(k));return s0.call(this,d)}}
{const r0=readCoop;readCoop=function(id,raw,s){const o=r0(id,raw,s),a=raw&&raw.me&&raw.me.gt;if(o&&Array.isArray(a))o.me.gt=a.slice(0,2).map(i=>TID[i]).filter(Boolean);return o}}

/* ---------- 每一步 ---------- */
function charge(n=1){const m=A.id==='yan'&&wk('A')?4:A.id==='bud'&&wk('B')?4:cur().mx,b=A.n;A.n=Math.min(m,A.n+n);if(A.n>b&&A.n>=m)sfx.ok()}
const cap=()=>A.id==='yan'&&wk('A')?4:A.id==='bud'&&wk('B')?4:cur()?cur().mx:0;
{const s0=stepCoop;stepCoop=function(dt){const c=coop;s0(dt);if(coop!==c||!on())return;for(const q of A.q)q.t-=dt;const D=A.q.filter(q=>q.t<=0);A.q=A.q.filter(q=>q.t>0);for(const q of D)q.f();if(c.ph!=='fight'||c.over||!alive())return;
  for(const k of A.ck)k.t-=dt;A.ck=A.ck.filter(k=>k.t>0);if(act_('duan')&&A.n!==A.ck.length)A.n=A.ck.length;
  if(A.lt>0&&(A.lt-=dt)<=0)A.lk=[];
  if(A.mk.size)for(const id of A.mk.keys()){const f=c.ents.get(id);if(!f||f.state==='dead')A.mk.delete(id)}
  if(act_('gui')&&p.state==='block'&&p.t>.32&&A.mk.size)sheath(1);
  if(act_('yin')&&clock-A.hit>6&&upFoes().length&&p.hp>p.max*.25&&c.inv<=0)p.hp-=p.max*.012*dt;
  if(tm('jie')){if(p.run){A.run+=dt;if(A.run>.5)A.rt=clock}else if(p.state!=='wind')A.run=0;if(A.ds>0){A.ds-=dt;const T=c.ents.get(p.tg);if(!T||dist(T,p)>1.7){p.x+=Math.cos(p.f)*12*dt;p.y+=Math.sin(p.f)*12*dt}}}}}

/* ---------- 神兵的動作 ---------- */
function thunder(f){const n=A.n;A.n=0;zapSnd();const L=[f,...foes(f,5).filter(o=>o!==f).sort((a,b)=>dist(a,f)-dist(b,f))];let from=p;for(let i=0;i<n;i++){const o=L[i%L.length];if(!o)break;fx('b',from.x,from.y,o.x,o.y,ARM.lei.c);zap(o,13,14);if(wk('A')){const j=foes(o,4).filter(q=>q!==o&&!L.slice(0,n).includes(q))[0]||L[(i+1)%L.length];if(j&&j!==o){fx('b',o.x,o.y,j.x,j.y,ARM.lei.c);zap(j,8,8)}}}say('落雷！',ARM.lei.c,0,30)}
function sheath(k){let n=0;for(const[id,v]of A.mk){const f=coop.ents.get(id);if(!f||f.state==='dead')continue;n++;fx('c',f.x-Math.cos(p.f)*1.3,f.y-Math.sin(p.f)*1.3,p.f+rnd(-.5,.5),2.6);zap(f,0,wk('A')?28:0);RUN.one('hu',f,v*k)}A.mk.clear();if(n){sfx.eswing();sfx.perfect();slow=Math.max(slow,.14);shake=5;say('歸鞘！',ARM.gui.c,0,30)}}
function crack(x,y){A.ck.push({x,y,t:20,i:++A.at});V3.dust(x,y,8,1.3);if(A.ck.length<3)return;const L=A.ck;A.ck=[];A.n=0;sfx.quake();shake=8;say('裂縫炸開！',ARM.duan.c,0,30);const go=()=>{for(const k of L)blast(k,2.6,12,24,.7,ARM.duan.c)};go();if(wk('A'))later(.55,()=>{sfx.quake();go()})}
function wave_(f){const n=A.n;A.n=0;sfx.quake();shake=6;fx('c',p.x,p.y,p.f,4.4);fx('s',p.x+Math.cos(p.f)*1.6,p.y+Math.sin(p.f)*1.6,2.4,0,ARM.zsh.c);for(const o of foes(p,4.3))if(off(p,o)<.8){zap(o,5*n,12*n);if(o.state!=='dead')shov_(o,ang(p,o),.6+.35*n)}say('震山！',ARM.zsh.c,0,30)}
function pulse(){A.n=0;const a=wk('A');sfx.quake();shake=6;blast(p,a?3.1:2.7,9,24,a?2.2:.9,ARM.bud.c);say(a?'寸勁！':'震波！',ARM.bud.c,0,30)}
function star(f){const n=Math.min(3,(A.st.get(f.id)||0)+1),b=A.st.get(f.id)||0;A.st.set(f.id,n);sfx.tick();if(n===3&&b<3&&wk('B')){let i=0;for(const[id,m]of A.st){const o=coop.ents.get(id);if(o&&o!==f&&o.state!=='dead')later(.12*++i,()=>{if(o.state!=='dead'){fx('l',o.x,o.y,o.x,o.y,ARM.xing.c);zap(o,9,8)}})}}}
function starGo(f){const n=A.st.get(f.id)|0;if(!n)return;A.st.delete(f.id);fx('s',f.x,f.y,1.2+.3*n,0,ARM.xing.c);V3.spark({x:f.x,u:1.2,y:f.y},10*n,1.2);sfx.perfect();zap(f,9*n,13*n);say(n+' 星引爆！',ARM.xing.c,0,30)}
function lock_(f){const L=[f,...foes(f,5).filter(o=>o!==f).sort((a,b)=>dist(a,f)-dist(b,f))].slice(0,wk('A')?3:2);A.lk=L.map(o=>o.id);A.lt=8;if(L.length>1){sfx.chain();for(const o of L.slice(1))V3.chain(f.x,f.y,o.x,o.y);say('鎖住 '+L.length+' 個人',ARM.suo.c,0,30)}}

/* 砍中 */
{const w0=power;power=function(f){return w0(f)*(on()?mul:1)}}
{const h0=hitFoe;hitFoe=function(f,dir,k){if(!on()||f.pl)return h0(f,dir,k);const blade=!p.shotHit&&dir!=='S',st=p.state==='strike',D=dist(f,p),dm0=stat.dmg,cl=p.cl,armed=act_(),bl0=f.rb>0||!!f.bl,arm0=f.owner===Net.me&&tm('sui')?GEAR.filter(g=>f.arm[g]>0):null;let sweet=0;mul=1;
  if(armed&&blade){if(A.id==='gui')mul=.6;else if(A.id==='long'&&dir==='T'){sweet=D>=1.85||wk('B')&&clock-A.ev<.9;mul=sweet?1.6:D<1.45?.65:1}}if(tm('jie')&&st&&clock-A.rt<.45)mul*=1.3;
  let r;try{r=h0(f,dir,k)}finally{mul=1}
  if(!r||p.cl===clock&&p.cl!==cl)return r;const d=Math.max(0,stat.dmg-dm0),live=f.state!=='dead'&&f.hp>0;A.hit=clock;
  if(armed)switch(A.id){
    case'lei':if(blade&&A.n)thunder(f);break;
    case'yan':if(blade&&A.n&&live){A.n--;const a=f.f;later(.2,()=>{if(f.state==='dead')return;fx('c',f.x-Math.cos(a)*1.4,f.y-Math.sin(a)*1.4,a,2.4);V3.smoke(f.x-Math.cos(a),f.y-Math.sin(a),.35);sfx.swing('dul',f);zap(f,0,12);RUN.one('hu',f,d*.8+6*sc())})}break;
    case'duan':if(blade&&clock-(A.ckT||-9)>.3){A.ckT=clock;crack(f.x,f.y)}break;
    case'long':if(sweet){zap(f,0,14);V3.star3({x:f.x,u:1.3,y:f.y},1.1,.16);say('槍尖！',ARM.long.c,0,30);if(wk('A')&&clock-(A.py||-9)>.3){A.py=clock;fx('c',p.x,p.y,p.f,6);for(const o of foes(p,6.2))if(o!==f&&off(p,o)<.24&&dist(o,p)>D-.3){zap(o,0,12);RUN.one('hu',o,d*.8)}}}break;
    case'xing':if(p.shotHit&&live)star(f);else if(blade)starGo(f);break;
    case'yin':if(blade){if(bl0){const v=p.max*.03;if(p.hp>=p.max-1&&wk('A')){charge();if(A.n>=5){A.n=0;sfx.eswing();blast(p,4,11,16,.5,ARM.yin.c);RUN.area('bl',p,4,2);say('血月！',ARM.yin.c,0,30)}}else p.hp=Math.min(p.max,p.hp+v)}if(live)RUN.one('bl',f,1)}break;
    case'gui':if(blade&&d>0&&live)A.mk.set(f.id,Math.min(140*sc(),(A.mk.get(f.id)||0)+d*1.5));break;
    case'suo':if(blade){if(A.lk.includes(f.id)&&A.lt>0&&d>0)for(const id of A.lk){const o=coop.ents.get(id);if(o&&o!==f&&o.state!=='dead'){fx('b',f.x,f.y,o.x,o.y,ARM.suo.c);RUN.one('hu',o,d*.6);zap(o,0,6)}}if(dir==='T'&&st&&live)lock_(f)}break;
    case'bud':if(blade){charge();if(A.n>=cap())pulse()}}
  if(blade){
    if(tm('hui')&&st&&++A.hn>=4){A.hn=0;const a=p.f;later(.24,()=>{if(f.state==='dead')return;fx('c',f.x-Math.cos(a)*1.3,f.y-Math.sin(a)*1.3,a,2.6);sfx.swing(p.w);RUN.one('hu',f,d*.8+4*sc())})}
    if(tm('gou')&&st&&dir!=='T'&&live&&!f.boss&&dist(f,p)>1.5)shov_(f,ang(f,p),.6);
    if(arm0&&arm0.some(g=>!(f.arm[g]>0))){V3.spark({x:f.x,u:1.2,y:f.y},20,1.4);for(const o of foes(f,2.6))if(o!==f){zap(o,8,10);RUN.one('bl',o,1)}}
    if(tm('sho')&&!f.boss&&f.state!=='dead'&&f.hp>0&&f.hp<f.max*.16){say('收割！',TMP.sho.c,0,30);gain(.3);RUN.one('ki',f)}}
  return r}}
/* 揮出去的那一下：盾的震山、裂地、奔跑後飛撲 */
{const s0=swing;swing=function(n2){const T=p.adir==='T';s0(n2);if(!on()||n2||p.shot)return;if(act_('zsh')&&T&&A.n>1)wave_();
  if(tm('lie')&&T){p.st=Math.max(0,p.st-6);fx('c',p.x,p.y,p.f,5);const hit=p.tg;for(const o of foes(p,5.2))if(off(p,o)<.26&&dist(o,p)>2)zap(o,9,14)}}}
{const a0=startAtk;startAtk=function(t){a0(t);if(tm('jie')&&p.state==='wind'&&clock-A.rt<.5)A.jw=1}}
{const s0=set;set=function(f,s,d){const w=f===p&&s==='strike'&&p.state==='wind';const r=s0(f,s,d);if(w&&A.jw){A.jw=0;if(tm('jie')&&!p.shot){A.rt=clock;A.ds=.17;V3.dust(p.x,p.y,8,1.3);sfx.dodge()}}return r}}
/* 彈刀、格擋、挨打 */
function parry_(f){if(!act_())return;if(A.id==='lei'){if(A.n>=3&&wk('B')){A.n=0;zapSnd();for(const o of foes(p,4.2)){fx('l',o.x,o.y,o.x,o.y,ARM.lei.c);zap(o,14,26)}say('驚蟄！',ARM.lei.c,0,30)}else charge()}else if(A.id==='zsh')charge(wk('A')?4:1);else if(A.id==='gui'&&wk('B')&&A.mk.size)sheath(2)}
{const h0=hitP;hitP=function(f){if(!act_())return h0(f);const pf=stat.perfect,tk=stat.taken,b=p.state==='block';h0(f);if(!alive())return;
  if(stat.perfect>pf)parry_(f);
  else if(b&&!f.whiff&&stat.taken===tk&&A.id==='zsh'&&coop.inv<=0)charge()}}
{const t0=take;take=function(v,a,by){if(act_()&&v>0){if(A.id==='bud'){A.n=0;if(wk('B'))v*=1.2}else if(A.id==='zsh')A.n>>=1}return t0(v,a,by)}}
{const s0=spend;spend=function(f,c){if(f===p&&p.state==='block'&&act_('zsh')&&wk('B')&&A.n>=4)c=0;return s0(f,c)}}
{const d0=dodgeBtn;dodgeBtn=function(){const s=p.state;d0();if(on()&&p.state!==s&&(p.state==='dodge'||p.state==='roll'))A.ev=clock}}
{const e0=evaded;evaded=function(){e0();if(!act_('yan')||clock-(A.et||-9)<.45)return;A.et=clock;charge(cap());if(wk('B')){const f=foes(p,3.6).filter(f=>f.state==='strike'||f.state==='wind'||f.hv).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(f){V3.smoke(p.x,p.y,.4);const a=f.f+Math.PI,o={x:f.x+1.25*Math.cos(a),y:f.y+1.25*Math.sin(a),K:'s'};MAP.solve(o);inField(o,FIELD-.2);p.x=o.x;p.y=o.y;p.vx=p.vy=0;p.dx=p.dy=0;p.f=ang(p,f);coop.inv=Math.max(coop.inv,.15)}}}}
{const c0=clash;clash=function(f){const r=c0(f);if(tm('gon'))blast(p,2.8,4,22,.9,TMP.gon.c,f);return r}}
{const e0=execDm;execDm=function(f,dm,so){if(tm('tan'))silver(3);return e0(f,dm,so)}}
{const k0=ENV.harm;if(k0){/* 借山：撞上東西的敵人留一道裂縫。撞擊都從 partE 進來（quiet、sv＝-1） */const q0=partE;partE=function(f,k,dm,quiet,sv){const cr=on()&&quiet&&sv===-1&&act_('duan')&&wk('B')&&f.kb==='me'&&Math.hypot(f.kx||0,f.ky||0)>2.5&&!(f.ckT>clock);q0(f,k,dm,quiet,sv);if(cr){f.ckT=clock+.8;later(.05,()=>crack(f.x,f.y))}}}}
{const d0=foeDown;foeDown=function(f){d0(f);if(!on()||f.ally)return;const mine_=clock-(f.mine||-99)<8;
  if(A.st.has(f.id)){const n=A.st.get(f.id);A.st.delete(f.id);if(act_('xing')&&wk('A')){const o=foes(f,5).filter(o=>o!==f).sort((a,b)=>dist(a,f)-dist(b,f))[0];if(o){A.st.set(o.id,Math.min(3,(A.st.get(o.id)|0)+n));fx('b',f.x,f.y,o.x,o.y,ARM.xing.c)}}}
  if(act_('suo')&&A.lk.includes(f.id)&&A.lt>0){A.lk=A.lk.filter(i=>i!==f.id);if(wk('B')){for(const id of A.lk){const o=coop.ents.get(id);if(o&&o.state!=='dead')zap(o,0,o.boss?45:80)}A.lk=[]}}
  if(mine_&&act_('yin')&&wk('B')&&(f.rb>0||f.bl)&&alive()){gain(1);say('收魂！鬥志 +1',ARM.yin.c,0,120)}}}

/* ---------- 畫面 ---------- */
{const h0=hud;hud=function(){h0();if(!on()||scene!=='fight'||endT)return;const rows=Math.ceil(Object.keys(rm().cards).length/8);let y=76+rows*17;
  if(A.id&&!H.side){const K=cur(),a=act_(),m=cap();text(K.n+[...A.w].map(k=>'・'+K[k][0]).join('')+(a?'':'（放下了）'),W-8,y,a?K.c:STEEL,1,2);y+=17;if(a&&m){for(let i=0;i<m;i++){const x=W-14-(m-1-i)*11;rect(x-4,y,9,9,INK);rect(x-3,y+1,7,7,i<A.n?(A.n>=m&&(clock*8|0)%2?'#ffffff':K.c):'#4a4260')}y+=14}}
  if(A.tm.length&&!H.side){text(A.tm.map(t=>TMP[t].n).join('　'),W-8,y,PAPER,1,2)}
  for(const f of upFoes()){const n=A.st.get(f.id)|0,m=A.mk.get(f.id);if(!n&&!m&&!(A.lt>0&&A.lk.length>1&&A.lk.includes(f.id)))continue;const q=at(f,f.hg);if(q.x<0||q.x>W)continue;const Y=clamp(q.y,40,H-60)-11|0;for(let i=0;i<n;i++)rect(q.x-7+i*5|0,Y,4,4,ARM.xing.c);if(m){const w=Math.min(28,4+m/f.max*60);rect(q.x-w/2|0,Y,w|0,3,f.hp<=m?'#ff4a32':'#ffffff')}if(A.lk.includes(f.id)&&A.lt>0){rect(q.x-4|0,Y-1,8,5,INK);rect(q.x-3|0,Y,6,3,ARM.suo.c)}}}}
if(V3&&V3.raw){const r0=V3.render;V3.render=function(L,cm,dt){for(const b of bolts){b.t-=dt;const v=Math.max(0,b.t*5);for(const m of b.G.children)m.material.opacity=v;if(b.t<=0){b.S.remove(b.G);b.g.dispose();for(const m of b.G.children)m.material.dispose()}}for(let i=bolts.length;i--;)if(bolts[i].t<=0)bolts.splice(i,1);
  if(on()&&cm&&cm.rings){for(const k of A.ck)cm.rings.push(['ck'+k.i,k.x,k.y,.55,ARM.duan.c]);if(act_()&&alive())cm.rings.push(['arm',p.x,p.y,.5+(cap()&&A.n>=cap()?.06*Math.sin(clock*12):0),cur().c]);for(const m of mates())if(m.ar&&m.ar.on&&m.st!=='dead'){const v=coop.mp.get(m.id);if(v)cm.rings.push(['arm'+m.id,v.x,v.y,.5,ARM[m.ar.id].c])}}
  return r0(L,cm,dt)}}
return{parried:parry_,push:shov_,ARM,AID,TMP,TID,LOCK,setArm,wake,addT,newDlg,wakeDlg,temperDlg,cap,blast,zap,fx,silver,active:act_,get A(){return A},
  /* 給測試用 */
  t:{swing:()=>swing(),evaded:()=>evaded(),take:(...a)=>take(...a),clash:f=>clash(f),startAtk:t=>startAtk(t),set:(f,s,d)=>set(f,s,d),readCoop:(...a)=>readCoop(...a)}}})();
window.towerArms=ARMS;
