/* ================= 爬塔的路線：普通、精英、休息、商店、事件 =================
   接在 tower-run.js 後面，用它的「階段」往下排：選獎勵 → 投票選路 →（休息、商店、事件）→ 選路 → 上樓。
   休息、商店、事件也算一層，不開打。每區第 2 到 7 層最多一個，第 9 層一定有得選，所以不會連續出現，也不超過兩個。 */
const PATH=(()=>{
const on=RUN.on,H=RUN.hooks,rm=()=>RUN.R;
const WAY={n:['普通','戰','#b8c4dc','照常打，6 銀兩'],e:['精英','強','#ff7a4a','有強敵，多一次獎勵'],r:['休息','息','#8fdc78','不打，回血或升級卡片'],s:['商店','商','#ffd75a','不打，花銀兩買東西'],v:['事件','？','#7fe0ff','不打，有得有失']};
H.rooms=['r','s','v'];const quiet=t=>'rsv'.includes(t)||H.rooms.includes(t);
/* 銀兩：收入固定，價格一區比一區貴（px），所以越後面越要挑著買。無傷過層多拿一點 */
const ECO={win:6,elite:14,boss:24,clean:4,start:30},px=c=>Math.round(c*(1+.2*towerTier(Math.max(1,coop.wave)))/5)*5;
const gold=(n,why='')=>{const R=rm();R.ag=Math.max(0,(R.ag|0)+n);if(n>0)say((why?why+'　':'')+'銀兩 +'+n,GOLD,0,120)};
const heal=k=>{if(alive())p.hp=Math.min(p.max,p.hp+p.max*k)},bleed=k=>{p.hp=Math.max(1,p.hp-p.max*k);sfx.hurt('kat','');coop.hurt=.8};
const cost=()=>Object.keys(rm().cards).filter(id=>RUN.CARD[id].s==='c');
const drop=id=>{delete rm().cards[id];if(id==='qing')wear(p.ak,.5);sendCoop()};
const plain=(n,d,c,f,o={})=>({n,d,c,f,...o});

/* ---------- 精英：編號裡帶特性，每台電腦自己算出一樣的敵人。第一批沒有合適的人，就標在後面進場的人身上 ---------- */
const AFX={t:['鐵骨',f=>{f.hp=f.max=f.max*1.6;for(const k in f.arm)f.arm[k]*=1.8}],f:['疾風',f=>{f.hp=f.max=f.max*1.4;f.sp*=1.15;f.m={...f.m,wind:f.m.wind*.88}}],h:['燃身',f=>{f.hp=f.max=f.max*1.5}],x:['吸血',f=>{f.hp=f.max=f.max*1.5}]};
let mark='';
{const m0=mkFoe;mkFoe=function(kind,id,x,y){if(mark&&/^e\d+w/.test(id)&&kind!=='B'&&kind!=='G'){id=id.replace('w','x'+mark+'w');mark=''}const f=m0(kind,id,x,y);if(!on())return f;const a=/^e\d+x([tfhx])w\d+$/.exec(id);if(a){f.af=a[1];f.nm=AFX[a[1]][0]+f.nm;AFX[a[1]][1](f);f.vis=f.hp;rm().el=1}return f}}
{const s0=spawn;spawn=function(){mark=on()&&rm().nx==='e'&&!TBOSS[coop.wave]?pick(Object.keys(AFX)):'';s0();if(!coop.que||!coop.que.length)mark=''}}
{const h0=hurtP;hurtP=function(f,k){const b=p.hp+p.ap;h0(f,k);if(!on()||!f.af||p.hp+p.ap>=b)return;if(f.af==='h'&&alive())ENV.ignite(p,1.6);if(f.af==='x'&&f.state!=='dead'){f.hp=Math.min(f.max,f.hp+f.max*.08);V3.shock(f.x,f.y,1.2,'#ff4a6a')}}}

/* ---------- 房主：決定下一步 ---------- */
const tierOf=n=>towerTier(n);
function ways(t){const R=rm(),m=t%10;if(R.zt!==tierOf(t)){R.zt=tierOf(t);R.nc=0}
  if(m===0||m===1)return['n'];if(m===5)return['e'];if(m===9)return['n','r','s'];return m<8&&!R.nc?['n','e',pick(H.rooms)]:['n','e']}
function votes(G){const R=rm(),N=G.o.map(()=>0),add=v=>{if(v>=0&&v<N.length)N[v]++};add(R.v);for(const m of mates())if(m.rn&&m.rn.q===G.q)add(m.rn.v);const mx=Math.max(...N);return mx?pick(N.map((v,i)=>v===mx?i:-1).filter(i=>i>=0)):0}
function goWay(t){const R=rm();R.nx=t;if(!quiet(t)){RUN.go();return}
  R.nc=(R.nc||0)+1;R.nx='n';coop.wave++;RUN.open('room',{r:t,e:pick(H.evs?H.evs():[...EV.keys()])},t==='s'?45:30)}
function toPath(){const R=rm(),L=ways(coop.wave+1);if(R.force){R.force=0;if(L.includes('e')){R.nx='e';RUN.go();return}}if(L.length<2){R.nx=L[0];RUN.go();return}RUN.open('path',{o:L},14)}
H.next=G=>{const R=rm();if(G.k==='start')return false;
  if(G.k==='path'){goWay(G.o[votes(G)]);return true}
  if(G.k==='room'){R.force=R.amb||mates().some(m=>m.rn&&m.rn.b)?1:0;R.amb=0;if(RUN.rewardOf(coop.wave)){RUN.open('pick');return true}}
  toPath();return true};
H.payload=()=>({b:rm().amb?1:0});
H.begin=()=>{const R=rm();R.ag=ECO.start*towerTier(coop.wave+1);R.nx='n'};
{const p0=phase;phase=function(ph){const R=rm(),was=on()&&ph==='rest'&&coop.wave,n=coop&&coop.wave;if(was){R.x=R.nx==='e'&&n%10!==5?1:0;R.nx='n'}p0(ph);if(!on())return;if(was){const cl=alive()&&stat.taken===R.tk0;gold((n%10===0?ECO.boss:R.el?ECO.elite:ECO.win)+(cl?ECO.clean:0),cl?'無傷':'')}if(ph==='fight'){R.amb=0;R.tk0=stat.taken}if(ph==='rest'||ph==='fight'&&![...coop.ents.values()].some(f=>f.af))R.el=0}}

/* ---------- 每個人的選單 ---------- */
H.build.path=G=>[{t:'第 '+(G.n+1)+' 層',o:G.o.filter(t=>WAY[t]).map((t,i)=>{const W_=WAY[t];return plain(W_[0],W_[3],W_[2],()=>{rm().v=i})}),auto(){}}];
H.build.room=G=>{towerRecord(G.n);const R=rm();R.el=0;return[(H.room&&H.room[G.r]?H.room[G.r]:G.r==='s'?shop:G.r==='v'?()=>event(G.e):rest)()]};
const upDlg=()=>{const U=RUN.upable().sort(()=>Math.random()-.5).slice(0,3);return{t:'升到貳',o:U.map(id=>RUN.cardOpt(id)),auto(){this.o[0]&&this.o[0].f()}}};
function rest(){const no=!RUN.upable().length;return{t:'休息',o:[plain('養傷','回復一半血量','#8fdc78',()=>{heal(.5);for(const k in p.inj)p.inj[k]=0}),plain('磨練',no?'沒有可以升級的卡':'選一張卡升到貳','#ffb03a',()=>{rm().Q.splice(1,0,upDlg())},{no})],auto(){this.o[0].f()}}}
const PRICE=[20,35,60];
function shop(){const R=rm(),sold=new Set(),buy=(c,f)=>()=>{R.ag-=c;f()},
  item=(o,c,key)=>({...o,get no(){return sold.has(key)||R.ag<c||key==='rm'&&!cost().length},get tag(){return sold.has(key)?'賣完':c+' 銀'},tc:GOLD,stay:1,f:()=>{sold.add(key);buy(c,o.f)()}});
  const O=RUN.offer([50,38,12]).map(id=>item(RUN.cardOpt(id),px(PRICE[RUN.CARD[id].r]),id));
  O.push(item({n:'補給 '+px(15)+' 銀',d:'回血、補滿護甲',c:'#8fdc78',small:1,f:()=>{heal(.3);p.ap=p.apm}},px(15),'hp'));
  if(cost().length)O.push(item({n:'丟代價卡 15 銀',d:'',c:'#ff7a8a',small:1,f:()=>drop(pick(cost()))},15,'rm'));
  O.push(plain('離開','',PAPER,()=>{},{small:1}));return{get t(){return'商店　銀兩 '+R.ag},o:O,auto(){}}}
/* 事件：左邊是有代價的，右邊永遠可以走人。寫清楚會失去什麼 */
const low=k=>IDSr(k).length?0:1,IDSr=r=>RUN.IDS.filter(id=>RUN.CARD[id].r===r&&!'cx'.includes(RUN.CARD[id].s)&&H.pool(id)&&(rm().cards[id]|0)<RUN.maxLv(id));
const give=r=>{const L=IDSr(r);if(!L.length)return;const id=pick(L);RUN.gainCard(id);say('得到 '+RUN.CARD[id].n,GOLD,0,120)};
const EV=[
  ()=>['斷刀塚','地上插滿斷刀，有一把還亮著',plain('拔刀','得到一張稀有卡','#6ab8ff',()=>{bleed(.3);give(1)},{w:'失去三成血',no:low(1)})],
  ()=>['賭攤','一半機率',plain('押 20 銀','贏了拿回 50 銀','#ffd75a',()=>{gold(-20);if(yes(.5)){gold(50);sfx.perfect()}else{say('輸了','#ff7a8a',0,120);sfx.no()}},{w:'輸了拿不回來',no:rm().ag<20})],
  ()=>['受傷的旅人','他想買你的護甲',plain('賣掉','得到 30 銀','#ffd75a',()=>{p.ap=0;gold(30)},{w:'護甲歸零',no:!(p.ap>p.apm*.3)})],
  ()=>['血祭壇','石頭還是熱的',plain('獻血','隨機一張卡升到貳','#ff5a4a',()=>{bleed(.5);const U=RUN.upable();if(U.length){const id=pick(U);RUN.gainCard(id);say(RUN.CARD[id].n+' 升到貳',GOLD,0,120)}},{w:'失去一半血',no:!RUN.upable().length})],
  ()=>['沒人看守的車隊','遠處有人盯著',plain('搶走','得到 30 銀','#ffd75a',()=>{rm().amb=1;gold(30)},{w:'下一層變成精英，全隊一起',no:0})],
  ()=>['換命鏡','鏡子裡的你拿著別的刀',plain('交換','隨機一張普通卡換成稀有卡','#c9a0ff',()=>{const L=Object.keys(rm().cards).filter(id=>RUN.CARD[id].r===0);if(L.length){drop(pick(L));give(1)}},{w:'失去一張普通卡',no:!Object.keys(rm().cards).some(id=>RUN.CARD[id].r===0)||low(1)})]];
function event(i){const[t,d,o]=(EV[i]||EV[0])();return{t:t+'：'+d,o:[o,plain('離開','什麼都不做',STEEL,()=>{})],auto(){}}}

/* ---------- 畫面 ---------- */
{const h0=hud;hud=function(){h0();if(!on()||scene!=='fight'||endT)return;const R=rm(),rows=Math.ceil(Object.keys(R.cards).length/8);if(!H.side)text('銀兩 '+(R.ag|0),W-8,58+rows*17,GOLD,1,2);
  for(const f of coop.ents.values())if(f.af&&f.state!=='dead'){const q=at(f,f.hg);if(q.x>6&&q.x<W-6)text(AFX[f.af][0],q.x,clamp(q.y,40,H-60)-20,'#ff9a5a',1,1)}}}
return{ECO,px,upDlg,gold,heal,bleed,drop,plain,ways,votes,AFX,EV,WAY,shop,rest,event,toPath}})();
window.towerPath=PATH;
