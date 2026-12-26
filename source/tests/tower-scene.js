const {GAME,TMP}=require('./_paths'),path=require('path');
/* 爬塔的場面、人物、身法和同伴：node tests/tower-scene.js unit（每個場面、卡、人物）、flow（單人爬完兩趟）、net（三人同步）、shot（截圖） */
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
const setS=q=>q.evaluate(()=>{window.S=towerScene;window.X=()=>S.T;window.sc=(k,n=14,pl=1)=>{const c=duel.coop,R=towerRun.R;setup({});c.ents.clear();c.wave=n;c.que=[];R.nx='n';let sd=1;while(sd<60000&&(X().sd=sd,S.sceneOf(n)!==k))sd++;c.ph='rest';S.t.spawn();c.t=0;towerRun.t.phase('fight');return duel.upFoes()};
  window.st=(s,inv=1)=>{for(let i=0;i<s*60;i++){if(inv)duel.coop.inv=9;else duel.coop.inv=0;duel.stepCoop(1/60)}};window.ev=()=>{X().ev0=-9;S.t.evaded()};window.hold=()=>{for(const f of duel.mine()){f.cool=99;f.state='ready';f.x=6;f.y=0}}});
if(M==='unit'){const q=await mk('單人');await solo(q);await setS(q);const T=async(n,f)=>{const v=await q.evaluate(f).catch(e=>String(e.stack||e).slice(0,400));ok(n,v===true||v&&v.ok,v)};
await T('前三層、每區第 1 5 0 層沒有場面，第 8 層是宿敵，不連續重複',()=>{const bad=[];let c=0,t=0;for(let s=1;s<300;s++){X().sd=s;for(let n=1;n<=50;n++){const k=S.sceneOf(n),m=n%10;if((n<4||m<2||m===5)&&k)bad.push(n);if(m===8&&k!=='nem')bad.push(n);if(k&&n<11&&!['head','duel','save','nem'].includes(k))bad.push(k);if(m>2&&m!==5&&m!==8&&n>3){t++;if(k)c++}}}return{ok:!bad.length&&c/t>.6&&c/t<.9,bad:bad.slice(0,5),r:c/t}});
await T('守旗：站在旗下會滿，滿了敵人破勢、拿銀兩',()=>{const L=sc('flag');const p=duel.s.p,g=towerRun.R.ag|0;p.x=X().x;p.y=X().y;for(let i=0;i<60*24&&!X().dn;i++){p.x=X().x;p.y=X().y;hold();duel.coop.inv=9;duel.stepCoop(1/60)}return{ok:L.length>=2&&X().dn===1&&towerRun.R.ag===g+20&&duel.upFoes().some(f=>f.brk>0),n:L.length,pr:X().pr,g:towerRun.R.ag}});
await T('守旗：沒站著不會漲',()=>{sc('flag');const p=duel.s.p;for(let i=0;i<240;i++){p.x=X().x>0?-6:6;p.y=0;hold();duel.stepCoop(1/60)}return X().pr===0});
await T('獵首：一個賞金首，及時打倒拿 30',()=>{const L=sc('head',13),m=L.filter(f=>f.sp_==='m'),g=towerRun.R.ag|0;if(m.length!==1)return{ok:false,n:m.length,ids:L.map(f=>f.id)};st(.5);duel.killFoe(m[0]);return towerRun.R.ag===g+30});
await T('獵首：太慢就沒有',()=>{const m=sc('head',13).find(f=>f.sp_==='m'),g=towerRun.R.ag|0;X().t0-=40;duel.killFoe(m);return towerRun.R.ag===g});
await T('單挑：一人一個高手',()=>{const L=sc('duel',14);return{ok:L.length===1&&L[0].sp_==='z'&&!(duel.coop.que||[]).length,n:L.length}});
await T('亂鬥：不同陣營互打，結束後恢復',()=>{const L=sc('mess',16);const br=duel.coop.br;duel.s.p.x=-9;for(let i=0;i<60*8;i++){duel.s.p.hp=100;duel.coop.inv=9;duel.stepCoop(1/60)}const h=[...duel.coop.ents.values()].some(f=>f.state==='dead'||f.hp<f.max);towerRun.t.phase('rest');return{ok:br===1&&h&&!duel.coop.br,br,h}});
await T('天火：先有圈，圈裡的敵人和自己都會受傷，閃過就沒事',()=>{const L=sc('fire',14),p=duel.s.p;hold();X().z.length=0;X().ft=99;p.hp=100;p.ap=0;p.x=0;p.y=0;const f=L[0];f.x=1;f.y=0;S.drop(0,0);const h0=f.hp;st(1,0);const safe=p.hp===100;for(let i=0;i<40;i++){hold();f.x=1;f.y=0;p.x=0;p.y=0;duel.coop.inv=0;duel.stepCoop(1/60)}return{ok:safe&&p.hp<100&&f.hp<h0,safe,hp:p.hp,f:f.hp-h0}});
await T('救人：多一個同伴，活著過層會留下來並拿銀兩',()=>{sc('save',14);const a=S.pets();const g=towerRun.R.ag|0;towerRun.t.phase('rest');const b=S.pets();return{ok:a.length===1&&b.length===1&&!b[0].np&&towerRun.R.ag>=g+20,n:a.length}});
await T('埋伏：一次全上，沒盔甲',()=>{const L=sc('amb',24);return{ok:!duel.coop.que.length&&L.length>=3&&L.every(f=>Object.values(f.arm).every(v=>!v)),n:L.length,ar_:1,arm:L.map(f=>Object.values(f.arm).reduce((a,b)=>a+b,0)|0)}});
await T('宿敵：每次同一個名字和武器，快倒時逃走；第 48 層不逃',()=>{const r=[];const s=X().sd;for(const n of[8,18,48]){setup({});const c=duel.coop;c.ents.clear();c.wave=n;X().sd=777;towerRun.R.nx='n';c.ph='rest';S.t.spawn();towerRun.t.phase('fight');const f=duel.upFoes().find(f=>f.sp_==='q');if(!f)return'沒有宿敵 '+n;f.hp=f.max*.2;const g=towerRun.R.ag|0;f.cool=99;st(.05);r.push([f.nm,f.w,f.af||'',c.ents.has(f.id),towerRun.R.ag-g])}return{ok:r[0][0]===r[2][0]&&r[0][1]===r[1][1]&&!r[0][3]&&!r[1][3]&&r[2][3]&&r[0][4]===15&&r[1][2],r}});
await T('傭兵會打人、過層留著、會回血',()=>{const[a]=setup({},{w:14,at:[[3,0]]});const m=S.join('s');const h=a.hp;a.cool=99;duel.s.p.x=-3;st(8);const d=h-a.hp;m.hp=m.max*.3;towerRun.t.phase('rest');return{ok:d>5&&S.pets().length===1&&m.hp>m.max*.7,d}});
await T('傭兵不會打到我',()=>{setup({},{at:[[8,8]]});const m=S.join('v'),p=duel.s.p;duel.coop.ents.forEach(f=>{if(!f.ally)f.state='dead'});p.hp=100;st(4,0);return p.hp===100});
await T('叫獵犬不會趕走傭兵',()=>{setup({});S.join('s');S.t.hound();S.t.hound();st(.1);const L=S.pets().map(f=>f.nm+f.K).join();return{ok:S.pets().length===2,L}});
await T('盾衛吸引敵人',()=>{const[a]=setup({},{at:[[2,0]]});const m=S.join('k');let n=0;for(let i=0;i<60;i++){a.vs='';a.owner=duel.net.me;S.t.pickT(a);if(a.vs===m.id)n++}return n>15});
await T('領犬：每層補到一兩隻',()=>{setup({quan:2});towerRun.t.phase('fight');const a=S.pets().length;towerRun.t.phase('fight');return a===2&&S.pets().length===2});
await T('號令：同伴傷害變高、會打我打的人',()=>{const f=g=>{const[a,b]=setup(g,{bare:1,at:[[1.5,0],[-2,2]]});const m=S.join('s');S.t.foeDmg(m,a,'b',20,0);const d=500-a.hp;slash(b);m.vs='';S.t.pickT(m);return[d,m.vs===b.id]};const x=f({hao:2}),y=f({});return{ok:x[0]>y[0]*1.3&&x[1],x,y}});
await T('收降：處決後站起來幫忙',()=>{let n=0;for(let i=0;i<30;i++){const[a]=setup({yiy:2});a.kd='s';a.brk=1;a.state='stag';a.hp=5;slash(a);if(S.pets().length)n++}return{ok:n>10&&n<29,n}});
await T('同生：同伴在旁邊少受傷',()=>{const f=g=>{setup(g);S.join('s');const p=duel.s.p;p.ap=0;p.hp=100;duel.coop.inv=0;S.t.take(20,0,'');return 100-p.hp};return f({tong:2})<f({})*.8});
await T('血盟',()=>{setup({xuem:1});const m=S.join('s');duel.killFoe(m);return duel.s.p.rage>7});
await T('殘影',()=>{const[a]=setup({cany:1});ev();return a.state==='stag'});
await T('順勢：只有下一刀',()=>{const[a]=setup({shun:1});const w=towerRun.t.power(a);ev();const v=towerRun.t.power(a);a.state='recover';slash(a);return v>w*1.4&&towerRun.t.power(a)<w*1.1});
await T('踏風',()=>{setup({tafe:1});duel.s.p.st=20;ev();return duel.s.p.st>35});
await T('絆腳',()=>{const[a]=setup({banj:1},{at:[[1,0]]});towerRun.t.rollGo(1,0);run(.15);return a.po>=25});
await T('心流：閃過也觸發彈刀卡和神兵',()=>{const[a,b]=setup({xinl:1,huiq:1},{at:[[1.5,0],[0,1.8]]});towerArms.setArm('lei');duel.s.p.st=20;ev();const r=towerArms.A.n===1&&duel.s.p.st>40;towerArms.A.id='';return{ok:r,n:towerArms.A.n,st:duel.s.p.st}});
await T('落葉：下一刀破勢，BOSS 不會',()=>{const[a]=setup({luoy:1});ev();a.state='recover';slash(a);const[c]=setup({luoy:1},{k:'B',w:20});ev();c.state='recover';slash(c);return{ok:a.brk>0&&!(c.brk>0)&&c.po>20,a:a.brk,c:c.po}});
await T('犬王、火葬',()=>{const[a]=setup({quw:1,huob2:1});const m=S.join('w');S.t.foeDmg(m,a,'b',5,0);const b=a.rb>0,h=a.hp;m.x=a.x;m.y=a.y+1;duel.killFoe(m);return{ok:b&&a.hp<h-8,b,d:h-a.hp}});
await T('鐵匠：免費淬鍊、花錢覺醒',()=>{setup({});const R=towerRun.R;towerArms.A.tm=[];towerArms.setArm('lei');R.ag=100;R.Q=[S.smith()];R.S={k:'room',q:99};const n=R.Q[0].o.length;towerRun.choose(1);const g=R.ag;towerRun.choose(0);const w=towerArms.A.w;R.Q=[S.smith()];towerRun.choose(0);towerRun.choose(0);const t=towerArms.A.tm.length;towerArms.A.id='';towerArms.A.w='';towerArms.A.tm=[];return{ok:n===3&&g===60&&w==='A'&&t===1,n,g,w,t}});
await T('酒館：雇傭兵扣錢，滿了不能再雇',()=>{setup({});const R=towerRun.R;R.ag=100;for(let i=0;i<4;i++){R.Q=[S.tavern()];towerRun.choose(0)}return{ok:S.pets().length===2&&R.ag===50,n:S.pets().length,g:R.ag}});
await T('三種新事件都有代價，離開沒有',()=>{setup({zhen:1});const R=towerRun.R,p=duel.s.p,o=[];for(let i=6;i<9;i++){R.cards={zhen:1};p.hp=80;p.ap=p.apm;R.Q=[towerPath.event(i)];if(!R.Q[0].o[0].w||R.Q[0].o[0].no)o.push(i);towerRun.choose(1);if(p.hp!==80||!R.cards.zhen)o.push('離開'+i);R.Q=[towerPath.event(i)];towerRun.choose(0);while(R.Q.length)towerRun.choose(0)}towerArms.A.id='';towerArms.A.tm=[];return{ok:!o.length&&!R.cards.zhen,o}});
await T('其他模式不受影響',()=>{setup({});duel.coop.md=0;ev();const L=duel.towerList(14,1);duel.coop.md=4;return typeof L==='string'});
return end()}
if(M==='flow'){const q=await mk('單人');await solo(q);await setS(q);const go=s=>q.evaluate(s=>{duel.V3.render=()=>true;duel.SET.tfl=1;duel.startSolo('s');const c=duel.coop,R=()=>towerRun.R,seen={},rooms=[];X().sd=s;let big=0;for(let n=0;n<40000&&!c.over;n++){duel.s.p.hp=100;c.inv=9;duel.frame(1/20);const D=R().Q[0];if(D){const k=R().S.k;if(k==='room'&&!rooms.includes(c.wave+R().S.r))rooms.push(c.wave+R().S.r);const L=D.o.map((o,i)=>o.no?-1:i).filter(i=>i>=0);towerRun.choose(k==='path'&&D.o.length>2&&Math.random()<.5?2:L[Math.random()*L.length|0])}if(c.ph==='fight'){seen[c.wave]=X().n===c.wave?X().sc:'';big=Math.max(big,c.ents.size);if(c.t<-2)for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}}}return{over:c.over,w:c.wave,seen:Object.entries(seen).map(([k,v])=>k+v).join(' '),rooms:rooms.join(),big,pets:S.pets().map(f=>f.nm).join()}},s);
for(const s of[11,2222]){const r=await go(s);ok('爬完五十層（種子 '+s+'）',r.over==='win'&&r.big<=14,r)}
return end()}
if(M==='shot'){const q=await mk('單人');await solo(q);await setS(q);const P=n=>q.screenshot({path:TMP+'/scene-'+n+'.png'}),F=n=>q.evaluate(n=>{for(let i=0;i<n;i++)duel.frame(1/30)},n);
await q.evaluate(()=>{sc('flag',14);S.join('k');const p=duel.s.p;p.x=X().x-3;p.y=X().y;X().pr=45;duel.coop.cy=0;for(const f of duel.mine())f.cool=9});await F(20);await P('flag');
await q.evaluate(()=>{sc('fire',14);S.drop(2,0);S.drop(4,2);for(const f of duel.mine())f.cool=9;duel.coop.cy=0});await F(16);await P('fire');
await q.evaluate(()=>{sc('nem',18);const p=duel.s.p;p.x=-3;p.y=0;const f=duel.upFoes().find(f=>f.sp_==='q');f.x=.5;f.y=0;duel.coop.cy=0;f.cool=9});await F(20);await P('nem');
await q.evaluate(()=>{const R=towerRun.R;R.ag=60;duel.coop.ents.clear();duel.coop.ph='rest';duel.coop.t=30;R.S={k:'room',q:99};R.Q=[S.tavern()]});await F(6);await P('tavern');
await q.evaluate(()=>{const R=towerRun.R;duel.coop.ents.clear();duel.coop.ph='rest';duel.coop.t=30;duel.coop.wave=12;X().sd=1;while(S.sceneOf(13)!=='fire')X().sd++;R.Q=towerRun.hooks.build.path({k:'path',n:12,o:['n','e','m']});R.S={k:'path',q:99}});await F(6);await P('path');
await q.evaluate(()=>{const R=towerRun.R;towerMeta.D.u=['school','rich'];duel.startSolo('s')});await F(6);await q.evaluate(()=>towerRun.choose(1));await F(4);await P('school');console.log(TMP);return end()}
/* ---------- 三人 ---------- */
const P=await Promise.all(['甲','乙','丙'].map(mk)),[a,B,c]=P,W=(q,f,t=30000,x=null)=>q.waitForFunction(f,x,{timeout:t}),all=(f,L=P)=>Promise.all(L.map(q=>q.evaluate(f)));
await all(()=>{duel.SET.pix=0;duel.fit()});await all(()=>{duel.V3.render=()=>true});await a.evaluate(()=>{duel.SET.tower=0;duel.SET.tfl=1});for(const q of P)await q.click('[data-a=net]');await a.fill('#nick','甲');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await a.evaluate(()=>duel.net.code);
for(const[i,q]of[B,c].entries()){await q.fill('#nick','乙丙'[i]);await q.fill('#code',code);await q.press('#code','Enter');await W(q,()=>!!(duel.coop&&duel.coop.box))}
await a.evaluate(()=>duel.act('mode:4'));for(const q of P)await q.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');for(const q of P)await W(q,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',60000);
const keep_=()=>{window.keep=setInterval(()=>{if(!duel.coop)return;duel.coop.inv=9;if(!window.noVote&&towerRun.R.Q.length&&towerRun.R.S.k==='path')towerRun.choose(0);if(!window.kill)return;if(duel.coop.que)duel.coop.que.length=0;for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}},120)};await all(keep_);
const jump=async n=>{await a.evaluate(n=>{const c=duel.coop;c.ents.clear();c.ph='rest';c.wave=n-1;c.t=.1},n);for(const q of P)if(!q.isClosed()&&!q.left_)await W(q,n=>duel.coop.wave===n&&duel.coop.ph==='fight',15000,n)};
const pass=async()=>{await all(()=>{window.kill=1},P.filter(q=>!q.left_));for(const q of P)if(!q.left_)await W(q,()=>duel.coop.ph==='rest',15000);await all(()=>{window.kill=0},P.filter(q=>!q.left_))};

