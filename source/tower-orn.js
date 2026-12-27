/* ================= 爬塔的飾品 =================
   接在 tower-boss.js 後面。三格：掛飾 n、手飾 h、腰飾 w，各戴一個，換新的就丟掉舊的。
   每個飾品改一條戰鬥規則，也有一個代價，不加攻擊力和血量。只在爬塔有效。
   來源：每區第 4、8 層打完三選一，商店賣一個，從高樓開始會補一次。
   每人只算自己的飾品，對敵人的效果走 ARMS.zap、strikeOn、push。封包 me.or 只放三個編號，給隊友看。
   介面資料：SLOT、ORN、icon(id)、mine()、of(隊友)；介面要自己畫的話，把 draw 設成 false。 */
const ORNS=(()=>{
const on=RUN.on,H=RUN.hooks,rm=()=>RUN.R,SLOT={n:'掛飾',h:'手飾',w:'腰飾'},SK_='nhw';
const ORN={
  jing:{n:'鏡心玉',s:'n',g:'鏡',c:'#a8f0ff',d:'站定一秒不動，下一次格擋就是彈刀',w:'一走動就散掉'},
  ni:{n:'逆鱗',s:'n',g:'鱗',c:'#ff6a5a',d:'血低於四成，出刀不會被打斷',w:'血最多只有八成'},
  huo:{n:'火摺子',s:'n',g:'火',c:'#ff9a3a',d:'拼刀會點燃武器，砍中就著火',w:'自己著火會燒兩倍久'},
  hun:{n:'還魂鈴',s:'n',g:'魂',c:'#ffd75a',d:'倒下時三成血站起來，每區一次',w:'過層少回一半血'},
  duo:{n:'奪刃腕',s:'h',g:'奪',c:'#ffe27a',d:'每彈刀兩次，打飛對手的武器',w:'格擋多耗四成體力'},
  hu:{n:'狐面戒',s:'h',g:'狐',c:'#ff9ad0',d:'騙招時，面前的敵人會愣住',w:'騙招多耗 8 體力'},
  ming:{n:'換命環',s:'h',g:'命',c:'#ff4a6a',d:'體力見底時，改用血出招',w:'每次扣 4% 血'},
  ci:{n:'磁石環',s:'h',g:'磁',c:'#c9a0ff',d:'撿武器時，手上那把會飛出去',w:'四秒才能再撿一次'},
  fei:{n:'飛踢靴',s:'w',g:'踢',c:'#ffb04a',d:'奔跑翻滾變成飛踢，踢倒前面的人',w:'飛踢時躲不掉攻擊'},
  yan:{n:'煙囊',s:'w',g:'煙',c:'#c0c8e0',d:'掙脫時放煙，敵人兩秒找不到你',w:'掙脫多耗 12 體力'},
  zhui:{n:'千斤墜',s:'w',g:'墜',c:'#9fb0cc',d:'推撞推不動你，對手自己跌倒',w:'不能奔跑'},
  gou:{n:'鉤索',s:'w',g:'鉤',c:'#8fdc78',d:'往目標閃步，會飛到他面前',w:'飛過去多耗 12 體力'},
  // 第二批：新的加在最後，因為封包傳的是順序編號
  zai:{n:'擋災錢',s:'n',g:'錢',c:'#ffcf5a',d:'受傷時用銀兩擋掉一半傷害',w:'每次花 6 銀兩'},
  dan:{n:'獨膽珠',s:'n',g:'膽',c:'#ff8a4a',d:'被三人圍住時，每刀掃到旁邊的人',w:'單挑時格擋更耗體力'},
  gui:{n:'鬼面',s:'n',g:'鬼',c:'#b08aff',d:'處決後，旁邊的敵人嚇得後退',w:'鬥志漲得比較慢'},
  yanw:{n:'燕尾環',s:'h',g:'燕',c:'#6ad0ff',d:'閃過攻擊後，下一刀快一倍',w:'格擋不能彈刀'},
  shun:{n:'順勢環',s:'h',g:'順',c:'#7fe0c0',d:'彈刀後，你會繞到對手背後',w:'彈刀多耗 10 體力'},
  bian:{n:'變招環',s:'h',g:'變',c:'#ff7ad8',d:'連換三個方向砍中，重創架勢',w:'重複同方向，傷害減半'},
  tong:{n:'火藥帶',s:'w',g:'爆',c:'#ff6a3a',d:'翻滾時往後丟一桶火藥，八秒一次',w:'自己也會被炸到'},
  man:{n:'蠻牛帶',s:'w',g:'牛',c:'#d08a5a',d:'奔跑時會把敵人撞倒',w:'撞一次花 15 體力'},
  mac:{n:'馬刺',s:'w',g:'刺',c:'#e04a5a',d:'翻滾穿過敵人，讓他流血',w:'翻滾多耗 6 體力'}};
const OID=Object.keys(ORN),LOCK={hun:4,ci:3,gou:4,shun:4,tong:3};
const fresh=()=>({on:{n:'',h:'',w:''},st:0,z:-9,fire:0,pc:0,mg:0,ev:-9,dan:-9,dirs:[],sw:-1,sn:0,tg:0,mn:0,ms:null,th:'',kick:null,hook:null});
let A=fresh();
const has=id=>on()&&A.on[ORN[id].s]===id,tier=()=>towerTier(Math.max(1,coop.wave));
const calm=()=>['ready','block'].includes(p.state)&&!(inp.w||inp.a||inp.s||inp.d);

/* ---------- 圖示：12×12 的點，放在 16×16 中間。o 描邊、a 主色、b 亮、c 暗、g 金、w 白 ---------- */
const PIX={
  jing:'....oo......|...oggo.....|....oo......|..oooooo....|.oabbaaao...|oabwbaaaao..|oabbaaaaco..|oaaaaaacco..|oaaaaaccco..|.oaaaccco...|..oooooo....|............',
  ni:'....oo......|...oggo.....|...oooo.....|..oabbao....|.oabbaaao...|.oabaaaao...|oabaoaaaco..|oaaoaoaaco..|.oaaoaaco...|.oaaaacco...|..oaacco....|...oooo.....',
  huo:'.....oo.....|....obo.....|...obbao....|...obwbao...|..obbwwao...|..oabwbao...|...oabao....|...ocgco....|...ocgco....|...ocgco....|...ocgco....|...ooooo....',
  hun:'....oooo....|...og..go...|....oooo....|...oabbao...|..oabbaaao..|..oabaaaao..|..oabaaaao..|.oabaaaacco.|oabaaaaaccco|oooooooooooo|....oggo....|.....oo.....',
  duo:'............|..oooooooo..|.obbaaaaaco.|.obaaaaaaco.|.oggggggggo.|.obaaowaaco.|.obaowwoaco.|.obaaowaaco.|.oggggggggo.|.obaaaaaaco.|..oooooooo..|............',
  hu:'.oo......oo.|.oao....oao.|.oaaooooaao.|.oabaaaabao.|.oaaaaaaaao.|.owoaaaaowo.|..owwaawwo..|...owwwwo...|....owwo....|...oggggo...|..og....go..|...oooooo...',
  ming:'....oooo....|...obaaco...|..oba..aco..|.oba.oo.aco.|.oa.obbo.co.|.oa.obao.co.|.oa.oaao.co.|.oba.oo.aco.|..oba..aco..|...obaaco...|....oooo....|............',
  ci:'.ooo....ooo.|.owo....owo.|.owo....owo.|.oao....oco.|.oao....oco.|.oao....oco.|.oaao..occo.|..oaaooaco..|..oaaaaaco..|...oaaaco...|....oooo....|............',
  fei:'..ooooo.....|..obaao.....|..obaao.....|..obaao.....|..oggggo....|..obaaaoo...|..obaaaaaoo.|..obaaaaaaao|..oaaaaaaaco|.oooooooooo.|.ow.ow.ow...|............',
  yan:'....o..o....|.....oo.....|....oggo....|...oooooo...|..oabbaaao..|.oabbaaaaco.|.oabaaaaaco.|.oaaaaaaaco.|.oaaaaaacco.|..oaaaacco..|...oooooo...|............',
  zhui:'....oooo....|...og..go...|...og..go...|....oooo....|...obaaco...|..obbaaaco..|..obaaaaco..|.obaaaaaaco.|.obaaaaaaco.|obaaaaaaacco|oaaaaaaaccco|oooooooooooo',
  gou:'.....oo.....|....obao....|....obao....|.....oo.....|....obao....|.o..obao..o.|oao.obao.oao|obo.obao.oao|obaoobaooaao|.obaabaaaao.|..oooaaooo..|.....oo.....',
  zai:'...oooooo...|..obbaaaao..|.obbaaaaaao.|obbaooooaaao|obaaobboaaao|obaaobboaaco|oaaaobboaaco|oaaaobboaaco|oaaaooooaaco|.oaaaaaacco.|..oaaaacco..|...oooooo...',
  dan:'.....gg.....|....oggo....|...oooooo...|..obbaaaao..|.obwbaaaaao.|.obbaaaaaao.|.oaaaooaaco.|.oaaaooaaco.|.oaaaaaacco.|..oaaaacco..|...oooooo...|............',
  gui:'.oo......oo.|.ogo....ogo.|.ogoooooogo.|..obbaaaao..|.obaaaaaaao.|.oowoaaowoo.|.oaowaawoao.|.oaaaaaaaco.|.oawowowaco.|..owowowco..|...oacco....|....oooo....',
  yanw:'............|.oo......oo.|obao....obao|obaao..obaao|.obaaooaaao.|..obaaaaco..|...oawwao...|...oaggao...|..oaaooaao..|.oaao..oaao.|oaao....oaao|.oo......oo.',
  shun:'............|...oooooo...|..obbaaaao..|.obaooooaao.|.obo....oao.|.ooo...oaaao|......ooaaao|oaaao...oao.|.oao....oco.|.oaaooooaco.|..oaaaacco..|...oooooo...',
  bian:'.....oo.....|....obao....|...obaao....|....oaao....|.ooooaaoooo.|obbaawwaaaao|oaaaawwaacco|.ooooaaoooo.|....oaao....|...oaaco....|....oaco....|.....oo.....',
  tong:'.......oo...|......owwo..|......ogo...|...ooogoo...|..obbaaaao..|..oggggggo..|..obaaaaco..|..obaaaaco..|..oggggggo..|..oaaaacco..|...oooooo...|............',
  man:'oo........oo|owo......owo|owwoooooowwo|.owbaaaabwo.|..obaaaaao..|..oaoaaoao..|..oaaaaaco..|...oaaaao...|...obbbbo...|...oboobo...|....oooo....|............',
  mac:'.....oo.....|.....bo.....|.o..obbo..o.|obo.oaao.obo|.oboobbooobo|..obaaaabo..|bbooawwaoobb|..obaaaabo..|.oboobbooobo|obo.oaao.obo|.o..obbo..o.|.....oo.....'};
const mixC=(c,t,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+parseInt(t.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join(''),icons={};
function icon(id){if(icons[id]||!ORN[id])return icons[id]||null;const v=document.createElement('canvas');v.width=v.height=16;const x=v.getContext('2d'),c=ORN[id].c,P={o:'#0e0a10',a:c,b:mixC(c,'#ffffff',.5),c:mixC(c,'#20143a',.45),g:'#ffd75a',w:'#ffffff'};PIX[id].split('|').forEach((r,j)=>[...r].forEach((q,i)=>{if(P[q]){x.fillStyle=P[q];x.fillRect(i+2,j+2,1,1)}}));return icons[id]=v}
const near3=()=>upFoes().filter(f=>dist(f,p)<3.6).length;
/* 介面用：三格各是什麼、現在有沒有效、充能或冷卻 0 到 1 */
function state(id){if(id==='jing')return[A.st>=1,Math.min(1,A.st)];if(id==='ni')return[p.hp<p.max*.4,1];if(id==='huo')return[A.fire>0,A.fire>0?A.fire/6:0];if(id==='hun')return[A.z!==tier(),A.z!==tier()?1:0];if(id==='duo')return[A.pc%2===1,A.pc%2?1:.5];if(id==='ci')return[!(A.mg>0),1-Math.max(0,A.mg)/4];if(id==='zai')return[(rm().ag|0)>=6,1];if(id==='dan')return[near3()>2,1];if(id==='yanw')return[clock-A.ev<2,1];if(id==='bian')return[A.dirs.length>1,A.dirs.length/3];if(id==='tong')return[!(A.tg>0),1-Math.max(0,A.tg)/8];return[true,1]}
const mine_=()=>[...SK_].map(s=>{const id=A.on[s];if(!id)return null;const[o,k]=state(id);return{id,on:!!o,k:clamp(k,0,1)}});
/* m 可以是隊友的編號，或 coop.mp 裡的隊友 */
const of=m=>{const s=m&&Net.peers.get(m.id||m);return s&&s.g&&s.g.me&&s.g.me.or||['','','']};

/* ---------- 拿到、換掉 ---------- */
function put(id){if(!ORN[id])return;const s=ORN[id].s;A.on[s]=id;if(id==='hun')A.z=-9;A.st=A.fire=A.pc=A.mg=0;A.ms=null;A.dirs=[];sfx.pick('a');say('戴上'+ORN[id].n,ORN[id].c,0,120);sendCoop()}
const pool=()=>OID.filter(id=>A.on[ORN[id].s]!==id&&(!LOCK[id]||META.has('o_'+id)));
const tagOf=id=>{const w=A.on[ORN[id].s];return w?'換掉'+ORN[w].n:SLOT[ORN[id].s]};
const opt=(id,o={})=>({n:ORN[id].n,d:ORN[id].d,w:ORN[id].w,c:ORN[id].c,ic:id,tag:tagOf(id),tc:A.on[ORN[id].s]?'#ff9a5a':STEEL,f:()=>put(id),...o});
/* 還有空格時，至少一個是空格能戴的；三個盡量不同格 */
function draw3(n=3){const L=pool().sort(()=>Math.random()-.5),out=[];const E=L.find(id=>!A.on[ORN[id].s]);if(E)out.push(E);for(const id of L)if(out.length<n&&!out.some(o=>ORN[o].s===ORN[id].s))out.push(id);for(const id of L)if(out.length<n&&!out.includes(id))out.push(id);return out.slice(0,n).sort(()=>Math.random()-.5)}
function dlg(){const L=draw3(),o=L.map(id=>opt(id));o.push({n:'不戴，換 10 銀兩',d:'',c:STEEL,small:1,f:()=>PATH.gold(10)});return{t:'選一個飾品',o,auto(){(o.find((q,i)=>L[i]&&!A.on[ORN[L[i]].s])||o.at(-1)).f()}}}
H.build.orn=()=>[dlg()];
/* 排在神兵、淬鍊之前；從高樓開始時排在神兵之後 */
{const n0=H.next;H.next=G=>{const R=rm(),n=coop.wave;
  if((G.k==='pick'||G.k==='room')&&(n%10===4||n%10===8)&&R.orN!==n){R.orN=n;R.orG=G;RUN.open('orn');return true}
  if(G.k==='arms'&&R.arG&&R.arG.k==='start'&&!R.orS){R.orS=1;R.orG=G;RUN.open('orn');return true}
  if(G.k==='orn')G=R.orG||{k:'pick',n};return n0(G)}}
/* 商店多賣一個 */
H.room=H.room||{};{const s0=H.room.s||PATH.shop;H.room.s=()=>{const D=s0(),id=draw3(1)[0];if(!id)return D;const i=D.o.findIndex(o=>o.small);let sold=0;const c=PATH.px(40);D.o.splice(i<0?D.o.length:i,0,{n:ORN[id].n,d:ORN[id].d,w:ORN[id].w,c:ORN[id].c,ic:id,stay:1,tc:GOLD,get no(){return sold||rm().ag<c},get tag(){return sold?'賣完':c+' 銀'},f(){sold=1;rm().ag-=c;put(id)}});return D}}
{const b0=H.begin;H.begin=()=>{b0&&b0();A=fresh()}}
for(const id in LOCK)META.ALL.push({id:'o_'+id,n:ORN[id].n,d:ORN[id].d+'，但'+ORN[id].w,c:LOCK[id],g:'飾'});META.load();

/* ---------- 封包 ---------- */
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&on()&&(A.on.n||A.on.h||A.on.w))d.g.me.or=[...SK_].map(s=>OID.indexOf(A.on[s]));return s0.call(this,d)}}
{const r0=readCoop;readCoop=function(id,raw,s){const o=r0(id,raw,s),a=raw&&raw.me&&raw.me.or;if(o&&Array.isArray(a))o.me.or=[...SK_].map((k,i)=>{const q=OID[a[i]];return q&&ORN[q].s===k?q:''});return o}}

/* ---------- 每一步 ---------- */
{const p0=phase;phase=function(ph){const h=p.hp,up=alive();p0(ph);if(!on())return;A.st=A.fire=0;A.hook=A.kick=null;p.kick=0;if(ph==='rest'&&coop.wave%10&&up&&has('hun')&&p.hp>h)p.hp=h+(p.hp-h)/2}}
{const s0=stepCoop;stepCoop=function(dt){const c=coop;if(!on())return s0(dt);const sh=inp.sh;if(has('zhui'))inp.sh=0;const fe=p.feinted&&p.state==='wind';s0(dt);inp.sh=sh;if(coop!==c||!on())return;A.mg=Math.max(0,A.mg-dt);A.fire=Math.max(0,A.fire-dt);if(!alive())return;
  if(has('ni'))p.hp=Math.min(p.hp,p.max*.8);
  if(has('jing')){const b=A.st;A.st=calm()?Math.min(1,A.st+dt):0;if(b<1&&A.st>=1){sfx.tick();V3.shock(p.x,p.y,1,ORN.jing.c)}}
  if(has('hu')&&p.state==='wind'&&p.feinted&&!fe)trick();
  if(A.kick){if(p.state!=='roll')A.kick=null,p.kick=0;else for(const f of upFoes())if(!A.kick.has(f.id)&&dist(f,p)<1.5+(f.boss?.4:0)){A.kick.add(f.id);strikeOn(f,'S',1,{dm:9,ch:0,stag:.8,push:1.8});poise(f,24);sfx.brk();say('飛踢！',ORN.fei.c,0,30)}}
  if(A.hook){const f=c.ents.get(A.hook.id),q=A.hook;q.t-=dt;if(!f||f.state==='dead'||p.state!=='dodge'||q.t<=0||dist(f,p)<1.5){A.hook=null;if(p.state==='dodge')p.t=Math.max(p.t,p.dur-.06)}else{const a=ang(p,f);p.f=a;p.x+=17*dt*Math.cos(a);p.y+=17*dt*Math.sin(a);MAP.solve(p)}}}}

/* ---------- 掛飾 ---------- */
{const h0=hitP;hitP=function(f){if(!on())return h0(f);const pf=stat.perfect,front=off(p,f)<=BACK;
  if(has('zhui')&&f.type==='bash'&&!f.hv&&front&&alive()&&!(coop.inv>0)&&!ghost()&&dist(f,p)<2.07+(f.boss?.23:0)&&off(f,p)<=.85){f.done=true;f.whiff=true;sfx.brk();V3.shock(p.x,p.y,1.4,ORN.zhui.c);poise(f,40);if(!f.brk)set(f,'stag',.9);ARMS.push(f,ang(p,f),1);say('推不動！',ORN.zhui.c,0,30);return}
  if(has('jing')&&A.st>=1&&p.state==='block'&&front&&!f.hv&&f.type!=='bash'){p.perfect=true;h0(f);if(stat.perfect>pf){A.st=0;V3.shock(p.x,p.y,1.8,ORN.jing.c)}}else h0(f);
  if(stat.perfect>pf&&has('duo')&&alive()&&!f.boss&&!f.an&&f.w!=='non'&&f.state!=='dead'){if(++A.pc%2===0){dropW(f.w,f.x+rnd(-1,1),f.y+rnd(-1,1));f.nw=1;unarm(f,'l');sfx.shatter();V3.spark({x:f.x,u:1.3,y:f.y},20,1.4);say('打飛他的武器！',ORN.duo.c,0,30)}}}}
{const s0=set;set=function(f,s,d){if(f===p&&s==='hit'&&p.state==='wind'&&has('ni')&&p.hp>0&&p.hp<p.max*.4){V3.spark({x:p.x,u:1.2,y:p.y},8);return}return s0(f,s,d)}}
{const c0=clash;clash=function(f){const r=c0(f);if(has('huo')){A.fire=6;sfx.fire()}return r}}
{const h0=hitFoe;hitFoe=function(f,dir,k){const cl=p.cl,r=h0(f,dir,k);if(r&&on()&&!f.pl&&A.fire>0&&has('huo')&&!p.shotHit&&dir!=='S'&&!(p.cl===clock&&p.cl!==cl)&&f.state!=='dead')RUN.one('ig',f,2.6);return r}}
/* 倒下的瞬間攔下來 */
{const d0=downMe;
  downMe=function(){if(on()&&has('hun')&&A.z!==tier()&&coop.ph==='fight'&&!coop.over){A.z=tier();p.hp=p.max*.3;p.brk=0;p.po=0;p.st=maxSt(p);coop.inv=1.6;set(p,'recover',.35);sfx.gong();slow=Math.max(slow,.3);ARMS.fx('s',p.x,p.y,4,0,ORN.hun.c);for(const f of upFoes())if(dist(f,p)<3.4){poise(f,20);ARMS.push(f,ang(p,f),1.2)}say('還魂！',ORN.hun.c,0,30);sendCoop();return}return d0()}}

/* ---------- 手飾 ---------- */
function trick(){spend(p,8);const L=mine().filter(f=>!f.boss&&!f.hv&&dist(f,p)<3.6&&off(p,f)<.8&&['ready','block'].includes(f.state)).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,2);for(const f of L){set(f,'stag',.6);icon_(f)}if(L.length){sfx.tell();say('他上當了！',ORN.hu.c,0,30)}}
const icon_=f=>{f.ic='sweat';f.icT=1};
{const b0=blockBtn;blockBtn=function(){const w=p.state==='wind'&&p.type==='swing'&&!p.shot;b0();if(w&&p.state==='block'&&on()&&has('hu'))trick()}}
{const s0=spend;spend=function(f,c){return s0(f,f===p&&on()&&has('duo')&&p.state==='block'&&c>0?c*1.4:c)}}
/* 體力見底：先用血換到夠用，再照原本的流程出招 */
const blood=n=>{if(!on()||!has('ming')||!alive()||p.st>=n||p.hp<=p.max*.05)return;p.hp=Math.max(1,p.hp-p.max*.04);p.st=Math.min(maxSt(p),n+6);V3.blood({x:p.x,u:1.2,y:p.y},6);coop.hurt=Math.max(coop.hurt||0,.35)};
{const a0=startAtk;startAtk=function(t){blood(22);return a0(t)}}
{const d0=dodgeBtn;dodgeBtn=function(){const s=p.state,run=p.run;if(['ready','block','wind','emote'].includes(s))blood(12);d0();if(!on()||p.state!=='dodge'||s==='dodge'||!has('gou'))return;const f=L_()||p.tgo;if(!f||f.pl||f.state==='dead')return;const D=dist(f,p),a=ang(p,f);if(D<2.4||D>8||Math.cos(a)*p.dx+Math.sin(a)*p.dy<.6||MAP.ray(p.x,p.y,f.x,f.y))return;spend(p,12);A.hook={id:f.id,t:.45};p.dur=Math.max(p.dur,.5);V3.chain(p.x,p.y,f.x,f.y);sfx.chain()}}
{const g0=got;got=function(k,v){const w=A.th;A.th='';g0(k,v);if(!w||k!=='w'||!has('ci')||!alive()||w===v)return;A.mg=4;const f=upFoes().filter(f=>dist(f,p)<9).sort((a,b)=>dist(a,p)+2*off(p,a)-dist(b,p)-2*off(p,b))[0];shoot({k:'w_'+w,x:p.x,y:p.y,a:f?ang(p,f):p.f,own:1,dm:24*RUN.scale(),pc:3,o:{ch:.2,stag:.7,push:.8},l:.8});sfx.swing(w);say('飛出去！',ORN.ci.c,0,30)}}
{const g0=grab;grab=function(i=coop&&coop.nearI){if(i&&i.k==='w'&&on()&&has('ci')&&A.mg>0){say('磁石環還要 '+Math.ceil(A.mg)+' 秒',STEEL,0,132);sfx.no();return}
  /* 丟出去的那把不會留在原地，所以撿的時候先當作空手 */
  const w=p.w;if(!(i&&i.k==='w'&&on()&&has('ci')&&coop.ph==='fight'&&w!=='fst'))return g0(i);A.th=w;p.w='';g0(i);if(!p.w)p.w=w}}

