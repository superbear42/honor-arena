/* ================= 四個新職業：斯巴達戰士、蒙古戰士、豹戰士、關刀武將 =================
   接在 arsenal.js 後面。資料用附加的方式登記，效果用「包住原本函式」的方式接上，不改原檔。 */
Object.assign(WPN,{
  dor:{nm:'長矛圓盾',tip:'左鍵隔著盾刺，格擋省體力，右鍵橫掃',wind:.95,dmg:.88,arm:1,blk:.5,rec:.95,reach:.45,arc:1,rip:1.15,gb:1,cost:.95,stab:1,sk:['kick','phal']},
  sab:{nm:'蒙古彎刀',tip:'出手快、收刀快，適合邊跑邊砍',wind:.74,dmg:.88,arm:.85,blk:1.1,rec:.68,reach:.05,arc:1.35,rip:1.1,gb:.85,cost:.72,sk:['laso','gall']},
  mac:{nm:'黑曜石鋸劍',tip:'對沒盔甲的部位很痛，砍盔甲很鈍',wind:.88,dmg:.88,arm:.5,blk:1.25,rec:.85,reach:0,arc:1.1,rip:1.2,gb:.9,cost:.85,sk:['pnce','gash']},
  gdo:{nm:'關刀',tip:'最重的長兵器，一刀掃倒一片',wind:1.55,dmg:1.24,arm:1.5,blk:1.15,rec:1.4,reach:.55,arc:1.55,rip:1,gb:1.7,cost:1.15,push:.35,sk:['drag','bann']}});
Object.assign(SK,{
  kick:{nm:'斯巴達踢',tip:'把人踹飛，撞倒後面的人',cd:7,st:16,dur:.6},phal:{nm:'方陣推進',tip:'舉盾前進，邊擋邊刺',cd:11,st:20,dur:2.1},
  laso:{nm:'套馬索',tip:'套住遠處的人，甩出去撞人',cd:9,st:16,dur:.6},gall:{nm:'馳射',tip:'自由跑動，連射六箭',cd:10,st:18,dur:1.45},
  pnce:{nm:'猛撲',tip:'飛撲把人壓倒，再補一爪',cd:8,st:18,dur:.72},gash:{nm:'剜割',tip:'兩刀交叉，造成大量流血',cd:8,st:18,dur:.62},
  drag:{nm:'拖刀斬',tip:'拖著刀往前衝，再往上猛掃',cd:9,st:22,dur:1},bann:{nm:'立戰旗',tip:'旗子範圍內，全隊更痛、體力回得快',cd:18,st:14,dur:.62},
  // 絕技（V）
  tmop:{nm:'誓死不退',tip:'六秒內不會倒下，受傷減四成',cd:34,st:0,dur:.6},hawk:{nm:'海東青',tip:'九秒內，獵鷹不停撲擊敵人',cd:34,st:0,dur:.6},
  jagu:{nm:'豹神附身',tip:'無敵連撲，最多五個敵人',cd:36,st:0,dur:2.05},azur:{nm:'青龍斬',tip:'揮出劍氣，貫穿一直線',cd:32,st:0,dur:.95}});
Object.assign(CLS,{
  p:{nm:'斯巴達戰士',w:'dor',sk:'tmop',pas:'每擋下一擊，下一次攻擊更痛，最多疊三層'},
  o:{nm:'蒙古戰士',w:'sab',sk:'hawk',pas:'奔跑不耗體力，跑起來後第一刀特別痛'},
  z:{nm:'豹戰士',w:'mac',sk:'jagu',pas:'砍中沒盔甲的部位會流血，流血的敵人受傷更重'},
  u:{nm:'關刀武將',w:'gdo',sk:'azur',pas:'連續打中累積氣勢，越打越痛，挨打會歸零'}});
