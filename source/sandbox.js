/* ================= 自由沙盒：還沒開打前的場地 =================
   放在 env.js 之後、ui.js 之前，用「包住原本函式」的方式接上，不改戰鬥的內容。
   沙盒是一場 coop.box＝1 的特別場次：不用鬥志、不會死、不記成績，可以打木人、找陪練、和朋友切磋。
   進正式比賽時 startCoop 會整個重來；沙盒的封包帶 g.box、事件帶 bx，兩邊不同場次就丟掉，不會互相影響。
   coop.ctl＝1 表示滑鼠正在控制角色，0 表示滑鼠在點介面。 */
const BOX={w:'',pn:'',tip:'',sum:0,n:0,last:0,dmg0:0,hits0:0,top:0,mt:0};
const boxed=()=>!!coop&&!!coop.box,DUM=[1.05,3.14,5.24],SPARN=['休息','只防守','會還手'],PMX=()=>typeof PST==='undefined'?100:PST;
const GLY={s:'武',k:'騎',v:'維',n:'忍',m:'僧',d:'鬥',h:'獵',l:'傭',p:'斯',o:'蒙',z:'豹',u:'關'};
let boxing=0;
/* 進場、離場 */
function startBox(){BOX.w='';BOX.pn='';BOX.sum=BOX.n=BOX.top=0;boxing=1;try{startCoop(true)}finally{boxing=0}
  const c=coop;Object.assign(c,{box:1,pvp:1,ff:1,br:0,ctl:0,spar:0,sparT:0,ph:'fight',wave:1,t:0,items:[]});c.prac.i=PRAC.length-1;p.sp=3;BOX.dmg0=stat.dmg;BOX.hits0=stat.hits;boxMap();sendCoop();render()}
function soloBox(){solo_(SET.char);startBox()}
function boxMap(){const h=lobby.host(),k=h.mode===4?towerMap(h.tf||1):MAP.ALL[(h.map|0)-1]||'s';if(bgk===k&&coop.map===k)return;const E=ENV.E;bgk=coop.map=k;E.props=[];E.zones=[];E.bam=[];E.spk=[];E.rocks=[];E.lat=[];E.cd={};E.dropT=1;p.kx=p.ky=0;MAP.solve(p);
  for(const f of coop.ents.values())if(f.dm){f.hx=f.hx0;f.hy=f.hy0;const q={x:f.hx,y:f.hy};MAP.free(q);f.hx=f.x=q.x;f.hy=f.y=q.y}}
/* 換職業、換武器：馬上生效 */
function boxFresh(){for(const k of['rage','ls','eye','holy','tm','hid','load','gd','qi','mom','bs','po','brk'])p[k]=0;p.hw=p.du=p.bl=null;p.am={};p.cd={};p.held=null;p.skid='';p.shot=0;p.ap=p.apm;if(['cast','skill','wind','strike'].includes(p.state))set(p,'ready',0);inp.held=inp.atk=null}
function boxChar(k){if(!CLS[k])return;SET.char=k;save();Net.set({char:k});if(!trying())return;BOX.w='';wield(CW[k]);wear(k);boxFresh();V3.smoke(p.x,p.y,.5);sfx.swing();sendCoop()}
function boxWpn(w){if(!WPN[w]||!trying())return;BOX.w=w===CW[Net.state.char]?'':w;wield(w);boxFresh();sfx.pick('w');sendCoop()}
function boxSpar(v){if(!boxed())return;v=clamp(v|0,0,2);if(Net.state.host){coop.spar=v;coop.sparT=.2;for(const f of coop.ents.values())if(f.bs_)f.sv=v;if(!v)for(const f of[...coop.ents.values()])if(f.bs_&&f.state!=='dead'){f.ep+=1;f.owner=Net.me;killFoe(f)}}else{coop.spar=v;Net.send({k:'bxs',v})}}
/* 滑鼠：控制角色或點介面 */
function boxCtl(v){if(!trying())return;coop.ctl=v?1:0;if(v){BOX.pn='';lock()}else{for(const k of['w','a','s','d','q','r','sh'])inp[k]=0;inp.held=null;wheel=null;unlock()}render()}

{const l0=lock;lock=function(){if(boxing)return;l0()}}
{const s0=startCoop;startCoop=function(prac){for(const s of Net.peers.values())s.g=null;s0(prac)}}

