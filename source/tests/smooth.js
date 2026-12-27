/* 順暢：node tests/smooth.js。打鬥中不可以臨時準備著色器（會停一下），關陰影不可以全部重做，影子要併成一份，貼圖分段畫和一次畫完要一樣 */
const {GAME}=require('./_paths');
const {chromium}=require('playwright');let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const open=async()=>{const p=await b.newPage({viewport:{width:480,height:270}});p.on('pageerror',e=>ok('沒有錯誤',0,e.stack.slice(0,300)));await p.goto(GAME);await p.waitForSelector('[data-a=solo]',{timeout:60000});await p.evaluate(()=>{duel.manual(true);duel.SET.auto=0;const gl=document.getElementById('v').getContext('webgl2');window.DR=0;for(const f of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])gl[f]=()=>{DR++}});return p};
const p=await open();
for(const[crs,map,ch,N]of[[0,2,'s',1200],[2,3,'n',900],[1,5,'m',700],[4,1,'o',700],[3,0,'v',900],[0,4,'p',600],[0,6,'z',600]]){const r=await p.evaluate(async([crs,map,ch,N])=>{const d=duel,P_=d.V3.lab.R.info.programs,n0=P_.length;Object.assign(d.SET,{crs,map,tfl:1});d.startSolo(ch);
 for(let i=0;i<N;i++){const c=d.coop;if(!c||c.over){d.startSolo(ch);continue}const P=d.s.p,q=d.s.inp,L=d.upFoes().sort((x,y)=>d.dist(x,P)-d.dist(y,P))[0];P.hp=Math.max(P.hp,40);P.st=140;P.sp=3;P.cd={};if(L){c.lock=L.id;q.w=d.dist(L,P)>1.8?1:0;if(P.state==='ready'&&!q.w&&Math.random()<.3){d.atkBtn(Math.random()<.5?'swing':'thrust');q.held=null}if(Math.random()<.04)d.skillBtn(Math.random()*3|0);if(i%300===299)L.hp=Math.min(L.hp,1)}else q.w=0;d.frame(1/60);if(i%60===0)await new Promise(r=>setTimeout(r,0))}
 return P_.slice(n0).map(x=>x.type+' '+x.cacheKey.slice(-60))},[crs,map,ch,N]);ok(`玩法 ${crs} 地圖 ${map} ${ch}：打鬥中沒有臨時準備著色器`,!r.length,r.join(' / '))}
const s=await p.evaluate(()=>{const V=duel.V3,P=V.lab.R.info.programs,n=P.length,cm={x:-5,y:0,h:2,tx:0,ty:0,th:1,fov:58,hype:0},D=k=>{const L=[];for(let i=0;i<k;i++)L.push({id:'q'+i,K:'svnkmdhl'[i],x:i%4-1.5,y:(i>>2)-1,f:0,st:'ready',t:i,dur:1,mir:1,foe:i?1:0,hp:100,ad:'U',w:duel.CLS['svnkmdhl'[i]].w});for(let i=0;i<12;i++)V.render(L,cm,.016);DR=0;V.render(L,cm,.016);return DR};
 V.clear();duel.act('quit');const a=D(1),b=D(8);V.shadow(512);D(2);V.shadow(0);D(2);const z=D(8);V.shadow(1024);D(2);return{per:(b-a)/7,off:(b-z)/8,n:P.length-n}});
ok('多一個人的繪圖次數不超過 45',s.per<45,s.per.toFixed(1));ok('調整和關閉陰影不重做著色器',s.n===0,s.n);ok('關陰影後就不畫影子',s.off>1,s.off.toFixed(1));
// 貼圖：分段畫的結果和一口氣畫完相同
const H=()=>{const O=duel.V3.lab.OC,o={};for(const k in O){const c=O[k],d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);o[k]=h>>>0}return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]))};
const q=await open(),all=q=>q.evaluate(()=>{for(const k of duel.MAP.ALL){duel.bgk=k;duel.V3.render([],{x:-3,y:0,h:1.7,tx:0,ty:0,th:1,fov:46,hype:0},.01)}});
const n=await p.evaluate(()=>{let n=0;duel.to('title');while(duel.V3.lab.PQ.length&&n++<4000)duel.V3.render([],{x:-3,y:0,h:1.7,tx:0,ty:0,th:1,fov:46,hype:0},.01);return duel.V3.lab.PQ.length});
const r=await open();await r.evaluate(()=>{duel.bgk='s';let n=0;while(duel.V3.lab.PQ.length&&n++<4000)duel.V3.render([],{x:-3,y:0,h:1.7,tx:0,ty:0,th:1,fov:46,hype:0},.01)});await all(r);await all(q);ok('選單裡會把貼圖都準備好',n===0,n);ok('分段畫和一次畫完相同',await r.evaluate(H)===await q.evaluate(H));
console.log(bad?'有 '+bad+' 項沒過':'全部通過');await b.close();process.exit(bad?1:0)})()
