/* ================= 戰鬥核心（第三人稱、自由走動） =================
   世界是俯視的平面座標（公尺），f＝面向的角度。
   每個敵人由「牠正在打的那個玩家」的電腦計算，所以格擋時機不受網路延遲影響；
   其他人看到的是同步過來的狀態，從旁邊砍中就是「夾擊」。 */
const DMG={U:25,UL:21,UR:21,DL:18,DR:18,T:17,S:8};
const COST={swing:15,thrust:12,bash:15,feint:4,dodge:12,roll:10,block:18,match:9,perfect:2,run:9};
const REACH={lunge:1.7,bash:1.9,swing:2.15,thrust:2.5};
const ARC={U:.55,UL:1.1,UR:1.1,DL:1.2,DR:1.2,T:.32,S:.7};     // 每種攻擊左右各能掃到多寬（弧度）
const PART={U:'h',UL:'l',UR:'r',DL:'tl',DR:'tr',T:'b'},SWAP={l:'r',r:'l',tl:'tr',tr:'tl'};
const GEAR=['tl','tr','b','l','r','h'];
const ARMOR={h:30,l:30,r:30,tl:24,tr:24,b:40};
const PNAME={h:'頭',l:'手臂',r:'手臂',tl:'腿',tr:'腿',b:'胸口'},GNAME={h:'頭盔',l:'肩甲',r:'肩甲',tl:'腿甲',tr:'腿甲',b:'胸甲'};
const HURT={h:'頭暈目眩',l:'出刀變慢',r:'出刀變慢',tl:'腳步變慢',tr:'腳步變慢',b:'體力變少'};
const REGEN=25,PST=140,PREG=1.3,FIELD=8.7*GS,BACK=1.75;                 // 場地半徑；超過 BACK 弧度算背後
const FOE={
  s:{nm:'武士',  hp:72, ak:.8, sp:1,   m:{win:.34,wind:.76,feint:.25,combo:.28,cool:[.9,2],  react:.2, def:.72,perf:.1, dmg:.72}},
  k:{nm:'騎士',  hp:85, ak:1.35,sp:.88,sw:.45,m:{win:.34,wind:.78,feint:.1,combo:.2,cool:[1,2.1],react:.18,def:.84,perf:.05,dmg:.7}},
  v:{nm:'維京人',hp:110,ak:.7, sp:.95,m:{win:.34,wind:1.02,feint:.12,combo:.12,cool:[1.1,2.2],react:.26,def:.42,perf:0,dmg:1.1,bc:1.7,poise:24,miss:1.15}},
  n:{nm:'忍者',hp:60,ak:.5,sp:1.15,m:{win:.34,wind:.68,feint:.4,combo:.35,cool:[.8,1.8],react:.14,def:.5,perf:.05,dmg:.66}},
  h:{nm:'弓手',hp:56,ak:.5,sp:1.05,m:{win:.34,wind:.95,feint:0,combo:0,cool:[1.9,3.2],react:.2,def:.2,perf:0,dmg:.72}},
  d:{nm:'角鬥士',hp:92,ak:.7,sp:1,m:{win:.34,wind:.86,feint:.2,combo:.2,cool:[.9,2],react:.2,def:.62,perf:.05,dmg:.85}},
  // 野獸：an＝1，沒有盔甲，不會格擋；hg 頭上標示的高度，hh 身體高低的比例
  w:{nm:'狼',hp:34,ak:0,an:1,sp:1.2,hg:1.35,hh:.5,m:{win:.34,wind:.5,feint:0,combo:0,cool:[1,2.2],react:.1,def:0,perf:0,dmg:.52,miss:.75}},
  b:{nm:'野豬',hp:92,ak:0,an:1,sp:1,hg:1.45,hh:.52,m:{win:.34,wind:.55,feint:0,combo:0,cool:[1.2,2.4],react:.1,def:0,perf:0,dmg:.85,poise:22,miss:.9,bc:1.4}},
  t:{nm:'老虎',hp:115,ak:0,an:1,sp:1.15,hg:1.6,hh:.65,m:{win:.34,wind:.6,feint:0,combo:0,cool:[1,2.2],react:.1,def:0,perf:0,dmg:.85,poise:12,miss:.9,bc:1.2}},
  g:{nm:'裂山巨熊',hp:122,ak:0,an:1,sp:.95,hg:2.6,hh:1,m:{win:.34,wind:.8,feint:0,combo:0,cool:[.7,1.5],react:.1,def:0,perf:0,dmg:.88,poise:44,miss:.9,bc:1.7}}};
/* 每一波的敵人：n 忍者、h 弓手、d 角鬥士、s 武士、k 騎士、v 維京人、B 人類霸主、w 狼、b 野豬、t 老虎、G 熊霸主。
   0 闖關、3 猛獸場、2 大混戰（不同陣營互打），再依玩家人數 */
const WAVES={
  0:{1:['s','ww','kh','bv','G','tn','B'],2:['ss','www','khs','bvd','G','tnv','Bhs'],3:['sss','wwwww','kkhs','bbvd','Gw','ttnd','Bkhn'],
    4:['ssss','wwwwwww','kkhss','bbvvd','Gww','ttnnd','Bkhns'],5:['sssss','wwwwwwww','kkkhss','bbbvvd','Gwww','tttnnd','Bkkhns']},
  3:{1:['ww','bw','t','bt','G'],2:['www','bbw','tw','tbw','Gw'],3:['wwwww','bbww','ttw','tbbw','Gt'],4:['wwwwww','bbbww','ttww','ttbbw','Gtw'],5:['wwwwwww','bbbwww','tttww','ttbbww','Gttw']},
  2:{1:['sskh','vdwww','snkhvd','tbwwsnk','BvGw'],2:['ssnkkh','vvdwwww','snkhvdw','ttbwwsnnk','BvdGww'],3:['ssnkkhv','vvdwwwwb','ssnkkhvvd','ttbwwssnkh','BvdsGwww'],
    4:['ssnkkhvv','vvddwwwwb','ssnkkhvvdd','ttbbwwssnkh','BvdsGwwww'],5:['sssnkkhvv','vvddwwwwbb','sssnkkkhvvd','ttbbwwssnkkh','BvdssGwwwb']}};
const WTIP={0:['小心背後','狼會從側面撲咬，看準了擋','弓手的箭可以擋，抓準時機能打回去','野豬衝過來就往旁邊翻滾','紫光的招式不能擋，快閃開','老虎伏低就是要飛撲','最後的對手'],3:['狼會從側面撲咬，看準了擋','野豬撞空會撞牆暈倒','老虎伏低就是要飛撲','兩種野獸一起來了','紫光的招式不能擋，快閃開'],2:['讓他們先打，再撿便宜','維京人對上狼群','三個陣營搶一座擂台','野獸衝進戰場了','兩個霸主同時登場']};
const BG=['s','v','k','s','v','k','v'],ESC={s:'s',k:'k',v:'v',B:'v',w:'w',b:'b',t:'t',G:'g',n:'n',h:'h',d:'d'},NWV=()=>coop.md===4?TTOP:coop.md===5?STK.N:WAVES[coop.md][1].length;
/* ================= 爬塔（PVE，五十層） =================
   每十層一個區域，第十層是 BOSS。樓層越高，敵人血量、盔甲、傷害、出手速度和頭腦都往上加；
   打倒 BOSS 後體力護甲全滿、戰力提升，並解鎖下一區的起點。樓層編號就是 coop.wave。 */
const TTOP=50,TSTART=[1,11,21,31,41];
const towerTier=n=>clamp((Math.max(1,n)-1)/10|0,0,4);
const TZONE=[['道場','s','武士和野狼，先把格擋練熟'],['竹林','j','忍者愛用騙招，老虎會繞背'],['城塞','k','騎士盔甲厚，突刺和重擊比較有用'],['峽灣','v','維京人打得重，別硬擋'],['天頂','n','各路好手混在一起']];
/* 一個人玩時的敵人，代號和 WAVES 一樣 */
const TFLOOR=[
  ['s','ww','sh','sww','kh','ssh','kwww','sshww','kksh'],
  ['nn','nww','nnh','tn','nnhh','ntww','nnnh','ttnh','nnnthh'],
  ['kk','kkh','ksh','kkb','kkhh','kksbb','kkshh','kkkbh','kkkshh'],
  ['vv','vww','vdh','vvb','ddvh','vvbbw','vvddh','vvvtb','vvvddh'],
  ['snkv','ttddh','kkvvh','nnnttw','kvdsnh','vvkkbbh','sdnkvht','ttbbkkv','skvndhtt']];
const TPOOL=['swh','nwh','ksh','vdw','kvnt'];   // 多一個玩家就從這裡加人
/* BOSS：list 開場陣容，K 職業，w 武器，hp/arm/dm 倍率，m 出招習慣，sum 掉血到三分之二、三分之一時叫來的援軍，chg 會衝撞 */
const TBOSS={
  10:{list:'G',nm:'裂山巨熊',tip:'紫光衝撞往旁邊翻滾，引牠撞牆'},
  20:{list:'Bn',nm:'忍首 影丸',K:'n',w:'dul',hp:2,dm:1.35,sum:'n',tip:'雙刀快、騙招多，看清楚再擋',m:{wind:.74,feint:.55,combo:.55,cool:[.5,1.2],def:.6,poise:0}},
  30:{list:'Bh',nm:'鐵壁將軍',K:'k',w:'sns',hp:1.5,arm:1.5,sum:'kh',tip:'盾很硬，用推撞破防、突刺穿甲',m:{wind:.82,def:.88,perf:.12,combo:.35}},
  40:{list:'Bww',nm:'血斧狂王',K:'v',w:'axe',hp:1.15,sum:'ww',tip:'快倒下時會發狂，留一手翻滾',m:{wind:.88,combo:.3,cool:[.55,1.2]}},
  50:{list:'B',nm:'塔主 天下無雙',K:'s',w:'odc',hp:2.3,dm:1.2,arm:1.3,sum:'skn',chg:1,tip:'最後一層，旋風斬和衝撞都不能擋',m:{wind:.76,feint:.45,combo:.55,cool:[.45,1],def:.8,perf:.12,poise:40}}};
const floorOf=id=>+(/^[et]\w*w(\d+)$/.exec(id)||[])[1]||coop.wave||1;
/* 血量每區像鋸齒：剛打倒 BOSS 的前幾層喘口氣，越接近下一個 BOSS 越硬。第一區起伏較小 */
const towerUp=n=>{const u=n-1;return{hp:(1+u*.028)*(1+.02*(u%10-4)*Math.min(1,u/10)),arm:1+u*.012,dm:1+u*.015,wind:1-u*.004}};
/* 敵人的頭腦：第 1 層是新手，第 50 層是修羅，中間一層一層漸進 */
const tdf=[];
function towerDF(n){n=clamp(n|0||1,1,TTOP);if(tdf[n])return tdf[n];const L=(n-1)/(TTOP-1)*(DIFF.length-1),i=Math.min(DIFF.length-2,L|0),t=L-i,a=DIFF[i],b=DIFF[i+1],o={nm:'爬塔'};for(const k in a)if(typeof a[k]==='number')o[k]=a[k]+(b[k]-a[k])*t;o.atk=Math.round(o.atk);return tdf[n]=o}
function towerList(n,players){const t=towerTier(n),P=TPOOL[t];let L=TBOSS[n]?TBOSS[n].list:TFLOOR[t][(n-1)%10];const extra=(players-1)*(TBOSS[n]||n<=25?1:2);for(let i=0;i<extra;i++)L+=P[(n*7+i)%P.length];return L.slice(0,9+Math.max(0,players-3))}
const towerMap=n=>n>=TTOP?'r':TZONE[towerTier(n)][1];
/* 可以從哪一層開始：打倒過那一區前面的 BOSS 才行 */
const towerStart=()=>TSTART.includes(SET.tfl)&&SET.tfl<=(SET.tower|0)+1?SET.tfl:1;
function towerRecord(n){if(n>(SET.tower|0))SET.tower=n;if(n%10===0&&n<TTOP)SET.tfl=n+1;save()}
/* 打倒過幾個 BOSS，體力上限就加幾次 */
function towerGrow(){const mx=100+10*towerTier(coop.wave);if(mx!==p.max){if(alive())p.hp=Math.max(1,p.hp+mx-p.max);p.max=mx;p.vis=p.hp}}
function towerRest(){const c=coop,n=c.wave,boss=n%10===0;towerRecord(n);
  if(!alive())revive(boss?p.max:50);else p.hp=Math.min(p.max,p.hp+(boss?p.max:p.max*.4));
  for(const k in p.inj)p.inj[k]*=boss?0:.5;
  if(boss){p.ap=p.apm;p.sp=Math.min(3,(p.sp||0)+1);banner('第 '+n+' 層攻破','體力護甲全滿，戰力提升。可以從第 '+(n+1)+' 層重新開始','#8fdc78')}
  else banner('第 '+n+' 層通過','喘口氣，往上走','#8fdc78')}
function towerIntro(){const c=coop,n=c.wave,B=TBOSS[n],Z=TZONE[towerTier(n)];towerGrow();
  if(B){banner('第 '+n+' 層　'+B.nm,B.tip,'#c77dff');B.list[0]==='G'?sfx.bear():sfx.gong()}
  else{const first=(n-1)%10===0||n===1;banner('第 '+n+' 層'+(first?'　'+Z[0]:''),first?Z[2]:'','#ff7a4a');if(/[wt]/.test(towerList(n,1)))sfx.howl()}}
function towerSummon(f){if(upFoes().length>=5)return;for(const k of f.sum){const a=rnd(0,6.28),o=mkFoe(k,'t'+(Math.random()*1e5|0).toString(36)+'w'+coop.wave,7.6*GS*Math.cos(a),7.6*GS*Math.sin(a));coop.ents.set(o.id,o)}say(f.nm+'叫來援軍','#ff9a5a',0,120)}

const DIRS=['U','UL','UR','DL','DR'],OPP={U:'U',UL:'DR',UR:'DL',DL:'UR',DR:'UL'};
/* 難度只改敵人的頭腦，血量、傷害、出手速度、人數每一級都一樣。
   atk 幾個人會一起上　gap 前後兩人出手的間隔　sync 接在同伴後面夾擊　see 看到你舉刀會擋的機率　rx 多慢才反應過來
   read 不被你的騙招騙到　feint 自己用騙招　punish 抓你揮空、破勢　bait 退半步引你揮空　evade 用翻滾閃
   hold 等你翻滾落地才出刀　learn 記住你的習慣　aim 挑你沒防的方向和受傷的部位　lead 預判你的走位　parry 彈開你的刀　link 連段　cool 猶豫多久 */
