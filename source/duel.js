/* ================= 攻防克制：架勢、拼刀、鬥志、起手、配招 =================
   架勢 po（0–100）：擋刀、被彈刀、拼刀都會累積，滿了就「破勢」，破勢的人會被處決。
   鬥志 sp（0–3）：彈刀、拼刀、騙招、閃過、砍中才會漲，武器招式花 1、絕技花 3。
   起手 cast：放招前有一段看得到的準備動作，這時挨打就會被打斷，鬥志白花；按 Q 或空白鍵可以收招，退一半。
   克制關係：揮砍 → 推撞；推撞、擒拿 → 格擋；格擋與彈刀 → 揮砍、招式；騙招 → 彈刀；突刺 → 起手與騙招；翻滾 → 推撞、紫光。 */
const BREAK=1.15,PMAX={s:1,k:1.3,v:1.15,n:.8,h:.75,d:1.1,w:.5,b:.9,t:1,g:1.9},GBF={kat:1,sns:1,axe:1.7,spr:1,dul:.8,ham:2.4,ton:1,scy:1.3,odc:1.4,nag:1.1,kus:.8,trd:1.1,bow:.6,non:.5};
const heavyOf=f=>(GBF[f.w]||1)*(f.boss?1.6:1);
/* 累積架勢。對象可以是自己、敵人或其他玩家，不是這台電腦負責的就通知對方 */
function poise(f,v){if(!f||!coop||coop.over)return;if(f.pl){Net.send({k:'po',to:f.id,v:R2(v)});return}
  if(f!==p&&f.owner!==Net.me){Net.send({k:'poi',id:f.id,v:R2(v)});return}
  if(f.state==='dead'||f.brk>0)return;if(f===p&&(!alive()||coop.inv>0))return;f.po=(f.po||0)+v*(f===p?(p.holy>0||p.tm>0?.5:1)*(cls('k')&&p.ap>0?.65:1):1/((PMAX[f.K]||1)*(f.boss&&!f.an?1.9:1)));f.poT=clock;if(f.po>=100)f===p?breakMe():breakE(f)}
function breakE(f){f.po=0;f.brk=f.boss?1.9:1.6;f.hv=0;f.feintAt=0;f.punish=0;f.cl=0;set(f,'stag',f.brk);push(f,ang(p,f),dist(f,p)<4&&!f.vs?.5:.2);icon(f,'sweat',1.6);V3.shock(f.x,f.y,1.7,'#ffd75a');V3.spark({x:f.x,u:1.2,y:f.y},22,1.3);
  if(near6(f)){sfx.brk(f);if(!f.vs||clock-(f.mine||-9)<1.5){stop_=Math.max(stop_,.06);shake=5;say('破勢！快補一刀',GOLD_,0,30)}}}
function breakMe(){p.po=0;p.brk=BREAK;p.st=Math.min(p.st,20);inp.held=null;p.perfect=false;set(p,'stag',BREAK);sfx.brk();shake=6;V3.shock(p.x,p.y,1.7,'#ff5a3a');say('你被破勢了！','#ff5a3a',0,132);
  const f=mine().filter(f=>!f.vs&&f.state==='ready'&&dist(f,p)<3.6).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(f&&yes(.25+.75*DF().punish)){f.cool=0;f.punish=1;f.role='atk'}}
/* 破勢的人挨這一下：處決 */
function execDm(f,dm,so){const w=so&&so.dm!==undefined;f.brk=0;gain(.4);slow=Math.max(slow,.3);stop_=.1;shake=8;coop.hype=Math.min(1.3,coop.hype+.5);sfx.perfect(f);V3.star3({x:f.x,u:1.3,y:f.y},1.6,.25);stat.exec=(stat.exec||0)+1;say('處決！','#ff6a4a',0,30);return Math.max(dm*(w?1.5:2.4),f.boss?30:38)}
/* 鬥志 */
function gain(v){const o=p.sp||0;p.sp=Math.min(3,o+v*(cls('l')?1.3:1));if((p.sp|0)>(o|0)){sfx.tick();p.spT=clock}}
const free_=()=>!!coop.prac;

