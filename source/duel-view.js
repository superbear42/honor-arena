/* ================= 武學的姿勢、丟出去的兵器 ================= */
{const skill1=newSkillPose,PA={thro:'bang',swee:'reap',disa:'coun_',sand:'net',toss:'hurl',brea:'heal'};newSkillPose=function(id,t,sh,W,p_){
  if(id==='disa')return{g:[.42,1.0,-.05],d:[.5,-.4,-.5],sg:[-.08,1.35+.05*Math.sin(t*20),.56],lean:.16,tw:.45,k:28,cr:.16,free:1};
  if(id==='thro')return t<.12?{g:[.22,1.3,.55],d:[.6,.5,.2],sg:[-.22,1.3,.55],lean:.3,tw:0,k:34,cr:.18,free:1}:{g:[.3,.9+.7*Math.min(1,(t-.12)*4),.4-.9*Math.min(1,(t-.12)*4)],d:[.6,.3,-.6],sg:[-.3,.9+.7*Math.min(1,(t-.12)*4),.4-.9*Math.min(1,(t-.12)*4)],lean:.45-1.1*Math.min(1,(t-.12)*4),tw:-.5,k:32,cr:.12,free:1};
  if(id==='swee'){const q=pose('spin','U',t,1,1,sh,'');q.spin=11;q.cr=.42;q.lean=.2;return q}
  return skill1(PA[id]||id,t,sh,W,p_)};}
for(const k of['disa','thro','sand','brea','toss','swee'])NOTR.add(k);
{const mesh0=pjMesh;pjMesh=function(k){if(!k.startsWith('w_'))return mesh0(k);const m=mesh0('knf'),u=m.u;while(u.children.length)u.remove(u.children[0]);const o=weaponMesh(k.slice(2));o.w.position.y=-.35;u.add(bake(o.w));return m};}
