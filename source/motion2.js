/* ================= 動作第二批：野獸的脊椎與撲擊、十二種絕技的專屬姿勢 =================
   接在 duel-view.js 後面，要先有 motion.js（用到 spr、clamp、ease、wrapA）。
   只算外觀：起手時間、位置、判定都由 beast.js、duel.js 決定，這裡只讀 st、t、dur。 */

/* ---------- 野獸：身體分成前後兩段，脊椎會拱起和拉長 ---------- */
/* 前半跟胸口（up）、後半跟臀部（pel），中間平滑過渡；尾巴跟著臀部 */
function spineB(o){if(o.pel)return;const l=o.S.len;o.pel=new T.Bone();const c=new T.Bone();o.up.add(o.pel,c);o.skel=new T.Skeleton([c,o.pel],[I4.clone(),I4.clone()]);o.pel.add(o.tail);
  for(const m of o.up.children.slice()){if(!m.isMesh||m.isSkinnedMesh)continue;const g=m.geometry,P=g.attributes.position,n=P.count,I=new Uint8Array(n*4),W_=new Float32Array(n*4);for(let i=0;i<n;i++){const q=clamp((P.getZ(i)+.14*l)/(.42*l),0,1),r=q*q*(3-2*q);I[i*4+1]=1;W_[i*4]=1-r;W_[i*4+1]=r}g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W_,4));if(!g.boundingSphere)g.computeBoundingSphere();
    const s=new T.SkinnedMesh(g,m.material);s.bind(o.skel,I4);s.boundingSphere=g.boundingSphere.clone();s.boundingSphere.radius+=.35;s.castShadow=m.castShadow;s.receiveShadow=true;s.baked=1;s.om=m.om;s.gm=m.gm;s.gs=m.gs;s.clone=function(){const q=new T.Mesh(this.geometry,this.material);q.castShadow=this.castShadow;q.receiveShadow=true;return q};o.up.remove(m);o.up.add(s)}}
/* 姿勢參數：pt 前身抬高、dr 壓低、z 往前、bn 拱背（負的是拉長）、sb 側彎、rl 側傾、hp 抬頭、hy 轉頭、jw 張嘴、ty 尾巴抬高、wg 臀部左右扭
   fa、ha 前後腳離地時的 [角度（往前為正）, 伸長程度]；paw 揮爪 [哪一邊, 進度] */
