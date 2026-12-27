/* ================= 武器、技能、護甲、地上物品 =================
   每把武器：wind 出手前搖、dmg 傷害、arm 碎甲、blk 格擋耗體、rec 收招、reach 距離、arc 掃擊寬度、
   gb 破防、cost 體力、sk 兩個技能（E、C）。stab＝左鍵是刺擊，右鍵才是橫掃；dual＝一次出兩刀。 */
const WPN={
  kat:{nm:'武士刀',tip:'均衡，彈刀後的反擊最痛',wind:1,dmg:1.08,arm:1,blk:1,rec:1,reach:0,arc:1,rip:1.25,gb:1,cost:1,sk:['iai','coun']},
  sns:{nm:'劍與盾',tip:'格擋最省體力，架勢最穩',wind:.97,dmg:1.02,arm:.9,blk:.5,rec:.95,reach:-.05,arc:.95,rip:1,gb:1,cost:1,sk:['bash','wall']},
  axe:{nm:'雙手斧',tip:'慢，範圍大，能碎甲',wind:1.6,dmg:1.45,arm:2.1,blk:1.3,rec:1.5,reach:.25,arc:1.25,rip:1,gb:1.7,cost:1.15,sk:['whirl','leap']},
  spr:{nm:'長槍',tip:'左鍵遠距離刺，右鍵橫掃',wind:.95,dmg:.95,arm:1,blk:1.1,rec:.95,reach:.75,arc:1,rip:1,gb:1,cost:.95,stab:1,sk:['tri','swp']},
  dul:{nm:'雙刀',tip:'很快，一次砍兩下，距離短',wind:.6,dmg:.5,arm:.85,blk:1.25,rec:.6,reach:-.15,arc:1,rip:1.1,gb:.7,cost:.62,dual:1,sk:['flur','step']},
  ham:{nm:'大鎚',tip:'最慢，專門破防和擊退',wind:1.75,dmg:1.55,arm:2.4,blk:1.2,rec:1.55,reach:.1,arc:.95,rip:1,gb:2.6,cost:1.2,push:.55,blunt:1,sk:['quake','rage']},
  fst:{nm:'拳套',tip:'最短也最快，連續打中會越打越痛',wind:.42,dmg:.46,arm:1,blk:1.15,rec:.45,reach:-.42,arc:.85,rip:1.15,gb:1,cost:.42,blunt:1,sk:['hund','bang']},
  ton:{nm:'雙枴棍',tip:'兩手各一支，擋下攻擊就能馬上反擊',wind:.58,dmg:.47,arm:1.3,blk:.6,rec:.55,reach:-.25,arc:1.05,rip:1.2,gb:1.1,cost:.6,dual:1,blunt:1,sk:['whrl','guar']},
  scy:{nm:'大鐮刀',tip:'半圈都掃得到，把人勾過來，容易斷肢',wind:1.5,dmg:1.25,arm:1.1,blk:1.35,rec:1.35,reach:.5,arc:2.1,rip:1,gb:1.2,cost:1.15,push:-.45,sk:['reap','phan']},
  odc:{nm:'大太刀',tip:'最長的刀，按住越久砍越痛',wind:1.55,dmg:1.3,arm:1.15,blk:1.2,rec:1.3,reach:.7,arc:1.1,rip:1.1,gb:1.4,cost:1.2,chg:1,sk:['line','moon']},
  nag:{nm:'薙刀',tip:'長又靈活，適合一個打多個',wind:1.1,dmg:.98,arm:.95,blk:1,rec:1,reach:.55,arc:1.45,rip:1,gb:1,cost:1,sk:['mill','lift']},
  kus:{nm:'鎖鐮',tip:'左鍵近身快砍，右鍵甩鎖鏈把人拉過來',wind:.7,dmg:1.03,arm:.9,blk:1.2,rec:.7,reach:-.1,arc:1,rip:1.2,gb:.8,cost:.75,trch:1.7,sk:['hook','chai']},
  trd:{nm:'三叉戟',tip:'左鍵遠刺，還能撒網困住人',wind:1,dmg:1.14,arm:1.15,blk:1.05,rec:1,reach:.6,arc:1,rip:1,gb:1.1,cost:1,stab:1,sk:['net','hurl']},
  bow:{nm:'弓',tip:'按住左鍵拉弓，拉滿最痛，右鍵近身揮砍',wind:.9,dmg:.5,arm:.6,blk:1.6,rec:.9,reach:-.2,arc:.9,rip:1,gb:.6,cost:.8,rng:{k:'arw',dm:20,dr:.85,am:5,rg:2.8,st:8},sk:['rain','back']},
  xbw:{nm:'弩',tip:'一發很重，射完要重新上弦',wind:1,dmg:.5,arm:.7,blk:1.5,rec:1,reach:-.2,arc:.9,rip:1,gb:.8,cost:.8,rng:{k:'blt',dm:32,dr:0,ld:2.7,st:7},sk:['burst','pier']},
  knf:{nm:'飛刀',tip:'出手快，數量有限，右鍵近身揮砍',wind:.6,dmg:.6,arm:.6,blk:1.5,rec:.6,reach:-.25,arc:.95,rip:1.3,gb:.6,cost:.6,rng:{k:'knf',dm:10,dr:0,am:6,rg:1.7,st:5},sk:['fan','shad']}};
