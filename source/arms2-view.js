/* ================= 細劍、齊眉棍、鏈錘、蛇腹劍：模型、姿勢、技能 =================
   build.py 把這個檔放進 skillfx.js 的區塊裡，所以可以直接用那邊的姿勢和特效工具。
   鏈子和分節的劍身（FLEX）不是固定模型：每一節跟著「稍早一點的刀的方向」走，甩起來自然會彎、會慢半拍。 */
const FLEX={fla:{n:6,at:.34,seg:.085,lag:.016},snk:{n:9,at:.1,seg:.088,lag:.02}};
const chainLink=i=>{const t=new T.Mesh(new T.TorusGeometry(.024,.0085,5,8),mat(i%2?'#aeb9c8':'#66738f'));t.scale.y=1.55;t.rotation.y=i%2*1.57;return t};
const starBall=()=>[at(ball(.088,'#4a5268'),0,0,0),at(new T.Mesh(new T.TorusGeometry(.09,.012,5,12),mat('#c8963a')),0,0,0,Math.PI/2),...[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1],[.6,.6,.6],[-.6,.6,.6],[.6,.6,-.6],[-.6,.6,-.6],[.6,-.6,.6],[-.6,-.6,-.6]].map(d=>{const c=cone(.024,.085,'#d6e2e6',5),v=new T.Vector3(...d).normalize();c.position.copy(v).multiplyScalar(.115);c.quaternion.setFromUnitVectors(UP,v);return c})];
/* 一節劍身：菱形刀片，兩邊有倒鉤，中間一道紅槽 */
const fang=i=>{const k=1-.045*i,tip=i===8;return[...blade(tip?[[0,-.045],[0,0],[0,.13]]:[[0,-.05],[0,-.02],[0,.045],[0,.06]],tip?[.03,.034,0]:[.018*k,.043*k,.034*k,.012],tip?[.03,.034,0]:[.018*k,.043*k,.034*k,.012],.024,'#8fa0b8','#eaf2fb'),deco(at(box(.012,.07,.027,'#c23a32'),0,0,0))]};
const flexPart=(id,i)=>id==='snk'?fang(i):i===FLEX.fla.n-1?starBall():[chainLink(i)];
let noFlex=0;
{const w0=weaponMesh;weaponMesh=function(id,va=0){if(!['rap','bos','fla','snk'].includes(id))return w0(id,va);const r=RIG;RIG=1;const w=new T.Group(),o={w,len:.85,hold:-.17},A=(...m)=>w.add(...m.flat(3));
  if(id==='rap'){A(wrapG(-.12,.03,.0145,'#2b2940','#f0c14b',7),at(ball(.026,'#f0c14b'),0,-.145,0),at(cone(.016,.04,'#f0c14b',6),0,-.175,0,Math.PI),
      // 護手：碗形、十字、一道護指的彎環
      at(lathe([[.022,-.012],[.052,0],[.074,.026],[.08,.05]],'#d8a038'),0,.03,0),at(new T.Mesh(new T.TorusGeometry(.08,.006,5,16),mat('#fff0b0')),0,.08,0,Math.PI/2),loft([[-.12,.062,0],[-.06,.05,0],[.06,.05,0],[.12,.038,0]],[.012,.01,.01,.012],'#f0c14b',0,{n:6}),loft([[.07,.05,0],[.085,-.02,0],[.07,-.1,0],[.018,-.14,0]],[.008,.009,.009,.007],'#f0c14b',0,{n:6}),
      blade([[0,.06],[0,.25],[0,.7],[0,1.0],[0,1.1]],[.02,.017,.013,.009,0],[.02,.017,.013,.009,0],.017,'#b8c6d8','#f4f9ff'),deco(at(box(.007,.3,.0185,'#66738f'),0,.24,0)));o.len=1.08}
  else if(id==='bos'){A(at(cyl(.022,.022,1.72,'#b0743c'),0,0,0),wrapG(-.2,.2,.0245,'#8a2430','#f0c14b',9));for(const s of[-1,1])A(at(cyl(.029,.027,.24,'#d83a2c'),0,s*.8,0),...[.68,.78,.88].map(y=>at(cyl(.033,.033,.022,'#f0c14b'),0,s*y,0)),at(ball(.033,'#f0c14b'),0,s*.925,0));o.len=.92;o.hold=-.34}
  else if(id==='fla'){A(at(cyl(.021,.024,.5,'#6e3f2b'),0,.06,0),wrapG(-.17,.06,.0245,'#3a2430','#c8963a',6),at(cyl(.03,.03,.05,'#c8963a'),0,-.19,0),at(cyl(.029,.025,.08,'#66738f'),0,.29,0),at(new T.Mesh(new T.TorusGeometry(.022,.008,5,8),mat('#aeb9c8')),0,.345,0));o.len=.95;o.hold=-.15}
  else{A(wrapG(-.15,.03,.0185,'#2b2940','#c23a32',7),at(ball(.028,'#c23a32'),0,-.175,0),at(box(.05,.05,.05,'#f0c14b'),0,.055,0),loft([[-.13,.1,0],[-.09,.055,0],[0,.05,0],[.09,.055,0],[.13,.1,0]],[.004,.016,.018,.016,.004],'#f0c14b',0,{n:7}),at(ball(.016,'#7ff0b0'),0,.06,-.03));o.len=.88}
  // 掉在地上、丟出去、縮圖用的：鏈子和劍身固定排好
  if(FLEX[id]&&!noFlex){const F=FLEX[id];for(let i=0;i<F.n;i++)for(const m of flexPart(id,i)){m.position.y+=F.at+F.seg*(i+.5)+(id==='fla'&&i===F.n-1?.06:0);w.add(m)}}
  RIG=r;return o}}