Object.assign(SUIT,{p:{nm:'青銅胸甲',tip:'護身又不礙手腳',ap:58},o:{nm:'蒙古札甲',tip:'輕便，翻滾快',ap:44},z:{nm:'豹皮戰衣',tip:'最輕，翻滾最遠',ap:36},u:{nm:'魚鱗甲',tip:'很耐打，翻滾慢',ap:70}});
Object.assign(RL,{p:[.6,.42,7.2],o:[.54,.43,8],z:[.52,.44,8.4],u:[.7,.42,6.4]});
for(const k of['dor','sab','mac','gdo']){WPN[k].id=k;if(!WID.includes(k))WID.push(k)}
for(const k of['kick','phal','laso','gall','pnce','gash','drag','bann','tmop','hawk','jagu','azur'])if(!SKID.includes(k))SKID.push(k);
for(const k of['p','o','z','u']){if(!CKEY.includes(k))CKEY.push(k);CSK.add(CLS[k].sk);CW[k]=CLS[k].w}
ARMORED.push('kick','phal','drag','azur','pnce','jagu','tmop','bann');

/* ---------- 共用的小規則 ---------- */
/* 流血：每半秒扣一次血，不打斷動作。別人負責的敵人就通知那台電腦 */
function bleed(f,t,d){if(f.pl){if(coop.pvp)Net.send({k:'bld',to:f.id,t,v:d});return}if(f.state==='dead')return;f.bl={t:Math.max(f.bl?f.bl.t:0,t),d:Math.max(f.bl?f.bl.d:0,d),n:f.bl?f.bl.n:.5}}
function bleedTick(f,dt){const b=f.bl;b.t-=dt;b.n-=dt;if(b.n<=0){b.n=.5;V3.blood({x:f.x,u:1.05*(f.hh||1),y:f.y},4);if(f.owner===Net.me){f.mine=clock;f.hp-=b.d;stat.dmg+=b.d;if(f.hp<=0)killFoe(f)}else Net.send({k:'hbl',id:f.id,v:b.d})}if(b.t<=0||f.state==='dead')f.bl=null}
/* 把人甩出去：0.28 秒內滑到定點，沿路撞倒別人；撞到場邊另外受傷 */
function fling(f,a,d){if(f.pl||f.owner!==Net.me||f.hp<=0)return;(coop.flg||(coop.flg=[])).push({f,vx:Math.cos(a)*d/.28,vy:Math.sin(a)*d/.28,t:.28,hs:new Set([f.id])})}
function flingTick(q,dt){const f=q.f;q.t-=dt;if(f.state==='dead'){q.t=0;return}f.x+=q.vx*dt;f.y+=q.vy*dt;if(Math.random()<dt*40)V3.dust(f.x,f.y,2);
  for(const o of upFoes())if(!q.hs.has(o.id)&&!o.ally&&dist(o,f)<1.05){q.hs.add(o.id);strikeOn(o,'S',1,{dm:9,stag:.95,push:.5});say('撞倒一片！','#ffe27a',0,30)}
  if(!q.w&&f.state!=='dead'&&(Math.hypot(f.x,f.y)>FIELD-.35||MAP.obs().some(o=>dist(f,o)<o.r+.62))){q.w=1;q.t=0;partE(f,'b',16,false,0);sfx.brk();shake=5;say('撞牆！','#ffe27a',0,30)}}

/* ---------- 天賦與狀態 ----------
   gd 盾勢（0–3）、mom 衝勁（秒）、qi 氣勢（0–5）、tm 死守（秒）、hw 獵鷹、fl 站在戰旗裡 */