/* ---------- 拼刀：兩把刀同時砍到一起 ----------
   重兵器會壓過輕兵器；一樣重就互相彈開，看準同方向的人佔便宜。彈開後兩邊都能搶快出下一刀 */
const clashOK=f=>f.owner===Net.me&&!f.vs&&!f.an&&!f.hv&&f.type==='swing'&&f.w!=='non'&&off(f,p)<.9&&off(p,f)<.9&&(f.state==='strike'&&!f.done||f.state==='wind'&&!f.feintAt&&f.dur-f.t<.17);
function clashFx(x,y,n){const q={x,u:1.35,y};sfx.clang(p.w,undefined,q);sfx.perfect(q);V3.spark(q,26+6*Math.min(n,5),1.5);V3.star3(q,1+.2*Math.min(n,4),.18);shake=4+Math.min(n,4);stop_=.07;coop.hype=Math.min(1.3,coop.hype+.25);if(n>=3){slow=Math.max(slow,.18);V3.shock(x,y,2.2,'#fff0a0');sfx.crowd(.12)}}
function chainN(){const c=coop;c.clN=clock-(c.clT||-9)<1.9?(c.clN||0)+1:1;c.clT=clock;return c.clN}
function clash(f){const r=wp.gb*p.pow*(p.fin?1.3:1)/heavyOf(f),n=chainN(),same=p.adir===f.adir;p.landed=true;p.whiff=false;p.cl=clock;f.done=true;f.whiff=false;f.mine=clock;clashFx((p.x+f.x)/2,(p.y+f.y)/2,n);stat.clash=(stat.clash||0)+1;gain(.25);if(coop.prac)coop.prac.cl=1;
  if(r>1.75){poise(f,34);if(!f.brk)set(f,'hit',.38);push(f,ang(p,f),.35);set(p,'recover',.24);say('力氣壓過去了！',GOLD_,0,30);return true}
  if(r<.58){poise(p,30);if(!p.brk)set(p,'hit',.34);push(p,ang(f,p),.35);set(f,'recover',.3);say('太重，壓不住！','#ff9a5a',0,30);return true}
  poise(f,same?24:15);poise(p,same?8:15);if(!p.brk){set(p,'recover',.16);p.rip=Math.max(p.rip,.5)}if(!f.brk){set(f,'recover',.2);f.cl=1}push(f,ang(p,f),n>=3?.4:.14);push(p,ang(f,p),n>=3?.4:.14);say(n>1?'拼刀 '+n+' 連！':same?'拼刀！方向看得準':'拼刀！',GOLD_,0,30);return true}
/* 敵人拼完刀的決定：搶快、騙你一下、退開、或擺好架勢 */
function afterClash(f,D){const df=DF();f.cl=0;f.see=1;f.rx=.05;if(D<2.7&&f.st>18&&yes(.35+.35*Math.min(1,df.link/2))){attackE(f,pick(DIRS),yes(Math.min(.5,df.feint*.2)),.58);return}if(yes(df.bait*.5)&&!(f.cut&24)){hop(f,ang(p,f)+rnd(-.5,.5));return}rest(f,.4);f.guard=p.dir}
/* 對手玩家：兩邊的電腦各自判定，0.4 秒內只算一次 */
function clashPl(id,o,w,sm){if(clock-(p.clP||-9)<.4)return;p.clP=clock;p.landed=true;p.whiff=false;const n=chainN(),r=wp.gb*(p.pow||1)/Math.max(.3,w);clashFx((p.x+o.x)/2,(p.y+o.y)/2,n);gain(.25);
  if(r<.58){poise(p,30);if(!p.brk)set(p,'hit',.34);push(p,ang(o,p),.35);say('太重，壓不住！','#ff9a5a',0,30)}else{poise(p,r>1.75?0:sm?8:15);if(!p.brk){set(p,'recover',r>1.75?.1:.16);p.rip=Math.max(p.rip,.5)}push(p,ang(o,p),.16);say(n>1?'拼刀 '+n+' 連！':'拼刀！',GOLD_,0,30)}}