for(const k in WPN)WPN[k].id=k;
const WID=Object.keys(WPN),FIST={nm:'空手',tip:''},FANG={nm:'野獸',tip:''},wOf=f=>WPN[f.pl?f.m.w:f.w]||(f.an?FANG:FIST),CW={s:'kat',k:'sns',v:'axe'};
const SK={
  iai:{nm:'居合斬',tip:'衝過去斬斷一整排',cd:8,st:18,dur:.62},coun:{nm:'燕返',tip:'架勢中被打就自動反擊',cd:10,st:12,dur:.95},
  bash:{nm:'盾擊',tip:'撞暈面前的人，加很多破勢',cd:5,st:14,dur:.42},wall:{nm:'盾牆衝鋒',tip:'舉盾往前撞，正面無敵',cd:10,st:20,dur:.8},
  whirl:{nm:'旋風斬',tip:'連掃周圍兩圈',cd:9,st:24,dur:.95},leap:{nm:'躍擊',tip:'跳起來往下劈，碎甲',cd:10,st:22,dur:.85},
  tri:{nm:'三連突',tip:'連刺三下，很遠',cd:7,st:18,dur:.8},swp:{nm:'橫掃千軍',tip:'掃開周圍所有人',cd:9,st:20,dur:.65},
  flur:{nm:'亂舞',tip:'連砍八刀',cd:9,st:24,dur:1.15},step:{nm:'影步',tip:'閃到目標背後',cd:7,st:14,dur:.34},
  quake:{nm:'震地',tip:'砸地，震暈周圍的人',cd:10,st:26,dur:.95},rage:{nm:'戰吼',tip:'六秒內傷害提高、不會被打斷',cd:18,st:10,dur:.65},
  hund:{nm:'百裂拳',tip:'連打十一拳',cd:8,st:24,dur:1.35},bang:{nm:'崩拳',tip:'一拳把人打飛，撞牆更痛',cd:9,st:18,dur:.72},
  whrl:{nm:'旋棍',tip:'邊前進邊連打',cd:8,st:22,dur:1.05},guar:{nm:'封架',tip:'一段時間內擋下每一擊並還手',cd:11,st:14,dur:1.5},
  reap:{nm:'收割',tip:'掃一整圈，砍中越多回越多血',cd:10,st:24,dur:.8},phan:{nm:'死神步',tip:'穿過敵人，途中無敵',cd:8,st:18,dur:.45},
  line:{nm:'一文字',tip:'斬出一直線，很遠',cd:10,st:26,dur:.9},moon:{nm:'月輪',tip:'先退開，再回身大斬',cd:8,st:20,dur:.78},
  mill:{nm:'風車',tip:'邊走邊轉，掃開周圍',cd:10,st:26,dur:1.35},lift:{nm:'挑飛',tip:'把人挑到空中',cd:8,st:16,dur:.6},
  hook:{nm:'鎖喉',tip:'把遠處的人拉到面前',cd:7,st:14,dur:.5},chai:{nm:'旋鎖',tip:'大範圍掃兩圈，消耗敵人體力',cd:10,st:22,dur:.95},
  net:{nm:'撒網',tip:'困住面前的敵人',cd:12,st:14,dur:.5},hurl:{nm:'擲戟',tip:'丟出去貫穿一排人',cd:9,st:18,dur:.65},
  rain:{nm:'箭雨',tip:'讓一塊地方落下箭雨',cd:12,st:20,dur:.65},back:{nm:'後躍射',tip:'往後跳開，射三支箭',cd:7,st:14,dur:.55},
  burst:{nm:'連弩',tip:'連射五發',cd:10,st:18,dur:.85},pier:{nm:'穿心箭',tip:'貫穿所有人',cd:9,st:16,dur:.7},
  fan:{nm:'扇形飛刀',tip:'一次丟五把',cd:8,st:14,dur:.42},shad:{nm:'影襲',tip:'閃到目標背後刺一刀',cd:9,st:16,dur:.45},
  // 職業絕技（V）
  eye:{nm:'心眼',tip:'六秒內每次格擋都是彈刀',cd:26,st:0,dur:.5},holy:{nm:'聖護',tip:'補護甲，自己和附近隊友少受傷',cd:26,st:0,dur:.55},bers:{nm:'狂暴',tip:'七秒內更痛、砍人回血',cd:28,st:0,dur:.65},smok:{nm:'煙霧彈',tip:'五秒內敵人看不到你，下一刀特別痛，回體力',cd:24,st:0,dur:.4},
  heal:{nm:'調息',tip:'自己和附近隊友回血',cd:30,st:0,dur:.8},dule:{nm:'決鬥',tip:'指定一個對手，對他傷害多五成；打倒他回血、回一格鬥志',cd:22,st:0,dur:.5},houn:{nm:'喚獵犬',tip:'叫獵犬幫忙二十六秒',cd:34,st:0,dur:.6},inst:{nm:'戰場本能',tip:'七秒內招式不花鬥志，體力補滿',cd:26,st:0,dur:.45}};