/* ---------- 木人與陪練（房主的電腦負責，其他人看同步） ---------- */
{const m0=mkFoe;mkFoe=function(kind,id,x,y){const f=m0(kind,id,x,y);if(id.startsWith('dm')){f.dm=1;f.nm='木人';f.w='non';f.hp=f.max=f.vis=300;f.hg=2.15;for(const k in f.arm)f.arm[k]=0;f.m={...f.m,def:0,perf:0,feint:0,combo:0,poise:0};f.hx=f.hx0=x;f.hy=f.hy0=y;f.state='hit';f.dur=9}else if(id.startsWith('sp'))f.bs_=1;return f}}
function dumStep(f,dt){f.t+=dt;f.kx=f.ky=0;f.vx=f.vy=0;f.x+=(f.hx-f.x)*Math.min(1,dt*7);f.y+=(f.hy-f.y)*Math.min(1,dt*7);f.vis+=(f.hp-f.vis)*Math.min(1,dt*4);f.st=100;f.bu=0;f.hv=0;f.dizzy=0;
  if(!(f.brk>0)&&(f.state!=='hit'||f.t>.5)){f.state='hit';f.t=0;f.dur=9}if(clock-(f.hurtT||-9)>2.5)f.hp=Math.min(f.max,f.hp+200*dt)}
const solid=M=>M.filter(o=>!o.dm);
{const s0=stepE;stepE=function(f,dt,M,q){if(f.dm)return dumStep(f,dt);if(f.bs_&&boxed()&&coop.spar===1){f.cool=Math.max(f.cool,.8);f.punish=0}s0(f,dt,solid(M),q)}}
{const d0=director;director=function(M){M=solid(M);if(M.length)d0(M)}}
{const t0=pickT;pickT=function(f){if(f.dm){f.tt=9;f.vs='';return}t0(f)}}
{const g0=give;give=function(f,to){if(!f.dm)g0(f,to)}}
{const a0=partE;partE=function(f,k,dm,quiet,sv){if(!f.dm)return a0(f,k,dm,quiet,sv);f.hurtT=clock;hurtE(f,dm,near_(f,1.25),quiet)}}
{const k0=killFoe;killFoe=function(f){if(!f.dm)return k0(f);f.hp=f.max;f.flash=.05;V3.dust(f.x,f.y,10,1.3)}}
{const c0=onCut;onCut=function(f,k,show){if(!f.dm)c0(f,k,show)}}
{const u0=hurtE;hurtE=function(f,dm,q,quiet){if(!f.dm)return u0(f,dm,q,quiet);const b=V3.blood,c=sfx.cry;V3.blood=o=>V3.dust(o.x,o.y,5,.8);sfx.cry=()=>{};try{u0(f,dm,q,quiet)}finally{V3.blood=b;sfx.cry=c}}}
{const p0=pracTick;pracTick=function(){const c=coop;if(!c.box)return p0();c.ph='fight';c.wave=1;c.t=0;const L=[...c.ents.values()];
  DUM.forEach((a,i)=>{const id='dm'+i;if(c.ents.has(id))return;const f=mkFoe('s',id,3.7*Math.cos(a),3.7*Math.sin(a)),q={x:f.x,y:f.y};MAP.free(q);f.hx=f.x=q.x;f.hy=f.y=q.y;f.f=a+Math.PI;c.ents.set(id,f)});
  for(const f of L)if(f.owner!==Net.me&&!Net.peers.has(f.owner)&&f.state!=='dead'){f.ep+=2;f.owner=Net.me;f.cool=1;set(f,'ready',0)}
  if(c.spar&&!L.some(f=>f.bs_)&&(c.sparT-=1/120)<=0){c.sparT=1.2;const a=rnd(0,6.28),f=mkFoe(pick(['s','k','v','n','d']),'sp'+(++c.id),FIELD*.75*Math.cos(a),FIELD*.75*Math.sin(a));c.ents.set(f.id,f)}}}

