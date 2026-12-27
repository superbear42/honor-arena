/* ================= 爬塔的獎勵：節奏、三選一、多人同步 =================
   獨立模組，放在 LOCKON 之後、UI 之前，全部用「包住原本函式」的方式接上，不改原檔。
   每個包裝都先看 on()：不是爬塔就直接走原本的函式，其他模式不受影響。
   連線：房主決定「階段」（G），放在封包 w.r；每個人把自己的卡和「選好了沒」放在 me.rn。
   敵人身上的效果由負責那個敵人的電腦結算，事件是 {k:'rg',t:…}。 */
const RUN=(()=>{
const on=()=>!!coop&&coop.md===4&&!coop.prac&&!coop.box;
/* ---------- 卡片 ----------
   s 流派、r 稀有度（0 普通 1 稀有 2 傳說）、d 說明。流派 c 是有代價的，x 是合體（nd 兩個流派各要兩張） */
const SCH={p:['彈刀','彈','#ffe27a'],b:['流血','血','#ff5a4a'],f:['火焰','火','#ff9a3a'],h:['重擊','重','#c9a0ff'],e:['場景','場','#8fdc78'],c:['代價','危','#ff4a6a'],x:['合體','合','#7fe0ff']};
const RAR=[['普通','#b8c4dc'],['稀有','#6ab8ff'],['傳說','#ffb03a']];
const CARD={
  zhen:{n:'震退',s:'p',r:0,d:'彈刀震開周圍敵人'},
  huiq:{n:'回氣',s:'p',r:0,d:'彈刀回復體力和架勢'},
  yiya:{n:'以牙還牙',s:'p',r:1,d:'彈刀後下一刀擋不住'},
  daoq:{n:'刀氣',s:'p',r:2,d:'彈刀放出貫穿的飛刃'},
  fang:{n:'放血',s:'b',r:0,d:'砍中沒盔甲的部位會流血'},
  xing:{n:'血腥味',s:'b',r:0,d:'附近有人流血，體力回得快'},
  lies:{n:'裂傷',s:'b',r:1,d:'騙招和背刺造成大量流血'},
  xuer:{n:'血染',s:'b',r:2,d:'流血的敵人倒下，傳給周圍'},
  huob:{n:'火步',s:'f',r:0,d:'翻滾留下火焰，不傷自己人'},
  cuih:{n:'淬火',s:'f',r:0,d:'三連擊最後一刀會點火'},
  zhuo:{n:'灼心',s:'f',r:1,d:'著火的敵人更快破勢'},
  liao:{n:'燎原',s:'f',r:2,d:'著火的敵人倒下，引燃周圍'},
  chen:{n:'沉刀',s:'h',r:0,d:'按住再放的一刀大減架勢'},
  dugu:{n:'斷骨',s:'h',r:1,d:'破勢後下一擊必定斷肢'},
  beng:{n:'崩山',s:'h',r:1,d:'敵人破勢時，震倒旁邊的人'},
  yida:{n:'一刀兩斷',s:'h',r:2,d:'每層第一次處決直接擊殺'},
  manl:{n:'蠻力',s:'e',r:0,d:'把人撞得更遠'},
  zhua:{n:'撞傷',s:'e',r:0,d:'撞擊更痛，而且大減架勢'},
  jiao:{n:'腳夫',s:'e',r:1,d:'每層開始，身邊有木箱'},
  huoy:{n:'火藥師',s:'e',r:2,d:'每層送火藥桶，撞擊和爆炸會點火'},
  xuez:{n:'血債',s:'c',r:1,d:'傷害加三成',w:'格擋多耗一半體力'},
  qing:{n:'輕身',s:'c',r:1,d:'翻滾不耗體力',w:'不能穿護甲'},
  zhai:{n:'窄刃',s:'c',r:1,d:'彈刀直接破勢',w:'彈刀時間變短'},
  sido:{n:'死鬥',s:'c',r:2,d:'每層開始鬥志全滿',w:'過層不回血'},
  huhu:{n:'火花',s:'x',r:2,nd:'pf',d:'彈刀噴出火焰'},
  xure:{n:'血刃',s:'x',r:2,nd:'pb',d:'彈刀讓周圍敵人流血'},
  yinx:{n:'引血',s:'x',r:2,nd:'bh',d:'處決引爆所有流血'},
  feih:{n:'飛火',s:'x',r:2,nd:'fe',d:'著火的敵人撞到東西會爆開'},
  poch:{n:'破城',s:'x',r:2,nd:'he',d:'處決把人打飛，沿路撞倒'}};
const IDS=Object.keys(CARD),maxLv=id=>'cx'.includes(CARD[id].s)?1:2;
/* 獎勵節奏：第 2、7 層小獎勵，第 5 層大獎勵，BOSS 稀有獎勵 */
const ODDS={small:[70,27,3],big:[25,55,20],boss:[0,50,50]},KN={small:'獎勵',big:'大獎勵',boss:'BOSS 獎勵'};
const rewardOf=n=>({2:'small',5:'big',7:'small',0:'boss'})[n%10]||'';
const WAIT=30;
/* R：這一趟的資料。cards 我的卡、q 看到第幾個階段、done 選完第幾個、Q 還沒選的選單、G 房主的階段 */
const fresh=()=>({cards:{},q:0,done:0,Q:[],v:-1,G:null,z:[],cd:{},kl:0,held:0,at:0,ms:0});
let R=fresh(),fx=0;
const lv=id=>on()?R.cards[id]|0:0,mateRn=id=>{const s=Net.peers.get(id);return s&&s.g&&s.g.me&&s.g.me.rn};
/* 某個人（'me' 或玩家編號）的卡片等級 */
const lvOf=(who,id)=>!on()||!who?0:who==='me'||who===Net.me?R.cards[id]|0:(mateRn(who)?.c||{})[id]|0;
const count=(s,C=R.cards)=>Object.keys(C).filter(id=>CARD[id].s===s).length+(C===R.cards&&hooks.extra?hooks.extra(s):0);
const scale=()=>towerUp(Math.max(1,coop.wave)).hp;                  // 效果傷害跟著樓層的敵人血量長
function gainCard(id){if(!CARD[id])return;R.cards[id]=Math.min(maxLv(id),(R.cards[id]|0)+1);if(id==='qing'){p.ap=0}sendCoop()}
const upable=()=>Object.keys(R.cards).filter(id=>R.cards[id]<maxLv(id));

/* ---------- 抽卡 ---------- */
const hooks={own:'pbfhe',pool:()=>true,next:null,build:{},payload:null,room:null};    // 給第二、三批接的地方
const canGet=id=>{const K=CARD[id];return(R.cards[id]|0)<maxLv(id)&&hooks.pool(id)&&(!K.nd||[...K.nd].every(s=>count(s)>=2))};
function drawR(odds){let q=Math.random()*(odds[0]+odds[1]+odds[2]);for(let i=0;i<3;i++)if((q-=odds[i])<0)return i;return 2}
function offer(kind,only){const odds=ODDS[kind]||kind,out=[],own=hooks.own.split('').filter(s=>count(s)).sort((a,b)=>count(b)-count(a)),minR=odds[0]?0:1;
  const take_=ok=>{const r=drawR(odds),L=IDS.filter(id=>canGet(id)&&!out.includes(id)&&ok(id)&&(!only||only(id))&&!(CARD[id].s==='c'&&out.some(o=>CARD[o].s==='c')));if(!L.length)return false;
    const A=L.filter(id=>CARD[id].r===r),B=L.filter(id=>CARD[id].r>=minR);out.push(pick(A.length?A:B.length?B:L));return true};
  // 合體卡條件湊齊時優先給一張看得到的機會；其餘保證一張同流派、一張別的流派
  if(kind!=='small'&&yes(.6))take_(id=>CARD[id].s==='x');
  if(own.length&&out.length<3){const s=yes(.7)?own[0]:pick(own);take_(id=>CARD[id].s===s)}
  if(own.length&&out.length<3)take_(id=>!own.includes(CARD[id].s)&&CARD[id].s!=='x')||take_(id=>CARD[id].s!==own[0]);
  while(out.length<3&&take_(()=>true));return out.sort(()=>Math.random()-.5)}

/* ---------- 選單 ----------
   {t 標題, o 選項, auto 時間到做什麼}；選項 {n 名稱, d 說明, w 代價, c 顏色, g 一個字, tag 小字, no 不能選, stay 選完不關, f 效果} */
const cardOpt=(id,f)=>{const K=CARD[id],S=SCH[K.s],up=R.cards[id];return{id,n:K.n+(up?'・貳':''),d:K.d,w:K.w,c:S[2],g:S[1],tag:up?'升級':RAR[K.r][0],tc:up?JADE:RAR[K.r][1],s:K.s,f:f||(()=>gainCard(id))}};
function cardDlg(kind,title,only){const L=offer(kind,only);if(!L.length)return null;const o=L.map(id=>cardOpt(id)),boss=kind==='boss';
  if(boss)o.push({n:'跳過',d:upable().length?'隨機一張升到貳':'',c:STEEL,small:1,f:()=>{const U=upable();if(U.length){const id=pick(U);gainCard(id);say(CARD[id].n+' 升到貳',GOLD,0,120)}}});
  // 時間到：第一張沒有代價的
  return{t:title||KN[kind]||'獎勵',o,auto(){(o.find(q=>q.s&&q.s!=='c')||o[0]).f()}}}
function choose(i){const D=R.Q[0],o=D&&D.o[i];if(!o)return;if(o.no){sfx.no();return}o.f();sfx.pick('a');if(o.stay){if(D.re)D.re();return}if(R.Q[0]===D)R.Q.shift();R.at=clock_t,R.ms=performance.now();after()}
function after(){if(!R.Q.length&&R.done<R.q){R.done=R.q;sendCoop()}}
function finish(){while(R.Q.length){const D=R.Q.shift();D.auto&&D.auto()}after()}
/* 每個人收到新階段：準備自己的選單。選單在輪到時才抽卡，前一張選了什麼會影響後一張 */
function onStage(G){if(!G||G.q<=R.q)return;if(R.Q.length)finish();R.q=G.q;R.v=-1;R.S=G;const B=hooks.build[G.k]||build[G.k];R.Q=(B?B(G):[]).filter(Boolean);R.at=clock_t,R.ms=performance.now();if(R.Q.length)sfx.gong();after()}
const lazy=(kind,t)=>{let D=null;const get=()=>D||(D=cardDlg(kind,t)||{t:'',o:[{n:'繼續',d:'',c:STEEL,f(){}}],auto(){}});return{mk:()=>lazy(kind,t),get t(){return get().t},get o(){return get().o},auto(){get().auto()}}};
const build={
  pick:G=>{const k=rewardOf(G.n);return[k&&lazy(k),...Array(G.x|0).fill(0).map(()=>lazy([45,45,10],'精英獎勵'))]},
  start:G=>Array(G.x|0).fill(0).map((_,i)=>lazy('big','開局獎勵 '+(i+1)+' / '+G.x))};

/* ---------- 房主：開階段、等大家、往下走 ---------- */
function open(k,o={},t=WAIT){R.G={q:R.q+1,k,n:coop.wave,...o};R.wait=1;R.late=0;R.t0=clock;coop.t=t;onStage(R.G);sendCoop()}
function close(){R.wait=0;const G=R.G;if(hooks.next&&hooks.next(G))return;go()}
function go(){coop.t=Math.max(2,(R.rl||4.5)-(clock-(R.rest||0)))}
function hostRun(dt){if(!R.wait||coop.ph!=='rest'||coop.over)return;const M=mates(),all=R.done>=R.G.q&&M.every(m=>m.rn&&m.rn.q>=R.G.q);
  if(all)return close();
  if(!Net.on){coop.t=1;return}                                       // 單人不限時
  if(coop.t<=.3){coop.t=.3+dt;if((R.late+=dt)>1.2)close()}}
{const s0=startCoop;startCoop=function(prac){R=fresh();s0(prac);if(!on())return;hooks.begin&&hooks.begin();const x=towerTier(coop.wave+1);
  if(Net.state.host&&(x||hooks.startStage&&hooks.startStage()))open('start',{x},WAIT+10*Math.max(0,x-1))}}
{const p0=phase;phase=function(ph){if(!on())return p0(ph);const hp=p.hp,up=alive(),n=coop.wave;if(ph!=='rest')finish();p0(ph);if(!on())return;
  if(ph==='rest'&&n){R.rest=clock;R.rl=coop.t;R.z=[];if(up&&lv('sido')&&n%10)p.hp=Math.min(p.hp,hp);if(lv('qing'))p.ap=0;
    if(Net.state.host){if(rewardOf(n)||R.x)open('pick',{x:R.x|0},WAIT+(R.x&&rewardOf(n)?10:0));else if(hooks.next)hooks.next({k:'pick',n,q:R.q})}}
  if(ph==='fight'){R.kl=0;R.z=[];if(alive()&&lv('sido'))p.sp=3;
    const add=(K,m)=>{for(let i=0;i<m;i++){const a=rnd(0,6.28),x=clamp(p.x+1.3*Math.cos(a),-6*GS,6*GS),y=clamp(p.y+1.3*Math.sin(a),-6*GS,6*GS),id=(Net.me||'x').slice(-4)+'r'+coop.wave+K+i;ENV.addProp(K,x,y,id);Net.send({k:'en',t:'ad',i:id,K,x:R2(x),y:R2(y)})}};
    if(alive()){add(0,lv('jiao'));add(2,lv('huoy'))}}}}
{const s0=stepCoop;stepCoop=function(dt){const c=coop;if(on()){if(Net.state.host)hostRun(dt);if(R.Q.length&&Net.on&&c.ph==='rest'&&c.t<=.6)finish();pre(dt)}s0(dt);if(coop===c&&on())post(dt)}}

/* ---------- 封包 ---------- */
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&on()){d.g.me.rn={q:R.done,v:R.v,c:Object.entries(R.cards).map(([id,l])=>[IDS.indexOf(id),l]),...(hooks.payload?hooks.payload():0)};if(d.g.w&&R.G)d.g.w.r=R.G}return s0.call(this,d)}}
function okRn(a){if(!a||typeof a!=='object')return null;const c={};if(Array.isArray(a.c))for(const e of a.c.slice(0,IDS.length))if(Array.isArray(e)&&IDS[e[0]])c[IDS[e[0]]]=num(e[1],1,maxLv(IDS[e[0]]),1)|0;return{q:num(a.q,0,9999)|0,v:num(a.v,-1,9,-1)|0,b:num(a.b,0,1)|0,c}}
const okG=G=>G&&typeof G==='object'&&typeof G.k==='string'?{q:num(G.q,0,9999)|0,k:G.k.slice(0,6),n:num(G.n,0,TTOP)|0,x:num(G.x,0,4)|0,o:Array.isArray(G.o)?G.o.slice(0,4).map(v=>String(v).slice(0,2)):[],r:String(G.r||'').slice(0,2),e:num(G.e,0,20)|0}:null;
{const r0=readCoop;readCoop=function(id,raw,s){const o=r0(id,raw,s);if(o&&raw&&raw.me)o.me.rn=okRn(raw.me.rn);if(o&&on()&&raw&&s.host&&raw.w&&!Net.state.host)onStage(okG(raw.w.r));return o}}
{const e0=coopEvent;coopEvent=function(id,q){if(!q||q.k!=='rg'){if(q&&q.k==='poi'){fx++;try{return e0(id,q)}finally{fx--}}return e0(id,q)}
  if(!on())return;const f=typeof q.i==='string'&&coop.ents.get(q.i),x=num(q.x,-15,15),y=num(q.y,-15,15),v=num(q.v,0,200);
  if(q.t==='fz')fireZone(x,y,num(q.v,0,6),0);else if(q.t==='ar')areaDo(String(q.e),x,y,num(q.r,0,5),v,id);else if(f)oneDo(String(q.t),f,v,id)}}

