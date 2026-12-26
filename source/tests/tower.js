const {GAME}=require('./_paths');
/* 爬塔：node tests/tower.js solo（單人爬完五十層）、boss（BOSS 階段）、net（三人連線同步） */
const {chromium}=require('playwright'),{PeerServer}=require('peer'),PORT=9700+(process.pid%200);
(async()=>{PeerServer({port:PORT,host:'127.0.0.1',path:'/'});const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const er=[],mk=async n=>{const c=await b.newContext({viewport:{width:640,height:360}}),p=await c.newPage();p.on('pageerror',e=>er.push(n+':'+e.stack.slice(0,300)));await p.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);await p.goto(GAME);await p.waitForSelector('[data-a=net]',{timeout:60000});return p};
const M=process.argv[2]||'solo';
if(M==='solo'||M==='boss'){const s=await mk('單人');
if(M==='solo')console.log('單人',JSON.stringify(await s.evaluate(()=>{duel.manual(true);duel.SET.pix=0;duel.fit();duel.V3.render=()=>{};duel.SET.crs=3;duel.SET.tower=0;duel.SET.tfl=1;duel.startSolo('s');const c=duel.coop,bosses=[],maps=[],stat={};let last=0,n=0;
 for(;n<40000&&!c.over;n++){duel.s.p.hp=Math.max(duel.s.p.hp,90);duel.coop.inv=9;towerRun.finish();duel.frame(1/30);if(c.ph==='fight'&&c.wave!==last&&duel.upFoes().length){last=c.wave;if(maps.at(-1)!==c.map)maps.push(c.map);const F=duel.upFoes(),B=F.find(f=>f.boss);if(B)bosses.push(c.wave+B.nm+(B.max|0));if([1,25,49].includes(c.wave))stat[c.wave]=F.map(f=>f.K+(f.max|0)+'/'+f.m.dmg.toFixed(0)).join(' ')}
  if(c.ph==='fight'&&c.t<-1)for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}}
 return{結果:c.over,樓層:c.wave,步數:n,地圖:maps.join(),bosses,stat,紀錄:duel.SET.tower,體力上限:duel.s.p.max}})));
else{const real=await s.evaluate(()=>{duel.SET.tfl=1;duel.SET.crs=3;duel.manual(true);duel.SET.pix=0;duel.fit();duel.startSolo('s');const c=duel.coop,B=[];duel.coop.wave=19;c.ph='rest';c.t=.05;for(let i=0;i<120;i++){duel.s.p.hp=100;duel.coop.inv=9;duel.frame(1/30)}const f=duel.upFoes().find(f=>f.boss);const n0=duel.upFoes().length;f.hp=f.max*.6;for(let i=0;i<90;i++){duel.s.p.hp=100;duel.coop.inv=9;duel.frame(1/30)}return{boss:f.nm,階段:f.ph,援軍:duel.upFoes().length-n0}});console.log('BOSS 階段',JSON.stringify(real))}console.log('錯誤',er);await b.close();process.exit(er.length?1:0)}
const P=await Promise.all(['甲','乙','丙'].map(mk)),[a,B,c]=P,W=(p,f,t=40000)=>p.waitForFunction(f,null,{timeout:t}),all=f=>Promise.all(P.map(p=>p.evaluate(f)));await all(()=>{duel.SET.pix=0;duel.fit()});
await a.evaluate(()=>{duel.SET.tower=20;duel.SET.tfl=11});for(const p of P)await p.click('[data-a=net]');await a.fill('#nick','甲');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await a.evaluate(()=>duel.net.code);
for(const p of[B,c]){await p.fill('#nick','友');await p.fill('#code',code);await p.press('#code','Enter');await W(p,()=>!!(duel.coop&&duel.coop.box))}
await a.evaluate(()=>duel.act('mode:4'));await a.waitForTimeout(400);console.log('大廳起點',(await all(()=>duel.lobby.host().mode+'/'+duel.lobby.host().tf)).join());
for(const p of P)await p.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');await Promise.all(P.map(p=>W(p,()=>{const c=duel.coop;if(!c||c.box)return false;if(c.ph==='rest')towerRun.finish();return c.ph==='fight'},60000)));await a.waitForTimeout(900);
const st=async t=>console.log(t,(await all(()=>[duel.coop.wave,duel.coop.ph,duel.coop.map,duel.upFoes().map(f=>f.id+(f.max|0)+(f.boss?f.nm:'')).sort().join('.'),'上限'+duel.s.p.max].join())).join(' | '));await st('開場');
const kill=()=>all(()=>{duel.s.p.hp=100;duel.coop.inv=9;for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}});
await a.evaluate(()=>{duel.coop.ents.clear();duel.coop.wave=19;duel.coop.ph='rest';duel.coop.t=.1});await W(B,()=>duel.coop.wave===20&&duel.coop.ph==='fight');await a.waitForTimeout(1500);await st('第 20 層');
for(let i=0;i<60&&!await B.evaluate(()=>duel.coop.wave===20&&duel.coop.ph==='rest');i++){await kill();await a.waitForTimeout(200)}await a.waitForTimeout(500);await st('打倒後');await all(()=>towerRun.finish());console.log('各自紀錄',(await all(()=>duel.SET.tower+'/'+duel.SET.tfl)).join());
await W(c,()=>duel.coop.wave===21&&duel.coop.ph==='fight',90000);await a.waitForTimeout(700);await st('第 21 層');
console.log('錯誤',er);await b.close();process.exit(er.length?1:0)})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)});
