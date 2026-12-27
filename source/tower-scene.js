/* ================= 爬塔的場面、人物、身法和同伴 =================
   接在 tower-arms.js 後面。每一層可以有一種「場面」：守旗、獵首、單挑、亂鬥、天火、救人、埋伏，每區第 8 層是宿敵。
   場面由種子算出來，選路時就看得到。房主決定、放在封包 w.tp：[種子, 場面, 樓層, 進度, 完成, x, y]。
   特別的敵人把記號寫在編號裡（q 宿敵、m 賞金首、z 單挑），每台電腦自己算出一樣的敵人。
   同伴（狼、傭兵、被救的人）沿用獵犬的做法：ally=1，由主人的電腦計算，過層不會消失。 */
const SCN=(()=>{
const on=RUN.on,H=RUN.hooks,rm=()=>RUN.R,lv=RUN.lv,gold=PATH.gold,plain=PATH.plain,host=()=>Net.state.host;
/* t 最早出現在第幾區、c 顏色、d 選路時的說明、b 開打時的提示 */
const SC={flag:{n:'守旗',t:1,c:'#ffd75a',d:'站在旗下，守滿就讓敵人全部破勢'},head:{n:'獵首',t:0,c:'#ff9a3a',d:'三十五秒內打倒賞金首，30 銀兩'},duel:{n:'單挑',t:0,c:'#7fe0ff',d:'一人一個強敵，沒有嘍囉'},
  mess:{n:'亂鬥',t:1,c:'#ff7a8a',d:'敵人分成幾派，會自己打起來'},fire:{n:'天火',t:1,c:'#ff7a3a',d:'火石砸地上的圈，敵人也會中'},save:{n:'救人',t:0,c:'#8fdc78',d:'有人被圍，活下來就跟著你'},
  amb:{n:'埋伏',t:2,c:'#c9a0ff',d:'敵人一次全上，但沒穿盔甲'},nem:{n:'宿敵',t:0,c:'#ff4a6a',d:'他又來了，打退他拿銀兩'}};
const SID=Object.keys(SC),FOES_=['無明','半面','笑面','白狐','獨眼'],NW_=['kat','odc','spr','dul','nag'];
const fresh=()=>({sd:0,sc:'',n:0,pr:0,dn:0,x:0,y:0,z:[],ft:0,t0:0,ev:-9,rl:new Set(),bk:-9});
let T=fresh();
const is=k=>on()&&T.sc===k&&T.n===coop.wave&&coop.ph==='fight';
const roll=(a,b)=>{let h=Math.imul(T.sd+a*131+b*7001,2654435761);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return((h^h>>>16)>>>0)/4294967296};
/* 第 n 層是什麼場面。前三層和每區第 1、5 層、BOSS 層沒有 */
function sceneOf(n){const m=n%10;if(n<4||n>=TTOP||m<2&&m>=0||m===5)return'';if(m===8)return'nem';if(roll(n,1)<.25)return'';const L=SID.filter(k=>k!=='nem'&&SC[k].t<=towerTier(n)),was=m>2&&n>4?raw_s(n-1):'';const Q=L.filter(k=>k!==was);return Q[roll(n,2)*Q.length|0]}
function raw_s(n){const m=n%10;if(n<4||m<2||m===5||m===8||roll(n,1)<.25)return'';const L=SID.filter(k=>k!=='nem'&&SC[k].t<=towerTier(n));return L[roll(n,2)*L.length|0]}
const forWay=(k,t)=>t==='e'&&k==='duel'?'head':k;
{const b0=H.build.path;H.build.path=G=>{const L=b0(G),k=sceneOf(G.n+1);if(k)G.o.forEach((t,i)=>{const o=L[0].o[i];if(!o||t!=='n'&&t!=='e')return;const s=SC[forWay(k,t)];o.n+='・'+s.n;o.d=t==='e'?s.d+'，另有精英':s.d});return L}}

/* ---------- 同伴 ---------- */
const pets=()=>[...coop.ents.values()].filter(f=>f.ally&&f.owner===Net.me&&f.state!=='dead'),crew=()=>pets().filter(f=>!f.tmp&&!f.an&&!f.np),room_=()=>crew().length<(coop.n>1?1:2),slot_=()=>pets().length<(coop.n>1?2:4);   // 人數有上限，多人連線時畫面和封包才撐得住
const HIRE={s:['刀客','快，打得痛'],k:['盾衛','耐打，會吸引敵人'],v:['狂戰士','很痛，不會防守']};
function grow(f){const m=Math.round((f.an?70:f.K==='k'?170:120)*(1+(coop.wave-1)*.02));f.hp=Math.min(m,f.hp/f.max*m);f.max=m}
function join(kind,{life=1e9,nm,x,y,tmp=0,hp=1}={}){if(!coop||!alive())return null;const a=p.f+rnd(1,2)*pick([-1,1]),f=mkFoe(kind,'p'+(Math.random()*1e6|0).toString(36),x??p.x+1.5*Math.cos(a),y??p.y+1.5*Math.sin(a));
  Object.assign(f,{ally:1,nm:nm||(HIRE[kind]||[])[0]||'同伴',life,f:p.f,cool:.5,tmp,arm:Object.fromEntries(GEAR.map(k=>[k,kind==='k'?18:0]))});f.m={...f.m,dmg:f.m.dmg*(kind==='v'?1.15:kind==='k'?.75:.95)/towerUp(coop.wave).dm*(1+(coop.wave-1)*.02),cool:[.8,1.7]};f.hp=f.max;grow(f);f.hp=f.max*hp;f.vis=f.hp;coop.ents.set(f.id,f);V3.dust(f.x,f.y,10,1.3);sendCoop();return f}
/* 叫獵犬時會先趕走舊的同伴，傭兵不算 */
{const h0=hound;hound=function(){const L=on()?pets().map(f=>[f,f.life]):[];h0();for(const[f,l]of L)if(!f.dog)f.life=l;for(const f of pets())if(!L.some(q=>q[0]===f))f.dog=1}}
{const r0=readE;readE=function(a,from,force){const f=r0(a,from,force);if(f&&on()&&f.ally&&!f.an&&f.nm==='獵犬')f.nm=(HIRE[f.kd]||[])[0]||'同伴';return f}}
/* 盾衛會吸引敵人；號令：你砍中誰，同伴就打誰 */
{const t0=pickT;pickT=function(f){if(!on())return t0(f);if(f.ally){const o=lv('hao')&&T.od&&clock<T.odT&&coop.ents.get(T.od);if(o&&o.state!=='dead'){f.vs=o.id;f.role='atk';f.tt=rnd(1,2);return}return t0(f)}
  t0(f);if(f.owner===Net.me&&!f.vs&&!f.boss&&yes(.35)){const g=upAll().find(o=>o.ally&&o.K==='k'&&dist(o,f)<4);if(g){f.vs=g.id;f.role='atk'}}}}
{const d0=foeDmg;foeDmg=function(f,o,pt,v,sv){if(on()&&f.ally&&f.owner===Net.me){v*=[1,1.25,1.5][lv('hao')];if(lv('quw'))RUN.one('bl',o,1)}d0(f,o,pt,v,sv)}}

/* ---------- 特別的敵人 ---------- */
let mk='',mkA=0;
{const m0=mkFoe;mkFoe=function(kind,id,x,y){if(mk&&/^e\d+w/.test(id)&&kind!=='B'&&kind!=='G'&&!FOE[ESC[kind]].an){id=id.replace('w','x'+mk+'w');if(!mkA)mk=''}const f=m0(kind,id,x,y);if(!on())return f;if(T.sc==='amb'&&T.n===floorOf(id)&&f.id[0]==='e')for(const k in f.arm)f.arm[k]=0;const a=/^e\d+x([qmz])w(\d+)$/.exec(id);if(!a)return f;f.sp_=a[1];const n=+a[2],t=towerTier(n);
  if(a[1]==='m'){f.nm='賞金首';f.hp=f.max=f.max*1.35;f.sp*=1.1}
  else if(a[1]==='z'){f.nm='高手';f.hp=f.max=f.max*2.2;f.m={...f.m,def:Math.min(.85,f.m.def+.12),combo:Math.min(.7,f.m.combo+.12)}}
  else{f.nm='宿敵 '+FOES_[T.sd%5];f.hp=f.max=f.max*(1.9+.25*(coop.n-1));f.sp*=1.08;f.w=NW_[(T.sd>>3)%5];f.m={...f.m,cool:f.m.cool.map(v=>v*(1-.07*t)),feint:Math.min(.7,f.m.feint+.06*t)};if(t)f.af=['h','x','h','x'][t-1]}
  f.vis=f.hp;return f}}
{const l0=towerList;towerList=function(n,pl){const L=l0(n,pl);if(!coop||!on()||T.n!==n||!T.sc)return L;const t=towerTier(n);
  if(T.sc==='duel')return'snkvs'[t].repeat(pl);if(T.sc==='mess')return(L.slice(0,Math.ceil(L.length*.6))+['kv','kv','sv','sk','kv'][t]+['s','v','s','k','n'][t]).slice(0,8+Math.max(0,pl-3));
  if(T.sc==='flag')return(L+TPOOL[t][n%TPOOL[t].length]).slice(0,9+Math.max(0,pl-3));if(T.sc==='nem')return('s'+L.slice(0,Math.max(2,L.length-2))).slice(0,8+Math.max(0,pl-3));if(T.sc==='head'&&![...L].some(k=>!FOE[ESC[k]].an))return'snkvs'[t]+L.slice(1);return L}}
{const s0=spawn;spawn=function(){if(!on())return s0();const c=coop,n=c.wave,k=forWay(sceneOf(n),rm().nx);Object.assign(T,{sc:k,n:k?n:0,pr:0,dn:0,z:[],ft:4,x:0,y:0});
  if(k==='flag'){const o={x:rnd(-2,2),y:rnd(-2,2)};MAP.free(o);T.x=R2(o.x);T.y=R2(o.y)}
  mk={nem:'q',head:'m',duel:'z'}[k]||'';mkA=k==='duel'?1:0;c.br=k==='mess'?1:0;s0();mk='';mkA=0;
  if(k==='amb'&&c.que){const ids=[...(alive()?[Net.me]:[]),...mates().filter(m=>m.st!=='dead').map(m=>m.id)];c.que.splice(0).forEach(([q,a],i)=>comeIn(q,a+.2,ids[i%ids.length]))}
  if(k==='save'){const a=rnd(0,6.28),L=[Net.me,...mates().filter(m=>m.st!=='dead').map(m=>m.id)],to=pick(L),q={k:'tv',e:'npc',to,x:R2(4*Math.cos(a)),y:R2(4*Math.sin(a)),v:'skv'[n%3]};MAP.free(q);if(to===Net.me)npc(q);else Net.send(q)}}}
function npc(q){const f=join('skv'.includes(q.v)&&q.v?q.v[0]:'s',{x:q.x,y:q.y,hp:.75});if(f){f.np=1;V3.shock(f.x,f.y,1.6,SC.save.c)}}

/* ---------- 開始、結束 ---------- */
{const b0=H.begin;H.begin=()=>{b0&&b0();T=fresh();if(host())T.sd=1+(Math.random()*65000|0)}}
{const p0=phase;phase=function(ph){const c=coop,was=on()&&T.n===c.wave?T.sc:'';if(on()&&!host())c.br=ph==='fight'&&was==='mess'?1:0;if(on()&&ph!=='fight')c.br=0;p0(ph);if(!on())return;
  if(ph==='rest'){T.z=[];T.sc='';T.n=0;for(const f of pets()){if(f.tmp){f.life=0;continue}f.hp=Math.min(f.max,f.hp+f.max*.5);if(f.np){gold(15);const r=room_();f.np=0;if(!r)f.life=0;say(r?f.nm+' 決定跟你走':f.nm+' 道謝離開了',JADE,0,120)}}}
  if(ph==='fight'){T.t0=clock;T.ev=-9;T.bk=-9;for(const f of pets())grow(f);const S=T.n===c.wave&&SC[T.sc];
    if(S){const N=T.sc==='nem'?'宿敵 '+FOES_[T.sd%5]:S.n;banner('第 '+c.wave+' 層　'+N,T.sc==='nem'?(c.wave<9?'有人盯上你了':c.wave>=48?'最後一次，做個了斷':'他又來了，還學了新招'):S.d,S.c)}
    if(alive())for(let i=pets().filter(f=>f.K==='w'&&f.dgc).length;i<lv('quan')&&slot_();i++){const f=join('w',{nm:'狼'});if(f)f.dgc=1}}}}

/* ---------- 每一步 ---------- */
const spots=()=>[...(alive()?[p]:[]),...mates().filter(m=>m.st!=='dead').map(m=>coop.mp.get(m.id)||m)];
function drop(x,y){T.z.push({x,y,t:1.35,r:1.9});if(dist({x,y},p)<4)sfx.warn()}
function land(z){V3.shock(z.x,z.y,z.r+.3,'#ff7a3a');V3.dust(z.x,z.y,16,1.7);V3.spark({x:z.x,u:.5,y:z.y},20,1.4);sfx.quake();if(dist(z,p)<5)shake=5;if(alive()&&dist(p,z)<z.r)ENV.harm(p,16,ang(z,p),{stag:.5});
  for(const f of upAll())if(f.owner===Net.me&&dist(f,z)<z.r+.2)ENV.harm(f,(f.ally?8:20)*RUN.scale(),ang(z,f),{stag:.8,po:f.ally?0:35})}
function flee(f){const n=f.nm;V3.smoke(f.x,f.y,.8);coop.ents.delete(f.id);coop.gone.add(f.id);if(coop.lock===f.id)coop.lock=null;gold(10);say(n+'：下次再算！',SC.nem.c,0,120);sfx.gong()}
function done_(){T.dn=1;gold(15);sfx.gong();V3.shock(T.x,T.y,8,SC.flag.c);say('旗守住了，敵人全部破勢！',SC.flag.c,0,120);for(const f of mine())poise(f,f.boss?60:400)}
{const s0=stepCoop;stepCoop=function(dt){const c=coop;s0(dt);if(coop!==c||!on())return;for(const z of T.z)z.t-=dt;for(const z of T.z)if(z.t<=0&&c.ph==='fight')land(z);T.z=T.z.filter(z=>z.t>0);if(c.ph!=='fight'||c.over)return;
  for(const f of mine())if(f.sp_==='q'&&c.wave<48&&f.hp>0&&f.hp<f.max*.25&&!(f.brk>0)&&f.state!=='dead'){Net.send({k:'tv',e:'flee',i:f.id});flee(f)}
  if(alive()&&p.state==='roll'){if(!T.wr)T.rl.clear();T.wr=1;const l=lv('banj');if(l)for(const f of upFoes())if(!T.rl.has(f.id)&&dist(f,p)<1.35+(f.boss?.4:0)){T.rl.add(f.id);poise(f,l>1?45:30);V3.dust(f.x,f.y,6);sfx.brk()}}else T.wr=0;
  if(host()){if(is('flag')&&!T.dn&&-c.t>1){const o={x:T.x,y:T.y},I=spots().some(m=>dist(m,o)<2.3);T.pr=clamp(T.pr+(I?100/20:upFoes().some(f=>dist(f,o)<2)?-3:0)*dt,0,100);if(T.pr>=100)done_()}
    if(is('fire')&&(T.ft-=dt)<=0&&upFoes().length){T.ft=rnd(2.4,3.8);const S=spots();if(S.length)for(let i=0;i<(c.wave>30?2:1);i++){const m=pick(S),r=i?rnd(1.5,4):rnd(0,1.2),a=rnd(0,6.28),x=R2(clamp(m.x+r*Math.cos(a),-FIELD,FIELD)),y=R2(clamp(m.y+r*Math.sin(a),-FIELD,FIELD));Net.send({k:'tv',e:'fire',x,y});drop(x,y)}}}}}
{const e0=coopEvent;coopEvent=function(id,q){if(!q||q.k!=='tv')return e0(id,q);if(!on())return;const x=num(q.x,-15,15),y=num(q.y,-15,15);if(q.e==='fire'){if(T.z.length<12)drop(x,y)}else if(q.e==='flee'){const f=typeof q.i==='string'&&coop.ents.get(q.i);if(f&&f.owner===id&&f.sp_==='q')flee(f)}else if(q.e==='npc'&&q.to===Net.me)npc({x,y,v:String(q.v)})}}
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&d.g.w&&on())d.g.w.tp=[T.sd,SID.indexOf(T.sc),T.n,Math.round(T.pr),T.dn,T.x,T.y];return s0.call(this,d)}}
/* 要在讀敵人資料之前先知道種子和場面，宿敵的名字、武器才會一樣 */
{const r0=readCoop;readCoop=function(id,raw,s){const a=raw&&s&&s.host&&!host()&&raw.w&&raw.w.tp;if(on()&&Array.isArray(a)){const dn=T.dn,k=SID[num(a[1],-1,SID.length-1,-1)|0]||'',n=num(a[2],0,TTOP)|0;if(n!==T.n)T.dn=0;Object.assign(T,{sd:num(a[0],0,65535)|0,sc:k,n,pr:num(a[3],0,100),x:num(a[5],-15,15),y:num(a[6],-15,15)});if(a[4]&&!T.dn&&coop.ph==='fight'&&k==='flag')done_()}return r0(id,raw,s)}}
{const d0=foeDown;foeDown=function(f){d0(f);if(!on())return;
  if(f.ally){if(lv('huob2')&&f.owner===Net.me)RUN.area('bo',f,2.8,16*RUN.scale());if(f.owner===Net.me&&!f.tmp){say(f.nm+' 倒下了','#ff7a8a',0,120);blood()}return}
  if(f.sp_==='m'){if(clock-T.t0<35){gold(20);say('賞金到手，敵人慌了',SC.head.c,0,120);for(const o of mine())if(!o.boss){o.hv=0;set(o,'fear',1.4)}}}
  else if(f.sp_==='z')gold(10);else if(f.sp_==='q'){gold(30);if(coop.wave>=48){const L=RUN.IDS.filter(id=>RUN.CARD[id].r===2&&!'cx'.includes(RUN.CARD[id].s)&&H.pool(id)&&!rm().cards[id]);if(L.length){const id=pick(L);RUN.gainCard(id);say('了斷，得到 '+RUN.CARD[id].n,GOLD,0,120)}}}
  if(T.ex_===f.id&&alive()){T.ex_='';const l=lv('yiy');if(l&&!f.boss&&!f.an&&!f.sp_&&yes(l>1?.7:.4)&&slot_()){const g=join('skv'.includes(f.kd)?f.kd:'s',{life:20,tmp:1,nm:'降兵',x:f.x,y:f.y,hp:.6});if(g)say('他站起來，換邊了',JADE,0,120)}}}}
