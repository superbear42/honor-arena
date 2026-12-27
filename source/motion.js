/* ================= 角色動作：骨盆、脊椎、腳步、慣性 =================
   取代 view3.js 原本的 animate。只算外觀：姿勢從 pose() 來，判定、起手時間、位置都不碰。
   骨架：root（位置、朝向）→ up（胸口）→ pel（骨盆，跟胸口之間的腰會彎）；手腳用 ik。 */
/* 各職業站姿：cr 蹲低、ln 前傾、yw 側身（正數＝右肩在前）、wd 兩腳加寬、sw 左右晃、br 呼吸幅度、rl 跑步前傾 */
const STY={s:{cr:.07,ln:.045,yw:-.18,wd:.042,sw:.006,br:.9,rl:.05},k:{cr:.014,ln:-.03,yw:-.12,wd:.028,sw:.004,br:1.1,rl:-.06},v:{cr:.07,ln:.135,yw:.1,wd:.084,sw:.02,br:1.5,rl:.04},n:{cr:.182,ln:.3,yw:-.35,wd:.07,sw:.008,br:.6,rl:.26},m:{cr:.056,ln:0,yw:-.2,wd:.042,sw:.006,br:.7,rl:0},d:{cr:.098,ln:.15,yw:-.32,wd:.084,sw:.012,br:1.2,rl:.05},h:{cr:.042,ln:.045,yw:-.28,wd:.014,sw:.006,br:.7,rl:.08},l:{cr:.07,ln:-.045,yw:.42,wd:.014,sw:.01,br:.8,rl:0},p:{cr:.098,ln:.12,yw:-.26,wd:.07,sw:.006,br:1,rl:.1},o:{cr:.112,ln:.09,yw:.08,wd:.126,sw:.014,br:1.1,rl:.02},z:{cr:.224,ln:.3,yw:.18,wd:.112,sw:.022,br:.9,rl:.3},u:{cr:.028,ln:-.075,yw:-.22,wd:.07,sw:.005,br:1.2,rl:-.03}},STY0={cr:.03,ln:0,yw:0,wd:0,sw:.006,br:1,rl:0};
/* 重的武器收得慢、會被自己的重量帶過頭 */
const HEAVY=new Set(['axe','ham','gdo','scy','nag','odc','trd','mac']);
/* 彈簧：會先加速再減速，停下來時稍微過頭。w 快慢、z 阻尼（1 不過頭） */
function spr(o,q,to,w,z,dt){const V=o.sv||(o.sv={});let x=o[q]??to,v=V[q]||0;const n=Math.min(10,Math.ceil(w*dt/.35)||1),h=Math.min(dt,.1)/n;for(let i=0;i<n;i++){v+=(w*w*(to-x)-2*z*w*v)*h;x+=v*h}V[q]=v;return o[q]=x}
/* 出刀時直接追上目標，並記住速度，收招時才有慣性 */
const AX=['x','y','z'];
function sprV(o,q,to,w,z,dt,snap){const V=o.sv||(o.sv={}),v=o[q],b=V[q]||(V[q]=[0,0,0]);for(let i=0;i<3;i++){const c=AX[i],t=i===2?-to[2]:to[i];if(snap){const x=v[c]+(t-v[c])*Math.min(1,dt*snap);if(dt>0)b[i]=clamp((x-v[c])/dt,-9,9)*.45;v[c]=x}else{const n=Math.min(10,Math.ceil(w*dt/.35)||1),h=Math.min(dt,.1)/n;let x=v[c],u=b[i];for(let j=0;j<n;j++){u+=(w*w*(t-x)-2*z*w*u)*h;x+=u*h}v[c]=x;b[i]=u}}}
/* 裙甲、腰布、下襬：跟著大腿走。前片只被往前抬的腿推起來、後片只被往後踢的腿推起來，腿才不會穿出來。
   骨頭 2～5＝右前、左前、右後、左後 */
