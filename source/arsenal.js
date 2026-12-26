/* ================= 職業、遠程武器、新武器的技能 ================= */
/* 職業：w 起始武器、sk 專屬絕技（V 鍵）、pas 天賦（效果寫在用到的地方，搜尋 cls('代號')） */
const CLS={
  s:{nm:'武士',w:'kat',sk:'eye',pas:'彈刀會回體力，擋完或彈完的反擊更痛'},
  k:{nm:'騎士',w:'sns',sk:'holy',pas:'護甲更耐用、擋更多傷害，護甲還在時不容易被破勢'},
  v:{nm:'維京人',w:'axe',sk:'bers',pas:'血越少，傷害越高'},
  n:{nm:'忍者',w:'kus',sk:'smok',pas:'翻滾省體力，閃過攻擊後下一刀特別痛，背刺更痛'},
  m:{nm:'僧兵',w:'nag',sk:'heal',pas:'體力回得快，格擋更省力'},
  d:{nm:'角鬥士',w:'trd',sk:'dule',pas:'擊倒敵人會回血、回體力'},
  h:{nm:'獵人',w:'bow',sk:'houn',pas:'遠程更痛，對野獸傷害高三成'},
  l:{nm:'傭兵',w:'odc',sk:'inst',pas:'鬥志漲得快三成'}};
const CKEY=Object.keys(CLS),cls=k=>Net.state.char===k,CSK=new Set(CKEY.map(k=>CLS[k].sk));
for(const k of CKEY)CW[k]=CLS[k].w;
/* 傷害加成：天賦與絕技一起算 */
function power(f){let m=1;if(cls('v'))m*=1+.35*(1-p.hp/p.max);if(cls('h')&&f.an)m*=1.3;if(p.du&&p.du.t>0&&p.du.id===f.id)m*=1.5;if(wp.id==='fst')m*=1+.04*Math.min(10,p.hc||0);if(coop.md===4)m*=1+.08*towerTier(coop.wave);return m}
/* 打中之後：吸血、連擊數 */
function landed(dm){if(p.ls>0)p.hp=Math.min(p.max,p.hp+dm*.25);p.hc=clock-(p.hcT||-9)<2?(p.hc||0)+1:1;p.hcT=clock}
function buffs(dt){for(const k of['eye','holy','ls','hid','load'])p[k]=Math.max(0,(p[k]||0)-dt);if(p.du&&(p.du.t-=dt)<=0)p.du=null;
  const R=wp.rng;if(R&&R.am){p.am=p.am??{};const a=p.am[wp.id]??R.am;p.am[wp.id]=p.state==='wind'||p.state==='strike'?a:Math.min(R.am,a+dt/R.rg)}}
const ammo=()=>wp.rng?wp.rng.am?Math.floor((p.am&&p.am[wp.id])??wp.rng.am):p.load>0?0:1:0;

/* ---------- 飛行物：射的人算有沒有中，其他人只看得到 ---------- */
const PK={arw:{v:21,r:.42},blt:{v:27,r:.42},knf:{v:17,r:.42},trd:{v:17,r:.7},ear:{v:13.5,r:.4}};
function shoot(o){const c=coop,K=PK[o.k];c.proj.push({x:o.x,y:o.y,u:o.u||1.35,a:o.a,k:o.k,l:o.l||.75,own:o.own,by:o.by||'',dm:o.dm,o:o.o||{},pc:o.pc||0,hs:new Set(),v:K.v,vu:o.vu||0});
  if(o.own)Net.send({k:'sh',x:R2(o.x),y:R2(o.y),a:R2(o.a),t:o.k,u:R2(o.vu||0)})}