/* ---------- 對敵人的效果 ---------- */
const burning=f=>f.bu>0||(ENV.E.fl.get(f.id)||0)>clock;
/* 流血在每台電腦都記（要顯示、要判斷），只有負責的人扣血。層數放 f.rb；f.bl 是職業招式原本的流血，不要共用 */
const bled=f=>f.rb>0||!!f.bl;
function oneDo(t,f,v,by){if(f.state==='dead'||f.ally)return;const own=f.owner===Net.me;
  if(t==='bl'){f.rb=Math.min(5,(f.rb||0)+v);f.rbL=4;if(!(f.rbT>0))f.rbT=.5;return}
  if(!own)return;
  if(t==='ig')ENV.ignite(f,Math.min(v,5));
  else if(t==='hu')hurt(f,v,by);
  else if(t==='cu')cutOff(f,v|0);
  else if(t==='ki'&&!f.boss)killFoe(f)}
function one(t,f,v=0){oneDo(t,f,v,'me');if(t==='bl'||f.owner!==Net.me)Net.send({k:'rg',t,i:f.id,v:R2(v)})}
function hurt(f,dm,by){fx++;ENV.harm(f,dm,ang(p,f),{by});fx--}
function areaDo(e,x,y,r,v,by){const o={x,y};for(const f of upFoes()){if(dist(o,f)>r+(f.boss?.4:0))continue;
    if(e==='bl')oneDo('bl',f,v,by);else if(e==='ig')oneDo('ig',f,v,by);
    else if(e==='px'){if(f.rb>0){const d=f.rb*v;f.rb=0;V3.blood({x:f.x,u:1.2,y:f.y},16);if(f.owner===Net.me)hurt(f,d,by)}}
    else if(e==='bo'&&f.owner===Net.me){ENV.ignite(f,2.2);hurt(f,v,by)}}
  if(e==='bo'){V3.shock(x,y,r,'#ff9a3a');V3.spark({x,u:.8,y},22,1.3);sfx.fire()}else V3.shock(x,y,r,e==='ig'?'#ff9a3a':'#ff4a3a')}
