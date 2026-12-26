const {GAME,TMP}=require('./_paths'),path=require('path');
/* 爬塔的神兵：node tests/tower-arms.js arms（每把神兵、覺醒、淬鍊的效果）、flow（單人爬完、選單節奏）、net（三人同步）、shot（截圖） */
const {chromium}=require('playwright'),{PeerServer}=require('peer'),M=process.argv[2]||'arms',PORT=9100+(process.pid%400);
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
const setA=q=>q.evaluate(()=>{window.A=towerArms;
  window.arm=(id,w='',o={})=>{const K=A.ARM[id];const L=setup({},{bare:1,wp:K.b,at:[[1.5,0],[0,1.9]],...o});Object.assign(A.A,{id:'',w:'',n:0,tm:[],q:[],ck:[],lk:[],lt:0,hit:duel.s.clock,run:0,rt:-9,ds:0,ev:-9,hn:0,ckT:-9,py:-9,et:-9});A.A.mk.clear();A.A.st.clear();A.setArm(id);for(const k of w)A.wake(k);for(const f of L)f.m={...f.m,def:0};return L};
  window.tem=(id,o={})=>{const L=setup({},{bare:1,at:[[1.5,0],[0,1.9]],...o});Object.assign(A.A,{id:'',w:'',n:0,tm:[id],q:[],ck:[],lk:[],lt:0,hn:0,rt:-9,ds:0});for(const f of L)f.m={...f.m,def:0};return L};
  window.hit=(f,d='U')=>{f.state='recover';f.t=0;const r=slash(f,d);duel.s.p.state='ready';return r};window.lost=L=>L.map(f=>500-f.hp|0)});