/* 玩家射出一發：dm 傷害、sp 偏角 */
function fire(k,dm,sp=0,o={}){const T=p.tgo&&p.tgo.state!=='dead'?p.tgo:null,K=PK[k];let a=p.f,vu=0;if(T){const d=dist(p,T),tt=d/K.v;a=Math.atan2(T.y+(T.vy||0)*tt*.7-p.y,T.x+(T.vx||0)*tt*.7-p.x);vu=((T.an?T.hh*.9:1.15)-1.35)/Math.max(.12,tt)}
  p.f=a;shoot({k,x:p.x+.5*Math.cos(a),y:p.y+.5*Math.sin(a),a:a+sp,own:1,dm:dm*(cls('h')?1.15:1)*(p.rage>0?1.3:1),o,pc:o.pc,vu});if(o.warn!==0)for(const f of mine())if(!f.boss&&!f.an&&f.state==='ready'&&off(p,f)<.25&&off(f,p)<1&&f.st>22&&!(f.cut&24)&&yes(DF().evade*.55))evade(f,ang(f,p));sfx.shot(k)}
function stepProj(dt){const c=coop;for(const q of c.proj){q.l-=dt;const ox=q.x,oy=q.y;q.x+=Math.cos(q.a)*q.v*dt;q.y+=Math.sin(q.a)*q.v*dt;{const h=MAP.ray(ox,oy,q.x,q.y,q.u);if(h){q.l=0;V3.spark({x:h.x,u:q.u,y:h.y},5,.6);continue}}q.u=Math.max(.1,q.u+q.vu*dt);if(Math.hypot(q.x,q.y)>FIELD+.8){q.l=0;V3.dust(q.x,q.y,3);if(dist(q,p)<9)sfx.stick(q);continue}if(!q.own)continue;const r=PK[q.k].r;
    if(q.by){// 敵人射的：可能射中我，也可能射中敵對陣營
      const f=c.ents.get(q.by);if(alive()&&!q.hs.has('me')&&dist(q,p)<r+.1){q.hs.add('me');if(arrowMe(q,f))q.l=0}
      if(q.l>0&&f)for(const o of upAll())if(hostile(f,o)&&dist(q,o)<r+(o.boss?.4:.15)){foeDmg(f,o,pick(['b','l','r','tl','tr']),q.dm,0);q.l=0;break}continue}
    for(const f of victims())if(!q.hs.has(f.id)&&dist(q,f)<r+(f.boss?.45:.12)){q.hs.add(f.id);const s={x:p.x,y:p.y},w=p.pow;p.pow=1;p.shotHit=1;const h=strikeOn(f,q.o.dir||'T',1,{...q.o,dm:q.dm,raw:1});p.shotHit=0;p.pow=w;if(!q.pc--){q.l=0;break}}}
  c.proj=c.proj.filter(q=>q.l>0);
  for(const z of c.fields){z.t-=dt;if(z.t<=0&&z.n>0){z.t=.22;z.n--;V3.rain(z.x,z.y,z.r);sfx.thrust();const w=p.pow;p.pow=1;for(const f of victims())if(dist(f,z)<z.r+.3)strikeOn(f,'U',1,{dm:z.dm,raw:1,ch:.4});p.pow=w}}c.fields=c.fields.filter(z=>z.n>0)}
/* 箭飛到我身上：翻滾穿過、格擋、抓準時機可以打回去 */
function arrowMe(q,f){if(c_inv())return 1;const from={x:q.x-Math.cos(q.a)*2,y:q.y-Math.sin(q.a)*2},w={x:p.x+.35*Math.cos(p.f),u:1.25,y:p.y+.35*Math.sin(p.f)};if(ghost()){evaded();return 0}
  if(off(p,from)<1.25&&(p.state==='block'||p.state==='skill'&&['wall','coun','guar','disa'].includes(p.skid))){if(p.eye>0||p.state==='skill'||p.t<.28*(p.pw||1)&&!p.mash){stat.perfect++;p.qm=0;sfx.perfect();V3.spark(w,24,1.3);say('把箭打回去！','#ffe27a',0,30);p.tgo=f||null;shoot({k:'arw',x:p.x,y:p.y,a:f?ang(p,f):q.a+Math.PI,own:1,dm:30,o:{ch:0,stag:.8}});return 1}
    spend(p,9*wp.blk);sfx.clang('arw',wp.id);V3.spark(w,8);say('擋下箭','#dfe2e2',0,132);return 1}
  p.tgh='arw';take(q.dm,q.a);V3.blood({x:p.x,u:1.2,y:p.y},8);if(alive()&&p.state!=='strike'&&!p.brk&&!(p.rage>0)&&!(p.state==='skill'&&ARMORED.includes(p.skid)))set(p,'hit',.25);return 1}
