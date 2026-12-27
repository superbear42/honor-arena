/* ================= 第二批武器：細劍、齊眉棍、鏈錘、蛇腹劍 =================
   放在 feel.js 後面、ui.js 前面，資料全部用附加的方式登記，不改原檔。外觀和動作在 arms2-view.js。
   每把武器各有一條自己的規則（寫在 FEEL 那一列）：
   細劍 fence  打中會自動退半步，進退之間保持距離
   齊眉棍 bounce  被擋下時借力換另一頭，下一棍快很多
   鏈錘 mom、thru  一直甩會越甩越快（甩勁），擋住也會被鏈子繞過去打到
   蛇腹劍 tear  刀身伸長時的刀尖會撕開傷口（流血） */
Object.assign(WPN,{
  rap:{nm:'細劍',tip:'左鍵連刺，打中自動退半步，專挑盔甲縫隙；掃不到旁邊的人，擋重武器很吃力',wind:.66,dmg:.82,arm:.7,blk:1.3,rec:.65,reach:.3,arc:.95,rip:1.35,gb:.7,cost:.62,stab:1,sk:['rose','flec']},
  bos:{nm:'齊眉棍',tip:'兩頭輪流打五下，被擋下反而打得更快；砍不斷東西，單下不重',wind:.8,dmg:.8,arm:1.2,blk:.8,rec:.8,reach:.35,arc:1.2,rip:1.1,gb:1.25,cost:.72,blunt:1,sk:['volt','twir']},
  fla:{nm:'鏈錘',tip:'一直甩會越甩越快越痛，對手擋住也會受點傷；停手或挨打就要從頭甩',wind:1.3,dmg:1.12,arm:1.7,blk:1.45,rec:1.1,reach:.2,arc:1.3,rip:1,gb:1.7,cost:.95,push:.2,blunt:1,sk:['orbi','mete']},
  snk:{nm:'蛇腹劍',tip:'前兩刀是劍，第三刀和右鍵伸長成鞭，刀尖會撕開傷口；伸出去要時間收回來',wind:1,dmg:1,arm:.8,blk:1.2,rec:1.05,reach:.1,arc:1.15,rip:1.1,gb:.9,cost:.9,sk:['grap','lash']}});
Object.assign(SK,{
  rose:{nm:'玫瑰劍陣',tip:'五個方向各刺一劍，最後一劍刺進中心',cd:8,st:20,dur:1.15},flec:{nm:'飛步突',tip:'飛身直刺最遠的對手，刺完馬上退開',cd:8,st:18,dur:.72},
  volt:{nm:'撐竿飛踢',tip:'撐著棍子飛過去把人踹開',cd:8,st:18,dur:.78},twir:{nm:'棍花護身',tip:'邊走邊轉棍，擋掉正面的刀和箭',cd:11,st:18,dur:1.6},
  orbi:{nm:'流星迴旋',tip:'鏈子越放越長，掃四圈',cd:10,st:24,dur:1.55},mete:{nm:'墜星',tip:'把鐵球拋高，砸向遠處的一塊地',cd:10,st:24,dur:.95},
  grap:{nm:'蛇纏',tip:'纏住遠處的人，把自己拉過去砍一刀',cd:8,st:16,dur:.68},lash:{nm:'狂蛇亂舞',tip:'劍身伸到最長，連甩六下，會流血',cd:10,st:24,dur:1.2}});