function blood(){const l=lv('xuem');if(!l||!alive()||p.rage>0)return;p.rage=8;p.ls=8;if(l>1)p.st=maxSt(p);V3.shock(p.x,p.y,3,'#ff4a32');say('血盟！','#ff4a32',0,30)}

/* ---------- 兩個新流派 ---------- */
Object.assign(RUN.SCH,{d:['身法','閃','#a8f0ff'],g:['同伴','伴','#e0b080']});H.own+='dg';
const NEW={
  cany:{n:'殘影',s:'d',r:0,d:'閃過攻擊，附近敵人愣住'},shun:{n:'順勢',s:'d',r:0,d:'閃過之後，下一刀特別痛'},tafe:{n:'踏風',s:'d',r:0,d:'閃過攻擊，回復體力'},banj:{n:'絆腳',s:'d',r:1,d:'翻滾穿過敵人，大減架勢'},xinl:{n:'心流',s:'d',r:2,d:'閃過攻擊，也算一次彈刀'},
  quan:{n:'領犬',s:'g',r:0,d:'每層帶一隻狼一起打'},hao:{n:'號令',s:'g',r:0,d:'你砍誰，同伴就打誰，而且更痛'},yiy:{n:'收降',s:'g',r:1,d:'處決的敵人，有機會幫你打'},tong:{n:'同生',s:'g',r:1,d:'身邊有同伴或隊友，你少受傷'},xuem:{n:'血盟',s:'g',r:2,d:'同伴或隊友倒下，你狂暴八秒'},
  luoy:{n:'落葉',s:'x',r:2,nd:'dh',d:'閃過之後，下一刀直接破勢'},quw:{n:'犬王',s:'x',r:2,nd:'gb',d:'同伴打中，敵人會流血'},huob2:{n:'火葬',s:'x',r:2,nd:'gf',d:'同伴倒下時，炸傷燒傷敵人'}};