const c_inv=()=>coop.inv>0||coop.over;

/* ---------- 弓手敵人：保持距離拉弓，被貼近就後退或踢人 ---------- */
function stepH(f,dt,M,p){const m=f.m,D=dist(f,p),a=ang(f,p),df=DF(),leg=f.sp*(1-.15*legLv(f))*(f.cut&24?.42:1),up=f.vs?1:alive();let go=0,side=0;f.t+=dt;f.cool-=dt;f.think-=dt;f.mad=Math.max(0,f.mad-dt);f.dizzy=Math.max(0,f.dizzy-dt);
  const sig=p.state==='wind'&&off(p,f)<.8&&D<2.8;if(sig&&!f.seenDir&&f.state==='ready'&&f.st>22&&!(f.cut&24)&&yes(.1+df.bait*.7))evade(f,a);f.seenDir=sig?'x':null;
  switch(f.state){
    case'ready':turn(f,a,5*dt);go=D<3.6&&(f.run_=(f.run_||0)+dt)<1.6?-1.9:D>7.2?2.6:0;if(D>4.6)f.run_=0;side=D<7?f.orb*1.1:0;if(f.think<=0){f.think=rnd(1.2,2.4);if(yes(.5))f.orb*=-1}if(Math.hypot(f.x,f.y)>FIELD-.8&&go<0){go=0;side=f.orb*2.4}
      if(f.cool>0||!up||off(f,p)>.4)break;if(D<1.9){attackE(f,'S');f.run_=0;break}
      if(D<9.5&&MAP.ray(f.x,f.y,p.x,p.y,1.3)&&yes(.4+df.aim*.6)){f.cool=.3;break}if(D<9.5&&!mercy(f)&&clock-(p.lastArw||-9)>df.gap*.8){p.lastArw=clock;f.t0k=clock;f.type='shot';f.adir='T';f.hv=0;f.feintAt=0;f.told=false;f.hld=0;set(f,'wind',m.wind*rnd(.95,1.1));if(yes(df.feint*.12))f.dur+=.4;if(dist(f,PL())<9)sfx.draw(f)}break;
    case'wind':{const l=f.dur-f.t;turn(f,a,5*dt);if(f.type!=='shot'){if(D>1.4)go=1.8;if(l<=0){set(f,'strike',.2);sfx.swing(f.w,f)}break}go=D<3?-1:0;
      if(!f.hld&&p.state==='roll'&&l<.2){f.hld=1;if(yes(df.hold))f.dur=f.t+(p.dur-p.t)+.05}
      if(!f.told&&tth(f)<=m.win){f.told=true;if(!f.vs)sfx.tell()}
      if(l<=0){const tt=D/PK.ear.v*df.lead*.8,x=p.x+(p.vx||0)*tt,y=p.y+(p.vy||0)*tt,b=Math.atan2(y-f.y,x-f.x)+rnd(-.05,.05)*(1.4-df.lead);f.f=b;f.done=true;set(f,'strike',.25);f.done=true;shoot({k:'ear',x:f.x+.5*Math.cos(b),y:f.y+.5*Math.sin(b),a:b,own:1,by:f.id,dm:15*m.dmg,l:1,vu:p.an?-.6:0});if(dist(f,PL())<9)sfx.shot('arw',f)}break}
    case'strike':if(!f.done&&f.t>=.1){f.done=true;f.vs?hitO(f,p):hitP(f)}if(f.state==='strike'&&f.t>=f.dur){f.cool=rnd(...m.cool);set(f,'recover',.4)}break;
    case'recover':case'emote':case'block':if(f.t>=f.dur&&!coop.over)set(f,'ready',0);break;
    case'fear':go=-2.2;if(f.t>=f.dur)set(f,'ready',0);break;
    case'roll':{const k=7*(f.t<.38?1:0);f.x+=Math.cos(f.ha)*k*dt;f.y+=Math.sin(f.ha)*k*dt;if(f.t>=f.dur){f.f=a;f.cool=Math.min(f.cool,.3);set(f,'ready',0)}break}
    case'hop':case'back':{if(f.state==='back')f.ha=a+Math.PI;const k=6*Math.max(0,1-f.t/f.dur);f.x+=Math.cos(f.ha)*k*dt;f.y+=Math.sin(f.ha)*k*dt;if(f.t>=f.dur)set(f,'ready',0);break}
    case'hit':if(f.t>=f.dur){if(f.chain>=1&&!(f.cut&24)){f.chain=0;hop(f,a+Math.PI+rnd(-.6,.6))}else set(f,'ready',0)}break;
    case'stag':if(f.t>=f.dur){f.chain=0;set(f,'ready',0)}break;default:set(f,'ready',0)}
  if(f.state==='ready'&&f.t>1.5)f.chain=0;const vx=(Math.cos(a)*go+Math.sin(a)*side)*leg,vy=(Math.sin(a)*go-Math.cos(a)*side)*leg,k=Math.min(1,dt*9);f.vx+=(vx-f.vx)*k;f.vy+=(vy-f.vy)*k;f.x+=f.vx*dt;f.y+=f.vy*dt;regen(f,dt)}