/* 不能擋的招式：推、撞、抓、套、砸地。玩家、敵人、野獸用同一套提示（紫光、紫字、警告聲、方向），
   清單以外的招都擋得住，也不會出現紫光。起手時間見 duel.js 的 CAST，不能擋的一定比較長。 */
const UNB=new Set(['bash','wall','whirl','leap','quake','bang','hook','net','kick','laso','bann','thro','shov']),ubNow=()=>p.state==='skill'&&UNB.has(p.skid);
const isUnb=o=>o.pl||o.m&&o.m.st?(o.m.st==='cast'||o.m.st==='skill'&&o.m.t<.6)&&UNB.has(SKID[o.m.em]):o.state!=='dead'&&!!(o.hv&&['charge','spin','scrape','rush','crouch','leap','wind','strike'].includes(o.state)||o.state==='wind'&&o.adir==='S');
const SKID=Object.keys(SK),ARMORED=['whirl','leap','wall','quake','rage','iai','reap','mill','hund','whrl','bang','line','phan','bers','holy'];
/* 護甲：先幫你吸收一部分傷害，耗盡會碎掉 */
const SUIT={s:{nm:'武士甲',tip:'體力回得快',ap:45},k:{nm:'騎士板甲',tip:'最耐打，走得慢一點',ap:75},v:{nm:'維京鎖甲',tip:'傷害提高一成',ap:55},n:{nm:'忍裝',tip:'翻滾最靈活',ap:32},m:{nm:'僧衣',tip:'輕便',ap:42},d:{nm:'角鬥士護具',tip:'露得多，但靈活',ap:46},h:{nm:'皮甲',tip:'輕便',ap:42},l:{nm:'傭兵半身甲',tip:'耐打',ap:62}};
const itemInfo=i=>i.k==='w'?[WPN[i.v].nm,WPN[i.v].tip]:i.k==='a'?[SUIT[i.v].nm,SUIT[i.v].tip]:['飯糰','回復 35 生命'];
// 護甲剩多少，身上就還有哪幾件
const APV={l:.84,r:.68,tl:.52,tr:.36,h:.18,b:0},apArm=r=>{const o={};for(const k in APV)o[k]=r>APV[k]?1:0;return o};
function wear(k,full=1){p.ak=k;p.apm=SUIT[k].ap;p.ap=p.apm*full}
function wield(w){p.w=w;wp=WPN[w];p.cmb=0}