/* ---------- 腰飾 ---------- */
{const r0=rollGo;rollGo=function(dx,dy){const run=p.run&&p.state==='ready';r0(dx,dy);if(on()&&has('fei')&&run&&p.state==='roll'){A.kick=new Set();p.kick=1;sfx.grunt(1.1)}else p.kick=0}}
{const b0=breakOut;breakOut=function(){b0();if(!on()||!has('yan'))return;spend(p,12);p.hid=2.2;V3.smoke(p.x,p.y,1);for(const f of mine())if(!f.boss&&!f.vs&&dist(f,p)<6){f.hv=0;if(f.state==='wind'||f.state==='ready')set(f,'ready',0);f.cool=Math.max(f.cool,1.2)}sendCoop()}}
/* ---------- 第二批 ---------- */
{const t0=take;take=function(v,a,by){if(on()&&has('zai')&&v>=3&&alive()&&!(coop.inv>0)&&rm().ag>=6){rm().ag-=6;v*=.5;sfx.tick();V3.spark({x:p.x,u:1.3,y:p.y},8,.8)}return t0(v,a,by)}}
{const s0=spend;spend=function(f,c){return s0(f,f===p&&c>0&&p.state==='block'&&on()&&has('dan')&&upFoes().length===1?c*1.6:c)}}
{const g0=gain;gain=function(v){return g0(v>0&&on()&&has('gui')?v*.7:v)}}
{const e0=execDm;execDm=function(f,dm,so){const r=e0(f,dm,so);if(on()&&has('gui')){V3.shock(f.x,f.y,3.6,ORN.gui.c);const L=upFoes().filter(o=>o!==f&&!o.boss&&dist(o,f)<4.2);for(const o of L){ARMS.push(o,ang(p,o),.9);if(o.owner===Net.me){o.hv=0;set(o,'fear',1.5);icon_(o)}}if(L.length)say('嚇退了！',ORN.gui.c,0,30)}return r}}
/* 砍中：獨膽珠掃到旁邊、變招環記方向。同一刀砍到好幾個人只算一次 */
{const h0=hitFoe;hitFoe=function(f,dir,k=1){if(!on()||f.pl||p.shotHit||p.state!=='strike'||dir==='S')return h0(f,dir,k);const b=has('bian'),L=A.dirs,nw=A.sw!==A.sn,cl=p.cl;let big=0;
  if(b){if(nw)A.rep=L.at(-1)===dir;if(A.rep)k*=.5}
  const r=h0(f,dir,k);if(!r||p.cl===clock&&p.cl!==cl)return r;
  if(nw){A.sw=A.sn;if(b){if(L.includes(dir))L.length=0;L.push(dir);if(L.length>2){L.length=0;L.push(dir);big=1}}}
  if(big&&f.state!=='dead'){poise(f,f.boss?25:45);V3.shock(f.x,f.y,1.8,ORN.bian.c);sfx.brk();say('變招！',ORN.bian.c,0,30)}
  if(has('dan')&&clock-A.dan>.3&&near3()>2){A.dan=clock;ARMS.blast(p,3,7,12,0,ORN.dan.c,f)}return r}}
{const e0=evaded;evaded=function(){e0();if(on())A.ev=clock}}
{const a0=startAtk;startAtk=function(t){const s=p.state;a0(t);A.sn++;if(on()&&has('yanw')&&p.state==='wind'&&s!=='wind'&&!p.shot&&clock-A.ev<2){A.ev=-9;p.minW*=.5;V3.shock(p.x,p.y,1,ORN.yanw.c)}}}
{const h0=hitP;hitP=function(f){if(!on())return h0(f);if(has('yanw')&&p.state==='block')p.perfect=false;const n=stat.perfect;h0(f);
  if(stat.perfect>n&&has('shun')&&alive()&&f.state!=='dead'&&dist(f,p)<4){spend(p,10);const a=ang(p,f),o={x:f.x+1.3*Math.cos(a),y:f.y+1.3*Math.sin(a),K:'s'};MAP.solve(o);inField(o,FIELD-.2);V3.smoke(p.x,p.y,.4);p.x=o.x;p.y=o.y;p.vx=p.vy=0;p.f=ang(p,f);sfx.dodge()}}}
{const r0=rollGo;rollGo=function(dx,dy){r0(dx,dy);if(!on()||p.state!=='roll')return;if(has('mac')){spend(p,6);A.ms=new Set()}
  if(has('tong')&&!(A.tg>0)&&coop.ph==='fight'){A.tg=8;ENV.hurl(2,p,Math.atan2(-dy,-dx),1.4,1,'@'+Net.me,'me')}}}
{const s0=stepCoop;stepCoop=function(dt){const c=coop;s0(dt);if(coop!==c||!on()||!alive())return;A.tg=Math.max(0,A.tg-dt);A.mn=Math.max(0,A.mn-dt);
  if(A.ms){if(p.state!=='roll')A.ms=null;else for(const f of upFoes())if(!A.ms.has(f.id)&&dist(f,p)<1.3+(f.boss?.4:0)){A.ms.add(f.id);RUN.one('bl',f,2);V3.blood({x:f.x,u:1,y:f.y},8)}}
  if(has('man')&&p.run&&p.state==='ready'&&!(A.mn>0)&&p.st>=15){const f=upFoes().find(f=>dist(f,p)<1.5+(f.boss?.3:0)&&off(p,f)<.8);if(f){A.mn=.9;spend(p,15);strikeOn(f,'S',1,{dm:7,ch:0,stag:.9,push:1.8});sfx.brk();shake=5;say('撞開！',ORN.man.c,0,30)}}}}

