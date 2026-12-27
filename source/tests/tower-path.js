const {GAME,TMP}=require('./_paths'),path=require('path');
/* 爬塔的路線：node tests/tower-path.js solo（路線規則、商店、事件、精英、畫面）、net（三人投票、精英、休息同步） */
const {chromium}=require('playwright'),{PeerServer}=require('peer'),M=process.argv[2]||'solo',PORT=9600+(process.pid%400);
(async()=>{const net=M==='net';if(net)PeerServer({port:PORT,host:'127.0.0.1',path:'/'});
const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const er=[];let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',n,v&&!x?'':JSON.stringify(x))};
const mk=async n=>{const c=await b.newContext({viewport:{width:net?640:1280,height:net?360:720}}),q=await c.newPage();q.on('pageerror',e=>er.push(n+':'+e.stack.slice(0,400)));await q.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);await q.goto(GAME);await q.waitForSelector('[data-a=net]');return q};
const end=async()=>{console.log('錯誤',er);console.log(bad?'FAIL 共 '+bad+' 項':'全部通過');await b.close();process.exit(er.length||bad?1:0)};
if(M==='solo'){const q=await mk('單人');
const r=await q.evaluate(()=>{duel.manual(true);duel.V3.render=()=>true;const out=[];for(let g=0;g<4;g++){duel.SET.crs=3;duel.SET.tower=0;duel.SET.tfl=1;duel.startSolo('s');const c=duel.coop,R=()=>towerRun.R,kind={},opts={};let n=0,ag=0,neg=0;
  for(;n<40000&&!c.over;n++){duel.s.p.hp=Math.max(60,duel.s.p.hp);c.inv=9;duel.frame(1/20);if(R().ag<0)neg=1;const D=R().Q[0];if(D){const k=R().S.k;if(k==='path')opts[c.wave+1]=R().S.o.join('');if(k==='room')kind[c.wave]=R().S.r;const L=D.o.map((o,i)=>o.no?-1:i).filter(i=>i>=0);towerRun.choose(k==='path'&&g<3&&D.o.length>2?2:L[Math.random()*L.length|0])}
   if(c.ph==='fight'&&c.t<0){const F=duel.upFoes();if(!kind[c.wave]&&F.length)kind[c.wave]=F.some(f=>f.af)?'e':F.some(f=>f.boss)?'B':'n'}if(c.ph==='fight'&&c.t<-1)for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}}
  out.push({over:c.over,wave:c.wave,kind,opts,neg,ag:R().ag,best:duel.SET.tower,cards:Object.keys(R().cards).length})}return out});
ok('四次都爬完五十層',r.every(x=>x.over==='win'&&x.wave===50&&x.best===50),r.map(x=>[x.over,x.wave]));
ok('五十層都有類型，BOSS 在第 10、20、30、40、50 層',r.every(x=>Object.keys(x.kind).length===50&&[10,20,30,40,50].every(n=>x.kind[n]==='B')),r[0].kind);
ok('第 5 層一定是精英',r.every(x=>[5,15,25,35,45].every(n=>x.kind[n]==='e')));
ok('不打的樓層：每區最多兩個、不連續',r.every(x=>[0,1,2,3,4].every(z=>{const L=[];for(let i=1;i<=10;i++)if('rsv'.includes(x.kind[z*10+i]))L.push(i);return L.length<=2&&!L.some((v,i)=>i&&v===L[i-1]+1)})));
ok('第 9 層一定可以選休息或商店',r.every(x=>[9,19,29,39,49].every(n=>x.opts[n]==='nrs')));ok('銀兩不會變負的',r.every(x=>!x.neg));console.log('路線',r.map(x=>Object.values(x.kind).join('')).join('\n     '),'卡片',r.map(x=>x.cards).join());
const T=async(n,f)=>{const v=await q.evaluate(f);ok(n,v===true||v&&v.ok,v)};
await q.evaluate(()=>{duel.startSolo('s');window.dlg=D=>{const R=towerRun.R;R.Q.length=0;R.Q.push(D);R.q=9;R.done=0;R.S={k:'room',q:9}}});
await T('商店：買得到、錢會扣、不能重買、錢不夠不能買',()=>{const R=towerRun.R;R.cards={xuez:1};R.ag=200;dlg(towerPath.shop());const D=R.Q[0],c=+D.o[0].tag.split(' ')[0];towerRun.choose(0);const a=R.ag===200-c&&!!R.cards[D.o[0].id]&&D.o[0].no;towerRun.choose(0);const b=R.ag===200-c;R.ag=5;const p=D.o[1].no;R.ag=15;const i=D.o.findIndex(o=>o.n.startsWith('丟代價'));towerRun.choose(i);const d=!R.cards.xuez&&R.ag===0;towerRun.choose(D.o.length-1);return{ok:a&&b&&p&&d&&!R.Q.length,a,b,p,d}});
await T('休息：回血',()=>{const R=towerRun.R,p=duel.s.p;R.cards={};p.hp=20;dlg(towerPath.rest());towerRun.choose(1);const s=R.Q.length===1;towerRun.choose(0);return s&&p.hp===70});
await T('休息：升級',()=>{const R=towerRun.R;R.cards={zhen:1};dlg(towerPath.rest());towerRun.choose(1);const n=R.Q.length;towerRun.choose(0);return n===1&&R.cards.zhen===2&&!R.Q.length});
await T('事件：六種都能選、離開沒有代價、不會死',()=>{const R=towerRun.R,p=duel.s.p,o=[];for(let i=0;i<6;i++){R.cards={zhen:1};R.ag=30;p.hp=30;p.ap=p.apm;dlg(towerPath.event(i));if(R.Q[0].o[0].no)o.push(i+'不能選');if(!R.Q[0].o[0].w)o.push(i+'沒寫代價');towerRun.choose(1);if(p.hp!==30||R.ag!==30||!R.cards.zhen)o.push(i+'離開有代價');dlg(towerPath.event(i));towerRun.choose(0);if(!(p.hp>0)||R.ag<0||R.Q.length)o.push(i+'壞掉')}R.amb=0;return{ok:!o.length,o}});
await T('精英特性',()=>{const mk=a=>duel.mkFoe('s','e1'+(a?'x'+a:'')+'w12',2,0),b=mk('');return['t','f','h','x'].every(a=>{const f=mk(a);return f.max>b.max*1.3&&f.nm.length===4&&f.af===a})&&mk('t').arm.b>b.arm.b*1.7});
await q.close();const s=await mk('畫面');await s.evaluate(()=>{duel.SET.crs=3;duel.SET.tower=50;duel.SET.tfl=1;duel.startSolo('s');duel.coop.t=99;const R=towerRun.R;R.cards={zhen:2,huiq:1,xuez:1};R.ag=64;window.show=D=>{R.Q=[D];R.q=9;R.done=0;R.G=R.S={k:'room',q:9};R.wait=1;R.at=0};show(towerRun.hooks.build.path({n:2,o:['n','e','v']})[0])});
const shot=async n=>{await s.waitForTimeout(500);await s.screenshot({path:path.join(TMP,n+'.png')})};await shot('path-way');await s.evaluate(()=>show(towerPath.shop()));await shot('path-shop');await s.evaluate(()=>show(towerPath.event(0)));await shot('path-event');return end()}
/* ---------- 三人 ---------- */
const P=await Promise.all(['甲','乙','丙'].map(mk)),[a,B,c]=P,W=(q,f,t=30000,x=null)=>q.waitForFunction(f,x,{timeout:t}),all=(f,L=P)=>Promise.all(L.map(q=>q.evaluate(f)));
await all(()=>{duel.SET.pix=0;duel.fit()});await all(()=>{duel.V3.render=()=>true});await a.evaluate(()=>{duel.SET.tower=0;duel.SET.tfl=1});for(const q of P)await q.click('[data-a=net]');await a.fill('#nick','甲');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await a.evaluate(()=>duel.net.code);
for(const[i,q]of[B,c].entries()){await q.fill('#nick','乙丙'[i]);await q.fill('#code',code);await q.press('#code','Enter');await W(q,()=>!!(duel.coop&&duel.coop.box))}
await a.evaluate(()=>duel.act('mode:4'));for(const q of P)await q.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');for(const q of P)await W(q,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',60000);
await all(()=>{window.keep=setInterval(()=>{if(!duel.coop)return;duel.coop.inv=9;if(!window.kill)return;if(duel.coop.que)duel.coop.que.length=0;for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}},120)});
const jump=async n=>{await a.evaluate(n=>{const c=duel.coop;c.ents.clear();c.ph='rest';c.wave=n-1;c.t=.1},n);for(const q of P)if(!q.isClosed()&&!q.left_)await W(q,n=>duel.coop.wave===n&&duel.coop.ph==='fight',15000,n)};
const pass=async()=>{await all(()=>{window.kill=1},P.filter(q=>!q.left_));for(const q of P)if(!q.left_)await W(q,()=>duel.coop.ph==='rest',15000);await all(()=>{window.kill=0},P.filter(q=>!q.left_))};
const stage=async(k,L=P)=>{for(const q of L)await W(q,k=>towerRun.R.S&&towerRun.R.S.k===k&&towerRun.R.Q.length>0,12000,k)};
await pass();await stage('path');ok('第 1 層打完，三個人都拿 10 銀兩（含無傷）',(await all(()=>towerRun.R.ag)).join()==='10,10,10');
await jump(2);await pass();await stage('pick');await all(()=>towerRun.choose(0));await stage('path');
const o=await all(()=>towerRun.R.S.o.join(''));ok('三台看到一樣的路',o[0]===o[1]&&o[1]===o[2]&&o[0].length===3,o);
await a.evaluate(()=>towerRun.choose(1));await B.evaluate(()=>towerRun.choose(1));await c.evaluate(()=>towerRun.choose(0));for(const q of P)await W(q,()=>duel.coop.wave===3&&duel.coop.ph==='fight'&&duel.upFoes().some(f=>f.af),14000);
const e=await all(()=>duel.upFoes().filter(f=>f.af).map(f=>f.id+f.nm+(f.max|0)).join());ok('兩票對一票：走精英，三台敵人一樣',e[0]&&e[0]===e[1]&&e[1]===e[2],e);
await pass();await stage('pick');ok('精英多一次獎勵',(await all(()=>towerRun.R.Q[0].t)).every(x=>x==='精英獎勵'));ok('精英給銀兩',(await all(()=>towerRun.R.ag)).every(x=>x>=20),await all(()=>towerRun.R.ag));await all(()=>towerRun.choose(0));await stage('arms');await all(()=>towerRun.choose(0));await stage('path');
// 沒人投票：走普通
await a.evaluate(()=>{duel.coop.t=3});for(const q of P)await W(q,()=>duel.coop.wave===4&&duel.coop.ph==='fight',15000);ok('沒人投票：時間到走普通',!(await a.evaluate(()=>duel.upFoes().some(f=>f.af))));
// 第 9 層的休息
await jump(8);await pass();await stage('orn');await all(()=>towerRun.choose(0));await stage('path');ok('第 9 層可以選休息、商店',(await all(()=>towerRun.R.S.o.join(''))).every(x=>x==='nrs'));await all(()=>towerRun.choose(1));await stage('room');ok('三台一起進休息，樓層都是 9',(await all(()=>duel.coop.wave+towerRun.R.S.r+duel.coop.ph)).every(x=>x==='9rrest'));
await all(()=>towerRun.choose(0));for(const q of P)await W(q,()=>duel.coop.wave===10&&duel.coop.ph==='fight'&&duel.upFoes().some(f=>f.boss),12000);ok('接著是第 10 層 BOSS',true);
// 事件：一個人搶車隊，下一層全隊打精英；中途有人斷線
await jump(5);await pass();await stage('pick');await all(()=>towerRun.choose(0));await stage('path');await a.evaluate(()=>{towerRun.R.G.o=['n','e','v']});await a.waitForTimeout(300);await all(()=>{towerRun.R.Q[0]={t:'',o:[0,1,2].map(i=>({n:'',f(){towerRun.R.v=i}})),auto(){}};towerRun.choose(2)});await stage('room');
await a.evaluate(()=>{const R=towerRun.R;R.Q[0]=towerPath.event(4)});await B.evaluate(()=>towerRun.choose(1));await a.evaluate(()=>towerRun.choose(0));c.left_=1;await c.close();await stage('path',[a,B]).catch(()=>{});for(const q of[a,B])await W(q,()=>duel.coop.wave===7&&duel.coop.ph==='fight'&&duel.upFoes().length>0,20000);ok('搶了車隊，下一層是精英；有人斷線也能繼續',await B.evaluate(()=>duel.upFoes().some(f=>f.af)));
return end()})().catch(e=>{console.log('FAIL',String(e.stack||e).slice(0,900));process.exit(1)});