if(M==='arms'){const q=await mk('單人');await solo(q);await setA(q);const T=async(n,f)=>{const v=await q.evaluate(f).catch(e=>String(e).slice(0,300));ok(n,v===true||v&&v.ok,v)};
await T('聽雷：彈刀存雷，下一刀放出去打兩個人',()=>{const[a,b]=arm('lei');parry(a);parry(a);const n=A.A.n;hit(a);return{ok:n===2&&A.A.n===0&&b.hp<500,n,l:lost([a,b])}});
await T('聽雷：沒彈刀就沒有雷',()=>{const[a,b]=arm('lei');hit(a);return b.hp===500});
await T('聽雷・連鎖打得比較多',()=>{const f=w=>{const[a,b]=arm('lei',w);A.A.n=1;hit(a);return 500-b.hp};return f('A')>f('')});
await T('聽雷・驚蟄',()=>{const[a,b]=arm('lei','B');A.A.n=3;parry(a);return b.hp<500&&A.A.n===0});
await T('鎮山：格擋存力，盾擊震飛',()=>{const[a,b]=arm('zsh','',{at:[[1.5,0],[3,.5]]});for(let i=0;i<3;i++){const p=duel.s.p;duel.coop.inv=0;p.st=60;p.state='block';p.perfect=false;p.f=0;a.state='strike';a.type='swing';a.adir='U';a.done=false;duel.hitP(a)}const n=A.A.n;const p=duel.s.p;p.state='strike';p.adir='T';p.type='thrust';p.st=60;towerArms.t.swing();return{ok:n>=2&&A.A.n===0&&b.hp<500&&b.kx>1,n,l:lost([a,b]),kx:b.kx}});
await T('燕雙飛：閃過之後影子補刀，沒閃過就沒有',()=>{const f=e=>{const[a]=arm('yan');if(e)towerArms.t.evaded();hit(a);const h=a.hp;run(.4);return h-a.hp};const x=f(1),y=f(0);return{ok:x>5&&x<60&&y<1,x,y}});
await T('燕雙飛・換位：繞到背後',()=>{const[a]=arm('yan','B');a.state='strike';a.f=Math.PI;towerArms.t.evaded();const p=duel.s.p;return{ok:p.x>2&&Math.abs(p.f)>2.5,x:p.x,f:p.f}});
await T('斷嶽：第三下炸開旁邊的人',()=>{const[a,b]=arm('duan','',{at:[[1.5,0],[2.4,1]]});const r=[];for(let i=0;i<3;i++){a.x=1.5;a.y=0;hit(a);r.push(500-b.hp|0);run(.4)}return{ok:r[0]===0&&r[1]===0&&r[2]>20,r}});
await T('斷嶽・借山：撞牆留裂縫',()=>{const[a]=arm('duan','B',{at:[[7.6,0]]});duel.ENV.knock(a,0,1.6,'me');a.kb='me';run(.6);return{ok:A.A.ck.length>=1,n:A.A.ck.length}});
await T('龍膽：槍尖比貼身痛',()=>{const f=x=>{const[a]=arm('long','',{at:[[x,0]]});hit(a,'T');return 500-a.hp};const x=f(2.4),y=f(1.1);return{ok:x>y*1.9,x,y}});
await T('龍膽・穿雲',()=>{const[a,b]=arm('long','A',{at:[[2.2,0],[4,0]]});hit(a,'T');return b.hp<500});
await T('連星：三箭三星，近身引爆，最多三顆',()=>{const[a]=arm('xing');const p=duel.s.p;for(let i=0;i<4;i++){p.shotHit=1;a.state='recover';towerRun.t.hitFoe(a,'T',1)}p.shotHit=0;const n=A.A.st.get(a.id),h=a.hp;hit(a);return{ok:n===3&&!A.A.st.get(a.id)&&h-a.hp>25,n,d:h-a.hp}});
await T('連星・流星',()=>{const[a,b]=arm('xing','A');A.A.st.set(a.id,2);a.mine=duel.s.clock;duel.killFoe(a);return A.A.st.get(b.id)===2});
await T('飲血：砍流血的人回血，太久沒砍會掉血',()=>{const[a]=arm('yin');const p=duel.s.p;hit(a);p.hp=50;hit(a);const h=p.hp;for(let i=0;i<60*9;i++){duel.coop.inv=0;a.state='recover';a.t=0;a.cool=99;a.x=6;duel.stepCoop(1/60)}return{ok:h>52&&p.hp<h-1&&p.hp>=25,h,e:p.hp}});
await T('飲血・收魂',()=>{const[a]=arm('yin','B');const p=duel.s.p;p.sp=0;a.rb=1;a.rbL=4;a.mine=duel.s.clock;duel.killFoe(a);return p.sp>=1});
await T('歸鞘：當下打折，收刀後總傷害比較高',()=>{const f=on=>{const[a]=arm('gui');if(!on)A.A.id='';hit(a);const h=500-a.hp;if(on){const p=duel.s.p;const m=A.A.mk.get(a.id);p.state='block';p.t=.4;duel.s.inp.q=true;duel.stepCoop(1/60);duel.s.inp.q=false;return[h,500-a.hp,m]}return[h]};const x=f(1),y=f(0);return{ok:x[0]<y[0]&&x[1]>y[0],x,y}});
await T('同命鎖：打一個，另一個也受傷',()=>{const[a,b]=arm('suo','',{at:[[1.5,0],[2.5,1]]});hit(a,'T');const n=A.A.lk.length,h=b.hp;hit(a);return{ok:n===2&&b.hp<h,n,d:h-b.hp}});
await T('同命鎖・殉葬',()=>{const[a,b]=arm('suo','B');A.A.lk=[a.id,b.id];A.A.lt=5;duel.killFoe(a);return b.po>60||b.brk>0});
await T('不動：八下一圈震波，挨打歸零',()=>{const[a,b]=arm('bud');for(let i=0;i<7;i++)hit(a);const n=A.A.n,h=b.hp;hit(a);const w=b.hp<h;hit(a);duel.coop.inv=0;towerArms.t.take(5,0,'');return{ok:n===7&&w&&A.A.n===0,n,w}});
await T('放下神兵就沒有效果，下一層開打會回到手上',()=>{const[a]=arm('lei');duel.wield('axe');parry(a);const n=A.A.n;towerRun.t.phase('fight');return n===0&&duel.s.p.w==='kat'});
await T('雙覺醒',()=>{arm('lei','AB');return A.A.w==='AB'});
await T('迴響',()=>{const[a]=tem('hui');for(let i=0;i<4;i++)hit(a);const h=a.hp;run(.4);return h-a.hp>4});
await T('倒鉤：拉過來，BOSS 拉不動',()=>{const[a]=tem('gou',{at:[[2.1,0]]});hit(a);run(.3);const[c]=tem('gou',{at:[[2.1,0]],k:'B',w:20});const x=c.x;hit(c);run(.05);return{ok:a.x<2,a:a.x,c:[x,c.x]}});
await T('裂地',()=>{const[a,b]=tem('lie',{at:[[1.5,0],[4.2,0]]});const p=duel.s.p;p.state='strike';p.adir='T';p.type='thrust';towerArms.t.swing();return b.hp<500});
await T('共鳴',()=>{const[a,b]=tem('gon');a.state='strike';a.type='swing';towerArms.t.clash(a);return b.hp<500&&b.po>0});
await T('貪刃',()=>{const[a]=tem('tan');const g=towerRun.R.ag|0;a.brk=1;a.state='stag';slash(a);return{ok:(towerRun.R.ag|0)===g+6,g:towerRun.R.ag}});
await T('碎甲',()=>{const[a,b]=tem('sui',{bare:0,at:[[1.5,0],[2.4,1]]});for(const k in a.arm)a.arm[k]=1;hit(a);return b.hp<500});
await T('收割：普通敵人直接倒，BOSS 不會',()=>{const[a]=tem('sho');a.hp=a.max*.17+25;let n=0;while(a.hp>a.max*.17&&n++<9)hit(a);hit(a);const[c]=tem('sho',{k:'B',w:20});c.hp=c.max*.15;hit(c);return{ok:a.state==='dead'&&c.state!=='dead',a:a.hp,c:c.hp}});
await T('借風：跑起來後起手會飛撲',()=>{const[a]=tem('jie',{at:[[5,0]]});const p=duel.s.p;A.A.rt=duel.s.clock;p.tg=a.id;p.st=60;p.state='ready';towerArms.t.startAtk('swing');towerArms.t.set(p,'strike',.3);p.f=0;const x=p.x;run(.16);return{ok:p.x>x+1,x:p.x}});
await T('傷害推力都不影響隊友和自己',()=>{const p=duel.s.p;const[a]=arm('duan','A');p.hp=100;duel.coop.inv=0;for(let i=0;i<3;i++){A.A.ckT=-9;hit(a)}return p.hp===100});
await T('其他模式不受影響',()=>{const[a,b]=arm('lei');A.A.n=3;duel.coop.md=0;hit(a);const r=b.hp===500&&!A.active();duel.coop.md=4;return r});
await T('亂傳的神兵資料會被擋掉',()=>{const g=v=>{const o=towerArms.t.readCoop('zz',{me:{x:0,y:0,ar:v}},{});return o&&o.me.ar};return !g([99,1,1])&&!g('x')&&!g(null)});
return end()}
if(M==='flow'){const q=await mk('單人');await solo(q);await setA(q);
const r=await q.evaluate(()=>{duel.V3.render=()=>true;const c=duel.coop,R=()=>towerRun.R,seen=[],big=[];let bad=0,last='';for(let n=0;n<40000&&!c.over;n++){duel.s.p.hp=100;c.inv=9;duel.frame(1/30);const D=R().Q[0];if(D){const k=R().S.k,t=c.wave+k;if(t!==last&&(k==='arms'||k==='forge')){seen.push(t);last=t}for(const o of D.o)if((o.d||'').length>24)big.push(o.n);const L=D.o.map((o,i)=>o.no?-1:i).filter(i=>i>=0);towerRun.choose(k==='path'?0:k==='arms'?(c.wave>=30?2:0):L[Math.random()*L.length|0])}if(c.ph==='fight'&&c.t<-1)for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}}return{over:c.over,seen,big,w:c.wave,id:A.A.id,aw:A.A.w,tm:A.A.tm}});
ok('爬完五十層',r.over==='win',r);ok('神兵在 3、13、23、33、43 層，淬鍊在打倒 BOSS 後',r.seen.join()==='3arms,10forge,13arms,20forge,23arms,30forge,33arms,40forge,43arms',r.seen);ok('有拿到神兵、覺醒',!!r.id&&r.tm.length<=2,[r.id,r.aw,r.tm]);
const s=await q.evaluate(()=>{duel.SET.tower=50;duel.SET.tfl=21;duel.startSolo('s');const o=[];for(let i=0;i<9&&(towerRun.R.Q.length||i<3);i++){for(let k=0;k<20;k++)duel.frame(1/30);if(towerRun.R.Q[0]){o.push(towerRun.R.Q[0].t);towerRun.choose(0)}}for(let k=0;k<400;k++){duel.s.p.hp=100;duel.coop.inv=9;duel.frame(1/30)}return{o,ph:duel.coop.ph,w:duel.coop.wave}});ok('從 21 樓開始也會拿到神兵，然後開打',s.o.includes('選一把神兵')&&s.ph==='fight'&&s.w===21,s);
const d=await q.evaluate(()=>{duel.wield('ham');let n=0;for(let i=0;i<60;i++){A.A.id='';if(A.newDlg().o.slice(0,3).some(o=>o.n==='斷嶽'))n++}const m=[];for(let i=0;i<80;i++)for(const o of A.newDlg().o)m.push(o.n);return{n,lk:m.includes('飲血')}});ok('三把裡一定有手上那種武器；沒解鎖的不會出現',d.n===60&&!d.lk,d);
return end()}
if(M==='shot'){const q=await mk('單人');await solo(q);await setA(q);const S=n=>q.screenshot({path:TMP+'/arms-'+n+'.png'});
await q.evaluate(()=>{setup({zhen:1});duel.coop.ph='rest';duel.coop.wave=3;towerRun.open('arms');for(let i=0;i<20;i++)duel.frame(1/30)});await S('pick');
await q.evaluate(()=>{towerRun.choose(0);A.wake('A');const R=towerRun.R;R.Q=[A.wakeDlg()];R.S={k:'arms',q:99};for(let i=0;i<6;i++)duel.frame(1/30)});await S('wake');
await q.evaluate(()=>{const L=arm('lei','A',{at:[[1.9,.2],[3.2,1.6],[3.4,-1.4]]});towerRun.R.cards={zhen:1,huiq:1};A.A.tm=['hui','gou'];for(let i=0;i<8;i++)duel.frame(1/30);A.A.n=3;for(let i=0;i<2;i++)duel.frame(1/30);hit(L[0]);duel.frame(1/60);duel.frame(1/60)});await S('bolt');
await q.evaluate(()=>{const L=arm('duan','',{at:[[1.9,.2],[3.2,1.6],[3.4,-1.4]]});A.A.ck=[{x:1.5,y:1,t:9,i:1},{x:2.5,y:-1,t:9,i:2}];A.A.lk=[L[0].id,L[1].id];A.A.lt=5;A.A.st.set(L[2].id,3);A.A.mk.set(L[1].id,90);for(let i=0;i<8;i++)duel.frame(1/30)});await S('crack');console.log(TMP);return end()}
/* ---------- 三人 ---------- */
const P=await Promise.all(['甲','乙','丙'].map(mk)),[a,B,c]=P,W=(q,f,t=30000,x=null)=>q.waitForFunction(f,x,{timeout:t}),all=(f,L=P)=>Promise.all(L.map(q=>q.evaluate(f)));
await all(()=>{duel.SET.pix=0;duel.fit()});await all(()=>{duel.V3.render=()=>true});await a.evaluate(()=>{duel.SET.tower=0;duel.SET.tfl=1});for(const q of P)await q.click('[data-a=net]');await a.fill('#nick','甲');await a.click('[data-a=host]');await W(a,()=>!!(duel.coop&&duel.coop.box));const code=await a.evaluate(()=>duel.net.code);
for(const[i,q]of[B,c].entries()){await q.fill('#nick','乙丙'[i]);await q.fill('#code',code);await q.press('#code','Enter');await W(q,()=>!!(duel.coop&&duel.coop.box))}
await a.evaluate(()=>duel.act('mode:4'));for(const q of P)await q.evaluate(()=>duel.act('ready'));await a.waitForSelector('[data-a=start]:not(:disabled)');await a.click('[data-a=start]');for(const q of P)await W(q,()=>duel.coop&&!duel.coop.box&&duel.coop.ph==='fight',60000);
const keep_=()=>{window.keep=setInterval(()=>{if(!duel.coop)return;duel.coop.inv=9;if(!window.noVote&&towerRun.R.Q.length&&towerRun.R.S.k==='path')towerRun.choose(0);if(!window.kill)return;if(duel.coop.que)duel.coop.que.length=0;for(const f of duel.mine()){f.state='dead';f.hp=0;f.t=0}},120)};await all(keep_);
const jump=async n=>{await a.evaluate(n=>{const c=duel.coop;c.ents.clear();c.ph='rest';c.wave=n-1;c.t=.1},n);for(const q of P)if(!q.isClosed()&&!q.left_)await W(q,n=>duel.coop.wave===n&&duel.coop.ph==='fight',15000,n)};
const pass=async()=>{await all(()=>{window.kill=1},P.filter(q=>!q.left_));for(const q of P)if(!q.left_)await W(q,()=>duel.coop.ph==='rest',15000);await all(()=>{window.kill=0},P.filter(q=>!q.left_))};
await jump(3);await pass();for(const q of P)await W(q,()=>towerRun.R.S.k==='arms'&&towerRun.R.Q.length===1,8000);ok('第 3 層：三個人各自選神兵',true);
await a.evaluate(()=>towerArms.setArm('lei'));await B.evaluate(()=>towerArms.setArm('duan'));await c.evaluate(()=>towerArms.setArm('xing'));await all(()=>{towerRun.R.Q.length=0;towerRun.R.done=towerRun.R.q});for(const q of P)await W(q,()=>duel.coop.wave===4&&duel.coop.ph==='fight',20000);await a.waitForTimeout(600);
const v=await all(()=>[...duel.net.peers].filter(([id])=>id!==duel.net.me).map(([,s])=>s.name+(s.g.me.ar||{}).id+(s.g.me.ar||{}).on).sort().join());ok('看得到隊友的神兵',v[0]==='丙xing1,乙duan1'&&v[1]==='丙xing1,甲lei1'&&v[2]==='乙duan1,甲lei1',v);
/* 打不是自己負責的敵人，三台血量要一致 */
await all(()=>{clearInterval(window.keep);window.keep=setInterval(()=>{duel.coop.inv=9;for(const f of duel.mine()){f.cool=99;f.state='ready';f.hv=0}},30)});
const id=await a.evaluate(()=>{const f=duel.upFoes().find(f=>f.owner!==duel.net.me);if(!f)return'';window.h0=f.hp;towerArms.zap(f,8,10);return f.id});await a.waitForTimeout(900);const hs=await all(`(()=>{const f=duel.coop.ents.get(${JSON.stringify(id)});return f?[f.hp|0,f.max|0]:null})()`);ok('別人負責的敵人也會受傷，三台一致',id&&hs.every(x=>x&&x[0]<x[1]&&Math.abs(x[0]-hs[0][0])<2),{id,hs});
const errs=er.length;await a.evaluate(()=>{const f=duel.upFoes()[0];for(const t of['s','b','l','c'])towerArms.fx(t,f.x,f.y,f.x,f.y,'#8ad4ff');duel.net.send({k:'ta',t:{},x:'z',c:9})});await a.waitForTimeout(500);ok('特效送給隊友不出錯',er.length===errs,er);
return end()
})();