/* ---------- 武學：任何武器都能配在 C 鍵 ---------- */
const ARTS=['thro','swee','disa','sand','toss','brea'];
Object.assign(SK,{thro:{nm:'過肩摔',tip:'抓住貼身的人甩出去，格擋也沒用',cd:7,st:16,dur:.62},swee:{nm:'掃腿',tip:'低掃周圍，把人絆倒',cd:7,st:14,dur:.5},
  disa:{nm:'空手奪刃',tip:'抓準他出刀的瞬間，把武器打掉',cd:9,st:12,dur:.5},sand:{nm:'潑沙',tip:'讓面前的人看不清，擋不準也砍不準',cd:9,st:10,dur:.42},
  toss:{nm:'擲兵器',tip:'把手上的武器丟出去，很痛，之後要去撿',cd:3,st:12,dur:.5},brea:{nm:'收勢',tip:'調整呼吸，架勢歸零、體力回復',cd:9,st:0,dur:.8}});
for(const k of ARTS)if(!SKID.includes(k))SKID.push(k);
/* 每個職業的絕技可以三選一，第一個是本門的 */
const ULTS={s:['eye','dule','azur'],k:['holy','tmop','bers'],v:['bers','tmop','houn'],n:['smok','eye','inst'],m:['heal','holy','azur'],d:['dule','bers','tmop'],h:['houn','hawk','smok'],l:['inst','dule','heal'],p:['tmop','holy','eye'],o:['hawk','houn','inst'],z:['jagu','smok','bers'],u:['azur','dule','bers']};
const kit=(k=Net.state.char||SET.char)=>{const q=(SET.lo||{})[k]||{},U=ULTS[k]||[CLS[k].sk];return{c:ARTS.includes(q.c)?q.c:'',v:U.includes(q.v)?q.v:U[0]}};
const skOf=n=>n===2?kit().v:n===1&&kit().c||wp.sk[n],costOf=n=>free_()||n<2&&p.fr>0?0:n===2?3:1,cdOf=(id,n)=>Math.max(n===2?6:1.6,SK[id].cd*.3);
/* 起手多久（秒）；沒列到的 0.28。反擊架式幾乎立刻，重招式本身動作就慢 */
const CAST={coun:.05,guar:.06,disa:.05,brea:.06,leap:.3,quake:.32,rage:.16,bang:.32,line:.12,moon:.08,hurl:.14,rain:.16,back:.1,pier:.12,bash:.6,wall:.55,swp:.38,lift:.36,hook:.58,net:.58,drag:.16,laso:.5,gall:.28,pnce:.34,kick:.6,bann:.4,reap:.22,thro:.55,swee:.34,sand:.32,toss:.2,whirl:.55};
const NOHIT=new Set(['coun','guar','disa','brea','rage','bann','rain','gall','net','laso','hook','sand','toss','burst','fan','pier','back','hurl','step',...CSK]);
{const L=['leap','wall','quake','rage','whirl','mill','bang','line','bers','holy','kick','phal','drag','azur','jagu','tmop','bann'];ARMORED.length=0;ARMORED.push(...L)}
function castGo(id,n){const S=SK[id],c=costOf(n);p.sp-=c;p.cs=c;p.cd[id]=cdOf(id,n);spend(p,S.st*.6);p.skid=id;p.n=0;p.pow=1;p.fast=false;p.feinted=false;p.adir='UR';p.landed=false;set(p,'cast',CAST[id]??.38);V3.star3({x:p.x+.3*Math.cos(p.f),u:1.75,y:p.y+.3*Math.sin(p.f)},n===2?1.1:.7,.22)}
function castStop(){if(p.state!=='cast')return;p.sp=Math.min(3,(p.sp||0)+(p.cs||0)*.5);p.cd[p.skid]=1;p.skid='';p.feinted=true;say('收招','#b2b6c4',0,132)}
/* 敵人看到你起手：搶刺打斷、閃開，或先擺好架勢 */
function readCast(f,D,a){const df=DF();if(p.state==='cast'){if(f.rkT===p.cd[p.skid]||f.state!=='ready'||f.vs||off(f,p)>1.1||D>4.2)return;f.rkT=p.cd[p.skid];if(!yes(df.see*.3+df.read*.55))return;
    if(D<2.4+f.rr&&f.st>16&&!(f.cut&2)&&yes(.5)){attackE(f,'T',0,.42);return}if(!f.boss&&!(f.cut&24)&&D<3.4&&yes(UNB.has(p.skid)?.9:.6)){evade(f,a);return}if(!UNB.has(p.skid))f.rk=1}      // 不能擋的招只能閃
  else if(p.state!=='skill')f.rk=0}
