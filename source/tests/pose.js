/* 關節與穿模：node tests/pose.js [武器,武器…]。量每把武器所有動作的肩、肘、腕、腰是否超過真人範圍，以及手臂、武器陷進身體的比例。
   全部跑約一分鐘；可以分幾組同時跑，例如 node tests/pose.js kat,sns */
const {GAME}=require('./_paths');
const {chromium}=require('playwright');(async()=>{const only=process.argv[2]||'all';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:200}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));await p.goto(GAME);await p.waitForSelector('[data-a=solo]',{timeout:15000});
const r=await p.evaluate(only=>{duel.manual(true);duel.SET.pix=1;duel.SET.auto=0;duel.fit();duel.bgk='k';const V=duel.V3,F=duel.FEEL,cam={x:-3,y:0,h:1.7,tx:0,ty:0,th:1,fov:46,hype:0};V.render([],cam,.01);const gl=document.getElementById('v').getContext('webgl2');for(const f of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])gl[f]=()=>{};
 const KW={kat:'s',sns:'k',axe:'v',dul:'n',spr:'m',trd:'d',bow:'h',odc:'l',dor:'p',sab:'o',mac:'z',gdo:'u',fst:'z',ton:'s',scy:'v',nag:'m',kus:'n',ham:'k',xbw:'l',knf:'h',rap:'k',bos:'m',fla:'v',snk:'n'},v3=()=>new THREE.Vector3(),A={},add=(k,n,bad,lab,val)=>{const q=(A[k]||(A[k]={}));const z=q[n]||(q[n]={n:0,b:0,w:0,l:''});z.n++;if(bad)z.b++;if(val>z.w){z.w=val;z.l=lab}};
 const D=180/Math.PI,worst={};let q0=new THREE.Quaternion(),S=v3(),u=v3(),w=v3(),ref=v3(),ax=v3(),q1=new THREE.Quaternion(),cr=v3();
 const meas=(o,st,lab)=>{q0.copy(o.up.quaternion).invert();const L=o.sfxS;const inB=V.sfxLab.inBody;
  const hy=2*Math.atan2(o.pel.quaternion.y,o.pel.quaternion.w)*D;add(st,'腰扭>45',Math.abs(hy)>45,lab,Math.abs(hy));
  if(o.wid!=='non'&&o.wid!=='fst'&&!o.wp.userData.no&&o.wp.visible){const b=V.sfxLab.wpnOf(o),d=v3().set(0,1,0).applyQuaternion(o.wp.quaternion);let m=0;for(let j=0;j<=14;j++){const y=(b.lo+(b.hi-b.lo)*j/14)*(o.big||1);m=Math.max(m,inB(o,v3().copy(o.wp.position).addScaledVector(d,y),.015))}add(st,'兵器入身>3cm',m>.03,lab,m*100)}
  for(let i=0;i<2;i++){const s=i?-1:1,ua=o.ua[i],fa=o.fa[i];u.set(0,1,0).applyQuaternion(ua.quaternion);w.set(0,1,0).applyQuaternion(fa.quaternion);const E=v3().copy(ua.position).addScaledVector(u,ua.scale.y/2),Hd=o.hand[i].position;
   const wd=w.clone();u.applyQuaternion(q0);w.applyQuaternion(q0);const out=u.x*s,back=u.z,dn=-u.y,lab2=lab+(i?' 左':' 右');
   // 肩：往後的角度；水平時 45、垂下時 55；而且不可往後又跨過身體中線
   const be=Math.asin(Math.max(-1,Math.min(1,back)))*D,el=Math.acos(Math.max(-1,Math.min(1,dn)))*D;add(st,'肩過後',be>52,lab2,be);if(back>.15)add(st,'背後交叉',out<-.12,lab2,-out*100);else add(st,'背後交叉',0,lab2,0);
   add(st,'跨胸過頭',back<.15&&out<-.8,lab2,-out*100);
   const fl=u.angleTo(w)*D;add(st,'肘過彎',fl>148,lab2,fl);
   if(fl>25&&el<125){q1.setFromUnitVectors(ax.set(0,-1,0),u);ref.set(0,0,-1).applyQuaternion(q1);cr.copy(w).addScaledVector(u,-w.dot(u)).normalize();let a=Math.atan2(ax.crossVectors(ref,cr).dot(u),ref.dot(cr))*D*s;/* 內轉為負 */ const over=Math.max(a>0?a-100:-a-95,0);add(st,'肘反折',over>0,lab2+' '+a.toFixed(0),over)}
   if((i===0||!o.shield&&!o.off&&o.lk>.9)&&o.wid!=='non'&&!['fst','bow'].includes(o.wid)){const wa=wd.angleTo(v3().set(0,1,0).applyQuaternion(o.wp.quaternion))*D;add(st,'腕折斷',wa<25||wa>148,lab2,Math.abs(wa-88))}
   {const m=v3().copy(E);add(st,'肘入身>3cm',inB(o,m,.03)>.03,lab2,inB(o,m,.03)*100);m.lerp(Hd,.5);add(st,'前臂入身>3cm',inB(o,m,.03)>.03,lab2,inB(o,m,.03)*100)}
   add(st,'手脫臼',Hd.distanceTo(E)>.33,lab2,Hd.distanceTo(E)*100)}};
 for(const W in KW){if(only&&only!=='all'&&!only.split(',').includes(W))continue;const K=KW[W],B={id:'x',K,w:W,suit:K,x:0,y:0,f:0,mir:1,fi:0,ad:'UR'};let x=0;const go=(st,ad,t,dur,dt,o={},m=1)=>{V.render([{...B,st,ad,t,dur,x,...o}],{...cam,x:x-3,tx:x},dt);const r=V.sfxLab.rigs.get('x');if(m)meas(r,o.L||st,W+' '+(o.L||st)+' '+ad+(o.fi||0)+' t'+t.toFixed(2))};
  const h=1/40;V.clear();for(const ad of['UR','DL','U','T']){for(let i=0;i<14;i++)go('ready',ad,i*.05,1,.05,{},i>8);for(let i=0;i<20;i++){x+=1.8*h;go('ready',ad,i*h,1,h,{L:'走'},i>9)}for(let i=0;i<24;i++){x+=4.6*h;go('ready',ad,i*h,1,h,{L:'跑'},i>9)}for(let i=0;i<14;i++)go('block',ad,i*h,1,h,{})}
  for(const st of['hit','stag','back','hop','roll','charge','roar','spin','guard'])for(let i=0;i<18;i++)go(st,'UR',i*h,.5,h);
  F[W].s.forEach((m,fi)=>{for(const ad of['UR','UL','DR','DL','U'])for(const[s,d]of[['wind',m[0]],['strike',m[1]],['recover',m[2]]])for(let t=0;t<d;t+=s==='strike'?1/60:h)go(s,ad,t,d,s==='strike'?1/60:h,{fi})});
  {const m=F[W].t;for(const[s,d]of[['wind',m[0]],['strike',m[1]],['recover',m[2]]])for(let t=0;t<d;t+=h)go(s,'T',t,d,h)}
  if(W==='kat'||W==='nag'||W==='mac'){for(const id of V.sfxLab.ids)for(let t=0;t<.7;t+=h)go('skill',id,t,.7,h,{L:'技能'});for(const e of['taunt','cheer','bow','laugh','point','clap','dance','sit'])for(let t=0;t<1;t+=.05)go('emote',e,t,1,.05)}}
 return A},only);
const cols=new Set();for(const k in r)for(const n in r[k])cols.add(n);let sum={};for(const n of cols){let N=0,B=0,w=0,l='';const per=[];for(const k in r){const z=r[k][n];if(!z)continue;N+=z.n;B+=z.b;if(z.w>w){w=z.w;l=z.l}if(z.b)per.push(k+' '+(100*z.b/z.n).toFixed(0)+'%['+z.l+' '+z.w.toFixed(0)+']')}const M={'腰扭>45':1,'肩過後':3,'背後交叉':3,'跨胸過頭':2,'肘過彎':3,'肘反折':6,'肘入身>3cm':5,'前臂入身>3cm':6,'兵器入身>3cm':18,'手脫臼':1}[n];console.log(M===undefined?'    ':100*B/N<=M?'OK  ':'FAIL',n,(100*B/N).toFixed(1)+'%','最差',l,w.toFixed(0),'\n    ',per.join('  '))}await b.close()})()
