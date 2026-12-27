const {GAME,TMP}=require('./_paths'),path=require('path');
/* 爬塔的獎勵：node tests/tower-run.js cards（每張卡的效果）、flow（單人節奏、抽卡規則、畫面）、net（三人同步）、drop（發呆、斷線、復活） */
const {chromium}=require('playwright'),{PeerServer}=require('peer'),M=process.argv[2]||'cards',PORT=9100+(process.pid%400);
(async()=>{const net=M==='net'||M==='drop';if(net)PeerServer({port:PORT,host:'127.0.0.1',path:'/'});
const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const er=[];let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',n,v&&!x?'':JSON.stringify(x))};
const mk=async n=>{const c=await b.newContext({viewport:{width:net?640:1280,height:net?360:720}}),q=await c.newPage();q.on('pageerror',e=>er.push(n+':'+e.stack.slice(0,400)));await q.addInitScript(P=>{window.PEER_OPTS={host:'127.0.0.1',port:P,path:'/',config:{iceServers:[]}}},PORT);await q.goto(GAME);await q.waitForSelector('[data-a=net]');return q};
const end=async()=>{console.log('錯誤',er);console.log(bad?'FAIL 共 '+bad+' 項':'全部通過');await b.close();process.exit(er.length||bad?1:0)};
const solo=q=>q.evaluate(()=>{duel.manual(true);duel.SET.crs=3;duel.SET.tower=0;duel.SET.tfl=1;duel.startSolo('s');
  /* 擺一個乾淨的場面：n 個敵人站在面前，G 是我的卡 */
  window.setup=(G,o={})=>{duel.BRK&&duel.BRK.reset();const c=duel.coop,R=towerRun.R;R.Q.length=0;R.G=null;R.wait=0;c.over='';c.ph='fight';c.t=0;c.wave=o.w||1;c.ents.clear();duel.ENV.E.zones=[];duel.ENV.E.props=[];duel.ENV.E.rocks=[];duel.ENV.E.dropT=99;duel.bgk='s';
    R.cards={...G};R.z=[];R.sure=0;R.kl=0;R.cd={};R.wt=0;const p=duel.s.p;Object.assign(p,{x:0,y:0,f:0,hp:100,max:100,st:60,po:40,sp:1,state:'ready',t:0,cut:0,hid:0,brk:0,rip:0,fin:false,feinted:false,shotHit:0,dgb:0,bs:0,cl:-9,perfect:false,vx:0,vy:0,kx:0,ky:0,pow:1,type:'swing',adir:'U'});duel.wield(o.wp||'kat');duel.wear('s');c.inv=0;
    return(o.at||[[1.5,0]]).map(([x,y],i)=>{const f=duel.mkFoe(o.k||'s','e'+(++window.N)+'w'+c.wave,x,y);f.f=Math.atan2(-y,-x);f.hp=f.max=o.hp||500;f.cool=99;f.guard='DL';if(o.bare)for(const k in f.arm)f.arm[k]=0;c.ents.set(f.id,f);return f})};window.N=0;
  window.parry=f=>{const p=duel.s.p;duel.coop.inv=0;p.state='block';p.perfect=true;f.state='strike';f.type='swing';f.adir='U';f.done=false;f.hv=0;duel.hitP(f)};
  window.slash=(f,d='U',k=1)=>{const p=duel.s.p;p.state='strike';p.type='swing';p.adir=d;return towerRun.t.hitFoe(f,d,k)};
  window.run=s=>{for(let i=0;i<s*60;i++){duel.coop.inv=9;duel.stepCoop(1/60)}}});
if(M==='cards'){const q=await mk('單人');await solo(q);const T=async(n,f)=>{const v=await q.evaluate(f);ok(n,v===true||v&&v.ok,v)};
await T('沒有卡時彈刀不推人',()=>{const[a,b]=setup({},{at:[[1.5,0],[0,1.8]]});parry(a);return!(b.kx||b.ky)});
await T('震退',()=>{const[a,b]=setup({zhen:1},{at:[[1.5,0],[0,1.8]]});parry(a);return b.ky>2&&a.kx>2});
await T('回氣',()=>{const[a]=setup({huiq:1});parry(a);const p=duel.s.p;return p.st>75&&p.po<20});
await T('以牙還牙：全力格擋也擋不住',()=>{let n=0;for(let i=0;i<30;i++){const[a]=setup({yiya:1});parry(a);a.brk=0;a.st=100;a.state='block';a.guard='U';a.m={...a.m,def:1,perf:1};a.see=1;if(slash(a))n++}return{ok:n===30,n}});
await T('刀氣貫穿',()=>{const L=setup({daoq:1},{at:[[1.5,0],[3,0],[4.5,0]]});for(const f of L)f.m={...f.m,def:0};parry(L[0]);run(.6);return L.every(f=>f.hp<500)});
await T('放血',()=>{const[a]=setup({fang:1},{bare:1});slash(a);const n=a.rb,h=a.hp;run(1.2);return n===1&&a.hp<h});
await T('放血：打在盔甲上不流血',()=>{const[a]=setup({fang:1});slash(a);return!a.rb});
await T('流血最多五層，會停',()=>{const[a]=setup({fang:2},{bare:1});for(let i=0;i<6;i++){a.state='recover';slash(a)}const n=a.rb;run(4.5);return n===5&&!a.rb});
await T('職業招式的流血和卡片的流血可以同時存在',()=>{const[a]=setup({fang:2},{bare:1});a.bl={t:3,d:2,n:.5};slash(a);const n=a.rb,h=a.hp;run(1.2);return n===2&&typeof a.bl==='object'&&a.hp<h-4&&Number.isFinite(a.hp)});
await T('血腥味',()=>{const f=g=>{const[a]=setup(g);a.rb=2;a.rbL=4;duel.s.p.st=10;duel.s.p.rest=9;run(1);return duel.s.p.st};return f({xing:1})>f({})+5});
await T('裂傷：背刺',()=>{const[a]=setup({lies:1});a.f=0;slash(a);return a.rb===2});
await T('血染',()=>{const[a,b]=setup({xuer:1},{at:[[1.5,0],[2.5,1]]});a.rb=2;a.rbL=4;a.mine=duel.s.clock;duel.killFoe(a);return b.rb===2});
await T('火步：燒敵人不燒自己',()=>{const[a]=setup({huob:1},{at:[[1.6,0]]});const p=duel.s.p;towerRun.t.rollGo(1,0);run(.8);const n=towerRun.R.z.length;p.x=1;return{ok:n>1&&(a.bu>0||a.hp<500)&&!(p.bu>0),n}});
await T('淬火',()=>{const[a]=setup({cuih:1});a.state='recover';duel.s.p.fin=true;slash(a);return a.bu>0});
await T('灼心',()=>{const f=g=>{const[a]=setup(g);a.bu=2;duel.poise(a,20);return a.po};return f({zhuo:1})>f({})*1.3});
await T('燎原',()=>{const[a,b]=setup({liao:1},{at:[[1.5,0],[2.5,1]]});a.bu=2;a.mine=duel.s.clock;duel.killFoe(a);return b.bu>0});
await T('沉刀',()=>{const f=t=>{const[a]=setup({chen:1});a.state='recover';towerRun.R.wt=t;slash(a);return a.po};return f(.6)>f(.1)+15});
await T('斷骨',()=>{const[a]=setup({dugu:1});a.brk=1;a.state='stag';slash(a);return a.cut>0&&a.hp>0});
await T('斷骨：BOSS 不會斷肢',()=>{const[a]=setup({dugu:1},{k:'B',w:20});a.brk=1;a.state='stag';slash(a);return{ok:!a.cut&&a.po>5,cut:a.cut,po:a.po}});
await T('崩山',()=>{const[a,b]=setup({beng:1},{at:[[1.5,0],[2.5,1]]});a.ang='me';duel.breakE(a);return b.state==='stag'&&b.po>10});
await T('一刀兩斷：每層一次，BOSS 不會死',()=>{const L=setup({yida:1},{at:[[1.5,0],[1.4,.5]]});for(const a of L){a.brk=1;a.state='stag';slash(a)}const[c]=setup({yida:1},{k:'B',w:20,hp:900});c.brk=1;c.state='stag';slash(c);return{ok:L[0].state==='dead'&&L[1].state!=='dead'&&c.hp>300,s:L.map(f=>f.state),hp:c.hp}});
await T('蠻力',()=>{const f=g=>{const[a]=setup(g);towerRun.t.push(a,0,1);return a.kx};return f({manl:1})>f({})*1.2});
await T('撞傷',()=>{const f=g=>{const[a]=setup(g,{at:[[7.6,0]],bare:1});duel.ENV.knock(a,0,1.6,'me');run(.5);return 500-a.hp};const x=f({}),y=f({zhua:1});return{ok:x>3&&y>x*1.2,x,y}});
await T('腳夫、火藥師',()=>{setup({jiao:1,huoy:1});towerRun.t.phase('fight');const P=duel.ENV.E.props;const p=duel.s.p;const N=P.filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<1.5);return N.some(q=>q.K===0)&&N.some(q=>q.K===2)});
await T('火藥師：撞擊會點火',()=>{const[a]=setup({huoy:1},{at:[[7.6,0]]});duel.ENV.knock(a,0,1.6,'me');run(.4);return a.bu>0});
await T('血債',()=>{const p=duel.s.p,f=g=>{const[a]=setup(g);const w=towerRun.t.power(a);p.state='block';towerRun.t.spend(p,10);return[w,60-p.st]};const x=f({}),y=f({xuez:1});return y[0]>x[0]*1.25&&y[1]===15&&x[1]===10});
await T('輕身',()=>{setup({qing:1});const p=duel.s.p,s=p.st;towerRun.t.rollGo(1,0);const r=p.st>=s;run(.1);return r&&p.ap===0});
await T('窄刃：普通敵人直接破勢，BOSS 不會',()=>{const[a]=setup({zhai:1});const w=a.m.win;run(.05);const n=a.m.win<w;parry(a);const[c]=setup({zhai:1},{k:'B',w:20});parry(c);return{ok:n&&a.brk>0&&!(c.brk>0),n,a:a.brk,c:c.brk,cpo:c.po}});
await T('死鬥',()=>{setup({sido:1});towerRun.t.phase('fight');const p=duel.s.p,s=p.sp;p.hp=50;towerRun.t.phase('rest');const h=p.hp;towerRun.finish();return s===3&&h===50});
await T('火花、血刃',()=>{const[a,b]=setup({huhu:1,xure:1},{at:[[1.5,0],[0,1.8]]});parry(a);return b.bu>0&&b.rb===2});
await T('引血',()=>{const[a,b]=setup({yinx:1},{at:[[1.5,0],[2.5,1]]});b.rb=5;b.rbL=4;a.brk=1;a.state='stag';slash(a);return b.rb===0&&b.hp<485});
await T('飛火',()=>{const[a,b]=setup({feih:1},{at:[[7.6,0],[7,1.2]]});a.bu=3;duel.ENV.E.fl.set(a.id,99999);duel.ENV.knock(a,0,1.6,'me');run(.3);return b.hp<500});
await T('破城',()=>{const[a]=setup({poch:1});a.brk=1;a.state='stag';slash(a);return a.kx>5});
await T('其他模式不受影響',()=>{const[a]=setup({xuez:1,zhen:1,fang:2});const w=towerRun.t.power(a);duel.coop.md=0;const v=towerRun.t.power(a);parry(a);const r=v<w&&!a.kx&&!towerRun.on();duel.coop.md=4;return r});
await T('封包檢查：亂傳的資料會被擋掉',()=>{const a=towerRun.t.okRn({q:'x',v:99,c:[[0,9],[999,1],'z',[-1,1]]}),g=towerRun.t.okG({k:5});return a.q===0&&a.v===9&&Object.keys(a.c).length===1&&a.c.zhen===2&&g===null&&towerRun.t.okRn('x')===null});
return end()}
if(M==='flow'){const q=await mk('單人');await solo(q);
const r=await q.evaluate(()=>{duel.V3.render=()=>true;const c=duel.coop,R=()=>towerRun.R,seen=[];let last=-1,stuck=0;for(let n=0;n<30000&&!c.over;n++){duel.s.p.hp=100;c.inv=9;duel.frame(1/30);if(R().Q.length&&['path','arms','forge','orn'].includes(R().S.k))towerRun.choose(0);if(R().Q.length&&R().S.k==='merc')towerRun.choose(R().Q[0].o.length-1);if(c.ph==='rest'&&R().Q.length&&c.wave!==last){last=c.wave;seen.push([c.wave,R().Q[0].t,R().Q[0].o.length]);const w=c.wave;for(let i=0;i<300;i++)duel.frame(1/30);if(c.wave!==w||c.ph!=='rest')stuck=1;towerRun.choose(0)}if(c.ph==='fight'&&c.t<-1)for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}}return{over:c.over,seen,early:stuck,cards:R().cards}});
ok('爬完五十層，共 19 次獎勵',r.over==='win'&&r.seen.length===19,r.seen.length);ok('樓層正確',r.seen.every(([n,t,k])=>[2,5,7,0].includes(n%10)&&(n%10===0?t==='BOSS 獎勵'&&k===5:n%10===5?t==='大獎勵'&&k===4:t==='獎勵'&&k===4)),r.seen);ok('單人沒選就不會自己上樓',!r.early);console.log('拿到',Object.entries(r.cards).map(([k,v])=>k+v).join(' '));
const s=await q.evaluate(()=>{towerRun.hooks.pool=()=>true;towerArms.A.id='';const R=towerRun.R,C=towerRun.CARD,o={dup:0,cost:0,own:0,oth:0,combo:0,rare:0,n:0,early:0};for(let i=0;i<600;i++){R.cards={zhen:1,huiq:1};const L=towerRun.offer('small');o.n++;if(new Set(L).size<3)o.dup++;if(L.filter(x=>C[x].s==='c').length>1)o.cost++;if(!L.some(x=>C[x].s==='p'))o.own++;if(!L.some(x=>C[x].s!=='p'))o.oth++;if(L.some(x=>C[x].s==='x'))o.early++;R.cards={zhen:1,huiq:1,huob:1,cuih:1};if(towerRun.offer('big').includes('huhu'))o.combo++;if(towerRun.offer('boss').some(x=>C[x].r===0))o.rare++}return o});
ok('三張不重複、代價卡最多一張、同流派和別的流派都有',!s.dup&&!s.cost&&!s.own&&!s.oth&&!s.early,s);ok('合體卡會出現，BOSS 獎勵沒有普通卡',s.combo>150&&!s.rare,s);
const st=await q.evaluate(()=>{const o=[];for(const f of[1,11,21,31,41]){duel.SET.tower=50;duel.SET.tfl=f;duel.startSolo('s');o.push(towerRun.R.Q.length)}return o});ok('從高樓開始會補獎勵',st.join()==='0,1,2,3,4',st);
// 畫面：用真的按鍵選
await q.close();const p2=await mk('畫面');await p2.evaluate(()=>{duel.SET.crs=3;duel.SET.tower=50;duel.SET.tfl=11;duel.startSolo('s')});await p2.waitForTimeout(900);await p2.evaluate(()=>{towerRun.R.cards={zhen:2,huiq:1,huob:1,cuih:1,xuez:1}});await p2.screenshot({path:path.join(TMP,'tower-pick.png')});
await p2.keyboard.press('2');await p2.waitForTimeout(300);ok('按 2 選好，沒有變成表情動作',await p2.evaluate(()=>towerRun.R.S.k==='arms'&&duel.s.p.state!=='emote'));
await p2.evaluate(()=>{towerRun.R.Q=[towerRun.cardDlg('boss')];towerRun.R.wait=1;towerRun.R.done=0});await p2.waitForTimeout(700);await p2.screenshot({path:path.join(TMP,'tower-boss.png')});console.log('截圖',path.join(TMP,'tower-pick.png'),path.join(TMP,'tower-boss.png'));return end()}
/* ---------- 三人 ---------- */
const P=await Promise.all(['甲','乙','丙'].map(mk)),[a,B,c]=P,W=(q,f,t=30000,x=null)=>q.waitForFunction(f,x,{timeout:t}),all=(f,L=P)=>Promise.all(L.map(q=>q.evaluate(f)));
await all(()=>{duel.SET.pix=0;duel.fit()});await all(()=>{duel.V3.render=()=>true});await a.evaluate(()=>{duel.SET.tower=0;duel.SET.tfl=1});for(const q of P)await q.click('[data-a=net]');await a.fill('#nick','甲');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await a.evaluate(()=>duel.net.code);
for(const[i,q]of[B,c].entries()){await q.fill('#nick','乙丙'[i]);await q.fill('#code',code);await q.press('#code','Enter');await W(q,()=>!!(duel.coop&&duel.coop.box))}
await a.evaluate(()=>duel.act('mode:4'));for(const q of P)await q.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');for(const q of P)await W(q,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',60000);
const arm=()=>{window.keep=setInterval(()=>{if(!duel.coop)return;duel.coop.inv=9;if(!window.noVote&&towerRun.R.Q.length&&['path','arms','forge','orn'].includes(towerRun.R.S.k))towerRun.choose(0);if(!window.noVote&&towerRun.R.Q.length&&towerRun.R.S.k==='merc')towerRun.choose(towerRun.R.Q[0].o.length-1);if(!window.kill)return;if(duel.coop.que)duel.coop.que.length=0;for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}},120)};await all(arm);
const jump=async n=>{await a.evaluate(n=>{const c=duel.coop;c.ents.clear();c.ph='rest';c.wave=n-1;c.t=.1},n);for(const q of P)if(!q.isClosed()&&!q.left_)await W(q,n=>duel.coop.wave===n&&duel.coop.ph==='fight',15000,n)};
const pass=async()=>{await all(()=>{window.kill=1},P.filter(q=>!q.left_));for(const q of P)if(!q.left_)await W(q,()=>duel.coop.ph==='rest',15000);await all(()=>{window.kill=0},P.filter(q=>!q.left_))};
if(M==='net'){await jump(2);await pass();for(const q of P)await W(q,()=>towerRun.R.Q.length===1,5000);ok('第 2 層：三個人各有三張和換一批',(await all(()=>towerRun.R.Q[0].o.length)).join()==='4,4,4');await a.waitForTimeout(700);
 await a.keyboard.press('1');await B.keyboard.press('2');await a.waitForTimeout(1500);const w=await all(()=>[duel.coop.ph,duel.coop.wave,duel.coop.t>15].join());ok('還有人沒選，大家一起等',w.every(x=>x==='rest,2,true'),w);
 await c.keyboard.press('3');for(const q of P)await W(q,()=>duel.coop.wave===3&&duel.coop.ph==='fight',14000);await a.waitForTimeout(400);
 const v=await all(()=>JSON.stringify([...duel.net.peers].map(([id,s])=>[s.name,id===duel.net.me?towerRun.R.cards:s.g.me.rn.c]).sort((x,y)=>x[0]<y[0]?-1:1)));ok('三台電腦看到的卡一致',v[0]===v[1]&&v[1]===v[2],v[0]===v[1]?v[0]:v);
 // 對別人負責的敵人也有效
 await a.evaluate(()=>{towerRun.R.cards={fang:2,dugu:1,yinx:1};});await a.waitForTimeout(300);const id=await a.evaluate(()=>{const f=duel.upFoes().find(f=>f.owner!==duel.net.me);if(!f)return'';towerRun.one('bl',f,3);return f.id});const same=async(k,v)=>{for(const q of P)await W(q,([i,k,v])=>{const f=duel.coop.ents.get(i);return f&&(v===null?f[k]>0:f[k]===v)},6000,[id,k,v]).catch(()=>{})};await same('rb',3);
 const bl=await all(`(()=>{const f=duel.coop.ents.get(${JSON.stringify(id)});return f?+(f.rb||0):-1})()`);ok('流血層數三台一致',id&&bl.every(x=>x===3),{id,bl});await a.evaluate(id=>{towerRun.one('cu',duel.coop.ents.get(id),1)},id);await same('cut',null);const ct=await all(`(()=>{const f=duel.coop.ents.get(${JSON.stringify(id)});return f?f.cut:-1})()`);ok('斷肢三台一致',ct.every(x=>x===ct[0]&&x!==0),ct);
 await jump(20);await a.evaluate(()=>{duel.coop.qt=0});for(const q of P)await W(q,()=>duel.upFoes().filter(f=>f.id.endsWith('w20')).length===4,6000).catch(()=>{});const F=await all(()=>duel.upFoes().filter(f=>f.id.endsWith('w20')).map(f=>f.id+'/'+(f.max|0)).sort().join());ok('第 20 層敵人一致',F[0]===F[1]&&F[1]===F[2],F[0]===F[1]?'':F);await pass();for(const q of P)await W(q,()=>towerRun.R.Q.length===1&&towerRun.R.Q[0].o.length===5,5000);ok('BOSS 獎勵可跳過',true);await all(()=>towerRun.choose(3));for(const q of P)await W(q,()=>duel.coop.wave===21&&duel.coop.ph==='fight',24000);ok('BOSS 後到第 21 層',true);return end()}
