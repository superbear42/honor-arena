/* ================= 武器手感：每把武器自己的連段、節奏、距離、頓挫 =================
   只管普通攻擊（左鍵、右鍵），技能不碰。每一下寫成
     [起手秒, 出刀到命中秒, 收招秒, 傷害倍率, {選項}]
   選項：mo 動作（畫面在 feel-view.js）、r 多打多遠、a 掃多寬（倍率，9＝整圈）、st 踏步快慢、p 擊退、
         gb 破防倍率、stag 收尾打中時的暈眩、n 收尾的名字。
   每把武器：s 左鍵連段、t 右鍵；wt 輕重 0–3；mv 起手和收招時的走路速度；sp 頓挫秒、sh 震動、hs 敵人硬直倍率；
         near／far [距離, 倍率] 太近或刀尖的傷害；ha 起手多久後不會被打斷；clv 掃到第二個人以後的傷害。 */
const FEEL={
  kat:{wt:1,mv:2.1,sp:.06,sh:4,hs:1,read:1.25,s:[[.42,.08,.2,1.05],[.38,.08,.2,1.05,{mo:'rise'}],[.5,.1,.32,1.21,{mo:'wide',st:1.5,r:.15,n:'袈裟斬'}]],t:[.44,.07,.26,1.05]},
  sns:{wt:1,mv:2.2,sp:.06,sh:4,hs:1,s:[[.42,.08,.18,1],[.4,.08,.18,1],[.48,.1,.28,.95,{mo:'bash',gb:2.2,p:.7,st:1.6,n:'盾擊收尾'}]],t:[.42,.07,.24,1.05]},
  axe:{wt:3,mv:1.4,sp:.12,sh:8,hs:1.4,ha:.3,clv:.85,s:[[.7,.15,.5,1.25],[.68,.17,.62,1.4,{mo:'spin',a:9,p:.7,n:'迴身斬'}]],t:[.62,.12,.46,1.3]},
  spr:{wt:1,mv:2,sp:.05,sh:3,hs:.95,far:[2.1,1.25],near:[1.35,.65],s:[[.4,.07,.18,1],[.34,.07,.18,.95],[.54,.09,.36,1.25,{mo:'lunge',r:.45,st:1.7,n:'長突'}]],t:[.56,.13,.36,1.15]},
  dul:{wt:0,mv:3,sp:.03,sh:2,hs:.8,back:1.2,s:[[.34,.05,.1,.8,{mo:'alt'}],[.28,.05,.1,.8,{mo:'alt'}],[.28,.05,.12,.8,{mo:'alt'}],[.42,.07,.34,1.1,{mo:'cross',st:1.5,n:'十字斬'}]],t:[.36,.06,.2,1]},
  ham:{wt:3,mv:1.2,sp:.15,sh:10,hs:1.6,ha:.38,clv:.8,s:[[.82,.18,.6,1.35],[.92,.2,.78,1.5,{mo:'slam',a:1.5,p:.9,stag:.8,n:'碎地'}]],t:[.7,.13,.55,1.3]},
  fst:{wt:0,mv:2.8,sp:.035,sh:2.5,hs:.75,s:[[.3,.05,.07,1.16,{mo:'jab'}],[.25,.05,.07,1.16,{mo:'jab'}],[.31,.06,.09,1.32,{mo:'hook'}],[.27,.05,.08,1.21,{mo:'jab'}],[.44,.08,.36,1.65,{mo:'upper',st:1.4,stag:.5,n:'升龍拳'}]],t:[.36,.05,.18,1.32]},
  ton:{wt:0,mv:2.6,sp:.045,sh:3,hs:.85,s:[[.34,.05,.12,0.95,{mo:'jab'}],[.29,.05,.12,0.95,{mo:'jab'}],[.31,.06,.13,1.01,{mo:'hook'}],[.44,.1,.34,1.18,{mo:'spin',a:9,p:.4,n:'迴旋棍'}]],t:[.36,.05,.2,1.23]},
  scy:{wt:2,mv:1.6,sp:.09,sh:5,hs:1.15,far:[1.8,1.2],near:[1.25,.6],clv:.85,s:[[.66,.17,.42,1.15,{mo:'wide'}],[.62,.18,.54,1.3,{mo:'rise',p:-.9,n:'勾魂'}]],t:[.6,.1,.42,1.2]},
  odc:{wt:2,mv:1.7,sp:.1,sh:6,hs:1.2,near:[1.4,.75],s:[[.6,.13,.42,1.15,{mo:'wide'}],[.68,.15,.56,1.35,{mo:'over',st:1.6,r:.2,n:'大袈裟'}]],t:[.58,.09,.4,1.25]},
  nag:{wt:1,mv:2.3,sp:.05,sh:3,hs:.9,clv:.9,s:[[.52,.1,.2,.9,{mo:'wide'}],[.38,.1,.16,.9,{mo:'rise'}],[.32,.1,.16,.9,{mo:'wide'}],[.44,.14,.42,1.1,{mo:'spin',a:9,p:.5,n:'水車'}]],t:[.46,.07,.28,1.05]},
  kus:{wt:0,mv:2.7,sp:.04,sh:3,hs:.85,s:[[.36,.06,.13,0.89],[.3,.06,.13,0.89,{mo:'rise'}],[.36,.07,.3,1.1,{mo:'spin',n:'回鐮'}]],t:[.52,.1,.3,1.1]},
  trd:{wt:1,mv:1.9,sp:.07,sh:4,hs:1.25,far:[2,1.15],near:[1.3,.7],pin:.55,s:[[.46,.08,.26,1.1],[.58,.11,.44,1.35,{mo:'lift',st:1.4,stag:.6,n:'挑叉'}]],t:[.58,.13,.4,1.2]},
  dor:{wt:1,mv:2.2,sp:.05,sh:3,hs:.95,grd:.6,near:[1.2,.8],s:[[.42,.07,.18,1.05],[.38,.07,.18,1.05],[.52,.09,.32,1.25,{mo:'lunge',r:.25,st:1.5,p:.5,n:'破陣刺'}]],t:[.52,.12,.34,1.1]},
  sab:{wt:0,mv:4.1,sp:.04,sh:3,hs:.85,ride:1.2,s:[[.37,.07,.12,.95],[.31,.07,.12,.95,{mo:'rise'}],[.42,.1,.3,1.15,{mo:'wide',a:1.4,n:'回馬刀'}]],t:[.38,.06,.2,1]},
  mac:{wt:1,mv:2.4,sp:.09,sh:4,hs:1.1,s:[[.43,.11,.18,1.05],[.4,.12,.2,1.1,{mo:'rise'}],[.5,.15,.36,1.25,{mo:'wide',n:'撕裂'}]],t:[.42,.08,.26,1.05]},
  gdo:{wt:3,mv:1.5,sp:.11,sh:7,hs:1.3,near:[1.3,.75],clv:.9,s:[[.76,.17,.34,1.25,{mo:'wide'}],[.56,.16,.34,1.3,{mo:'wide'}],[.52,.22,.66,1.45,{mo:'spin',a:9,p:.8,n:'偃月掃'}]],t:[.62,.11,.46,1.2]},
  bow:{wt:0,mv:2,sp:.03,sh:2,hs:.8,s:[[.42,.08,.28,1],[.4,.08,.34,1.1,{p:.4,n:'撥擋'}]],t:[.42,.07,.28,1],perf:.3},
  xbw:{wt:2,mv:1.7,sp:.08,sh:5,hs:1.1,kick:.45,s:[[.52,.1,.4,1.35,{p:.6}]],t:[.52,.1,.4,1.35,{p:.6}]},
  knf:{wt:0,mv:3,sp:.03,sh:2,hs:.75,shot:3.2,s:[[.32,.05,.12,.85],[.27,.05,.12,.85],[.36,.06,.26,1,{mo:'spin',n:'迴身刺'}]],t:[.32,.05,.16,.85]}};
