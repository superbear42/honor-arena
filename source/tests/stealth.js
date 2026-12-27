const {GAME,TMP}=require('./_paths');
/* 三個瀏覽器確認隱身：node tests/stealth.js [pvp] */
const {chromium}=require('playwright');const PV=process.argv[2]==='pvp',PORT=9100+(process.pid%800);
const {PeerServer}=require('peer');const E=(p,f,a)=>p.evaluate(f,a);
(async()=>{PeerServer({port:PORT,host:'127.0.0.1',path:'/'});const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const mk=async n=>{const c=await b.newContext({viewport:{width:640,height:360}});const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(n+':'+e.stack.slice(0,300)));await p.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);await p.goto(GAME);await p.waitForSelector('[data-a=net]',{timeout:60000});await p.evaluate(()=>{duel.SET.pix=0;duel.fit()});await p.click('[data-a=net]');return p};
const P=await Promise.all(['A','B','C'].map(mk)),[a,B,c]=P,W=(p,f,t=40000)=>p.waitForFunction(f,null,{timeout:t});
await a.fill('#nick','忍者哥');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await E(a,()=>duel.net.code);
for(const[i,n]of[[1,'阿德'],[2,'鳳梨']]){await P[i].fill('#nick',n);await P[i].fill('#code',code);await P[i].press('#code','Enter');await W(P[i],()=>!!(duel.coop&&duel.coop.box))}
await E(a,()=>duel.net.set({char:'n'}));if(PV){await a.evaluate(()=>duel.act('mode:3'))}await a.waitForTimeout(300);
for(const p of P)await p.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');await W(a,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',60000);
const freeze=()=>Promise.all(P.map(p=>E(p,()=>{duel.coop.ents.clear();duel.coop.inv=99;duel.coop.items.length=0})));
const pos=async()=>{await freeze();for(const[p,x,y,f]of[[a,0,0,0],[B,-3,0,0],[c,0,-3,1.57]])await E(p,([x,y,f])=>{const q=duel.s.p;q.x=x;q.y=y;q.f=f;q.state='ready';q.hp=100;duel.coop.cy=f;duel.coop.lock=null},[x,y,f])};
await pos();await a.waitForTimeout(900);await freeze();
const look=async t=>{for(const[p,n]of[[B,'B'],[c,'C']])console.log(t,n,JSON.stringify(await E(p,()=>{const m=[...duel.coop.mp.values()].find(v=>v.K==='n');const s=[...duel.net.peers.values()].find(s=>s.char==='n').g.me;duel.toggleLock();const L=duel.coop.lock;duel.coop.lock=null;return{hd:s.hd,rig:duel.V3.has?duel.V3.has(m.id):'?',lock:L===m.id}})))};
await look('平常');await B.screenshot({path:TMP+'/hB0.png'});await c.screenshot({path:TMP+'/hC0.png'});
await E(a,()=>{duel.s.p.cd={};duel.skillBtn(2)});await a.waitForTimeout(700);await freeze();await E(a,()=>{duel.s.p.hid=9});await a.waitForTimeout(2100);await look('隱身');await B.screenshot({path:TMP+'/hB1.png'});await c.screenshot({path:TMP+'/hC1.png'});await a.screenshot({path:TMP+'/hA1.png'});
await E(a,()=>{duel.aim(30,-20);duel.atkBtn('swing');duel.s.inp.held=null});await W(a,()=>!duel.s.p.hid,8000).catch(()=>console.log('出手後沒有現身'));await a.waitForTimeout(500);await look('出手');await B.screenshot({path:TMP+'/hB2.png'});
await E(a,()=>{duel.s.p.hid=9;duel.s.p.state='ready'});await a.waitForTimeout(400);await look('再隱身');await E(a,()=>{duel.coop.inv=0;duel.s.p.ap=0;duel.take(5,0)});await a.waitForTimeout(400);await look('被打中');
console.log('errors',P.flatMap(p=>p.er));await b.close();process.exit(0)})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)})