beastPose=function(K,st,ad,t,dur,prev){const S=Math.sin,P={pt:0,dr:0,z:0,bn:0,sb:0,rl:0,hp:0,hy:0,jw:.05,ty:0,wg:0,tw:0,k:11,hop:0,air:0},s=-side(ad),cat=K==='t',bear=K==='g',claw=(cat||bear)&&ad!=='U',u=clamp(t/(dur||1),0,1),
  fly=(q,h)=>{// 起跳拉長 → 空中收腿 → 前腳先伸去落地
    P.k=26;P.air=1;P.hop=h*S(q*3.1416);P.pt=.42-.95*q;P.bn=q<.45?-.34:-.34+1.5*(q-.45);P.hp=.1+.25*q;P.jw=1;P.ty=.5-.9*q;P.fa=[1.25-.75*q,.62+.3*Math.min(1,q*3)];P.ha=q<.55?[-1.15+.2*q,.94]:[-1.04+3.2*(q-.55),.94-.6*(q-.55)]};
  if(st==='wind'){const e=ease(Math.min(1,u*1.6)),h=S(u*30)*.012;P.k=13;P.jw=.35+.3*u;P.ty=.25;
    if(claw){// 重心退到後腿，揮爪那一側的肩膀整個往後拉
      P.pt=(bear?.62:.36)*e;P.bn=bear?-.1:.16*e;P.dr=bear?.02:.06;P.z=-.12*e;P.paw=[s,0];P.tw=-s*.42*e;P.sb=s*.3*e;P.rl=-s*.12*e;P.hp=-.1;P.hy=s*.3*e;P.hop=h}
    else if(K==='b'){P.dr=.12*e;P.z=-.14*e;P.bn=.2*e;P.hp=-.75*e;P.hy=(s||1)*.6*e;P.sb=(s||1)*.22*e;P.rl=-(s||1)*.1*e}
    else{P.dr=.2*e;P.z=-.22*e;P.bn=.42*e;P.pt=-.1*e;P.hp=.18*e;P.hy=s*.32*e;P.sb=s*.18*e;P.hop=h;P.jw=.7}}
  else if(st==='strike'){P.k=36;const q=Math.min(1,t/.13),lg=dur>.3;
    if(claw){P.pt=(bear?.5:.3)-(bear?.5:.38)*q;P.z=.24;P.bn=-.16;P.paw=[s,q];P.tw=s*.5*q;P.sb=-s*.32*q;P.rl=s*.14*q;P.jw=.85;P.hy=-s*.2*q;P.ty=.35}
    else if(lg&&t<.34){fly(t/.34,.36);P.k=34}
    else if(K==='b'){P.z=.32;P.bn=-.18;P.hp=-.75+1.4*q;P.hy=(s||1)*(.6-1.1*q);P.sb=-(s||1)*.2*q;P.pt=.16*q;P.jw=.4}
    else{// 咬住後甩頭
      const b=t>.11;P.z=.42;P.bn=-.26;P.dr=.05;P.hp=-.05;P.jw=b?.02:1.05;P.snap=1;P.hy=b?.38*S((t-.11)*46):-s*.1;P.rl=b?.1*S((t-.11)*46):0}}
  else if(st==='recover'){const e=Math.max(0,1-t/.42);if(prev==='leap'){// 落地：前腳先到，胸口沉下去，後腿再跟上
      P.k=20;P.pt=-.24*e;P.dr=.3*Math.min(1,e*1.4);P.bn=.4*e;P.hp=.35*e;P.ty=.5*e;P.jw=.3}else if(prev==='rush'){P.k=16;P.pt=.16*e;P.dr=.2*e;P.bn=.35*e;P.z=-.12*e}else{P.jw=.2;P.dr=.06*e;P.hp=-.12*e}}
  else if(st==='scrape'){const w=S(t*17);P.hp=-.62;P.dr=.1;P.pt=-.12;P.bn=.22;P.scr=w;P.jw=.3;P.z=-.08+.03*w;P.hy=.08*S(t*8.5);P.ty=.6;P.rl=.03*w}
  else if(st==='rush'){P.hp=K==='b'?-.5:-.3;P.run=1;P.jw=.5;P.k=18;P.ty=.4}
  else if(st==='crouch'){const g=clamp((u-.72)/.28,0,1);// 先伏低、扭屁股瞄準；最後把背拱起來蓄力
    P.k=g?17:10;P.pt=-.2+.14*g;P.dr=.34+.08*g;P.z=-.12-.24*g;P.bn=-.2+.85*g;P.hp=.24;P.jw=.25+.6*g;P.wg=g?0:.12*S(t*21)*Math.min(1,u*3);P.ty=g?-.1:.35;P.tl=1}
  else if(st==='leap'){fly(u,bear?1:1.05)}
  else if(st==='spin'){const e=ease(Math.min(1,u*1.7));P.k=10;P.pt=1.14*e;P.bn=-.16*e;P.air=e;P.up=1;P.fa=[1.75,.8];P.jw=1;P.hp=.12;P.rl=.05*S(t*9);P.fo=1}
  else if(st==='spinning'){const q=Math.min(1,t/.1);P.k=36;P.pt=1.0-1.14*q;P.bn=.35*q;P.dr=.16*q;P.hp=-.3;P.jw=.7}
  else if(st==='roar'){const e=ease(Math.min(1,t/.35)),h=S(t*50);P.k=11;if(bear){P.pt=1.0*e;P.up=1;P.air=e;P.fo=1;P.fa=[1.5,.7];P.bn=-.2;P.rl=.04*h}else{P.pt=.18;P.bn=-.14;P.dr=.06}P.hp=t<.35?-.2:.45+.03*h;P.hy=.16*S(t*6);P.jw=t<.3?.2:1.15}
  else if(st==='emote'){P.pt=.52;P.dr=.1;P.bn=.12;P.hp=.75;P.jw=.7;P.k=6}
  else if(st==='hit'){P.k=22;P.z=-.14;P.dr=.08;P.bn=.3;P.jw=.8;P.hp=-.2;P.ty=-.5}
  else if(st==='stag'){const w=S(t*5.5);P.dr=.18;P.hp=-.5+.1*S(t*11);P.hy=.35*w;P.sb=.18*w;P.rl=.1*S(t*5.5-.9);P.jw=.35;P.ty=-.6}
  else if(st==='hop'||st==='back'||st==='roll'){const q=clamp(t/.36,0,1);P.air=q<1?1:0;P.hop=.3*S(q*3.1416);P.pt=.2-.36*q;P.bn=.34*S(q*3.1416);P.k=22;P.fa=[.35+.3*q,.62];P.ha=[.3-.5*q,.62]}
  else if(st==='fear'){P.dr=.2;P.hp=-.3;P.bn=.35;P.ty=-.8}else if(st==='dead'){P.hp=-.25;P.jw=.4;P.k=7;P.ty=-.4}
  return P};