/* ---------- 獵犬：跟著主人，自動咬敵人 ---------- */
function hound(){for(const f of coop.ents.values())if(f.ally&&f.owner===Net.me&&f.state!=='dead')f.life=0;const a=p.f+1.2,f=mkFoe('w','p'+(Math.random()*1e6|0).toString(36),p.x+1.4*Math.cos(a),p.y+1.4*Math.sin(a));Object.assign(f,{ally:1,nm:'獵犬',life:26,hp:70,max:70,vis:70,f:p.f,cool:.3});f.m={...f.m,dmg:f.m.dmg*1.25,cool:[.7,1.4]};coop.ents.set(f.id,f);V3.dust(f.x,f.y,12,1.4);sfx.howl()}
function heel(f,dt){const D=dist(f,p),a=ang(f,p);f.t+=dt;if(f.state!=='ready'&&f.t<f.dur)return;if(f.state!=='ready')set(f,'ready',0);turn(f,D>2.2?a:p.f,5*dt);const go=D>2.4?Math.min(5,D*1.3):0,k=Math.min(1,dt*8);f.vx+=(Math.cos(a)*go-f.vx)*k;f.vy+=(Math.sin(a)*go-f.vy)*k;f.x+=f.vx*dt;f.y+=f.vy*dt}

/* ---------- 絕技的效果 ---------- */
function ult(id){const say_=(t,c=GOLD_)=>say(t,c,0,120),near=f=>dist(f,p)<6;
  if(id==='eye'){p.eye=6;V3.shock(p.x,p.y,2.2,'#a8d0ff');say_('六秒內，格擋都是彈刀','#a8d0ff')}
  else if(id==='holy'){p.holy=6;p.ap=Math.min(p.apm,p.ap+32);V3.shock(p.x,p.y,5,'#ffe27a');Net.send({k:'buf',b:'holy',x:R2(p.x),y:R2(p.y)});say_('六秒內受到的傷害減少四成')}
  else if(id==='bers'){p.rage=7;p.ls=7;V3.shock(p.x,p.y,3,'#ff4a32');shake=5;say_('七秒內砍人會回血','#ff9a5a')}
  else if(id==='smok'){p.hid=5;p.bs=2.2;p.st=Math.min(maxSt(p),p.st+40);V3.smoke(p.x,p.y);for(const f of mine())if(!f.vs&&!f.boss&&near(f)){f.hv=0;f.feintAt=0;set(f,'ready',0);f.cool=Math.max(f.cool,1);icon(f,'alert',1.5)}say_('敵人看不到你，下一刀特別痛','#c0c8e0')}
  else if(id==='heal'){healMe(38);V3.shock(p.x,p.y,5,'#8fdc78');Net.send({k:'buf',b:'heal',x:R2(p.x),y:R2(p.y)})}
  else if(id==='dule'){const T=p.tgo&&(!p.tgo.pl||coop.pvp)?p.tgo:upFoes().sort((a,b)=>dist(a,p)-dist(b,p))[0];if(T){p.du={id:T.id,t:10};if(T.owner===Net.me){T.mad=8;T.vs='';icon(T,'anger',2)}sfx.grunt(.8);say_('向'+(T.nm||T.name||'對手')+'挑戰，對他傷害提高','#ff9a5a')}}
  else if(id==='houn')hound();
  else if(id==='inst'){for(const k in p.cd)if(!CSK.has(k))p.cd[k]=0;p.st=maxSt(p);p.am={};p.load=0;p.fr=7;V3.shock(p.x,p.y,2.4,'#ffd75a');say_('七秒內招式不花鬥志')}}
