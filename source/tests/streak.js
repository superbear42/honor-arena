/* 連戰奪刃：node tests/streak.js（規則）、node tests/streak.js sim [場數]（機器人看難度曲線） */
const {GAME,TMP}=require('./_paths');const {chromium}=require('playwright');let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
/* 機器人：技巧 sk 0–1；habit 是固定打法（dir 只砍左上、blk 一直擋）；n 指定只打第幾場，0 是整輪 */
const bot=([K,sk,R,n,habit])=>{duel.manual(true);duel.SET.df=1;duel.SET.crs=4;const V=[[0,-40],[-35,-20],[35,-20],[-25,30],[25,30]],out=[];let nan=0;
  for(let r=0;r<R;r++){duel.startSolo(K);const c=duel.coop,s=duel.s,q=s.inp,P=s.p;let t=0,nx=0,qo=0,dec=null,hp=0,low=[];
    if(n){const S=duel.STK.S;if(habit&&habit!=='fix')Object.assign(duel.STK.H,{t:60,att:40,top:'UL',share:habit==='dir'?.9:.1,blk:habit==='blk'?30:0});c.wave=n-1;c.t=.01;duel.STK.plan(n)}
    while(!c.over&&t<900&&!(n&&(c.ph==='rest'&&c.wave>=n))){t+=.01;if(c.ph==='fight')hp=s.p.hp;const P=s.p,T=c.threat,L=duel.upFoes()[0],D=L?duel.dist(L,P):9,G=duel.WPN[P.w].rng,re=1.9+Math.max(0,duel.WPN[P.w].reach||0)*.6;if(!(P.hp<999)||L&&!(L.hp<999&&L.x<99))nan++;
      if(L){c.lock=L.id;c.cy=duel.ang(P,L)}q.w=D>(G?5.5:re)?1:0;q.s=P.st<25&&D<3.2||G&&D<3.4?1:0;if(q.s)q.w=0;if(!(P.state==='wind'&&P.shot&&G&&G.dr&&P.t<G.dr))q.held=null;
      if(T&&!T.hv&&T._w!==T.t0k){T._w=T.t0k;T._p=t+T.m.wind-.03+(T.type==='shot'?duel.dist(T,P)/13.5-.05:0)+(Math.random()-.5)*.3*(1.25-sk)}
      if(T&&dec!==T.id+T.t0k){const l=T.hv?T.dur-T.t:T._p-t+.12;if(l<.13||T.hv&&l<.27){dec=T.id+T.t0k;const x=Math.random();if(x<sk){if(T.hv||duel.off(P,T)>1.9){q.a=1;q.w=0;duel.dodgeBtn();q.a=0}else{if(x>=sk*.45)P.lastQ=s.clock;q.q=1;duel.blockBtn();qo=t+.35}}}}
      if(q.q&&t>qo)q.q=0;
      if(!q.q&&!T&&t>nx&&D<(G?8.5:re+.4)&&P.st>28||P.rip>.2&&t>nx-.4){nx=t+.5+Math.random()*.6*(1.3-sk);duel.aim(...(habit==='dir'||habit==='fix'?V[1]:V[Math.random()*5|0]));duel.atkBtn(G?(D<2?'thrust':'swing'):Math.random()<(habit==='dir'||habit==='fix'?0:.2)?'thrust':'swing');if(!G)q.held=null}
      if(!T&&D<2.6&&Math.random()<.004*(1+sk))duel.skillBtn(Math.random()*3|0);duel.stepCoop(.01)}
    out.push({w:c.over==='win'||n&&c.over!=='lose'?1:0,wave:c.wave,hp:c.over==='lose'?0:hp,t})}
  const av=k=>+(out.reduce((a,o)=>a+o[k],0)/R).toFixed(2);return{勝率:av('w'),到第幾場:av('wave'),剩血:av('hp'),秒:av('t'),nan,各輪:n?undefined:out.map(o=>o.wave+(o.w?'W':'')).join()}};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1280,height:720}}),er=[];p.on('pageerror',e=>er.push(e.stack.slice(0,400)));await p.goto(GAME);await p.waitForSelector('[data-a=solo]');
const E=(f,a)=>p.evaluate(f,a);
if(process.argv[2]==='sim'){const R=+process.argv[3]||6,only=process.argv[4];await E(()=>{duel.V3.render=()=>true});if(only!=='n')for(const sk of[.35,.65,.9])console.log('整輪 技巧',sk,JSON.stringify(await E(bot,['s',sk,R,0,''])));if(only!=='run')for(const n of[1,4,8,11])console.log('只打第',n,'場 技巧 .65',JSON.stringify(await E(bot,['s',.65,R*4,n,''])));
  if(only!=='run')for(const h of['fix','dir'])console.log('只砍左上，第 8 場',h==='dir'?'被研究過':'還沒被研究',JSON.stringify(await E(bot,['s',.65,R*4,8,h])));console.log('錯誤',er);await b.close();process.exit(er.length?1:0)}
