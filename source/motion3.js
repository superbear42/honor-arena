/* ================= 身體不穿模：手、手肘、武器避開軀幹和頭 =================
   在 animate 算好握點之後、算手臂之前呼叫。只改外觀，判定不碰。
   軀幹當成橢圓柱、頭當成球，大小從每個職業自己的模型量出來。 */
const AF=[.45,.62,.8,1],_r=new T.Vector3(),_l=new T.Vector3(),_g=new T.Vector3(),_d=new T.Vector3(),_h=new T.Vector3(),_p=new T.Vector3(),_q=new T.Quaternion(),_n=new T.Vector3(),_s=new T.Vector3(),_e=new T.Vector3(),_m=new T.Vector3(),_a=new T.Vector3();
/* 量模型：x 半寬、前後厚度（只看胸腹，不含肩甲） */
function bodyOf(o){if(o.bd&&o.bdG===o.gear)return o.bd;const X=[],F=[],B_=[];const eat=G=>{for(const m of G.children){if(!m.isMesh||!m.baked)continue;const P=m.geometry.attributes.position;for(let i=0;i<P.count;i+=2){const y=P.getY(i),x=P.getX(i),z=P.getZ(i);if(y<1||y>1.34||Math.abs(x)>.3)continue;if(Math.abs(z)<.09)X.push(Math.abs(x));if(Math.abs(x)<.1)(z<0?F:B_).push(Math.abs(z))}}};
  eat(o.up);if(o.gear.b)eat(o.gear.b);const q=(A,d,lo,hi)=>A.length<6?d:clamp(A.sort((a,b)=>a-b)[Math.floor(A.length*.85)],lo,hi);o.bdG=o.gear;return o.bd={x:q(X,.23,.2,.27),f:q(F,.2,.17,.25),b:q(B_,.2,.17,.27)}}
/* 點 p（角色座標）陷進身體多深；r 是手或武器的半徑。外推方向放在 _n */
function inBody(o,p,r){const b=bodyOf(o);_q.copy(o.up.quaternion).invert();_p.copy(p).sub(o.up.position).applyQuaternion(_q);let best=0;
  if(_p.y>.74&&_p.y<1.52){const t=_p.y>1.42?1-(_p.y-1.42)/.1*.6:1,X=b.x*t+r,Z=(_p.z<0?b.f:b.b)*t+r,u=_p.x/X,v=_p.z/Z,q=Math.hypot(u,v);if(q<1){best=(1-q)*Math.min(X,Z);_n.set(u/X,0,v/Z);if(_n.lengthSq()<1e-6)_n.set(0,0,-1);_n.normalize()}}
  {const R=.2+r,x=_p.x,y=_p.y-1.68,z=_p.z+.01,q=Math.hypot(x,y,z);if(q<R&&R-q>best){best=R-q;_n.set(x,y*.3,z);if(_n.lengthSq()<1e-6)_n.set(1,0,0);_n.normalize()}}
  if(best)_n.applyQuaternion(o.up.quaternion);return best}
