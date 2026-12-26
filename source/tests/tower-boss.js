const {GAME,TMP}=require('./_paths'),path=require('path');
/* 爬塔 BOSS 的場地機制：node tests/tower-boss.js unit、net（三人同步）、shot（截圖） */
const {chromium}=require('playwright'),{PeerServer}=require('peer'),M=process.argv[2]||'unit',PORT=9100+(process.pid%400);
(async()=>{const net=M==='net';if(net)PeerServer({port:PORT,host:'127.0.0.1',path:'/'});
const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const er=[];let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',n,v&&!x?'':JSON.stringify(x))};
const mk=async n=>{const c=await b.newContext({viewport:{width:net?640:1280,height:net?360:720}}),q=await c.newPage();q.on('pageerror',e=>er.push(n+':'+e.stack.slice(0,400)));await q.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);await q.goto(GAME);await q.waitForSelector('[data-a=net]');return q};
const end=async()=>{console.log('錯誤',er);console.log(bad?'FAIL 共 '+bad+' 項':'全部通過');await b.close();process.exit(er.length||bad?1:0)};
const solo=q=>q.evaluate(()=>{duel.manual(true);duel.SET.crs=3;duel.SET.tower=0;duel.SET.tfl=1;duel.startSolo('s');
  /* 擺一個乾淨的場面：n 個敵人站在面前，G 是我的卡 */
  window.setup=(G,o={})=>{const c=duel.coop,R=towerRun.R;R.Q.length=0;R.G=null;R.wait=0;c.over='';c.ph='fight';c.t=0;c.wave=o.w||1;c.ents.clear();duel.ENV.E.zones=[];duel.ENV.E.props=[];duel.ENV.E.rocks=[];duel.ENV.E.dropT=99;duel.bgk='s';
    R.cards={...G};R.z=[];R.sure=0;R.kl=0;R.cd={};R.wt=0;const p=duel.s.p;Object.assign(p,{x:0,y:0,f:0,hp:100,max:100,st:60,po:40,sp:1,state:'ready',t:0,cut:0,hid:0,brk:0,rip:0,fin:false,feinted:false,shotHit:0,dgb:0,bs:0,cl:-9,perfect:false,vx:0,vy:0,kx:0,ky:0,pow:1,type:'swing',adir:'U'});duel.wield(o.wp||'kat');duel.wear('s');c.inv=0;
    return(o.at||[[1.5,0]]).map(([x,y],i)=>{const f=duel.mkFoe(o.k||'s','e'+(++window.N)+'w'+c.wave,x,y);f.f=Math.atan2(-y,-x);f.hp=f.max=o.hp||500;f.cool=99;f.guard='DL';if(o.bare)for(const k in f.arm)f.arm[k]=0;c.ents.set(f.id,f);return f})};window.N=0;
  window.parry=f=>{const p=duel.s.p;duel.coop.inv=0;p.state='block';p.perfect=true;f.state='strike';f.type='swing';f.adir='U';f.done=false;f.hv=0;duel.hitP(f)};
  window.slash=(f,d='U',k=1)=>{const p=duel.s.p;p.state='strike';p.type='swing';p.adir=d;return towerRun.t.hitFoe(f,d,k)};
  window.run=s=>{for(let i=0;i<s*60;i++){duel.coop.inv=9;duel.stepCoop(1/60)}}});
const setB=q=>q.evaluate(()=>{window.B=towerBoss;window.boss=(n,ph=0)=>{setup({});const c=duel.coop;c.ents.clear();c.wave=n;c.que=[];c.ph='rest';towerScene.t.spawn();c.t=0;towerRun.t.phase('fight');B.Z.length=0;const f=B.bossOf();f.x=0;f.y=0;f.ph=ph;f.hp=f.max*[1,.6,.3][ph];f.zt=99;const p=duel.s.p;p.x=3;p.y=0;p.hp=p.max;p.ap=0;return f};
  window.go=(s,inv=1,fn)=>{for(let i=0;i<s*60;i++){duel.coop.inv=inv?9:0;for(const f of duel.mine())if(!window.free)f.cool=99,f.state=f.state==='dead'?'dead':'ready';fn&&fn();duel.stepCoop(1/60)}}});
if(M==='unit'){const q=await mk('單人');await solo(q);await setB(q);const T=async(n,f)=>{const v=await q.evaluate(f).catch(e=>String(e.stack||e).slice(0,400));ok(n,v===true||v&&v.ok,v)};
await T('落石：先預警，站著會受傷，走開沒事，翻滾沒事',()=>{const p=duel.s.p,f=k=>{boss(10,1);B.cast([['rock',3,0]]);go(1.3,0,()=>{p.x=3;p.y=0});const s=p.hp===p.max;if(k==='走')p.x=-5;go(.25,0,()=>{if(k!=='走'){p.x=3;p.y=0}if(k==='滾'){p.state='roll';p.t=.1}});return[s,p.max-p.hp]};const a=f(),b=f('走'),c=f('滾');return{ok:a[0]&&a[1]>10&&!b[1]&&!c[1],a,b,c}});
await T('熊：開頭不落石，第二階段開始',()=>{const n=ph=>{const f=boss(10,ph);f.zt=.01;go(.1);return B.Z.length};return n(0)===0&&n(1)===2});
await T('引熊站進落石會大減架勢',()=>{const f=boss(10,1);duel.s.p.x=-6;B.cast([['rock',0,0]]);go(1.6,1,()=>{f.x=0;f.y=0});return{ok:f.po>28||f.brk>0,po:f.po}});
await T('影丸：煙遁換位置',()=>{const f=boss(20,0);duel.s.p.x=5;f.zt=.01;go(1.2);return{ok:Math.hypot(f.x-5,f.y)<2.5,x:f.x,y:f.y}});
await T('影丸：分身一碰就散，真身倒下分身一起散',()=>{const f=boss(20,1);f.zt=.01;go(.1);const L=B.clones();const n=L.length;slash(L[0]);const d=L[0].state==='dead';duel.killFoe(f);return{ok:n===2&&d&&!B.clones().length&&L[0].nm==='影丸',n,d,nm:L[0].nm}});
await T('將軍：有嘍囉時傷害減半，清掉後破盾',()=>{const f=boss(30,1);go(.1);const w=B.walled(f),h=f.hp;duel.ENV.harm(f,40,0,{by:'me'});const d1=h-f.hp;for(const o of duel.mine())if(o!==f)duel.killFoe(o);duel.coop.que=[];const h2=f.hp;duel.ENV.harm(f,40,0,{by:'me'});const d2=h2-f.hp;f.po=0;go(.05);return{ok:w&&d2>d1*1.7&&(f.po>30||f.brk>0),d1,d2,po:f.po}});
await T('槍陣：線上受傷，線外沒事',()=>{const p=duel.s.p,f=(y)=>{boss(30,0);B.cast([['lanc',0,0,0]]);go(1.7,0,()=>{p.x=4;p.y=y});return p.max-p.hp};const a=f(0),b=f(2);return{ok:a>10&&!b,a,b}});
await T('狂王：火圈縮小，圈外掉血，圈內沒事',()=>{const p=duel.s.p,f=boss(40,1);go(6);const r=B.rad;const h=p.hp;go(1,0,()=>{p.x=0;p.y=3});const a=h-p.hp;go(1,0,()=>{p.x=r+1.5;p.y=0});return{ok:r>7&&r<9.5&&!a&&h-p.hp>3,r,a,b:h-p.hp}});
await T('塔主：前面的招都會用',()=>{const f=boss(50,2),S=new Set();window.free=0;for(let i=0;i<60;i++){f.zt=0;f.spT=i%9?1e9:0;B.Z.length=0;go(1/60);for(const z of B.Z)S.add(z.k);if(B.clones().length)S.add('分身');for(const o of B.clones())o.state='dead';f.jmp=null}return{ok:S.size===4&&B.rad>0,S:[...S]}});
await T('破勢時不會放場地招',()=>{const f=boss(30,1);f.zt=.01;f.brk=2;f.state='stag';for(let i=0;i<20;i++){f.brk=2;duel.stepCoop(1/60)}return B.Z.length===0});
await T('血量曲線：過了 BOSS 先喘口氣，整體越來越高',()=>{const h=n=>{setup({});const f=duel.mkFoe('k','e1w'+n,0,0);return f.max};const L=[1,9,11,19,21,29,31,39,41,49].map(h);return{ok:L[2]<L[1]&&L[4]<L[3]&&L[2]>L[0]&&L[4]>L[2]&&L[6]>L[4]&&L[8]>L[6],L:L.map(v=>v|0)}});
await T('一般樓層和其他模式沒有場地招',()=>{setup({},{w:14});go(3);const a=!B.Z.length&&!B.rad;duel.coop.md=0;const b=!B.bossOf();duel.coop.md=4;return a&&b});
await T('自己打一分鐘不出錯（五個 BOSS）',()=>{const o=[];window.free=1;for(const n of[10,20,30,40,50]){const f=boss(n,0);f.zt=1;let k=0;for(let i=0;i<60*60;i++){const p=duel.s.p;p.hp=p.max;f.hp=f.max*(i<900?1:i<1800?.6:.3);if(i%7===0)k=Math.max(k,B.Z.length);duel.stepCoop(1/60);if(!Number.isFinite(f.x)||!Number.isFinite(p.hp))return'壞掉 '+n}o.push([n,k,duel.coop.ents.size])}window.free=0;return{ok:o.every(x=>x[1]>0&&x[2]<=14),o}});
return end()}
if(M==='shot'){const q=await mk('單人');await solo(q);await setB(q);const P=n=>q.screenshot({path:TMP+'/boss-'+n+'.png'}),F=n=>q.evaluate(n=>{for(let i=0;i<n;i++){duel.s.p.hp=duel.s.p.max;duel.frame(1/30)}},n);
await q.evaluate(()=>{const f=boss(10,1);f.cool=9;duel.s.p.x=-3;duel.coop.cy=0;B.cast([['rock',0,0],['rock',-2,2],['rock',-3,-1]])});await F(26);await P('rock');
await q.evaluate(()=>{const f=boss(30,1);f.cool=9;duel.s.p.x=-3;duel.coop.cy=0;B.cast([['lanc',0,0,.5],['lanc',0,2.7,.5],['lanc',0,-2.7,.5]])});await F(32);await P('lance');
await q.evaluate(()=>{const f=boss(20,1);f.cool=9;duel.s.p.x=-3;duel.coop.cy=0;B.split(f,2)});await F(20);await P('clone');
await q.evaluate(()=>{const f=boss(40,2);f.cool=9;duel.s.p.x=-3;duel.coop.cy=0});await F(170);await P('ring');console.log(TMP);return end()}
/* ---------- 三人 ---------- */
const P=await Promise.all(['甲','乙','丙'].map(mk)),[a,B,c]=P,W=(q,f,t=30000,x=null)=>q.waitForFunction(f,x,{timeout:t}),all=(f,L=P)=>Promise.all(L.map(q=>q.evaluate(f)));
await all(()=>{duel.SET.pix=0;duel.fit()});await all(()=>{duel.V3.render=()=>true});await a.evaluate(()=>{duel.SET.tower=0;duel.SET.tfl=1});for(const q of P)await q.click('[data-a=net]');await a.fill('#nick','甲');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await a.evaluate(()=>duel.net.code);
for(const[i,q]of[B,c].entries()){await q.fill('#nick','乙丙'[i]);await q.fill('#code',code);await q.press('#code','Enter');await W(q,()=>!!(duel.coop&&duel.coop.box))}
await a.evaluate(()=>duel.act('mode:4'));for(const q of P)await q.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');for(const q of P)await W(q,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',60000);
const keep_=()=>{window.keep=setInterval(()=>{if(!duel.coop)return;duel.coop.inv=9;if(!window.noVote&&towerRun.R.Q.length&&towerRun.R.S.k==='path')towerRun.choose(0);if(!window.kill)return;if(duel.coop.que)duel.coop.que.length=0;for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}},120)};await all(keep_);
const jump=async n=>{await a.evaluate(n=>{const c=duel.coop;c.ents.clear();c.ph='rest';c.wave=n-1;c.t=.1},n);for(const q of P)if(!q.isClosed()&&!q.left_)await W(q,n=>duel.coop.wave===n&&duel.coop.ph==='fight',15000,n)};
const pass=async()=>{await all(()=>{window.kill=1},P.filter(q=>!q.left_));for(const q of P)if(!q.left_)await W(q,()=>duel.coop.ph==='rest',15000);await all(()=>{window.kill=0},P.filter(q=>!q.left_))};

