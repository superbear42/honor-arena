// node tests/party.js 人數 [coop|beast|brawl|pvp|tower]：2 到 5 人同一個房間，從開房間打到結算
const {GAME,TMP}=require('./_paths');
const {chromium}=require('playwright');const N=+process.argv[2]||5,MD=process.argv[3]||'coop',REAL=process.argv.includes('real'),PORT=9100+(process.pid%800);
const {PeerServer}=require('peer');const E=(p,f,a)=>p.evaluate(f,a);let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
(async()=>{if(!REAL)PeerServer({port:PORT,host:'127.0.0.1',path:'/'});
const b=await chromium.launch({...(REAL&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const NM=['小熊','阿德','鳳梨','小白','大壯','多的'];
const mk=async(n,i)=>{const c=await b.newContext({viewport:N>3?{width:480,height:270}:{width:640,height:360}}),p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(n+':'+e.stack.slice(0,300)));await p.addInitScript(()=>{const pr=RTCDataChannel.prototype,s0=pr.send;window.BY=[0,0];pr.send=function(d){BY[0]+=d.byteLength||d.length||0;BY[1]++;return s0.call(this,d)}});if(!REAL)await p.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);
  await p.goto(GAME,{timeout:90000});await p.waitForSelector('[data-a=net]',{timeout:90000});await E(p,()=>{duel.SET.pix=0;duel.fit()});await p.click('[data-a=net]');return p};
const extra=N===5&&MD==='coop'?1:0,P=[];for(let i=0;i<N+extra;i++)P.push(await mk(NM[i],i));
const Q=P.slice(0,N),a=P[0],W=(p,f,x,t=N>3?180000:60000)=>p.waitForFunction(f,x,{timeout:t,polling:200}),S=(p,n)=>p.screenshot({path:`${TMP}/party-${N}-${MD}-${n}.png`});
await a.fill('#nick',NM[0]);await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await E(a,()=>duel.net.code);
for(let i=1;i<P.length;i++){await P[i].fill('#nick',NM[i]);await P[i].fill('#code',code);await P[i].press('#code','Enter');if(i<N)await W(P[i],()=>!!(duel.coop&&duel.coop.box))}
if(extra){await W(P[5],()=>/滿/.test(document.querySelector('#nmsg')?.textContent||''));ok('第六個人被擋下',1,await E(P[5],()=>document.querySelector('#nmsg').textContent));await P[5].close()}
await Promise.all(Q.map(p=>W(p,n=>duel.lobby.seats().length===n,N,15000).catch(()=>{})));await a.waitForTimeout(300);const seats=await Promise.all(Q.map(p=>E(p,()=>duel.lobby.seats().join())));ok('座位每台一致',new Set(seats).size===1&&seats[0].split(',').length===N,seats[0].split(',').length);
await E(a,m=>duel.act('mode:'+m),{coop:0,beast:1,brawl:2,pvp:3,tower:4}[MD]);await a.waitForTimeout(400);await S(a,'room');
for(const p of Q.slice(1))await E(p,()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');
await Promise.all(Q.map(p=>W(p,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',null,90000)));
const pos=await Promise.all(Q.map(p=>E(p,()=>[duel.s.p.x,duel.s.p.y])));let mn=99;pos.forEach((u,i)=>pos.forEach((v,j)=>{if(j>i)mn=Math.min(mn,Math.hypot(u[0]-v[0],u[1]-v[1]))}));ok('出生點分開',mn>(MD==='pvp'?4:1),mn.toFixed(1));
ok('每台都看到所有人',(await Promise.all(Q.map(p=>E(p,()=>[...duel.net.peers.values()].filter(s=>s.g).length)))).every(v=>v===N-1));
// 量封包：房主每秒送出多少
const BY=await E(a,async()=>{const o=[...window.BY],t0=performance.now();await new Promise(r=>setTimeout(r,4000));const t=(performance.now()-t0)/1000;return[((window.BY[0]-o[0])/t/1024)|0,((window.BY[1]-o[1])/t)|0]});console.log('房主上傳',BY[0]+' KB/s',BY[1]+' 則/s');
await Promise.all(Q.map(p=>E(p,()=>{window.bot=setInterval(()=>{const c=duel.coop,s=duel.s,P=s.p,q=s.inp;if(!c||c.over||P.state==='dead')return;c.inv=1;const L=duel.upFoes().sort((x,y)=>duel.dist(x,P)-duel.dist(y,P))[0];P.hp=Math.max(P.hp,60);if(!L){q.w=0;return}c.lock=L.id;q.w=duel.dist(L,P)>1.8?1:0;if(!q.w&&P.state==='ready'&&Math.random()<.3){duel.atkBtn('swing');q.held=null}},60)})));
await a.waitForTimeout(9000);await S(a,'g0');await S(Q[N-1],'g1');
const st=()=>Promise.all(Q.map(p=>E(p,()=>{const c=duel.coop;return[c.wave,c.ph,[...c.ents.values()].filter(f=>f.state!=='dead').map(f=>f.id).sort().join()]})));
let s=await st();if(MD!=='pvp'){for(let i=0;i<8&&new Set(s.map(v=>v[2])).size>1;i++){await a.waitForTimeout(400);s=await st()}ok('敵人每台一致',new Set(s.map(v=>v.join())).size===1,s[0].join(' '))}
const own=await E(a,()=>new Set([...duel.coop.ents.values()].map(f=>f.owner)).size);console.log('分給',own,'人管敵人，fps',(await Promise.all(Q.map(p=>E(p,()=>new Promise(r=>{let n=0,t=performance.now();const q=()=>{n++;performance.now()-t>1500?r((n/1.5)|0):requestAnimationFrame(q)};q()}))))).join());
await Promise.all(Q.map(p=>E(p,()=>{clearInterval(bot);duel.s.inp.w=0})));
if(MD==='pvp'){for(let r=0;r<4&&!await E(a,()=>duel.coop.over);r++){await W(a,()=>duel.coop.ph==='fight'||duel.coop.over);await a.waitForTimeout(2000);for(const p of Q.slice(1)){await E(p,()=>{duel.coop.inv=0;const s=duel.s.p;s.hb=0;s.hp=.1;s.ap=0;s.x=9.9;duel.coop.t=-130})}
    await E(a,()=>{duel.coop.t=-60;duel.s.p.x=0;duel.s.p.y=0;duel.s.p.hp=100});await a.waitForTimeout(3500);console.log('回合',await E(a,()=>[duel.coop.wave,duel.coop.ph,Object.values(duel.coop.wins).join('/')].join()))}
  ok('先贏兩回合就結束',await E(a,()=>!!duel.coop.over))}
else{// 一個人倒下、別人救
  const B=Q[1];await E(B,()=>{duel.s.p.hp=0;duel.s.p.state='dead';duel.s.p.t=0});const nm=NM[1];await a.waitForTimeout(700);await E(a,n=>{for(const f of duel.mine())f.cool=9;const m=[...duel.net.peers.values()].find(s=>s.name===n).g.me;duel.s.p.x=m.x+1;duel.s.p.y=m.y;duel.coop.inv=9;duel.s.p.hp=100;duel.s.p.state='ready';duel.s.inp.r=1},nm);
  ok('救得起隊友',await W(B,()=>duel.s.p.state!=='dead',null,15000).then(()=>1,()=>0));await E(a,()=>duel.s.inp.r=0);
  // 最後一個人離開，敵人不能沒人管
  if(N>2){const L=Q.pop(),me=await E(L,()=>duel.net.me);await L.close();const t0=Date.now();await W(a,o=>![...duel.coop.ents.values()].some(f=>f.owner===o&&f.state!=='dead'),me,25000).then(()=>ok('有人離開後敵人有人接手',1,((Date.now()-t0)/1000).toFixed(1)+' 秒'),()=>ok('有人離開後敵人有人接手',0))}
  const kill=()=>Promise.all(Q.map(p=>E(p,()=>{if(!duel.coop)return;duel.s.p.hp=100;for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}})));
  // 打完一波（一層），確定每個人都跟著往下走
  const w0=await E(a,()=>duel.coop.wave);for(let i=0;i<60&&await E(a,()=>duel.coop.ph)==='fight';i++){await kill();await a.waitForTimeout(400)}
  ok('清完會休息',await E(a,()=>duel.coop.ph)==='rest');
  if(MD==='tower'){for(let i=0;i<150&&await E(a,w=>duel.coop.wave===w,w0);i++){for(const p of Q)await E(p,()=>{const D=RUN.dlg?RUN.dlg():null;const b=document.querySelector('#run [data-a],#run button');b&&b.click()}).catch(()=>{});await a.waitForTimeout(500)}
    ok('一起上到下一層',(await Promise.all(Q.map(p=>W(p,w=>duel.coop.wave>w,w0,15000).then(()=>1,()=>0)))).every(v=>v))}
  await E(a,m=>{duel.coop.ents.clear();duel.coop.que=[];duel.coop.wave=m==='tower'?49:duel.coop.md?4:6;duel.coop.ph='rest';duel.coop.t=.1},MD);await a.waitForTimeout(1500);console.log('最後一波',await E(a,()=>[...duel.coop.ents.values()].map(f=>f.kd).join('')+'+'+(duel.coop.que||[]).length));
  for(let i=0;i<90&&!await E(a,()=>duel.coop.over);i++){await kill();await a.waitForTimeout(300)}
  ok('打完最後一波',await E(a,()=>duel.coop.over)==='win')}
await Promise.all(Q.map(p=>W(p,()=>duel.scene==='end',null,20000).catch(()=>{})));await a.waitForTimeout(1500);await S(a,'end');ok('大家都到結算頁',(await Promise.all(Q.map(p=>E(p,()=>duel.scene)))).every(v=>v==='end'));
await a.click(MD==='tower'?'[data-t=lobby]':'[data-a=lobby]');await a.waitForTimeout(1200);ok('一起回大廳',(await Promise.all(Q.map(p=>E(p,()=>duel.scene+!!(duel.coop&&duel.coop.box))))).every(v=>/true$/.test(v)||/room/.test(v)),await E(a,()=>duel.scene));
const er=P.flatMap(p=>p.er);ok('沒有錯誤',!er.length,er.slice(0,3).join(' | '));await b.close();console.log(bad?'有 '+bad+' 項沒過':'全部通過');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',String(e).slice(0,500));process.exit(1)})