/* 武器在握點上下各有多長、頭部多粗 */
function wpnOf(o){if(o.wb&&o.wbI===o.wp)return o.wb;let lo=0,hi=.2;for(const m of o.wp.children){if(!m.isMesh)continue;m.updateMatrix();const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(m.matrix);if(b.max.y-b.min.y>4)continue;lo=Math.min(lo,b.min.y);hi=Math.max(hi,b.max.y)}o.wbI=o.wp;return o.wb={lo,hi,big:o.wid==='ham'?.13:o.wid==='axe'?.07:.03}}
const NOFIX=new Set(['strike','skill','spinning','roll','dead','emote','fear','charge']);
/* 長柄：站著、跑步、格擋時左手在前面扶著，出招時照原本的握法 */
const LONG=new Set(['nag','gdo']),FWD=new Set(['ready','block','guard','hit','hop']);
function reach(H,S){const q=H.distanceTo(S)-.655;if(q>0)H.addScaledVector(_e.subVectors(S,H).normalize(),q);return q}
function clear1(o,H,S,k){let q=0;for(const f of AF){const c=inBody(o,_m.copy(S).lerp(H,f),.05);if(c>q){q=c;_e.copy(_n)}}if(q>.012){_e.y=0;return q*k}return 0}
function fitBody(o,a,P,d,gp,h0,h1,dt){const st=a.st,big=o.big||1;if(o.wid==='non'&&!o.off)return;const fast=NOFIX.has(st),two=!o.shield&&!o.off&&!(o.cut&6)&&o.wid!=='non',
    R0=o.fr0||(o.fr0=new T.Vector3()),RD=o.frd||(o.frd=new T.Vector3()),F0=o.f0||(o.f0=new T.Vector3()),FD=o.fd_||(o.fd_=new T.Vector3());
  // 所有修正都先算出「應該在哪」，再用平滑的位移追過去，姿勢切換時手才不會跳
  R0.copy(h0);RD.copy(d);const dd=_d.copy(d),H0=_h.copy(h0);
  if((!fast||st==='strike'||st==='skill')&&o.wid!=='non'&&o.wid!=='fst'){const b=wpnOf(o),N_=7;
    for(let k=0;k<3;k++)for(let i=0;i<N_;i++){const y=(b.lo+(b.hi-b.lo)*i/(N_-1))*big,r=y>b.hi*.7?b.big:.03;const q=inBody(o,_m.copy(H0).addScaledVector(dd,y),r);if(q<=0)continue;const l=Math.abs(y);if(l<.3)H0.addScaledVector(_n,q*.8);else{H0.addScaledVector(_n,q*.25);dd.addScaledVector(_n,Math.sign(y)*q/l*.75).normalize()}}
    const y=b.hi*big,t=H0.y+dd.y*y;if(t<.05){dd.y+=(.05-t)/y;dd.normalize()}}
  // 左手沿著握把滑到搆得到的地方；長柄在站立、跑步、格擋時左手扶前面
  const nw=o.hhI!==o.wp,K_=nw?1:Math.min(1,dt*(fast?52:st==='recover'?30:16)),want=two&&!(P.free>.5)&&!P.gone;let h=0;if(two){h=o.hold;if(LONG.has(o.wid)&&FWD.has(st))h=Math.abs(h);h*=big}
  const SR=_r.set(.25,1.42,0).applyQuaternion(o.up.quaternion).add(o.up.position),SL=_l.set(-.25,1.42,0).applyQuaternion(o.up.quaternion).add(o.up.position);
  for(let k=0;k<6;k++){if(rom(o,H0,SR,0))H0.add(_e);if(want&&rom(o,_g.copy(H0).addScaledVector(dd,h),SL,1))H0.addScaledVector(_e,k<4?.7:.4);if(k<5){let q=clear1(o,H0,SR,.8);if(q)H0.addScaledVector(_e,q);if(want){q=clear1(o,_g.copy(H0).addScaledVector(dd,h),SL,.8);if(q)H0.addScaledVector(_e,q)}}
    reach(H0,SR);if(want){_g.copy(H0).addScaledVector(dd,h);let q=_g.distanceTo(SL)-.655;const sg=Math.sign(h)||1;for(let j=0;j<4&&q>0&&Math.abs(h)>.14;j++){h-=sg*.035;_g.copy(H0).addScaledVector(dd,h);q=_g.distanceTo(SL)-.655}if(q>0)H0.addScaledVector(_e.subVectors(SL,_g).normalize(),q)}}
  F0.lerp(H0.sub(R0),K_);FD.lerp(dd.sub(RD),K_);o.hh=nw?h:o.hh+(h-o.hh)*K_;o.lk=nw?+want:(o.lk||0)+((want?1:0)-(o.lk||0))*K_;o.hhI=o.wp;
  h0.copy(R0).add(F0);d.copy(RD).add(FD).normalize();if(!two||P.free>.5){if(rom(o,h1,SL,1))h1.add(_e)}const q=clear1(o,h1,SL,1);if(q)h1.addScaledVector(_e,q);
  if(two&&o.lk>.001){_g.copy(h0).addScaledVector(d,o.hh);const u=_g.distanceTo(SL)-.655;if(u>0&&o.lk>.5){_e.subVectors(SL,_g).normalize();h0.addScaledVector(_e,u*o.lk);_g.addScaledVector(_e,u*o.lk)}h1.lerp(_g,o.lk)}
  gp.copy(h0)}