const sm_=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
function skW(x,y,z,I,W_,j){const k=sm_((.92-y)/.26)*(1-sm_((Math.abs(z)-.33)/.06));if(k<.01)return;const r=sm_((x+.1)/.2),f=sm_((.1-z)/.2),w=[r*f,(1-r)*f,r*(1-f),(1-r)*(1-f)],o=[0,1,2,3].sort((a,b)=>w[b]-w[a]).slice(0,3),n=o.reduce((s,i)=>s+w[i],0);I[j]=1;W_[j]=1-k;o.forEach((i,q)=>{I[j+1+q]=2+i;W_[j+1+q]=k*w[i]/n})}
function skirtPose(o,i,S,E,qi){Bv.subVectors(E,S).applyQuaternion(qi);const f=clamp(Math.atan2(-Bv.z,-Bv.y),-1.3,1.7),l=clamp(Math.atan2(Bv.x,Math.hypot(Bv.y,Bv.z)),-.6,.6)*.7;(o.tp||(o.tp=[0,0]))[i]=f;o.skb[i].rotation.set(Math.max(f,-.04),0,l);o.skb[i+2].rotation.set(Math.min(f,.06),0,l)}
/* 腰：身體網格下半部跟骨盆、上半部跟胸口，中間平滑過渡 */
const I4=new T.Matrix4();
function spine(o){if(o.spG===o.gear)return;o.spG=o.gear;if(!o.pel){o.pel=new T.Bone();const c=new T.Bone();o.up.add(o.pel,c);o.skb=[0,1,2,3].map(i=>{const b=new T.Bone();b.position.set(i%2?-.105:.105,.86,0);o.pel.add(b);return b});o.skel=new T.Skeleton([c,o.pel,...o.skb],[I4.clone(),I4.clone(),...o.skb.map(b=>new T.Matrix4().makeTranslation(-b.position.x,-.86,0))]);for(const g of o.up.children.slice())if(g.isGroup&&g!==o.hd&&g.position.y>.6&&g.position.y<1.05)o.pel.add(g)}
  for(const G of[o.up,...Object.keys(o.gear).filter(k=>k!=='h').map(k=>o.gear[k])])for(const m of G.children.slice()){if(!m.isMesh||!m.baked)continue;if(m.isSkinnedMesh){m.skeleton=o.skel;continue}const g=m.geometry,P=g.attributes.position,n=P.count;if(!g.boundingBox)g.computeBoundingBox();if(g.boundingBox.min.y>1.24)continue;
    const I=new Uint8Array(n*4),W_=new Float32Array(n*4);for(let i=0;i<n;i++){const q=clamp((P.getY(i)-.97)/.29,0,1),c=q*q*(3-2*q);I[i*4+1]=1;W_[i*4]=c;W_[i*4+1]=1-c;skW(P.getX(i),P.getY(i),P.getZ(i),I,W_,i*4)}g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W_,4));if(!g.boundingSphere)g.computeBoundingSphere();
    const s=new T.SkinnedMesh(g,m.material);s.bind(o.skel,I4);s.boundingSphere=g.boundingSphere.clone();s.boundingSphere.radius+=.25;s.castShadow=m.castShadow;s.receiveShadow=true;s.baked=1;s.om=m.om;s.gm=m.gm;s.gs=m.gs;s.clone=function(){const q=new T.Mesh(this.geometry,this.material);q.castShadow=this.castShadow;q.receiveShadow=true;return q};G.remove(m);G.add(s)}}
{const free0=free;free=function(q){if(q.traverse)q.traverse(m=>{if(m.isSkinnedMesh&&m.skeleton&&m.skeleton.boneTexture)m.skeleton.dispose()});free0(q)}}
const qp=new T.Quaternion(),Bv=new T.Vector3(),Hv=new T.Vector3(),ease=q=>q*q*(3-2*q),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* 腳步。站著時腳釘在地上，身體轉太多才換腳；走動時步幅跟著速度算，腳不會在地上滑 */
function feet(o,a,P,dt,c){const{x,y,f}=a,{mv,st,kf,rn}=c,Z=o.root.scale.x,th=-f-Math.PI/2,C_=Math.cos(th),S_=Math.sin(th),R=o.ft||(o.ft=[0,1].map(()=>({F:new T.Vector3(),x:0,y:0,a:0,t:-1,up:0}))),v=o.sp/Z,D=.62-.2*clamp((v-1)/3,0,1),dl=Math.hypot(o.lvr,o.lvf)||1,dr=o.lvr/dl,df=o.lvf/dl,Am=Math.min(.18+.1*v,.5-.09*rn)*(1-.3*Math.abs(dr));
  if(v>.15)o.ph+=dt*Math.min(16,Math.max(3.2,v*D*Math.PI/Am));const free_=st==='roll'||st==='dead'||st==='spinning'||st==='hop'||st==='skill'||P.spin||P.spun||P.hop||o.sit>.05||P.step,g=c.sty,V=(o.sv&&o.sv.lg)||0;
  for(let i=0;i<2;i++){const s=i?-1:1,q=R[i],u=((o.ph/6.2832+i*.5)%1+1)%1;let p,up;
    if(u<D){p=1-2*u/D;const e=u/D;up=e>.72?(.055+.05*rn)*(e-.72)/.28:0;q.pt=e<.16?.35*(1-e/.16):e>.6?-.75*(e-.6)/.4:0}else{const e=(u-D)/(1-D);p=-1+2*ease(e)-.34*rn*Math.sin(e*Math.PI)*(1-e);up=(.055+.05*rn)*(1-e)+Math.sin(Math.pow(e,.8)*Math.PI)*(.09+.2*rn);q.pt=e<.6?-.75-.35*Math.sin(e/.6*Math.PI):-.75+1.1*(e-.6)/.4}
    // 站姿：左右腳一前一後，隨側身轉動
    const hx=s*(.13+.04*(1-mv)+g.wd*(1-.6*mv)+.13*o.sit),hf=(i?.12:-.12)*(1-mv)*(1.2-1.2*o.sit)+(i?1:-1)*(o.lg||0)*(1-.5*mv)-(i?0:.35)*kf+.42*o.sit,F=q.F.set(hx+p*Am*dr*mv+(P.step?.05*P.step:0),0,-(hf+p*Am*df*mv));let lift=up*mv+(P.step&&P.step*s>0?.1*Math.abs(P.step):0),yaw=-s*(.16+.1*(1-mv))+c.yw*.5*(1-mv);
    const wx=x+(F.x*C_+F.z*S_)*Z,wy=y+(-F.x*S_+F.z*C_)*Z;
    if(free_||mv>.3||q.n===undefined){q.n=1;q.x=wx;q.y=wy;q.a=yaw+th;q.t=-1}
    else{const o2=R[1-i],e=Math.hypot(wx-q.x,wy-q.y)/Z,da=Math.abs(wrapA(yaw+th-q.a));if(q.t<0&&(e>.1||da>.5)&&(o2.t<0||e>.3)){q.t=0;q.x0=q.x;q.y0=q.y;q.a0=q.a;q.h=Math.min(.1,.03+e*.2)}
      if(q.t>=0){q.t+=dt/(st==='strike'?.1:st==='wind'?.17:.2);const k=ease(Math.min(1,q.t));q.x=q.x0+(wx-q.x0)*k;q.y=q.y0+(wy-q.y0)*k;q.a=q.a0+wrapA(yaw+th-q.a0)*k;lift+=q.h*Math.sin(Math.PI*Math.min(1,q.t));if(q.t>=1)q.t=-1}
      const X=(q.x-x)/Z,Y=(q.y-y)/Z;F.x=X*C_-Y*S_;F.z=X*S_+Y*C_;yaw=wrapA(q.a-th)}
    F.y=.09+lift;q.lift=lift;q.yaw=yaw}
  return R}