const DIFF=[
  {nm:'新手',tip:'一次只來一個，也不會騙你',atk:1,gap:0.95,sync:0,see:0.3,rx:0.22,read:0,feint:0,punish:0.05,bait:0,evade:0,hold:0,learn:0,aim:0,lead:0,parry:0,cool:1.6,link:0.3},
  {nm:'老練',tip:'會繞到背後，會抓你揮空',atk:2,gap:0.62,sync:0.1,see:0.62,rx:0.1,read:0.1,feint:0.4,punish:0.25,bait:0.08,evade:0.08,hold:0.05,learn:0.2,aim:0.15,lead:0,parry:0.4,cool:1.3,link:0.7},
  {nm:'高手',tip:'會用騙招，記得你的習慣',atk:2,gap:0.45,sync:0.35,see:0.82,rx:0.03,read:0.35,feint:0.9,punish:0.5,bait:0.25,evade:0.25,hold:0.35,learn:0.5,aim:0.4,lead:0.3,parry:0.8,cool:1,link:1.1},
  {nm:'宗師',tip:'前後夾擊，等你翻滾落地',atk:2,gap:0.3,sync:0.7,see:0.95,rx:-0.03,read:0.7,feint:1.5,punish:0.8,bait:0.5,evade:0.5,hold:0.7,learn:0.8,aim:0.7,lead:0.7,parry:1.8,cool:0.72,link:2},
  {nm:'修羅',tip:'看穿騙招，引你揮空再反擊',atk:2,gap:0.18,sync:1,see:1,rx:-0.08,read:0.97,feint:2.2,punish:1,bait:0.8,evade:0.75,hold:0.95,learn:1,aim:0.95,lead:1,parry:3.5,cool:0.45,link:3}];
/* 起手整體拉長：人形慢 15%、野獸慢 20%，任何一刀從舉起到出手至少 WMIN 秒，看得到也來得及擋 */
const WMIN=.62;for(const k in FOE)FOE[k].m.wind*=FOE[k].an?1.2:1.15;for(const k in TBOSS)if(TBOSS[k].m&&TBOSS[k].m.wind)TBOSS[k].m.wind*=1.15;
/* 整體節奏：每一級的出手間隔和冷卻都乘同一個數，難度之間的差別不變 */
const PACE=1.3;for(const d of DIFF){d.gap*=PACE;d.cool*=PACE}
const yes=q=>Math.random()<q;
/* 表情動作。dur 0＝做到你移動為止 */
const EMO=[['taunt','嘲諷','附近敵人改追你，而且防守變差',1.8],['cheer','歡呼','自己和附近隊友回復體力',2.2],['bow','敬禮','武士會回禮',2.1],['point','集火','標記敵人給隊友看',1.5],['laugh','大笑','',2.2],['clap','鼓掌','',2.2],['dance','跳舞','',0],['sit','坐下','',0]];
const DN={U:'上',UL:'左上',UR:'右上',DL:'左下',DR:'右下',T:'突刺'};
const ESTATE=['ready','wind','strike','recover','block','hit','stag','back','dead','roar','hop','emote','fear','charge','spin','spinning','roll','scrape','rush','crouch','leap'],ADIR=['U','UL','UR','DL','DR','T','S'];
const num=(v,a,b,z=0)=>Number.isFinite(+v)?clamp(+v,a,b):z,ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const wrap=a=>{a=(a+Math.PI)%(2*Math.PI);return(a<0?a+2*Math.PI:a)-Math.PI},R2=v=>Math.round(v*100)/100;
const turn=(o,to,sp)=>{o.f=wrap(o.f+clamp(wrap(to-o.f),-sp,sp))};
const off=(a,b)=>Math.abs(wrap(ang(a,b)-a.f));       // b 偏離 a 正面多少

let coop=null,p=null,wp=null;
const lv=(f,k)=>f.inj[k]>=1?2:f.inj[k]>=.5?1:0,armLv=f=>lv(f,'l')+lv(f,'r'),legLv=f=>lv(f,'tl')+lv(f,'tr');
function wound(f,k,v){const a=lv(f,k);f.inj[k]=Math.min(1.2,f.inj[k]+v);return lv(f,k)>a}
/* 連續受擊保護（玩家和敵人都一樣）：短時間內連續被打到，每一下的硬直越來越短。
   玩家連中三下就「穩住」HOLD 秒：這段時間照樣會受傷（七成），但不會再被打到動不了。破勢不算在內。 */
const HOLD=1.3,HSTUN=[1,.75,.5],ESTUN=[1,1,.8,.6,.45],held_=()=>p.shU>clock,mercy=f=>!f.vs&&!p.brk&&(held_()||p.hn>=2&&clock<p.hnT+.6);
function stun(f,dur){const me=f===p;if(me&&held_())return 0;if(f.hnC===clock)return dur*f.hnK;if(clock>(f.hnT??-9)+.75)f.hn=0;f.hn=(f.hn||0)+1;const L=me?HSTUN:ESTUN;f.hnK=f.boss?1:L[Math.min(f.hn,L.length)-1];f.hnC=clock;dur*=f.hnK;f.hnT=clock+dur;
  if(me&&f.hn>=3){f.shU=clock+dur+HOLD;f.hn=0;say('穩住了，快脫身或反擊','#a8f0ff',0,112)}else if(me&&f.hn===2&&canEsc())say('按空白鍵掙脫','#ffe27a',0,112);return dur}
function set(f,s,dur){if((s==='hit'||s==='stag')&&coop&&!(f.brk>0)){dur=stun(f,dur);if(!dur){if(p.state==='cast'){p.state='ready';p.t=0}return}}f.state=s;f.t=0;f.dur=dur;f.done=false}
const maxSt=f=>(50+50*f.hp/f.max-9*lv(f,'b'))*(f===p?PST/100:1);     // 玩家的體力上限是敵人的 1.4 倍，回復快三成；敵人不變，格擋與彈刀消耗也不變
function spend(f,c){f.st=Math.max(0,f.st-c);f.rest=.5}
function fighter(hp){return{hp,max:hp,st:100,state:'ready',t:0,dur:1,adir:'U',rest:0,vis:hp,inj:{h:0,l:0,r:0,tl:0,tr:0,b:0},dizzy:0,x:0,y:0,f:0,vx:0,vy:0,flash:0,cut:0}}
const alive=()=>p.state!=='dead',upAll=()=>[...coop.ents.values()].filter(f=>f.state!=='dead'),upFoes=()=>upAll().filter(f=>!f.ally),mine=()=>upFoes().filter(f=>f.owner===Net.me);
const mates=()=>[...Net.peers].filter(([id,s])=>id!==Net.me&&s.g).map(([id,s])=>({id,name:s.name,char:s.char,...s.g.me}));
const at=(o,u=1.15)=>V3.project(o.x,u,o.y)||{x:-99,y:-99},near_=(o,u)=>({x:o.x+(p.x-o.x)*.14,u,y:o.y+(p.y-o.y)*.14});
const DF=n=>coop.md===4?towerDF(n||coop.wave):coop.md===5?STK.df():DIFF[coop.df]||DIFF[1],hash=t=>[...t].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;
const icon=(o,k,l=1.4)=>{o.ic=k;o.icT=l};            // 頭上的情緒圖示

function mkFoe(kind,id,x,y){const boss=kind==='B'||kind==='G',fl=coop.md===4?floorOf(id):0,U=fl?towerUp(fl):null,B=fl&&boss&&TBOSS[fl]||null,K=B&&B.K||ESC[kind],F=FOE[K],hp=F.hp*(boss?1.9+.75*coop.n:1)*(U?U.hp*(B&&B.hp||1):1),f=fighter(hp),arm={};
  for(const k in ARMOR)arm[k]=ARMOR[k]*F.ak*(boss?1.5:1)*(U?U.arm*(B&&B.arm||1):1);
  Object.assign(f,{id,K,boss,kd:kind,an:F.an||0,hg:F.hg||(boss?2.85:2.25),hh:F.hh||1,vs:'',tt:rnd(0,.6),nm:B?B.nm:kind==='B'?'擂台霸主':F.nm,chg:B&&B.chg||0,sum:B&&B.sum||'',w:B&&B.w?B.w:F.an?'fang':(h=>K==='k'?'sns':boss?'axe':K==='h'?'bow':K==='d'?'trd':K==='n'?['kus','dul','ton'][h%3]:K==='s'?['kat','kat','spr','odc','nag','dul'][h%6]:['axe','axe','ham','scy'][h&3])(hash(id)>>3),va:boss?0:1+hash(id)%3,role:'wait',slot:1.2,sd:pick([-1,1]),ph:0,mad:0,rr:0,ic:'',icT:0,hv:0,sw:F.sw||.8,sp:F.sp,m:(m=>({...m,dmg:m.dmg*.88,feint:Math.min(.75,m.feint*DF(fl).feint),perf:m.perf*DF(fl).parry,combo:Math.min(.7,m.combo*DF(fl).link),cool:m.cool.map(v=>v*DF(fl).cool)}))({...(kind==='B'?{...F.m,wind:.9,cool:[.6,1.4],def:.55,poise:40}:F.m),...(B&&B.m)}),x,y,f:ang({x,y},{x:0,y:0}),tx:x,ty:y,tf:0,guard:'U',cool:rnd(1.2,2.4),think:0,chain:0,seenDir:null,arm,mem:{},fr:0,known:null,owner:Net.me,ep:1,seen:clock,flank:0,orb:pick([-1,1])});const Q={spr:[1.06,.95,0,.55],dul:[.84,.72,.25,0],ham:[1.12,1.18,-.05,.05],odc:[1.2,1.25,-.1,.5],nag:[1.05,1,.05,.4],scy:[1.15,1.12,0,.4],trd:[1,1,0,.45],kus:[.92,.95,.1,.1],ton:[.88,.85,.2,-.1]}[f.w];if(Q){f.m={...f.m,wind:f.m.wind*Q[0],dmg:f.m.dmg*Q[1],combo:f.m.combo+Q[2]};f.rr=Q[3]}if(f.an)f.rr=REAR[K];if(U)f.m={...f.m,dmg:f.m.dmg*U.dm*(B&&B.dm||1),wind:f.m.wind*U.wind};if(coop.pvp)f.br=1;return f}
function startCoop(prac){const seats=lobby.seats(),n=Math.max(1,seats.length),i=seats.indexOf(Net.me),pv=!prac&&lobby.host().mode===1,r0=pv?5.4*GS:2.2,a=(i<0?rnd(.5,n):i)*6.283/(pv?n:Math.max(3,n));   // 剛進房、還沒排到座位時先隨便站，才不會疊在一起
  coop={df:clamp(([...Net.peers.values()].find(s=>s.host)||{}).df??1,0,DIFF.length-1),prac:prac?{i:0,n:0,x:0,y:0}:null,hb:0,hd:0,hpf:0,proj:[],fields:[],hype:0,mark:null,dirT:0,hurtA:[],ents:new Map(),gone:new Set(),mp:new Map(),items:[],iid:0,pvp:lobby.host().mode===1,ff:lobby.host().ff,wins:{},champ:'',feed:[],n,md:!prac&&(Net.on?[2,3,4]:[2,3,4,5]).includes(lobby.host().mode)?lobby.host().mode:0,br:!prac&&(lobby.host().mode===1||lobby.host().mode===2),wave:0,ph:'rest',t:n>1?4:3,lock:null,cy:a+Math.PI,cp:.0,cd:3.3,out:0,rev:0,kills:0,inv:0,id:0,over:'',threat:null,ganged:0,rx:160,ry:78};
  if(coop.md===4)coop.wave=(lobby.host().tf||1)-1;
  p=fighter(100);p.st=PST;wield(CW[Net.state.char]);wear(Net.state.char);Object.assign(p,{x:r0*Math.cos(a),y:r0*Math.sin(a),f:a+Math.PI,dir:'U',lastQ:-9,rip:0,po:0,brk:0,sp:1,fr:0,noP:0,perfect:false,cd:{},rage:0,bs:0,hitS:new Set(),em:0,skid:'',am:{},hc:0,bk:''});clock=0;endT=0;stat={gear:0,perfect:0,hits:0,taken:0,back:0,multi:0,dmg:0,kills:0,rev:0};
  slow=stop_=shake=0;msgs=[];ban=null;wheel=null;paused=false;V3.clear();Object.assign(inp,{w:0,a:0,s:0,d:0,q:0,held:null,atk:null,atkT:-9,r:0,sh:0});if(coop.prac)WID.forEach((w,i)=>{const a=i*6.283/WID.length;addItem('w',w,6.9*GS*Math.cos(a),6.9*GS*Math.sin(a))});else scatter(coop.pvp?Math.max(3,n):n>3?3:2);scene='fight';if(!coop.prac&&Net.state.host)coop.map=coop.md===4?towerMap(coop.wave+1):MAP.next(coop,lobby.host().map|0,1);bgk=coop.map||'s';coop.items.forEach(MAP.free);render();lock();sendCoop()}

/* ---------- 封包 ---------- */
const packE=f=>[f.id,f.kd,R2(f.x),R2(f.y),Math.round(f.hp),f.max|0,Math.round(f.st),ESTATE.indexOf(f.state),R2(f.t),R2(Math.min(f.dur,9)),ADIR.indexOf(f.adir),ADIR.indexOf(f.guard),GEAR.map(k=>Math.max(0,Math.round(f.arm[k]))),f.ep,GEAR.map(k=>lv(f,k)),R2(f.f),f.hv?1:0,f.icT>0?f.ic:'',f.em|0,f.cut|0,f.vs||'',f.ally?1:0,R2(f.lf||0),f.brk>0?-1:Math.round(f.po||0),f.nw?1:0];
function readE(a,from,force){if(!Array.isArray(a)||a.length<16||typeof a[0]!=='string'||!ESC[a[1]]||a[1].length>1)return;
  if(coop.gone.has(a[0]))return;const ep=num(a[13],0,1e6);let f=coop.ents.get(a[0]);
  if(!f){if(coop.ents.size>27)return;f=mkFoe(a[1],a[0].slice(0,12),num(a[2],-15,15),num(a[3],-15,15));f.ep=-1;f.fresh=1;coop.ents.set(f.id,f)}
  if(ep<f.ep||(ep===f.ep&&f.owner===Net.me&&!force))return;
  const ns=ESTATE[num(a[7],0,ESTATE.length-1)|0];if(f.state!=='dead'&&ns==='dead')foeDown(f);
  if(ns!==f.state&&ns==='hit')f.flash=.05;if(ns!==f.state&&dist(f,p)<6.5){if(ns==='strike')foeSwing(f);if(ns==='roar'&&f.an)sfx.bear(1,f)}
  GEAR.forEach((k,i)=>{const v=num(a[12]?.[i],0,999);if(v<=0&&f.arm[k]>0&&f.ep>=0)V3.dropGear(f.id,k);f.arm[k]=v;f.inj[k]=[0,.5,1][num(a[14]?.[i],0,2)|0]});
  Object.assign(f,{tx:num(a[2],-15,15),ty:num(a[3],-15,15),tf:num(a[15],-4,4),hp:num(a[4],0,9999),max:num(a[5],1,9999,100),st:num(a[6],0,100),state:ns,t:num(a[8],0,99),dur:num(a[9],0,9),adir:ADIR[num(a[10],0,6)|0],guard:ADIR[num(a[11],0,6)|0],ep,seen:clock,owner:from,hv:a[16]?1:0,em:num(a[18],0,7)|0});if(typeof a[17]==='string'&&a[17]&&a[17]!==f.ic)icon(f,a[17].slice(0,6));else if(!a[17])f.ic='';{const ct=num(a[19],0,31)|0;for(const k of CUTS)if(ct&CB[k]&&!(f.cut&CB[k]))onCut(f,k,!f.fresh);f.fresh=0}{const v=num(a[23],-1,200);f.brk=v<0?.3:0;f.po=Math.max(0,v);if(a[24]&&!f.nw){f.nw=1;unarm(f,'l')}}if(from!==Net.me){if(a[21]&&!f.ally){f.ally=1;f.nm='獵犬'}if(num(a[22],0,1)>.6&&!(f.lf>0))f.lf=.7}if(from!==Net.me)f.vs=typeof a[20]==='string'?a[20].slice(0,12):'';if(coop.md===4&&f.boss)f.ph=f.hp<f.max*.33?2:f.hp<f.max*.66?1:0;return f}
