/* ================= 野獸與陣營 =================
   野獸不會格擋，靠速度、撲擊和衝撞。每種都有自己的節奏：
   狼 成群繞圈，從側面撲咬；野豬 拉開距離直線衝撞，撞空會撞牆暈倒；
   老虎 繞到背後，伏低再飛撲；巨熊 霸主，三個階段（爪擊、捶地召狼、連環衝撞）。 */
const REAR={w:.05,b:.1,t:.3,g:.75};                       // 比人多出的攻擊距離
const pnm=(f,k)=>f.an?{h:'頭',l:'前腳',r:'前腳',tl:'後腳',tr:'後腳',b:'身體'}[k]:PNAME[k],hurtTxt=(f,k)=>f.an?{h:'頭暈目眩',l:'撲擊變弱',r:'撲擊變弱',tl:'跑不快',tr:'跑不快',b:'體力變少'}[k]:HURT[k];
const legsCut=f=>[2,4,8,16].filter(b=>f.cut&b).length,near6=o=>dist(o,p)<6.5;

/* ---------- 陣營：大混戰與玩家混戰裡，不同陣營互相攻擊 ---------- */
const FMAP={n:'s',h:'k',d:'v'},FAC={s:['武士','#ff6a5a'],k:['騎士','#6aa8ff'],v:['維京','#ffb04a'],a:['野獸','#9ad86a'],B:['霸主','#c77dff']};
const fac=f=>f.an?'a':f.boss?'B':FMAP[f.K]||f.K,hostile=(f,o)=>o!==f&&o.state!=='dead'&&(f.ally||o.ally?!f.ally!==!o.ally:coop.br&&fac(f)!==fac(o));
/* 選目標：近的、剛打過自己的、快倒的優先。被兩個以上圍住的就換一個；同一個目標盯超過三秒會越來越想換人 */
function pickT(f){const D=DF(),E=upAll(),was=f.vs||'me',bored=Math.min(10,Math.max(0,(f.bt||0)-3)*.9),angry=clock-(f.angT??-9)<3.5,crowd=id=>{const n=E.filter(o=>o!==f&&(o.vs||(o.owner===Net.me?'me':o.owner))===id).length;return n*1.2+Math.max(0,n-1)*1.6},soft=o=>D.aim*2.2*(1-o.hp/o.max)+(o.state==='stag'?1.2*D.punish:0);let b=null,bs=1e9;
  const see=(id,o,s)=>{s+=rnd(0,.8);if(s<bs){bs=s;b=id}},stay=id=>was===id?bored-.9:0,mad=id=>angry&&f.ang===id?2.2:0;f.tt=rnd(1,2);
  for(const o of E)if(hostile(f,o))see(o.id,o,dist(f,o)-soft(o)+stay(o.id)-mad(o.id)+crowd(o.id));
  if(f.ally){if((b||'')!==f.vs)f.bt=0;f.vs=b||'';f.role='atk';return}
  if(alive()&&!(p.hid>0))see('me',p,dist(f,p)-soft(p)+stay('me')-mad('me')-(f.mad>0?6:0)+crowd('me')+.4);
  for(const m of mates())if(m.st!=='dead'&&!m.hd)see('@'+m.id,m,dist(f,m)+crowd(m.id)+1-mad(m.id));
  if(!b)return;if(b!==was)f.bt=0;
  if(b[0]==='@'){f.vs='';give(f,b.slice(1))}else f.vs=b!=='me'?b:'';if(f.vs)f.role='atk'}