function area(e,o,r,v){areaDo(e,o.x,o.y,r,v,'me');Net.send({k:'rg',t:'ar',e,x:R2(o.x),y:R2(o.y),r,v:R2(v)})}
function shove(f,a,v,by='me'){const s=ENV.E.src;ENV.E.src=by;push(f,a,v);ENV.E.src=s}
/* 斷肢：v 是 CUTS 的編號。頭不砍（等於直接擊殺），改挑手腳 */
function cutOff(f,i){if(f.boss||f.hp<=0)return;const L=['l','r','tl','tr'].filter(k=>!(f.cut&CB[k]));if(!L.length)return;const k=L.includes(CUTS[i])?CUTS[i]:pick(L);if(f.arm[k]>0){f.arm[k]=0;V3.dropGear(f.id,k)}f.inj[k]=1;onCut(f,k,1)}
/* 火步的火：只燒敵人 */
function fireZone(x,y,t,mine_){R.z.push({x,y,t,m:mine_});if(R.z.length>18)R.z.shift()}

/* ---------- 每一步 ---------- */
function pre(dt){// 記住這一刀按住多久
  if(p.state==='wind')R.wt=p.t}
function post(dt){const c=coop,fight=c.ph==='fight'&&!c.over;
  for(const z of R.z)z.t-=dt;R.z=R.z.filter(z=>z.t>0);if(!fight)return;
  if(lv('qing'))p.ap=0;
  if(alive()&&lv('xing')&&upFoes().some(f=>bled(f)&&dist(f,p)<5))p.st=Math.min(maxSt(p),p.st+maxSt(p)*[0,.1,.17][lv('xing')]*dt);
  if(alive()&&lv('huob')&&p.state==='roll'&&(R.fz=(R.fz||0)-dt)<=0){R.fz=.15;const t=[0,2.4,4][lv('huob')];fireZone(p.x,p.y,t,1);Net.send({k:'rg',t:'fz',x:R2(p.x),y:R2(p.y),v:t})}
  for(const f of c.ents.values()){if(f.state==='dead'||f.ally)continue;const own=f.owner===Net.me;
    // 窄刃：只改自己電腦上的判定和提示，盾牌亮起的時間會一起變短，不會騙人
    if(own&&lv('zhai')&&!f.zr){f.zr=1;f.m={...f.m,win:f.m.win*.65}}
    if(own&&!(f.bu>0))for(const z of R.z)if(dist(f,z)<.8){ENV.ignite(f,1.8);if(z.m)f.mine=clock;break}
    if(f.rb>0){if((f.rbL-=dt)<=0){f.rb=0;continue}if((f.rbT-=dt)<=0){f.rbT=.5;V3.blood({x:f.x,u:1,y:f.y},3);if(own){f.hp-=.6*f.rb*scale();f.flash=.03;if(f.hp<=0)killFoe(f)}}}}}

