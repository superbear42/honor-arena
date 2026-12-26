/* 場景破壞逐項規則與截圖：放進 tests/，node tests/break-rules.js */
const {GAME,TMP}=require('./_paths');const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));p.on('console',m=>m.type()==='error'&&console.log('C',m.text().slice(0,300)));
await p.goto(GAME);await p.waitForSelector('[data-a=solo]');
console.log(await p.evaluate(()=>{const D=duel,B=D.BRK,V=D.ENV,out=[];D.manual(true);window.go=(k,kinds='s')=>{kinds=kinds||'s';D.SET.map=D.MAP.ALL.indexOf(k)+1;D.SET.df=2;D.SET.crs=0;D.startSolo('s');const c=D.coop;c.t=.01;D.stepCoop(.01);for(const i of[...c.ents.keys()])c.ents.delete(i);V.E.props=[];V.E.dropT=V.E.rockT=99;const F=[...kinds].map((q,i)=>{const f=D.mkFoe(q,'t'+i,3,i*2);f.cool=99;c.ents.set(f.id,f);return f});return{c,p:D.s.p,F}};window.run=(n,fn)=>{for(let i=0;i<n;i++){fn&&fn(i);D.s.p.hp=Math.max(D.s.p.hp,60);D.stepCoop(.01)}};
for(const k of D.MAP.ALL){go(k);const L=D.MAP.obs();let g=9;L.forEach((a,i)=>L.forEach((q,j)=>{if(i<j)g=Math.min(g,Math.hypot(a.x-q.x,a.y-q.y)-a.r-q.r)}));out.push(k+' '+L.map(q=>q.t).join()+' 最窄間隔 '+g.toFixed(2)+' 最外 '+Math.max(...L.map(q=>Math.hypot(q.x,q.y)+q.r)).toFixed(1))}
// 砍壞一個攤子
{const{p}=go('s','');D.coop.ents.get('t0').x=-9;const q=B.list().find(q=>q.t==='stl'),a=Math.atan2(q.y,q.x),x=q.x,y=q.y;let n=0,ck=0;while(!q.bk&&n<30){n++;D.atkBtn('swing');D.s.inp.held=null;run(90,()=>{p.x=x-1.3*Math.cos(a);p.y=y-1.3*Math.sin(a);p.f=a;D.coop.cy=a;p.st=100});if(q.ck&&!ck)ck=n}out.push('攤子：第 '+ck+' 刀裂、第 '+n+' 刀碎；擋視線 '+!!D.MAP.ray(x-2,y,x+2,y,1.3))}
// 柱子：撞壞→倒下砸人；之後走得過去
{const{p,F:[f]}=go('r','s');const q=B.list()[0],x=q.x,y=q.y,a=Math.atan2(-y,-x);p.x=-7;p.y=5;f.x=x+2.2*Math.cos(a);f.y=y+2.2*Math.sin(a);const h=f.hp,was=!!D.MAP.ray(x-2,y,x+2,y,1.3);for(let i=0;i<3;i++)B.hit(q,40,a,'me');run(110,()=>{f.state='stag';f.dur=9;f.t=0});out.push('柱子倒下 '+[h,f.hp|0,'擋視線',was,!!D.MAP.ray(x-2,y,x+2,y,1.3)]);p.x=x;p.y=y;run(3);out.push('可以站在原地 '+(Math.hypot(p.x-x,p.y-y)<.2));
 D.coop.wave++;run(1);out.push('下一波復原 '+[!q.bk,Math.abs(q.x-x)<.01,q.hp])}
// 火藥桶、撞擊
{const{p,F:[f]}=go('k','s');const q=B.list().find(q=>q.t==='stub');p.x=-9;V.addProp(2,q.x+1.1,q.y,'k1',0);V.smash(V.E.props[0],'me');run(5);out.push('火藥桶炸斷柱 '+[q.bk,q.hp])}
{const{p,F:[f]}=go('s','s');const q=B.list().find(q=>q.t==='brl'),a=Math.atan2(q.y,q.x);p.x=-9*Math.cos(a);p.y=-9*Math.sin(a);f.x=q.x-1.6*Math.cos(a);f.y=q.y-1.6*Math.sin(a);V.knock(f,a,1.5,'me');run(50);out.push('人撞木桶 '+[q.bk,q.hp])}
return out.join('\n')}));
const S=async(n,f)=>{await p.evaluate(f);await p.screenshot({path:`${TMP}/b_${n}.jpg`,type:'jpeg',quality:88})};
await p.evaluate(()=>{const D=duel;D.SET.pix=1;D.fit();window.r0=D.V3.render;window.cam=(q,d=4.5,h=2.6,a0=.5)=>{const a=Math.atan2(q[1],q[0])+a0;D.V3.render=(L,cm,dt)=>r0(L,{...cm,x:q[0]-d*Math.cos(a),y:q[1]-d*Math.sin(a),h,tx:q[0],ty:q[1],th:.7,fov:58},dt)};window.fr=n=>{for(let i=0;i<n;i++){D.s.p.hp=100;D.frame(1/40)}};window.T=t=>duel.BRK.list().find(q=>q.t===t)});
await S(1,()=>{go('s','');duel.frame(2.5);const q=T('stl');cam([q.x,q.y],3.8,2);fr(3)});
await S(2,()=>{const q=T('stl');duel.BRK.hit(q,16,1,'');fr(3)});
await S(3,()=>{const q=T('stl');duel.BRK.hit(q,16,1,'');fr(6)});
await S(4,()=>{go('r','');duel.frame(2.5);const q=T('col');cam([q.x,q.y],6,3.4);duel.BRK.hit(q,50,2,'');fr(20)});
await S(5,()=>{const q=T('col');duel.BRK.hit(q,50,2.4,'');fr(24)});
await S(6,()=>{fr(12)});
await S(7,()=>{fr(60)});
await S(8,()=>{go('v','');duel.frame(2.5);const q=T('brl');cam([q.x,q.y],3.6,2);fr(3)});
await S(9,()=>{go('n','');duel.frame(2.5);const q=T('rock');cam([q.x,q.y],4,2.4);duel.BRK.hit(q,40,1,'');fr(20)});
await b.close()})()