function sendCoop(){const c=coop;
  Net.set({g:{me:{x:R2(p.x),y:R2(p.y),f:R2(p.f),hp:Math.round(p.hp),st:p.state,ad:p.state==='ready'||p.state==='block'?p.dir:p.adir,fi:p.fi|0,t:R2(Math.min(p.t,9)),em:p.em|0,w:WID.indexOf(p.w),ak:p.ak,ap:R2(p.ap/p.apm),rg:p.rage>0?1:0,hd:p.hid>0?1:0,po:p.brk>0?-1:Math.round(p.po||0),ct:p.cut|0,s:[stat.kills,Math.round(stat.dmg),stat.perfect,stat.rev]},en:[...c.ents.values()].filter(f=>f.owner===Net.me).map(packE),w:Net.state.host?{n:c.wave,ph:c.ph,t:R2(c.t),it:c.items.map(i=>[i.id,i.k,i.v,R2(i.x),R2(i.y),i.ex|0]),wi:c.wins,ch:c.champ,m:c.map||'',q:c.que?c.que.length:0}:null}})}
function readCoop(id,raw,s){if(!raw||typeof raw!=='object')return null;const m=raw.me||{},o={me:{x:num(m.x,-15,15),y:num(m.y,-15,15),f:num(m.f,-4,4),hp:num(m.hp,0,200),st:String(m.st).slice(0,8),ad:ADIR.includes(m.ad)?m.ad:'U',fi:num(m.fi,0,9)|0,t:num(m.t,0,99),em:num(m.em,0,99)|0,w:WID[num(m.w,0,WID.length-1)|0],ak:SUIT[m.ak]?m.ak:'s',ap:num(m.ap,0,1),rg:m.rg?1:0,hd:m.hd&&m.st!=='dead'?1:0,po:num(m.po,-1,100),ct:num(m.ct,0,31)|0,s:[0,1,2,3].map(i=>num(m.s?.[i],0,99999)|0)}};
  if(coop){if(Array.isArray(raw.en))for(const a of raw.en.slice(0,16))readE(a,id);
    if(s.host&&raw.w){const w=raw.w,ph=['rest','fight','win','lose'].includes(w.ph)?w.ph:'rest',old=coop.ph;if(Array.isArray(w.it))coop.items=w.it.slice(0,14).map(okItem).filter(Boolean);if(w.wi&&typeof w.wi==='object')coop.wins=w.wi;coop.champ=String(w.ch||'');if(MAP.NM[w.m]){coop.map=w.m;if(!w.n)bgk=w.m}coop.wave=num(w.n,0,TTOP)|0;coop.t=num(w.t,-99,99);coop.qn=num(w.q,0,20)|0;coop.ph=ph;if(ph!==old)phase(ph)}}
  return o}
function coopEvent(id,q){if(!coop)return;const f=coop.ents.get(q.id);
  if(q.k==='own'&&q.to===Net.me){const h=readE(q.e,id,true);if(h){h.owner=Net.me;h.x=h.tx;h.y=h.ty;h.f=h.tf;h.vs='';h.bt=0;h.tt=rnd(2.2,3.6);h.role='atk';h.cool=rnd(.6,1.3);if(h.state!=='dead'&&h.state!=='stag')set(h,'ready',0)}}
  else if(q.k==='bye'){const f=coop.ents.get(q.id);if(f&&f.ally){coop.ents.delete(q.id);coop.gone.add(q.id)}}
  else if(q.k==='mark'){coop.mark={id:String(q.id),t:6,by:id};sfx.tell();say((Net.peers.get(id)?.name||'隊友')+' 要大家集火','#ff9a5a',0,120)}
  else if(q.k==='taunt'){const m=mates().find(m=>m.id===id);if(m)for(const h of mine())if(dist(h,m)<7&&!h.boss&&!h.vs){icon(h,'anger');h.mad=4;give(h,id)}}
  else if(q.k==='cheer'){const m=mates().find(m=>m.id===id);if(m&&dist(m,p)<6&&alive()){p.st=Math.min(maxSt(p),p.st+25);say('隊友歡呼，體力回復','#8fdc78',0,120)}}
  else if(q.k==='ph'&&q.to===Net.me)gotHit(id,q);
  else if(q.k==='phr'&&q.to===Net.me){if(q.r===2){poise(p,30);if(!p.brk){set(p,'recover',.45);p.whiff=false}sfx.perfect();say('被彈刀！','#ff9a5a',0,30)}else if(q.r===4){const m=coop.mp.get(id);clashPl(id,m||p,num(q.w,.2,9,1),q.s)}else if(q.r===5)disarmMe();else if(q.r===6){gain(.4);slow=Math.max(slow,.2);shake=7;coop.hype=1;sfx.perfect();stat.exec=(stat.exec||0)+1;say('處決！','#ff6a4a',0,30)}else if(q.r===1){sfx.clang();say('被擋下','#b2b6c4')}else if(q.r===3&&coop.pvp){stat.hits++;stat.dmg+=num(q.v,0,90);sfx.hit()}}
  else if(duelEvent(id,q));
  else if(q.k==='pick'&&Net.state.host)taken(id,String(q.id),q.dw,num(q.x,-15,15),num(q.y,-15,15));
  else if(q.k==='got'&&q.to===Net.me)got(q.i,q.v);
  else if(q.k==='kill')onKill(id,q.by,q.w,num(q.x,-15,15),num(q.y,-15,15));
  else if(q.k==='sh'&&PK[q.t]){coop.proj.push({x:num(q.x,-15,15),y:num(q.y,-15,15),u:1.35,vu:num(q.u,-9,9),a:num(q.a,-9,9),k:q.t,l:.75,v:PK[q.t].v})}
  else if(q.k==='buf'){const o={x:num(q.x,-15,15),y:num(q.y,-15,15)};if(!coop.pvp&&alive()&&dist(o,p)<6){if(q.b==='heal')healMe(38);else if(q.b==='holy'){p.holy=6;p.ap=Math.min(p.apm,p.ap+25);say('隊友的聖護：受到的傷害減少','#ffe27a',0,120)}}V3.shock(o.x,o.y,5,q.b==='heal'?'#8fdc78':'#ffe27a')}
  else if(q.k==='aoe'){const o={x:num(q.x,-15,15),y:num(q.y,-15,15)};V3.shock(o.x,o.y,num(q.r,0,4),'#c060ff');aoe(o,num(q.r,0,4),num(q.v,0,60),q.K)}
  else if(q.k==='hit'&&f&&f.owner===Net.me&&f.state!=='dead'&&GEAR.includes(q.p)&&!(f.state==='roll'&&f.t<.4)){if(typeof q.by==='string'){f.ang=q.by;f.tt=Math.min(f.tt,.4);partE(f,q.p,num(q.v,0,120),true,q.c);return}f.flank++;f.ang=id;partE(f,q.p,num(q.v,0,120),true,q.c);if(f.hp>0&&f.state==='ready')icon(f,'alert',.8);if(q.s&&f.state!=='dead')set(f,'stag',.8);
    if(f.state!=='dead'&&f.flank>=3&&!coop.br&&Math.random()<.6){f.flank=0;give(f,id)}}
  else if(q.k==='rev'&&q.to===Net.me&&!alive()){revive(45);say((Net.peers.get(id)?.name||'隊友')+' 把你救起來了','#8fdc78',0,112)}}
function give(f,to){if(to===Net.me||!Net.peers.has(to))return;f.vs='';f.ep++;f.owner=to;f.tx=f.x;f.ty=f.y;f.tf=f.f;f.seen=clock;Net.send({k:'own',id:f.id,to,e:packE(f)})}

/* ---------- 流程（房主決定） ---------- */
function spawn(){if(coop.md===5)return STK.spawn();const c=coop,ids=[Net.me,...mates().filter(m=>m.st!=='dead').map(m=>m.id)],list=c.md===4?towerList(c.wave,clamp(ids.length,1,MAXP)):WAVES[c.md][clamp(ids.length,1,MAXP)][c.wave-1],a0=rnd(0,6.28),fk=k=>FOE[ESC[k]].an?'a':k==='B'?'v':FMAP[k]||k,G=c.br?[...new Set([...list].map(fk))]:null,gn={};
  // 分批進場：先來一半（至少每人一個），其餘排隊，隔幾秒補一批；霸主先到，大混戰每個陣營都先來一點
  let L=[...list];const N0=Math.max(ids.length,Math.ceil(L.length*(c.md===4?.6:.5)));
  if(G){const by=G.map(g=>L.filter(k=>fk(k)===g));L=[];for(let i=0;by.some(q=>q[i]);i++)for(const q of by)if(q[i])L.push(q[i])}else L.sort((a,b)=>/[BG]/.test(b)-/[BG]/.test(a));
  const n0=G?Math.max(N0,G.length+1):N0,Q=L.map((k,i)=>{const g=G?fk(k):'';return[k,G?a0+G.indexOf(g)*6.283/G.length+(gn[g]=(gn[g]||0)+1)*.26-.4:a0+i*6.283/Math.min(n0,L.length)+rnd(-.2,.2)]});c.que=Q.slice(n0);c.qt=11;Q.slice(0,n0).forEach(([k,w],i)=>comeIn(k,w,ids[i%ids.length]))}
function comeIn(k,a,to){const c=coop,f=mkFoe(k,'e'+(++c.id)+'w'+c.wave,7.6*GS*Math.cos(a),7.6*GS*Math.sin(a));c.ents.set(f.id,f);if(to!==Net.me)give(f,to)}
/* 補一批人進場：從離活著的玩家最遠的那一側進來，不會冒在背後 */
function reinforce(){const c=coop,up=[...(alive()?[p]:[]),...mates().filter(m=>m.st!=='dead')],ids=up.map(m=>m===p?Net.me:m.id);if(!up.length)return;const n=Math.min(c.que.length,ids.length>3?3:ids.length>1?2:1),mx=up.reduce((s,m)=>s+m.x,0)/up.length,my=up.reduce((s,m)=>s+m.y,0)/up.length,a=Math.hypot(mx,my)>1?Math.atan2(-my,-mx):rnd(0,6.28);
  for(let i=0;i<n;i++)comeIn(c.que.shift()[0],a+(i-(n-1)/2)*.35+rnd(-.15,.15),ids[(c.qk=(c.qk||0)+1)%ids.length]);c.qt=9;say('又有人進場了','#ff9a5a',0,120);sfx.drum(.6)}
function phase(ph){const c=coop;c.ph=ph;
  if(ph==='fight'&&!c.prac){if(Net.state.host){c.map=c.md===4?towerMap(c.wave):MAP.next(c,lobby.host().map|0,c.wave)}bgk=c.map||'s';if(Net.state.host)c.items.forEach(MAP.free)}
  if(ph==='fight'&&c.md===4){towerIntro();c.hype=1;sfx.drum(1);sfx.drum(1,.35);sfx.crowd()}
  if(ph==='fight'&&c.md===5){STK.intro();c.hype=1;sfx.drum(1);sfx.drum(1,.35);sfx.crowd()}
  if(ph==='fight'&&!c.pvp&&c.md<4){const W_=WAVES[c.md][1][c.wave-1]||'',G=W_.includes('G');banner(c.md===2&&G?'雙霸主登場':G?'獸王 裂山巨熊':W_.includes('B')?'霸主登場':'第 '+c.wave+' 波',WTIP[c.md][c.wave-1]||'','#ff7a4a');if(G)sfx.bear();else if(/[wt]/.test(W_))sfx.howl();c.hype=1;sfx.drum(1);sfx.drum(1,.35);sfx.crowd()}
  if(c.pvp)return phasePvp(ph);
  if(ph==='rest'&&c.wave&&c.md===4){towerRest();c.hype=1;sfx.perfect();sfx.crowd()}
  if(ph==='rest'&&c.wave&&c.md===5)STK.rest();
  if(ph==='rest'&&c.wave&&c.md<4){if(!alive())revive(50);else p.hp=Math.min(p.max,p.hp+55);for(const k in p.inj)p.inj[k]*=.5;banner('守住了','體力與傷勢恢復，下一波快來了','#8fdc78');c.hype=1;sfx.perfect();sfx.crowd()}
  if(ph==='win'||ph==='lose'){c.over=ph;if(ph==='win'&&c.md===4)towerRecord(TTOP);slow=0;endT=.001;sfx.drum(1);inp.held=null;if(ph==='win'){c.hype=1.5;sfx.crowd(.4);if(alive())emote(1)}else {let hw=0;for(const f of mine()){set(f,'emote',99);f.em=pick([1,4]);if(!f.an)icon(f,'laugh');else if(!hw++)sfx.howl()}}}}
function hostTick(dt){const c=coop;c.t-=dt;if(c.prac)return pracTick();if(c.pvp)return pvpTick(dt);
  if(c.ph==='rest'&&c.t<=0){c.wave++;for(const[i,f]of c.ents)if(!f.ally||f.state==='dead')c.ents.delete(i);spawn();c.t=0;phase('fight')}
  else if(c.ph==='fight'){if(!alive()&&mates().every(m=>m.st==='dead'))phase('lose');
    else if(c.que&&c.que.length){if((c.qt-=dt)<=0||!upFoes().length&&(c.qt=Math.min(c.qt,3))<=0)reinforce()}
    else if(c.t<-1&&!upFoes().length){if(c.wave>=NWV())phase('win');else{const t=c.md===4;c.t=t&&c.wave%10?7:12;if(t?c.wave%3===2||c.wave%10===9:c.wave%2)scatter(1);phase('rest')}}}
  // 有人斷線：他負責的敵人由房主接手
  for(const f of c.ents.values())if(f.owner!==Net.me&&f.state!=='dead'&&clock-f.seen>(Net.peers.has(f.owner)?4:.6)){f.ep+=2;f.owner=Net.me;f.cool=1;set(f,'ready',0)}}