/* ---------- 接到戰鬥 ---------- */
{const h0=hitP;hitP=function(f){if(!on())return h0(f);const b=stat.perfect;h0(f);if(stat.perfect>b&&alive())parried(f)}}
function parried(f){let l;const near=(r)=>upFoes().filter(o=>dist(o,p)<r+(o.boss?.4:0));
  if(l=lv('zhen')){const r=l>1?3.3:2.6;V3.shock(p.x,p.y,r,'#ffe27a');for(const o of near(r))shove(o,ang(p,o),l>1?1.3:.9)}
  if(l=lv('huiq')){p.st=Math.min(maxSt(p),p.st+maxSt(p)*(l>1?.4:.25));p.po=Math.max(0,(p.po||0)-(l>1?30:15))}
  if(lv('yiya'))R.sure=clock+2.2;
  if(l=lv('daoq'))shoot({k:PK['w_'+p.w]?'w_'+p.w:'knf',x:p.x,y:p.y,a:ang(p,f),own:1,dm:(l>1?26:16)*scale(),pc:9,o:{ch:.2},l:.7});
  if(lv('zhai')){if(f.boss)poise(f,40);else if(!(f.brk>0)&&f.state!=='dead')poise(f,400)}
  if(lv('huhu'))area('ig',p,2.8,2.2);
  if(lv('xure'))area('bl',p,2.8,2)}
{const h0=hitFoe;hitFoe=function(f,dir,k){if(!on()||f.pl)return h0(f,dir,k);
  const rear=off(f,p)>BACK,trick=p.feinted&&p.state==='strike',blade=!p.shotHit,pt=rear?SWAP[PART[dir]]||PART[dir]:PART[dir],bare=f.an||!(f.arm[pt]>0),fin=p.fin&&p.state==='strike'&&blade,long=p.state==='strike'&&p.type==='swing'&&R.wt>=.45,st=f.state;
  R.sureN=blade&&dir!=='S'&&R.sure>clock?lv('yiya'):0;R.ex=0;
  const swapS=R.sureN&&f.owner===Net.me&&(st==='ready'||st==='block');if(swapS)f.state='recover';
  const cl=p.cl;let r;try{r=h0(f,dir,k)}finally{if(swapS&&f.state==='recover')f.state=st;if(r&&R.sureN)R.sure=0;R.sureN=0}
  if(!r||dir==='S'||p.cl===clock&&p.cl!==cl)return r;
  let l;const ex=R.ex;R.ex=0;
  if(ex){if(lv('yinx'))area('px',f,9,4*scale());
    if(l=lv('yida'))if(f.boss){if(R.kl<l){R.kl++;poise(f,60)}}else if(R.kl<l&&f.state!=='dead'&&f.hp>0){R.kl++;say('一刀兩斷！','#ffb03a',0,30);one('ki',f)}
    if(f.state!=='dead'&&lv('dugu'))f.boss?poise(f,35):one('cu',f,CUTS.indexOf(pt)<0?1:CUTS.indexOf(pt));
    if(lv('poch'))shove(f,ang(p,f),2.4)}
  if(f.state==='dead')return r;
  if(blade){let n=bare?lv('fang'):0;if(l=lv('lies'))if(trick||rear)n=Math.max(1,n)*(l>1?3:2);if(n)one('bl',f,n);
    if(fin&&(l=lv('cuih')))one('ig',f,l>1?3.6:2.4);
    if(long&&(l=lv('chen')))poise(f,l>1?36:22)}
  return r}}
{const e0=execDm;execDm=function(f,dm,so){if(on())R.ex=1;return e0(f,dm,so)}}
{const w0=power;power=function(f){let m=w0(f);if(!on())return m;if(lv('xuez'))m*=1.3;if(R.sureN)m*=R.sureN>1?1.4:1.15;if(f.brk>0&&lv('dugu')>1)m*=1.25;return m}}
{const s0=spend;spend=function(f,c){return s0(f,f===p&&p.state==='block'&&lv('xuez')?c*1.5:c)}}
{const r0=rollGo;rollGo=function(dx,dy){const s=p.st,r=r0(dx,dy);if(lv('qing'))p.st=Math.min(maxSt(p),s+8);R.fz=0;return r}}
/* 灼心：在出手的人這邊加成，別人送來的架勢不重複加 */
{const q0=poise;poise=function(f,v){if(on()&&!fx&&f&&f!==p&&!f.pl&&v>0&&lv('zhuo')&&burning(f))v*=lv('zhuo')>1?1.8:1.45;return q0(f,v)}}
{const u0=push;push=function(o,a,v){if(on()&&o&&o!==p&&!o.pl&&v>=.45&&ENV.E.src==='me'&&lv('manl'))v*=lv('manl')>1?1.7:1.35;return u0(o,a,v)}}
/* 崩山：誰打到破勢，就看誰的卡 */
{const b0=breakE;breakE=function(f){b0(f);if(!on()||f.state==='dead')return;const l=lvOf(f.ang,'beng');if(!l||R.cd.beng>clock)return;R.cd.beng=clock+.8;const r=l>1?3.4:2.7;V3.shock(f.x,f.y,r,'#c9a0ff');sfx.quake(f);
  for(const o of upFoes())if(o!==f&&dist(o,f)<r){poise(o,l>1?35:20);shove(o,ang(f,o),.9,f.ang);if(o.owner===Net.me&&!o.boss&&!(o.brk>0)&&o.state!=='dead'){o.hv=0;o.feintAt=0;set(o,'stag',.7)}}}}