for(const id in NEW){RUN.CARD[id]=NEW[id];RUN.IDS.push(id)}
const LK_={xinl:4,xuem:4};Object.assign(META.LOCK,LK_);
for(const id in LK_)META.ALL.push({id,n:NEW[id].n,d:NEW[id].d,c:LK_[id],g:RUN.SCH[NEW[id].s][1],s:NEW[id].s});META.load();
{const e0=evaded;evaded=function(){e0();if(!on()||clock-T.ev0<.45)return;T.ev0=clock;let l;const N=upFoes().filter(f=>dist(f,p)<3.4);if(!N.length)return;
  if(l=lv('cany')){V3.smoke(p.x,p.y,.3);for(const f of N)if(f.owner===Net.me&&!f.boss&&dist(f,p)<2.8){f.hv=0;set(f,'stag',l>1?.9:.6)}}
  if(l=lv('tafe'))p.st=Math.min(maxSt(p),p.st+maxSt(p)*(l>1?.35:.2));if(lv('shun')||lv('luoy'))T.ev=clock;
  if(l=lv('xinl')){const f=N.sort((a,b)=>dist(a,p)-dist(b,p))[0];V3.shock(p.x,p.y,1.4,'#a8f0ff');sfx.perfect();RUN.parried(f);ARMS.parried(f);if(l>1)gain(.3)}}}
{const w0=power;power=function(f){const m=w0(f);return on()&&lv('shun')&&clock-T.ev<2.2?m*(lv('shun')>1?1.9:1.5):m}}
{const h0=hitFoe;hitFoe=function(f,dir,k){if(!on()||f.pl)return h0(f,dir,k);T.ex_='';T.x0=0;const e=p.sko?0:f.brk>0,cl=p.cl,r=h0(f,dir,k);if(!r||p.cl===clock&&p.cl!==cl)return r;T.od=f.id;T.odT=clock+6;
  if(clock-T.ev<2.2&&!p.shotHit){if(lv('luoy')&&f.state!=='dead')poise(f,f.boss?45:400);T.ev=-9}return r}}
{const e0=execDm;execDm=function(f,dm,so){if(on())T.ex_=f.id;return e0(f,dm,so)}}
{const t0=take;take=function(v,a,by){const l=on()&&v>0?lv('tong'):0;if(l&&(pets().some(f=>dist(f,p)<4)||mates().some(m=>m.st!=='dead'&&dist(m,p)<4)))v*=l>1?.75:.85;return t0(v,a,by)}}
let deadM=new Set();{const s0=stepCoop;stepCoop=function(dt){s0(dt);if(!coop||!on()||coop.ph!=='fight')return;for(const m of mates())if(m.st==='dead'){if(!deadM.has(m.id)){deadM.add(m.id);blood()}}else deadM.delete(m.id)}}