for(const k of['rap','bos','fla','snk']){WPN[k].id=k;if(!WID.includes(k))WID.push(k);PK['w_'+k]={v:15,r:.6}}
for(const k of['rose','flec','volt','twir','orbi','mete','grap','lash'])if(!SKID.includes(k))SKID.push(k);
Object.assign(GBF,{rap:.75,bos:1.1,fla:1.5,snk:1});
Object.assign(CAST,{rose:.3,flec:.28,volt:.3,twir:.1,orbi:.36,mete:.6,grap:.4,lash:.36});
NOHIT.add('twir');NOHIT.add('grap');UNB.add('mete');
Object.assign(FEEL,{
  rap:{wt:0,mv:3,sp:.035,sh:2,hs:.85,fence:5,far:[2,1.15],s:[[.31,.05,.13,.92],[.27,.05,.13,.92,{mo:'pokeL'}],[.29,.05,.13,.98,{mo:'pokeH'}],[.46,.08,.34,1.35,{mo:'lunge',r:.45,st:2,n:'弓步刺'}]],t:[.36,.07,.22,1.05]},
  bos:{wt:1,mv:2.4,sp:.05,sh:3.5,hs:1,bounce:.6,s:[[.42,.09,.12,.9,{mo:'wide'}],[.29,.08,.12,.85,{mo:'butt'}],[.31,.08,.12,.9,{mo:'rise'}],[.29,.08,.13,.85,{mo:'butt'}],[.52,.12,.42,1.25,{mo:'slam',p:.5,stag:.5,n:'當頭棒'}]],t:[.4,.07,.24,1.05,{p:.5}]},
  fla:{wt:2,mv:2.1,sp:.09,sh:6,hs:1.2,mom:3,thru:.35,clv:.85,s:[[.62,.14,.3,1.05,{mo:'wide'}],[.52,.14,.3,1.05,{mo:'rise'}],[.52,.14,.3,1.1,{mo:'wide'}],[.66,.16,.52,1.35,{mo:'over',p:.5,n:'流星砸'}]],t:[.54,.1,.36,1.15]},
  snk:{wt:1,mv:2.3,sp:.06,sh:3.5,hs:1,tear:2.35,s:[[.44,.09,.2,1],[.38,.09,.2,1,{mo:'rise'}],[.58,.15,.46,1.15,{mo:'whip',r:1.5,a:.75,st:.3,n:'蛇牙'}]],t:[.54,.13,.42,1.05,{mo:'whip',vt:1,r:1.9,st:.2}]}});
Object.assign(FEEL2,{
  rap:[[.32,.07,.26,1.1,{mo:'wide',T:1,vt:1,bk:10,r:.2,n:'退步削'}],[.36,.07,.3,1.3,{mo:'lunge',r:.35,st:2.3,mv:4.2}]],
  bos:[[.4,.11,.36,1.05,{mo:'low',a:1.5,stag:.7,n:'掃堂棍'}],[.48,.13,.4,1.2,{mo:'jump',st:2.1,mv:3.6}]],
  fla:[[.56,.18,.48,1.25,{mo:'spin',a:9,r:.35,p:.5,n:'流星轉'}],[.6,.15,.46,1.3,{mo:'over',st:2,mv:3.2}]],
  snk:[[.5,.17,.46,1.1,{mo:'spin',a:9,r:.8,n:'盤蛇'}],[.5,.14,.42,1.15,{mo:'whip',r:1.3,st:1.2,mv:3.6}]]});