/* 敵人打敵人 */
function foeDmg(f,o,pt,v,sv){if(f.ally&&f.owner===Net.me)o.mine=clock;if(o.owner===Net.me){o.ang=f.id;o.angT=clock;o.tt=Math.min(o.tt||0,.4);partE(o,pt,v,true,sv?1:0)}else Net.send({k:'hit',id:o.id,p:pt,v:R2(v),c:sv?1:0,by:f.id});if(near6(o))f.an?sfx[f.K==='w'||f.K==='b'?'bite':'claw'](o):sfx.hit(f.w,matE(o),o)}
function hitO(f,o){const T=f.adir==='T',D=dist(f,o),rear=off(o,f)>BACK,q={x:(f.x+o.x)/2,u:1.1,y:(f.y+o.y)/2};f.whiff=false;
  if(o.state==='roll'&&o.t<.4||(o.state==='hop'||o.state==='back')&&o.t<.22||D>({bash:1.95,charge:2.25,lunge:1.75}[f.type]||REACH[f.type]+f.rr)+(f.boss||o.boss?.5:.2)||off(f,o)>(T?.45:.9)||wall(f,o)){f.whiff=true;return}
  if(f.type==='swing'&&o.type==='swing'&&!f.an&&!o.an&&!f.hv&&!o.hv&&o.state==='strike'&&!o.done&&off(o,f)<.9){o.done=true;const m={x:q.x,u:1.35,y:q.y};V3.spark(m,18,1.3);V3.star3(m,.8,.15);if(near6(o)){sfx.clang(f.w,o.w,o);sfx.perfect(o)}set(f,'recover',.25);if(o.owner===Net.me)set(o,'recover',.3);poise(f,14);poise(o,14);return}
  if(!f.hv&&!rear&&!o.an&&!(o.cut&6)&&(o.state==='ready'||o.state==='block')&&o.st>12&&yes(o.m.def*.7)){V3.spark(q,8);if(near6(o))sfx.clang(f.w,o.w,o);if(o.owner===Net.me)poise(o,15*heavyOf(f));if(o.brk>0)return;if(o.owner===Net.me){spend(o,13);set(o,'block',.3);o.ang=f.id;o.angT=clock}return}
  foeDmg(f,o,f.type==='bash'?'b':PART[f.adir]||'b',DMG[f.adir]*.95*f.m.dmg*(rear?1.4:1)*rnd(.9,1.1)*(1-.06*armLv(f))+(f.type==='bash'?6:0),f.hv||rear);
  if(o.owner===Net.me&&o.hp>0&&!o.boss&&(f.hv||f.type==='bash')){o.hv=0;set(o,'stag',.7);push(o,ang(f,o),.6)}}
/* 範圍攻擊同時掃到玩家和敵對陣營 */
function aoeAll(f,r,v,c='#c060ff'){V3.shock(f.x,f.y,r,c);V3.dust(f.x,f.y,14,1.6);if(near6(f)||dist(f,p)<9)shake=5;aoe(f,r,v,f.K);Net.send({k:'aoe',x:R2(f.x),y:R2(f.y),r,v:R2(v),K:f.K});for(const o of upAll())if(hostile(f,o)&&dist(f,o)<r){foeDmg(f,o,pick(['tl','tr','l','r']),v*.8,1);if(o.owner===Net.me&&o.hp>0&&!o.boss){o.hv=0;set(o,'stag',.9);push(o,ang(f,o),.8)}}}
/* 衝撞、飛撲：碰到誰撞誰，每次只算一下 */
function maul(f,v,r,txt){let n=0;const v2=v*f.m.dmg*(1-.08*armLv(f));
  if(alive()&&!f.hs.has('me')&&dist(f,p)<r&&!(coop.inv>0)){f.hs.add('me');if(ghost())evaded();else if(p.state==='skill'&&p.skid==='wall'&&off(p,f)<BACK){sfx.brk();V3.spark({x:p.x,u:1,y:p.y},24,1.4);f.hv=0;set(f,'stag',1.4);say('用盾頂回去了！','#ffe27a',0,30);return 2}else{n=1;take(v2,ang(f,p));V3.blood({x:p.x,u:1,y:p.y},8);if(alive()){push(p,ang(f,p),1);set(p,'stag',.75);say(txt,'#d89aff',0,132)}}}
  for(const o of upAll())if(hostile(f,o)&&!f.hs.has(o.id)&&dist(f,o)<r){f.hs.add(o.id);foeDmg(f,o,pick(['tl','tr','l','r','b']),v2,1);if(o.owner===Net.me&&o.hp>0&&!o.boss){o.hv=0;set(o,'stag',.8);push(o,ang(f,o),.9)}n=n||1}
  return n}