function revive(hp){p.hp=hp;set(p,'ready',0);p.st=90;coop.inv=2;p.perfect=false}
function foeDown(f){const c=coop;c.gone.add(f.id);if(f.ally)return;duelWon(f.id);c.kills++;if(clock-(f.mine||-99)<8&&cls('d')&&alive()){p.hp=Math.min(p.max,p.hp+10);p.st=Math.min(maxSt(p),p.st+25)}c.hype=Math.min(1.2,c.hype+.6);loot(f);foeCry(f);if(clock-(f.mine||-99)<8)stat.kills++;if(clock-(f.mine||-99)<8||!c.br)say(f.nm+'倒下了','#ffd75a');sfx.drum(1);sfx.crowd(.12);if(c.mark&&c.mark.id===f.id)c.mark=null;for(const o of mine())if(o!==f&&dist(o,f)<4.5&&o.state==='ready'&&!o.an&&(!c.br||fac(o)===fac(f))){if(Math.random()<.5){icon(o,'alert');o.cool+=.6}else{icon(o,'anger');o.cool=Math.min(o.cool,.3)}}if(c.lock===f.id){c.lock=null;pickLock(0,5.5)}}
function killFoe(f){f.hp=0;set(f,'dead',9);foeDown(f);if(clock-(f.mine||-99)<3)slow=Math.min(.25,slow+.25);sendCoop()}
function downMe(){const by=clock-(p.hb||-9)<6?p.hby:'';if(coop.pvp){Net.send({k:'kill',by,w:p.w,x:R2(p.x),y:R2(p.y)});onKill(Net.me,by,p.w,p.x,p.y)}p.hp=0;if(coop.pvp&&by&&p.lpt&&CB[p.lpt]){p.cut=CB[p.lpt];V3.sever('me',p.lpt);sfx.chop()}p.lpt='';set(p,'dead',9);inp.held=null;inp.q=0;coop.rev=0;sfx.crowd(.15);const o=mine().filter(f=>f.state==='ready')[0];if(o&&!o.boss){set(o,'emote',1.8);o.em=4;if(o.an)sfx.howl();else{icon(o,'laugh');sfx.laugh(.7)}}sendCoop()}

/* ---------- 鎖定 ---------- */
function pickLock(step=0,max=99){const c=coop,L=lockable().filter(f=>dist(f,p)<max);if(!L.length){c.lock=null;return}
  if(step&&c.lock){L.sort((a,b)=>wrap(ang(p,a)-c.cy)-wrap(ang(p,b)-c.cy));const i=L.findIndex(f=>f.id===c.lock);c.lock=L[(i+step+L.length)%L.length].id}
  else c.lock=L.sort((a,b)=>dist(a,p)+2.2*Math.abs(wrap(ang(p,a)-c.cy))-dist(b,p)-2.2*Math.abs(wrap(ang(p,b)-c.cy)))[0].id;
  c.lockT=clock;sfx.tick()}
function toggleLock(){if(coop.lock)coop.lock=null;else pickLock()}
const L_=()=>{const f=coop.ents.get(coop.lock)||(coop.pvp&&coop.mp.get(coop.lock));return f&&f.state!=='dead'&&!f.hd?f:null};

/* ---------- 玩家 ---------- */
function aim(){const a=Math.atan2(-mv[1],mv[0])*180/Math.PI;return a>=67&&a<=113?'U':a>5&&a<67?'UR':a>113&&a<175?'UL':a>=-90&&a<=5?'DR':'DL'}
const ht=f=>f.type==='lunge'?.28:.1,tth=f=>f.state==='wind'?f.dur-f.t+(f.type==='shot'?dist(f,p)/13.5:ht(f)):f.state==='strike'&&!f.done?ht(f)-f.t:9;      // 這一刀還有多久命中
function atkBtn(type){inp.atk=type;inp.atkT=clock;inp.held=type}
function blockBtn(){/* 狂按格擋：每次空按都累積 qm（每秒退 .9），按太密彈刀時機先減半、再完全失效，而且每按一次花體力。
   按住不放永遠擋得住；真的擋到或彈開就清掉，所以看準時機連彈不受影響。 */
const ok=['ready','block','wind','emote','cast'].includes(p.state)||(p.state==='recover'&&p.t>p.dur*.35),dt=clock-p.lastQ,qm=p.qm=Math.min(3,Math.max(0,(p.qm||0)-dt*.9)+1),mash=dt<.34||qm>2;p.lastQ=clock;p.mash=mash;p.pw=qm>1.45?.5:1;if(!ok)return;
  if(qm>1.45&&!coop.prac){spend(p,6);if(mash&&clock-(p.qSay||-9)>1.5){p.qSay=clock;say('連按格擋，彈不開刀','#ff9a5a',0,132);sfx.no()}}
  castStop();if(p.state==='wind')spend(p,COST.feint);set(p,'block',9);inp.atk=null;const f=coop.threat;
  if(f&&off(p,f)<BACK+.35){const t=tth(f);if(t<=f.m.win*p.pw&&t>=-.02&&!mash&&!f.feintAt&&!f.hv&&!(p.noP>0)&&f.type!=='bash'){p.perfect=true;p.f=ang(p,f)}}}
/* 無敵時間：閃步很短，翻滾依護甲而定 */
const RL={s:[.56,.42,7.8],k:[.72,.42,6.2],v:[.62,.42,7],m:[.58,.42,7.6],d:[.56,.42,7.8],h:[.54,.43,8],l:[.66,.42,6.8],n:[.52,.44,8.4]},rlOf=()=>RL[p.ap>0?p.ak:'n'];
/* 早按一點點也算：動作還沒做完就先記住，0.25 秒內能做就做 */
function buf(k){if(['strike','recover','hit','skill','roll','dodge'].includes(p.state)){p.bk=k;p.bt=clock}}
function playBuf(){if(!p.bk||clock-p.bt>.25){p.bk='';return}if(!(p.state==='ready'||p.state==='recover'&&p.t>p.dur*.45))return;const k=p.bk;p.bk='';k==='dg'?dodgeBtn():skillBtn(+k[2])}
/* 遠程用：以鏡頭方向為主挑目標 */
function aimFar(R){const look=coop.cy;let b=L_(),bs=9;if(!b||dist(b,p)>R)b=null;if(!b)for(const f of lockable()){const D=dist(f,p),w=Math.abs(wrap(ang(p,f)-look)),s=D*.12+3*w;if(D<R&&w<.6&&s<bs){bs=s;b=f}}p.tg=b?b.id:null;p.tgo=b;p.face=b?ang(p,b):look}
const ghost=()=>p.state==='dodge'&&p.t<.24-.03*legLv(p)||p.state==='roll'&&p.t<rlOf()[1]&&!p.kick||p.state==='skill'&&(p.skid==='step'||p.skid==='shad'||p.skid==='phan'&&p.t<.34||p.skid==='back'&&p.t<.3||p.skid==='moon'&&p.t<.22);
function evaded(){say('閃過！','#a8f0ff',0,132);p.st=Math.min(maxSt(p),p.st+6);if(p.state==='roll'&&!p.evd){p.evd=1;p.dgb=1.1;gain(.35);V3.shock(p.x,p.y,1.4,'#a8f0ff');slow=Math.max(slow,.12)}}
function rollGo(dx,dy){spend(p,COST.roll*(cls('n')?.4:1));coop.hd=Math.min(3,coop.hd*.85+.25);p.dx=dx;p.dy=dy;p.f=Math.atan2(dy,dx);p.evd=0;inp.atk=null;inp.held=null;set(p,'roll',rlOf()[0]);sfx.roll();V3.dust(p.x,p.y,9,1.2);sendCoop();if(coop.prac)coop.prac.rl=1}
/* 掙脫：被打到硬直時按空白鍵，花體力把周圍的人推開。有冷卻，推完自己也有破綻，推空了會被抓 */
const ESC_ST=32,ESC_CD=7,canEsc=()=>alive()&&!(p.brk>0)&&p.st>=ESC_ST&&!(p.cd.esc>0);
function breakOut(){spend(p,ESC_ST);p.cd.esc=ESC_CD;p.pow=1;p.shU=Math.max(p.shU||0,clock+.45);set(p,'recover',.42);p.rip=0;p.whiff=true;sfx.brk();sfx.grunt(1);V3.shock(p.x,p.y,2.3,'#a8f0ff');V3.dust(p.x,p.y,14,1.6);shake=4;let n=0;for(const f of victims())if(dist(f,p)<2.4+(f.boss?.3:0)&&strikeOn(f,'S',1,{dm:3,ch:0,stag:.5,push:1.1}))n++;say(n?'掙脫！':'掙脫落空','#a8f0ff',0,30);sendCoop()}
function dodgeBtn(){
  if((p.state==='hit'||p.state==='stag')&&p.t>.05&&canEsc())return breakOut();
  if(p.state==='dodge'){if(p.t<.3&&p.st>4)rollGo(p.dx,p.dy);return}          // 連按兩下：閃步接翻滾
  if(p.state==='ready'&&p.run&&p.st>=8){const[x,y]=moveDir(),L=Math.hypot(x,y)||1;spend(p,8);return rollGo(x/L,y/L)}      // 奔跑中直接翻滾
  if(!(p.state==='ready'||p.state==='emote'||p.state==='block'||p.state==='wind'||p.state==='cast'||(p.state==='recover'&&p.t>p.dur*.4)))return void buf('dg');
  if(p.st<8){say('體力不足','#ff8a5a',0,132);sfx.no();return}
  castStop();spend(p,COST.dodge);V3.dust(p.x,p.y,7);coop.hd=coop.hd*.8+.2;const[x,y]=moveDir(),L=Math.hypot(x,y);p.dx=L?x/L:-Math.cos(p.f);p.dy=L?y/L:-Math.sin(p.f);set(p,'dodge',.38);sfx.dodge()}
function moveDir(){const r=inp.d-inp.a,u=inp.w-inp.s,c=Math.cos(coop.cy),s=Math.sin(coop.cy);return[u*c-r*s,u*s+r*c]}
function startAtk(type){
  if(p.st<8){say('體力不足','#ff8a5a',0,132);sfx.no();inp.atk=null;return}
  const R=wp.rng;p.shot=R&&type==='swing'?1:0;if(R&&type==='thrust')type='swing';if(p.shot&&!ammo()){say(R.ld?'還在上弦':'沒有了，等一下','#b2b6c4',0,132);sfx.no();inp.atk=null;return}
  if(p.hid>0)p.hid=Math.min(p.hid,.12);p.adir=p.shot?'T':type==='thrust'?'T':type==='bash'?'S':p.dir;p.type=type;p.feinted=false;p.fast=p.rip>0;p.rolled=p.state==='roll'||clock-(p.rollT??-9)<.25;p.minW=(type==='bash'?.36:feelGo(type))*(1+.13*armLv(p));if(p.shot){p.fin=false;p.minW=R.dr?.2:.14;if(R.dr)sfx.draw()}
  p.shot?aimFar(12):aimAt(3.6);set(p,'wind',9);p.lockd=false;inp.atk=null;if(Net.on)sendCoop()}     // 起手馬上告訴別人，不等下一次定時同步
// 沒鎖定時，自動瞄準面前最近的敵人
function aimAt(R){
  const[x,y]=moveDir(),look=Math.hypot(x,y)>.1?Math.atan2(y,x):coop.cy;let b=L_(),bs=9;
  if(!b||dist(b,p)>R+wp.reach)for(const f of lockable()){const s=dist(f,p)+1.1*Math.abs(wrap(ang(p,f)-look));if(dist(f,p)<R&&s<bs&&s<R+1){bs=s;b=f}}
  p.tg=b?b.id:null;p.tgo=b;p.face=look}
