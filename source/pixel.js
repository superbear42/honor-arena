/* ================= 像素風：角色標記、兵器碰撞的火星 =================
   色盤、亮邊、像素貼圖在 art-core.js（POSTF、palLUT、celPatch）；這裡把角色、野獸、武器的零件編號標到上半段。 */
{const w=f=>function(...a){const r=RIG;RIG=1;try{return f.apply(this,a)}finally{RIG=r}};rig=w(rig);beast=w(beast);weaponMesh=w(weaponMesh);setWeapon=w(setWeapon)}
/* ---- 火星 ----
   用方塊畫：亮白 → 黃 → 橘 → 暗紅，一階一階變色；會沿飛行方向拉長、落地彈跳。
   打到金屬（格擋、彈刀、拼刀、盔甲）才有，數量跟力道走。 */
const NE=180,em=[];let EM=null,ei_=0;const EC=['#ffffff','#fff3a8','#ffc23a','#ff7a24','#b8321e'].map(C),eM=new T.Matrix4(),eQ=new T.Quaternion(),eS=new T.Vector3(),eP=new T.Vector3(),eV=new T.Vector3();
function emInit(){EM=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({fog:false}),NE);EM.frustumCulled=false;EM.castShadow=false;eM.makeScale(0,0,0);for(let i=0;i<NE;i++){EM.setMatrixAt(i,eM);EM.setColorAt(i,EC[0]);em.push(null)}scene3.add(EM)}
function ember(x,u,z,vx,vy,vz,l,s){em[ei_++%NE]={x,y:u,z,vx,vy,vz,l,L:l,s,b:0}}
/* 兵器碰撞：q 位置、n 強度（原本的火花數）、k 大小 */
spark=function(q,n,k=1){if(!ok)return;if(!EM||EM.parent!==scene3)emInit();const m=Math.min(46,Math.round(n*1.25+4)),a0=rnd(0,6.283);
  for(let i=0;i<m;i++){const main=i<m*.6,a=main?a0+(i%2?0:3.14)+rnd(-.5,.5):rnd(0,6.283),b=rnd(-.15,1.15),v=rnd(2.2,main?7.5:4.5)*(.7+.35*k);ember(q.x,q.u,q.y,v*Math.cos(a)*Math.cos(b),v*Math.sin(b)+.6,v*Math.sin(a)*Math.cos(b),rnd(.22,main?.62:.4)*(.8+.3*k),rnd(.018,.034)*(.8+.25*k))}
  star3(q,.5*k+.22,.1*k)};
const stepFx0=stepFx;stepFx=function(dt,cm){stepFx0(dt,cm);if(!EM)return;for(let i=0;i<NE;i++){const e=em[i];if(!e)continue;e.l-=dt;if(e.l<=0){em[i]=null;eM.makeScale(0,0,0);EM.setMatrixAt(i,eM);continue}
    e.vy-=11*dt;const f=Math.pow(.25,dt);e.vx*=f;e.vz*=f;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;if(e.y<.02){e.y=.02;e.vy=Math.abs(e.vy)*.42;e.vx*=.6;e.vz*=.6}
    const k=1-e.l/e.L,sp=Math.hypot(e.vx,e.vy,e.vz),nk=nearK(e.x,e.z),s=e.s*(1-.5*k)*nk;eV.set(e.vx,e.vy,e.vz).divideScalar(sp||1);eQ.setFromUnitVectors(UP,eV);eM.compose(eP.set(e.x,e.y,e.z),eQ,eS.set(s,s+Math.min(.22,sp*.026)*(1-k)*nk,s));EM.setMatrixAt(i,eM);EM.setColorAt(i,EC[Math.min(4,k*5.2|0)])}
  EM.instanceMatrix.needsUpdate=true;EM.instanceColor.needsUpdate=true};
