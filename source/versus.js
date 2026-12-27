/* ================= 單挑與團戰：兩套打法 =================
   放在 arms2.js 後面、ui.js 前面。只改敵人的行為和架勢，不改傷害；難度仍由 DIFF 的參數決定。
   單挑（場上只剩一個人形敵人）：對手會連續出好幾刀，連續彈刀才破得了勢。
     血越少，架勢回得越慢；一直砍到他擋住，他會彈開你換他出手；紫光突刺要往前閃（識破）。
   團戰（兩個以上）：連段短、揮空破綻大，出完手就換別人上；處決時不會受傷，旁邊的人會被震住；
     重兵器橫掃會打到自己人。
   core.js、duel.js、hud.js、streak.js 只透過 VS 和 f.dash、f.rot 接過來。 */
const VS=(()=>{
let pm=0,one=null,cu=null,told={},had=0,wv=-1;
/* 只剩一個、由我對付的人形敵人，而且附近 7 公尺沒有隊友（多人圍一個算團戰，也避免隊友進出時來回切換） */
function look(){const c=coop;one=null;if(!c||c.pvp||c.prac&&!LES.duel()||c.over)return;const L=upFoes(),f=L[0];if(c.wave!==wv){wv=c.wave;had=0}had=Math.max(had,L.length);
  if(L.length!==1||(Net.state.host?(c.que||[]).length:c.qn)||f.an||f.vs||f.owner!==Net.me||f.w==='bow'||mates().some(m=>m.st!=='dead'&&dist(m,f)<7))return;one=f;
  if(had>1){had=0;say('單挑','#ffd75a',0,112)}}
const duel=f=>!!f&&f===one;
/* 架勢恢復的倍率：滿血很快，殘血幾乎不回。自己站穩格擋時回得比較快 */
const rec=f=>duel(f)?.12+1.45*Math.max(0,f.hp/f.max)**1.2:1,prec=()=>one&&p.state==='block'&&Math.hypot(p.vx,p.vy)<.6?20:p.state==='block'?9:17;

/* ---------- 相剋提示：金色是你剋到他，紅色是他剋到你；前三次多寫一句怎麼做 ---------- */
const CUE={'騙招成功！':[1,'騙過'],'截擊！':[1,'截擊'],'彈刀！':[1,'彈刀'],'被彈刀！':[0,'被彈開','換你防守'],'起手被打斷！':[0,'被打斷','先拉開距離'],
  '被推撞！看到紫光要閃，或先砍他':[0,'被破防','別一直擋'],'紫光的招不能擋，要閃開':[0,'擋不住','紫光要閃'],'旋風斬不能擋，要閃開':[0,'擋不住','紫光要閃']};
function cue(w,t,sub){const n=told[t]=(told[t]||0)+1;cu={w,t,s:n<4&&sub||'',l:.85}}
{const s0=say;say=function(t,...r){const q=CUE[t];q&&coop?cue(...q):s0(t,...r)}}
{const h0=hud;hud=function(){h0();if(!cu||!coop||scene!=='fight')return;const c=cu.w?GOLD:'#ff5a3a',x=W/2,y=H*.27-(calm?0:Math.max(0,cu.l-.75)*50)|0;g.globalAlpha=Math.min(1,cu.l*4);text(cu.t,x,y,c,2,1);if(cu.s)text(cu.s,x,y+27,PAPER,1,1);g.globalAlpha=1}}

/* ---------- 各兵種的習慣 ----------
   L R 上斜砍、l r 下斜砍、U 直劈、T 突刺、S 推撞（剋格擋）、P 紫光突刺（只在單挑）、H 出完跳開。
   字母後面的數字是起手快慢（倍率）。左右每次隨機對調。one 單挑、mob 團戰 */
const SEQ={
  s:{one:['L R.62 U.95','l R.62 L.62','R L.62 P','U l.66 r.62 U.95'],mob:['L R.7','U']},
  k:{one:['L S','S U','R L.72 S','U P'],mob:['S','L','L S']},
  v:{one:['U L.75','L R.75 U.9','R P'],mob:['L','U']},
  n:{one:['L R.66 H','l r.62 L.62 H','R H','L P'],mob:['L H','l r.7 H']},
  d:{one:['T L.68','L R.66 T.7','T P','l L.66 U.9'],mob:['T','L T.75']}};
const flip={L:'UL',R:'UR',l:'DL',r:'DR'},mir={L:'R',R:'L',l:'r',r:'l'},near=(f,q=p)=>dist(f,q);
const cap=()=>{const l=DF().link;return l<.5?1:l<1?2:l<1.8?3:4};
function plan(f){const S=SEQ[f.K];if(!S)return null;const A=pick(duel(f)?S.one:S.mob),m=yes(.5),n=duel(f)?cap():Math.min(2,cap());
  return A.split(' ').map(s=>{const k=m&&mir[s[0]]||s[0];return{d:flip[k]||k,k:+s.slice(1)||1}}).filter(e=>e.d!=='P'||DF().link>=.5).slice(0,n)}
let inn=0;
function peril(f){heavy(f,'wind',1.08);f.adir='T';f.type='thrust';f.per=1}
function go(f,e,first){f.sqi=first?0:1;f.per=0;if(e.d==='H'){f.sq=null;if(!(f.cut&24))hop(f,ang(p,f)+rnd(-.5,.5));f.cool=Math.max(f.cool,.5);return}if(e.d==='P')return peril(f);
  inn=1;try{attackE(f,e.d,0,e.k)}finally{inn=0}if(!first&&DF().link>=1&&f.state==='wind'&&e.d!=='S')f.dur=Math.max(.5,f.m.wind*e.k)}
{const a0=attackE;attackE=function(f,dir,feint,k=1){if(inn)return a0(f,dir,feint,k);f.sq=null;f.sqi=0;f.per=0;f.dash=0;f.fed=0;
  // 原本就決定好的特別出手（反擊、搶刺、推撞）照舊；一般出手才換成兵種的連段
  if(f.vs||f.an||f.w==='bow'||f.w==='non'||dir==='S'||feint||k<.8||!yes(duel(f)?.35+.2*Math.min(3,DF().link):.12+.12*Math.min(3,DF().link)))  {a0(f,dir,feint,k);f.fed=f.feintAt>0?1:0;return}
  const q=plan(f);if(!q||!q.length)return a0(f,dir,feint,k);const e=q.shift();f.sq=q;f.combo=true;go(f,{d:e.d,k:e.k*k},1)}}
const BUSY=['wind','strike','recover'];
{const s0=stepE;stepE=function(f,dt,M,q=p){const was=f.state,D=dist(f,q);
  if(!f.vs){if(f.sq&&!BUSY.includes(was))f.sq=null;if(duel(f))f.scared=1;
    if(was==='recover'&&f.sq&&f.sq.length&&!f.cl&&f.t>=(f.sqd||.12)){f.sqd=0;const w=f.sq[0].d;if(D>3.3+f.rr||!alive()||f.st<14||mercy(f)||f.whiff&&!duel(f)&&w!=='H')f.sq=null;else go(f,f.sq.shift())}
    // 衝刺擊：隔著一段距離就衝上來砍
    else if(was==='ready'&&f.role==='atk'&&f.cool<=0&&D>3.1+f.rr&&D<5.2+f.rr&&f.K!=='k'&&f.st>34&&!(f.cut&24)&&!f.boss&&f.w!=='non'&&off(f,q)<.4&&alive()&&!mercy(f)&&q.state!=='stag'&&clock-(q.lastAtk||-9)>DF().gap&&!wall(f,q)&&M.filter(o=>o!==f&&(o.state==='wind'||o.state==='strike')).length<DF().atk&&yes(dt*.8*Math.min(2,DF().link)*(duel(f)?1.3:.7))){
      f.sq=null;inn=1;try{attackE(f,pick(['UL','UR','U']),0,.95)}finally{inn=0}f.sqi=0;f.fed=0;f.dash=1;f.dur=Math.max(f.dur,.75);sfx.grunt(1,f)}}
  if(f.dash&&f.state==='wind'&&yes(dt*16))V3.dust(f.x,f.y,2,.8);
  s0(f,dt,M,q);if(f.state!=='wind'&&f.state!=='strike'){f.dash=0;f.per=0}
  // 團戰：出完手退到外圈，換別人上
  if(was==='recover'&&f.state==='ready'&&!f.vs&&!duel(f)&&M.length>1)f.rot=clock+rnd(1.4,2.2)}}

/* ---------- 打到我身上的時候 ---------- */
const WIDE=new Set(['axe','ham','gdo','odc','fla','scy']);
function mob(f){if(f.type!=='charge'&&(f.type!=='swing'||!WIDE.has(f.w)))return;for(const o of mine())if(o!==f&&!o.vs&&!o.boss&&!['dead','roll','hop'].includes(o.state)&&dist(f,o)<REACH.swing+f.rr-.1&&off(f,o)<.75&&!wall(f,o)){
  o.hp=Math.max(1,o.hp-DMG.UL*f.m.dmg*.35);o.flash=.05;o.hv=0;o.feintAt=0;poise(o,20);if(!o.brk)set(o,'hit',.5);push(o,ang(f,o),.35);V3.blood({x:o.x,u:1.2,y:o.y},6);sfx.hit(f.w,undefined,o);if(near6(o))say('打到自己人！',GOLD_,0,30)}}
{const h0=hitP;hitP=function(f){if(f.vs)return h0(f);
  // 識破：紫光突刺來的時候往前閃
  if(f.per&&alive()&&ghost()&&(p.state==='dodge'||p.state==='roll')&&dist(f,p)<3.4+f.rr&&Math.abs(wrap(Math.atan2(p.dy,p.dx)-ang(p,f)))<1){f.done=true;f.hv=0;f.per=0;f.sq=null;f.whiff=true;gain(.6);p.rip=1;p.tg=f.id;stat.see=(stat.see||0)+1;set(p,'recover',.12);p.f=ang(p,f);poise(f,45);if(!f.brk)set(f,'stag',.85);
    sfx.perfect(f);sfx.clang(f.w,undefined,f);V3.shock(f.x,f.y,1.8,'#ffd75a');V3.spark({x:f.x,u:.7,y:f.y},22,1.3);shake=5;stop_=.08;slow=Math.max(slow,.2);cue(1,'識破');return}
  if(!duel(f))mob(f);const pf=stat.perfect,tk=stat.taken,sq=f.sq,per=f.per;pm=sq&&sq.length&&DF().link>=1?.7:1;try{h0(f)}finally{pm=0}
  if(stat.perfect>pf){f.fed=0;
    // 單挑：彈開中間那幾刀，他會接著砍下一刀，節奏不斷；最後一刀才真正露出破綻
    if(duel(f)&&!f.brk&&f.state!=='dead'&&sq&&sq.length&&DF().link>=1){f.sq=sq;f.whiff=false;f.combo=true;f.sqd=.2;set(f,'recover',.4);slow=Math.min(slow,.06);stop_=Math.min(stop_,.05)}else f.sq=null}
  else if(stat.taken>tk){if(per&&alive())cue(0,'擋不住','往前閃');else if(f.fed&&alive())cue(0,'上當','等他換邊');f.fed=0}}}

/* ---------- 我打到他的時候 ---------- */
const need=f=>{const v=DF().parry;return f.K==='v'?99:v<.1?99:Math.max(2,(v<.6?4:v<1.2?3:2)-(f.K==='s'?1:0))};
{const h0=hitFoe;hitFoe=function(f,dir,k){if(f.owner!==Net.me||f.vs||f.an)return h0(f,dir,k);
  const g0=f.gw,gd=g0||f.state==='block',d=duel(f),m=f.m;
  if(dir==='S'){const r=h0(f,dir,k);if(r&&gd&&f.hp>0){f.sq=null;if(!f.boss&&!f.brk)set(f,'stag',1.1);f.bk=0;V3.shock(f.x,f.y,1.5,'#ffd75a');cue(1,'破防')}return r}
  // 單挑：他連續擋下幾刀之後，會彈開你、換他出手
  if(d&&!p.shotHit){if(clock-(f.bkT||-9)>2.6)f.bk=0;f.m={...m,perf:(f.bk|0)>=need(f)?1:0};
    // 平常會認真架刀，硬砍只會累積架勢；要用騙招、反擊、推撞，或等他出手的空檔
    if((f.state==='ready'||f.state==='block')&&!p.fast&&!(p.feinted&&!yes(DF().read))&&!(f.cut&7)&&!(f.bd>0)&&yes(.75*DF().see)){if(dir==='T'){if(yes(.5))f.guard='T'}else f.gw=1}}const tmp=f.m,r=h0(f,dir,k);f.gw=g0;if(d&&!p.shotHit){if(f.m===tmp)f.m=m;else f.m={...f.m,perf:m.perf};
    if(r)f.bk=0;else if(f.state==='block'){f.bk=(f.bk|0)+1;f.bkT=clock;if(f.bk>=need(f))sfx.tell()}else if(f.state==='wind')f.bk=0}return r}}
/* 單挑時砍在他刀上、身上的架勢漲得比較快；彈刀照原本的量（三次破勢），連段中間那幾刀打七折 */
{const p0=poise;poise=function(f,v){p0(f,duel(f)&&!f.boss?v*(pm||1.5):v)}}
/* 單挑：他舉刀時挨普通一刀不會中斷（老練只有連段中間，高手以上每一刀），要用突刺、重擊或彈刀 */
{const h0=hurtE;hurtE=function(f,dm,q,quiet){const hold=duel(f)&&(f.sqi?DF().link>.5:DF().link>=1)&&f.state==='wind'&&!f.hv&&p.adir!=='T'&&dm<24&&!f.brk&&p.state==='strike',o=hold&&{state:f.state,t:f.t,dur:f.dur,done:f.done,sq:f.sq,adir:f.adir};h0(f,dm,q,quiet);if(hold&&f.hp>0&&f.state==='hit')Object.assign(f,o)}}
/* 處決：單挑一次打掉約一半血；團戰時自己不會受傷，旁邊的人被震住 */
{const e0=execDm;execDm=function(f,dm,so){const r=e0(f,dm,so);f.sq=null;if(duel(f))return f.boss?r:Math.max(r,f.max*.5);coop.inv=Math.max(coop.inv,.7);
  for(const o of mine())if(o!==f&&!o.boss&&!o.vs&&dist(o,f)<4){o.cool=Math.max(o.cool,1.2);icon(o,'sweat',1.2);if(o.state==='wind'&&!o.hv||o.state==='ready'){o.feintAt=0;o.sq=null;if(!o.an&&!(o.cut&24))hop(o,ang(f,o))}}return r}}
{const s0=stepCoop;stepCoop=function(dt){look();if(cu&&(cu.l-=dt)<=0)cu=null;s0(dt)}}
{const s0=startCoop;startCoop=function(q){one=cu=null;told={};had=0;wv=-1;s0(q)}}
return{duel,rec,prec,peril,plan,SEQ,look,get foe(){return one},get cue(){return cu}}})();