function animate(o,a,dt){const{x,y,f,st,ad,t,dur}=a;let sp=0,fw=0,rt_=0;spine(o);const sty=STY[o.K]||STY0,seed=o.sd??(o.sd=Math.random());
  if(o.px!==null&&dt>0){const dx=x-o.px,dy=y-o.py;sp=Math.hypot(dx,dy)/dt;if(sp>9)sp=0;else{fw=(dx*Math.cos(f)+dy*Math.sin(f))/dt;rt_=(-dx*Math.sin(f)+dy*Math.cos(f))/dt}}
  o.px=x;o.py=y;const e10=Math.min(1,dt*10);o.sp+=(sp-o.sp)*e10;o.lvf=(o.lvf||0)+(fw-(o.lvf||0))*e10;o.lvr=(o.lvr||0)+(rt_-(o.lvr||0))*e10;const run=(st==='ready'&&o.sp>3.6),calm_=st==='ready'||st==='guard'||st==='block',dead=st==='dead',hold=st==='strike',heavy=HEAVY.has(o.wid);
  // 起步、煞車、轉向時身體的傾斜
  const af=dt>0?clamp((o.lvf-(o.lvf0??o.lvf))/dt,-22,22):0,ar=dt>0?clamp((o.lvr-(o.lvr0??o.lvr))/dt,-22,22):0;o.lvf0=o.lvf;o.lvr0=o.lvr;o.af=(o.af||0)+(af-(o.af||0))*Math.min(1,dt*9);o.ar=(o.ar||0)+(ar-(o.ar||0))*Math.min(1,dt*9);
  const P=pose(run?'run':st,ad,t,dur||1,a.mir,!!o.shield,o.wid),snap=P.k>=50?P.k:0,rec=st==='recover'||st==='ready'&&o.recT>0;o.recT=st==='recover'?.35:Math.max(0,(o.recT||0)-dt);
  const k=Math.min(1,dt*P.k),w=P.k*1.5,z=rec?(heavy?.58:.72):.86;o.rn=(o.rn||0)+((run?1:0)-(o.rn||0))*Math.min(1,dt*8);const mv=Math.min(1,o.sp/1.6),rn=o.rn;
  // 剛被打中、被彈開：軀幹和頭先被打歪，再自己回正
  if(st!==o.mst){const V=o.sv||(o.sv={}),r=seed>.5?1:-1;if(st==='hit'||st==='stag'){const k=st==='stag'?1.3:1;V.lean=(V.lean||0)-7*k;V.tw=(V.tw||0)+8*k*r;V.hdp=(V.hdp||0)+10*k;V.rol=(V.rol||0)+2.2*r}else if(st==='back'){V.lean=(V.lean||0)-3}if(dead)o.fd=a.knee?0:seed<.3?-1:1;o.mst=st;o.sd=(seed*7.13+.37)%1}
  const br=Math.sin(clock_t*(a.tired?4.6:2.1)+x)*(a.tired?2:1)*sty.br,idle=calm_?1-mv:0,wu=st==='wind'?Math.min(1,t/(dur||1)):0,sG=Math.sin(o.ph),
    loc=calm_||st==='emote'?mv:mv*.4;
  const g_=(P.g||[.2,1.1,.35]).slice(),s_=(P.sg||[-.32,1.12,.36]).slice();if(calm_){g_[1]+=.012*br*idle-(st==='ready'?sty.cr*.35:0);s_[1]+=.01*br*idle;if(!o.shield&&!run){g_[2]+=.03*sG*loc;g_[1]+=.018*Math.sin(o.ph*2)*loc}}
  if(run&&(P.free||o.shield)){g_[2]-=(o.shield||'spr,trd,nag,gdo'.includes(o.wid)?.07:.2)*sG;g_[1]+=.04*Math.abs(sG)}if(run&&P.free||run&&o.free>.3){s_[2]+=.24*sG;s_[1]+=.06*Math.abs(sG)}
  if(st==='wind'){g_[2]-=.05*wu;g_[1]+=ad[0]==='U'?.03*wu:-.02*wu}
  sprV(o,'g',g_,w,z,dt,snap);sprV(o,'d',P.d,heavy&&!snap?w*.82:w,z,dt,snap);sprV(o,'sg',s_,w,z,dt,snap);
  const lnT=P.lean+(calm_?sty.ln*(st==='ready'?1:.5):0)+(run?sty.rl:0)+clamp(o.af*.012,-.16,.16)*(calm_?1:.3)+.07*wu*Math.sign(P.lean||0),twT=P.tw*(1+.2*wu)+(st==='ready'||st==='guard'?sty.yw*.7*(1-.6*mv):0)-.16*sG*loc*(1+.5*rn);
  spr(o,'lean',lnT,snap?30:15,rec?.62:.8,dt);spr(o,'tw',twT,snap?42:rec?13:17,rec?.6:.82,dt);spr(o,'cr',P.cr+(calm_?sty.cr*(1-.5*mv):0),13,.9,dt);spr(o,'rol',(P.rl||0)+clamp(o.ar*.01,-.14,.14)*(calm_?1:0),15,.8,dt);
  // 骨盆比胸口早到：出刀時先轉腰，再帶動肩膀和手
  const side_=side(ad)*(a.mir||1),hyT=hold?clamp(side_*.62+(ad==='T'?.4:0),-.7,.7):st==='wind'?o.tw*.42:st==='recover'?P.tw*.6:(st==='ready'||st==='guard'?sty.yw:o.tw*.35)*(1-.7*mv)+.13*sG*loc;spr(o,'hy',st==='roll'||dead||P.spin?0:hyT,hold?34:13,.85,dt);
  o.hy=clamp(o.hy,o.tw-TWMAX,o.tw+TWMAX);spr(o,'wt',hold?.1:st==='wind'?-.09:st==='recover'?.045:st==='hit'||st==='stag'?-.07:st==='charge'?.05:0,hold?26:12,.8,dt);
  o.free+=((P.free||0)-o.free)*Math.min(1,dt*12);const ez=(q,v,k)=>o[q]=(o[q]||0)+((v||0)-(o[q]||0))*Math.min(1,dt*k);ez('sit',P.sit,7);ez('sway',(P.sway||0)+sty.sw*idle*Math.sin(clock_t*1.3+seed*0+x*2)-.022*Math.cos(o.ph)*loc*(1-.5*rn),20);spr(o,'hdp',(P.hd||0),16,.6,dt);ez('hrl',P.hr,12);
  o.lg=(o.lg||0)+((P.lg||0)*1.3-(o.lg||0))*Math.min(1,dt*(hold?26:9));{const z=st==='wind'||hold?1.2:1;o.big=(o.big||1)+(z-(o.big||1))*Math.min(1,dt*10);o.wp.scale.setScalar(o.big)}
  // 倒下：膝蓋先軟，再加速倒地，落地小彈一下
  if(dead){const q=clamp(t/(a.knee?.35:.62),0,1);o.fall=Math.max(o.fall,a.knee?ease(q):q*q*q);if(!a.knee&&t>.62&&t<.86)o.fall=1-.05*Math.sin((t-.62)/.24*3.14)}else o.fall+=(0-o.fall)*Math.min(1,dt*8);
  const kneel=dead&&a.knee,kf=kneel?o.fall:0,fd=o.fd||1;
  o.root.position.set(x,(P.hop||0)+(a.lf>0?1.5*Math.sin(Math.min(1,a.lf/.7)*3.14):0),y);o.root.rotation.set(0,-f-Math.PI/2+(st==='spinning'?-t*26:st==='skill'&&P.spin?-t*(P.spin>1?P.spin:ad==='swp'?11:15):0)+(P.spun||0),0);
  if(dead&&!a.knee){o.root.rotation.order='YXZ';o.root.rotation.x=o.fall*1.45*fd;o.root.rotation.z=(o.sd-.5)*.5*o.fall;o.root.position.y=.13*o.fall}
  if(st==='roll'){const q=clamp(t/(dur*.86),0,1),th=-6.283*(q*q*(3-2*q)),h=.5;o.root.rotation.order='YXZ';o.root.rotation.x=th;const s=h*Math.sin(-th),c=h*Math.cos(th);o.root.position.set(x-Math.cos(f)*s,h-c-.16*Math.sin(q*3.14),y-Math.sin(f)*s);o.rl=1;o.tk=Math.sin(q*3.14)}else{o.tk=0;if(o.rl&&!dead){o.rl=0;o.root.rotation.x=0}}
  const lame=!!(o.cut>0&&o.cut&24)&&!dead;o.lm=(o.lm||0)+((lame?1:0)-(o.lm||0))*Math.min(1,dt*7);
  const lean=o.lean+(kneel?.45*o.fall:0),wt=o.wt+(calm_?clamp(-o.lean*.07,-.05,.05):0),FT=feet(o,a,P,dt,{mv,st,kf,rn,sty,yw:sty.yw});
  // 步伐跨開時骨盆自然下降，不會把腳拉離地面
  const buck=dead&&!a.knee?.3*Math.sin(Math.min(1,t/.62)*3.14)+.05:0;let need=0;const b0=.86-o.cr-.55*o.sit;if(!kneel&&st!=='roll'&&!dead)for(const q of FT)if(q.lift<.05)need=Math.max(need,b0-.09-Math.sqrt(Math.max(.25,.7-Math.pow(q.F.x*.8,2)-Math.pow(q.F.z+wt,2))));o.dp=(o.dp||0)+(Math.min(.3,need)-(o.dp||0))*Math.min(1,dt*22);
  const drop=(kneel?.42:0)*o.fall+o.cr+.55*o.sit+.4*(o.lm||0)+o.dp+buck,bob=o.sp>.4?rn*(.1*Math.abs(Math.sin(o.ph+.6))-.02):.007*br*idle;
  o.up.position.set(o.sway,bob-drop,-wt);
  // 以腰為軸前傾、扭轉；骨盆只跟一部分，剩下的由腰彎出來
  el.set(-lean,o.tw,o.rol,'YXZ');qa.setFromEuler(el);o.up.quaternion.copy(qa);B.set(0,.95,0);A.copy(B).applyQuaternion(qa);o.up.position.add(B).sub(A);
  const pk=st==='roll'?1:.38;el.set(-lean*pk,st==='roll'?o.tw:o.hy,o.rol*.4+(sG>0?1:-1)*0+.055*Math.cos(o.ph)*loc,'YXZ');qp.setFromEuler(el);Bv.set(o.sway,.95+bob-drop,-wt);
  o.pel.quaternion.copy(qa).invert().multiply(qp);o.pel.position.copy(B).sub(A.copy(B).applyQuaternion(o.pel.quaternion));
  // 頭保持看著對手
  o.hd.rotation.set(lean*.72-o.hdp,-clamp(o.tw*.82,-1.25,1.25)+(a.look||0),o.hrl-o.rol*.5);
  const sh=(i,v,h)=>{v.set(i?-.25:.25,1.42,0).applyQuaternion(qa).add(o.up.position);if(h){Hv.subVectors(h,v);const l=Hv.length();v.addScaledVector(Hv,Math.min(.05,Math.max(0,l-.36)*.25)/(l||1))}return v};
  const d=N.copy(o.d).normalize(),gp=new T.Vector3(o.g.x+o.sway*.6,o.g.y-drop+bob,o.g.z-wt),h0=gp.clone(),sgp=new T.Vector3(o.sg.x+o.sway*.6,o.sg.y-drop+bob,o.sg.z-wt),h1=o.shield?sgp:gp.clone().addScaledVector(d,o.hold).lerp(sgp,o.free);if(o.off){h1.set(-gp.x-.04,gp.y-.02,gp.z+.03);if(o.free>.3)h1.lerp(sgp,o.free)}if(o.sit>.02){gp.y+=.45*o.sit;h0.y+=.45*o.sit;h1.y+=.45*o.sit}
  fitBody(o,a,P,d,gp,h0,h1,dt);(o.wdr||(o.wdr=new T.Vector3())).copy(d);const S=new T.Vector3(),E=new T.Vector3(),pole=new T.Vector3(),ct=o.cut>0?o.cut:0;if(ct&2&&o.wid!=='non')h1.copy(gp);
  for(let i=0;i<2;i++){let hi=i?h1:h0;sh(i,S,hi);pole.set(i?-.8:.8,-.7,.35);ik(S,hi,.31,.31,pole,E);elbow(o,S,E,hi,i,dt);if(!i)wrist(o,E,hi,d);if(ct&(i?4:2)){hi.set(S.x+(i?-.1:.1),S.y-.5,S.z-.05);ik(S,hi,.31,.31,pole,E);E.lerp(S,.25);o.cap[i?'r':'l'].position.copy(E)}span(o.ua[i],S,E);span(o.fa[i],E,hi);o.hand[i].position.copy(hi)}if(ct&1)o.cap.h.position.set(0,1.5,0).applyQuaternion(o.up.quaternion).add(o.up.position);
  o.wp.position.copy(h0).addScaledVector(d,slideGrip(o,h0,d,dt));qa.setFromUnitVectors(UP,d);o.wp.quaternion.copy(qa);
  o.wp.visible=!(ct&2)&&!(P.gone);if(o.wid==='ton')o.wp.rotateY(1.57);
  if(o.axe){M.set(P.tw||.01,0,-1).applyQuaternion(qa.clone().invert());o.wp.rotateY(Math.atan2(-(-1),0)-0+(st==='strike'||st==='wind'?(side(ad)*a.mir>=0?Math.PI:0):0))}
  if(o.off){o.off.position.copy(h1);const V_=o.odv||(o.odv=new T.Vector3(0,1,0));if(P.od)lerpV(V_,P.od,k);else V_.set(-d.x,d.y,d.z);M.copy(V_).normalize();if(o.str){el.set(P.up?0:.4,0,P.tilt||.12);o.off.quaternion.setFromEuler(el);for(let i=0;i<2;i++){const z=i?-1:1;S.set(0,z*.72,.17).applyQuaternion(o.off.quaternion).add(h1);o.str[i].visible=!(ct&4);if(P.draw)E.copy(h0);else E.set(0,0,.17).applyQuaternion(o.off.quaternion).add(h1);span(o.str[i],S,E)}}else{qa.setFromUnitVectors(UP,M);o.off.quaternion.copy(qa)}}
  if(o.shield){o.shield.position.copy(h1).add(new T.Vector3(0,0,-.07));o.shield.rotation.set(0,-(h1.x)*.9,0)}
  // 腿：接在會轉動的骨盆上
  const bx=Bv.x,by=Bv.y,bz=Bv.z,qi=qa.copy(qp).invert();
  for(let i=0;i<2;i++){const s=i?-1:1,q=FT[i],F=q.F;S.set(s*.105,-.09,0).applyQuaternion(qp);S.x+=bx;S.y+=by;S.z+=bz;
    if(o.tk>.01)F.lerp(L(s*.12,.42,.3),o.tk*.85);if(dead&&!a.knee){F.z+=(i?-.05:.14)*o.fall;F.y+=(i?.02:.2)*o.fall*(fd>0?1:.3)}
    o.foot[i].rotation.y=q.yaw;footPitch(o,i,q,rn*(calm_?1:0));pole.set(s*(.2+.9*o.sit)-Math.sin(q.yaw)*.4,.5*o.sit,-1);ik(S,F,.43,.42,pole,E);if(ct&(i?16:8)){E.lerp(S,.3);o.cap[i?'tr':'tl'].position.copy(E)}span(o.th[i],S,E);skirtPose(o,i,S,E,qi);span(o.sh[i],E,F);o.foot[i].position.copy(F).add(new T.Vector3(0,-.04,-.05))}
  if(a.arm)for(const q in o.gear)o.gear[q].visible=a.arm[q]>0;
  {const ex=a.ex||(dead?'dead':st==='hit'||st==='stag'?'pain':st==='strike'||st==='roar'||st==='charge'||st==='spinning'||st==='skill'?'shout':st==='wind'||st==='block'||a.rage?'angry':st==='fear'||a.tired?'scared':st==='emote'?({taunt:'smug',cheer:'happy',laugh:'laugh',clap:'happy',dance:'happy',point:'shout',sit:'calm',bow:'dead'})[ad]:'calm');setFace(o,ex,dt);
    if(o.slit){const c=ex==='angry'||ex==='shout'?1.5:ex==='pain'||ex==='dead'?.25:ex==='happy'||ex==='laugh'?.6:1;for(const q of o.slit){q.scale.y=o.bl<0?.1:c;q.visible=!dead}}}
  if(st!==o.lst){if(st==='wind'&&a.id!=='me'&&!a.gh&&o.wid!=='non'){o.glT=.1}o.lst=st}if(o.glT>0&&(o.glT-=dt)<=0&&st==='wind'){o.root.updateMatrixWorld();const c=o.wp.localToWorld(new T.Vector3(0,o.len*.9,0));star3({x:c.x,u:c.y,y:c.z},a.boss?1.1:.8,.24)}
  if((st==='strike'||st==='wind'&&t<.26&&ad!=='T'||st==='spinning'||st==='skill'&&!NOTR.has(ad)&&!(ad==='iai'&&t<.2)&&!(ad==='leap'&&t<.4)&&!(ad==='quake'&&t<.4))&&ad!=='S'&&o.wid!=='non'&&!(o.wp.visible===false)&&!(ad==='T'&&RNG.has(o.wid))&&o.wid!=='fst'){o.root.updateMatrixWorld();const b=o.wp.localToWorld(new T.Vector3(0,o.len*.36,0)),c=o.wp.localToWorld(new T.Vector3(0,o.len,0));trail(o,b,c,a.hv?2:a.foe)}
}