await E(()=>{duel.manual(true);const r=duel.V3.render;duel.V3.render=(...a)=>window.show?r(...a):true;window.run=t=>{for(let i=0;i<t*60;i++)duel.frame(1/60)};window.shot=()=>{window.show=1;for(let i=0;i<3;i++)duel.frame(1/60);window.show=0}});
const shot=async n=>{await E(()=>shot());await p.screenshot({path:TMP+'/streak-'+n+'.png'})};
await E(()=>{duel.act('solo');run(.5);duel.act('pn:rule')});ok('單人規則裡有連戰奪刃',await p.locator('.modes button',{hasText:'連戰奪刃'}).count()===1);await p.locator('.modes button',{hasText:'連戰奪刃'}).click();await shot('rule');
await E(()=>{duel.SET.stk=0;duel.act('go');run(5.2)});let q=await E(()=>({md:duel.coop.md,n:duel.upFoes().length,it:duel.coop.items.length,f:duel.upFoes()[0]&&{nm:duel.upFoes()[0].nm,w:duel.upFoes()[0].w},w:duel.s.p.w}));ok('一對一、地上沒有武器',q.md===5&&q.n===1&&!q.it,JSON.stringify(q));await shot('fight1');
const foes=[],see=[];let good=true,D0=null,D1=null;
for(let n=1;n<=12;n++){const r=await E(n=>{const f=duel.upFoes()[0],c=duel.coop,d=duel.STK.df(),o={wave:c.wave,cnt:duel.upFoes().length,nm:f.nm,w:f.w,max:f.max,dmg:f.m.dmg,see:d.see,read:d.read,kn:duel.STK.S.kn.map(k=>k.n)};
    // 固定習慣：只砍左上、常格擋
    Object.assign(duel.STK.H,{t:60,att:50,share:.9,top:'UL',dirs:{UL:45,U:5},blk:30});duel.s.p.hp=60;duel.killFoe(f);run(.3);o.ph=c.ph;o.over=c.over;return o},n);foes.push(r.nm+'/'+r.w);see.push(r.read);if(r.cnt!==1||r.wave!==n)good=false;if(n===1)D0=r;D1=r;
  if(n<12){const a=await E(()=>{run(1.2);return{w:duel.s.p.w,hp:duel.s.p.hp,got:duel.STK.S.got.slice()}});if(a.w!==r.w||!a.got.includes(r.w)||a.hp<100&&a.hp<=60){good=false;console.log('沒拿到',r,a)}
    if(n===3){await E(()=>run(1.5));await shot('rest');const w=await E(()=>duel.s.p.w);await p.mouse.move(600,300);await p.mouse.wheel(0,100);const w2=await E(()=>duel.s.p.w);await p.keyboard.press('Digit1');const w3=await E(()=>duel.s.p.w);ok('場間滾輪和數字鍵換武器',w2!==w&&w3==='kat',[w,w2,w3].join())}
    if(n===8){await E(()=>run(1.5));await shot('rest8')}
    await p.keyboard.press('Enter');await E(()=>run(1.6));if(n===3){const w=await E(()=>duel.s.p.w);await p.mouse.wheel(0,100);ok('開打後不能換',await E(()=>duel.s.p.w)===w)}if([1,5,8,11].includes(n))await shot('fight'+(n+1))}}
ok('十二場都是一對一，每場都拿到對手武器',good,foes.join(' '));ok('越後面越會看穿騙招',see.every((v,i)=>!i||v>=see[i-1]-1e-9)&&see[11]>see[0]+.5,see.map(v=>v.toFixed(2)).join());ok('對手研究出習慣，越來越多項',D0.kn.length===0&&D1.kn.length>=2,D1.kn.join('、'));
q=await E(()=>{run(3);return{o:duel.coop.over,t:document.querySelector('.res h2').textContent,p:document.querySelector('.res p').textContent,s:duel.SET.stk}});ok('打完十二場獲勝並存紀錄',q.o==='win'&&q.s===12&&q.t==='百兵之主',q.t+'｜'+q.p);await shot('win');
q=await E(()=>{duel.act('again');run(5.2);const same=['s','k','v'].map(()=>0);const f=duel.upFoes()[0];duel.s.p.hp=1;duel.coop.inv=0;duel.take(50,0,f.id);run(3.5);return{o:duel.coop.over,t:document.querySelector('.res h2').textContent,p:document.querySelector('.res p').textContent}});ok('輸了顯示敗給誰',q.o==='lose'&&/敗給/.test(q.p),q.t+'｜'+q.p);
q=await E(()=>{duel.act('lobby');run(.5);duel.act('mode:0');duel.act('go');run(5.2);return{md:duel.coop.md,n:duel.upFoes().length}});ok('回到闖關照常',q.md===0&&q.n===1,JSON.stringify(q));
ok('沒有錯誤',!er.length,er.slice(0,2));console.log(bad?'有 '+bad+' 項沒過':'全部通過');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,600));process.exit(1)});
