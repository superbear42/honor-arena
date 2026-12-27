const {GAME}=require('./_paths');
const {chromium}=require('playwright'),MODE=process.argv[2]||'',PORT=9970+(MODE?1:0);const {PeerServer}=require('peer');const E=(p,f,a)=>p.evaluate(f,a);
(async()=>{PeerServer({port:PORT,host:'127.0.0.1',path:'/'});const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const mk=async n=>{const c=await b.newContext({viewport:{width:640,height:360}});const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(n+':'+e.stack.slice(0,300)));await p.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);await p.goto(GAME);await p.waitForSelector('[data-a=net]',{timeout:60000});await E(p,()=>{duel.SET.pix=0;duel.fit()});await p.click('[data-a=net]');return p};
const P=await Promise.all(['A','B','C'].map(mk)),[a,B,c]=P,W=(p,f,t=40000)=>p.waitForFunction(f,null,{timeout:t}),all=f=>Promise.all(P.map(p=>E(p,f))),Z=t=>a.waitForTimeout(t);
await a.fill('#nick','甲');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await E(a,()=>duel.net.code);for(const[i,n]of[[1,'乙'],[2,'丙']]){await P[i].fill('#nick',n);await P[i].fill('#code',code);await P[i].press('#code','Enter');await W(P[i],()=>!!(duel.coop&&duel.coop.box))}
await a.evaluate(()=>duel.act('rmap:3'));if(MODE==='pvp')await E(a,()=>duel.net.set({mode:1}));await Z(400);for(const p of P)await p.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');await W(a,()=>duel.coop);
await Promise.all(P.map(p=>W(p,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',30000)));await all(()=>{duel.ENV.E.dropT=99;window.god=setInterval(()=>{if(duel.coop){duel.s.p.hp=100;for(const f of duel.mine())f.cool=9}},50)});await Z(700);
/* 場景破壞三台同步：node tests/break-net.js（合作）、node tests/break-net.js pvp */
const L=()=>all(()=>duel.BRK.list().map(q=>q.t+(q.bk?'X':Math.round(q.hp??duel.BRK.HP[q.t]))).join()),same=x=>new Set(x).size===1,log=async n=>{const l=await L();console.log(MODE||'合作',n,(await all(()=>duel.BRK.D.key+duel.coop.ph+(duel.coop.over||''))).join('/'),'三台一致',same(l),'已碎',(l[0].match(/X/g)||[]).length,same(l)?'':l.join(' | '))};
await log('開場');
for(const[who,i,nm]of[[a,0,'甲'],[B,4,'乙'],[c,9,'丙']]){await E(who,i=>{const q=duel.BRK.list()[i];for(let n=0;n<4;n++)duel.BRK.hit(q,30,1,duel.net.me)},i);await Z(1800);await log(nm+'打壞第 '+i+' 個')}
await all(()=>{const q=duel.BRK.list()[6];duel.BRK.hit(q,13,1,duel.net.me)});await Z(1500);await log('三人同時砍同一個');
await all(()=>{clearInterval(god);god=setInterval(()=>{const p=duel.s.p;p.hp=100;p.st=100;if(Math.random()<.4)duel.ENV.use();if(Math.random()<.5){duel.atkBtn('swing');duel.s.inp.held=null}duel.s.inp.w=1;if(duel.coop&&Math.random()<.3)duel.coop.cy+=Math.random()*2-1},150)});
await Z(12000);await all(()=>{clearInterval(god);duel.s.inp.w=0;god=setInterval(()=>{duel.s.p.hp=100},50)});await Z(3500);await log('亂打 12 秒後');
console.log('波次',(await all(()=>duel.coop.wave+duel.coop.ph)).join(),'座標正常',(await all(()=>[duel.s.p.x,duel.s.p.y,duel.s.p.hp].every(Number.isFinite))).join());
if(MODE!=='pvp'){await E(a,()=>{duel.coop.wave++});await Z(2500);await log('換波復原')}
console.log('錯誤',P.flatMap(p=>p.er));await b.close();process.exit(0)})().catch(e=>{console.log(String(e).slice(0,500));process.exit(1)})