const GW=[.75,.25,.5,0],GG=[.5,.6,.1,0],V0=new T.Vector3(),V1=new T.Vector3(),qr=new T.Quaternion();
animateB=function(o,a,dt){const{x,y,f,st,ad,t,dur}=a,S=o.S,v=o.v,K=o.K,Z=o.root.scale.x;spineB(o);let sp=0,fw=0,rt_=0,yr=0;
  if(o.px!==null&&dt>0){const dx=x-o.px,dy=y-o.py;sp=Math.min(11,Math.hypot(dx,dy)/dt);fw=(dx*Math.cos(f)+dy*Math.sin(f))/dt;rt_=(-dx*Math.sin(f)+dy*Math.cos(f))/dt;yr=clamp(wrapA(f-(o.pf??f))/dt,-5,5)}
  const e10=Math.min(1,dt*10);o.px=x;o.py=y;o.pf=f;o.sp+=(sp-o.sp)*e10;o.lvf=(o.lvf||0)+(fw-(o.lvf||0))*e10;o.lvr=(o.lvr||0)+(rt_-(o.lvr||0))*e10;o.yr=(o.yr||0)+(yr-(o.yr||0))*Math.min(1,dt*7);
  if(st!==o.mst){const q=v.sv||(v.sv={});if(st==='hit'||st==='stag'){const r=(o.fl=-(o.fl||1));q.hy=(q.hy||0)+7*r;q.sb=(q.sb||0)+5*r;q.rl=(q.rl||0)+2.4*r}o.pst=o.mst;o.mst=st}
  const P=beastPose(K,st,ad,t,dur||1,o.pst),w=P.k*1.45,dead=st==='dead';
  for(const[q,k,z]of[['pt',1,.82],['dr',1,.85],['z',1,.85],['bn',1,.72],['sb',.8,.7],['rl',.8,.7],['tw',1,.8],['hp',.8,.66],['hy',P.snap?1.4:.8,.66],['ty',.55,.5],['wg',2,.9]])spr(v,q,P[q],w*k,z,dt);v.jw+=(P.jw-v.jw)*Math.min(1,dt*(P.snap?48:P.k+4));v.air=(v.air||0)+(P.air-(v.air||0))*Math.min(1,dt*(P.up?9:24));
  const ct=o.cut>0?o.cut:0,nc=[2,4,8,16].filter(b=>ct&b).length,run=(o.sp>3.2||P.run)&&!dead,vz=o.sp/Z;o.rn=(o.rn||0)+((run?1:0)-(o.rn||0))*Math.min(1,dt*8);
  // 步幅跟著速度算，腳踩在地上時不會滑
  const rn=o.rn,mv=dead?0:Math.min(1,o.sp/1.2),D=.62-.3*rn,Am=S.leg*(.5+.22*Math.min(1,vz/3)+.62*rn);if(o.sp>.12)o.ph+=dt*Math.min(24,Math.max(3,vz*D*Math.PI/Am));const c=o.ph/6.2832,W=q=>Math.cos(6.2832*(c-q)),gal=rn*mv;
  // 倒下：腿先軟，再往側邊倒
  if(dead){const q=clamp((t-.14)/.46,0,1);o.fall=Math.max(o.fall,q*q);if(t>.6&&t<.8)o.fall=1-.04*Math.sin((t-.6)/.2*3.14)}else o.fall+=(0-o.fall)*Math.min(1,dt*9);const buck=dead?.4*Math.min(1,t/.2):0;
  const l=S.len/2,br=(o.sp<.4&&!dead?1:0)*Math.sin(clock_t*2.4+x),pt=v.pt+gal*.1*W(.32)*(1-(v.air||0)),bn=v.bn+gal*(K==='w'||K==='t'?.42:.26)*W(.06)+.012*br,bob=gal*.06*W(.42)*S.hip/.62+(1-rn)*mv*.018*Math.cos(o.ph*2)+.008*br,drop=(v.dr+buck)*S.hip+(nc?.12:0)*S.hip,yaw=v.sb+clamp(-o.yr*.07,-.3,.3)+(1-rn)*mv*.07*W(.5);
  o.root.rotation.order='YXZ';o.root.position.set(x,(P.hop||0)+o.fall*S.r*.55,y);o.root.rotation.set(0,-f-Math.PI/2,o.fall*1.5);
  qa.setFromEuler(el.set(pt,-v.tw,v.rl+clamp(-o.yr*.03*rn,-.16,.16),'YXZ'));o.up.quaternion.copy(qa);o.up.position.set(v.wg*.35,S.hip+bob-drop+Math.sin(pt)*l*(pt>0?1:-.6)-o.fall*S.hip*.45,-v.z+(1-Math.cos(pt))*l*(pt>0?1:0));
  // 後半身：繞著腰彎，尾巴最後才跟上
  el.set(bn,yaw+v.wg,0,'YXZ');qp.setFromEuler(el);o.pel.quaternion.copy(qp);V0.set(0,0,.06*S.len);o.pel.position.copy(V0).sub(V1.copy(V0).applyQuaternion(qp));
  o.nk.rotation.set(-pt*.55+v.hp*.7-bob*1.2,-yaw*.5+v.tw*.5+v.hy*.45,0);o.hd.rotation.set(v.hp*.6-pt*.2+gal*.08*W(.5),(a.look||0)*(st==='ready'?1:.4)+v.hy*.6,v.hy*-.25);o.jaw.rotation.x=-v.jw*.7;
  spr(v,'tx',-.72+.3*gal+v.ty+.22*gal*W(.3)-bn*.5,11,.45,dt);spr(v,'tz',(P.tl?.55:.32)*Math.sin(clock_t*(P.tl?10:2.8)+x)*(1-.5*gal)+clamp(o.yr*.16,-.7,.7)-yaw*.6,9,.45,dt);o.tail.rotation.set(v.tx,v.tz,0);
  const E=new T.Vector3(),F=new T.Vector3(),A0=new T.Vector3(),pole=new T.Vector3(),dl=Math.hypot(o.lvr,o.lvf)||1,dr=o.lvr/dl,df=o.lvf/dl,th=-f-Math.PI/2,C_=Math.cos(th),S_=Math.sin(th),R=o.ft||(o.ft=[0,1,2,3].map(()=>({t:-1}))),free_=v.air>.05||dead||P.scr||mv>.3;
  for(let i=0;i<4;i++){const s=i%2?-1:1,fr=i<2,q=R[i];A0.set(s*S.r*.72,-S.r*.25,(fr?-1:1)*l*.9);if(!fr)A0.applyQuaternion(qp).add(o.pel.position);A0.applyQuaternion(qa).add(o.up.position);
    const ph=((c-(GW[i]+(GG[i]-GW[i])*rn))%1+1)%1;let p,up;if(ph<D){p=1-2*ph/D;up=0}else{const e=(ph-D)/(1-D);p=-1+2*ease(e);up=Math.sin(e*Math.PI)*(.3+.3*rn)*S.leg}
    F.set(s*S.r*.78+p*Am*dr*mv+(fr?0:v.wg*.3),0,(fr?-1:1)*l*.9+(fr?.02:.04-Math.max(0,v.bn)*.22*S.len)-v.z*.35-p*Am*df*mv);let lift=up*mv;
    // 站著時腳釘在地上，身體移開太多才換腳
    const wx=x+(F.x*C_+F.z*S_)*Z,wy=y+(-F.x*S_+F.z*C_)*Z;if(free_||q.x===undefined){q.x=wx;q.y=wy;q.t=-1}else{const e=Math.hypot(wx-q.x,wy-q.y)/Z;if(q.t<0&&(e>.11*S.head+.03)&&(R[i^1].t<0||e>.4)){q.t=0;q.x0=q.x;q.y0=q.y}
      if(q.t>=0){q.t+=dt/(st==='strike'?.09:.17);const k=ease(Math.min(1,q.t));q.x=q.x0+(wx-q.x0)*k;q.y=q.y0+(wy-q.y0)*k;lift+=.09*Math.sin(Math.PI*Math.min(1,q.t));if(q.t>=1)q.t=-1}const X=(q.x-x)/Z,Y=(q.y-y)/Z;F.x=X*C_-Y*S_;F.z=X*S_+Y*C_}
    F.y=.05*S.head+lift;
    if(P.scr&&i===0){F.z+=.18*P.scr;F.y+=.12*Math.max(0,-P.scr)}
    const leg=fr?P.fa:P.ha;if(v.air>.02&&leg&&!(P.fo&&!fr)){const r=S.leg*2*leg[1];V1.set(A0.x*(P.up?1.5:1.05),A0.y-Math.cos(leg[0])*r,A0.z-Math.sin(leg[0])*r+(i%2?.05:-.05));F.lerp(V1,v.air)}
    if(P.paw&&fr&&s===P.paw[0]){const q=P.paw[1];F.set(s*(S.r*1.7-q*S.r*2.9),S.hip*(q?1.35-.85*q:1.7),-l-S.leg*(q?1.25:.35));if(st==='strike'){o.root.updateMatrixWorld();const b=o.root.localToWorld(F.clone().add(new T.Vector3(0,.12,0))),c=o.root.localToWorld(F.clone().add(new T.Vector3(0,-.14,-.12)));trail(o,b,c,a.hv?2:1)}}
    if(o.fall>.05)F.lerp(E.set(A0.x*(s>0?1:.7),A0.y-S.leg*1.55,A0.z+(fr?-.3:.3)*S.leg+(i%2?.1:-.06)),o.fall);
    pole.set(0,.1,fr?1:-1);ik(A0,F,S.leg,S.leg,pole,E);if(ct&[2,4,8,16][i]){E.lerp(A0,.35);o.cap[['l','r','tl','tr'][i]].position.copy(E)}span(o.th[i],A0,E);span(o.sh[i],E,F);o.foot[i].position.copy(F).add(V1.set(0,-.01,-S.r*.18));o.foot[i].rotation.x=dead?0:clamp(-lift*2.2,-.7,0)-(v.air||0)*(leg&&!P.up?.5:0)}
  if(ct&1)o.cap.h.position.copy(L(0,S.r*.45,l*1.15)).applyQuaternion(qa).add(o.up.position)};

