/* ================= 練習場與大廳：隨時換職業、武器、招式 =================
   放在 lockon.js 之後、ui.js 之前。大廳沙盒（coop.box）和練習場（coop.prac）共用。
   四格的順序固定：1 職業、2 武器、3 C 鍵招式、4 V 鍵絕技。
   操作角色時按 1–4 直接換，清單開著的時候滾輪可以前後選；按 B 打開面板，一次看到全部選項。 */
const TRY={s:0,t:-9,k:0,a:0,d:0,di:0,was:0},TRYN=['職業','武器','C 招式','V 絕技'];
const trying=()=>!!coop&&!!coop.prac;
const tryIds=s=>s===0?CKEY:s===1?WID:s===2?['',...ARTS]:ULTS[Net.state.char];
const tryCur=s=>s===0?Net.state.char:s===1?p.w:s===2?kit().c:kit().v;
const trySk=(s,id)=>s===2?id||wp.sk[1]:id;
const tryNm=(s,id)=>s===0?CLS[id].nm:s===1?WPN[id].nm:SK[trySk(s,id)].nm;
const tryTip=(s,id)=>s===0?CLS[id].pas:s===1?WPN[id].tip:SK[trySk(s,id)].tip;
function trySet(s,id){if(!trying()||!tryIds(s).includes(id))return;TRY.s=s;BOX.tip='';
  if(s===0)boxChar(id);else if(s===1)boxWpn(id);else{setKit(s===2?'c':'v',id);delete p.cd[trySk(s,id)]}}
function tryStep(s,d){const L=tryIds(s),n=L.length;trySet(s,L[(Math.max(0,L.indexOf(tryCur(s)))+d+n)%n]);TRY.t=clock_t}
const tryOpen=()=>trying()&&!BOX.pn&&clock_t-TRY.t<2.4;
function tryWheel(d){if(!tryOpen()||coop.box&&!coop.ctl)return false;tryStep(TRY.s,d);return true}
/* 面板開關：從操作中打開的，關掉就直接回到操作 */
function tryPanel(v){if(!trying()||lobby.goT)return;if(BOX.pn==='kit'){if(v)return;BOX.pn='';TRY.was?boxCtl(1):boxCtl(0);return}
  TRY.was=coop.ctl;TRY.t=-9;BOX.pn='kit';BOX.tip='';const a=p.f+1.1,b=p.f-1.1,R=t=>Math.hypot(p.x+3*Math.cos(t),p.y+3*Math.sin(t));TRY.a=R(a)<R(b)?a:b;boxCtl(0)}
function tryKey(c){if(LES.on())return false;const m=/^Digit([1-4])$/.exec(c);if(c==='KeyB'){tryPanel();return true}if(!m||lobby.goT)return false;const s=m[1]-1;
  if(BOX.pn==='kit'){TRY.s=s;sfx.ui();render()}else if(!BOX.pn)tryStep(s,1);else return false;return true}
/* 在面板上選招式，角色會馬上示範一次 */
function tryDemo(i){if(!trying())return;TRY.d=.12;TRY.di=i}
{const s0=stepCoop;stepCoop=function(dt){if(trying()&&BOX.pn){for(const k of['w','a','s','d','q','r','sh'])inp[k]=0;coop.inv=Math.max(coop.inv,.3)}s0(dt);if(!trying()||!(TRY.d>0)||(TRY.d-=dt)>0)return;
  if(!alive()){TRY.d=0;return}if(['cast','skill','wind','strike','roll','dodge'].includes(p.state)){TRY.d=.1;return}delete p.cd[skOf(TRY.di)];p.st=PMX();skillBtn(TRY.di)}}
/* 面板打開時鏡頭轉到角色側前方，角色留在畫面左半邊 */
{const r0=V3.render;V3.render=function(L,cm,dt){const on=trying()&&BOX.pn==='kit'&&!sub_;TRY.k=clamp(TRY.k+(on?dt:-dt)*4,0,1);if(!trying())TRY.k=0;
  if(TRY.k>0){const k=TRY.k*TRY.k*(3-2*TRY.k),mx=(a,b)=>a+(b-a)*k,C=Math.cos(TRY.a),S=Math.sin(TRY.a),s=clamp(1.5*(W/H)/2,1,1.7);cm={...cm,x:mx(cm.x,p.x+3.7*C),y:mx(cm.y,p.y+3.7*S),h:mx(cm.h,1.65),tx:mx(cm.tx,p.x+s*S*TRYX),ty:mx(cm.ty,p.y-s*C*TRYX),th:mx(cm.th,.95),fov:mx(cm.fov||58,48)}}
  return r0(L,cm,dt)}}
const TRYX=1;
/* 畫面左邊的四格；換的時候展開成清單 */
function tryHud(){if(!trying()||LES.on()||BOX.pn||sub_||wheel||paused||endT||!alive()||lobby.goT)return;const x=6,y=58,op=tryOpen(),N=[0,1,2,3].map(s=>tryNm(s,tryCur(s))),w=Math.max(...N.map(tw))+27;
  N.forEach((t,s)=>{const Y=y+s*18,on=op&&TRY.s===s;panel(x,Y,w,17,.8);rect(x+1,Y+1,15,15,on?GOLD:'#3a2c56');text(s+1,x+8,Y+2,on?INK:PAPER,1,1,on?'':undefined);text(t,x+21,Y+1,on?GOLD:s===1&&BOX.w?JADE:PAPER)});
  if(!op){text('B 全部',x+2,y+74,STEEL);return}
  const s=TRY.s,L=tryIds(s),n=L.length,i=L.indexOf(tryCur(s)),M=Math.min(7,n),h=M>>1,X=x+w+4,lw=Math.max(...L.map(id=>tw(tryNm(s,id))))+16;panel(X,y,lw,M*15+4,.9);
  for(let r=0;r<M;r++){const j=n>M?(i-h+r+n)%n:r,on=j===i,Y=y+2+r*15;if(on){rect(X,Y,lw,15,GOLD)}text(tryNm(s,L[j]),X+8,Y,on?INK:n>M&&(r===0||r===M-1)?STEEL:PAPER,1,0,on?'':undefined)}
  text('滾輪前後選',X+2,y+M*15+7,STEEL);const t=tryTip(s,L[i]),tW=tw(t)+20;panel(W/2-tW/2,H-104,tW,19,.88);text(t,W/2,H-102,PAPER,1,1)}
{const h0=hud;hud=function(){h0();tryHud()}}