const guardUp=()=>{if(cls('p')){p.gd=Math.min(3,(p.gd||0)+1);p.gdT=8}};
{const power0=power;power=function(f){let m=power0(f);if(cls('p')&&p.gd)m*=1+.25*p.gd;if(cls('o')&&p.mom>0)m*=1.35;if(cls('z')&&f.bl)m*=1.15;if(cls('u')&&p.qi)m*=1+.06*p.qi;if(p.fl)m*=1.2;return m};
const landed0=landed;landed=function(dm){landed0(dm);if(p.gd)p.gdu=1;if(p.mom>0)p.mou=1;if(cls('u')&&clock-(p.qiL||-9)>.15){p.qi=Math.min(5,(p.qi||0)+1);p.qiL=clock}};
const hit0=hitFoe;hitFoe=function(f,dir,k){let pt=PART[dir];if(pt&&off(f,p)>BACK)pt=SWAP[pt]||pt;const bare=pt&&!(f.arm[pt]>0),b0=wp.id==='mac'&&bare&&!f.an&&p.sko?.dm===undefined,r=hit0(f,dir,b0?k*1.15:k);if(r&&bare&&cls('z')&&f.hp>0&&f.state!=='block')bleed(f,3.5,1.6);return r};
const hitPl0=hitPl;hitPl=function(m,dir,k,o){const r=hitPl0(m,dir,k,o);if(r&&cls('z')&&dir!=='S')bleed(m,2.5,1.5);return r};
const take0=take;take=function(v,a,by){if(p.tm>0)v=Math.min(v*.6,Math.max(0,p.hp-1));p.qi=0;take0(v,a,by)};
const hitP0=hitP;hitP=function(f){if(alive()&&!f.hv&&p.state==='skill'&&p.skid==='phal'&&off(p,f)<BACK&&dist(f,p)<3+f.rr){const w={x:p.x+.5*Math.cos(p.f),u:1.25,y:p.y+.5*Math.sin(p.f)};f.whiff=false;sfx.clang();V3.spark(w,12);f.st=Math.max(0,f.st-12);guardUp();say('盾牆擋下','#dfe2e2',0,132);return}
  const b=p.state==='block',pf=stat.perfect,n=stat.taken;hitP0(f);if(b&&!f.whiff&&alive()&&stat.taken===n&&coop.inv<=0||stat.perfect>pf)guardUp()};
const gotHit0=gotHit;gotHit=function(id,q){const c=coop;if(c&&alive()&&p.state==='skill'&&p.skid==='phal'&&off(p,{x:num(q.x,-15,15),y:num(q.y,-15,15)})<BACK){sfx.clang();guardUp();Net.send({k:'phr',to:id,r:1});return}const n=stat.taken,b=alive()&&p.state==='block';gotHit0(id,q);if(b&&alive()&&stat.taken===n)guardUp()};
const arrow0=arrowMe;arrowMe=function(q,f){if(p.state==='skill'&&p.skid==='phal'&&off(p,{x:q.x-Math.cos(q.a)*2,y:q.y-Math.sin(q.a)*2})<1.4){sfx.clang();V3.spark({x:p.x+.5*Math.cos(p.f),u:1.25,y:p.y+.5*Math.sin(p.f)},8);guardUp();return 1}return arrow0(q,f)};
const stepP0=stepP;stepP=function(dt){const s=p.st;stepP0(dt);if(!cls('o'))return;if(p.run){p.st=Math.max(p.st,s);p.rt=(p.rt||0)+dt;if(p.rt>.7)p.mom=1.4}else if(p.state!=='roll')p.rt=0};
const ev0=coopEvent;coopEvent=function(id,q){if(!coop)return;const pos=()=>({x:num(q.x,-15,15),y:num(q.y,-15,15)});
  if(q.k==='hbl'){const f=coop.ents.get(q.id);if(f&&f.owner===Net.me&&f.state!=='dead'){f.ang=id;f.hp-=num(q.v,0,6);if(f.hp<=0)killFoe(f)}}
  else if(q.k==='bld'&&q.to===Net.me){if(coop.pvp&&alive()&&p.state!=='block'){p.bl={t:num(q.t,0,4),d:num(q.v,0,4),n:.5,by:id}}}
  else if(q.k==='flg'){if(!coop.pvp){const o=pos();setFlag(o.x,o.y)}}
  else ev0(id,q)};
const buffs0=buffs;buffs=function(dt){buffs0(dt);const c=coop;for(const k of['mom','tm','gdT'])p[k]=Math.max(0,(p[k]||0)-dt);
  if(p.state!=='strike'&&p.state!=='skill'){if(p.gdu){p.gd=0;p.gdu=0}if(p.mou){p.mom=0;p.mou=0}}if(p.gd&&!p.gdT)p.gd=0;if(p.qi&&clock-p.qiL>5)p.qi=0;
  if(p.bl){const b=p.bl;b.t-=dt;if((b.n-=dt)<=0){b.n=.5;p.hby=b.by;p.hb=clock;p.hp-=b.d;V3.blood({x:p.x,u:1.1,y:p.y},4);if(p.tm>0)p.hp=Math.max(1,p.hp);if(p.hp<=0){p.bl=null;if(alive())downMe();return}}if(b.t<=0||!alive())p.bl=null}
  for(const f of c.ents.values())if(f.bl)bleedTick(f,dt);
  if(c.flg&&c.flg.length){for(const q of[...c.flg])flingTick(q,dt);c.flg=c.flg.filter(q=>q.t>0)}
  p.fl=0;if(c.bans){for(const b of c.bans){b.t-=dt;if(alive()&&dist(b,p)<3.4){p.fl=1;p.st=Math.min(maxSt(p),p.st+13*dt)}}c.bans=c.bans.filter(b=>b.t>0)}
  // 劍氣
  if(c.wvs){for(const w of c.wvs){const v=15*dt;w.x+=Math.cos(w.a)*v;w.y+=Math.sin(w.a)*v;w.d-=v;for(const f of victims())if(!w.hs.has(f.id)&&dist(f,w)<1.45+(f.boss?.3:0)){w.hs.add(f.id);raw_(f,'UR',{dm:42,ch:0,stag:1,push:.9})}}c.wvs=c.wvs.filter(w=>w.d>0)}
  // 獵鷹：先打鎖定的，再打最近的
  if(p.hw){const h=p.hw;h.t-=dt;h.n-=dt;if(h.n<=0&&h.t>.5&&alive()){const T=L_()&&dist(L_(),p)<9?L_():victims().filter(f=>!f.hd&&(!f.pl||c.pvp)).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(T){h.n=1.15;h.id=T.id;h.at=.3;V3.hawk(p.x,p.y,T.x,T.y);sfx.hawk()}else h.n=.3}
    if(h.at>0&&(h.at-=dt)<=0){const f=victims().find(f=>f.id===h.id);if(f)raw_(f,'U',{dm:14,ch:0,stag:.7})}if(h.t<=0)p.hw=null}};
// 打倒對手玩家也算數：角鬥士的特長、決鬥獲勝
const kill0=onKill;onKill=function(id,by,...r){kill0(id,by,...r);if(by&&by===Net.me&&id!==by&&coop.pvp&&alive())beatPl(id)};
const hud0=hud;hud=function(){hud0();if(!coop||scene!=='fight'||endT||!alive())return;const R=[];
  if(cls('p'))R.push(['盾勢',p.gd||0,3,'#ffd75a']);if(cls('u'))R.push(['氣勢',p.qi||0,5,'#7fdc92']);if(cls('o')&&p.mom>0)R.push(['衝勁',1,1,'#8ad4ff']);
  if(p.tm>0)R.push(['死守 '+Math.ceil(p.tm),0,0,'#ff9a5a']);if(p.hw)R.push(['獵鷹 '+Math.ceil(p.hw.t),0,0,'#ffe0a0']);if(p.fl)R.push(['戰旗',0,0,'#ff9a5a']);
  let x=208;const y=H-90;for(const[t,n,m,c]of R){text(t,x,y,n||!m?c:'#9fb0cc');x+=tw(t)+5;for(let i=0;i<m;i++){rect(x,y+2,8,8,'#0d0a18');rect(x+1,y+3,6,6,i<n?c:'#4a4260');x+=9}x+=8}};}