/* ---------- 人物：鐵匠、酒館 ---------- */
Object.assign(PATH.WAY,{m:['鐵匠','鍛','#ffb04a','不打，淬鍊或打磨神兵'],h:['酒館','酒','#e0b080','不打，花銀兩請傭兵']});H.rooms.push('m','h');
const pay=c=>{rm().ag-=c};
function smith(){const A=ARMS.A,R=rm(),K=ARMS.ARM[A.id],c1=PATH.px(A.w?60:40),c2=PATH.px(30),o=[plain('淬鍊','替武器加一種效果','#ffb04a',()=>{R.Q.splice(1,0,ARMS.temperDlg())},{tag:'免費'})];
  if(K&&A.w.length<2)o.push(plain('覺醒 '+K.n,A.w?'拿到第二種覺醒':'提早覺醒',K.c,()=>{pay(c1);const L=['A','B'].filter(k=>!A.w.includes(k));if(L.length<2)ARMS.wake(L[0]);else R.Q.splice(1,0,ARMS.wakeDlg())},{tag:c1+' 銀',tc:GOLD,no:R.ag<c1}));
  else if(!K)o.push(plain('打一把神兵','從三把裡選一把','#8ad4ff',()=>{pay(c2);R.Q.splice(1,0,ARMS.newDlg())},{tag:c2+' 銀',tc:GOLD,no:R.ag<c2}));
  o.push(plain('離開','',PAPER,()=>{},{small:1}));return{t:'鐵匠　銀兩 '+R.ag,o,auto(){o[0].f()}}}