/* 武器說明：先講優點，再講弱點 */
{const TIP={kat:'三刀節奏平均，他舉刀時搶先砍特別痛；沒有特別長也沒有特別重',sns:'兩刀接盾擊，專門累積破勢，格擋最省體力；傷害普通、手短',
  axe:'兩下就收尾，第二下轉身掃一圈，舉斧後不會被打斷；揮空破綻很大',spr:'左鍵連刺，槍尖距離最痛；被貼身傷害剩六成五',
  dul:'左右交替四連斬，邊走邊砍，從背後更痛；手短，擋刀很耗體力',ham:'最慢最重，第二下砸地震暈，舉鎚後不會被打斷；揮空就等著挨打',
  fst:'五連拳，越打越痛，最後一記升龍拳；最短，要貼到臉上',ton:'四連打，擋下攻擊就能馬上反擊，收尾轉一圈；單下不痛',
  scy:'半圈都掃得到，第二下把人勾過來，刀尖最痛；貼身幾乎砍不痛',odc:'最長的刀，按住越久砍越痛；收刀慢，被貼身會變弱',
  nag:'越揮越順，四下一下比一下快，掃到幾個人都一樣痛；單下不重',kus:'近身三連快砍，右鍵甩鎖鏈把人拉過來，拉到後馬上砍更痛；很不耐擋',
  trd:'兩下重刺，刺中正在出手的人會叉住他，第二下把人挑起；連段短，怕貼身',dor:'隔著盾刺，出手時正面受傷少四成；傷害偏低',
  sab:'出刀不減速，邊跑邊砍更痛；站著硬拼會吃虧',mac:'鋸齒咬住再拉開，對沒盔甲的部位很痛；砍盔甲很鈍',
  gdo:'第一刀最慢，後面越掃越快，第三下轉一整圈；起頭最容易被打斷',bow:'按住拉弓，剛拉滿的瞬間放開最痛；近身只能勉強揮兩下',
  xbw:'一發很重，會把自己往後推，還能用弩托撞開人；射完要重新上弦',knf:'邊跑邊丟，近身快刺三下；數量有限，單下很輕'};
for(const k in TIP)WPN[k].tip=TIP[k]}
const FL={on:0,m:null,F:null};
const feelLen=m=>m[1]+.07+m[2];
/* 變招與衝刺擊：每把武器各多兩個動作，數字的寫法和上面一樣。
   b 變招：左鍵連段打到一半按右鍵，換成另一種收尾；r 衝刺擊：跑起來後的第一刀。
   多的選項：T 用刺的、mv 起手時的走速、bk 打完往後退。傳給別人看的 fi：8＝變招、9＝衝刺擊。 */
