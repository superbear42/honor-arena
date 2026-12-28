/* ================= 教學關：一步一步做到才往下 =================
   放在 versus.js 之後、ui.js 之前。用練習場的場次（coop.prac），再加 coop.les＝1。
   每一課是一串步驟：t 提示（[ ] 裡是按鍵）、n 要做幾次、m 對手怎麼做、ev 做到了什麼就加一次，
   ok 每一格檢查、i 進這一步時的準備。教學固定用武士和武士刀，不會改到玩家選的職業。
   對手的做法 m：idle 不出手、atk 慢慢砍、guard 擋住你砍的方向、peril 紫光突刺、mix 三種輪流、real 真的打。 */
const LES=(()=>{
let S=null,uid=0;
const on=()=>!!S&&!!coop&&!!coop.les,E=ENV.E,done=i=>!!((SET.les|0)>>i&1),foe=()=>S.f[0];
const edge=()=>({x:(FIELD-1.1)*Math.cos(S.ea),y:(FIELD-1.1)*Math.sin(S.ea)}),SIT={guard:['他一直擋','[X] 破防，或舉刀後換方向'],atk:['他慢慢舉刀','[右鍵] 突刺打斷，或 [Q] 彈開'],peril:['紫光來了','[W]+[空白鍵] 往前閃']};
const L=[
 {nm:'走位',s:[
  {t:'[W][A][S][D] 走動',ok:d=>(S.v+=d)>4},
  {t:'按住 [Shift] 奔跑',ok:d=>p.run&&(S.v+=d)>6},
  {t:'[Tab] 鎖定他，鏡頭會跟著',ok:()=>!!coop.lock}]},
 {nm:'出刀',s:[
  {t:'[左鍵] 砍他',n:3,ev:'hit'},
  {t:'移動滑鼠，從三個方向砍',n:3,ev:'hit',if:e=>e.dir!=='T'&&!S.set.has(e.dir)&&S.set.add(e.dir)},
  {t:'連砍三下，第三下最重',ev:'hit',if:e=>e.fin&&!e.var},
  {t:'連砍途中按 [右鍵]，接變招',ev:'hit',if:e=>e.var===1},
  {t:'跑起來再按 [左鍵]，衝刺擊',pin:()=>S.pin,ev:'hit',if:e=>e.var===2}]},
 {nm:'格擋與閃避',s:[
  {t:'按住 [Q] 擋下他的刀',n:2,m:'atk',ev:'block'},
  {t:'[空白鍵] 閃步',m:'atk',ev:'dodge'},
  {t:'[空白鍵] 按兩下，用翻滾躲刀',m:'atk',ev:'roll'}]},
 {nm:'彈刀與處決',s:[
  {t:'盾牌亮起的瞬間按 [Q]',n:2,m:'atk',ev:'perfect'},
  {t:()=>foe()&&foe().brk>0?'破勢了！[左鍵] 處決':'連續彈刀，打滿他的架勢',m:'atk',po:1,ev:'exec'}]},
 {nm:'騙招',s:[
  {t:'他會擋住你砍的方向，砍砍看',n:2,m:'guard',ev:'guarded'},
  {t:'按住 [左鍵] 舉刀，換方向再放開',n:2,m:'guard',ev:'hit',if:e=>e.fe}]},
 {nm:'破防',s:[
  {t:'他舉著盾，[X] 肩撞破防',n:2,m:'guard',k:'k',ev:'bash'},
  {t:'撞開後，馬上砍一刀',m:'guard',k:'k',ev:'hit',if:e=>e.st==='stag'}]},
 {nm:'截擊',s:[
  {t:'他舉刀時，[右鍵] 突刺打斷',n:2,m:'atk',w:1.7,ev:'cut'}]},
 {nm:'識破',s:[
  {t:'紫光不能擋，[空白鍵] 閃開',m:'peril',ev:['roll','avoid','see']},
  {t:'[W]+[空白鍵] 往前閃，識破',n:2,m:'peril',ev:'see'}]},
 {nm:'招式與絕技',s:[
  {t:'砍中他，存滿一格鬥志',ok:()=>p.sp>=1,i:()=>{p.sp=0}},
  {t:'[E] 或 [C] 用招式，花一格',ev:'skill',i:()=>{p.cd={};p.sp=Math.max(1,p.sp)},tk:()=>{if(p.sp<1&&p.state==='ready')p.sp=1}},
  {t:'鬥志三格，[V] 放絕技',ev:'ult',i:()=>{p.cd={};p.sp=3},tk:()=>{if(p.state==='ready')p.sp=3}}]},
 {nm:'利用場地',s:[
  {t:'靠近木箱，[X] 丟他',ev:'toss',prop:0,pin:()=>S.pin},
  {t:'砍火藥桶，打飛到他身上',ev:'boom',prop:2,pin:()=>S.pin},
  {t:'[X] 肩撞，把他撞上圍欄',ev:'wall',pin:edge}]},
 {nm:'看招出招',s:[
  {t:()=>SIT[S.sit][0],h:()=>SIT[S.sit][1],n:4,m:'mix',ev:'mix'}]},
 {nm:'以一打三',s:[
  {t:()=>S.t%12<7?'先拉開，再一次打一個':'紅箭頭：看不到的敵人要出刀了',n:3,m:'real',ks:['s','n','d'],dm:.45,hp:.6,ev:'kill'}]},
 {nm:'單挑',s:[
  {t:()=>foe()&&foe().brk>0?'破勢了，處決他':'用學到的打倒他',m:'real',ks:['s'],df:1,dm:.7,hp:1,duel:1,ev:'kill'}]}];
const BASE=4,base=()=>L.slice(0,BASE).every((_,i)=>done(i));   // 前四課必學，其餘進階
const st=()=>L[S.i].s[S.k],txt=v=>typeof v==='function'?v():v;

/* ---------- 開始、換步驟、結束 ---------- */
function start(i){i=clamp(i|0,0,L.length-1);const ch=SET.char;solo_('s');SET.char=ch;save();BOX.pn=BOX.w='';sub_='';
  S={i,k:0,n:0,t:0,v:0,ok:0,end:0,again:done(i),set:new Set(),f:[],ft:0,sit:'guard',pin:null,lt:-9,lk:0,was:''};startCoop(true);Object.assign(coop,{les:1,ctl:1,items:[],df:0,ph:'fight',wave:1});step(0);banner('第 '+(i+1)+' 課　'+L[i].nm)}
function step(k){S.k=k;S.n=S.t=S.v=S.ok=0;S.set.clear();E.props=[];const s=st(),old=S.k&&L[S.i].s[k-1]||{};coop.df=s.df||0;
  // 對手換人時才重新出場
  if(s.m==='real'||(s.k||'s')!==(old.k||'s')||!S.f.length)clear();
  S.ea=Math.atan2(p.y,p.x);if(s.pin){const a=Math.atan2(-p.y,-p.x);S.pin={x:p.x+4.6*Math.cos(a),y:p.y+4.6*Math.sin(a)};MAP.free(S.pin)}for(const f of S.f){f.po=0;f.lt=1;if(f.state==='wind'){f.hv=0;f.per=0;set(f,'ready',0)}}
  s.i&&s.i()}
function clear(){for(const f of S.f)coop.ents.delete(f.id);S.f=[];S.ft=0;coop.lock=null}
function count(e){if(S.ok||S.end)return;S.n++;sfx.tick();if(S.n>=(st().n||1)){S.ok=.9;sfx.ok()}}
function next(){if(S.k+1<L[S.i].s.length)return step(S.k+1);finish(1)}
function finish(real){const i=S.i;if(real){SET.les|=1<<i;if(base())SET.trained=1;save()}S.ok=0;S.end=real?2:.01;clear();E.props=[];if(real){banner('學會了　'+L[i].nm,i===BASE-1&&!S.again?'基本功都會了':i+1<L.length&&!S.again?'下一課：'+L[i+1].nm:'','#8fdc78');sfx.crowd()}}
function leave(){if(coop)endCoop();S=null;Net.close();paused=false;sub_='';scene='les';render()}
/* Enter 跳過這一步 */
function key(c){if(!on()||c!=='Enter')return false;if(!S.end){sfx.ui();S.ok=0;S.k+1<L[S.i].s.length?step(S.k+1):skip()}return true}
/* 必學做完先回選課頁，要不要學進階自己選 */
const more=()=>S.i+1<L.length&&S.i!==BASE-1;
function skip(){if(more())start(S.i+1);else leave()}
/* 發生了一件事：是這一步要的就算一次 */
function ev(k,e={}){if(!on()||S.ok||S.end)return;const s=st();if(s.ev==='mix'){const g=S.sit;if(g==='guard'?k==='bash'||k==='hit'&&e.fe:g==='atk'?k==='cut'||k==='perfect':k==='see'){count();S.sw=1.1}return}
  if([].concat(s.ev||[]).includes(k)&&(!s.if||s.if(e)))count()}

/* ---------- 對手 ---------- */
function mk(K,x,y,s){const f=mkFoe(K,'l'+(++uid),x,y);f.f=ang(f,p);f.lt=1;S.f.push(f);coop.ents.set(f.id,f);
  if(s.m==='real'){f.m={...f.m,dmg:f.m.dmg*s.dm};f.hp=f.max=f.vis=f.max*s.hp;if(s.duel){f.w=f.w0='kat';f.rr=0}return}
  f.le=1;f.w=f.w0=K==='k'?'sns':'kat';f.rr=0;f.scared=1;f.m={...f.m,wind:1.15,dmg:.25,feint:0,combo:0,def:0,win:.42,perf:0,react:.1}}
function spawn(){const s=st(),K=s.ks||[s.k||'s'],q=s.pin&&s.pin(),a0=Math.hypot(p.x,p.y)>3?Math.atan2(-p.y,-p.x):coop.cy;S.f=[];
  K.forEach((k,i)=>{const a=a0+(i-(K.length-1)/2)*.9,o=q?{...q}:{x:p.x+4*Math.cos(a),y:p.y+4*Math.sin(a)};MAP.free(o);mk(k,o.x,o.y,s)})}
const mode=()=>st().m==='mix'?S.sit:st().m||'idle';
function swingAt(f){const w=st().w||(S.sit==='atk'&&st().m==='mix'?1.6:1.15),per=mode()==='peril';f.lt=per?1.4:1;f.st=100;f.sq=null;
  if(per){VS.peril(f);f.dur=1.25;return}
  // 先離開 ready，才不會被場景互動改成推撞；倍率小於 .8 就不會變成連段
  f.state='recover';f.m.wind=w/.79;attackE(f,pick(['UL','UR','U','DL','DR']),0,.79);f.sq=null;f.feintAt=0}
{const s0=stepE;stepE=function(f,dt,M,q=p){if(!on()||!f.le)return s0(f,dt,M,q);const m=mode(),s=st();f.cool=.8;f.punish=0;f.mad=0;f.role='atk';
  if(f.brk>0&&!f.lb){f.lb=1;f.brk=f.dur=4}else if(!(f.brk>0))f.lb=0;
  if((m==='atk'||m==='peril')&&f.state==='ready'&&!S.ok&&!S.end&&!ban&&(f.lt-=dt)<=0&&dist(f,p)<2.95&&off(f,p)<.4&&['ready','block','recover','emote'].includes(p.state))swingAt(f);
  s0(f,dt,M,q);if(m==='guard'&&f.state==='ready')f.gw=f.K==='k'?1:0;
  const P=s.pin&&s.pin();if(P&&f.state==='ready'&&Math.hypot(f.kx||0,f.ky||0)<.4){f.vx=f.vy=0;const D=Math.hypot(P.x-f.x,P.y-f.y),k=Math.min(1,2.6*dt/(D||1));f.x+=(P.x-f.x)*k;f.y+=(P.y-f.y)*k}}}
{const h0=onCut;onCut=function(f,k,w){if(!f.le)h0(f,k,w)}}

/* ---------- 記下玩家做了什麼 ---------- */
{const h0=hitFoe;hitFoe=function(f,dir,k){if(!on()||!f.le)return h0(f,dir,k);const e={dir,fe:p.feinted&&p.state==='strike',fin:p.fin,st:f.state,var:p.state!=='strike'?0:p.fm===FEEL2[p.w]?.[0]?1:p.fm===FEEL2[p.w]?.[1]?2:0},g=mode()==='guard'&&f.state!=='stag'&&!(f.brk>0);
  if(g&&dir!=='S'){f.gw=e.fe?0:1;f.guard=e.fe?'':dir;f.see=1;f.st=100;f.po=0;f.m.def=e.fe?0:9;p.fast=false}else f.m.def=0;
  const cl=p.cl,r=h0(f,dir,k);f.m.def=0;if(p.cl!==cl)return r;
  if(!r){if(f.state==='block')ev('guarded')}else{if(dir==='S'&&f.state==='stag'&&!(f.brk>0))f.dur=Math.max(f.dur,2.4);   // 新手來得及追上去補刀
    ev(dir==='S'?'bash':'hit',e);if(dir==='T'&&e.st==='wind')ev('cut')}return r}}
{const h0=hitP;hitP=function(f){if(!on())return h0(f);const a=stat.perfect,b=stat.see|0,c=coop.prac.b,s=p.state;h0(f);
  if(stat.perfect>a)ev('perfect');else if((stat.see|0)>b)ev('see');else if(coop.prac.b>c)ev('block');else if(f.per&&f.whiff&&alive())ev(s==='roll'?'roll':s==='dodge'?'avoid':'')}}
{const e0=evaded;evaded=function(){const r=p.state==='roll';e0();if(r)ev('roll')}}
{const e0=execDm;execDm=function(...a){const r=e0(...a);ev('exec');return r}}
{const d0=foeDown;foeDown=function(f){d0(f);if(on()&&S.f.includes(f)&&!f.le)ev('kill')}}
{const p0=push;push=function(f,a,v){p0(f,a,v);if(on()&&f.le)f.lw=0}}
/* 倒下就原地站起來；實戰的課重打一次 */
{const d0=downMe;downMe=function(){if(!on())return d0();p.hp=p.max;p.ap=p.apm;for(const k in p.inj)p.inj[k]=0;p.bl=null;p.bu=p.po=p.brk=p.hn=0;inp.held=null;coop.inv=1.6;set(p,'stag',.7);sfx.brk();if(st().m==='real'){S.n=0;clear();say('再試一次','#ff9a5a',0,120)}}}
{const f0=free_;free_=()=>on()?false:f0()}

/* ---------- 每一格 ---------- */
{const p0=pracTick;pracTick=function(){if(!on())return p0();coop.ph='fight';coop.wave=1}}
function tick(dt){const s=st();S.t+=dt;coop.items.length=0;E.dropT=9;
  if(S.end){if((S.end-=dt)<=0){if(!S.again&&more())start(S.i+1);else leave()}return}
  if(S.ok){if((S.ok-=dt)<=0){S.ok=0;next()}return}
  // 對手：倒下一秒後補上新的
  if(S.f.every(f=>f.state==='dead')&&(S.ft-=dt)<=0){if(s.m==='real'&&S.f.length)S.n=0;for(const f of S.f)coop.ents.delete(f.id);spawn();S.ft=1}
  for(const f of S.f)if(f.le&&f.state!=='dead'){f.hp=Math.max(f.hp,f.max*.6);for(const k in f.inj)f.inj[k]=0;if(!s.po&&!(f.brk>0))f.po=0;
    if(f.kw&&f.kb==='me'&&!f.lw){f.lw=1;ev('wall')}
    // 被丟到、被炸到
    if(f.lh>f.hp+.5&&clock-S.lt<.25)ev(S.lk===2?'boom':'toss');f.lh=f.hp}
  if(s.m!=='real'){if(p.hp<p.max*.6)p.hp=p.max;p.ap=p.apm;for(const k in p.inj)p.inj[k]=0;if(p.st<30)p.st=30;p.po=Math.min(p.po||0,60)}
  if(s.m==='mix'){if(S.sw>0&&(S.sw-=dt)<=0){S.sit=pick(['guard','atk','peril'].filter(k=>k!==S.sit));S.t=0;for(const f of S.f)f.lt=.5}}
  if(s.prop!==undefined&&foe()){if(!E.props.length&&!E.toss.length&&p.held==null&&clock-S.lt>.8){const a=ang(p,foe()),q={x:p.x+1.6*Math.cos(a),y:p.y+1.6*Math.sin(a)};if(dist(p,foe())>3)ENV.addProp(s.prop,q.x,q.y)}}
  if(E.toss.length){S.lt=clock;S.lk=E.toss[0].K}
  if(p.state!==S.was){if(p.state==='dodge')ev('dodge');if(p.state==='skill'){if(p.skid===skOf(2))ev('ult');else if(p.skid===skOf(0)||p.skid===skOf(1))ev('skill')}}S.was=p.state;
  s.tk&&s.tk();if(s.ok&&s.ok(Math.hypot(p.vx,p.vy)*dt))count()}
{const s0=stepCoop;stepCoop=function(dt){const c=coop;s0(dt);if(coop===c&&on())tick(dt)}}

/* ---------- 畫面：上面一行提示 ---------- */
const parts=t=>t.split(/(\[[^\]]+\])/).filter(Boolean).map(q=>q[0]==='['?[q.slice(1,-1),1]:[q,0]),kw=t=>Math.max(15,tw(t)+7);
const wide=P=>P.reduce((a,[t,k])=>a+(k?kw(t)+2:tw(t)),0);
function line(P,x,y,c){for(const[t,k]of P)if(k)x+=keycap(x,y,t)+2;else{text(t,x,y+1,c);x+=tw(t)}}
function panel_(){if(!on()||scene!=='fight'||paused||ban||S.end)return;const s=st(),P=parts(txt(s.t)),N=s.n||1,w=wide(P)+(N>1?50:28),x=W/2-w/2|0,y=48,ok=S.ok>0;panel(x,y,w,24,.88);rect(x+2,y+3,3,18,ok?JADE:GOLD);line(P,x+13,y+4,ok?JADE:PAPER);if(N>1)text(Math.min(S.n,N)+'/'+N,x+w-9,y+5,JADE,1,2);
  const n=L[S.i].s.length;for(let i=0;i<n;i++)rect(W/2-n*5+i*10|0,y+27,8,2,i<S.k||i===S.k&&ok?JADE:i===S.k?GOLD:HU.off);
  // 想一下還沒做到，才告訴他答案
  if(s.h&&!ok&&S.t>3.5){const Q=parts(txt(s.h)),v=wide(Q);panel(W/2-v/2-9,y+33,v+18,22,.8);line(Q,W/2-v/2|0,y+36,PAPER)}}
{const h0=hud;hud=function(){h0();panel_()}}
const title=()=>'第 '+(S.i+1)+' 課　'+L[S.i].nm;
/* ---------- 選課 ---------- */
const first=()=>{const i=L.findIndex((_,i)=>!done(i));return i<0?0:i};
const card=(q,i)=>`<button data-a="lc:${i}"${done(i)?' class="ok"':''} aria-label="第 ${i+1} 課 ${q.nm}${done(i)?'，已學會':''}"><i>${i+1}</i><b>${q.nm}</b>${done(i)?'<em>會</em>':''}</button>`;
const page=()=>{const f=first(),n=L.filter((_,i)=>done(i)).length,B=base(),go=`<button class="btn${B?'':' main'}" data-a="lc:${f}">${n===0||n===L.length?'從頭開始':'繼續第 '+(f+1)+' 課'}</button>`;
  return`<div class="sheet les"><div class="shead"><h2>教學關</h2><span>${n} / ${L.length}</span>${B?'<button class="btn main" data-a="solo">去打一場</button>':''}${go}<button class="btn" data-a="title">返回</button></div><h3>必學</h3><div class="lg must">${L.slice(0,BASE).map(card).join('')}</div><h3>進階</h3><div class="lg">${L.slice(BASE).map((q,i)=>card(q,i+BASE)).join('')}</div></div>`};
return{on,L,start,leave,key,skip,title,page,done,duel:()=>on()&&!!st().duel,get S(){return S}}})();
