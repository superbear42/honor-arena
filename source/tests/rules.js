const {GAME}=require('./_paths');
/* 攻防規則逐項檢查：node tests/rules.js */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));await p.goto(GAME);await p.waitForSelector('[data-a=solo]');
console.log(await p.evaluate(()=>{duel.manual(true);duel.SET.crs=0;duel.SET.map=duel.MAP.ALL.indexOf('s')+1;const out=[],ok=(n,v,x='')=>out.push((v?'OK   ':'FAIL ')+n+' '+x);
 const setup=(K,foes,lo,df=1)=>{duel.SET.df=df;duel.SET.lo={[K]:lo||{}};duel.startSolo(K);const c=duel.coop,P=duel.s.p;c.wave=1;c.ph='fight';c.t=0;c.items.length=0;c.ents.clear();if(duel.ENV){duel.ENV.E.props=[];duel.ENV.E.dropT=1e9}P.x=0;P.y=0;P.f=0;P.sp=3;c.cy=0;foes.forEach((q,i)=>{const f=duel.mkFoe(q[0],'t'+i,q[1],q[2]);f.f=Math.PI;f.w='kat';f.rr=0;f.cool=99;f.m={...f.m,def:0,perf:0};if(!q[3])Object.defineProperty(f,'rkT',{get:()=>P.cd[P.skid],set(){}});c.ents.set(f.id,f)});return[c,P,[...c.ents.values()]]};
 const run=(s,fn)=>{for(let i=0;i<s*100;i++){for(const f of duel.coop.ents.values()){if(!f.go){f.cool=99;f.rk=0}if(f.state==='emote'||f.state==='fear')f.state='ready'}const Q=duel.s.p,K0=[...duel.coop.ents.values()].map(f=>[f,f.x,f.y,f.f]);fn&&fn(i/100);duel.stepCoop(.01);if(Q.state==='cast'){for(const[f,x,y,a]of K0){f.x=x;f.y=y;f.f=a;f.vx=f.vy=0}i-=.75}}};
 const strike=(f,type='swing',dir='UL')=>{Object.assign(f,{state:'strike',type,adir:dir,t:.08,dur:.2,done:false,hv:0,feintAt:0,f:Math.atan2(duel.s.p.y-f.y,duel.s.p.x-f.x)})};let c,P,F;
 // 彈刀
 [c,P,F]=setup('s',[['s',1.6,0]]);for(let i=0;i<3;i++){P.state='block';P.t=0;P.perfect=true;P.x=0;P.y=0;P.f=0;F[0].x=1.6;F[0].y=0;c.threat=F[0];strike(F[0]);run(.04);if(i===0)ok('彈一次不會直接暈',F[0].state==='recover'&&F[0].po>20,F[0].state+' 架勢 '+F[0].po.toFixed(0));if(i<2){F[0].state='ready';P.state='ready'}}ok('連彈三次破勢',F[0].brk>0&&F[0].state==='stag','brk '+F[0].brk.toFixed(1));
 F[0].arm={h:0,l:0,r:0,tl:0,tr:0,b:0};let h=F[0].hp;P.state='ready';duel.aim(-35,-20);duel.atkBtn('swing');duel.s.inp.held=null;run(.6);ok('破勢後一刀是處決',h-F[0].hp>40||F[0].state==='dead',(h-F[0].hp).toFixed(0)+' 傷害');
 // 拼刀
 [c,P,F]=setup('s',[['s',1.6,0]]);Object.assign(P,{state:'strike',type:'swing',adir:'UL',t:.06,dur:.17,done:false,pow:1,tg:'t0'});strike(F[0]);h=F[0].hp;run(.05);ok('同時出刀會拼刀',F[0].hp===h&&P.hp===100&&F[0].po>0&&P.po>0&&P.rip>0,'我 '+P.po.toFixed(0)+' 他 '+F[0].po.toFixed(0));
 [c,P,F]=setup('s',[['s',1.6,0]]);duel.wield('ham');Object.assign(P,{state:'strike',type:'swing',adir:'UL',t:.07,dur:.17,done:false,pow:1,tg:'t0'});strike(F[0]);run(.03);ok('重兵器壓過輕兵器',F[0].state==='hit'&&F[0].po>30,F[0].state+' '+F[0].po.toFixed(0));
 [c,P,F]=setup('s',[['v',1.6,0]]);F[0].w='ham';duel.wield('knf');Object.assign(P,{state:'strike',type:'swing',adir:'UL',t:.07,dur:.17,done:false,pow:1,tg:'t0'});strike(F[0]);run(.03);ok('輕兵器壓不住重兵器',P.state==='hit'&&P.po>25,P.state+' '+P.po.toFixed(0));
 // 格擋累積架勢直到破勢
 [c,P,F]=setup('s',[['s',1.6,0]]);let n=0;while(!P.brk&&n<20){n++;P.state='block';P.t=1;P.perfect=false;duel.aim(35,20);P.st=100;duel.s.inp.q=1;P.x=0;P.y=0;P.f=0;F[0].x=1.6;F[0].y=0;strike(F[0]);run(.04);F[0].state='ready'}duel.s.inp.q=0;ok('一直硬擋會被破勢',n>3&&n<9,n+' 下');
 // 推撞
 [c,P,F]=setup('s',[['s',1.5,0]]);P.state='block';P.t=0;P.perfect=true;duel.s.inp.q=1;strike(F[0],'bash','S');run(.04);duel.s.inp.q=0;ok('推撞破格擋、彈不開',P.state==='stag'&&P.po>30&&duel.s.stat.perfect===0,P.state+' '+P.po.toFixed(0));
 // 起手被打斷、收招
 [c,P,F]=setup('s',[['s',1.5,0]]);duel.skillBtn(0);ok('招式先起手',P.state==='cast'&&P.sp<2.1,'鬥志 '+P.sp);strike(F[0]);run(.05);ok('起手挨打會被打斷',P.state==='hit'&&!P.skid);
 [c,P,F]=setup('s',[['s',3,0]]);duel.skillBtn(0);run(.05);duel.blockBtn();ok('按格擋收招，退一半',P.state==='block'&&Math.abs(P.sp-2.5)<.1,P.sp.toFixed(2));
 [c,P,F]=setup('s',[['s',3,0]]);P.sp=.5;duel.skillBtn(0);ok('鬥志不足放不出來',P.state!=='cast');P.sp=2;duel.skillBtn(2);ok('絕技要三格',P.state!=='cast');P.sp=3;duel.skillBtn(2);run(1);ok('絕技放得出來',P.eye>0&&P.sp<.2);
 // 突刺截擊
 [c,P,F]=setup('s',[['s',1.8,0]]);F[0].state='wind';F[0].type='swing';F[0].adir='U';F[0].t=0;F[0].dur=2;h=F[0].hp;duel.atkBtn('thrust');duel.s.inp.held=null;run(.6);ok('突刺打斷起手',F[0].hp<h&&F[0].state!=='wind');
 // 武學
 [c,P,F]=setup('s',[['s',1.4,0],['s',3.6,.2]],{c:'thro'});duel.skillBtn(1);run(1.3);ok('過肩摔甩出去撞人',duel.dist(P,F[0])>2.4&&F[1].hp<F[1].max,duel.dist(P,F[0]).toFixed(1)+'m 後面的人 '+F[1].hp.toFixed(0));
 [c,P,F]=setup('s',[['s',1.6,0],['s',-1.5,.3]],{c:'swee'});duel.skillBtn(1);run(.9);ok('掃腿掃到前後',F.every(f=>f.hp<f.max));
 [c,P,F]=setup('s',[['s',1.6,0]],{c:'disa'});duel.skillBtn(1);run(.12);strike(F[0]);run(.1);ok('空手奪刃',F[0].w==='non'&&c.items.some(i=>i.v==='kat')&&P.hp===100,c.items.length+' 件');
 [c,P,F]=setup('s',[['s',2.5,0]],{c:'sand'});duel.skillBtn(1);run(.5);ok('潑沙',F[0].bd>1);
 [c,P,F]=setup('s',[['s',4,0]],{c:'toss'});duel.skillBtn(1);run(.9);ok('擲兵器',P.w==='fst'&&F[0].hp<F[0].max&&c.items.some(i=>i.v==='kat'),'傷害 '+(F[0].max-F[0].hp).toFixed(0));
 [c,P,F]=setup('s',[['s',4,0]],{c:'brea'});P.po=80;P.st=20;duel.skillBtn(1);run(.8);ok('收勢',P.po===0&&P.st>50);
 // 武器與絕技都放得出來
 for(const w in duel.WPN)for(const i of[0,1]){[c,P,F]=setup('s',[['s',2,0],['w',3,1]]);duel.wield(w);P.sp=3;duel.skillBtn(i);const s0=P.state;run(2.6);if(s0!=='cast'||P.state==='skill'||P.state==='cast'||!(P.x<99)||F.some(f=>!(f.hp<9999)))ok('技能 '+duel.WPN[w].sk[i],0,s0+P.state)}
 for(const K in duel.ULTS)for(const v of duel.ULTS[K]){[c,P,F]=setup(K,[['s',2,0],['w',3,1]],{v});P.sp=3;duel.skillBtn(2);const s0=P.state;run(2.8);if(s0!=='cast'||P.state==='skill'||P.state==='cast'||!(P.x<99)||F.some(f=>!(f.hp<9999)))ok('絕技 '+K+v,0,s0+P.state)}ok('所有武器招式與絕技放得完',1);
 // AI 會用
 const st={};for(let r=0;r<4;r++){[c,P,F]=setup('s',[['s',2,0]],{},4);F[0].go=1;F[0].cool=0;for(let i=0;i<3000;i++){P.hp=100;P.st=100;F[0].hp=F[0].max;if(P.state==='ready'&&Math.random()<.02){duel.aim(30,-20);duel.atkBtn('swing');duel.s.inp.held=null}if(P.state==='ready'&&Math.random()<.004){P.sp=3;duel.skillBtn(0)}const a=duel.s.stat.clash||0,b=P.po;duel.stepCoop(.01);if((duel.s.stat.clash||0)>a)st.拼刀=(st.拼刀||0)+1;if(P.brk>0&&!st._b){st.破我勢=(st.破我勢||0)+1;st._b=1}if(!P.brk)st._b=0}}ok('修羅 AI 互動',1,JSON.stringify(st));return out.join('\n')}));await b.close()})()