const FEEL2={
  kat:[[.4,.09,.3,1.2,{mo:'back',bk:9,r:.2,n:'引斬'}],[.42,.09,.3,1.2,{mo:'wide',st:1.8,r:.15,mv:3.6}]],
  sns:[[.4,.08,.3,1.2,{mo:'lunge',T:1,st:1.6,r:.2,n:'盾上刺'}],[.44,.1,.34,.9,{mo:'bash',gb:2.4,p:.9,st:2,mv:3.6}]],
  axe:[[.62,.16,.56,1.35,{mo:'low',a:1.4,stag:.7,n:'斷足斬'}],[.66,.17,.62,1.45,{mo:'jump',st:2,p:.5,mv:3}]],
  spr:[[.5,.12,.4,1.2,{mo:'over',a:3,p:.5,n:'劈槍'}],[.42,.08,.34,1.25,{mo:'lunge',r:.4,st:2,mv:3.4}]],
  dul:[[.36,.08,.32,1.05,{mo:'spin',a:9,p:.3,n:'旋刃'}],[.34,.07,.24,1.1,{mo:'cross',st:2,mv:4}]],
  ham:[[.8,.18,.66,1.45,{mo:'rise',p:1.3,n:'撩天鎚'}],[.78,.19,.76,1.5,{mo:'jump',a:1.4,st:2,mv:2.6}]],
  fst:[[.4,.07,.34,1.6,{mo:'lunge',T:1,st:1.8,p:1,stag:.4,n:'貫心拳'}],[.36,.07,.24,1.5,{mo:'upper',st:2.2,mv:4}]],
  ton:[[.4,.08,.34,1.15,{mo:'cross',gb:2.2,p:.4,n:'雙棍合擊'}],[.36,.08,.26,1.1,{mo:'spin',a:9,st:2,mv:4}]],
  scy:[[.56,.17,.5,1.25,{mo:'low',a:1.2,p:-.6,stag:.5,n:'刈足'}],[.58,.17,.48,1.25,{mo:'wide',st:1.9,mv:3}]],
  odc:[[.58,.15,.52,1.3,{mo:'rise',r:.1,n:'逆斬'}],[.6,.15,.54,1.35,{mo:'wide',st:2,a:1.3,mv:3.2}]],
  nag:[[.42,.12,.36,1.05,{mo:'low',a:1.4,stag:.5,n:'拂地'}],[.46,.14,.36,1.1,{mo:'spin',a:9,st:1.8,mv:3.6}]],
  kus:[[.38,.08,.3,1.15,{mo:'over',p:-.3,n:'斷首鐮'}],[.34,.07,.24,1.05,{mo:'rise',st:2,mv:4}]],
  trd:[[.54,.14,.44,1.2,{mo:'wide',a:4,p:.9,n:'甩叉'}],[.5,.09,.4,1.3,{mo:'lunge',r:.35,st:2,mv:3.2}]],
  dor:[[.46,.1,.36,1,{mo:'bash',a:2.4,gb:2.4,p:.8,n:'盾崩'}],[.44,.09,.34,1.2,{mo:'lunge',r:.2,st:2.1,mv:3.6}]],
  sab:[[.36,.08,.28,1.1,{mo:'back',bk:10,r:.2,n:'回鞍斬'}],[.34,.09,.22,1.1,{mo:'wide',a:1.5,st:2,mv:4.7}]],
  mac:[[.46,.12,.36,1.2,{mo:'over',gb:1.6,n:'碎牙'}],[.46,.13,.36,1.2,{mo:'jump',st:2.1,mv:3.8}]],
  gdo:[[.58,.16,.56,1.4,{mo:'rise',p:.7,n:'撩月'}],[.66,.17,.54,1.4,{mo:'wide',a:1.3,st:2,mv:3}]]};