/* 聲音：先借最接近的武器。audio.js 有了專屬的聲音以後，把 SNA、SNS 對應的那一項刪掉就會改用新的 */
const SNA={rap:['knf','spr','sns'],bos:['nag','ton','nag'],fla:['ham','ham','ham'],snk:['kus','kat','kat']},SNS={rose:'tri',flec:'iai',volt:'bang',twir:'mill',orbi:'whrl',mete:'quake',grap:'hook',lash:'flur'};   // [揮動, 命中, 格擋]
{const as=(w,i)=>{w=w===undefined?SND.me:w;return SNA[w]?SNA[w][i]:w};
for(const[k,i]of[['swing',0],['thrust',0],['hit',1],['hurt',1]]){const s0=sfx[k];sfx[k]=(w,...r)=>{const v=as(w,i);s0(v,...r);if(!i&&(w===undefined?SND.me:w)==='fla')sfx.chain(r[0])}}
const c0=sfx.clang;sfx.clang=(w,g,p)=>c0(as(w,2),SNA[g]?SNA[g][2]:g,p);const k0=sfx.skill;sfx.skill=(id,p)=>k0(SNS[id]||id,p)}
Object.assign(WI,{
  rap:[[8,16,21,3,1.2,'B'],[5,14,10,19,1.4,'G'],[4,17,8,20,2,'G'],[3,21,7,17,2,'w']],
  bos:[[4,20,20,4,2.4,'N'],[2,22,5,19,2.8,'R'],[19,5,22,2,2.8,'R'],[9,15,14,10,2.6,'W']],
  fla:[[3,22,9,14,2.2,'W'],[9,14,11,9,1,'b'],[11,9,14,8,1,'b'],[17,9,17,9,8,'D'],[17,9,17,9,5,'b'],[17,3,17,4,1.6,'B'],[22,9,23,9,1.6,'B'],[17,14,17,15,1.6,'B'],[12,9,13,9,1.6,'B']],
  snk:[[3,21,7,17,2.2,'R'],[6,14,10,18,1.6,'G'],[9,14,11,11,2.8,'B'],[12,9,15,8,2.6,'B'],[17,9,19,11,2.4,'B'],[20,8,19,5,2.2,'B'],[17,3,14,2,1.8,'B'],[9,14,15,8,.8,'b'],[15,8,20,10,.8,'b'],[20,10,18,4,.8,'b']]});

/* ---------- 甩勁：每甩一下加一層，1.8 秒沒再甩、或挨打就歸零 ---------- */
const momOf=()=>feelF().mom&&clock<(p.moT||0)?p.mo||0:0;
{const w0=feelW;feelW=()=>w0()*(1-.1*momOf())*(feelF().bounce&&clock<(p.bnT||0)?feelF().bounce:1);
const d0=feelD;feelD=function(f){return d0(f)*(FL.on?1+.08*momOf():1)};
const s0=swing;swing=function(n2){const F=feelF();s0(n2);if(n2||!p.fm)return;p.bnT0=0;
  if(F.mom){p.mo=Math.min(F.mom,momOf()+1);p.moT=clock+1.8}
  if(F.fence&&p.landed&&p.state==='strike'&&!feelO().bk){p.vx-=Math.cos(p.f)*F.fence;p.vy-=Math.sin(p.f)*F.fence}};
const g0=startAtk;startAtk=function(t){g0(t);if(p.state==='wind')p.bnT=0};
const t0=take;take=function(v,a,by){p.moT=0;t0(v,a,by)};
const h0=hitFoe;hitFoe=function(f,dir,k){if(!FL.on)return h0(f,dir,k);const F=FL.F,D=dist(f,p),r=h0(f,dir,k),mine_=f.owner===Net.me&&f.hp>0;
  if(!r&&f.state==='block'){if(F.bounce&&p.state!=='recover'){p.bnT=clock+.9;p.rip=Math.max(p.rip,.35);say('借力！','#a8f0ff',0,30)}
    if(F.thru&&mine_&&PART[dir]){partE(f,PART[dir],DMG[dir]*wp.dmg*F.thru*p.pow,true,-1);say('鏈子繞過去了！','#ffe27a',0,30)}}
  if(r&&F.tear&&D>F.tear&&mine_&&!(f.arm[PART[dir]]>0))bleed(f,3,2);return r};
const l0=hitPl;hitPl=function(m,dir,k,o={}){const F=FL.on&&FL.F,r=l0(m,dir,k,F&&F.thru?{...o,ch:0}:o);if(r&&F&&F.tear&&dist(m,p)>F.tear)bleed(m,2.5,1.5);return r};
/* 對手玩家擋下我的棍子，一樣借力 */
const e0=coopEvent;coopEvent=function(id,q){if(q.k==='phr'&&q.r===1&&q.to===Net.me&&coop&&feelF().bounce&&(p.state==='strike'||p.state==='recover'))p.bnT=clock+.9;e0(id,q)}}