function stepP(dt){const c=coop,L=L_();
  p.t+=dt;p.dizzy=Math.max(0,p.dizzy-dt);p.rip=Math.max(0,p.rip-dt);p.dgb=Math.max(0,(p.dgb||0)-dt);p.flash=Math.max(0,p.flash-dt);p.dir=aim();p.rage=Math.max(0,p.rage-dt);buffs(dt);if(p.tgo&&p.tgo.hd)p.tgo=null;playBuf();for(const k in p.cd)p.cd[k]=Math.max(0,p.cd[k]-dt);
  const fresh=clock-inp.atkT<.3,free=p.state==='ready'||p.state==='emote'||(p.state==='block'&&!inp.q&&!p.perfect)||(p.state==='recover'&&p.t>p.dur*(p.rip>0?.1:.7))||(p.state==='roll'&&p.t>p.dur*.72);
  if(inp.atk&&fresh&&free)startAtk(inp.atk);
  const T=c.ents.get(p.tg)||(c.pvp&&c.mp.get(p.tg))||null,[mx,my]=moveDir(),ml=Math.hypot(mx,my);let sp=0,lx=0,ly=0;const leg=(1-.13*legLv(p))*(p.ak==='k'&&p.ap>0?.94:1);
  p.run=false;p.lean=0;
  switch(p.state){
    case'ready':if(inp.q){set(p,'block',9);break}
      p.run=!!(inp.sh&&ml&&p.st>4);sp=p.run?4.7:L?2.5:3;if(p.run)p.st=Math.max(0,p.st-COST.run*dt),p.rest=.3;
      if(ml&&(p.run||!L))turn(p,Math.atan2(my,mx),11*dt);else if(L)turn(p,ang(p,L),9*dt);break;
    case'cast':{sp=1.2;const C=p.tgo;if(C&&C.state!=='dead')turn(p,ang(p,C),12*dt);if(!SK[p.skid]){set(p,'ready',0);break}if(p.t>=p.dur){p.landed=false;p.whiff=false;p.n=0;p.pow=1;if(p.hid>0&&p.skid!=='shad')p.hid=.1;set(p,'skill',SK[p.skid].dur)}break}
    case'skill':{const v=stepSkill(dt);lx=Math.cos(p.f)*v;ly=Math.sin(p.f)*v;break}
    case'emote':{const E=EMO[p.em];if(ml||inp.q){set(p,inp.q?'block':'ready',9);break}if(!p.done&&p.t>.45){p.done=true;emoteFx()}if(E[0]==='point'&&L)turn(p,ang(p,L),12*dt);if(E[3]&&p.t>E[3])set(p,'ready',0);break}
    case'block':sp=1.5;c.hb=Math.min(1,c.hb+dt*.25);if(!inp.q&&!p.perfect&&p.t>.12)set(p,'ready',0);if(p.perfect&&!c.threat)p.perfect=false;
      if(c.threat&&off(p,c.threat)<BACK+.1)turn(p,ang(p,c.threat),13*dt);else if(c.pvp&&rivalAim()&&off(p,rivalAim())<BACK+.3)turn(p,ang(p,rivalAim()),13*dt);else if(L)turn(p,ang(p,L),7*dt);else turn(p,c.cy,7*dt);break;
    case'wind':
      if(!inp.held)p.lockd=true;
      if(!p.lockd&&!p.shot&&p.type==='swing'&&p.dir!==p.adir){p.adir=p.dir;p.feinted=true;spend(p,COST.feint);p.minW=Math.max(p.minW,p.t+.2)}
      if(p.t>.45&&!p.shot)spend(p,(wp.chg?4:7)*dt);sp=feelMv(1.9);if(p.shot&&!T)p.face=c.cy;turn(p,T&&T.state!=='dead'&&dist(T,p)<(p.shot?13:5)?ang(p,T):p.face,12*dt);
      if(p.shot){const R=wp.rng,q=R.dr?Math.min(1,p.t/R.dr):1;if(R.dr&&q>=1&&!p.full){p.full=1;sfx.tick()}if((p.lockd||!R.dr)&&p.t>=p.minW||p.t>4){spend(p,R.st);p.full=0;if(R.ld)p.load=R.ld;else p.am[wp.id]=Math.max(0,(p.am[wp.id]??R.am)-1);fire(R.k,R.dm*(R.dr?.3+.7*q*q:1)*feelAim(R),0,{ch:.55,stag:R.dr&&q>=1&&yes(.2)?.5:0,push:.12});set(p,'strike',.17);p.done=true}break}
      if((p.lockd&&p.t>=p.minW)||p.t>2.6||p.st<=0){spend(p,COST[p.type]*wp.cost);p.cmT=clock;p.pow=.65+.35*Math.min(1,p.st/40);if(wp.chg){const q=clamp((p.t-p.minW)/.9,0,1);p.pow*=1+.6*q;if(q>=1){say('蓄力斬！','#ffe27a',0,30);p.fin=true}}set(p,'strike',feelCut());sfx[p.type==='thrust'?'thrust':'swing']()}
      break;
    case'strike':{// 出刀時往目標踏一步
      const D=T&&T.state!=='dead'?dist(T,p):9,k=D<3.6+wp.reach?clamp((D-1.45-wp.reach*.75)*6*feelStep(),0,5*feelStep()):1.2*feelStep();if(feelF().mv>2.5)sp=feelF().mv;if(!p.done){lx=Math.cos(p.f)*k;ly=Math.sin(p.f)*k}
      if(!p.done&&p.t>=(p.hT??.08)){p.done=true;p.n2=0;swing()}else if(p.done&&wp.dual&&!p.n2&&p.t>=(p.hT??.08)+.07){p.n2=1;if(!p.whiff)swing(1)}
      if(p.shot&&p.t>=p.dur){set(p,'recover',wp.rng.ld?.35:.22);break}
      if(p.state==='strike'&&p.t>=p.dur)set(p,'recover',feelRec());break}
    case'recover':sp=p.fm?feelF().mv||1.7:1.7;if(p.t>=p.dur)set(p,'ready',0);break;
    case'hit':case'stag':if(p.t>=p.dur)set(p,'ready',0);break;
    case'dodge':{const k=7.2*Math.max(0,1-p.t/p.dur)*leg;lx=p.dx*k;ly=p.dy*k;if(p.t>=p.dur)set(p,'ready',0);break}
    case'roll':{const[d,i,v]=rlOf(),k=v*(p.t<i?1:Math.max(0,1-(p.t-i)/(d-i))*.6)*leg;lx=p.dx*k;ly=p.dy*k;if(p.t>=p.dur){p.rollT=clock;const T=L||c.ents.get(p.tg);if(L)p.f=wrap(p.f+clamp(wrap(ang(p,L)-p.f),-1.6,1.6));set(p,'ready',0)}break}
  }
  const k=Math.min(1,dt*13),tx=ml?mx/ml*sp*leg:0,ty=ml?my/ml*sp*leg:0;p.vx+=(tx-p.vx)*k;p.vy+=(ty-p.vy)*k;
  p.x+=(p.vx+lx)*dt;p.y+=(p.vy+ly)*dt;p.walk=(p.walk||0)+Math.hypot(p.vx,p.vy)*dt;if(p.walk>1.15){p.walk=0;sfx.step(undefined,p.ap>0?p.run?.9:.5:0);if(p.run)V3.dust(p.x,p.y,3,.7)}c.hb=Math.max(0,c.hb-dt*.06);c.hd=Math.max(0,c.hd-dt*.03);c.hpf=Math.max(0,c.hpf-dt*.02);
  regen(p,dt)}
function regen(f,dt){f.rest-=dt;const g=f.gang?.5:1;f.st=Math.min(maxSt(f),f.st+(f.rest>0||f.state==='wind'||f.state==='strike'?0:REGEN*g*(f===p?PREG:1)*(f===p&&p.ak==='s'&&p.ap>0?1.15:1)*(f===p&&cls('m')?1.25:1)*(f.state==='block'?.35:1)*dt));f.vis+=(f.hp-f.vis)*Math.min(1,dt*4)}
/* 一刀掃過：面前弧形範圍內的敵人都會中 */
function swing(n2){const dir=p.adir,sweep=wp.stab?dir==='T':dir!=='T',R=(wp.stab?2.15:REACH[p.type])+wp.reach+(dir==='T'&&wp.trch||0)+feelR(),A=feelA()>8?9:feelA()*(wp.stab?(sweep?1.25:.32):ARC[dir]*wp.arc*(p.fin?1.25:1)),fin=p.fin&&!n2;p.whiff=p.landed=false;if(dir==='T'&&wp.trch){sfx.chain();const T=p.tgo;V3.chain(p.x,p.y,T&&dist(T,p)<R?T.x:p.x+R*Math.cos(p.f),T&&dist(T,p)<R?T.y:p.y+R*Math.sin(p.f))}p.sko=n2?null:feelSko(fin);if(fin)say((feelO().n||'連擊')+'！','#ffe27a');
  const H=victims().filter(f=>dist(f,p)<R+(f.boss?.3:0)&&off(p,f)<A&&!wall(p,f)&&(!f.pl||coop.pvp||sweep||f.id!==p.tg)).sort((a,b)=>(b.id===p.tg)-(a.id===p.tg)||dist(a,p)-dist(b,p));
  if(!H.length){p.whiff=true;p.sko=null;p.cmb=0;for(const f of mine())if(f.state==='ready'&&!f.vs&&dist(f,p)<3.4&&f.st>26&&yes(DF().punish)){f.cool=0;f.punish=1;f.role='atk'}   // 揮空會被抓破綻
    const T=coop.ents.get(p.tg);if(!n2&&T&&T.state!=='dead'&&dist(T,p)<4)say('太遠','#b2b6c4',0,60);return}
  const list=sweep?H.slice(0,feelN()):H.slice(0,1),m=(fin?1.35:1)*(p.rage>0?1.3:1)*(wp.stab&&sweep?.8:1);let n=0;list.forEach((f,i)=>{if(p.state==='strike'&&(f.pl?hitPl(f,dir,(i?feelC():1)*m,p.sko||{}):hitFoe(f,dir,(i?feelC():1)*m)))n++});p.sko=null;p.bs=0;if(!n2){p.cmb=n?(fin?0:p.cmb+1):0;p.cmT=clock}if(n>1){stat.multi++;coop.hype=Math.min(1.2,coop.hype+.4);say('一刀砍中 '+n+' 人！','#ffe27a',0,30)}}
/* 高的柱子擋得住刀，矮石頭擋不住 */
const wall=(a,b)=>!!MAP.ray(a.x,a.y,b.x,b.y,1.3);
const gangers=f=>mates().filter(m=>m.st!=='dead'&&dist(m,f)<2.9).length+(dist(p,f)<2.9?1:0);
function hitFoe(f,dir,k){const q=near_(f,dir==='U'?1.6:dir[0]==='D'?.8:1.25),rear=off(f,p)>BACK,gang=gangers(f)>1;
  f.mine=clock;f.ang='me';f.angT=clock;if((f.state==='back'||f.state==='hop')&&f.t<.22||f.state==='roll'&&f.t<.4){if(k===1)say('被他閃開','#b2b6c4');return false}
  if(p.state==='strike'&&!p.shotHit&&p.type==='swing'&&dir!=='T'&&dir!=='S'&&clashOK(f))return clash(f);
  if(dir==='S'){const w=p.sko||{};p.landed=true;stat.hits++;sfx.brk();shake=4;V3.spark(q,12);
    if(f.owner!==Net.me){Net.send({k:'hit',id:f.id,p:'b',v:4,s:1});return true}
    f.hv=0;f.feintAt=0;f.st=Math.max(0,f.st-15);poise(f,f.state==='block'||f.gw?34:20);if(w.dm){hurtE(f,w.dm,q);if(f.hp<=0)return true}if(!f.brk&&(!f.boss||Math.random()<.5))set(f,'stag',w.stag||.75);push(f,ang(p,f),w.push||.6);return true}
  if(ubNow()&&(f.state==='block'||f.gw)){f.gw=0;poise(f,18)}if(p.hid>0)p.hid=.05;let dm=DMG[dir]*p.pow*wp.dmg*feelD(f)*rnd(.92,1.08)*k*(1-.06*armLv(p)),pt=PART[dir];if(p.shotHit&&dir==='T')pt=pick(['b','b','h','l','r','tl','tr']);const pw=power(f);if(rear)pt=SWAP[pt]||pt;if(rear)dm*=cls('n')?2:1.5;if(p.bs)dm*=p.bs;if(p.ak==='v'&&p.ap>0)dm*=1.1;if(p.sko&&p.sko.dm)dm=p.sko.dm*(rear?1.3:1)*(p.bs||1);dm*=pw;const so=p.sko||{};if(gang)dm*=1.2;
  if(f.owner!==Net.me){// 別人正在對付的敵人
    p.landed=true;if(f.brk>0)dm=execDm(f,dm,so);landed(dm);poise(f,9);stat.hits++;stat.dmg+=dm;if(rear)stat.back++;sfx.hit(p.shotHit?'arw':undefined,matE(f),f);V3.blood(q,12);shake=4;stop_=.05;f.flash=.05;say(rear?'背後偷襲！':'圍毆！','#ffe27a',0,30);Net.send({k:'hit',id:f.id,p:pt,v:R2(dm),c:wp.blunt?-1:sever_(so)?1:0,s:so.stag||rear&&p.pow>.9&&dir==='U'?1:0});return true}
  const sh=share(f,dir),same=sh>.5;for(const x in f.mem)f.mem[x]*=.86;f.mem[dir]=(f.mem[dir]||0)+1;f.fr+=((p.feinted?1:0)-f.fr)*.25;
  const kn=DF().learn>.3?known(f):null;if(kn&&kn!==f.known)say(f.nm+'記住你的招：'+DN[kn],'#8cc0ec',0,112);f.known=kn;
  let ch=0;const m=f.m,T=dir==='T';
  if(!rear&&(f.state==='ready'||f.state==='block')){ch=T?(f.guard==='T'?m.def*.72:m.def*.3):(f.guard===dir?m.def:.1);if(!f.see&&!same)ch*=.35;if(same&&yes(DF().learn))ch=Math.max(ch,.85);if(f.cut&7||f.an)ch=0;if(p.shotHit&&ch>0)ch=f.w==='sns'?.8:(f.see?m.def*.75:.15)*(clock-(f.shT||-9)<2.5?1.35:1);if(p.shotHit)f.shT=clock;if(p.fast)ch*=.3+.4*Math.min(1,DF().parry/3.5);if(f.bd>0)ch*=.3;if(f.st<12)ch*=.35;if(gang)ch*=.6;if(off(f,p)>.9)ch*=.4;if(f.mad>0)ch*=.6;if(f.gw&&off(f,p)<.8&&!T&&f.st>18)ch=Math.max(ch,wp.gb>1.5?.7:.93);if(so.ch!==undefined)ch=f.rk&&!f.an&&!(f.cut&7)?Math.max(ch,.7):ch*Math.max(.12,so.ch);if(ubNow())ch=0}
  if(Math.random()<ch){
    if(!p.shotHit&&Math.random()<m.perf&&(!p.fast||yes(.5))&&p.state==='strike'){poise(p,26);p.whiff=false;p.landed=true;if(!p.brk)set(p,'recover',.3);sfx.perfect(f);V3.spark(q,18);shake=3;stop_=.06;say('被彈刀！','#ff8a5a',0,30);f.guard='U';attackE(f,pick(DIRS),0,.65);return false}
    spend(f,(T?7:10*p.pow+2)*Math.min(1.6,wp.gb));poise(f,(T?12:(p.shotHit?8:9+12*p.pow)*Math.min(2.8,feelGb()))*(so.dm!==undefined||so.ch!==undefined?1.5:1)*(p.fin?1.4:1));gain(.05);sfx.clang(p.shotHit?'arw':undefined,f.w,f);V3.spark(q,10);shake=2;stop_=.04;
    if(f.brk>0){p.landed=true;return true}if(f.st<=0){poise(f,45);if(f.brk>0)return true}
    set(f,'block',.3);say(same?'被看穿了':'被擋下','#b2b6c4');return false}
  if(f.brk>0)dm=execDm(f,dm,so);else{if(p.fast||f.state==='stag')dm*=1.3;if(T&&f.state==='wind'&&!p.shotHit){dm*=1.35;gain(.2)}poise(f,(p.shotHit?4:so.stag?18:9*Math.sqrt(feelGb()))*(rear?1.6:1));if(so.dm===undefined&&so.ch===undefined&&!p.shotHit)gain(clamp(.15*wp.wind,.07,.24)*(k<1?.5:1)+(p.feinted?.3:0)+(rear?.1:0))}if(p.fast)dm*=wp.rip*(cls('s')?1.35:1);if(p.dgb>0){dm*=cls('n')?1.8:1.3;p.dgb=0;say('翻滾反擊！','#a8f0ff')}p.landed=true;
  if(rear){stat.back++;say('背後偷襲！','#ffe27a')}else if(p.feinted)say('騙招成功！','#ffe27a');else if(p.fast)say('反擊！','#ffe27a');else if(gang)say('圍毆！','#ffe27a');else if(f.state==='wind')say(T?'截擊！':'搶先！','#ffe27a');
  partE(f,pt,dm,false,sever_(so)||rear||p.fast?1:0);landed(dm);if(wp.id==='kus'&&T&&!so.dm&&f.hp>0&&!f.boss){const k=dist(f,p)-1.35;if(k>0)push(f,ang(p,f),-k)}const pu=so.push||(p.shotHit?0:wp.push);if(pu&&f.hp>0)push(f,ang(p,f),f.boss?pu*.3:pu);if(so.stag&&f.hp>0&&!f.boss&&!f.brk){f.hv=0;set(f,'stag',so.stag)}return true}