/* 換武器時順便做好會動的那幾節 */
{const s0=setWeapon;setWeapon=function(o,id,...r){const was=o.wp;noFlex=1;try{s0(o,id,...r)}finally{noFlex=0}if(o.wp===was)return;if(o.flx){for(const m of[...o.flx.s,...o.flx.l]){free(m);o.root.remove(m)}o.flx=null}
  const F=FLEX[id];if(!F)return;const r_=RIG;RIG=1;const s=[],l=[];for(let i=0;i<F.n;i++){const q=new T.Group();q.add(...flexPart(id,i));bake(q);q.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true}});o.root.add(q);s.push(q);if(id==='snk'){const w=bone(.006,.006,'#3a4256');o.root.add(w);l.push(w)}}RIG=r_;
  o.flx={id,F,s,l,H:[],t:0,e:0,w:0,p:s.map(()=>new T.Vector3()),b:new T.Vector3(),c:new T.Vector3(),sw:new T.Vector3()};o.wb={lo:-.2,hi:id==='snk'?.88:.4,big:.03};o.wbI=o.wp}}
/* 伸長多少（公尺）：招式和第三刀才伸，平常收成一把劍 */
const fxV=new T.Vector3(),fxA=new T.Vector3(),fxQ=new T.Quaternion(),fxR=new T.Quaternion(),fxD=new T.Vector3(),fxP=new T.Vector3();
function flexLen(o,a){const st=a.st,X2=a.fi>7&&FEEL2[a.w],m=X2?X2[a.fi-8]:a.ad==='T'?FEEL.snk.t:FEEL.snk.s[Math.min(a.fi|0,2)],k=(m[4]||{});
  if(st==='skill'){const t=a.t;return a.ad==='lash'?(t<1.04?3.6:.8):a.ad==='grap'?(t<.12?.8:t<.44?4.6:.8):.8}
  if(st==='strike'&&k.r)return(a.foe?1.7:2.1)+k.r-.35;if(st==='recover'&&k.r&&a.t<a.dur*.25)return 1.8;return .8}