/* ---------- 棍花護身：正面的刀和箭都擋掉 ---------- */
{const on=()=>p.state==='skill'&&p.skid==='twir',ping=()=>{sfx.clang(undefined,'bos');V3.spark({x:p.x+.6*Math.cos(p.f),u:1.3,y:p.y+.6*Math.sin(p.f)},10)};
const h0=hitP;hitP=function(f){if(alive()&&!f.hv&&on()&&f.type!=='bash'&&off(p,f)<BACK&&dist(f,p)<3+f.rr){f.whiff=false;f.done=true;ping();poise(f,12);say('撥開！','#dfe2e2',0,132);return}h0(f)};
const g0=gotHit;gotHit=function(id,q){if(coop&&alive()&&on()&&!q.ub&&q.d!=='S'&&off(p,{x:num(q.x,-15,15),y:num(q.y,-15,15)})<BACK){ping();Net.send({k:'phr',to:id,r:1});return}g0(id,q)};
const a0=arrowMe;arrowMe=function(q,f){if(on()&&off(p,{x:q.x-Math.cos(q.a)*2,y:q.y-Math.sin(q.a)*2})<1.4){ping();return 1}return a0(q,f)}}

/* ---------- 技能 ---------- */
Object.assign(XSK,{
  rose(t,dt,once,T){if(T&&T.state!=='dead')turn(p,ang(p,T),8*dt);const n=p.n;if(n<5&&t>=.08+n*.12){p.n++;sfx.thrust();sweepHit(DIRS[n%5],.6,2.75,.45,{ch:.4,one:1})}
    if(once(5,.84)){sfx.thrust();sfx.kiai();shake=5;sweepHit('T',1.5,3.1,.4,{ch:.12,one:1,push:.8,stag:.7})}return t>.72&&t<.86?5:1.1},
  flec(t,dt,once,T,D){if(once(0,0)){aimFar(7);p.flk=0}const G=p.tgo&&p.tgo.state!=='dead'?p.tgo:null;if(G&&t<.3)turn(p,ang(p,G),14*dt);const d=G?dist(G,p):9;
    if(!p.flk&&t>.08&&(d<2.1&&G||t>.4)){p.flk=t;sfx.thrust();const f=G&&d<2.6&&off(p,G)<.6?G:null;p.whiff=!f;if(f)strikeOn(f,'T',2.1,{ch:.15,stag:.7,push:.4})}
    return!p.flk?t>.08?15:0:t-p.flk>.16&&t-p.flk<.32?-8:0},
  volt(t,dt,once,T,D){if(once(0,.12)){sfx.grunt(.9);V3.dust(p.x,p.y,8,1.2)}if(once(1,.42)){const n=sweepHit('U',1,2.2,.95,{dm:26,ch:.2,stag:.9,push:1.5});V3.dust(p.x,p.y,12,1.4);if(n){sfx.punch();shake=6}}return t>.1&&t<.44?clamp((D-1.1)*4,3,10):0},
  twir(t,dt,once,T){if(T&&T.state!=='dead')turn(p,ang(p,T),6*dt);const n=p.n;if(n<5&&t>=.14+n*.29){p.n++;sfx.swing('nag');sweepHit(n%2?'UL':'UR',.42,2.1,1.1,{ch:.5,push:.25})}const[x,y]=moveDir(),L=Math.hypot(x,y);if(L){p.x+=x/L*2.4*dt;p.y+=y/L*2.4*dt}return 0},
  orbi(t,dt,once){const n=p.n;if(n<4&&t>=.22+n*.34){p.n++;sfx.swing('ham');sfx.chain();sweepHit(n%2?'UL':'DR',.72,2+.45*n,7,n===3?{ch:.15,stag:.8,push:.9}:{ch:.35,push:.2})}const[x,y]=moveDir(),L=Math.hypot(x,y);if(L){p.x+=x/L*2.2*dt;p.y+=y/L*2.2*dt}return 0},
  mete(t,dt,once){if(once(0,0)){aimFar(6);const T=p.tgo&&p.tgo.state!=='dead'?p.tgo:null,d=T?clamp(dist(T,p),1.4,5.4):3.2,a=T?ang(p,T):p.f;p.f=a;p.mt={x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)};p.mtd=d;V3.shock(p.mt.x,p.mt.y,1.7,'#b040ff');sfx.chain()}
    if(once(1,.46)&&p.mt){const m=p.mt;sfx.quake();shake=8;V3.dust(m.x,m.y,22,2);for(const f of victims())if(dist(f,m)<1.75+(f.boss?.3:0)&&!wall(p,f))strikeOn(f,'S',1,{dm:34,stag:1.1,push:.4});if(!p.landed)p.whiff=true}return 0},
  grap(t,dt,once){if(once(0,0))aimFar(7.5);const T=p.tgo&&p.tgo.state!=='dead'?p.tgo:null;if(T&&t<.2)turn(p,ang(p,T),14*dt);
    if(once(1,.16)){sfx.chain();const f=T&&dist(T,p)<7&&off(p,T)<.6&&!wall(p,T)?T:null;p.gp=f;if(!f)say('沒纏到','#b2b6c4',0,30)}
    const f=p.n>1?p.gp:null;if(f&&t<.46&&f.state!=='dead'){turn(p,ang(p,f),14*dt);const d=dist(f,p)-1.4;if(once(2,.44)){p.gp=null;sfx.eswing();if(d<1.2)strikeOn(f,'DL',1.35,{ch:.3,stag:.5});else p.whiff=true}return clamp(d*11,0,17)}return 0},
  lash(t,dt,once,T){if(T&&T.state!=='dead')turn(p,ang(p,T),5*dt);const n=p.n;if(n<6&&t>=.12+n*.15){p.n++;sfx.eswing();const H=victims().filter(f=>dist(f,p)<4+(f.boss?.3:0)&&off(p,f)<.8&&!wall(p,f)).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,5);for(const f of H)if(strikeOn(f,DIRS[(n*2+1)%5],n===5?.95:.55,{ch:.35,push:n===5?.6:0}))bleed(f,3,2)}return .6}});