/* ================= 真人的關節活動範圍 =================
   數字參考臨床常用值：肩往後 40～60°、內外轉 70～90°、肘彎 150°、腕左右偏 20～30°（握法再多一點）、軀幹扭轉胸腰約 30～40°。
   全部在「胸口座標」算：out 往外側、y 往上、z 往後。 */
const TWMAX=.68,_ti=new T.Quaternion(),_v=new T.Vector3(),_w=new T.Vector3(),_pp=new T.Vector3(),_ee=new T.Vector3(),_uu=new T.Vector3(),_rf=new T.Vector3(),_sw=new T.Quaternion(),DOWN_=new T.Vector3(0,-1,0);
/* 手搆不到的地方：正背後、從背後跨過中線、貼著肩膀。回傳要推多遠，方向放在 _e（角色座標） */
function rom(o,H,S,i){const s=i?-1:1;_ti.copy(o.up.quaternion).invert();_v.subVectors(H,S).applyQuaternion(_ti);let x=_v.x*s,y=_v.y,z=_v.z;const x0=x,y0=y,z0=z;
  const zm=Math.max(.75*x,y<0?-.7*y-.04:0,y>.2?Math.min(.2,(y-.2)*.9):0,-.02);if(z>zm){const q=z-zm;z=zm;if(y<.2&&x<.45)x+=q*.6}
  const xm=Math.max(-.52,-.1-1.7*Math.max(0,-z));if(x<xm)x=xm;
  const l=Math.hypot(x,y,z);if(l<.2){const q=.2-l;z-=q*.9;x+=q*.5}
  _e.set((x-x0)*s,y-y0,z-z0);const q=_e.length();if(q<.002)return 0;_e.applyQuaternion(o.up.quaternion);return q}
/* 胸口座標裡，點陷進身體多深（同 inBody，只算深度，比較快） */
function inB_(b,x,y,z,r){let q=0;if(y>.74&&y<1.52){const t=y>1.42?1-(y-1.42)*6:1,X=b.x*t+r,Z=(z<0?b.f:b.b)*t+r,h=Math.hypot(x/X,z/Z);if(h<1)q=(1-h)*Math.min(X,Z)}const h=.2+r-Math.hypot(x,y-1.68,z+.01);return h>q?h:q}
/* 手肘：繞著肩到手的軸試一圈，選關節最不勉強、又不插進身體的角度。
   會反折（上臂轉過頭）、往後掰、手腕折斷的角度都要扣分，也盡量跟上一格一樣，手肘才不會跳 */