/* ---------- 絕技：起手（cast）和施放各有自己的姿勢，遠遠看輪廓就知道是哪一招 ----------
   U[id]＝[起手(q 0→1,t), 施放(t)]。g 右手、d 武器方向、sg 左手（右、上、前） */
const UP_=(g,d,sg,q)=>({g,d,sg,lean:0,tw:0,k:15,cr:.06,free:1,lg:0,rl:0,hd:0,...q}),SI=Math.sin;
const ULT={
  // 心眼：收刀立在身前靜止 → 刀橫到眼前
  eye:[q=>UP_([.06,1.12,.36],[0,1,.02],[-.02,.98,.36],{cr:.22,hd:.4,k:13}),t=>UP_([.44,1.6,.36],[-1,.02,.04],[-.3,1.62,.4],{cr:.2,tw:.15,k:t<.12?26:12,lg:.25})],
  // 決鬥：武器甩到身後、挺胸 → 直直指著對手，另一手背在腰後
  dule:[q=>UP_([.66,1.0,-.3],[.8,-.55,-.5],[-.06,1.36,.26],{lean:-.2,tw:-.85,k:14,lg:.2}),t=>UP_([.16,1.5,.6],[-.02,.02,1],[-.2,1.0,-.24],{tw:.8,lean:.1,k:t<.14?34:14,lg:-.34,cr:.12})],
  // 青龍斬：刀拖在背後壓到最低 → 掄到最高 → 劈下（0.52 秒，和劍氣同時）
  azur:[q=>UP_([.58,.8,-.3],[.5,-.2,-1],[-.34,1.0,.42],{lean:.52,tw:-1.05,cr:.34,k:14,lg:.36}),t=>t<.52?UP_([.2,2.02,-.12],[.35,.72,-.75],0,{lean:-.34,tw:-.7,cr:t<.34?.05:.16,k:t<.3?13:18,lg:.3,free:0,hop:t>.3?.16*SI((t-.3)/.22*3.14):0}):0],
  // 聖護：單膝壓低，武器往下插、低頭 → 高舉向天，左手張開
  holy:[q=>UP_([.03,1.2,.44],[0,-1,.03],[-.05,1.26,.44],{cr:.34,hd:.6,lean:.2,k:13,lg:.34}),t=>UP_([.14,2.0,.08],[0,1,.02],[-.66,1.5,.1],{lean:-.16,hd:-.4,cr:0,k:t<.15?24:12})],
  // 狂暴：縮成一團、雙手交叉 → 整個炸開仰頭大吼
  bers:[q=>UP_([-.16,1.22+.012*SI(q*40),.36],[-.6,.7,.15],[.16,1.3,.34],{lean:.62,cr:.32,hd:.35,k:14}),t=>{const j=.02*SI(t*52);return UP_([.74+j,1.62,-.1],[.75,.65,-.05],[-.74-j,1.62,-.1],{lean:-.4,cr:.16,hd:-.55,k:t<.12?34:12,lg:.18})}],
  // 誓死不退：雙手把武器橫舉過頭 → 往下一頓，馬步站死
  tmop:[q=>UP_([.42,1.98,.04],[-1,.02,0],[-.42,1.98,.04],{lean:-.12,k:14,hd:-.2}),t=>UP_([.46,1.16,.42],[-1,.04,.05],[-.42,1.18,.42],{cr:.34,lean:.14,k:t<.12?40:12,lg:.42,hd:-.1+.02*SI(t*44)})],
  // 喚獵犬：手指放進嘴裡吹哨、身體後仰 → 手往前一揮
  houn:[q=>UP_([.44,.82,.02],[.4,-.9,.1],[-.03,1.56,.2],{lean:-.26,hd:-.25,tw:-.25,k:15}),t=>t<.16?UP_([.44,.82,.02],[.4,-.9,.1],[-.03,1.56,.2],{lean:-.3,hd:-.3,tw:-.25}):UP_([.5,.86,-.14],[.5,-.85,-.1],[-.08,1.42,.62],{lean:.3,tw:-.6,k:26,lg:-.3,cr:.14})],
  // 海東青：手臂壓到膝邊 → 往天上一送，抬頭看
  hawk:[q=>UP_([.42,.84,-.12],[.4,-.8,-.2],[-.3,.62,.5],{lean:.6,cr:.32,tw:.35,k:14,hd:.1}),t=>t<.12?UP_([.42,.84,-.12],[.4,-.8,-.2],[-.3,.7,.5],{lean:.5,cr:.3,tw:.3}):UP_([.44,.86,-.05],[.4,-.8,-.1],[-.3,2.0,.18],{lean:-.26,hd:-.55,tw:-.1,k:28,cr:0,lg:.12})],
  // 煙霧彈：左手高舉過頭後方 → 往腳下一砸，整個人蹲進煙裡
  smok:[q=>UP_([.36,1.0,.3],[.2,-.3,-1],[-.46,1.98,-.2],{lean:-.24,tw:.5,k:16,lg:.24}),t=>UP_([.5,1.0,-.35],[.5,.3,-1],[-.12,.5,.5],{lean:.75,cr:.36,tw:-.35,hd:-.3,k:t<.1?44:14,lg:-.2})],
  // 調息：雙臂平平張開 → 慢慢收到胸前合掌
  heal:[q=>UP_([.7,1.36,.06],[.35,.92,0],[-.7,1.36,.06],{hd:-.2,k:11}),t=>{const e=ease(Math.min(1,t/.35)),b=.02*SI(t*5);return UP_([.7-.62*e,1.36-.06*e+b,.06+.3*e],[.35-.3*e,1,0],[-.7+.66*e,1.36-.06*e+b,.06+.3*e],{hd:.45*e,cr:.14*e,k:13})}],
  // 戰場本能：武器扛在肩上歪頭 → 在手裡轉一圈再架好
  inst:[q=>UP_([.28,1.42,.1],[.12,.62,-.8],[-.4,.98,.02],{lean:-.18,tw:.35,hr:.35,k:14,lg:.1}),t=>{const e=ease(Math.min(1,t/.32)),h=.9-e*6.283;return t<.34?UP_([.42,1.28,.34],[.12,SI(h+.6),-Math.cos(h+.6)],[-.36,1.2,.3],{k:48,tw:-.2,cr:.08}):UP_([.2,1.2,.44],[-.05,.75,.65],[-.3,1.25,.4],{k:18,cr:.16,lg:-.24,lean:.12})}],
  // 豹神附身：四肢著地、抬頭盯著 → 連續飛撲
  jagu:[q=>UP_([.36,.42,.5],[.5,-.1,.6],[-.34,.36,.56],{lean:1.06,cr:.38,hd:.75,k:15,lg:.2,rl:.04*SI(q*24)}),t=>{const u=t%.4,n=t/.4|0;return u<.17?UP_([.3,1.55,.62],[.4,.7,.5],[-.3,1.6,.66],{lean:.95,hd:.5,k:34,hop:.75*SI(u/.17*3.14),cr:.05}):n%2?UP_([.5-.9*Math.min(1,(u-.17)/.09),1.5-.7*Math.min(1,(u-.17)/.09),.55],[-.4,-.2,.9],[-.46,1.3,-.1],{lean:.5,tw:.7,k:46,cr:.26,lg:-.3}):UP_([.46,1.25,-.12],[.5,.6,.1],[-.5+.9*Math.min(1,(u-.17)/.09),1.55-.7*Math.min(1,(u-.17)/.09),.6],{lean:.5,tw:-.7,k:46,cr:.26,lg:.3})}]};
let cast_='';
{const pose1=pose;pose=function(st,ad,t,dur,mir,sh,W){if(cast_&&st==='wind'){const P=ULT[cast_][0](clamp(t/.38,0,1),t);if(sh)P.sh_=1;return P}return pose1(st,ad,t,dur,mir,sh,W)};
 const skill2=newSkillPose;newSkillPose=function(id,t,sh,W,p_){const u=ULT[id],P=u&&u[1](t);return P||skill2(id,t,sh,W,p_)};
 const animate2=animate;animate=function(o,a,dt){cast_=a.st==='wind'&&ULT[a.cs]?a.cs:'';animate2(o,a,dt);cast_=''}}
for(const k in ULT)if(k!=='azur'&&k!=='jagu')NOTR.add(k);