/* 場景造成的傷害都從 ENV.harm 進來（quiet、sv＝-1），在負責敵人的電腦上算，看造成的人有什麼卡 */
{const q0=partE;partE=function(f,k,dm,quiet,sv){if(!on()||fx||!quiet||sv!==-1)return q0(f,k,dm,quiet,sv);
  const crash=Math.hypot(f.kx||0,f.ky||0)>2.5&&f.kb,who=f.ang==='me'&&f.angT===clock?'me':crash&&f.kb,l=who?lvOf(who,'zhua'):0;if(l)dm*=l>1?2:1.5;q0(f,k,dm,quiet,sv);if(!who)return;
  if(crash&&lvOf(who,'feih')&&burning(f)&&!(f.fhT>clock)){f.fhT=clock+1;area('bo',f,2.4,14*scale())}
  if(f.state==='dead'||f.hp<=0)return;if(l)poise(f,l>1?30:18);if(lvOf(who,'huoy'))ENV.ignite(f,2.4)}}
{const d0=foeDown;foeDown=function(f){d0(f);if(!on()||f.ally||clock-(f.mine||-99)>8)return;let l;
  if((l=lv('xuer'))&&bled(f))area('bl',f,2.9,l>1?4:2);if((l=lv('liao'))&&burning(f))area('ig',f,2.9,l>1?3.6:2.2)}}