const EN=18,WNO=new Set(['fst','ton','non','bow']);
function elbow(o,S,E,H,i,dt){const e=o.ea||(o.ea=[0,0]),s=i?-1:1,b=bodyOf(o);_ti.copy(o.up.quaternion).invert();_a.subVectors(H,S);const l=_a.length();if(l<.05)return;_a.applyQuaternion(_ti).divideScalar(l);_s.copy(S).sub(o.up.position).applyQuaternion(_ti);
  const k=l/2,h=Math.sqrt(Math.max(0,.31*.31-k*k));if(h<.02){E.copy(S).lerp(H,.5);return}
  // 自然的手肘：垂在下面、稍微往外往後；手舉過頭時往外張
  _pp.set(s*(.5+.5*clamp(_a.y,0,1)),-.85,.22-.3*clamp(_a.y,0,1));_pp.addScaledVector(_a,-_pp.dot(_a));if(_pp.lengthSq()<1e-4)_pp.set(s,0,0).addScaledVector(_a,-s*_a.x);_pp.normalize();_w.crossVectors(_a,_pp);
  const grip=(i===0||o.lk>.5&&!o.shield&&!o.off)&&!WNO.has(o.wid)&&o.wdr;if(grip)_d.copy(o.wdr).applyQuaternion(_ti);
  let best=0,bs=1e9;for(let n=0;n<EN;n++){const t=(n/EN*2-1)*Math.PI,c=Math.cos(t)*h,q=Math.sin(t)*h*s;_ee.copy(_a).multiplyScalar(k).addScaledVector(_pp,c).addScaledVector(_w,q);_uu.copy(_ee).divideScalar(.31);
    const ex=_s.x+_ee.x,ey=_s.y+_ee.y,ez=_s.z+_ee.z,hx=_s.x+_a.x*l,hy=_s.y+_a.y*l,hz=_s.z+_a.z*l,out=_uu.x*s;let w=.22*Math.abs(t)+.6*Math.abs(wrapA(t-e[i]));
    w+=14*inB_(b,ex,ey,ez,.05)+10*inB_(b,(ex+hx)/2,(ey+hy)/2,(ez+hz)/2,.05)+4*inB_(b,ex*.55+_s.x*.45,ey*.55+_s.y*.45,ez*.55+_s.z*.45,.04);
    if(_uu.z>.72)w+=9*(_uu.z-.72);if(_uu.z>.12&&out<0)w+=5*-out;if(out<-.72)w+=6*(-.72-out);
    _d1.set(_a.x*l-_ee.x,_a.y*l-_ee.y,_a.z*l-_ee.z).divideScalar(.31);const fd=_d1.dot(_uu);
    // 上臂的內外轉：前臂跟「自然往前彎」差多少
    if(fd<.92&&_uu.y<.6){_sw.setFromUnitVectors(DOWN_,_uu);_rf.set(0,0,-1).applyQuaternion(_sw);const r=_rf.dot(_d1),g=(_rf.y*_d1.z-_rf.z*_d1.y)*_uu.x+(_rf.z*_d1.x-_rf.x*_d1.z)*_uu.y+(_rf.x*_d1.y-_rf.y*_d1.x)*_uu.z,A_=Math.atan2(g,r)*s,ov=A_>1.6?A_-1.6:A_<-1.45?-1.45-A_:0;w+=(1.2+ov*1.6)*(ov>0?1:0)*Math.min(1,(1-fd)*2)}
    if(grip){const c=Math.abs(_d1.dot(_d));if(c>.84)w+=7*(c-.84)}
    if(w<bs){bs=w;best=t}}
  const r=NOFIX.has(o.mst)?24:11;e[i]=wrapA(e[i]+wrapA(best-e[i])*Math.min(1,dt*r));if(o.eaG!==o.wp&&i){o.eaG=o.wp;e[i]=best}
  E.copy(_a).multiplyScalar(k).addScaledVector(_pp,Math.cos(e[i])*h).addScaledVector(_w,Math.sin(e[i])*h*s).applyQuaternion(o.up.quaternion).add(S)}
const _d1=new T.Vector3();
/* 長柄滑握：柄尾會掃進身體時，手往柄尾滑、武器往前送，跟真人揮長柄一樣。回傳往前送多少 */
function slideGrip(o,h,d,dt){let to=0;if(o.wid!=='non'&&!o.off&&!(o.cut&2)){const b=wpnOf(o),g=o.big||1,lo=b.lo*g;if(lo<-.3)for(let i=0;i<=12;i++){const y=lo*(1-i/12);if(inBody(o,_m.copy(h).addScaledVector(d,y),.02)>.015)to=y-lo+.03}to=Math.min(to,.42,Math.max(0,-lo-.12))}
  return o.slg=(o.slg||0)+(to-(o.slg||0))*Math.min(1,dt*(to>(o.slg||0)?45:12))}