sfx.hawk=()=>{tone(1900,1250,.28,.1,'sawtooth');tone(2500,1500,.22,.06,'triangle',.05)};
/* 固定傷害的一擊，不受武器和當下力道影響 */
function raw_(f,dir,o){const w=p.pow;p.pow=1;const r=strikeOn(f,dir,1,{raw:1,...o});p.pow=w;return r}
function beatPl(id){if(cls('d')){p.hp=Math.min(p.max,p.hp+10);p.st=Math.min(maxSt(p),p.st+25)}duelWon(id)}
function setFlag(x,y){(coop.bans||(coop.bans=[])).push({x,y,t:9});V3.flag(x,y,3.4,9);V3.shock(x,y,3.4,'#ffd75a')}

/* ---------- 技能與絕技，回傳往前的速度 ---------- */
const XSK={
  kick(t,dt,once){if(once(0,.18)){const f=victims().filter(f=>dist(f,p)<2.2+(f.boss?.3:0)&&off(p,f)<.8).sort((a,b)=>dist(a,p)-dist(b,p))[0];sfx.grunt(.7);if(!f)return 0;shake=7;sfx.brk();sfx.drum(1);V3.shock(p.x+Math.cos(p.f),p.y+Math.sin(p.f),1.6,'#ffe0a0');V3.dust(p.x,p.y,10,1.4);strikeOn(f,'S',1,{dm:24*(f.pl?1:power(f)),stag:1.35,push:f.boss?.7:.2});if(!f.boss)fling(f,p.f,3.6)}return t<.14?4.5:0},
  phal(t,dt,once,T){if(T&&T.state!=='dead')turn(p,ang(p,T),3.5*dt);const n=p.n;if(n<5&&t>=.12+n*.42){p.n++;sfx.thrust();sweepHit('T',.78,3,.5,{ch:.4,push:.55})}return 1.9},
  laso(t,dt,once){if(once(0,0))aimFar(7);const T=p.tgo&&p.tgo.state!=='dead'?p.tgo:null;if(T&&t<.24)turn(p,ang(p,T),14*dt);if(once(1,.24)){sfx.swing();const f=T&&dist(T,p)<6.8&&off(p,T)<.7&&!wall(p,T)?T:null;V3.rope(p.x,p.y,f?f.x:p.x+5.5*Math.cos(p.f),f?f.y:p.y+5.5*Math.sin(p.f),.5);p.ls_=f;if(!f)say('沒套到','#b2b6c4',0,30)}
    if(once(2,.42)&&p.ls_){const f=p.ls_;p.ls_=null;if(f.state==='dead'||!raw_(f,'T',{dm:24,ch:0,stag:1.6,push:.01}))return 0;if(!f.pl&&!f.boss){const O=upFoes().filter(o=>o!==f&&!o.ally),L=[1.9,-1.9].map(s=>{const a=p.f+Math.PI-s*.75;return[a,O.filter(o=>Math.abs(wrap(ang(f,o)-a))<.6&&dist(o,f)<4).length]}).sort((a,b)=>b[1]-a[1])[0];fling(f,L[0],3.4)}}return 0},
  gall(t,dt,once){if(once(0,0))aimFar(9.5);const T=p.tgo&&p.tgo.state!=='dead'?p.tgo:null;if(T)turn(p,ang(p,T),14*dt);const[x,y]=moveDir(),L=Math.hypot(x,y);if(L){p.x+=x/L*5*dt;p.y+=y/L*5*dt;if(Math.random()<dt*14)V3.dust(p.x,p.y,2)}
    const n=p.n-1;if(n<6&&t>=.18+n*.21){p.n++;fire('arw',11,rnd(-.04,.04),{ch:.5,warn:0})}return 0},
  pnce(t,dt,once,T,D){if(once(0,.36)){for(const f of victims())if(dist(f,p)<1.9+(f.boss?.3:0)&&off(p,f)<1.2)strikeOn(f,'U',1.1,{ch:.15,stag:1.1});V3.dust(p.x,p.y,12,1.4);shake=5;sfx.growl(.8)}
    if(once(1,.52)&&T&&T.state!=='dead'&&dist(T,p)<2.3){V3.claw(p.x,p.y,p.f);if(raw_(T,'DL',{dm:15,ch:.2}))bleed(T,4,2.5)}return t<.36?clamp((D-1)*4.2,2,10):0},
  gash(t,dt,once){for(const[i,q,dir]of[[0,.16,'UR'],[1,.4,'DL']])if(once(i,q)){sfx.eswing();V3.claw(p.x,p.y,p.f,'#ff7a6a');for(const f of victims())if(dist(f,p)<2.4&&off(p,f)<1.2&&strikeOn(f,dir,.72,{ch:.3}))bleed(f,6,3)}return t<.45?2.6:0},
  drag(t,dt,once){if(t<.54&&Math.random()<dt*45){const a=p.f+2.7;V3.spark({x:p.x+1.2*Math.cos(a),u:.08,y:p.y+1.2*Math.sin(a)},2,.5)}if(once(0,.58)){sfx.eswing();sfx.brk();shake=6;sweepHit('DR',1.55,3.3,1.7,{ch:.12,stag:.95,push:.9});V3.shock(p.x+Math.cos(p.f),p.y+Math.sin(p.f),2.8,'#ffe0a0')}return t<.54?6.4:0},
  bann(t,dt,once){if(once(0,.34)){const x=p.x+.9*Math.cos(p.f),y=p.y+.9*Math.sin(p.f);setFlag(x,y);if(!coop.pvp)Net.send({k:'flg',x:R2(x),y:R2(y)});sfx.drum(1);sfx.crowd(.2);shake=4;for(const f of victims())if(dist(f,{x,y})<1.8)strikeOn(f,'S',1,{stag:.8,push:.7})}return 0},
  tmop(t,dt,once){if(once(0,.18)){p.tm=6;p.gd=3;p.gdT=9;V3.shock(p.x,p.y,3.2,'#ff5a3a');shake=5;sfx.roar();say('死守！六秒內不會倒下','#ff9a5a',0,120)}return 0},
  hawk(t,dt,once){if(once(0,.22)){p.hw={t:9,n:.15,at:0};V3.hawkOut(9);sfx.hawk();say('獵鷹出擊',GOLD_,0,120)}return 0},
  /* 每 0.4 秒撲一個，先挑還沒撲過的；整段無敵 */
  jagu(t,dt,once){const c=coop,n=p.n;c.inv=Math.max(c.inv,.12);if(n===0)p.jg=new Set();if(n<5&&t>=n*.4){p.n++;const V=victims().filter(f=>!f.hd&&(!f.pl||c.pvp)&&dist(f,p)<7.5).sort((a,b)=>p.jg.has(a.id)-p.jg.has(b.id)||dist(a,p)-dist(b,p));p.jt=V[0]||null;p.jh=0;if(p.jt){p.jg.add(p.jt.id);p.tgo=p.jt;p.f=ang(p,p.jt);sfx.growl(.9);V3.dust(p.x,p.y,8,1.2)}}
    const f=p.jt,u=t-(p.n-1)*.4;if(!f)return 0;if(u<.17){const a=ang(f,p),k=Math.min(1,dt/Math.max(.01,.17-u));p.x+=(f.x+1.05*Math.cos(a)-p.x)*k;p.y+=(f.y+1.05*Math.sin(a)-p.y)*k;p.f=ang(p,f)}else if(!p.jh){p.jh=1;V3.claw(p.x,p.y,p.f);shake=4;if(f.state!=='dead'&&raw_(f,DIRS[p.n%5],{dm:18,ch:0,stag:.7}))bleed(f,4,2.5)}return 0},
  azur(t,dt,once){if(once(0,.2))V3.shock(p.x,p.y,1.8,'#5af0a0');if(once(1,.56)){const x=p.x+.8*Math.cos(p.f),y=p.y+.8*Math.sin(p.f);(coop.wvs||(coop.wvs=[])).push({x,y,a:p.f,d:9,hs:new Set()});V3.wave(x,y,p.f,9,.6);sfx.eswing();sfx.roar();shake=8;p.qi=5;p.qiL=clock}return 0}};
{const new0=newSkill;newSkill=function(id,dt,once,T,D){return XSK[id]?XSK[id](p.t,dt,once,T,D):new0(id,dt,once,T,D)};}