/* ---------- 不會死、不進下一波 ---------- */
{const d0=downMe;downMe=function(){if(!boxed())return d0();const by=clock-(p.hb||-9)<6?p.hby:'';if(by&&by!==Net.me)Net.send({k:'bko',by});p.hp=p.max;p.ap=p.apm;for(const k in p.inj)p.inj[k]=0;p.bl=null;p.bu=0;p.po=0;p.brk=0;coop.inv=2;inp.held=null;p.hn=0;set(p,'stag',.9);V3.dust(p.x,p.y,14,1.5);sfx.brk();say('被打倒了，馬上再站起來','#ff9a5a',0,120)}}
{const h0=phase;phase=function(ph){if(boxed()){coop.ph='fight';return}h0(ph)}}
{const z0=stepZone;stepZone=function(dt){if(!boxed())z0(dt)}}
{const l0=toLobby;toLobby=function(){if(!coop)return l0();if(coop.box)return;const solo=!Net.on;endCoop();lobby.goT=0;if(solo)return soloBox();Net.set({ready:false,g:null,...(Net.state.host?{phase:'lobby'}:{})});sfx.drum(.6);startBox()}}
{const s0=stepCoop;stepCoop=function(dt){s0(dt);if(!boxed())return;boxMap();if(BOX.pn||sub_)coop.inv=Math.max(coop.inv,.3);p.hp=Math.min(p.max,p.hp+5*dt);p.ap=Math.min(p.apm,p.ap+3*dt);p.sp=3;
  // 這一套打了多少：停手兩秒就重新算
  if(stat.dmg>BOX.dmg0+.01){if(clock-BOX.last>2)BOX.sum=BOX.n=0;BOX.sum+=stat.dmg-BOX.dmg0;BOX.n+=Math.max(1,stat.hits-BOX.hits0);BOX.last=clock;BOX.pop=1;BOX.top=Math.max(BOX.top,BOX.sum)}BOX.dmg0=stat.dmg;BOX.hits0=stat.hits;BOX.pop=Math.max(0,(BOX.pop||0)-dt*6)}}

/* ---------- 連線：沙盒和正式比賽互相看不到 ---------- */
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&(boxed()||boxing)){d.g.box=1;if(d.g.w)d.g.w.sp=coop.spar|0}return s0.call(this,d)}}
{const s0=Net.send;Net.send=function(d){if(boxed())d.bx=1;return s0.call(this,d)}}
{const r0=readCoop;readCoop=function(id,raw,s){if(coop&&raw&&typeof raw==='object'&&!!raw.box!==(boxed()||!!boxing))return null;const o=r0(id,raw,s);if(boxed()&&s.host&&raw&&raw.w&&!Net.state.host)coop.spar=clamp(+raw.w.sp|0,0,2);return o}}
{const e0=coopEvent;coopEvent=function(id,q){if(!coop||!q||!!q.bx!==boxed())return;
  if(q.k==='bxs'){if(Net.state.host)boxSpar(num(q.v,0,2)|0);return}if(q.k==='bko'){if(q.by===Net.me)say('打倒了 '+nameOf(id),GOLD_,0,30);return}e0(id,q)}}

/* ---------- 木人的模型 ---------- */
{const DM=new Map();let S=null,LM=new Map();const mt=c=>{let m=LM.get(c);if(!m)LM.set(c,m=new THREE.MeshLambertMaterial({color:c}));return m};
const build=()=>{const T=THREE,G=new T.Group(),u=new T.Group(),A=(g,c,x,y,z,o=u,rx=0,rz=0)=>{const m=new T.Mesh(g,mt(c));m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=m.receiveShadow=true;o.add(m);return m};
  A(new T.BoxGeometry(.95,.09,.16),'#6b4128',0,.05,0,G);A(new T.BoxGeometry(.16,.09,.95),'#5a3420',0,.05,0,G);
  A(new T.CylinderGeometry(.065,.08,1.1,8),'#8a5a34',0,.55,0);A(new T.CylinderGeometry(.2,.17,.62,10),'#d8b36a',0,1.12,0);A(new T.CylinderGeometry(.045,.045,1.15,7),'#8a5a34',0,1.3,0,u,0,Math.PI/2);
  for(const x of[-.5,.5])A(new T.CylinderGeometry(.085,.085,.2,8),'#d8b36a',x,1.3,0,u,0,Math.PI/2);for(const y of[.92,1.12,1.32])A(new T.CylinderGeometry(.215,.215,.05,10),'#7a3a2a',0,y,0);
  A(new T.SphereGeometry(.18,10,8),'#e6c787',0,1.68,0);A(new T.CylinderGeometry(.187,.187,.06,10),'#c92a35',0,1.72,0);A(new T.BoxGeometry(.05,.3,.02),'#c92a35',.06,1.55,-.19,u,.25);
  G.add(u);S.add(G);return{G,u,w:0,a:0,hp:0}};
const r0=V3.render;V3.render=function(L,cm,dt){const on=boxed();if(!on&&!DM.size)return r0(L,cm,dt);if(on){S=S||V3.raw.scene;for(const q of cm.rings||[])if(typeof q[0]==='string'&&q[0][0]==='m'&&q[4]===RED)q[4]=JADE}const keep=new Set();
  L=L.filter(a=>{if(!on||!String(a.id).startsWith('dm')||!S)return true;keep.add(a.id);let d=DM.get(a.id);if(!d)DM.set(a.id,d=build());const f=coop.ents.get(a.id);if(f){if(f.hp<d.hp-.5){d.w=1;const o=[p,...coop.mp.values()].sort((m,n)=>dist(m,f)-dist(n,f))[0];d.a=ang(o,f)}d.hp=f.hp}
    d.w=Math.max(0,d.w-dt*1.6);const k=.42*d.w*d.w*Math.cos((1-d.w)*16);d.G.position.set(a.x,0,a.y);d.u.rotation.set(Math.sin(d.a)*k,0,-Math.cos(d.a)*k);d.G.visible=Math.hypot(a.x-cm.x,a.y-cm.y)>2.3;return false});
  for(const[id,d]of DM)if(!keep.has(id)){S.remove(d.G);d.G.traverse(m=>m.isMesh&&m.geometry.dispose());DM.delete(id)}return r0(L,cm,dt)}}