/* ---------- 地上物品：由房主管理，其他人送出請求 ---------- */
const okItem=a=>Array.isArray(a)&&a.length>=5&&(a[1]==='w'?WPN[a[2]]:a[1]==='a'?SUIT[a[2]]:a[1]==='h')?{id:String(a[0]).slice(0,10),k:a[1],v:a[2],x:num(a[3],-15,15),y:num(a[4],-15,15),ex:a[5]?1:0}:null;
/* 場上同時最多 3 把武器、1 件護甲、2 個飯糰，多的把最舊的換掉；沒人撿 30 秒後消失 */
const ICAP={w:3,a:1,h:2};
function addItem(k,v,x,y,life=30){const c=coop;if(!Net.state.host)return;if(!c.prac){const S=c.items.filter(q=>q.k===k);if(S.length>=ICAP[k]+(k==='a'?0:Math.max(0,c.n-3)))c.items.splice(c.items.indexOf(S[0]),1)}const R=Math.hypot(x,y),m=R>7.6*GS?7.6*GS/R:1;c.items.push({id:'i'+(++c.iid),l:c.prac?1e9:life,k,v,x:x*m,y:y*m})}
const spot=(r0=2.5,r1=7*GS)=>{const a=rnd(0,6.283),r=rnd(r0,r1);return[r*Math.cos(a),r*Math.sin(a)]};
function scatter(n){if(coop.md===5)return;const pool=[...WID].sort(()=>Math.random()-.5);for(let i=0;i<n;i++)addItem('w',pool[i%pool.length],...spot(),60);if(n>1||yes(.5))addItem('a',pick(['s','k','v','l','d']),...spot(),60);addItem('h',0,...spot(),60)}
function loot(f){if(!Net.state.host||coop.prac||coop.md===5)return;const q=Math.random();if(f.an){if(q<.12||f.boss)addItem('h',0,f.x,f.y);return}if(coop.br&&q>.5)return;if((q<.07||f.boss)&&WPN[f.w])addItem('w',f.w,f.x,f.y);else if(q<.12&&SUIT[f.K])addItem('a',f.K,f.x,f.y);else if(q<.2)addItem('h',0,f.x,f.y)}
/* 走過去：飯糰自動吃，裝備按 G 換 */
function stepItems(dt){const c=coop;if(Net.state.host){for(const i of c.items){i.l-=dt;i.ex=i.l<5?1:0}c.items=c.items.filter(i=>i.l>0)}c.pw=Math.max(0,(c.pw||0)-dt);c.nearI=null;if(!alive()||c.over)return;let b=1.35;
  for(const i of c.items){const D=dist(i,p);if(i.k==='h'){if(D<.75&&p.hp<p.max-4&&!c.pw)grab(i);continue}if(i.k==='w'&&i.v===p.w)continue;if(i.k==='a'&&i.v===p.ak&&p.ap>p.apm*.9)continue;if(D<b){b=D;c.nearI=i}}}
