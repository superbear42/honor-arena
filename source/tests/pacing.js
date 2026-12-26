const {GAME}=require('./_paths');
/* 1.5.0 規則檢查：狂按格擋、分批進場、障礙物間距、道具刷新。node tests/pacing.js */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));await p.goto(GAME);await p.waitForSelector('[data-a=solo]');
console.log(await p.evaluate(()=>{duel.manual(true);const out=[],ok=(n,v,x='')=>out.push((v?'OK   ':'FAIL ')+n+' '+x),M=duel.MAP;
 for(const k of M.ALL){const L=M.M[k]?M.M[k].obs:M.X[k];let gap=9,cen=99,wall=99;L.forEach((a,i)=>{cen=Math.min(cen,Math.hypot(a.x,a.y)-a.r);wall=Math.min(wall,8.7*1.3-Math.hypot(a.x,a.y)-a.r);for(let j=0;j<i;j++)gap=Math.min(gap,Math.hypot(a.x-L[j].x,a.y-L[j].y)-a.r-L[j].r)});ok('障礙物間距 '+k,gap>=1.8&&cen>=2.6&&wall>=1.8,L.length+' 個 間距 '+gap.toFixed(1)+' 離中心 '+cen.toFixed(1)+' 離圍欄 '+wall.toFixed(1))}
 // 每隔 gap 秒按一次格擋，敵人每 2 秒砍一刀：彈開幾成
 const test=(gap,hold,N=30)=>{duel.SET.crs=0;duel.SET.map=4;duel.SET.df=1;duel.startSolo('s');const c=duel.coop,P=duel.s.p;c.wave=1;c.ph='fight';c.t=0;c.items.length=0;c.ents.clear();duel.ENV.E.props=[];duel.ENV.E.dropT=1e9;const f=duel.mkFoe('s','t0',1.5,0);f.w='kat';f.m={...f.m,def:0,perf:0};c.ents.set(f.id,f);let hit=0,s0=duel.s.stat?.perfect||0,q=0,hurt=0;const per=()=>window.PF||0;let n=0,par=0,t=0,nx=0,off=0,atk=0;
  while(n<N&&t<200){t+=.01;for(const o of c.ents.values()){o.cool=99;o.rk=0;if(['emote','fear','hop','roll'].includes(o.state))o.state='ready';o.po=0;o.brk=0;o.hp=o.max;o.st=100}P.x=0;P.y=0;P.f=0;c.cy=0;P.po=0;P.sp=1;f.x=1.5;f.y=0;if(P.state==='dead')break;P.hp=100;
   if(t>atk&&f.state==='ready'){atk=t+2+Math.random()*.3;Object.assign(f,{state:'wind',type:'swing',adir:'UL',t:0,dur:.75,done:false,hv:0,feintAt:0,f:Math.PI,t0k:t});n++;f._c=0}
   if(f.state==='recover'&&P.rip>0&&!f._c){f._c=1;par++}
   if(!hold){if(t>nx){nx=t+gap*(.9+Math.random()*.2);duel.s.inp.q=1;duel.blockBtn();off=t+gap*.6}if(t>off)duel.s.inp.q=0}else if(!duel.s.inp.q){duel.s.inp.q=1;duel.blockBtn()}
   const h=P.hp;duel.stepCoop(.01);if(P.hp<h-1)hurt++}
  return{n,par,hurt,st:Math.round(P.st)}};
 for(const g of[.2,.35,.5,.8,1.2]){const r=test(g);out.push('     每 '+g+' 秒按一次：'+r.n+' 刀彈開 '+r.par+'、中 '+r.hurt+'，體力剩 '+r.st)}
 {const r=test(0,1);ok('按住不放擋得住',r.hurt<=1,JSON.stringify(r))}
 // 分批進場
 for(const[md,wv]of[[0,3],[0,6],[1,3],[2,3],[3,8]]){duel.SET.crs=md;duel.SET.map=0;duel.startSolo('s');const c=duel.coop;c.wave=wv-1;c.ph='rest';c.t=.01;c.ents.clear();duel.stepCoop(.02);const a=duel.upFoes().length,q=c.que.length,L=[];let t=0;while(c.que.length&&t<120){t+=.02;duel.s.p.hp=100;c.inv=9;for(const f of c.ents.values()){f.cool=9;f.hp=f.max}const z=c.que.length;duel.stepCoop(.02);if(c.que.length<z)L.push(t.toFixed(0))}ok('分批 玩法'+md+' 第'+wv+'波',!c.que.length,'先 '+a+' 後 '+q+' 進場秒數 '+L.join(','))}
 // 殺光第一批：很快補上，不會直接過關
 duel.SET.crs=0;duel.startSolo('s');{const c=duel.coop;c.wave=3;c.ph='rest';c.t=.01;duel.stepCoop(.02);const n0=c.que.length;let t=0,rest=0;while(t<60&&c.ph!=='rest'){t+=.02;duel.s.p.hp=100;c.inv=9;if(Math.random()<.05)for(const f of duel.mine())duel.killFoe(f);duel.stepCoop(.02)}ok('清光才過關',c.ph==='rest'&&!c.que.length,n0+' 個排隊，'+t.toFixed(0)+' 秒過關，休息 '+c.t.toFixed(0))}
 // 物件刷新
 {duel.SET.crs=0;duel.startSolo('s');const c=duel.coop;c.wave=1;c.ph='fight';c.t=0;const E=duel.ENV.E;E.props=[];let n=0;const seen=new Set();for(let t=0;t<120;t+=.02){duel.s.p.hp=100;c.inv=9;for(const f of c.ents.values()){f.cool=9;f.hp=f.max}if(!duel.upFoes().length)c.ents.set('zz',duel.mkFoe('s','zz',5,5));duel.stepCoop(.02);for(const q of E.props)seen.add(q.id);E.props=[]}ok('物件刷新變慢',seen.size<=7,'兩分鐘補 '+seen.size+' 個')}
 return out.join('\n')}));await b.close()})()