const T3=(f,x)=>Promise.all(P.map(q=>q.evaluate(f,x)));
await a.waitForTimeout(400);const sd=await all(()=>towerScene.T.sd);ok('三台的種子一樣',sd[0]>0&&sd[0]===sd[1]&&sd[1]===sd[2],sd);
await all(()=>{clearInterval(window.keep);window.keep=setInterval(()=>{if(!duel.coop)return;duel.coop.inv=9;for(const f of duel.mine()){f.cool=99}},60)});
const to=async(k,n)=>{await a.evaluate(([k,n])=>{let s=1;while((towerScene.T.sd=s,towerScene.sceneOf(n))!==k)s++},[k,n]);await jump(n);await a.waitForTimeout(700)};
await to('nem',18);const nm=await all(()=>duel.upFoes().filter(f=>f.sp_==='q').map(f=>f.nm+f.w+f.af+(f.max|0)).join());ok('宿敵三台一樣',nm[0]&&nm[0]===nm[1]&&nm[1]===nm[2],nm);
await all(()=>{const f=duel.mine().find(f=>f.sp_==='q');if(f)f.hp=f.max*.2});await a.waitForTimeout(700);const g=await all(()=>[duel.upFoes().some(f=>f.sp_==='q'),towerRun.R.ag].join());ok('宿敵逃走，三台都看不到、都拿到銀兩',g.every(x=>x.startsWith('false')&&+x.split(',')[1]>=15),g);
await to('mess',16);const br=await all(()=>duel.coop.br);ok('亂鬥三台都開',br.join()==='1,1,1',br);
await to('flag',14);const br2=await all(()=>duel.coop.br);ok('下一層亂鬥關掉',br2.join()==='0,0,0',br2);const pos=await all(()=>[towerScene.T.x,towerScene.T.y].join());ok('旗子位置一樣',pos[0]===pos[1]&&pos[1]===pos[2],pos);
await B.evaluate(()=>{window.k3=setInterval(()=>{const p=duel.s.p;p.x=towerScene.T.x;p.y=towerScene.T.y},20)});await a.evaluate(()=>{towerScene.T.pr=80});for(const q of P)await W(q,()=>towerScene.T.dn===1,15000);await B.evaluate(()=>clearInterval(window.k3));ok('隊友站旗子也算，三台都完成',true);
await B.evaluate(()=>{towerScene.join('k')});await a.waitForTimeout(700);const al=await all(()=>[...duel.coop.ents.values()].filter(f=>f.ally).map(f=>f.nm).join());ok('傭兵三台都看得到，名字對',al.every(x=>x==='盾衛'),al);
await to('fire',14);await W(c,()=>towerScene.T.z.length>0,9000);ok('天火的圈隊友也看得到',true);
await to('save',14);for(const q of P)await W(q,()=>[...duel.coop.ents.values()].filter(f=>f.ally&&f.state!=='dead').length===2,12000).catch(()=>{});const sv=await all(()=>[...duel.coop.ents.values()].filter(f=>f.ally&&f.state!=='dead').length);ok('被救的人只有一個，三台一致',sv.every(x=>x===2),sv);
return end()
})();