function flexStep(o,a,dt){const X=o.flx,F=X.F,sn=X.id==='snk',st=a.st,t=a.t,hot=st==='strike'||st==='skill'||st==='spinning';X.t+=dt;
  fxR.copy(o.root.quaternion);fxD.copy(UP).applyQuaternion(o.wp.quaternion);const n=F.n,vis=o.wp.visible&&!(o.cut&2);
  // 記住最近的刀的方向（世界座標），後面的節往回查
  fxV.copy(fxD).applyQuaternion(fxR);X.H.push([X.t,fxV.x,fxV.y,fxV.z]);while(X.H.length>40||X.H.length>2&&X.t-X.H[1][0]>.4)X.H.shift();
  const past=(s,v)=>{const T_=X.t-s;let i=X.H.length-1;while(i>0&&X.H[i][0]>T_)i--;const q=X.H[i],z=X.H[Math.min(i+1,X.H.length-1)],u=z[0]>q[0]?clamp((T_-q[0])/(z[0]-q[0]),0,1):0;v.set(q[1]+(z[1]-q[1])*u,q[2]+(z[2]-q[2])*u,q[3]+(z[3]-q[3])*u);return v};
  fxQ.copy(fxR).invert();
  let seg=F.seg,w=1,lag=F.lag;
  if(sn){const L_=flexLen(o,a),k=L_>X.e?26:st==='skill'?14:11;X.e+=(Math.max(.8,L_)-Math.max(.8,X.e))*Math.min(1,dt*k)+(X.e<.8?.8-X.e:0);seg=X.e/n;lag=F.lag*clamp((X.e-.8)/1.2,0,1)}
  else{const T_=st==='skill'&&(a.ad==='orbi'||a.ad==='mete')?1:st==='strike'?1:st==='wind'||st==='spinning'?.85:st==='recover'?.45:0;X.w+=(T_-X.w)*Math.min(1,dt*(T_>X.w?18:5));w=X.w;
    // 鏈子長度：流星迴旋一圈比一圈長，墜星拋得最遠
    const L_=st==='skill'&&a.ad==='orbi'?.7+1.6*clamp(t/1.25,0,1):st==='skill'&&a.ad==='mete'?(t<.2?.7:t<.6?2.6:.7):st==='strike'?.75+((FEEL2.fla[a.fi-8]||[,,,,{}])[4].r||0):.5;X.e+=(L_-(X.e||.5))*Math.min(1,dt*14);seg=(X.e||.5)/n}
  // 鬆著的時候往下垂，走路會晃
  X.sw.x+=(clamp(-(o.lvr||0)*.06,-.3,.3)+.05*Math.sin(clock_t*2+a.x)-X.sw.x)*Math.min(1,dt*6);X.sw.z+=(clamp((o.lvf||0)*.07,-.35,.35)-X.sw.z)*Math.min(1,dt*6);
  fxA.set(0,F.at,0).multiplyScalar(o.big||1).applyQuaternion(o.wp.quaternion).add(o.wp.position);
  const spn=st==='strike'&&a.fi===8?.3:1,wv=sn&&(X.e>1.6)?.16:0;
  for(let i=0;i<n;i++){const m=X.s[i];past(lag*spn*(i+1),fxV).applyQuaternion(fxQ);if(w<1){fxP.set(X.sw.x,-1,X.sw.z);fxV.multiplyScalar(w).addScaledVector(fxP,1-w)}
    if(wv){fxV.x+=wv*Math.sin(i*.9-X.t*24);fxV.y+=wv*.6*Math.cos(i*.9-X.t*24)}fxV.normalize();
    fxP.copy(fxA).addScaledVector(fxV,seg);
    // 不插進身體、不鑽進地板
    if(!hot||!sn){const q=inBody(o,fxP,i===n-1&&!sn?.13:.04);if(q>0)fxP.addScaledVector(_n,q)}
    const lo=(i===n-1&&!sn?.12:.05)-o.root.position.y;if(fxP.y<lo)fxP.y=lo;
    fxV.subVectors(fxP,fxA);const l=fxV.length()||1;fxV.divideScalar(l);m.visible=vis;m.position.lerpVectors(fxA,fxP,!sn&&i===n-1?1:.5);m.quaternion.setFromUnitVectors(UP,fxV);if(sn&&o.axe===undefined)m.scale.setScalar((o.big||1)*(1+.12*clamp(X.e-.8,0,1)));else if(!sn)m.scale.set(1,i===n-1?1:Math.max(1,l/.085),1);
    if(X.l[i]){X.l[i].visible=vis&&X.e>1;if(X.e>1)span(X.l[i],fxA,fxP)}X.p[i].copy(fxP);fxA.copy(fxP)}
  o.root.updateMatrixWorld();X.b.copy(X.p[sn?Math.floor(n*.45):1]);X.c.copy(X.p[n-1]);o.root.localToWorld(X.b);o.root.localToWorld(X.c);X.ok=1}