function push(f,a,v){f.x+=v*Math.cos(a);f.y+=v*Math.sin(a)}
// 打到對手的某個部位：先打盔甲，盔甲掉了就是弱點
function partE(f,k,dm,quiet,sv){const q=near_(f,{h:1.65,l:1.35,r:1.35,b:1.2,tl:.7,tr:.7}[k]*f.hh),tip=(t,c,y)=>{if(!quiet)say(t,c,160,y)};
  if(f.arm[k]>0){V3.spark(q,6,.7);const thrust=f.sw<.5&&(k==='b'||wp.stab);f.arm[k]-=dm*(thrust?.6:wp.arm);
    if(f.arm[k]<=0){f.arm[k]=0;if(!quiet)stat.gear++;V3.dropGear(f.id,k);sfx.shatter(f);shake=5;coop.hype=Math.min(1.2,coop.hype+.3);tip(GNAME[k]+'打掉了！','#ffe27a',30);hurtE(f,dm*(thrust?1.15:.9),q,quiet);return}
    if(thrust)tip('刺中盔甲縫隙！','#ffe27a',30);else if(f.sw<.5)tip('板甲太硬，試試突刺','#b2b6c4',112);hurtE(f,dm*(thrust?1.15:f.sw),q,quiet);return}
  const was=f.inj[k],up=wound(f,k,dm/42),kill=f.hp<=dm*1.35;if(k!=='b'&&!(f.cut&CB[k])&&(quiet?sv!==-1:!wp.blunt)&&(kill?sv>0||was>0||yes(.5):k!=='h'&&!f.boss&&(sv>0?f.inj[k]>=.5:f.inj[k]>=.95)))onCut(f,k,1);
  hurtE(f,dm*1.35,q,quiet);if(f.hp<=0)return;
  if(up)tip(f.nm+pnm(f,k)+'受傷：'+hurtTxt(f,k),'#ff8a5a',112);
  if(k==='h'&&f.dizzy<=0&&!f.brk){f.dizzy=5;set(f,'stag',.95)}}
/* ---------- 斷肢 ----------
   k 是敵人自己的部位。l 是拿武器的手（畫面左邊那隻）、r 是另一隻手、tl tr 是腿。
   活著時：沒盔甲、已經受傷，再被重擊就會斷。斷了以後牠的打法跟著變。 */
const CUTS=['h','l','r','tl','tr'],CB={h:1,l:2,r:4,tl:8,tr:16},sever_=so=>p.fin||p.rage>0||p.bs>1||so&&(so.stag||so.ch===0)||(wp.id==='axe'||wp.id==='scy')&&p.pow>.9;
function onCut(f,k,show){f.cut|=CB[k];if(!show)return void unarm(f,k);V3.sever(f.id,k);sfx.chop(f);coop.hype=Math.min(1.3,coop.hype+.5);if(f.state!=='dead'&&(!coop.br||clock-(f.mine||-99)<1)){slow=Math.max(slow,.22);say(k==='h'?f.nm+(f.an?'的頭被砍下來了！':'人頭落地！'):f.nm+'斷了一隻'+(f.an?'腳':k[0]==='t'?'腿':'手')+'！','#ff5a4a',0,30)}
  if(k==='l'&&f.w!=='non'&&!f.an&&Net.state.host&&!coop.prac&&yes(.2))addItem('w',f.w,f.x+rnd(-.6,.6),f.y+rnd(-.6,.6));unarm(f,k);
  if(f.owner===Net.me&&k!=='h'){f.hv=0;f.feintAt=0;f.punish=0;f.cutT=clock;icon(f,'alert',2);f.an?sfx.beast(f.K,'d',f):sfx.scream(1,f);
    for(const o of mine())if(o!==f&&!o.boss&&!o.an&&!o.vs&&dist(o,f)<4&&o.state==='ready'&&yes(.35)){set(o,'fear',1.1);icon(o,'sweat',1.4)}}}
/* 沒了拿武器的手就空手撲打；沒了另一隻手就拿不住盾、也擋不住 */
function unarm(f,k){if(f.an)return;if(k==='l'){f.w='non';f.m={...f.m,dmg:f.m.dmg*.45,feint:0,poise:0,wind:f.m.wind*.8};f.rr=-.35}else if(k==='r'){f.noSh=1;f.m={...f.m,wind:f.m.wind*1.15,combo:0}}}
function hurtE(f,dm,q,quiet){f.hp-=dm;f.flash=.05;V3.blood(q,14);if(!quiet){stat.hits++;stat.dmg+=dm;sfx.hit(p.shotHit?'arw':undefined,matE(f),f);if(f.hp>0&&yes(.45))f.an?sfx.beast(f.K,'h',f):sfx.cry(f);shake=4;stop_=.07;f.chain++;push(f,ang(p,f),.16)}
  if(f.hp<=0){killFoe(f);return}
  if(f.state==='stag'&&quiet||f.brk>0)return;
  if(f.m.poise&&dm<f.m.poise&&['wind','strike','charge','spin','spinning','roar','scrape','rush','crouch','leap'].includes(f.state)&&!(p.fast&&!quiet))return;      // 維京人出手中不容易被打斷
  if(p.shotHit&&!quiet&&(f.state==='wind'||f.state==='strike'?dm<18:f.clT>clock))return;      // 連射不能把人定住
  if(p.shotHit&&!quiet)f.clT=clock+1.6;set(f,'hit',p.shotHit&&!quiet?.22:.4);f.hv=0;f.feintAt=0;f.guard=pick(DIRS)}

/* ---------- 敵人 ---------- */
function share(f,k){let t=0;for(const x in f.mem)t+=f.mem[x];return t<2.2?0:(f.mem[k]||0)/t}
const known=f=>[...DIRS,'T'].find(k=>share(f,k)>.5)||null;
function guess(f){if(Math.random()<.55){let q=Math.random();for(const k of DIRS){q-=share(f,k);if(q<0)return k}}return pick(DIRS)}
function rest(f,k=1){set(f,'ready',0);f.cool=rnd(...f.m.cool)*k;f.guard=guess(f)}
function attackE(f,dir,feint,k=1){const c=coop;if(f.w==='non'&&dir==='T')dir='U';f.hld=0;f.t0k=clock;f.type=dir==='T'?'thrust':dir==='S'?'bash':'swing';f.adir=dir;f.hv=0;set(f,'wind',f.m.wind*k*(dir==='S'?.75:1)*rnd(.93,1.12)*(1+.1*armLv(f)));f.dur=Math.max(WMIN,f.dur);f.feintAt=0;f.told=false;f.punish=0;tgt(f).lastAtk=clock;if(dir==='S'&&!f.vs)icon(f,'heavy',f.dur);
  if(feint&&dir.length&&dir!=='T'&&dir!=='S'){f.feintAt=f.dur*.55;f.next=pick(DIRS.filter(x=>x!==dir));f.dur+=.3}
  else if((c.hd>.5||c.hpf>.5)&&yes(DF().learn**2*.65))f.dur+=rnd(.18,.34)}                // 你愛閃、愛抓彈刀，他就慢一拍出刀
function heavy(f,st,dur){f.t0k=clock;f.hld=0;set(f,st,dur);f.hv=1;f.done=false;f.told=false;f.adir='U';f.feintAt=0;tgt(f).lastAtk=clock+.4;sfx.warn();icon(f,'heavy',dur)}
/* 閃你這一刀：會翻滾的就翻滾，閃完立刻找破綻 */
function evade(f,a){if(yes(DF().evade)&&f.K!=='k'&&!(f.cut&24)){f.st-=16;f.ha=a+pick([-1,1])*rnd(1.1,1.7);f.f=f.ha;set(f,'roll',.54);sfx.roll(f);V3.dust(f.x,f.y,8)}else{f.st-=10;hop(f,a+Math.PI+pick([-1,1])*rnd(.2,1))}}
function hop(f,a){set(f,'hop',.36);f.ha=a;sfx.dodge(f);V3.dust(f.x,f.y,5)}
function target(){if(yes(DF().aim)&&(p.state==='block'||coop.hb>.3)){const o=DIRS.filter(k=>k!==p.dir&&k[1]!==p.dir[1]);if(o.length)return pick(o)}const w=DIRS.filter(k=>lv(p,PART[k])===1);return w.length&&yes(.15+DF().aim*.5)?pick(w):pick(DIRS)}
/* 指揮：每 0.3 秒分配角色。主攻站正面，包抄的繞到你側後方，其他人在外圈等 */
function director(M){const c=coop,n=Math.min(M.length,DF().atk,M.length>2?3:2),s=f=>dist(f,p)-(f.role==='atk'?.9:0)+(f.st<28?3:0)+(f.state==='fear'||f.state==='emote'?4:0)-(f.boss?2:0)-(f.mad>0?1:0)+(f.rot>clock?2.2:0),L=[...M].sort((a,b)=>s(a)-s(b));
  L.forEach((f,i)=>{f.role=i===0?'atk':i<=n?'flank':'wait'});
  // 左右兩側平均分配
  const F=L.slice(1).sort((a,b)=>wrap(ang(p,a)-p.f)-wrap(ang(p,b)-p.f));F.forEach((f,i)=>{const side=F.length===1?(Math.sign(wrap(ang(p,f)-p.f))||f.sd):i<F.length/2?-1:1;f.sd=side;f.slot=side*(f.role==='flank'?2.15:1.15+.35*(i%2))})}