if(M==='drop'){await jump(2);await c.evaluate(()=>{duel.coop.inv=0;clearInterval(window.keep);duel.s.p.hp=1;duel.take(50,0,'')});await W(c,()=>duel.s.p.state==='dead');await a.waitForTimeout(300);
 // 丙負責的敵人會交給別人
 await all(()=>{window.kill=1},[a,B]);for(const q of P)await W(q,()=>duel.coop.ph==='rest',20000);await all(()=>{window.kill=0},[a,B]);ok('倒下的人過層後回來，也能選獎勵',await c.evaluate(()=>duel.s.p.state!=='dead'&&duel.s.p.hp>=40&&towerRun.R.Q.length===1));
 await a.evaluate(()=>towerRun.choose(0));const t0=Date.now();await a.evaluate(()=>{duel.coop.t=4});for(const q of P)await W(q,()=>duel.coop.wave===3&&duel.coop.ph==='fight',26000);ok('發呆的人時間到自動選，照樣上樓',(await all(()=>Object.keys(towerRun.R.cards).length)).join()==='1,1,1',Date.now()-t0);
 ok('自動選不會選到有代價的',(await all(()=>Object.keys(towerRun.R.cards).every(id=>towerRun.CARD[id].s!=='c'),[B,c])).every(Boolean));
 await c.evaluate(arm);await jump(5);await pass();for(const q of P)await W(q,()=>towerRun.R.Q.length===1,5000);await a.evaluate(()=>towerRun.choose(0));await B.evaluate(()=>towerRun.choose(0));c.left_=1;await c.close();const t1=Date.now();for(const q of[a,B])await W(q,()=>duel.coop.wave===6&&duel.coop.ph==='fight',26000);ok('選到一半有人斷線，兩個人繼續',Date.now()-t1<16000,Date.now()-t1);
 await pass();await W(a,()=>duel.coop.wave===7&&duel.coop.ph==='fight',15000);ok('兩個人再過一層',true);
 await a.close();a.left_=1;await W(B,()=>duel.scene==='net'&&!duel.coop,16000);ok('房主斷線：回到連線頁，沒有卡住',true);return end()}
})().catch(e=>{console.log('FAIL',String(e.stack||e).slice(0,900));process.exit(1)});