/* ---- 姿勢 ---- */
Object.assign(RUNP,{rap:{g:[.36,1.06,.1],d:[.2,.5,.85],sg:[-.3,1.16,.2],lean:.3,free:1},bos:{g:[.34,1.02,.06],d:[.1,.36,.94],free:1,sg:[-.33,1.14,.22],tw:-.1,lean:.24},fla:{g:[.38,1.12,.12],d:[.35,.9,-.2],sg:[-.32,1.12,.22],lean:.26,free:1},snk:{g:[.38,1.02,.0],d:[.42,.45,-.78],sg:[-.33,1.12,.22],lean:.3,free:1}});
LONG.add('bos');HEAVY.add('fla');
/* 棍的另一頭打出去：手的路線一樣，方向反過來 */
FMO.butt={wind:(P,s,v)=>({...P,g:[-.04*s,1.2+v*.12,.36],d:[-.95*s,-.1-v*.25,.4],tw:-s*.75,cr:.16,lean:.06,lg:.26}),
  cut:(P,s,v,q)=>({...P,g:path3([[.02*s,1.22,.42],[.02*s,1.18,.5],[-.04*s,1.12,.44]],q),d:path3([[-1*s,-.1-v*.2,.2],[-.3*s,.0,-1],[.9*s,.12+v*.2,-.4]],q),tw:s*(-.8+1.7*q),lean:.2,cr:.2,lg:-.3})};
/* 細劍的另外兩種刺：反手由下往上刺、舉高往下刺 */
FMO.pokeL={wind:P=>({...P,g:[.44,.88,-.1],d:[-.2,.28,1],sg:[-.38,1.5,-.2],cr:.34,lean:.1,tw:-.8,lg:.36}),cut:(P,s,v,q)=>({...P,g:[.2,.98+.16*q,.1+.62*q],d:[-.08,.3,1],sg:[-.44,1.36,-.4],tw:.35*q,cr:.36,lean:.3,lg:-.52})};
FMO.pokeH={wind:P=>({...P,g:[.32,1.74,-.16],d:[-.06,-.18,1],sg:[-.2,1.4,.36],cr:.06,lean:-.16,tw:-1,lg:.26}),cut:(P,s,v,q)=>({...P,g:[.14,1.66-.14*q,.05+.62*q],d:[-.02,-.26,1],sg:[-.44,1.06,-.36],tw:.3*q,cr:.12,lean:.3,lg:-.4})};
/* 甩鞭：手臂先抽到腦後，再整條往前甩直 */
FMO.whip={wind:(P,s,v)=>({...P,g:[.42*s+.1,1.86,-.24],d:[.35*s,.35,-1],sg:[-.24,1.36,.42],tw:-s*1.05,lean:-.2,cr:.12,lg:.34,free:1}),
  cut:(P,s,v,q)=>({...P,g:path3([[.4*s+.08,1.86,-.05],[.2*s,1.7,.5],[.02,1.22,.66]],q),d:path3([[.3*s,.8,-.7],[.14*s,.75,.75],[-.06*s,-.02,1]],q),sg:[-.44,1.08,-.06],tw:s*(-.9+1.5*q),lean:-.1+.44*q,cr:.12+.12*q,lg:-.44,free:1})};