/* ---------- 輸入：選單開著時，數字鍵先給選單 ---------- */
const showing=()=>on()&&scene==='fight'&&!paused&&!coop.over&&R.Q.length>0;
addEventListener('keydown',e=>{const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(!m||!showing())return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat||performance.now()-R.ms<300)return;choose(+m[1]-1)},true);

/* ---------- 畫面 ---------- */
function wrapT(t,w){const L=[''];for(const ch of t){if(tw(L.at(-1)+ch)>w)L.push('');L[L.length-1]+=ch}return L}
const chip=(x,y,g_,c,l)=>{rect(x,y,15,15,INK);rect(x+1,y+1,13,13,c);text(g_,x+7,y+1,INK,1,1,'');if(l>1)rect(x+10,y+10,4,4,'#fff')};
function drawDlg(){const D=R.Q[0],big=D.o.filter(o=>!o.small),sm=D.o.filter(o=>o.small),n=big.length,gap=6,w=Math.min(150,((W-16)/n|0)-gap),h=72,x0=(W-(w+gap)*n+gap)/2|0,y=Math.max(84,H-92-h-(sm.length?20:0))|0,left=Net.on?Math.max(0,Math.ceil(coop.t)):0,a=Math.min(1,(clock_t-R.at)*5+.2);
  const t=D.t+(left?'　'+left:''),tl=tw(t)+22;panel(W/2-tl/2|0,y-21,tl,18,.9);text(t,W/2,y-19,left&&left<6?RED:GOLD,1,1);
  g.globalAlpha=a;big.forEach((o,i)=>{const x=x0+i*(w+gap),c=o.no?'#5a5470':o.c;panel(x,y,w,h,.93);rect(x+2,y,w-4,2,c);rect(x+2,y+h-2,w-4,2,c);if(o.s==='c'||o.s==='x'){rect(x,y+2,2,h-4,c);rect(x+w-2,y+2,2,h-4,c)}
    rect(x+5,y+6,14,15,c);text(D.o.indexOf(o)+1,x+12,y+7,INK,1,1,'');text(o.n,x+24,y+7,o.no?STEEL:c);if(o.tag)text(o.tag,x+w-6,y+7,o.tc||STEEL,1,2);
    const L=wrapT(o.d||'',w-14);L.slice(0,o.w||o.s?2:3).forEach((q,j)=>text(q,x+7,y+26+j*14,o.no?'#8d86a6':PAPER));if(o.w)text(o.w,x+7,y+h-17,'#ff7a8a');else if(o.s)text(SCH[o.s][0]+(o.s!=='x'&&count(o.s)?'　已有 '+count(o.s):''),x+7,y+h-17,c)});
  sm.forEach((o,i)=>{const s=(D.o.indexOf(o)+1)+' '+o.n+(o.d?'：'+o.d:''),ww=tw(s)+16,tot=sm.reduce((q,b)=>q+tw((D.o.indexOf(b)+1)+' '+b.n+(b.d?'：'+b.d:''))+22,-6);let x=W/2-tot/2;for(let j=0;j<i;j++)x+=tw((D.o.indexOf(sm[j])+1)+' '+sm[j].n+(sm[j].d?'：'+sm[j].d:''))+22;panel(x|0,y+h+4,ww,17,.9);text(s,x+8|0,y+h+5,o.no?'#8d86a6':o.c||PAPER)});
  g.globalAlpha=1}