const COST={s:25,k:30,v:35};
function tavern(){const R=rm(),full=!room_(),o=Object.keys(HIRE).map(k=>plain(HIRE[k][0],HIRE[k][1],'#e0b080',()=>{pay(PATH.px(COST[k]));join(k)},{tag:full?'帶不下了':PATH.px(COST[k])+' 銀',tc:GOLD,no:full||R.ag<PATH.px(COST[k])}));
  o.push(plain('喝一碗就走','回血兩成','#8fdc78',()=>PATH.heal(.2),{small:1}));return{t:'酒館　銀兩 '+R.ag,o,auto(){o.at(-1).f()}}}
H.room={m:smith,h:tavern};
const E0=PATH.EV.length;PATH.EV.push(
  ()=>['受傷的刀客','他快撐不住了',plain('分他血','他會跟著你打','#e0b080',()=>{PATH.bleed(.25);join('s',{hp:.6})},{w:'失去四分之一的血',no:!room_()})],
  ()=>['試刀石','上面全是裂痕',plain('全力一砍','武器多一種淬鍊','#ffb04a',()=>{p.ap=0;rm().Q.splice(1,0,ARMS.temperDlg())},{w:'護甲歸零',no:!(p.ap>p.apm*.3)})],
  ()=>['老鑄劍師','他盯著你的刀看',plain('把心得交給他',ARMS.A.id?'神兵覺醒':'得到一把神兵','#8ad4ff',()=>{const L=Object.keys(rm().cards).filter(id=>RUN.CARD[id].r===0);if(!L.length)return;PATH.drop(pick(L));rm().Q.splice(1,0,ARMS.A.id&&!ARMS.A.w?ARMS.wakeDlg():ARMS.newDlg())},{w:'失去一張普通卡',no:ARMS.A.w!==''||!Object.keys(rm().cards).some(id=>RUN.CARD[id].r===0)})]);
{const e0=H.evs;H.evs=()=>(e0?e0():[...Array(E0).keys()]).concat([0,1,2].map(i=>E0+i))}