/* ---------- 野獸的行動 ---------- */
function wild(f,st,dur,hv=1){f.t0k=clock;f.hld=0;f.told=false;f.hv=hv;f.hs=new Set();set(f,st,dur);if(hv){sfx.warn();icon(f,'heavy',dur)}}
function bite(f,dir,type='swing',k=1){f.t0k=clock;f.hld=0;f.type=type;f.adir=dir;f.hv=0;f.feintAt=0;f.told=false;set(f,'wind',f.m.wind*k*rnd(.93,1.1)*(1+.08*armLv(f)));f.dur=Math.max(.5,f.dur);if((coop.hd>.5||coop.hpf>.5)&&!f.vs&&yes(DF().learn**2*.5))f.dur+=rnd(.15,.3)}
function stepA(f,dt,M,p){const m=f.m,K=f.K,D=dist(f,p),a=ang(f,p),df=DF(),nc=legsCut(f),mad=f.boss&&f.ph>1,leg=f.sp*(1-.1*legLv(f))*[1,.55,.35,.2,.2][nc],up=f.vs?1:alive(),near=dist(f,PL())<7;let go=0,side=0,face=a;
  f.t+=dt;f.dizzy=Math.max(0,f.dizzy-dt);f.cool-=dt*(mad?1.5:1);f.think-=dt;f.mad=Math.max(0,f.mad-dt);f.rage=mad||f.mad>0;
  const sig=p.state==='wind'&&off(p,f)<.8&&D<3.4;
  if(sig&&!f.seenDir&&!f.boss&&K!=='b'&&(f.state==='ready'||f.state==='wind'&&f.dur-f.t>.25)&&!nc&&yes(.12+df.bait*.7)){f.hv=0;hop(f,a+Math.PI+pick([-1,1])*rnd(.5,1.2));if(yes(df.punish)){f.cool=.05;f.pun=1}}f.seenDir=sig?'x':null;
  // 你在翻滾：忍住，等你落地再撲
  const wait=()=>{if(!f.hld&&p.state==='roll'&&f.dur-f.t<.25&&p.t<p.dur*.7){f.hld=1;if(yes(df.hold))f.dur=f.t+(p.dur-p.t)+.05}};
  switch(f.state){
    case'ready':{turn(f,a,(K==='g'?3.2:5.5)*dt);
      if(f.boss){const ph=f.hp<f.max*.33?2:f.hp<f.max*.66?1:0;if(ph>f.ph){f.ph=ph;set(f,'roar',1.5);sfx.bear(1,f);shake=8;icon(f,'anger',2);
        if(ph===1)for(let i=0;i<2;i++){const w=rnd(0,6.28),o=mkFoe('w','c'+(Math.random()*1e6|0).toString(36),7.6*GS*Math.cos(w),7.6*GS*Math.sin(w));coop.ents.set(o.id,o);if(near)say('裂山把狼群叫來了','#ff9a5a',0,120)}break}}
      const hurtRun=!f.boss&&K==='w'&&f.hp<f.max*.4&&!f.scared&&M.length<2;if(hurtRun){f.scared=1;set(f,'fear',1.6);sfx.whine(f);break}
      const atk=f.role==='atk'||f.pun,soon=f.cool<.35,R={w:soon?2.4:3.4,b:soon?4.6:5.2,t:soon?3.3:4.4,g:soon?2.2:3}[K];
      go=D>R+1.4?3.4:D>R+.15?2:D<R-.5?(K==='g'?-.8:-2.1):0;if(nc)go=D>1.5?2:0;
      // 繞圈：狼順著同一個方向轉，老虎往你背後鑽
      const w=wrap(p.f+(K==='t'?Math.PI*.9*f.orb:f.slot||1.5*f.orb)-ang(p,f));side=nc?0:K==='g'?f.orb*.5:K==='b'?f.orb*1.1:D<6?clamp(w*1.5,-1,1)*(K==='t'?2.5:2.3)+(K==='w'?f.orb*.7:0):0;
      for(const o of M)if(o!==f&&dist(o,f)<1.4){const w=ang(o,f);f.x+=Math.cos(w)*.7*dt;f.y+=Math.sin(w)*.7*dt}
      const busy=M.filter(o=>o!==f&&['wind','strike','charge','spin','spinning','scrape','rush','crouch','leap'].includes(o.state)).length,max=M.length>2?df.atk:Math.min(df.atk,df.sync>.6?2:1);
      if(p.st<20||p.state==='recover'&&p.whiff)f.cool-=dt*2*df.punish;
      if(f.cool>0||mercy(f)||busy>=max||clock-(p.lastAtk||-9)<df.gap*(K==='w'?.6:1)||!up||off(f,p)>.7||!(atk||f.role==='flank'||K==='w'))break;
      p.lastAtk=clock;f.pun=0;
      if(nc){if(D<1.9)bite(f,'U');break}
      if(K==='w'){if(yes(df.feint*.16)&&D<3.2){hop(f,a+f.orb*1.3);f.cool=.2;f.orb*=-1;break}if(D<4)bite(f,pick(['U','DL','DR']),'lunge');break}
      if(K==='b'){if(D>3&&MAP.ray(f.x,f.y,p.x,p.y)&&yes(df.aim)){f.cool=.4;break}if(D>3){wild(f,'scrape',.8);sfx.squeal(f)}else if(D<2.1)bite(f,pick(['DL','DR']));else f.cool=.15;break}
      if(K==='t'){if(D>2.5&&yes(.6)){wild(f,'crouch',.72);if(near)sfx.growl(1,f)}else if(D<2.6){f.n=yes(.35*df.link)?2:1;bite(f,pick(['UL','UR','DL','DR']))}else bite(f,'U','lunge');break}
      // 巨熊
      const back=off(p,f)>BACK-.2,rear=!up?0:M.length>1&&back;
      if(D<3&&yes(.24+.14*f.ph)&&!rear){f.n=1+(yes(df.link*.5)?f.ph:f.ph>1?1:0);wild(f,'spin',1.05);sfx.bear(.6,f);break}
      if(D>3.4&&yes(.6)&&!(MAP.ray(f.x,f.y,p.x,p.y)&&yes(df.aim))){f.n=f.ph>1?1+Math.round(Math.min(2,df.link)):1;wild(f,'scrape',.85);sfx.bear(.5,f);break}
      if(f.ph&&D>2.6&&D<6&&yes(.5)){wild(f,'crouch',.8);break}
      if(D<2.9){f.n=1+(yes((.3+.2*f.ph)*Math.min(2,.4+df.link))?1:0)+(f.ph>1&&yes(df.link*.6)?1:0);bite(f,pick(['UL','UR','DL','DR']))}break}
    case'wind':{wait();const l=f.dur-f.t;if(l>.1)turn(f,a,4*dt);if(f.type==='lunge'){if(D>3.3)go=1.5}else if(D>1.7+f.rr*.7)go=2.2;
      if(!f.told&&tth(f)<=m.win){f.told=true;if(!f.vs)sfx.tell()}
      if(f.t>=f.dur){set(f,'strike',f.type==='lunge'?.42:.22);if(near)foeSwing(f)}break}
    case'strike':{const L=f.type==='lunge',h=L?.28:.1;if(!f.done&&D>1.25+f.rr*.6){go=L?10.5:3.2;face=f.f}if(!f.done&&f.t>=h){f.done=true;f.vs?hitO(f,p):hitP(f)}
      if(f.state==='strike'&&f.t>=f.dur){if(--f.n>0&&D<3.2){bite(f,OPP[f.adir]||'UL','swing',.62)}else{f.n=0;if(!f.whiff&&K==='w'){f.cool=rnd(...m.cool);hop(f,a+Math.PI+rnd(-.7,.7))}else set(f,'recover',f.whiff?m.miss||.8:.45)}}break}
    case'scrape':wait();turn(f,a,(f.dur-f.t>.15?4.5:1)*dt);if(Math.random()<dt*12)V3.dust(f.x-Math.cos(f.f)*.5,f.y-Math.sin(f.f)*.5,2);if(f.t>=f.dur){set(f,'rush',1.25);if(near)sfx.beast(K,'a',f)}break;
    case'rush':{face=f.f;go=8.6;turn(f,a,.7*dt);if(Math.random()<dt*30)V3.dust(f.x,f.y,3);const h=maul(f,K==='g'?30:27,K==='g'?1.55:1.15,'衝撞不能擋，往旁邊翻滾');if(h===2)break;
      if(f.t>.15&&MAP.bump(f)||Math.hypot(f.x,f.y)>FIELD-.45&&f.t>.15&&Math.abs(wrap(Math.atan2(f.y,f.x)-f.f))<1.2){f.hv=0;f.n=0;set(f,'stag',K==='g'?1.5:1.8);f.dizzy=5;V3.dust(f.x,f.y,22,2);V3.shock(f.x,f.y,1.8,'#ffb04a');if(near6(f)){shake=6;sfx.brk()}icon(f,'sweat',1.6);if(!f.vs&&near)say(f.nm+'撞牆暈了，快打！','#ffe27a',0,30);break}
      if(h||f.t>=f.dur||D>3.5&&off(f,p)>1.7){f.hv=0;if(!h&&(--f.n>0||K==='b'&&!f.again&&yes(df.punish*.6))){f.again=1;wild(f,'scrape',.55)}else{f.again=0;f.n=0;set(f,'recover',h?.55:.8)}}break}
    case'crouch':wait();turn(f,a,5*dt);if(f.t>=f.dur){const d=clamp(D-.2,1.2,6),q=a,le=df.lead*.42;f.gx=f.x+Math.cos(q)*d+(p.vx||0)*le;f.gy=f.y+Math.sin(q)*d+(p.vy||0)*le;MAP.clip(f);f.f=Math.atan2(f.gy-f.y,f.gx-f.x);f.sx=f.x;f.sy_=f.y;set(f,'leap',.46);if(near)sfx.beast(K,'a',f)}break;
    case'leap':{const q=Math.min(1,f.t/f.dur);f.x=f.sx+(f.gx-f.sx)*q;f.y=f.sy_+(f.gy-f.sy_)*q;f.vx=f.vy=0;if(q>.7&&maul(f,K==='g'?32:25,K==='g'?1.7:1.3,'飛撲不能擋，要閃開')===2)break;
      if(f.t>=f.dur){const h=f.hs.size;f.hv=0;V3.dust(f.x,f.y,12,1.5);if(near6(f))shake=Math.max(shake,3);if(K==='g')aoeAll(f,2.1,16);set(f,'recover',h?.5:1)}break}
    case'spin':turn(f,a,2*dt);if(f.t>=f.dur)set(f,'spinning',.42);break;
    case'spinning':if(!f.done&&f.t>.1){f.done=true;aoeAll(f,3.2,28*m.dmg);sfx.quake(f)}if(f.t>=f.dur){if(--f.n>0&&D<4.5)wild(f,'spin',.6);else{f.hv=0;f.n=0;f.dizzy=Math.max(f.dizzy,4.5);set(f,'recover',1.25)}}break;
    case'roar':turn(f,a,3*dt);if(!f.done&&f.t>.4){f.done=true;V3.shock(f.x,f.y,4.5,'#ffb04a');V3.dust(f.x,f.y,18,2);if(D<4.5){push(p,ang(f,p),1);p.st=Math.max(0,p.st-15)}}if(f.t>=f.dur){set(f,'ready',0);f.cool=.4}break;
    case'recover':if(f.t>=f.dur){set(f,'ready',0);f.cool=rnd(...m.cool)*(mad?.6:1);f.orb=pick([-1,1]);if(K==='t'&&D<2.6&&yes(.5+df.bait*.4))hop(f,a+Math.PI+rnd(-.6,.6))}break;
    case'emote':if(f.t>=f.dur&&!coop.over||D<2.6&&!coop.over)set(f,'ready',0);break;
    case'fear':go=-3.4;turn(f,a,3*dt);if(f.t>=f.dur){set(f,'ready',0);f.cool=.3}break;
    case'hop':case'back':case'roll':{if(f.state==='back')f.ha=a+Math.PI;const k=7*Math.max(0,1-f.t/f.dur);f.x+=Math.cos(f.ha)*k*dt;f.y+=Math.sin(f.ha)*k*dt;turn(f,a,8*dt);if(f.t>=f.dur)set(f,'ready',0);break}
    case'hit':case'block':if(f.t>=f.dur){if(f.chain>=(K==='b'||f.boss?3:1)&&!nc){f.chain=0;hop(f,a+Math.PI+rnd(-1,1));f.cool=Math.max(f.cool,.4)}else set(f,'ready',0)}break;
    case'stag':if(f.t>=f.dur){f.chain=0;set(f,'ready',0);f.cool=rnd(...m.cool)*.5}break;
    default:set(f,'ready',0)}
  if(f.state==='ready'&&f.t>1.5)f.chain=0;
  const vx=(Math.cos(face)*go+Math.sin(a)*side)*leg,vy=(Math.sin(face)*go-Math.cos(a)*side)*leg,k=Math.min(1,dt*(f.state==='rush'||f.state==='strike'?16:8));if(f.state!=='leap'){f.vx+=(vx-f.vx)*k;f.vy+=(vy-f.vy)*k;f.x+=f.vx*dt;f.y+=f.vy*dt}
  f.gang=0;regen(f,dt)}