/* 選單開著時先收起撿裝備的提示，免得疊在一起 */
{const o0=overhead;overhead=function(){if(!showing())return o0();const i=coop.nearI;coop.nearI=null;o0();coop.nearI=i}}
{const h0=hud;hud=function(){h0();if(!on()||scene!=='fight'||endT)return;const c=coop,rest=c.ph==='rest';
  // 我的卡：右上角一排小方塊
  const M=Object.keys(R.cards);if(!hooks.side)M.forEach((id,i)=>{const S=SCH[CARD[id].s];chip(W-23-(i%8)*17,57+(i/8|0)*17,S[1],S[2],R.cards[id])});
  for(const f of c.ents.values())if(f.rb>0&&f.state!=='dead'){const q=at(f,f.hg);if(q.x>0&&q.x<W)for(let i=0;i<Math.round(f.rb);i++)rect(q.x-12+i*5|0,clamp(q.y,40,H-60)-5|0,3,4,'#ff3a3a')}
  if(!rest||!R.S||!(R.wait||R.Q.length||R.S.k==='path'||R.done<R.q||mates().some(m=>m.rn&&m.rn.q<R.q)))return;
  const wait=mates().filter(m=>m.rn&&m.rn.q<R.q);
  mates().forEach((m,i)=>{if(m.rn){const no=m.rn.q<R.q;panel(122,12+i*31,no?46:32,17,.8);text(no?'選擇中':'好了',126,13+i*31,no?GOLD:JADE)}});
  if(!Net.on&&R.Q.length){panel(W-100,38,96,17,1);text('選好就上樓',W-8,39,PAPER,1,2)}
  if(R.Q.length){if(!wheel)(hooks.draw||drawDlg)()}else if(wait.length){const s='等 '+wait.map(m=>m.name).join('、')+'　'+Math.max(0,Math.ceil(c.t)),w=tw(s)+20;panel(W/2-w/2|0,H-150,w,18,.85);text(s,W/2,H-148,PAPER,1,1)}}}