/* 起手：決定這是連段的第幾下，回傳起手秒數 */
function feelGo(type){const F=FEEL[wp.id],R=p.shot;p.fm=null;p.fin=false;p.hT=undefined;if(!F||type==='bash'||R){p.fi=0;return .26+.17*wp.wind}
  const L=F.s.length,X2=FEEL2[wp.id],in_=p.fw===wp.id&&clock<(p.fW||0)&&p.fN<L;if(X2&&type==='thrust'&&in_&&p.fN>0&&!wp.rng){const m=p.fm=X2[0];p.fi=8;p.fin=p.cmb>=p.fN;if(!m[4].T){p.type='swing';p.adir=p.dir}}
  else if(X2&&type==='swing'&&(p.rnT||0)>.35&&!wp.rng){const m=p.fm=X2[1];p.fi=9;p.cmb=0;p.rnT=0}
  else if(type==='thrust'){p.fi=0;p.fm=F.t}else{const go=in_;p.fi=go?p.fN:0;if(!p.fi)p.cmb=0;p.fm=F.s[p.fi];p.fin=p.fi===L-1&&p.cmb>=L-1}
  const w=p.fm[0]*feelW();return p.fast?clamp(w*.52,.18,.36):p.rolled?Math.max(.28,w*.72):w}
/* 出刀：回傳這一刀總共多久 */
function feelCut(){const m=p.fm;if(!m)return .17;p.hT=m[1];p.fw=wp.id;p.fN=p.fi===8?99:p.fi===9?1:p.type==='thrust'?0:(p.fi||0)+1;p.fW=clock+feelLen(m)*1.5+.65;return m[1]+(wp.dual?.12:.08)}
const feelRec=()=>{const m=p.fm;if(!m)return(p.whiff?.36:p.landed?.2:.3)*wp.rec;return p.whiff?m[2]*1.65+.06:p.landed?m[2]:m[2]*1.3+.04};
const feelO=()=>p.fm&&p.fm[4]||{},feelF=()=>FEEL[wp.id]||{};
const feelStep=()=>feelO().st||1,feelMv=(d)=>p.shot?feelF().shot||1.5:feelO().mv||feelF().mv||d;
/* 起手快慢的加成（arms2.js 的齊眉棍、鏈錘會用到） */
let feelW=()=>1;
{const s0=stepP;stepP=function(dt){s0(dt);if(p.run)p.rnT=(p.rnT||0)+dt;else if(p.state==='ready'||p.state==='roll'||p.state==='hit')p.rnT=0}}
/* 命中時的傷害倍率，只算普通攻擊；技能、投射物不受影響 */
function feelD(f){if(!FL.on||p.shotHit||!p.fm)return 1;const F=FL.F,D=dist(f,p);let k=p.fm[3];if(F.near&&D<F.near[0])k*=F.near[1];else if(F.far&&D>F.far[0])k*=F.far[1];
  if(F.read&&f.state==='wind')k*=F.read;if(F.back&&off(f,p)>BACK)k*=F.back;if(F.ride&&Math.hypot(p.vx,p.vy)>2.4)k*=F.ride;if(wp.id==='kus'&&clock<(p.hkT||0)&&p.adir!=='T')k*=1.25;return k}