function grab(i=coop.nearI){const c=coop;if(!i||c.pw||!alive())return;c.pw=.5;const dw=i.k==='w'?p.w:'';if(Net.state.host)taken(Net.me,i.id,dw,p.x,p.y);else Net.send({k:'pick',id:i.id,dw,x:R2(p.x),y:R2(p.y)})}
function taken(who,id,dw,x,y){const c=coop,n=c.items.findIndex(i=>i.id===id);if(n<0)return;const[i]=c.items.splice(n,1);if(i.k==='w'&&WPN[dw])addItem('w',dw,x+rnd(-.3,.3),y+rnd(-.3,.3));if(who===Net.me)got(i.k,i.v);else Net.send({k:'got',to:who,i:i.k,v:i.v})}
function got(k,v){if(!alive())return;if(k==='w'&&WPN[v]){wield(v);sfx.pick('w');say('換成'+wp.nm,GOLD_,0,120);if(coop.prac)coop.prac.g=1}else if(k==='a'&&SUIT[v]){wear(v);sfx.pick('a');say('穿上'+SUIT[v].nm,GOLD_,0,120)}else if(k==='h'){p.hp=Math.min(p.max,p.hp+35);for(const q in p.inj)p.inj[q]*=.5;sfx.ok();say('生命回復','#8fdc78',0,120)}sendCoop()}
const GOLD_='#ffd75a';

/* ---------- 技能 ---------- */
function skillBtn(n){const id=skOf(n),S=SK[id],cd=p.cd[id]||0;if(!alive()||!['ready','block','emote','wind'].includes(p.state)&&!(p.state==='recover'&&p.t>p.dur*.25)){buf('sk'+n);return}
  if(cd>0){say(S.nm+'還要 '+Math.ceil(cd)+' 秒','#b2b6c4',0,132);sfx.no();return}if((p.sp||0)+1e-6<costOf(n)){say(n===2?'絕技要三格鬥志':'鬥志不足，彈刀、拼刀、砍中會累積','#ff8a5a',0,132);sfx.no();return}if(p.st<S.st*.4){say('體力不足','#ff8a5a',0,132);sfx.no();return}
  p.shot=0;if(wp.rng||['hurl','hook','net','shad','toss'].includes(id))aimFar(9.5);else aimAt(id==='step'||id==='iai'||id==='leap'||id==='bang'||id==='line'?5.5:4);p.f=p.tgo?ang(p,p.tgo):p.face;p.em=SKID.indexOf(id);castGo(id,n);inp.q=0;inp.atk=null;inp.held=null;say(S.nm,GOLD_,0,132);if(coop.prac)coop.prac.k=1;
  sfx.skill(id)}