/* 繳械 */
function dropW(w,x,y){if(!WPN[w]||w==='fst')return;if(Net.state.host)addItem('w',w,x,y);else Net.send({k:'drop',w,x:R2(x),y:R2(y)})}
function disarm(o){p.f=ang(p,o);sfx.perfect();sfx.clang();slow=.25;shake=5;gain(.5);V3.spark({x:p.x+.4*Math.cos(p.f),u:1.25,y:p.y+.4*Math.sin(p.f)},26,1.5);set(p,'recover',.15);p.skid='';p.rip=.8}
function disarmE(f){disarm(f);f.whiff=true;f.hv=0;if(!f.boss&&!f.an&&f.w!=='non'){dropW(f.w,f.x+rnd(-1,1),f.y+rnd(-1,1));f.nw=1;unarm(f,'l');say('奪下他的武器！',GOLD_,0,30)}else say('震開！',GOLD_,0,30);poise(f,34);if(!f.brk)set(f,'stag',.9)}
function disarmMe(){if(wp.id==='fst'){set(p,'stag',.5);return}const w=p.w;dropW(w,p.x+rnd(-1.2,1.2),p.y+rnd(-1.2,1.2));wield('fst');inp.held=null;set(p,'stag',.6);sfx.clang();sfx.brk();say('武器被打掉了，快去撿！','#ff5a3a',0,132)}
/* 丟出去的兵器：每種武器都是一種飛行物 */
for(const k of WID)PK['w_'+k]={v:15,r:.6};
Object.assign(XSK,{
  thro(t,dt,once){if(once(0,.12)){const f=victims().filter(f=>dist(f,p)<1.85+(f.boss?.3:0)&&off(p,f)<1).sort((a,b)=>dist(a,p)-dist(b,p))[0];p.whiff=!f;sfx.grunt(.7);if(!f)return 0;const[x,y]=moveDir(),a=Math.hypot(x,y)?Math.atan2(y,x):p.f;p.landed=true;
      if(f.pl){strikeOn(f,'S',1,{dm:16,stag:.9,push:1.8});return 0}if(['strike','roll','hop','spinning','rush'].includes(f.state)||f.K==='g'){say('抓不住！','#b2b6c4',0,30);p.landed=false;p.whiff=true;return 0}
      f.po=(f.po||0)+0;strikeOn(f,'S',1,{dm:16,stag:1.2,push:.1});poise(f,22);if(f.hp>0){f.lf=.6;fling(f,a,f.boss?1.2:3.4)}V3.dust(p.x,p.y,12,1.4);shake=6;say('過肩摔！',GOLD_,0,30)}return t<.12?3.5:0},
  swee(t,dt,once){if(once(0,.16)){sfx.swing('ham');V3.dust(p.x,p.y,14,1.5);for(const f of victims())if(dist(f,p)<2.25&&!wall(p,f)&&strikeOn(f,'DL',1,{dm:9,ch:.1,stag:f.an?.5:1.15,push:.15}))poise(f,12)}return t<.16?2.5:0},
  disa(){return 0},
  sand(t,dt,once){if(once(0,.12)){sfx.swing('knf');for(let i=1;i<5;i++)V3.dust(p.x+Math.cos(p.f)*i*.7,p.y+Math.sin(p.f)*i*.7,8,1.2);for(const f of victims())if(dist(f,p)<3.4&&off(p,f)<.65&&!wall(p,f)){if(f.pl)Net.send({k:'snd',to:f.id});else if(f.owner===Net.me)blindE(f);else Net.send({k:'snd',id:f.id});gain(.1)}}return 0},
  toss(t,dt,once){if(once(0,.16)){if(wp.id==='fst'){say('手上沒有武器可以丟','#b2b6c4',0,132);return 0}const w=p.w,T=p.tgo;sfx.shot('trd');fire('w_'+w,40*Math.sqrt(WPN[w].dmg||1),0,{ch:.25,stag:.9,push:.9});const d=T?Math.min(8,dist(T,p)+.6):6;dropW(w,p.x+Math.cos(p.f)*d,p.y+Math.sin(p.f)*d);wield('fst');say('武器丟出去了，先用拳頭','#ffe27a',0,120)}return 0},
  brea(t,dt,once){if(once(0,.5)){p.po=0;p.st=Math.min(maxSt(p),p.st+45);V3.shock(p.x,p.y,1.4,'#a8f0ff');sfx.ok();say('架勢穩住了','#a8f0ff',0,120)}return 0}});