/* ---------- 畫面 ---------- */
{const h0=hud;hud=function(){h0();if(!on()||scene!=='fight'||endT||coop.ph!=='fight'||T.n!==coop.wave)return;const x=W/2|0,y=52,S=SC[T.sc];if(!S)return;const up=clock-T.t0>3.4;      // 開場橫幅收起來再顯示
  if(!up);else if(T.sc==='flag'&&!T.dn){text('守旗',x,y,S.c,1,1);hbar(x-45,y+18,90,5,T.pr/100,T.pr/100,S.c,S.c)}
  else if(T.sc==='head'){const s=Math.ceil(35-(clock-T.t0)),f=upFoes().some(f=>f.sp_==='m');if(f&&s>0)text('賞金首　'+s,x,y,s<10?RED:S.c,1,1)}
  for(const f of upFoes())if(f.sp_&&f.sp_!=='z'){const q=at(f,f.hg);if(q.x>6&&q.x<W-6)text(f.sp_==='m'?'賞':'宿敵',q.x,clamp(q.y,40,H-60)-(f.af?32:20),f.sp_==='m'?'#ffd75a':SC.nem.c,1,1)}}}
if(V3&&V3.raw){let S0,FL,G1,M1;const P=[],r0=V3.render;V3.render=function(L,cm,dt){const S=V3.raw.scene;if(S&&coop&&on()&&cm){cm.rings=cm.rings||[];
    if(S!==S0){S0=S;FL=null;P.length=0}
    if(is('flag')&&!FL){FL=new THREE.Group();const a=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,3.4,6),new THREE.MeshBasicMaterial({color:'#5a3a24'}));a.position.y=1.7;const b=new THREE.Mesh(new THREE.BoxGeometry(.04,1.5,.9),new THREE.MeshBasicMaterial({color:'#d83a3a'}));b.position.set(0,2.5,.5);const d=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.5),new THREE.MeshBasicMaterial({color:'#ffe9b0'}));d.position.set(0,2.6,.5);FL.add(a,b,d);S.add(FL)}
    if(FL){FL.visible=is('flag');FL.position.set(T.x,0,T.y);FL.rotation.y=Math.sin(clock*1.5)*.2;if(FL.visible&&!T.dn)cm.rings.push(['flag',T.x,T.y,2.3,SC.flag.c])}
    if(T.z.length&&!G1){G1=new THREE.DodecahedronGeometry(.42);M1=new THREE.MeshBasicMaterial({color:'#ff8a3a',fog:false})}
    while(P.length<Math.min(8,T.z.length)){const m=new THREE.Mesh(G1,M1);S.add(m);P.push(m)}
    P.forEach((m,i)=>{const z=T.z[i];m.visible=!!z;if(z){m.position.set(z.x+z.t*2,.4+z.t*z.t*9,z.y);m.rotation.set(z.t*6,z.t*4,0)}});
    T.z.forEach((z,i)=>{cm.rings.push(['tz'+i,z.x,z.y,z.r,(z.t*8|0)%2?'#ff4a2a':'#ffb04a']);cm.rings.push(['ty'+i,z.x,z.y,Math.max(.1,z.r*(1-z.t/1.35)),'#ff7a3a'])});
    for(const f of pets())cm.rings.push(['pet'+f.id,f.x,f.y,.42,JADE])}
    else if(FL)FL.visible=false;
  return r0(L,cm,dt)}}
return{SC,SID,sceneOf,join,pets,smith,tavern,HIRE,NEW,npc,drop,get T(){return T},t:{spawn:()=>spawn(),evaded:()=>evaded(),foeDmg:(...a)=>foeDmg(...a),take:(...a)=>take(...a),pickT:f=>pickT(f),hound:()=>hound()}}})();
window.towerScene=SCN;
