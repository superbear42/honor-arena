/* ================= 鎖定方式 =================
   放在 env.js（和 sandbox.js）之後、ui.js 之前。LK.mode（就是設定 SET.lk，存在各自的電腦）：
   0 A：沒鎖定時角色自動面朝最近的敵人，鏡頭慢慢跟
   1 B：沒鎖定時鏡頭也一起轉
   2 C：舊方式，滑鼠轉視角，出刀才自動瞄準
   LK.id 是自動面向的目標；coop.lock 是按 Tab 固定的目標，優先。
   ui.js 的滑鼠處理要改用 freeLook() 判斷能不能轉視角（見 apply-lock.py）。 */
const LK={get mode(){return SET.lk|0},set mode(v){SET.lk=v},id:null,t:-9,mid:0,TURN:4.2,FAR:7,DROP:8.5,CONE:1.9,NEARER:1.1,HOLD:.35,OFF:12};
const LKBUSY=['wind','strike','cast','skill','block'];      // 出招和格擋中不換目標
const softT=()=>{if(!coop||LK.mode===2||L_()||!LK.id)return null;const f=coop.ents.get(LK.id)||(coop.pvp&&coop.mp.get(LK.id));return f&&f.state!=='dead'&&!f.hd&&!f.ally?f:null};
/* 滑鼠可以轉視角嗎 */
const freeLook=()=>!alive()||p.state==='emote'||!L_()&&(p.run||!!LK.mid||!softT());
function pickSoft(){const c=coop;if(LK.mode===2||L_()||p.run||!alive()){LK.id=null;return}
  let T=softT();if(T&&(dist(T,p)>LK.DROP||off(p,T)>BACK+.5&&!LKBUSY.includes(p.state)))T=null;if(!T)LK.id=null;if(LKBUSY.includes(p.state)||T&&clock-LK.t<LK.HOLD)return;
  // 只看身體或鏡頭前面的人，繞到背後的不會被抓到
  let b=null,bd=LK.FAR;for(const f of lockable()){if(f.ally||f.hd||f.state==='dead')continue;const D=dist(f,p);if(D<bd&&(off(p,f)<LK.CONE||Math.abs(wrap(ang(p,f)-c.cy))<1.1)){bd=D;b=f}}
  if(b&&(!T||b.id!==T.id&&bd<dist(T,p)-LK.NEARER)){LK.id=b.id;LK.t=clock}}
{const s0=stepP;stepP=function(dt){const L=coop.lock&&L_();if(L&&dist(L,p)>LK.OFF)coop.lock=null;pickSoft();const f0=p.f,s=p.state;s0(dt);if(!coop||LK.mode===2)return;const T=softT();if(!T||p.run)return;
  if(p.state==='ready'&&s!=='roll'){p.f=f0;turn(p,ang(p,T),LK.TURN*dt)}
  else if(p.state==='block'&&s==='block'){p.f=f0;if(!coop.threat||coop.threat.id===T.id)turn(p,ang(p,T),LK.TURN*dt)}
  if(!LK.mid&&p.state!=='emote')coop.cy=wrap(coop.cy+wrap(ang(p,T)-coop.cy)*(1-Math.exp(-(LK.mode===1?5.5:1.1)*dt)))}}
/* 出刀、放招都打自動面向的那個人 */
{const a0=aimAt;aimAt=function(R){const T=softT();a0(R);if(T){p.face=ang(p,T);const on=dist(T,p)<R+wp.reach;p.tg=on?T.id:null;p.tgo=on?T:null}}}
{const a0=aimFar;aimFar=function(R){const T=softT();a0(R);if(T&&dist(T,p)<R){p.face=ang(p,T);p.tg=T.id;p.tgo=T}}}
/* Tab：先固定正在面對的人；目標倒下就解除，不自動換下一個 */
{const t0=toggleLock;toggleLock=function(){const T=softT();if(!T)return t0();coop.lock=T.id;coop.lockT=clock;sfx.tick()}}
{const d0=foeDown;foeDown=function(f){const w=coop.lock===f.id;d0(f);if(w&&LK.mode!==2)coop.lock=null}}
/* 準心畫在自動面向的人身上，看得到自己選的方向 */
{const r0=reticle;reticle=function(){const T=softT();if(!T)return r0();coop.lock=T.id;try{r0()}finally{coop.lock=null}}}
{const r0=V3.render;V3.render=function(L,cm,dt){const T=coop&&softT();if(T&&cm.rings)cm.rings.push(['soft',T.x,T.y,T.boss?.8:.6,'#ffffff']);return r0(L,cm,dt)}}
addEventListener('mousedown',e=>{if(e.button===1&&coop){LK.mid=1;e.preventDefault()}});addEventListener('mouseup',e=>{if(e.button===1)LK.mid=0});addEventListener('blur',()=>{LK.mid=0});