/* 自己著火燒兩倍久 */
{const s0=stepCoop;let b=0;stepCoop=function(dt){s0(dt);if(!coop||!p)return;if(on()&&has('huo')&&p.bu>0&&!(b>0))p.bu*=2;b=p.bu>0?p.bu:0}}

/* ---------- 畫面：神兵那幾行的下面，三格靠右 ---------- */
const api={draw:true};
{const h0=hud;hud=function(){h0();if(!api.draw||!on()||scene!=='fight'||endT)return;const M=mine_();if(!M.some(Boolean))return;const R=rm(),B=ARMS.A;let y=76+Math.ceil(Object.keys(R.cards).length/8)*17;if(B.id){y+=17;if(ARMS.active()&&ARMS.cap())y+=14}if(B.tm.length)y+=17;
  M.forEach((m,i)=>{const x=W-8-(3-i)*20+2;rect(x,y,18,18,INK);rect(x+1,y+1,16,16,m?'#2a2340':'#17122a');if(!m)return;g.globalAlpha=m.on?1:.55;g.drawImage(icon(m.id),x+1,y+1);g.globalAlpha=1;if(m.k<1)rect(x+1,y+15,16*m.k|0,2,ORN[m.id].c);else if(m.on){rect(x,y,18,1,ORN[m.id].c);rect(x,y+17,18,1,ORN[m.id].c)}})}}
Object.defineProperty(api,'A',{get:()=>A});
return Object.assign(api,{SLOT,ORN,OID,LOCK,icon,mine:mine_,of,put,dlg,has,state,t:{downMe:()=>downMe(),breakOut:()=>breakOut(),blockBtn:()=>blockBtn(),startAtk:t=>startAtk(t),got:(k,v)=>got(k,v),grab:i=>grab(i),clash:f=>clash(f),set:(...a)=>set(...a),spend:(f,c)=>spend(f,c),hitP:f=>hitP(f)}})})();
window.towerOrn=ORNS;