/* ---------- 敵人也會拿：約四分之一的武士、騎士、維京人、忍者改拿新武器 ---------- */
{const Q={kat:[1,1,0,0],spr:[1.06,.95,0,.55],dul:[.84,.72,.25,0],ham:[1.12,1.18,-.05,.05],odc:[1.2,1.25,-.1,.5],nag:[1.05,1,.05,.4],scy:[1.15,1.12,0,.4],kus:[.92,.95,.1,.1],ton:[.88,.85,.2,-.1],axe:[1,1,0,0],rap:[.86,.8,.2,.25],bos:[.95,.85,.2,.25],fla:[1.15,1.08,0,.2],snk:[1,.95,.05,.45]},NW={s:'bos',v:'fla',n:'snk',l:'rap'};
const m0=mkFoe;mkFoe=function(kind,id,x,y){const f=m0(kind,id,x,y);if(f.boss||f.an||coop.md===5||!NW[f.K]||hash('w'+id)%4)return f;const w=NW[f.K],a=Q[f.w],b=Q[w];if(!a)return f;f.w=w;f.m={...f.m,wind:f.m.wind*b[0]/a[0],dmg:f.m.dmg*b[1]/a[1],combo:f.m.combo+b[2]-a[2]};f.rr=b[3];return f}}
{const h0=hud;hud=function(){h0();if(!coop||scene!=='fight'||endT||!alive()||!feelF().mom)return;const n=momOf(),x=96,y=H-74;text('甩勁',x,y,n?'#ffb04a':'#9fb0cc');for(let i=0;i<3;i++){rect(x+tw('甩勁')+5+i*9,y+2,8,8,'#0d0a18');rect(x+tw('甩勁')+6+i*9,y+3,6,6,i<n?'#ffb04a':'#4a4260')}}}