function blindE(f){if(f.an&&f.boss)return;f.bd=2.6;f.see=0;f.hv=0;f.feintAt=0;if(!f.boss)set(f,'hit',.45);icon(f,'sweat',2.4)}

/* ---------- 每一步 ---------- */
function duelTick(dt){const c=coop;for(const f of c.ents.values()){if(f.owner!==Net.me)continue;if(f.brk>0&&((f.brk-=dt)<=0||f.state!=='stag'))f.brk=0;f.bd=Math.max(0,(f.bd||0)-dt);if(f.po>0&&clock-(f.poT||0)>1.5)f.po=Math.max(0,f.po-dt*11)}
  if(p.brk>0&&((p.brk-=dt)<=0||p.state!=='stag')){p.brk=0;if(p.state!=='hit')p.shU=clock+.9}      // 破勢站起來有一小段不會再被連
  p.noP=Math.max(0,(p.noP||0)-dt);p.fr=Math.max(0,(p.fr||0)-dt);if(p.po>0&&clock-(p.poT||0)>1.2)p.po=Math.max(0,p.po-dt*(p.state==='block'?9:17)*(cls('m')?1.4:1));if(c.ph==='fight'&&alive())p.sp=Math.min(3,(p.sp||0)+dt*.02);if(free_())p.sp=3}
function duelEvent(id,q){const f=coop.ents.get(q.id);
  if(q.k==='po'){if(q.to===Net.me&&(coop.pvp||coop.ff)&&alive()&&!ghost())poise(p,num(q.v,0,60))}
  else if(q.k==='poi'){if(f&&f.owner===Net.me)poise(f,num(q.v,0,80))}
  else if(q.k==='snd'){if(q.to===Net.me){if((coop.pvp||coop.ff)&&alive()&&!ghost()&&!(p.state==='block'&&p.t<.3)){p.dizzy=2;p.noP=2.4;if(p.state==='cast')p.skid='';if(p.state!=='strike')set(p,'hit',.35);say('沙子進眼睛了！','#ff9a5a',0,132)}}else if(f&&f.owner===Net.me&&f.state!=='dead')blindE(f)}
  else if(q.k==='drop'){if(Net.state.host&&WPN[q.w])addItem('w',q.w,num(q.x,-15,15),num(q.y,-15,15))}
  else return false;return true}