const ONEH=new Set(['rap','fla','snk']);
{const n0=newPose;newPose=function(W,st,ad,t,dur,mir){const y=ad[0]==='U'?.2:ad[0]==='D'?-.24:0,s=(side(ad)||0)*mir;
  if(W==='rap'){const b=.012*SI(clock_t*3.4),P=P1([.3,1.14+y*.3+b,.4],[-.1+.06*s,.16+y*.5,1],[-.36,1.42,-.24],{tw:-.55,lean:.04,cr:.12,k:15});   // 擊劍：側身，左手舉在後面
    if(st==='ready')return P;if(st==='block'){const u=ad==='U';return{...P,g:u?[.36,1.6,.38]:[.24+.14*s,1.1+y*.4,.48],d:u?[-1,.16,.2]:[-.12+.3*s,.95,.3],k:30}}
    if(ad==='S'||!['wind','strike','recover'].includes(st))return null;if(ad==='T'){if(st==='wind')return{...P,g:[.6,1.3,-.06],d:[.9,.5,-.3],tw:-1,lg:.26,k:17};const q=st==='recover'?1:clamp(t/.13,0,1);return{...P,g:[.56-.9*q,1.28,.3+.3*SI(q*3.14)],d:[1.1-2.2*q,.1,SI(q*3.14)+.1],tw:-.8+1.4*q,lean:.12,k:60,lg:-.3}}
    if(st==='wind')return{...P,sg:[-.5,1.3,.02],g:[.36,1.2+y*.6,-.12],d:[-.08+.12*s,y*.5,1],tw:-.95,lean:-.08,cr:.2,lg:.3,k:18};
    if(st==='recover'&&t>dur*.45)return{...P,k:14};const q=st==='recover'?1:clamp(t/.12,0,1);return{...P,g:[.14,1.24+y*.6,.1+.66*q],d:[-.04+.1*s,y*.5,1],sg:[-.42,1.2,-.42],tw:.3,lean:.34,cr:.24,lg:-.48,k:60}}
  if(W==='bos'){if(st==='ready')return P2([.27,1.06+y*.2,.24],[-.32,.86+y*.4,.42],{tw:-.3,lean:.03,cr:.08,k:12});if(st==='block')return ad==='U'?P2([.36,1.62,.42],[1,.06,.04],{k:30,cr:.1}):P2([.3+.1*s,1.16,.46],[.12-.2*s,1,.06],{k:30,cr:.12});
    if(ad==='T'&&st==='wind')return P2([.42,1.12,-.2],[-.14,.06,1],{tw:-.95,cr:.2,lg:.32,k:15});if(ad==='T'&&(st==='strike'||st==='recover')){if(st==='recover'&&t>dur*.55)return newPose(W,'ready','U',0,1,mir);const q=st==='recover'?1:clamp(t/.12,0,1);return P2([.26,1.16,-.05+.62*q],[-.12,.02,1],{tw:.35,lean:.38,cr:.22,lg:-.42,k:60})}return null}
  if(W==='fla'&&st==='ready')return P1([.4,1.12+y*.2,.24],[.3,1,.18],[-.3,1.14,.34],{tw:-.2,lean:.04,cr:.08,k:11});
  if(W==='fla'&&st==='block')return P1([.3+.1*s,1.3+y*.8,.44],[-.8,.5,.1],[-.22,1.36+y*.4,.46],{k:28,cr:.14});
  if(W==='snk'&&st==='ready')return P1([.36,1.04+y*.2,.26],[.16,.3+y*.5,1],[-.34,1.12,.12],{tw:-.4,lean:.06,cr:.1,k:12});
  return n0(W,st,ad,t,dur,mir)};
const p0=pose;pose=function(st,ad,t,dur,mir,sh,W){const P=p0(st,ad,t,dur,mir,sh,W);if(!ONEH.has(W)||!P||P.free||!['wind','strike','recover','hit','stag','hop','back'].includes(st)||ad==='S')return P;const s=(side(ad)||1)*mir,q=st==='strike'||st==='recover';return{...P,free:1,sg:q?[-.46,1.06,-.1]:[-.34,1.28,.34]}};
}
/* ---- 招式姿勢 ---- */
const poke=(u,d,ext,q)=>P1([.16+.1*(1-ext),u,.06+.66*ext],d,[-.42,1.26,-.36],{tw:-.7+1*ext,lean:.08+.26*ext,cr:.2,lg:-.36,k:56,...q}),STAR5=[[0,.34],[.34,.1],[-.22,-.3],[.22,-.3],[-.34,.1]];
const orbA=t=>t*(t<1.3?18.5:14);
Object.assign(SKP,{
  // 玫瑰劍陣：立劍行禮 → 五個角各一劍 → 收到腰邊，全身送出去
  rose:[q=>P1([.1,1.34,.36],[0,1,.06],[-.34,1.3,-.26],{tw:-.5,cr:.06,lean:-.04,k:14}),t=>{const n=Math.floor((t-.04)/.12),u=((t-.04)%.12+.12)%.12/.12;if(t<.66){const[a,b]=STAR5[Math.max(0,n)%5];return poke(1.28+b*.5,[a-.08,b*.8,1],u<.6?1:.35)}
    return t<.84?P1([.34,1.06,-.3],[-.06,.06,1],[-.2,1.3,.4],{tw:-1.05,cr:.32,lean:.0,lg:.4,k:22}):P1([.12,1.24,.78],[-.04,0,1],[-.46,1.12,-.44],{tw:.4,lean:.48,cr:.32,lg:-.6,k:t<.94?58:11})}],
  // 飛步突：壓低 → 身體拉成一直線飛出去
  flec:[q=>P1([.36,1.02,-.26],[-.06,.06,1],[-.24,1.24,.42],{tw:-1*K_(q),lean:.3*K_(q),cr:.38,lg:.4,k:15}),t=>t<.08?P1([.36,1.02,-.28],[-.06,.06,1],[-.24,1.24,.42],{tw:-1,lean:.4,cr:.4,lg:.42,k:24}):t<.46?P1([.12,1.3,.8],[-.03,-.02,1],[-.44,1.14,-.5],{tw:.4,lean:.74,cr:.24,lg:-.62,k:50}):P1([.3,1.2,.36],[-.08,.4,1],[-.36,1.42,-.24],{tw:-.5,lean:-.12,cr:.16,lg:.3,k:16})],
  // 撐竿飛踢：棍尖點地 → 人撐起來橫著飛 → 踹出去
  volt:[q=>P2([.24,1.3,.36],[-.1,-.5,.85],{lean:.24*K_(q),cr:.24,k:15,lg:.3}),t=>t<.12?P2([.2,1.28,.5],[-.05,-.85,.5],{lean:.3,cr:.2,k:30,lg:.3}):t<.6?P2([.3,1.34,.18],[.2,-1,-.12],{hop:.85*SI(clamp((t-.1)/.5,0,1)*3.14),lean:t<.34?.1:-.62,tw:-.5,cr:-.02,k:26,hd:-.2}):P2([.3,1.02,.24],[-.3,.8,.5],{cr:.32,lean:.16,k:15,lg:-.3})],
  // 棍花：棍在身前轉成一面盾
  twir:[q=>P2([.2,1.22,.4],[-.7,.7,.1],{cr:.14,k:18}),t=>{const w=t*21;return P2([.06+.08*SI(w*.5),1.22+.05*Math.cos(w),.56],[SI(w),Math.cos(w),.1],{tw:.16*SI(t*7),lean:.08,cr:.2,lg:.24*SI(t*7),k:60,free:.8,sg:[-.2,1.2,.4]})}],
  // 流星迴旋：球在頭上繞，越繞越低越遠
  orbi:[(q,t)=>P1([.24,1.76,.12],[SI(t*15),.5,Math.cos(t*15)],[-.4,1.2,.24],{tw:-.3,cr:.12,k:26}),t=>{const w=orbA(t),h=clamp(t/1.3,0,1);return P1([.26+.06*SI(w),1.84-.5*h,.14+.06*Math.cos(w)],[-SI(w),.12-.14*h,Math.cos(w)],[-.5,1.16+.1*SI(w),.1],{tw:.3*SI(w),lean:.1*Math.cos(w),rl:.06*SI(w),cr:.1+.16*h,lg:.3,k:60})}],
  // 墜星：球在身側加速轉 → 拋到最高 → 整條鏈子砸下來
  mete:[(q,t)=>P1([.42,1.3,.1],[.1,SI(t*(10+q*12)),Math.cos(t*(10+q*12))],[-.34,1.3,.36],{tw:-.4,cr:.16+.12*q,k:40,lean:-.05,lg:.3}),t=>t<.3?P1([.2,2.0,-.02],[.02,1,-.12],[-.4,1.5,.3],{lean:-.32,cr:0,lg:.3,k:26,hd:-.35}):t<.46?P1([.12,1.6,.5],[0,.75,.8],[-.44,1.2,.0],{lean:.1,cr:.1,k:46,lg:-.3}):P1([.1,.96,.62],[0,-.16,1],[-.46,1.05,-.16],{lean:.52,cr:.36,lg:-.46,k:t<.6?56:11})],
  // 蛇纏：往後甩 → 鞭子直直飛出去 → 被拉著飛過去 → 收劍斬下
  grap:[q=>P1([.5,1.66,-.3],[.4,.4,-.9],[-.22,1.36,.46],{tw:-.95*K_(q),lean:-.18,cr:.16,lg:.36,k:16}),t=>t<.13?P1([.5,1.7,-.2],[.3,.7,-.7],[-.22,1.36,.46],{tw:-.95,lean:-.1,k:30}):t<.42?P1([.12,1.36,.7],[-.02,-.02,1],[-.46,1.16,-.4],{tw:.35,lean:.6,cr:.16,lg:-.5,k:54,hop:t>.2?.3*SI((t-.2)/.24*3.14):0}):cut(t,.42,.52,RUDL,{tw:-.8,lean:.2,cr:.2},{tw:.75,lean:.36,cr:.34,lg:-.44},[-.46,1.1,-.1])],
  // 狂蛇亂舞：手腕畫八字，鞭影滿場
  lash:[q=>P1([.5,1.5,-.24],[.7,.5,-.7],[-.3,1.3,.36],{tw:-.9*K_(q),lean:-.08,cr:.2,lg:.32,k:15}),t=>{if(t>1.02)return P1([.4,1.04,.2],[.2,.3,1],[-.4,1.1,.0],{lean:.12,cr:.16,k:13});const n=Math.floor((t-.04)/.15),u=((t-.04)%.15+.15)%.15/.15,s=n%2?-1:1,v=n%3-1;return P1([(.42-.72*u)*s+.1,1.36+v*.24*(1-2*u),.42+.2*SI(u*3.14)],[(1-2*u)*.95*s,.18*v*(1-2*u),.85],[-.44,1.12,-.1],{tw:s*(-.6+1.2*u),lean:.2,cr:.22,lg:-.3,k:54})}]});