const feelGb=()=>wp.gb*(FL.on&&feelO().gb||1);
/* 收尾和帶擊退的那幾下 */
function feelSko(fin){const o=feelO();return fin?{push:o.p??Math.max(.45,wp.push||0),ch:.5,...(o.stag?{stag:o.stag}:{})}:o.p?{push:o.p}:null}
const feelR=()=>feelO().r||0,feelA=()=>feelO().a||1,feelC=()=>feelF().clv||.65,feelN=()=>feelF().wt>1?6:4;
/* 重武器舉起來以後挨打不會中斷，傷害照吃；每一下只能撐一次 */
function feelHold(){const F=feelF();if(!F.ha||p.state!=='wind'||p.shot||p.t<F.ha||p.fhA===p.fhN)return false;p.fhA=p.fhN;say('硬扛！','#ffd75a',0,132);shake=6;return true}
const feelAim=(R)=>FEEL[wp.id].perf&&R.dr&&p.t>=R.dr&&p.t<R.dr+FEEL[wp.id].perf?(say('正鵠！','#ffe27a',0,30),1.25):1;

{const s0=startAtk;startAtk=function(t){p.fhN=(p.fhN||0)+1;s0(t)}}
{const s0=swing;swing=function(n2){FL.on=1;FL.F=feelF();const m=p.fm,o=feelO(),was=p.x;try{s0(n2)}finally{FL.on=0}
  if(!m||n2)return;if(o.bk){p.vx-=Math.cos(p.f)*o.bk;p.vy-=Math.sin(p.f)*o.bk}if(o.mo==='slam'||o.mo==='jump'){const x=p.x+1.2*Math.cos(p.f),y=p.y+1.2*Math.sin(p.f);V3.shock(x,y,1.7,'#ffe0a0');V3.dust(x,y,16,1.6);sfx.quake();shake=Math.max(shake,7)}
  else if(p.whiff&&FL.F.wt>2&&!o.mo){V3.dust(p.x+1.3*Math.cos(p.f),p.y+1.3*Math.sin(p.f),7,1);shake=Math.max(shake,2.5)}}}
/* 打中的回饋：輕武器脆、重武器頓。只在出手的這台電腦上 */
function feelHit(r,f){const F=FL.F;if(!r||p.shotHit||!F||!F.sp||p.brk>0)return;const k=(p.fin?1.35:1)*(wp.dual?.8:1);if(stop_<.09)stop_=F.sp*k;if(shake<7)shake=F.sh*k;if(F.wt>1){const a=ang(p,f);V3.dust(f.x-.2*Math.cos(a),f.y-.2*Math.sin(a),F.wt*3,1)}}
{const h0=hitFoe;hitFoe=function(f,dir,k){if(!FL.on)return h0(f,dir,k);const s0=f.state,F=FL.F,cl=p.cl,r=h0(f,dir,k);if(p.cl===cl)feelHit(r,f);
  if(r&&p.fm&&f.owner===Net.me&&f.state==='hit'&&f.t===0&&p.cl!==clock){f.dur*=F.hs||1;if(F.pin&&s0==='wind'&&dir!=='T'&&!f.boss&&!f.an){set(f,'stag',F.pin);say('叉住了！','#ffe27a',0,30)}}
  if(r&&wp.id==='kus'&&dir==='T')p.hkT=clock+1.4;return r}}
{const h0=hitPl;hitPl=function(m,dir,k,o){const r=h0(m,dir,k,o);if(FL.on)feelHit(r,m);return r}}
/* 長矛圓盾：出手時盾還在前面 */
{const t0=take;take=function(v,a,by){const g=feelF().grd;if(g&&!p.shot&&(p.state==='wind'||p.state==='strike')&&Math.abs(wrap(a+Math.PI-p.f))<.9)v*=g;t0(v,a,by)}}
/* 弩的後座力 */
{const f0=fire;fire=function(k,dm,sp,o){f0(k,dm,sp,o);const q=feelF().kick;if(q&&p.shot&&p.state==='wind'){push(p,p.f+Math.PI,q);shake=Math.max(shake,5);V3.dust(p.x,p.y,6,1)}}}