/* 每一格的技能動作，回傳往前的速度 */
function stepSkill(dt){const id=p.skid,t=p.t,T=p.tgo,D=T?dist(T,p):9,once=(n,at_)=>p.n===n&&t>=at_&&(p.n++,1);let v=0;if(T&&T.state!=='dead'&&t<.2&&id!=='step')turn(p,ang(p,T),14*dt);
  switch(id){
    case'iai':if(t>.2&&t<.4){v=16;for(const f of victims())if(!p.hitS.has(f.id)&&dist(f,p)<1.5){p.hitS.add(f.id);strikeOn(f,'UR',1.6,{ch:.25,push:.2})}}if(once(0,0))p.hitS=new Set();if(once(1,.2)){sfx.eswing();V3.dust(p.x,p.y,10,1.4)}break;
    case'coun':break;
    case'bash':v=t<.16?3:0;if(once(0,.15)&&sweepHit('S',1.7,2.05,.75,{stag:1.2,push:.8}))for(const f of victims())if(dist(f,p)<2.4&&off(p,f)<.8)poise(f,22);break;
    case'wall':v=6.2;if(once(0,0))p.hitS=new Set();for(const f of victims())if(!p.hitS.has(f.id)&&dist(f,p)<1.35&&off(p,f)<1){p.hitS.add(f.id);strikeOn(f,'S',1,{stag:1.2,push:1.4,dm:26})}if(Math.random()<dt*20)V3.dust(p.x,p.y,2);break;
    case'whirl':v=1.6;if(once(0,.12)||once(1,.52)){sfx.eswing();sweepHit(p.n===1?'UR':'DL',1,2.6,7,{ch:.4,push:.35});V3.shock(p.x,p.y,2.5,'#ffe0a0')}break;
    case'leap':v=t<.45?clamp((D-1.2)*3.2,1.5,8):0;if(once(0,.46)){sweepHit('U',1.35,2,7,{ch:0,stag:.8,push:.4});V3.shock(p.x,p.y,2,'#ffb04a');V3.dust(p.x,p.y,16,1.7);shake=6;sfx.brk()}break;
    case'tri':v=1.5;if(once(0,.12)||once(1,.34)||once(2,.56)){sfx.thrust();sweepHit(p.dir,.85,3.3,.3,{ch:.45,one:1,push:p.n===3?.7:0})}break;
    case'swp':if(once(0,.2)){sfx.eswing();sweepHit('T',1.15,3.1,7,{ch:.35,push:1.5});V3.shock(p.x,p.y,3.1,'#ffe0a0');V3.dust(p.x,p.y,12,1.6)}break;
    case'flur':v=1.7;{const n=p.n;if(n<8&&t>=.1+n*.125){p.n++;sfx.swing();sweepHit(DIRS[(n*2+1)%5],.8,2.1,1.1,{ch:.45})}}break;
    case'step':if(once(0,.1)&&T){const a=T.f+Math.PI,x=T.x+1.15*Math.cos(a),y=T.y+1.15*Math.sin(a);V3.dust(p.x,p.y,12,1.3);if(D<6){p.x=x;p.y=y;p.f=ang(p,T);p.vx=p.vy=0}V3.dust(p.x,p.y,10,1);p.bs=1.6}else if(!T)v=8*(1-t/p.dur);break;
    case'quake':if(once(0,.44)){sweepHit('U',1.05,2.9,7,{ch:0,stag:1.1,push:.6});V3.shock(p.x+Math.cos(p.f),p.y+Math.sin(p.f),2.9,'#ffb04a');V3.dust(p.x+Math.cos(p.f),p.y+Math.sin(p.f),24,2.2);shake=8;sfx.quake()}break;
    default:v=newSkill(id,dt,once,T,D);break;
    case'rage':if(once(0,.2)){p.rage=6;V3.shock(p.x,p.y,2.4,'#ff6a4a');shake=4;for(const f of mine())if(dist(f,p)<3)f.cool=Math.max(f.cool,.9)}break}
  if(p.state==='skill'&&p.t>=p.dur){const w=!NOHIT.has(id)&&!p.landed;set(p,'recover',w?.48:.16);p.whiff=w;p.skid=''}return v}
/* 可以砍到的人：敵人，加上混戰對手或（開啟友軍傷害時）隊友 */
const rivals=()=>[...coop.mp.values()].filter(v=>v.id&&v.state!=='dead'&&Net.peers.has(v.id)),victims=()=>coop.pvp||coop.ff?upFoes().concat(rivals()):upFoes(),lockable=()=>coop.pvp?upFoes().concat(rivals().filter(v=>!v.hd)):upFoes();
function strikeOn(f,dir,k,o){p.sko=o;const r=f.pl?hitPl(f,dir,k,o):hitFoe(f,dir,k);p.sko=null;return r}
function sweepHit(dir,k,R,arc,o={}){const H=victims().filter(f=>dist(f,p)<R+(f.boss?.3:0)&&(arc>3||off(p,f)<arc)&&!wall(p,f)).sort((a,b)=>dist(a,p)-dist(b,p)),L=o.one?H.slice(0,1):H.slice(0,6);let n=0;for(const f of L)if(strikeOn(f,dir,k*(p.rage>0?1.3:1),o))n++;if(n>1){stat.multi++;say('打中 '+n+' 人！',GOLD_)}return n}