/* 火步的火焰 */
if(V3&&V3.raw){const P=[];let G1,M1;const r0=V3.render;V3.render=function(L,cm,dt){const S=V3.raw.scene,Z=on()?R.z:[];if(S&&Z.length>P.length&&P.length<18){G1=G1||new THREE.ConeGeometry(.3,.75,5);M1=M1||new THREE.MeshBasicMaterial({color:'#ff8a2a',fog:false});while(P.length<Math.min(18,Z.length)){const m=new THREE.Mesh(G1,M1);S.add(m);P.push(m)}}
  P.forEach((m,i)=>{const z=Z[i];m.visible=!!z;if(z){const k=Math.min(1,z.t*2)*(.85+.25*Math.sin(clock_t*17+i*2));m.position.set(z.x,.36*k,z.y);m.scale.set(1,k,1)}});return r0(L,cm,dt)}}
return{on,parried,build,CARD,IDS,SCH,RAR,ODDS,rewardOf,hooks,offer,open,close,go,choose,finish,gainCard,cardDlg,cardOpt,lazy,upable,count,lv,lvOf,maxLv,scale,area,one,chip,wrapT,showing,get R(){return R},
  /* 給測試用 */
  t:{hitFoe:(...a)=>hitFoe(...a),power:f=>power(f),spend:(f,c)=>spend(f,c),rollGo:(x,y)=>rollGo(x,y),push:(f,a,v)=>shove(f,a,v),burning,phase:k=>phase(k),okRn,okG}}})();
window.towerRun=RUN;