await all(()=>{clearInterval(window.keep);window.keep=setInterval(()=>{if(!duel.coop)return;duel.coop.inv=9;for(const f of duel.mine())f.cool=99},60)});
await jump(20);await a.waitForTimeout(600);await all(()=>{const f=towerBoss.bossOf();if(f&&f.owner===duel.net.me){f.hp=f.max*.6;f.ph=1;f.spT=0;f.zt=.1}});for(const q of P)await W(q,()=>towerBoss.clones().length>=2,9000).catch(()=>{});await a.waitForTimeout(400);
const cl=await all(()=>towerBoss.clones().map(f=>f.id+f.nm+f.max).sort().join());ok('分身三台一樣',cl[0]&&cl[0]===cl[1]&&cl[1]===cl[2],cl);
await jump(30);await a.waitForTimeout(500);await all(()=>{const f=towerBoss.bossOf();if(f&&f.owner===duel.net.me){f.zt=.1;window.saw=0}window.wt=setInterval(()=>{if(towerBoss.Z.length)window.saw=towerBoss.Z.map(z=>[z.k,z.x,z.y,z.a].join('/')).sort().join()},30)});for(const q of P)await W(q,()=>window.saw,9000).catch(()=>{});const zs=await all(()=>window.saw);ok('槍陣三台同一個位置',zs[0]&&zs[0]===zs[1]&&zs[1]===zs[2],zs);
await jump(40);await a.waitForTimeout(600);await all(()=>{const f=towerBoss.bossOf();if(f&&f.owner===duel.net.me){f.hp=f.max*.5;f.ph=1}});await a.waitForTimeout(7000);const rd=await all(()=>+towerBoss.rad.toFixed(1));ok('火圈三台一樣大',rd[0]>0&&rd.every(x=>Math.abs(x-rd[0])<.8),[rd,await all(()=>{const f=towerBoss.bossOf();return f?[f.owner===duel.net.me,f.ph,f.hp/f.max,duel.coop.ph,duel.coop.wave,duel.coop.ents.size]:['沒有',duel.coop.ph,duel.coop.wave,duel.coop.ents.size,[...duel.coop.ents.keys()].join()]})]);
return end()
})();