/* ---------- 畫面上的介面 ---------- */
/* 招式木牌：E、C、V、X，一張一招，字排成兩列。戰鬥和沙盒共用。冷卻時木牌由下往上亮回來 */
function skillRow(x0,y,mid){const N=ENV.nearP&&ENV.nearP(),PN=['木箱','油罐','火藥桶'],sh=p.cd.shov||0,L=[0,1,2].map(i=>{const id=skOf(i),cd=p.cd[id]||0;return{k:'ECV'[i],t:SK[id].nm,n:costOf(i),cd,q:cd>0?clamp(1-cd/cdOf(id,i),0,1):1,no:cd>0||p.st<SK[id].st*.4||(p.sp||0)+1e-6<costOf(i),c:i===2?HU.red:'#7a4a2c'}});
  L.push({k:'X',t:N?'丟'+PN[N.K]:'肩撞',n:0,cd:N?0:sh,q:sh>0&&!N?clamp(1-sh/2.5,0,1):1,no:!N&&(sh>0||p.st<10),c:N?'#a8762c':HU.lac2});
  const S=30;let x=mid?W/2-66|0:x0|0;
  for(const s of L){const h=S-4,on=s.no?0:h;rect(x+1,y,S-2,S,INK);rect(x,y+1,S,S-2,INK);rect(x+1,y+1,S-2,S-2,s.no?HU.off:HU.brass);rect(x+2,y+2,h,h,HU.lac);if(on)rect(x+2,y+2,h,h,s.c);else if(s.cd>0){const q=Math.round(h*s.q);rect(x+2,y+2+h-q,h,q,HU.lac2)}
    if(s.cd>0)text(Math.ceil(s.cd),x+S/2,y+3,STEEL,2,1);else{const n=s.t.length,a=n<3?[s.t]:n===3?[s.t.slice(0,2),s.t[2]]:[s.t.slice(0,2),s.t.slice(2,4)];a.forEach((t,i)=>text(t,x+S/2,y+(a.length>1?2+i*12:8),s.no?'#9a8a86':PAPER,1,1))}
    keycap(x+7,y-13,s.k,!s.no);
    for(let i=0;i<s.n;i++){const X=x+S/2-s.n*3+i*6;rect(X,y+S,6,4,INK);rect(X+1,y+S,4,3,(p.sp||0)+1e-6>=s.n?HU.lit:HU.off)}
    x+=S+4}return y}
