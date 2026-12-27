const {GAME}=require('./_paths');
// 逐一驗證天賦、技能、絕技：node tests/classes.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));await p.goto(GAME);await p.waitForSelector('[data-a=solo]');
console.log(await p.evaluate(()=>{duel.manual(true);duel.SET.crs=0;duel.SET.df=0;const out=[];
 const setup=(K,foes)=>{duel.startSolo(K);const c=duel.coop,P=duel.s.p;c.wave=1;c.ph='fight';c.t=0;c.items.length=0;c.ents.clear();P.x=0;P.y=0;P.f=0;P.sp=3;c.cy=0;foes.forEach((q,i)=>{const f=duel.mkFoe(q[0],'t'+i,q[1],q[2]);f.f=Math.PI;f.cool=99;f.def=0;f.see=0;f.m={...f.m,def:0,perf:0,wind:99};f.hold=1;c.ents.set(f.id,f)});return[c,P,[...c.ents.values()]]};
 const run=(s,fn)=>{for(let i=0;i<s*100;i++){for(const f of duel.coop.ents.values()){f.cool=99;f.rkT=-1;f.rk=0;if(f.state==='emote'||f.state==='fear'){f.state='ready'}}const Q=duel.s.p,K0=[...duel.coop.ents.values()].map(f=>[f,f.x,f.y,f.f]);fn&&fn(i/100);duel.stepCoop(.01);if(Q.state==='cast'){for(const[f,x,y,a]of K0){f.x=x;f.y=y;f.f=a;f.vx=f.vy=0}i-=.75}}};
 const ok=(n,v,x='')=>out.push((v?'OK   ':'FAIL ')+n+' '+x);let c,P,F;
 [c,P,F]=setup('p',[['s',1.6,0],['s',3.4,.2]]);let x0=F[0].x;duel.skillBtn(0);run(.7);ok('斯巴達踢 踹飛',F[0].x-x0>1.5,(F[0].x-x0).toFixed(1)+'m 後面的人血 '+F[1].hp.toFixed(0)+'/'+F[1].max);ok('斯巴達踢 撞倒後面',F[1].hp<F[1].max);
 [c,P,F]=setup('p',[['s',2,0]]);duel.skillBtn(1);run(.45);F[0].x=P.x+1.3;F[0].y=P.y;F[0].state='strike';F[0].type='swing';F[0].adir='UL';F[0].t=.09;F[0].dur=.2;F[0].done=false;run(.1);ok('方陣推進 擋刀',P.hp===100&&P.ap===P.apm,'盾勢 '+P.gd);const h1=F[0].hp;run(1.5);ok('方陣推進 連刺',F[0].hp<h1);
 [c,P,F]=setup('p',[]);duel.skillBtn(2);run(.7);const f=duel.mkFoe('v','zz',1,0);f.m={...f.m,dmg:20};f.adir='UL';f.type='swing';f.f=Math.PI;c.ents.set('zz',f);duel.hitP(f);ok('死守 不會倒',P.state!=='dead'&&P.hp>=1,'hp '+P.hp);run(6.2);f.x=P.x+1;f.y=P.y;f.f=Math.PI;f.state='ready';P.state='ready';duel.hitP(f);ok('死守 結束後會倒',P.state==='dead');
 [c,P,F]=setup('o',[['s',5,0],['s',3.2,2.4]]);duel.skillBtn(0);run(.4);const y0=F[0].y;run(.6);ok('套馬索 甩人',Math.abs(F[0].y-y0)>1&&F[0].hp<F[0].max,(F[0].y-y0).toFixed(1)+'m 旁邊的人血 '+F[1].hp.toFixed(0));
 [c,P,F]=setup('o',[['s',6,0]]);duel.s.inp.d=1;duel.skillBtn(1);run(1.5);duel.s.inp.d=0;ok('馳射 邊跑邊射',F[0].hp<F[0].max&&Math.hypot(P.x,P.y)>3,'移動 '+Math.hypot(P.x,P.y).toFixed(1)+'m');
 [c,P,F]=setup('o',[['s',5,0],['k',-5,0]]);duel.skillBtn(2);let hh=F.map(f=>f.hp);run(9);ok('海東青 自動攻擊',F[0].hp<hh[0]||F[0].state==='dead','總傷害 '+(hh[0]+hh[1]-Math.max(0,F[0].hp)-Math.max(0,F[1].hp)).toFixed(0));
 [c,P,F]=setup('o',[]);duel.s.inp.sh=1;duel.s.inp.w=1;run(1);duel.s.inp.sh=duel.s.inp.w=0;ok('蒙古天賦 跑不耗體力、有衝勁',P.st>99&&P.mom>0,'體力 '+P.st.toFixed(0)+' 衝勁 '+P.mom);run(1.6);ok('衝勁會消失',!(P.mom>0));
 [c,P,F]=setup('z',[['w',1.4,0]]);F[0].hp=F[0].max=300;duel.aim(-35,-20);duel.atkBtn('swing');duel.s.inp.held=null;run(.7,()=>{if(!F[0].bl){F[0].x=1.4;F[0].y=0;F[0].state='ready'}});ok('豹戰士天賦 流血',!!F[0].bl);const hb=F[0].hp;run(1.5);ok('流血持續扣血',F[0].hp<hb,(hb-F[0].hp).toFixed(0)+' 點');
 [c,P,F]=setup('z',[['s',4,0]]);duel.skillBtn(0);run(.9);ok('猛撲',F[0].hp<F[0].max&&duel.dist(P,F[0])<2.5);
 [c,P,F]=setup('z',[['s',1.6,0]]);duel.skillBtn(1);run(.7);ok('剜割',!!F[0].bl||F[0].state==='dead');
 [c,P,F]=setup('z',[['s',3,0],['s',0,3],['s',-3,0],['s',0,-3],['s',3,3]]);duel.skillBtn(2);run(2.2);ok('豹神附身 五個都打到',F.every(f=>f.hp<f.max),F.map(f=>f.hp.toFixed(0)).join('/'));
 [c,P,F]=setup('u',[['s',4,0],['s',4,1]]);duel.skillBtn(0);run(1.1);ok('拖刀斬',F[0].hp<F[0].max&&F[1].hp<F[1].max,'氣勢 '+P.qi);
 [c,P,F]=setup('u',[]);P.sp=3;P.st=20;duel.skillBtn(1);run(1.2);ok('立戰旗',P.fl===1&&c.bans.length===1,'體力 '+P.st.toFixed(0));P.x=7;run(.1);ok('離開戰旗沒有加成',P.fl===0);run(9);ok('戰旗會消失',!c.bans.length);
 [c,P,F]=setup('u',[['s',3,0],['s',5,0],['s',7.5,.3],['s',0,4]]);duel.skillBtn(2);run(1.6);ok('青龍斬 貫穿直線，不打旁邊',F.slice(0,3).every(f=>f.hp<f.max)&&F[3].hp===F[3].max,F.map(f=>f.hp.toFixed(0)).join('/'));
 [c,P,F]=setup('u',[['G',1.5,0]]);F[0].hp=F[0].max=2000;for(let i=0;i<9;i++){duel.aim(-35,-20);P.st=100;duel.atkBtn('swing');duel.s.inp.held=null;run(1.2,()=>{F[0].x=P.x+1.5;F[0].y=P.y;F[0].state='ready';F[0].f=Math.PI})}ok('武將天賦 氣勢累積',P.qi===5,P.qi+' 層');F[0].adir='UL';F[0].type='swing';F[0].state='ready';P.state='ready';F[0].f=Math.PI;duel.hitP(F[0]);ok('挨打歸零',P.qi===0);
 duel.startSolo('s');ok('換回武士 狀態乾淨',!duel.s.p.gd&&!duel.s.p.qi&&!duel.coop.bans);return out.join('\n')}));await b.close()})()