Object.assign(TINT,{rose:'red',flec:'steel',volt:'gold',twir:'wind',orbi:'smoke',mete:'fire',grap:'soul',lash:'soul'});
Object.assign(FXT,{
  rose:[...rep(.06,.12,5,(i,x,y,f,c)=>{const[a,b]=STAR5[i],[u,v]=at2(x,y,f,.8,a*.8),[e,g]=at2(x,y,f,2.2,a*1.3);lance(u,1.3+b*.6,v,f,1.8,.08,c,.2);hoop(e,1.3+b*.8,g,f,.05,.42,c,.5,.1)}),
    [.82,(x,y,f,c,o,me)=>{const[u,v]=at2(x,y,f,.8),[e,g]=at2(x,y,f,2.4);lance(u,1.3,v,f,3,.18,c,.26);hoop(e,1.3,g,f,.2,1.2,c,.34,.5);spray(e,1.3,g,f,1,4,2.2,22,c,{l:.7,s:.06,g:3});shakeMe(me,3)}]],
  flec:[[.09,(x,y,f,c,o)=>{shade(o,c[1],.24);crack(x,y,f+Math.PI,.7,c,3,.7,.8);spray(x,.1,y,f+Math.PI,.5,4,1.6,8,HUE.sand,{l:.35})}],[.17,(x,y,f,c,o)=>{shade(o,c[1],.24);const[u,v]=at2(x,y,f,.6);lance(u,1.28,v,f,2.6,.15,c,.24)}],[.24,(x,y,f,c)=>{const[u,v]=at2(x,y,f,1.5);hoop(u,1.28,v,f,.1,.9,c,.24,.8)}]],
  volt:[[.12,(x,y,f,c)=>{const[u,v]=at2(x,y,f,.6);crack(u,v,f,.8,HUE.sand,5);around(u,.08,v,.2,2.4,1.8,8,HUE.sand,{l:.4,s:.06})}],[.41,(x,y,f,c)=>{const[u,v]=at2(x,y,f,1);hoop(u,1.25,v,f,.1,1.1,c,.26,1.1);hoop(u,1.25,v,f,.08,.6,c,.32,2);spray(u,1.25,v,f,.5,7,2,14,c,{l:.35,st:.045})}]],
  twir:rep(.04,.15,10,(i,x,y,f,c)=>{const[u,v]=at2(x,y,f,.72);arcFx(u,v,f+Math.PI/2,{R:.95,w:.22,a0:i*1.9,a1:i*1.9+3.4,u:1.24,tilt:Math.PI/2,c,l:.2});if(i%2)spray(u,1.24,v,f,1.4,2.4,1.2,3,c,{l:.25,s:.04,st:.03})}),
  orbi:[...rep(.1,.34,4,(i,x,y,f,c,o,me)=>{arcFx(x,y,f,{R:1.5+.48*i,w:.26+.1*i,a0:i,a1:i-ring2,u:1.75-.24*i,tilt:.06*(i%2?1:-1),c:i>2?HUE.gold:HUE.steel,l:.36});if(i>1)around(x,.08,y,1.2+.4*i,3,1.4,10,HUE.sand,{l:.4,s:.06});if(i>2)shakeMe(me,3)})],
  mete:[[.02,(x,y,f,c)=>around(x,1.6,y,.6,-1.2,2.4,8,c,{l:.35,st:.03})],[.44,(x,y,f,c,o,me)=>{const d=me&&typeof p==='object'&&p&&p.mtd||3.1,[u,v]=at2(x,y,f,d);arcFx(x,y,f,{R:d,w:.7,a0:-1.7,a1:0,u:.9,tilt:Math.PI/2,c,l:.2});slam(u,v,f,c,1.8,8,10)}]],
  grap:[[.15,(x,y,f,c)=>{const[u,v]=at2(x,y,f,.8);lance(u,1.3,v,f,4.4,.07,c,.24);hoop(u,1.3,v,f,.08,.5,c,.24,1.4)}],[.26,(x,y,f,c,o)=>{shade(o,c[1],.24);spray(x,.3,y,f+Math.PI,.6,3,1.4,6,c,{l:.35,st:.03})}],[.44,(x,y,f,c)=>arcFx(x,y,f,{R:2.1,w:.55,a0:1.4,a1:-1.4,u:1.15,tilt:-.65,pitch:.4,c,l:.26})]],
  lash:rep(.1,.15,6,(i,x,y,f,c,o,me)=>{const s=i%2?1:-1,b=i>4;arcFx(x,y,f,{R:3.7+(b?.3:0),w:b?.7:.4,a0:-.95*s,a1:.95*s,u:1.15+.2*(i%3-1),tilt:.28*(i%3-1),pitch:.1,c,l:b?.32:.2});const[u,v]=at2(x,y,f,3.3,(i%3-1)*.8);spray(u,1,v,f,1.4,3,2,7,c,{l:.35,s:.05});if(b)shakeMe(me,3)})});
for(const id of['rose','flec','volt','twir','orbi','mete','grap','lash']){FXT[id].sort((a,b)=>a[0]-b[0]);const[a,b]=SKP[id],dr=()=>CAST[id]||.38;ULT[id]=[(q,t)=>a(clamp(t/dr(),0,1),t),b];NOTR.add(id)}

/* ---- 每一格：齊眉棍換頭時刀光也換頭；鏈子和劍身最後才算 ---- */
{const tr0=trail;trail=function(o,b,c,foe){if(o.flx&&o.flx.ok){tr0(o,o.flx.b.clone(),o.flx.c.clone(),foe);return}tr0(o,b,c,foe)};
const a0=animate;animate=function(o,a,dt){if(o.wid==='bos'){const m=a.ad!=='T'&&a.fi<8&&FEEL.bos.s[a.fi|0];o.len=(a.st==='strike'||a.st==='recover')&&m&&(m[4]||{}).mo==='butt'?-.92:.92}
  a0(o,a,dt);if(o.flx&&dt>0)flexStep(o,a,dt);else if(o.flx)for(const m of[...o.flx.s,...o.flx.l])m.visible=m.visible&&o.wp.visible}}
