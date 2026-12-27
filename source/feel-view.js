/* ================= 普通攻擊的姿勢：依武器和連段第幾下換動作 =================
   接在 motion3.js 後面。包住 pose()，只在真的普通攻擊時作用；技能、格擋、站姿照舊。
   判定在 feel.js，這裡只有外觀。方向仍跟著 ad，舉刀時看得出要從哪邊砍。 */
let FA=null;
{const an0=animate;animate=function(o,a,dt){const F=FEEL[a.w];FA=F&&!a.cs&&(a.st==='wind'||a.st==='strike'||a.st==='recover')&&a.ad!=='S'&&!(a.ad==='T'&&RNG.has(a.w))?a:null;
  if(FA){const last=(a.fi|0)===F.s.length-1&&F.s.length>1||a.fi>7&&!!FEEL2[a.w];o.tl=[.11,.14,.19,.23][F.wt]*(last?1.25:1);o.tc=last&&(a.ad!=='T'||a.fi>7)?'#ffd98a':''}else{o.tl=.14;o.tc=''}
  if(a.st!==o.fst){if(a.st==='strike')o.tr=null;o.fst=a.st}   // 每一刀自己一道刀光，不跟上一刀連在一起
 
  try{an0(o,a,dt)}finally{FA=null}}}
const mix3=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*q),path3=(A,q)=>{const n=A.length-1,i=Math.min(n-1,q*n|0);return mix3(A[i],A[i+1],q*n-i)};
/* 每種動作：wind 舉刀、cut 出刀（q 0→1），s＝1 從右邊來、-1 從左邊來 */
const FMO={
  // 大弧橫掃：刀離身體最遠，整個身體跟著轉
  wide:{wind:(P,s,v)=>({...P,g:[.68*s,1.12+v*.42,-.2],d:[1.1*s,.16+v*.42,-.55],tw:-s*1.25,cr:.2-v*.06,lean:.02,lg:.36}),
    cut:(P,s,v,q)=>({...P,g:path3([[.66*s,1.14+v*.4,-.05],[.26*s,1.14+v*.14,.66],[-.52*s,1.08-v*.26,.3]],q),d:path3([[1.1*s,.14+v*.35,-.35],[.3*s,.02,1],[-1.1*s,-.05-v*.3,.05]],q),tw:s*(-1.15+2.25*q),lean:.2,cr:.24,lg:-.36})},
  // 由下往上撩
  rise:{wind:(P,s)=>({...P,g:[.68*s,.84,-.1],d:[1.15*s,-.42,-.3],tw:-s*1.0,cr:.32,lean:.22,lg:.3}),
    cut:(P,s,v,q)=>({...P,g:path3([[.64*s,.84,.02],[.12*s,1.12,.68],[-.34*s,1.78,.34]],q),d:path3([[1*s,-.45,-.05],[.18*s,.05,1],[-.5*s,1,.15]],q),tw:s*(-.9+1.7*q),lean:.24-.26*q,cr:.3-.22*q,lg:-.3})},
  // 轉一整圈
  spin:{wind:(P,s)=>({...P,g:[.62*s,1.12,-.12],d:[1.1*s,.04,-.45],tw:-s*1.3,cr:.26,lean:.1,lg:.3}),
    cut:(P,s,v,q)=>({...P,g:[.5*s*(1-q)-.3*s*q,1.12,.4],d:[1*s*(1-q)-.9*s*q,.02,.55],tw:s*(-.7+1.2*q),cr:.22,lean:.14,lg:0,spun:s*6.2832*q})},
  // 高舉過頭砸地
  slam:{wind:(P,s,v,h)=>({...P,g:[.05+.14*s*h,2.06,-.14],d:[.1+.35*s*h,.62,-.8],lean:-.36,cr:.04,tw:-.25*s*h,lg:.24}),
    cut:(P,s,v,q)=>({...P,g:path3([[.05,2.02,.05],[.02,1.55,.62],[.02,.72,.68]],q),d:path3([[0,.8,-.4],[0,.45,1],[0,-.42,1]],q),lean:-.1+.62*q,cr:.38*q,lg:-.36*q,hop:.24*Math.sin(Math.min(1,q*1.3)*3.14)*(q<.77?1:0)})},
  // 踏大步的長刺
  lunge:{wind:P=>({...P,cr:(P.cr||0)+.1,tw:(P.tw||0)*1.15,lg:.42}),cut:(P,s,v,q)=>({...P,g:[P.g[0],P.g[1],P.g[2]+.1*q],lean:(P.lean||0)+.12*q,cr:(P.cr||0)+.08,lg:-.55})},
  // 刺進去再往上挑
  lift:{wind:P=>({...P,g:[P.g[0],P.g[1]-.16,P.g[2]],d:[P.d[0],P.d[1]-.35,P.d[2]],cr:(P.cr||0)+.14,lg:.4}),
    cut:(P,s,v,q)=>({...P,g:path3([[.14,.95,0],[.12,1.02,.74],[.12,1.42,.55]],q),d:path3([[-.06,-.25,1],[-.05,-.12,1],[-.05,.95,.75]],q),lean:.36-.4*q,cr:.28-.2*q,tw:.4,lg:-.4})},
  // 劍盾的收尾：盾往前撞
  bash:{wind:P=>({...P,g:[.46,1.05,-.12],d:[.35,.8,-.5],sg:[-.32,1.2,.02],tw:.75,cr:.2,lean:-.06,lg:.3}),
    cut:(P,s,v,q)=>({...P,g:[.46,1.05,-.1],d:[.35,.8,-.5],sg:[-.18+.16*q,1.26,.2+.62*q],tw:.7-1.3*q,cr:.16,lean:.1+.3*q,lg:-.4})},
  // 雙刀交叉斬
  cross:{wind:P=>({...P,g:[.64,1.74,-.06],d:[.85,.85,-.15],tw:0,lean:-.2,cr:.12,lg:.3,free:0}),
    cut:(P,s,v,q)=>({...P,g:path3([[.6,1.7,.05],[.12,1.3,.66],[-.2,.92,.5]],q),d:path3([[.8,.8,0],[.1,.1,1],[-.75,-.45,.6]],q),tw:0,lean:.1+.3*q,cr:.2,lg:-.34,free:0})},
  // 上鉤拳
  upper:{wind:P=>({...P,g:[.36,.78,-.1],d:[0,.2,1],sg:[-.14,1.4,.36],od:[0,.4,1],tw:-1.0,cr:.36,lean:.26,lg:.2}),
    cut:(P,s,v,q)=>({...P,g:path3([[.34,.8,.1],[.12,1.2,.52],[.03,1.92,.4]],q),d:path3([[0,.2,1],[0,.7,.7],[0,1,.1]],q),sg:[-.2,1.3,.3],od:[0,.4,1],tw:-.8+1.5*q,cr:.34-.34*q,lean:.2-.3*q,lg:-.2,hop:.2*q})}};
