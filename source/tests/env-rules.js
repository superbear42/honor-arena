/* 場景互動逐項規則：node tests/env-rules.js */
const {GAME}=require('./_paths');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));p.on('console',m=>m.type()==='error'&&console.log('C',m.text().slice(0,300)));
await p.goto(GAME);await p.waitForSelector('[data-a=solo]');
console.log(await p.evaluate(()=>{const D=duel,V=D.ENV,out=[];D.manual(true);const go=(k,kinds='sk')=>{D.SET.map=D.MAP.ALL.indexOf(k)+1;D.SET.df=2;D.SET.crs=0;D.startSolo('s');const c=D.coop;c.t=.01;D.stepCoop(.01);for(const i of[...c.ents.keys()])c.ents.delete(i);V.E.props=[];const F=[...kinds].map((q,i)=>{const f=D.mkFoe(q,'t'+i,3,i*2);f.cool=99;c.ents.set(f.id,f);return f});return{c,p:D.s.p,F}},run=(n,fn)=>{for(let i=0;i<n;i++){fn&&fn(i);D.stepCoop(.01)}};
// 撞柱子
{const{p,F:[f,g]}=go('r');const q=D.MAP.obs()[0];p.x=0;p.y=-5;const a=Math.atan2(q.y,q.x);f.x=q.x-2*Math.cos(a);f.y=q.y-2*Math.sin(a);const h=f.hp;V.knock(f,a,1.8,'me');run(60);out.push('撞柱 '+[h,f.hp|0,f.state])}
{const{p,F:[f,g]}=go('s');p.x=-5;p.y=0;f.x=0;f.y=0;g.x=1.8;g.y=0;const h=g.hp;V.knock(f,0,1.8,'me');run(50);out.push('撞人 '+[h,g.hp|0,g.state,g.x.toFixed(1)])}
{const{p,F:[f]}=go('n');p.x=-6;p.y=0;f.x=-3;f.y=0;V.knock(f,0,1,'me');run(150,()=>{f.state='stag';f.dur=9;f.t=0});out.push('冰上滑 '+f.x.toFixed(1))}
{const{p,F:[f]}=go('s');p.x=-6;p.y=0;f.x=-3;f.y=0;V.knock(f,0,1,'me');run(150,()=>{f.state='stag';f.dur=9;f.t=0});out.push('平地滑 '+f.x.toFixed(1))}
// 丟火藥桶
{const{p,F:[f,g]}=go('s');p.x=-4;p.y=0;f.x=1;f.y=0;g.x=1.5;g.y=.9;V.addProp(2,-3.6,0,'a',0);V.addProp(2,2.4,0,'b',0);const h=[f.hp,g.hp];D.pickLock();V.use();run(120);out.push('丟桶 '+[h,f.hp|0,g.hp|0,'剩',V.E.props.length,p.state])}
// 油＋火
{const{p,F:[f]}=go('s');p.x=-7;p.y=0;f.x=1;f.y=0;V.addProp(1,1,.4,'a',0);V.smash(V.E.props[0],'me');run(5);const s=V.slip(f);V.zone('fire',2.2,0,1.3,5);const h=f.hp;run(250);out.push('油火 '+[s,h,f.hp|0,V.E.zones.map(z=>z.k)])}
// 地刺 竹子 鼓 火盆 投石
{const{p,F:[f]}=go('r');p.x=-7;p.y=0;f.x=V.SPIKE[0].x;f.y=V.SPIKE[0].y;const h=f.hp;run(90,()=>{f.state='stag';f.dur=9;f.t=0});out.push('地刺 '+[h,f.hp|0])}
{const{p,F:[f]}=go('j');const q=D.MAP.obs()[0],a=Math.atan2(-q.y,-q.x);p.x=-7;p.y=0;f.x=q.x+3*Math.cos(a);f.y=q.y+3*Math.sin(a);const h=f.hp;V.bamGo(0,a);run(100,()=>{f.state='stag';f.dur=9;f.t=0});out.push('竹子 '+[h,f.hp|0])}
{const{p,F:[f]}=go('v');p.x=-6;p.y=0;const a=.6;f.x=7*Math.cos(a);f.y=7*Math.sin(a);const h=f.hp;V.knock(f,a,2,'me');run(200);out.push('火盆 '+[h,f.hp|0,V.E.zones.map(z=>z.k)])}
{const{p,F:[f,g]}=go('s');p.x=-6;p.y=0;const a=.26;f.x=7*Math.cos(a);f.y=7*Math.sin(a);g.x=6.8*Math.cos(a+.25);g.y=6.8*Math.sin(a+.25);const h=[f.hp,g.hp];V.knock(f,a,2,'me');run(30);out.push('鼓 '+[h,f.hp|0,g.hp|0,g.state])}
{const{p,F:[f]}=go('k');p.x=-6;p.y=0;f.x=2;f.y=0;const h=f.hp;V.rockDo(2,0);run(170,()=>{f.state='stag';f.dur=9;f.t=0});out.push('投石 '+[h,f.hp|0])}
// 柱子擋刀：玩家打敵人、敵人打玩家
{const{c,p,F:[f]}=go('r');const q=D.MAP.obs()[0],a=Math.atan2(q.y,q.x);p.x=q.x-1*Math.cos(a);p.y=q.y-1*Math.sin(a);f.x=q.x+1*Math.cos(a);f.y=q.y+1*Math.sin(a);p.f=a;const h=f.hp;let st=0;for(let n=0;n<4;n++){D.atkBtn('swing');D.s.inp.held=null;run(90,()=>{p.x=q.x-1*Math.cos(a);p.y=q.y-1*Math.sin(a);f.x=q.x+1*Math.cos(a);f.y=q.y+1*Math.sin(a);p.st=100})}const h1=p.hp;f.f=a+Math.PI;f.type='swing';f.adir='UR';D.hitP(f);out.push('隔柱 '+[h,f.hp|0,'我',h1,p.hp])}
// 肩撞
{const{p,F:[f]}=go('s');p.x=0;p.y=0;f.x=1.4;f.y=0;f.state='block';D.pickLock();V.use();run(80);out.push('肩撞 '+[f.hp|0,f.state,f.x.toFixed(1)])}
return out.join('\n')}));await b.close()})()