/* 每個敵人的目標：f.vs 是另一個敵人的編號，空的就是這台電腦的玩家。stepE 裡的 p 是目標，不一定是玩家 */
const PL=()=>p,tgt=f=>f.vs&&coop.ents.get(f.vs)||p;
function stepE(f,dt,M,p=PL()){const up=f.vs?1:alive();const m=f.m,rr=f.rr,D=dist(f,p),a=ang(f,p),df=DF(),rage=f.K==='v'&&f.hp<f.max*.36,leg=f.sp*(1-.15*legLv(f))*(rage?1.18:1)*(f.cut&24?.42:1);let vx=0,vy=0,go=0,side=0,face=a;
  f.t+=dt;f.dizzy=Math.max(0,f.dizzy-dt);f.cool-=dt*(rage?1.4:1);f.think-=dt;f.mad=Math.max(0,f.mad-dt);f.rage=rage;f.gw=0;
  if(rage&&!f.raged){f.raged=1;icon(f,'anger',2);sfx.roar(f)}
  const sig=p.state==='wind'&&off(p,f)<.8&&D<4?p.adir:null;       // 看玩家舉刀，隔一段反應時間才擺好防守
  if(sig!==f.seenDir){const sw=sig&&f.seenDir;f.seenDir=sig;f.seenT=0;if(!sw)f.see=yes(df.see);f.rx=Math.max(.05,m.react+df.rx)*(sw&&yes(df.read+f.fr*.4)?.3:1);
    if(sig&&!sw&&f.state==='ready'&&D<2.7&&f.st>22&&!f.boss&&!f.gw&&!(f.cut&24)&&yes(df.bait*({s:1,n:1.6}[f.K]||.6)+(f.K==='n'?.12:0)))evade(f,a);
    // 自己舉刀到一半發現你更快：收刀改擋或閃開
    else if(sig&&!sw&&f.state==='wind'&&!f.hv&&f.dur-f.t>.3&&D<2.7&&yes(df.read*.75)){f.feintAt=0;spend(f,COST.feint);set(f,'ready',0);f.cool=.12;f.see=1;f.rx=.05;if(!(f.cut&24)&&f.K!=='k'&&f.st>34&&!f.boss&&yes(df.bait))evade(f,a)}}   // 看到你舉刀就閃，等你揮空
  if(!f.vs)readCast(f,D,a);
  if(sig){f.seenT+=dt;if(f.see&&f.seenT>=f.rx&&f.state==='ready')f.guard=sig}
  switch(f.state){
    case'ready':{turn(f,a,(D<3?3.4:6)*dt);
      if(f.think<=0){f.think=rnd(.9,2);if(!sig)f.guard=guess(f);
        if(f.role==='wait'&&D>3&&!f.boss&&Math.random()<.16){f.em=f.K==='v'?1:f.K==='s'&&Math.random()<.4?2:0;set(f,'emote',1.6);if(f.K==='v')sfx.grunt(.6);break}}
      // 只剩自己又快倒了：後退喘口氣，再拚一次
      if(!f.scared&&!f.boss&&f.K!=='v'&&M.length===1&&coop.wave>1&&f.hp<f.max*.3&&D<3){f.scared=1;icon(f,'sweat',2);set(f,'fear',1.7);break}
      if(f.boss){const ph=f.hp<f.max*.33?2:f.hp<f.max*.66?1:0;if(ph>f.ph){f.ph=ph;set(f,'roar',1.15);sfx.roar(f);shake=6;icon(f,'anger',2);if(f.sum)towerSummon(f);break}}
      const tired=f.st<24||f.po>68&&df.read>.3&&!f.boss&&!f.punish,atk=f.role==='atk'||f.punish,R=tired?3.7+rr:atk?(f.cool<.4+.5*df.sync?1.85:2.65)+rr:f.role==='flank'?(f.cool<.4?1.9:2.7)+rr:3.7+rr*.5;
      const far=p===PL()&&wp.rng;go=D>R+1.6?(D>7?4.4:D>5?3.6:2.8):D>R+.12?1.7:D<R-.25?-1.3:0;if(far&&!tired&&D>2.1+rr)go=D>3?4.9:3;      // 你拿遠程武器：全部衝上來貼身
      if(!atk&&D<6){const w=wrap(p.f+f.slot-ang(p,f));side=clamp(w*1.6,-1,1)*(f.role==='flank'?2:1.4)}else side=D<4?f.orb*.4:0;
      f.gw=f.K==='k'&&!(f.cut&6)&&D<4.5&&f.cool>.15&&!tired;                       // 騎士舉盾逼近
      if(f.gw&&go>0)go*=.75;
      for(const o of M)if(o!==f&&dist(o,f)<1.5){const w=ang(o,f);f.x+=Math.cos(w)*.5*dt;f.y+=Math.sin(w)*.5*dt}
      const busy=M.filter(o=>o!==f&&['wind','strike','charge','spin','spinning'].includes(o.state)).length,max=M.length>2?df.atk:Math.min(df.atk,df.sync>.6?2:1),lead=M.find(o=>o!==f&&o.state==='wind'&&!o.feintAt),rem=lead?m.wind-(lead.dur-lead.t):9,sy=lead&&rem>.16&&rem<.5&&f.sy!==lead.id+lead.dur;
      if(sy)f.sy=yes(df.sync)?'':lead.id+lead.dur;const join=sy&&f.sy==='',gap=join?.1:df.gap;      // 同伴先出手，自己算準晚一點點砍到
      if(p.st<20||p.state==='recover'&&p.whiff)f.cool-=dt*2.2*df.punish;      // 你沒體力或揮空，他就壓上來
      if(sig&&f.see&&!f.boss&&f.seenT<.5&&yes(1-(1-df.read)**(dt*60)))f.cool=Math.max(f.cool,.12);      // 你的刀已經舉起來了，先擋再還手，不硬拚
      if(f.cool>0||tired||mercy(f)||p.state==='stag'&&!f.punish||busy>=(join?Math.max(2,max):max)||clock-(p.lastAtk||-9)<gap||!up)break;
      const back=off(p,f)>BACK-.2,turtle=coop.hb>.45&&yes(df.learn*.8);
      if(f.boss&&D<3&&(M.length<2||back||Math.random()<.4)&&Math.random()<.35+.15*f.ph){heavy(f,'spin',1.15);break}
      if((f.K==='v'||f.chg)&&!(f.cut&26)&&D>3&&D<6.8&&off(f,p)<.35&&Math.random()<dt*(f.boss?1.6:.9)){heavy(f,'charge',1.05);sfx.roar(f);break}
      if(D<2.4+rr&&off(f,p)<.5&&(atk||f.role==='flank')){
        if(turtle&&D<2.05&&(f.K==='k'||yes(.55)))attackE(f,'S');else attackE(f,Math.random()<(f.K==='k'?.32:.18)?'T':target(),!f.punish&&yes((m.feint+(turtle?.25*df.feint:0))*(.35+.65*Math.min(1,coop.hb*2+coop.hpf*2))),(f.punish?.85:1)*(back?1.12:1)*(rage?.86:1));if(back){sfx.tell()}}
      break}
    case'wind':{const l=f.dur-f.t;if(l>.12)turn(f,a,2.6*dt);if(D>1.55+rr*.8)go=f.dash?4.4:1.7;
      if(f.feintAt&&f.t>=f.feintAt){f.feintAt=0;f.adir=f.next;f.t=Math.min(f.t,f.dur-.52)}
      if(!f.hld&&p.state==='roll'&&l<.3&&p.t<p.dur*.7){f.hld=1;if(yes(df.hold)){f.dur=f.t+(p.dur-p.t)+.12;f.told=false}}      // 你在翻滾，他忍住，等你落地
      if(!f.told&&tth(f)<=m.win&&!f.feintAt){f.told=true;if(!f.vs)sfx.tell()}
      if(f.t>=f.dur){spend(f,f.type==='thrust'?11:14);set(f,'strike',.2);if(!f.vs||near6(f)){sfx.swing(f.w,f);if(yes(.4))sfx.grunt(f.K==='v'?.7:1,f)}}break}
    case'charge':{const l=f.dur-f.t;if(l>.35)turn(f,a,3*dt);else turn(f,a,.6*dt);face=f.f;go=f.t<.3?0:5.2;if(go&&Math.random()<dt*14)V3.dust(f.x,f.y,2);
      if(f.t>=f.dur||(f.t>.35&&D<1.75)){f.type='charge';spend(f,22);set(f,'strike',.2);sfx.swing(f.w,f)}break}
    case'spin':turn(f,a,1.5*dt);if(f.t>=f.dur){spend(f,18);set(f,'spinning',.42);sfx.swing(f.w,f);sfx.swing('ham',f)}break;
    case'spinning':go=1.2;if(!f.done&&f.t>.12){f.done=true;const v=30*m.dmg;aoeAll(f,3.1,v)}if(f.t>=f.dur){f.hv=0;set(f,'recover',.95)}break;
    case'roar':turn(f,a,4*dt);if(!f.done&&f.t>.3){f.done=true;V3.shock(f.x,f.y,4,'#ffb04a');V3.dust(f.x,f.y,18,2);if(D<4){push(p,ang(f,p),.9);p.st=Math.max(0,p.st-12)}for(const o of M)if(o!==f&&!o.an){o.cool=Math.min(o.cool,.4);icon(o,'anger')}}if(f.t>=f.dur)rest(f,.4);break;
    case'strike':if(!f.done&&D>1.4+rr*.8){go=f.type==='charge'?4.4:2.4;face=f.f}if(!f.done&&f.t>=.1){f.done=true;f.vs?hitO(f,p):hitP(f)}
      if(f.state==='strike'&&f.t>=f.dur){const ch=f.type==='charge';f.hv=0;set(f,'recover',f.whiff?(ch?1.25:m.miss||.75):.36);if(ch&&f.whiff)icon(f,'sweat',1.2)}break;
    case'recover':if(f.t>=f.dur){if(f.cl&&!f.vs){afterClash(f,D);break}f.cl=0;if(!f.whiff&&!f.combo&&f.type!=='bash'&&Math.random()<m.combo+(f.boss?.12*f.ph:0)&&f.st>32&&D<2.6&&up){f.combo=true;attackE(f,OPP[f.adir]||pick(DIRS),0,.8)}
      else{f.combo=false;rest(f,f.mad>0?.5:1);f.tt=Math.min(f.tt,.25)}}break;
    case'emote':turn(f,a,3*dt);if(D<2.3||p.state==='wind'&&D<3.4||f.t>=f.dur&&!coop.over)set(f,'ready',0);break;
    case'fear':go=-2.1;turn(f,a,5*dt);if(f.t>=f.dur){rest(f,.3);icon(f,'anger')}break;
    case'roll':{const k=7*(f.t<.38?1:Math.max(0,1-(f.t-.38)/.16));f.x+=Math.cos(f.ha)*k*dt;f.y+=Math.sin(f.ha)*k*dt;if(f.t>=f.dur){set(f,'ready',0);f.f=wrap(f.f+clamp(wrap(a-f.f),-1.8,1.8));if(yes(df.punish)){f.cool=0;f.punish=1;f.role='atk'}}break}
    case'hop':{const k=6*Math.max(0,1-f.t/f.dur);f.x+=Math.cos(f.ha)*k*dt;f.y+=Math.sin(f.ha)*k*dt;turn(f,a,6*dt);if(f.t>=f.dur){set(f,'ready',0);if(yes(df.punish*.7)){f.cool=0;f.punish=1}}break}
    case'block':turn(f,a,3*dt);if(f.t>=f.dur){set(f,'ready',0);if(yes(.1+.75*df.punish)){f.cool=0;f.punish=1}}break;      // 擋下之後馬上還手
    case'hit':if(f.t>=f.dur){if(f.cutT&&clock-f.cutT<1.2&&!f.boss){f.cutT=0;if(f.cut&24||yes(.4))rest(f,.3);else{set(f,'fear',1.5);icon(f,'sweat',1.6)}}else if(f.chain>=2&&!(f.cut&24)){f.chain=0;set(f,'back',.45);sfx.dodge(f)}else if(D<2.8&&!f.boss&&f.st>22&&!(f.cut&24)&&yes(df.evade*.6))evade(f,a);else{rest(f,.5);if(yes(df.read)){f.see=1;f.rx=.05}}}break;      // 挨一刀就想辦法脫身，不讓你連砍
    case'back':go=-4*Math.max(0,1-f.t/f.dur);turn(f,a,5*dt);if(f.t>=f.dur)rest(f,.7);break;
    case'stag':if(f.t>=f.dur){f.chain=0;rest(f,.6)}break}
  if(f.state==='ready'&&f.t>1.5)f.chain=0;
  vx=(Math.cos(face)*go+Math.sin(a)*side)*leg;vy=(Math.sin(face)*go-Math.cos(a)*side)*leg;const k=Math.min(1,dt*9);f.vx+=(vx-f.vx)*k;f.vy+=(vy-f.vy)*k;f.x+=f.vx*dt;f.y+=f.vy*dt;
  f.gang=gangers(f)>1;regen(f,dt)}
/* 範圍攻擊：只能閃開或站遠 */
function aoe(o,r,v,K){if(!alive()||coop.inv>0||coop.over)return;if(dist(o,p)>r)return;if(ghost())return evaded();take(v,ang(o,p));if(alive()){push(p,ang(o,p),.7);set(p,'stag',.7);say(K==='g'?'捶地不能擋，翻滾閃開':'旋風斬不能擋，要閃開','#d89aff',0,132)}}
function take(v,a,by){if(held_())v*=.7;if(p.holy>0)v*=.6;if(p.ap>0){const b=p.ap/p.apm,u=Math.min(p.ap,v*(cls('k')?.75:.55));p.ap-=u*(cls('k')?.6:1);v-=u;const n=apArm(p.ap/p.apm),o=apArm(b);for(const k in n)if(o[k]&&!n[k])V3.dropGear('me',k);if(p.ap<=.01){p.ap=0;sfx.shatter();say('護甲碎了，去撿一件','#ff9a5a',0,120)}}if(by){p.hby=by;p.hb=clock}else if(clock-(p.hb||-9)>3)p.hby='';p.hp-=v;p.hid=0;p.flash=.05;stat.taken++;hurtMe(by);shake=7;stop_=.06;coop.hurt=.8;coop.hurtA.push({a:a+Math.PI,t:.9});p.perfect=false;inp.held=null;if(p.hp<=0)downMe()}
function hitP(f){const T=f.adir==='T',D=dist(f,p);f.whiff=false;if(!alive()||coop.inv>0)return;
  if(p.state==='skill'&&p.skid==='disa'&&!f.hv&&off(p,f)<BACK&&D<3+f.rr)return disarmE(f);
  if(p.state==='skill'&&(p.skid==='coun'||p.skid==='guar')&&!f.hv&&f.type!=='bash'&&off(p,f)<BACK){if(D<3+f.rr){if(p.skid==='guar'){f.whiff=true;guarHit(f)}else counter(f);return}}
  if(p.state==='skill'&&p.skid==='wall'&&off(p,f)<BACK){f.whiff=true;return}
  if(ghost()){f.whiff=true;if(D<2.6)evaded();return}
  if(D>({bash:1.95,charge:2.25}[f.type]||REACH[f.type]+f.rr)+(f.boss?.35:.12)||off(f,p)>(T?.4:.85)||wall(f,p)||f.bd>0&&yes(.45)){f.whiff=true;return}
  if((p.state==='strike'&&!p.done||p.state==='wind'&&p.lockd&&p.minW-p.t<.09)&&p.type==='swing'&&!p.shot&&(f.done=false,f.state='strike',clashOK(f))){p.pow=p.pow||1;p.done=true;clash(f);return}f.done=true;
  const q={x:p.x+.35*Math.cos(ang(p,f)),u:1.25,y:p.y+.35*Math.sin(ang(p,f))},back=off(p,f)>BACK;
  if(f.hv){hurtP(f,1.15);if(alive()){set(p,'stag',.75);push(p,ang(f,p),.8);say('紫光的招不能擋，要閃開','#d89aff',0,132)}return}
  if(f.type==='bash'){{const b=p.state==='block';p.perfect=false;take(b?5:9*f.m.dmg,ang(f,p));if(alive()){set(p,'stag',b?.8:.45);push(p,ang(f,p),.6);if(b){poise(p,40);if(!p.brk)say('被推撞！看到紫光要閃，或先砍他','#ff9a5a',0,132)}}sfx.brk();return}}
  if((p.perfect||p.eye>0&&p.state==='block')&&!back){p.perfect=false;coop.hpf=Math.min(1,coop.hpf+.3);stat.perfect++;p.qm=0;spend(p,COST.perfect);p.rest=0;p.rip=1;p.tg=f.id;set(p,'recover',.18);if(coop.prac)coop.prac.pf=1;gain(.6);if(cls('s'))p.st=Math.min(maxSt(p),p.st+18);p.po=Math.max(0,(p.po||0)-12);f.st=Math.max(0,f.st-10);poise(f,36);if(!f.brk){if(f.an&&!f.boss)set(f,'stag',.8);else{set(f,'recover',.64-.3*Math.min(1,DF().parry/3.5));f.whiff=true;f.cl=0}}for(const o of mine())o.cool=Math.max(o.cool,.75-.6*DF().sync);
    sfx.perfect();V3.spark(q,34,1.6);V3.shock(p.x,p.y,2.2,'#fff0a0');V3.star3(q,1.5,.22);shake=3;stop_=.09;slow=.28;coop.hype=1;sfx.crowd(.15);if(!f.brk)say('彈刀！','#ffe27a',0,30);return}
  if(p.state==='block'&&!back){const ok=!T&&p.dir===f.adir,c=(ok?COST.match:T?14:COST.block)*(f.m.bc||1)*wp.blk*(cls('m')?.75:1);
    if(p.st<c*.5){hurtP(f,.4);poise(p,200);return}
    if(wp.id==='ton')p.rip=.6;spend(p,c*.5);p.perfect=false;poise(p,(ok?11:20)*(f.m.bc||1)*(.4+.6*wp.blk)*(f.type==='charge'?1.6:1));if(p.brk)return;p.qm=Math.min(p.qm||0,.4);gain(.08);sfx.clang(f.w,wp.id);V3.spark(q,12);shake=3;stop_=.05;push(p,ang(f,p),.12);if(coop.prac)coop.prac.b++;say(ok?'格擋（方向正確）':'格擋','#dfe2e2',0,132);p.perfect=false;return}
  hurtP(f,(back?1.2:1)*(p.brk>0?1.35:p.state==='cast'?1.25:p.state==='roll'?1.15:1));if(back&&alive())say('背後中刀！','#ff5a3a',0,132)}
function hurtP(f,k){p.tgh=f.id;if(p.state==='cast'&&!(p.rage>0)){p.skid='';sfx.brk();say('起手被打斷！','#ff5a3a',0,30)}else if(p.state==='skill'&&p.skid&&!ARMORED.includes(p.skid))say('招式被打斷！','#ff5a3a',0,30);const dm=DMG[f.adir]*.92*f.m.dmg*k*rnd(.92,1.08)*(1-.06*armLv(f)),q=PART[f.adir]||'b';take(dm,ang(f,p));if(!alive())return;
  if(wound(p,q,dm/36))say('你的'+PNAME[q]+'受傷：'+HURT[q],'#ff8a5a',0,112);if(q==='h'&&lv(p,'h'))p.dizzy=1.8;V3.blood({x:p.x,u:1.2,y:p.y},8);push(p,ang(f,p),.2);if(!p.brk&&p.state!=='strike'&&!(p.rage>0)&&!(p.state==='skill'&&ARMORED.includes(p.skid))&&!feelHold())set(p,'hit',.32)}