/* ---------- 打到其他玩家：由被打的人自己判定，格擋不吃虧 ---------- */
const FLIP={U:'U',UL:'UR',UR:'UL',DL:'DR',DR:'DL',T:'T',S:'S'};
function hitPl(m,dir,k,o={}){const rear=off(m,p)>BACK,q=near_(m,1.25);if(p.hid>0)p.hid=.05;let dm=(o.dm||DMG[dir]||8)*p.pow*(o.raw?1:wp.dmg*feelD(m))*power(m)*(p.ak==='v'?1.1:1)*rnd(.92,1.08)*k*(rear?cls('n')?1.75:1.4:1)*(p.fast?cls('s')?1.35:1.1:1)*(p.dgb>0?cls('n')?1.6:1.2:1)*(p.bs||1)*(coop.pvp?.85:.5);p.dgb=0;
  p.landed=true;V3.star3(q,.5,.1);shake=3;stop_=.03;landed(dm);Net.send({k:'ph',to:m.id,d:dir,v:R2(dm),x:R2(p.x),y:R2(p.y),h:o.ch===0?1:0,ub:ubNow()?1:0,n:p.state==='strike'&&p.type==='swing'&&!p.shotHit?1:0,w:R2(feelGb()*(p.pow||1)),g:p.shotHit?1:0,s:o.stag||0,c:sever_(o)?1:0,u:R2(o.push||wp.push||.15)});if(!coop.pvp)say('小心，砍到隊友了','#ff9a5a',0,120);return true}