/* 手腕：單手武器跟前臂的夾角不超過真人能折的範圍，多出來的由武器轉回來 */
function wrist(o,E,H,d){if(WNO.has(o.wid)||o.lk>.5&&!o.shield&&!o.off)return;_w.subVectors(H,E).normalize();const c=_w.dot(d),m=.87;if(Math.abs(c)<=m)return;const k=Math.sign(c)*m;_v.copy(d).addScaledVector(_w,-c);if(_v.lengthSq()<1e-4)_v.set(0,1,0).addScaledVector(_w,-_w.y);d.copy(_v.normalize()).multiplyScalar(Math.sqrt(1-k*k)).addScaledVector(_w,k)}
/* ---- 跑步拿武器：雙手刀扛在右肩前、長柄夾在身側、單手刀收在腰旁 ---- */
const RUNP={kat:{g:[.27,1.2,.24],d:[.3,.92,-.3],tw:-.3,lean:.24},
  odc:{g:[.27,1.2,.27],d:[.34,.78,-.55],tw:-.38,lean:.24},axe:{g:[.24,1.16,.3],d:[.42,.86,-.28],tw:-.3,lean:.26},ham:{g:[.24,1.12,.3],d:[.5,.84,-.3],tw:-.32,lean:.26,cr:.06},
  scy:{g:[.27,1.08,.27],d:[.36,.88,-.34],tw:-.3,lean:.24},
  spr:{g:[.36,1.0,.06],d:[.04,.16,1],free:1,sg:[-.33,1.14,.22],tw:-.1,lean:.24},trd:{g:[.36,1.0,.06],d:[.04,.18,1],free:1,sg:[-.33,1.14,.22],tw:-.1,lean:.24},
  nag:{g:[.36,1.02,.05],d:[.1,.42,.92],free:1,sg:[-.33,1.14,.22],tw:-.1,lean:.24},gdo:{g:[.37,1.02,.02],d:[.14,.5,.88],free:1,sg:[-.33,1.14,.22],tw:-.1,lean:.2},
  sns:{g:[.37,1.08,.1],d:[.34,.86,-.36],sg:[-.24,1.14,.36],lean:.24,free:1},fst:{g:[.26,1.16,.28],d:[0,.3,1],sg:[-.26,1.16,.28],lean:.3,free:1},ton:{g:[.3,1.1,.24],d:[.18,-.2,-1],od:[-.18,-.2,-1],sg:[-.3,1.1,.24],lean:.3,free:1},
  xbw:{g:[.2,1.06,.26],d:[-.62,.5,.6],lean:.24},knf:{g:[.3,1.12,.24],d:[.1,.8,.5],sg:[-.3,1.12,.24],od:[-.1,.8,.4],lean:.28,free:1},non:{g:[.28,1.14,.24],d:[0,.3,1],sg:[-.28,1.14,.24],lean:.28,free:1},mac:{g:[.4,1.02,-.02],d:[.42,.5,-.75],sg:[-.34,1.1,.24],lean:.36,free:1,cr:.1}};
{const pose0=pose;pose=function(st,ad,t,dur,mir,sh,W){const q=st==='run'&&RUNP[W];if(!q)return pose0(st,ad,t,dur,mir,sh,W);const P={tw:0,sg:[-.32,1.1,.3],k:12,cr:.03,...q};P.g=q.g.slice();P.d=q.d.slice();P.sg=(sh?[-.2,1.14,.38]:P.sg).slice();if(sh)P.free=0;return P}}
/* 長柄的站姿：斜在身前，兩手一前一後，不再把左手塞到右腰後面 */
{const p1=newPose;newPose=function(W,st,ad,t,dur,mir){const r=p1(W,st,ad,t,dur,mir);if(st==='ready'&&(W==='gdo'||W==='nag')){const y=ad[0]==='U'?.12:ad[0]==='D'?-.12:0;return{g:[.31,1.0,.2],d:W==='gdo'?[-.3,.78+y,.52]:[-.24,.5+y,.8],sg:[-.2,1.2,.4],lean:W==='gdo'?-.02:.06,tw:-.3,k:11,cr:.05}}return r};
const s1=spearPose;spearPose=function(st,ad,t,dur){const r=s1(st,ad,t,dur);if(r&&st==='ready'){r.g=[.31,1.0,.14];r.tw=-.32}return r}}
/* 跑步時腳尖跟著離地、落地轉動 */
function footPitch(o,i,q,rn){const k=o.kk>.03&&i===0;if(k)return;const t=(q.pt||0)*rn;o.foot[i].rotation.x=t}