/* ---------- 每一步 ---------- */
function inField(o,r){const R=Math.hypot(o.x,o.y);if(R>r){o.x*=r/R;o.y*=r/R}}
function stepCoop(dt){const c=coop;clock+=dt;c.inv=Math.max(0,c.inv-dt);
  if(!c.over){if(Net.state.host)hostTick(dt);else c.t-=dt}
  const M=upAll().filter(f=>f.owner===Net.me),MP=M.filter(f=>!f.vs&&!f.ally),pet=upAll().some(f=>f.ally);if(MP.length&&alive()&&(c.dirT-=dt)<=0){c.dirT=.3;director(MP)}c.hype=Math.max(0,c.hype-dt*.35);c.hurt=Math.max(0,(c.hurt||0)-dt*2);for(const h of c.hurtA)h.t-=dt;c.hurtA=c.hurtA.filter(h=>h.t>0);if(c.mark&&(c.mark.t-=dt)<=0)c.mark=null;
  for(const f of c.ents.values())if(f.owner===Net.me)f.icT=Math.max(0,f.icT-dt);
  duelTick(dt);stepItems(dt);stepProj(dt);if(c.pvp)stepZone(dt);
  if(!c.over){if(alive()&&!(c.pvp&&c.ph==='rest'))stepP(dt);else{p.t+=dt;p.vis=0}
    for(const f of M){if(f.state==='dead')continue;
      if(f.ally){f.life-=dt;if(f.life<=0){V3.smoke(f.x,f.y,.5);c.ents.delete(f.id);c.gone.add(f.id);Net.send({k:'bye',id:f.id});continue}f.tt-=dt;const o=c.ents.get(f.vs);if(!o||o.state==='dead'||f.tt<=0&&f.state==='ready')pickT(f);if(!f.vs){heel(f,dt);continue}}
      else if(!f.vs&&p.hid>0&&!f.boss&&(f.state==='ready'||f.state==='wind')){f.state='ready';f.t+=dt;f.f=wrap(f.f+Math.sin(clock*2+f.orb*3)*1.4*dt);f.vx*=.9;f.vy*=.9;f.icT>0||icon(f,'alert',1);continue}
      f.bt=(f.bt||0)+dt;if((c.br||pet||c.n>1||f.vs)&&!f.ally){const o=f.vs&&c.ents.get(f.vs);f.tt-=dt;if(f.vs&&(!o||o.state==='dead')||f.tt<=0&&f.state==='ready'||!f.vs&&!alive()){pickT(f);if(f.owner!==Net.me)continue}}
      if(!f.vs&&!alive()){const up=mates().filter(m=>m.st!=='dead').sort((a,b)=>dist(a,f)-dist(b,f))[0];if(up)give(f,up.id);else{f.state='ready';f.t+=dt}continue}
      const g=f.vs?M.filter(o=>o.vs===f.vs):MP;MAP.around(f,tgt(f),dt);(f.an?stepA:f.w==='bow'?stepH:stepE)(f,dt,g,tgt(f))}}
  else{p.t+=dt;for(const f of M)f.t+=dt}
  // 別人負責的敵人：把畫面平滑移到最新位置
  const all=[...c.ents.values()];
  for(const f of all){f.flash=Math.max(0,f.flash-dt);if(f.lf>0)f.lf-=dt;if(f.state==='dead')f.t+=f.owner===Net.me||f.seen<clock-.3?dt:0;
    if(f.owner!==Net.me){if(f.state!=='dead')f.t+=dt;const k=Math.min(1,dt*10);f.x+=(f.tx-f.x)*k;f.y+=(f.ty-f.y)*k;f.f=wrap(f.f+wrap(f.tf-f.f)*k);f.vis+=(f.hp-f.vis)*Math.min(1,dt*4)}}
  // 身體不能重疊
  const sep=(a,b,r,ka)=>{const q=dist(a,b);if(q<r){const w=q<.01?rnd(0,6):ang(b,a);a.x+=Math.cos(w)*(r-q)*ka;a.y+=Math.sin(w)*(r-q)*ka}};
  for(const f of all)if(f.state!=='dead'){const r=f.K==='g'?1.4:f.boss?1.15:.95,fly=f.state==='rush'||f.state==='leap';if(f.owner===Net.me){for(const o of all)if(o!==f&&o.state!=='dead'&&!fly)sep(f,o,f.boss||o.boss?1.35:1.05,.3);if(!fly&&(p.state!=='roll'||p.t>rlOf()[1]))sep(f,p,r,.5);inField(f,FIELD);MAP.solve(f,f.state!=='rush'&&f.state!=='leap')}if(alive()&&!fly&&(p.state!=='roll'||p.t>rlOf()[1]))sep(p,f,r,.5)}
  if(alive())for(const m of mates())if(m.st!=='dead')sep(p,m,.8,.4);inField(p,FIELD);MAP.solve(p);
  for(const[id,f]of c.ents)if(f.state==='dead'&&f.t>3.2||!Net.state.host&&f.owner!==Net.me&&f.state!=='dead'&&clock-f.seen>8)c.ents.delete(id);
  // 最快砍到我的那個人
  c.threat=alive()&&MP.filter(f=>['wind','charge','spin','scrape','rush','crouch','leap'].includes(f.state)||f.state==='strike'&&!f.done).sort((a,b)=>tth(a)-tth(b))[0]||null;
  if(!L_())c.lock=null;
  const D=c.pvp?0:mates().filter(m=>m.st==='dead'&&dist(m,p)<2)[0];c.near=alive()&&D||null;
  if(c.near&&inp.r&&p.state!=='hit'){c.rev+=dt;if(c.rev>1.6){c.rev=0;Net.send({k:'rev',to:D.id});stat.rev++;sfx.perfect();say('救起 '+D.name,'#8fdc78',0,112)}}else c.rev=0;
  if((c.out-=dt)<=0){c.out=1/(c.n>3?12:15);sendCoop()}}
function endCoop(){coop=null;V3.clear();bgk='s';endT=0;paused=false;wheel=null;unlock()}
function toLobby(){if(!coop)return;const solo=!Net.on;endCoop();if(solo){Net.close();scene='solo';render();return}scene='room';lobby.goT=0;Net.set({ready:false,g:null,...(Net.state.host?{phase:'lobby'}:{})});sfx.drum(.6);render()}
/* ---------- 表情動作 ---------- */
function emote(i){if(!EMO[i])return;if(scene==='room'){lobby.em(i);return}if(!coop||!alive()||!['ready','block','recover','emote'].includes(p.state))return;inp.q=0;p.em=i;set(p,'emote',9);const n=EMO[i][0];if(n==='laugh')sfx.laugh();else if(n==='clap')sfx.clap();else if(n==='taunt'||n==='point')sfx.grunt(1.1);else if(n==='cheer')sfx.crowd(.12);sendCoop()}
function emoteFx(){const n=EMO[p.em][0],c=coop;
  if(n==='taunt'){let k=0;for(const f of mine())if(dist(f,p)<7){k++;f.mad=4;f.cool=Math.min(f.cool,.5);icon(f,'anger')}Net.send({k:'taunt'});if(k)say('惹毛了 '+k+' 個敵人','#ff9a5a',0,120)}
  else if(n==='cheer'&&clock-(c.cheerT??-99)>10){c.cheerT=clock;p.st=Math.min(maxSt(p),p.st+25);c.hype=1;Net.send({k:'cheer'});say('體力回復','#8fdc78',0,120)}
  else if(n==='point'){const L=L_()||upFoes().sort((a,b)=>off({...p,f:c.cy},a)-off({...p,f:c.cy},b))[0];if(L){c.mark={id:L.id,t:6,by:Net.me};Net.send({k:'mark',id:L.id});say('標記了'+L.nm,'#ff9a5a',0,120)}}
  else if(n==='bow'){const f=mine().filter(f=>f.K==='s'&&f.state==='ready'&&dist(f,p)<8&&dist(f,p)>2.4&&!f.bowed)[0];if(f){f.bowed=1;f.em=2;set(f,'emote',2);f.cool=Math.max(f.cool,1.2)}}}
/* ---------- 練習場 ---------- */
const PRAC=[['W A S D 走動，按住 Shift 奔跑',1,'move'],['按 Tab 鎖定武士',1,'lock'],['左鍵揮砍，移動滑鼠換出刀方向',3,'hit'],['按住 Q 擋下他的刀',2,'block'],['看到盾牌亮起的瞬間按 Q，彈開他的刀',2,'perfect'],['連續彈刀讓他破勢，再砍一刀處決',1,'exec'],['繞到背後砍一刀',1,'back'],['空白鍵閃步，配合方向鍵',1,'dodge'],['連按兩下空白鍵翻滾，翻滾中不會受傷',2,'roll'],['按 E 或 C 用招式，V 用絕技，平常要花鬥志',1,'skill'],['按 2 換武器，或到場邊按 G 撿',1,'pick'],['按住 T 打開動作輪盤，做一個動作',1,'emote'],['學完了！想練多久都行，按 Esc 離開',0,'']];
function pracTick(){const c=coop,P=c.prac;c.ph='fight';c.wave=1;if(!P.f||!c.ents.has(P.f.id)){const f=mkFoe('s','p'+(++c.id),p.x+4*Math.cos(c.cy),p.y+4*Math.sin(c.cy));f.f=ang(f,p);f.m={...f.m,wind:1.05,dmg:.25,feint:0,combo:0,def:.35,win:.42,perf:0};c.ents.set(f.id,f);P.f=f;P.s={...stat};P.b=0;P.lp=''}
  const f=P.f;if(f.hp<f.max*.35&&f.state!=='dead'){f.hp=f.max;for(const k in ARMOR)f.arm[k]=ARMOR[k]}if(p.hp<40)p.hp=100;if(P.i<3)f.cool=Math.max(f.cool,.6);
  const k=PRAC[P.i][2],was=P.lp;P.lp=p.state;P.w=(P.w||0)+Math.hypot(p.vx,p.vy)*.0085;let ok=0;
  if(k==='move')ok=P.w>4;else if(k==='lock')ok=!!c.lock;else if(k==='hit')P.n=stat.hits-P.s.hits;else if(k==='block')P.n=P.b;else if(k==='perfect')P.n=stat.perfect-P.s.perfect;else if(k==='exec')P.n=(stat.exec||0)-(P.s.exec||0);else if(k==='back')P.n=stat.back-P.s.back;else if(k==='dodge')ok=p.state==='dodge'&&was!=='dodge';else if(k==='roll'){if(P.rl){P.n++}P.rl=0}else if(k==='skill'){ok=P.k;P.k=0}else if(k==='pick'){ok=P.g;P.g=0}else if(k==='emote')ok=p.state==='emote';
  if(ok)P.n=1;if(PRAC[P.i][1]&&P.n>=PRAC[P.i][1]){P.i++;P.n=0;P.b=0;P.s={...stat};sfx.ok();if(P.i===PRAC.length-1){SET.trained=1;save();banner('練習完成','可以去闖關了','#8fdc78')}}}
function solo_(ch){Net.close();Net.me='solo';Net.state={name:SET.name||'你',char:ch,host:true,ready:true,phase:'play',seats:['solo'],df:SET.df,map:SET.map,mode:[0,3,2,4,5][SET.crs]||0,tf:towerStart(),ff:0,t:0};Net.push();SET.char=ch;save()}
/* ---------- 混戰（PVPVE）：先贏兩回合 ---------- */
const nameOf=id=>id===Net.me?(Net.state.name||'你'):Net.peers.get(id)?.name||'對手';
function onKill(who,by,w,x,y){const c=coop;if(!c||!c.pvp)return;c.feed.push({t:by&&by!==who?nameOf(by)+' 擊倒了 '+nameOf(who):nameOf(who)+' 倒下了',l:5});c.hype=1;sfx.crowd(.3);if(by===Net.me&&who!==Net.me)stat.kills++;if(Net.state.host&&WPN[w])addItem('w',w,x,y)}
function pvpTick(dt){const c=coop,up=[...(alive()?[Net.me]:[]),...mates().filter(m=>m.st!=='dead').map(m=>m.id)];
  if(c.ph==='rest'){if(c.t<=0){c.wave++;c.ai=5;c.t=0;phase('fight')}return}
  if(c.ph!=='fight')return;const el=-c.t;
  if(el>1.5&&up.length<=1){const w=up[0]||'';if(w)c.wins[w]=(c.wins[w]||0)+1;if(w&&c.wins[w]>=2||Net.peers.size<2){c.champ=w||Net.me;phase('win')}else{c.champ=w;c.t=6;c.items=[];scatter(Math.max(3,c.n));phase('rest')}return}
  c.ai-=dt;if(c.ai<=0){c.ai=17;const n=Math.min(2,3+(el>60?1:0)-upFoes().length);for(let i=0;i<n;i++){const a=rnd(0,6.283),r=Math.min(7.6*GS,zoneR()),f=mkFoe(pick(['s','n','h','d','k','v','w','w','b','t']),'e'+(++c.id)+'r'+c.wave,r*Math.cos(a),r*Math.sin(a));f.hp=f.max=f.max*.75;c.ents.set(f.id,f);const to=pick(up);if(to!==Net.me)give(f,to)}}
  for(const f of c.ents.values())if(f.owner!==Net.me&&f.state!=='dead'&&clock-f.seen>(Net.peers.has(f.owner)?4:.6)){f.ep+=2;f.owner=Net.me;f.cool=1;set(f,'ready',0)}}
const ZR=8.8*GS,zoneR=()=>coop.ph==='fight'?clamp(ZR-(-coop.t-45)*.115,2.6,ZR):ZR;
function stepZone(dt){if(alive()&&coop.ph==='fight'&&Math.hypot(p.x,p.y)>zoneR()+.1){p.hp-=7*dt;coop.hurt=Math.max(coop.hurt,.5);coop.zt=(coop.zt||0)-dt;if(coop.zt<=0){coop.zt=1.5;say('快回到圈內','#ff5a3a',0,120);sfx.warn()}if(p.hp<=0)downMe()}}
function phasePvp(ph){const c=coop;if(ph==='rest'){for(const id of c.ents.keys())c.gone.add(id);c.ents.clear();if(c.wave){const w=c.champ;banner(w?nameOf(w)+' 拿下這回合':'平手','下一回合馬上開始',GOLD_)}
    const i=Math.max(0,lobby.seats().indexOf(Net.me)),a=i*6.283/Math.max(1,lobby.seats().length);for(const k in p.inj)p.inj[k]=0;wield(CW[Net.state.char]);wear(Net.state.char);p.cd={};p.rage=0;p.cut=0;Object.assign(p,{po:0,brk:0,sp:Math.max(1,p.sp||0),fr:0,noP:0,eye:0,holy:0,ls:0,hid:0,du:null,am:{},load:0});c.proj=[];c.resT=c.wave?2:0;p.nx=5.4*GS*Math.cos(a);p.ny=5.4*GS*Math.sin(a);p.hp=100;p.st=PST;p.x=p.nx;p.y=p.ny;p.f=a+Math.PI;p.vx=p.vy=0;c.cy=p.f;c.cam=null;c.lock=null;set(p,'ready',0)}
  if(ph==='fight'){banner('第 '+c.wave+' 回合','先贏兩回合的人獲勝，火圈會縮小','#ff7a4a');c.hype=1;sfx.drum(1);sfx.drum(1,.35);sfx.crowd()}
  if(ph==='win'){c.over=c.champ===Net.me?'win':'lose';slow=0;endT=.001;c.hype=1.5;sfx.crowd(.4);sfx.drum(1);if(alive())emote(1)}}
function startSolo(ch){solo_(ch);startCoop()}
function startPrac(ch=SET.char){solo_(ch);BOX.pn=BOX.w='';startCoop(true);coop.ctl=1}