function gotHit(id,q){const c=coop;if(!(c.pvp||c.ff)||!alive()||c.inv>0||c.over||c.ph!=='fight')return;let v=num(q.v,0,90);const o={x:num(q.x,-15,15),y:num(q.y,-15,15)},a=ang(o,p),dir=FLIP[q.d]||'U',back=off(p,o)>BACK,nm=Net.peers.get(id)?.name||'對手',rep=(r,v)=>Net.send({k:'phr',to:id,r,v});
  if(ghost())return evaded();if(clock-(p.clP||-9)<.4)return;
  if(q.n&&dir!=='T'&&dir!=='S'&&p.type==='swing'&&!p.shot&&(p.state==='strike'&&!p.landed||p.state==='wind'&&p.lockd&&p.minW-p.t<.1)&&off(p,o)<.9){Net.send({k:'phr',to:id,r:4,w:R2(wp.gb*(p.pow||1)),s:p.adir===dir?1:0});clashPl(id,o,num(q.w,.2,9,1),p.adir===dir);return}
  if(p.state==='skill'&&p.skid==='disa'&&!back&&!q.g){disarm(o);say('奪下他的武器！',GOLD_,0,30);rep(5);return}
  if(p.state==='skill'&&(p.skid==='coun'||p.skid==='guar')&&!back&&q.d!=='S'){p.skid==='coun'?counter(o):guarHit(o);rep(2);return}
  if(p.state==='skill'&&p.skid==='wall'&&!back)return rep(1);
  if(p.state==='block'&&!back&&(q.ub||q.d==='S'))say('這招擋不住，看到紫光要閃開','#d89aff',0,132);
  if(p.state==='block'&&!back&&q.d!=='S'&&!q.ub){const w={x:p.x+.35*Math.cos(p.f),u:1.25,y:p.y+.35*Math.sin(p.f)};
    if((p.t<.24*(p.pw||1)&&!(p.noP>0)||p.eye>0)&&!p.mash){stat.perfect++;p.qm=0;gain(.6);if(cls('s'))p.st=Math.min(maxSt(p),p.st+18);p.po=Math.max(0,(p.po||0)-12);p.rip=1;p.tg=id;set(p,'recover',.18);sfx.perfect();V3.spark(w,30,1.5);V3.shock(p.x,p.y,2,'#fff0a0');say('彈刀！',GOLD_,0,30);rep(2);return}
    const ok=p.dir===dir,cst=(ok?COST.match:COST.block)*wp.blk*clamp(v/14,.6,2);if(p.st<cst*.5){take(v*.4,a,id);if(alive())poise(p,200);rep(0);return}
    if(wp.id==='ton')p.rip=.6;spend(p,cst*.5);poise(p,(ok?10:17)*(.4+.6*wp.blk)*clamp(num(q.w,.2,9,1),.6,2.2)*(q.h?2:1));if(q.h&&!p.brk)take(v*.15,a,id);if(p.brk||!alive())return rep(1);p.qm=Math.min(p.qm||0,.4);gain(.08);sfx.clang(undefined,wp.id);V3.spark(w,12);push(p,a,.12);say(ok?'格擋（方向正確）':'格擋','#dfe2e2',0,132);rep(1);return}
  const pt=PART[dir],ex=p.brk>0;if(ex){v=Math.max(v*1.8,32);p.brk=0;sfx.perfect();V3.star3({x:p.x,u:1.3,y:p.y},1.6,.25);slow=Math.max(slow,.2);say('被處決！','#ff5a3a',0,30)}else if(p.state==='cast'&&!(p.rage>0)){v*=1.25;p.skid='';say('起手被打斷！','#ff5a3a',0,30)}else if(p.state==='roll')v*=1.15;if(!ex&&!q.h)poise(p,9);if(pt)wound(p,back?SWAP[pt]||pt:pt,v/36);rep(3,R2(v));if(ex)rep(6);p.lpt=q.c?back?SWAP[pt]||pt:pt:'';take(v,a,id);V3.blood({x:p.x,u:1.2,y:p.y},8);if(!c.pvp)say('被'+nm+'誤傷','#ff9a5a',0,132);if(alive()){push(p,a,num(q.u,0,2));if(!p.brk&&!(p.rage>0)&&!(p.state==='skill'&&ARMORED.includes(p.skid))&&(q.s||ex||!feelHold())){set(p,q.s?'stag':'hit',q.s?Math.min(.8,num(q.s,0,2)):.3);if(ex)p.hn=2}}}
/* 封架：擋下就還手，架勢不結束 */
function guarHit(o){p.f=ang(p,o);sfx.clang();sfx.punch();V3.spark({x:p.x+.4*Math.cos(p.f),u:1.25,y:p.y+.4*Math.sin(p.f)},18,1.2);say('擋下，還手！',GOLD_,0,30);const w=p.pow;p.pow=1;for(const f of victims())if(dist(f,p)<2.6&&off(p,f)<1){strikeOn(f,'DL',1.5,{ch:0,stag:.7,push:.4});break}p.pow=w}
/* 燕返：反擊打你的人 */
function counter(o){p.f=ang(p,o);stat.perfect++;p.qm=0;sfx.perfect();V3.spark({x:p.x+.4*Math.cos(p.f),u:1.25,y:p.y+.4*Math.sin(p.f)},30,1.5);V3.shock(p.x,p.y,2.4,'#fff0a0');slow=.2;say('燕返！',GOLD_);p.adir='DL';p.type='swing';p.pow=1;p.skid='';set(p,'strike',.17);p.done=true;p.landed=true;p.rip=.8;for(const f of victims())if(dist(f,p)<2.7&&off(p,f)<1.2)strikeOn(f,'DL',1.7,{ch:0,stag:.7,push:.4})}