function sayWheel(){const cx=W/2,cy=H/2,R=Math.min(70,H*.22);g.globalAlpha=.55;rect(0,0,W,H,INK);g.globalAlpha=1;SAY.forEach((t,i)=>{const a=i/SAY.length*6.283,w=tw(t)+22,x=cx+Math.sin(a)*R*1.5,y=cy-Math.cos(a)*R,on=wheel.i===i;panel(x-w/2,y-13,w,25,on?1:.85);if(on){rect(x-w/2,y-13,w,2,GOLD);rect(x-w/2,y+10,w,2,GOLD)}text(t,x,y-7,on?GOLD:PAPER,1,1)});if(wheel.i<0)text('移動滑鼠選一句',cx,cy-7,STEEL,1,1)}
{const d0=drawWheel;drawWheel=function(){wheel.say?sayWheel():d0()}}
function balloon(t,x,y){const w=tw(t)+16;x|=0;y|=0;rect(x-w/2-2,y-20,w+4,20,INK);rect(x-w/2,y-18,w,16,PAPER);poly([[x-5,y-3],[x+5,y-3],[x,y+5]],INK);poly([[x-3,y-3],[x+3,y-3],[x,y+2]],PAPER);text(t,x,y-17,INK,1,1,'')}
{const o0=overhead;overhead=function(){const c=coop;if(!c.box)return o0();c.pvp=0;const H=[...c.ents.values()].filter(f=>f.dm&&f.hp>=f.max-1&&f.state!=='dead').map(f=>[f,f.state]);for(const q of H)q[0].state='dead';try{o0()}finally{c.pvp=1;for(const[f,s]of H)f.state=s}
  const put=(o,id)=>{const b=lobby.bub.get(id);if(!b)return;const q=at(o,2.2);if(q.x>0&&q.x<W)balloon(b.t,q.x,clamp(q.y-(id===Net.me?0:16),24,H-60))};put(p,Net.me);
  for(const v of c.mp.values()){const m=v.m;if(!m)continue;put(v,m.id);if(m.hd)continue;const q=at(v,2.2);if(q.x<0||q.x>W)continue;const y=clamp(q.y-14,4,H-60);if(m.hp<99)hbar(q.x-17|0,y+16|0,34,3,m.hp/100,0,JADE,'#a8f0b0')}}}
{const h0=hud;hud=function(){if(!boxed())return h0();const c=coop,L=L_(),y=H-38,calm_=BOX.pn||sub_;
  if(!calm_&&!wheel&&alive())reticle();
  if(L&&!calm_){const w=150,x=W/2-75;text(L.nm+(L.dm?'':'　'+wOf(L).nm),W/2,5,PAPER,1,1);hbar(x,21,w,5,L.hp/L.max,(L.vis||L.hp)/L.max,'#c92a35','#ff7058');poBar(W/2|0,29,w,L,3)}
  if(BOX.n&&clock-BOX.last<2.6&&!calm_){const a=Math.min(1,(2.6-(clock-BOX.last))*2);g.globalAlpha=a;const X=W/2+92,Y=H*.36|0;text(Math.round(BOX.sum),X,Y-(BOX.pop>.5?2:0),GOLD,2);text(BOX.n+' 下',X+2,Y+28,PAPER);g.globalAlpha=1}
  // 自己：生命、體力、招式，靠中間一小排
  if(!(calm_&&W<700)){const X=W/2-60;hbar(X,y-25,120,3,p.hp/p.max,p.vis/p.max,'#46a864','#9df0a8');hbar(X,y-19,120,2,p.st/PMX(),0,p.st<20?'#e2603a':'#d09a30','#ffe27a');if(p.po>8||p.brk>0)poBar(W/2|0,H/2+58|0,110,p,4);skillRow(0,y,1);
    if(wp.rng&&!wp.rng.ld){const n=ammo();for(let i=0;i<wp.rng.am;i++){rect(X+124+i*5,y-27,4,9,INK);rect(X+125+i*5,y-26,2,7,i<n?GOLD:HU.off)}}
    if(p.state==='wind'&&(wp.chg||p.shot&&wp.rng.dr)){const q=wp.chg?clamp((p.t-p.minW)/.9,0,1):Math.min(1,p.t/wp.rng.dr);hbar(W/2-24,H/2+44,48,4,q,0,q<1?PAPER:GOLD,'#fff')}}
  let hi=0,lo=0;for(let i=msgs.length;i--;){const m=msgs[i];g.globalAlpha=Math.min(1,m.l*3);if(m.lo)text(m.t,W/2,H-80-lo++*15,m.c,1,1);else text(m.t,c.rx||W/2,(c.ry||H*.45)-56-hi++*15,m.c,1,1);g.globalAlpha=1}
  if(alive()&&!calm_)edges();
  if(!calm_&&!wheel&&!lobby.goT&&!msgs.some(m=>m.lo)){const t=c.ctl?clock-(BOX.ct||0)<6?'T 做動作　Y 喊話　Esc 放開滑鼠':'':'點一下場地，開始操作';if(t)text(t,W/2,H-80,c.ctl?STEEL:GOLD,1,1)}
  if(wheel)drawWheel()}}
{const d0=draw;draw=function(dt){if(boxed())lobby.tick(dt);d0(dt)}}