function duelWon(id){if(!p.du||p.du.id!==id)return;p.du=null;if(alive()){p.sp=Math.min(3,(p.sp||0)+1);p.hp=Math.min(p.max,p.hp+20);say('決鬥獲勝！回一格鬥志、回血','#ffd75a',0,120)}}
function healMe(v){p.hp=Math.min(p.max,p.hp+v);for(const k in p.inj)p.inj[k]*=.3;p.st=Math.min(maxSt(p),p.st+30);sfx.ok();say('生命回復','#8fdc78',0,120)}

/* ---------- 新武器的技能，回傳往前的速度 ---------- */
function newSkill(id,dt,once,T,D){const t=p.t;let v=0;const dash=(a,b,sp,r,k,o)=>{if(once(0,0))p.hitS=new Set();if(t>a&&t<b){v=sp;for(const f of victims())if(!p.hitS.has(f.id)&&dist(f,p)<r){p.hitS.add(f.id);strikeOn(f,'UR',k,o)}}};
  switch(id){
    case'hund':v=1.3;{const n=p.n;if(n<11&&t>=.1+n*.1){p.n++;sfx.punch();sweepHit(DIRS[(n*2+1)%5],.62,1.95,.95,n===10?{ch:0,stag:.9,push:1.1}:{ch:.4})}}break;
    case'bang':v=t>.32&&t<.46?14:0;if(once(0,.44)){sfx.brk();shake=6;for(const f of victims())if(dist(f,p)<2.2&&off(p,f)<.6){strikeOn(f,'T',1,{dm:36,ch:0,stag:1.2,push:2.6});if(!f.pl&&f.owner===Net.me&&f.hp>0&&Math.hypot(f.x,f.y)>FIELD-.5){partE(f,'b',16,false,0);say('撞牆！','#ffe27a',0,30)}}V3.shock(p.x+Math.cos(p.f),p.y+Math.sin(p.f),1.6,'#ffe0a0')}break;
    case'whrl':v=2.8;{const n=p.n;if(n<7&&t>=.1+n*.12){p.n++;sfx.swing();sweepHit(n%2?'UL':'DR',.68,2.2,1.7,n===6?{ch:.1,stag:.9,push:.8}:{ch:.35})}}break;
    case'guar':break;
    case'reap':if(once(0,.34)){sfx.eswing();const n=sweepHit('UR',1.3,3.3,7,{ch:.3,push:-1.1});V3.shock(p.x,p.y,3.3,'#c0a0ff');if(n){p.hp=Math.min(p.max,p.hp+7*n);say('收割，回復 '+7*n+' 生命','#8fdc78',0,120)}}break;
    case'phan':dash(.06,.3,17,1.4,1.25,{ch:.2,stag:.4});if(once(1,.06))V3.smoke(p.x,p.y,.5);break;
    case'line':if(once(0,.5)){sfx.eswing();sfx.thrust();shake=6;const c=Math.cos(p.f),s=Math.sin(p.f);for(const f of victims()){const x=(f.x-p.x)*c+(f.y-p.y)*s,y=Math.abs((f.y-p.y)*c-(f.x-p.x)*s);if(x>0&&x<5.6&&y<.75)strikeOn(f,'U',1.6,{ch:.1,push:.3})}for(let i=1;i<6;i++)V3.dust(p.x+c*i,p.y+s*i,6,1.2);V3.slash(p.x,p.y,p.f,5.6)}break;
    case'moon':v=t<.2?-9:t>.36&&t<.5?10:0;if(once(0,.46)){sfx.eswing();sweepHit('UR',1.45,3,1.7,{ch:.25,push:.5})}break;
    case'mill':{const[x,y]=moveDir(),L=Math.hypot(x,y);if(L)p.f=Math.atan2(y,x);v=L?3.3:0;const n=p.n;if(n<5&&t>=.1+n*.25){p.n++;sfx.eswing();sweepHit(n%2?'UR':'DL',.82,2.95,7,{ch:.4,push:.3})}break}
    case'lift':v=t<.2?4:0;if(once(0,.2)){sfx.eswing();for(const f of victims())if(dist(f,p)<2.9&&off(p,f)<1){strikeOn(f,'DR',1.05,{ch:.1,stag:1.5,push:.5});if(!f.pl&&!f.boss)f.lf=.7}}break;
    case'hook':if(once(0,.16)){sfx.chain();const f=T&&D<6&&off(p,T)<.6?T:null;V3.chain(p.x,p.y,f?f.x:p.x+5*Math.cos(p.f),f?f.y:p.y+5*Math.sin(p.f));if(f&&strikeOn(f,'T',1,{dm:12,ch:0,stag:1.1,push:f.boss?0:.01})&&!f.pl&&!f.boss&&f.owner===Net.me){const k=dist(f,p)-1.3;if(k>0)push(f,ang(p,f),-k);V3.dust(f.x,f.y,8)}}break;
    case'chai':if(once(0,.14)||once(1,.55)){sfx.chain();V3.shock(p.x,p.y,3.7,'#c0c8e0');for(const f of mine())if(dist(f,p)<3.7)f.st=Math.max(0,f.st-22);sweepHit(p.n===1?'UR':'DL',.75,3.7,7,{ch:.3,push:.2})}break;
    case'net':if(once(0,.18)){sfx.swing();const L=victims().filter(f=>dist(f,p)<5&&off(p,f)<.55).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,3);for(const f of L){strikeOn(f,'T',1,{dm:4,ch:0,stag:f.boss?1.1:2.5});V3.net(f.x,f.y,f.boss?1.2:2.4)}say(L.length?'網住了 '+L.length+' 個':'沒網到',L.length?GOLD_:'#b2b6c4',0,30)}break;
    case'hurl':if(once(0,.3))fire('trd',46,0,{ch:.15,push:1.3,stag:.8,pc:2});break;
    case'rain':if(once(0,.4)){const f=T&&D<9?T:null,x=f?f.x:p.x+5*Math.cos(p.f),y=f?f.y:p.y+5*Math.sin(p.f);coop.fields.push({x,y,r:2,t:.35,n:6,dm:9*(cls('h')?1.15:1)});sfx.shot('arw')}break;
    case'back':v=t<.26?-10:0;if(once(0,.32))for(const s of[-.16,0,.16])fire('arw',19,s,{ch:.5});break;
    case'burst':{const n=p.n;if(n<5&&t>=.12+n*.13){p.n++;fire('blt',14,rnd(-.05,.05),{ch:.5,warn:0})}break}
    case'pier':if(once(0,.4)){fire('blt',44,0,{ch:.1,push:1.2,stag:.7,pc:9});shake=4}break;
    case'fan':if(once(0,.16))for(const s of[-.42,-.21,0,.21,.42])fire('knf',15,s,{ch:.5,warn:s?0:1});break;
    case'shad':if(once(0,.1)&&T&&D<9){const a=T.f+Math.PI;V3.smoke(p.x,p.y,.5);p.x=T.x+1.15*Math.cos(a);p.y=T.y+1.15*Math.sin(a);p.f=ang(p,T);p.vx=p.vy=0}if(once(1,.24)&&T&&dist(T,p)<2.4){sfx.swing();strikeOn(T,'U',1,{dm:34,ch:.1})}break;
    default:if(once(0,.18))ult(id)}
  return v}