FMO.over=FMO.slam;   // 只有姿勢，沒有震地
// 跳起來往下劈
FMO.jump={wind:(P,s,v,h)=>({...FMO.slam.wind(P,s,v,h),cr:.3,lean:-.2}),cut:(P,s,v,q)=>({...FMO.slam.cut(P,s,v,q),hop:.5*Math.sin(Math.min(1,q*1.25)*3.14)*(q<.8?1:0)})};
// 蹲低掃腳
FMO.low={wind:(P,s)=>({...P,g:[.66*s,.82,-.06],d:[1.1*s,-.12,-.5],tw:-s*1.2,cr:.42,lean:.3,lg:.42}),
  cut:(P,s,v,q)=>({...P,g:path3([[.62*s,.8,.1],[.2*s,.72,.66],[-.46*s,.8,.36]],q),d:path3([[1.1*s,-.16,-.2],[.25*s,-.3,1],[-1.1*s,-.14,.15]],q),tw:s*(-1.1+2.1*q),cr:.44,lean:.36,lg:-.5})};
// 邊退邊砍
FMO.back={wind:(P,s,v)=>({...P,g:[.6*s,1.3+v*.3,.06],d:[.9*s,.5+v*.2,-.35],tw:-s*1.0,cr:.18,lean:.16,lg:-.3}),
  cut:(P,s,v,q)=>({...P,g:path3([[.56*s,1.34,.16],[.14*s,1.16,.62],[-.46*s,.98,.22]],q),d:path3([[.95*s,.45,-.1],[.2*s,.0,1],[-1*s,-.3,.1]],q),tw:s*(-.9+1.9*q),lean:.12-.26*q,cr:.16,lg:.42})};
{const p0=pose;pose=function(st,ad,t,dur,mir,sh,W){const a=FA;if(!a||a.st!==st||!FEEL[W])return p0(st,ad,t,dur,mir,sh,W);
  const F=FEEL[W],X2=a.fi>7&&FEEL2[W],i=X2?0:Math.min(a.fi|0,F.s.length-1),m=X2?X2[a.fi-8]:ad==='T'?F.t:F.s[i],mo=ad==='T'&&!(X2||(m[4]||{}).vt)?'':(m[4]||{}).mo||'',wt=F.wt,heavy=wt>1,hold=heavy?.78:.55,
    // 輕的一路快過去，重的先慢後快
    e=x=>heavy?Math.pow(x,1.7):Math.pow(x,.85),q=st==='recover'?1:e(clamp(t/Math.max(.08,(dur||.2)*.86),0,1));
  // 拳套和枴棍左右手輪流
  let A=ad;if(mo==='jab'||mo==='hook')A=ad[0]+(i%2?'L':'R');
  const B=(s_,q_)=>p0(s_,A,s_==='strike'?q_*.15:t,s_==='strike'?.17:dur,mir,sh,W);
  if(st==='recover'){if(t>dur*hold){const R=p0('ready',ad==='T'?'U':ad,0,1,mir,sh,W);return heavy?{...R,k:9}:R}}
  let P=st==='wind'?B('wind',0):B('strike',q);if(!P||!P.g)return P;
  const s=(side(ad)||1)*mir,v=ad[0]==='U'?1:ad[0]==='D'?-.6:0,h=side(ad)?1:0,M_=FMO[mo];
  if(M_)P=st==='wind'?M_.wind(P,s,v,h):M_.cut(P,s,v,q);
  else if(mo==='alt'&&st==='wind'){const G=[.2,1.12,.4],E_=[.1,.7,.7];P={...P,free:1,tw:(i%2?1:-1)*.75,cr:.16};if(i%2){P.sg=[-P.g[0],P.g[1],P.g[2]];P.od=[-P.d[0],P.d[1],P.d[2]];P.g=G;P.d=E_}else{P.sg=[-G[0],G[1],G[2]];P.od=[-E_[0],E_[1],E_[2]]}}
  else if(mo==='alt'){const u=clamp(q*1.7,0,1),w=clamp(q*1.7-.7,0,1),x=B('strike',u),y=B('strike',w);P={...x,free:1,sg:[-y.g[0],y.g[1],y.g[2]],od:[-y.d[0],y.d[1],y.d[2]]};if(i%2){P.g=y.g;P.d=y.d;P.sg=[-x.g[0],x.g[1],x.g[2]];P.od=[-x.d[0],x.d[1],x.d[2]]}}
  else if(mo==='hook'){const R=A.endsWith('R')?1:-1,g=st==='wind'?[.66,1.36,.02]:path3([[.62,1.36,.15],[.34,1.42,.6],[-.12,1.42,.56]],q),d=st==='wind'?[.5,.05,.9]:path3([[.5,.05,.9],[-.3,0,1],[-1,0,.3]],q);P={...P,tw:R*(st==='wind'?-1.15:-.7+1.6*q)};if(R>0){P.g=g;P.d=W==='ton'?[d[0],d[1],-d[2]]:d}else{P.sg=[-g[0],g[1],g[2]];P.od=W==='ton'?[-d[0],d[1],-d[2]]:[-d[0],d[1],d[2]]}}
  P={...P};
  if(st==='wind'){if(heavy){P.k=9;P.lean=(P.lean||0)-.08;P.lg=(P.lg||0)*1.25}else if(!wt)P.k=19}
  else{P.k=60;if(heavy){P.cr=(P.cr||0)+.07*q;P.lean=(P.lean||0)+.07*q;if(st==='recover'){P.k=52;P.lean+=.05*Math.sin(Math.min(1,t/(dur*hold))*3.14)}}}
  return P}}
