/* 大廳與沙盒的真實操作：node tests/lobby.js 1（混戰）或 0（闖關） */
const {GAME,TMP}=require('./_paths');
const {chromium}=require('playwright'),{PeerServer}=require('peer');const MODE=+(process.argv[2]||1),PORT=9100+(process.pid%800);const E=(p,f,a)=>p.evaluate(f,a);
let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
(async()=>{PeerServer({port:PORT,host:'127.0.0.1',path:'/'});const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const mk=async(n,i)=>{const c=await b.newContext({viewport:i?{width:640,height:360}:{width:1280,height:640}}),p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(n+':'+e.stack.slice(0,400)));await p.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);await p.goto(GAME);await p.waitForSelector('[data-a=net]',{timeout:60000});await E(p,()=>{duel.SET.pix=0;duel.SET.map=1;duel.fit()});await p.click('[data-a=net]');return p};
const P=await Promise.all(['A','B','C'].map(mk)),[a,B,c]=P,W=(p,f,t=16000,x=null)=>p.waitForFunction(f,x,{timeout:t}),box=()=>duel.coop&&duel.coop.box;
try{
await a.fill('#nick','小熊');await a.click('[data-a=host]');await W(a,box);const code=await E(a,()=>duel.net.code);await E(a,m=>duel.act('mode:'+m),MODE===1?3:MODE===2?2:0);
for(const[i,n]of[[1,'碳基小模型'],[2,'鳳梨']]){await P[i].fill('#nick',n);await P[i].fill('#code',code);await P[i].press('#code','Enter');await W(P[i],box);await E(P[i],i=>duel.act('ch:'+['','k','n'][i]),i)}
await W(a,()=>duel.coop.mp.size===2);await W(c,()=>duel.coop.mp.size===2&&duel.coop.ents.size===3);
ok('三人都在沙盒，看得到彼此和木人',1);ok('地圖同步',await E(c,()=>duel.bgk)===await E(a,()=>duel.bgk),await E(c,()=>duel.bgk));
ok('換職業同步',await E(a,()=>[...duel.coop.mp.values()].map(v=>v.K+v.m.w).sort().join())==='kFsns,nFkus'.replace(/F/g,''));
await E(c,()=>duel.boxWpn('ham'));await W(a,()=>[...duel.coop.mp.values()].some(v=>v.m.w==='ham'));ok('試用武器同步',1);
for(const[i,p]of P.entries())await E(p,i=>{duel.SET.lk=i},i);
{const R=[];for(const[i,p]of P.entries()){const id=await E(P[(i+1)%3],()=>duel.net.me);R.push(await E(p,async([id,i])=>{const c=duel.coop,q=duel.s.p,V=c.mp.get(id);duel.LK.id=null;c.lock=null;c.ctl=1;const t0=performance.now();let got=0,cy0=null;const hold=setInterval(()=>{q.hp=100},10);q.x=V.x;q.y=V.y-1;q.f=.57;c.cy=.57;await new Promise(r=>setTimeout(r,1600));clearInterval(hold);const T=duel.softT(),x={m:duel.LK.mode,t:T&&(T.id===id?'人':c.mp.has(T.id)?'人':'其他'),cy:+c.cy.toFixed(2),f:+q.f.toFixed(2)};return x},[id,i]))}console.log(JSON.stringify(R));ok('三人各用不同方式，面向真人',R[0].t==='人'&&R[1].t==='人'&&!R[2].t&&R[2].cy===.57&&Math.abs(R[1].cy-R[1].f)<.15&&Math.abs(R[0].cy-R[0].f)>.15)}
for(const p of P)await E(p,()=>{duel.SET.lk=0});
// 非房主打木人
const goHit=async(p,X)=>{await E(p,X=>{const c=duel.coop,q=duel.s.p,t=X?c.mp.get(X):c.ents.get('dm1');q.x=t.x-1.5;q.y=t.y;q.f=0;q.st=100;q.state='ready';c.cy=0;c.lock=X||'dm1';c.ctl=1;duel.aim(0,-30);duel.atkBtn('swing');duel.s.inp.held=null},X)};
await E(a,()=>{window.lo=999;setInterval(()=>{const d=duel.coop&&duel.coop.ents.get('dm1');if(d)window.lo=Math.min(window.lo,d.hp)},20)});await goHit(c,'');await W(a,()=>window.lo<299,9000).then(()=>ok('朋友打木人，房主的木人扣血',1),()=>ok('朋友打木人，房主的木人扣血',0));
// 玩家互打、打倒會站起來
const idB=await E(B,()=>duel.net.me);await E(B,()=>{duel.coop.inv=0;duel.s.p.hp=4;duel.s.p.ap=0;duel.s.p.x=0;duel.s.p.y=0});await a.waitForTimeout(500);const st0=await E(B,()=>duel.s.p.hp);await E(B,()=>{duel.s.p.hp=4;duel.s.p.ap=0;window.dn=0;setInterval(()=>{if(duel.coop&&duel.coop.box&&duel.coop.inv>1.2)window.dn=1},20)});await goHit(a,idB);await W(B,()=>window.dn===1,6000).then(()=>ok('朋友互打，被打倒馬上站起來',1),()=>ok('朋友互打，被打倒馬上站起來',0));
await E(c,()=>duel.act('spar:2'));await W(a,()=>duel.coop.spar===2&&[...duel.coop.ents.keys()].some(k=>k.startsWith('sp')));ok('朋友叫陪練，房主這邊出現',1);
await E(B,()=>duel.act('say:0'));await B.keyboard.press('Digit7');await a.waitForTimeout(400);await a.screenshot({path:TMP+'/n_room.png'});await B.screenshot({path:TMP+'/n_small.png'});await E(B,()=>duel.act('pn:rule'));await B.waitForTimeout(200);await B.screenshot({path:TMP+'/n_rule.png'});ok('不是房主不能改規則',await E(B,()=>document.querySelector('[data-a="rdf:0"]').disabled));await E(B,()=>duel.act('pn'));
ok('沒準備好不能開始',await E(a,()=>!duel.lobby.can()&&document.querySelector('[data-a=start]').disabled),await E(a,()=>document.querySelector('[data-a=start]').textContent));
await E(B,()=>duel.act('ready'));await E(c,()=>duel.act('ready'));await W(a,()=>duel.lobby.can());await a.waitForTimeout(300);await a.screenshot({path:TMP+'/n_ready.png'});await a.click('[data-a=start]');
for(const p of P)await W(p,()=>duel.coop&&!duel.coop.box,9000);await a.waitForTimeout(800);
for(const p of P){const r=await E(p,()=>({k:[...duel.coop.ents.keys()].filter(k=>/^(dm|sp)/.test(k)),w:duel.s.p.w,cw:duel.CLS[duel.net.state.char].w,hp:duel.s.p.hp,sp:duel.s.p.sp,d:duel.s.stat.dmg,pv:!!duel.coop.pvp,m:duel.coop.mp.size,sd:Object.keys(duel.s.p.cd).length}));ok('乾淨進場',!r.k.length&&r.w===r.cw&&r.hp>=100&&r.sp<2&&r.d===0&&r.pv===(MODE===1)&&r.m===2,JSON.stringify(r))}
await W(a,()=>duel.coop.wave===1&&duel.coop.ph==='fight',20000);await c.waitForTimeout(500);ok('比賽照常開打',await E(c,()=>duel.coop.wave===1&&duel.coop.ph==='fight'));await a.screenshot({path:TMP+'/n_fight.png'});
// 有人先回大廳，不會被拉回比賽；房主回去後大家都回沙盒
await E(c,()=>duel.act('lobby'));await c.waitForTimeout(1200);ok('先回大廳的人留在沙盒',await E(c,()=>duel.coop&&duel.coop.box===1&&!duel.lobby.goT));
await E(a,()=>duel.act('lobby'));await W(B,box,6000);await a.waitForTimeout(800);ok('大家回到沙盒',(await Promise.all(P.map(p=>E(p,()=>!!duel.coop.box&&duel.coop.mp.size===2&&[...duel.coop.ents.keys()].every(k=>/^(dm|sp)/.test(k)))))).every(Boolean),JSON.stringify(await Promise.all(P.map(p=>E(p,()=>[duel.coop.mp.size,[...duel.coop.ents.keys()].join()])))));
await E(B,()=>duel.act('quit'));await a.waitForTimeout(700);ok('有人離開，其他人繼續',await E(a,()=>duel.net.peers.size===2&&!!duel.coop.box));
await E(a,()=>duel.act('quit'));await W(c,()=>duel.scene==='net',6000);ok('房主離開，回到連線頁',1);
}catch(e){bad++;console.log('FAIL',e.message.split('\n')[0])}
for(const p of P)if(p.er.length){bad++;console.log('ERR',p.er.slice(0,3))}console.log(bad?'有 '+bad+' 項沒過':'全部通過');await b.close();process.exit(bad?1:0)})()
