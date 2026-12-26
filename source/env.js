/* ================= 場景互動 =================
   獨立模組，最後載入（NET 之後、UI 之前），全部用「包住原本函式」的方式接上，不改原檔的內容。
   一、撞擊：push 的距離到 .45 以上就變成真的滑出去，撞到柱子、圍欄、人、火盆都有後果。
   二、物件：木箱、油罐、火藥桶。X 撿起來丟，砍到會破或飛出去。敵人也會丟。
   三、機關：每張地圖一種，傷害不分敵我。
   四、隔著柱子砍不到人。
   連線：物件清單由房主放在封包 w.e，其他都是一次性事件 {k:'en',t:…}；
   事件每台電腦都收到，各自計算「自己負責的人」（自己＋自己管的敵人），所以不會重複扣血。 */
const ENV=(()=>{
const E={props:[],zones:[],toss:[],gone:new Set(),lat:[],fl:new Map(),carry:new Map(),rocks:[],bam:[],spk:[],cd:{},seq:0,dropT:0,rockT:0,aiT:0,src:'',xT:-9};
const PN=['木箱','油罐','火藥桶'],SPIKE=[[102,4.2*GS],[222,4.2*GS],[342,4.2*GS]].map(([d,r])=>({x:r*Math.cos(d*Math.PI/180),y:r*Math.sin(d*Math.PI/180)})),SPR=.95;
const ICE=4*GS,OLD='skv',en=(t,o)=>Net.send({k:'en',t,...o}),live=()=>coop&&!coop.over&&(coop.ph==='fight'||!!coop.prac),up_=o=>o.state!=='dead',nid=()=>(Net.me||'x').slice(-4)+(++E.seq).toString(36);
/* 這台電腦負責的人 */
const locals=()=>{const L=mine().concat(upAll().filter(f=>f.ally&&f.owner===Net.me));if(alive())L.push(p);return L};
const isMe=o=>o===p,near8=(x,y)=>Math.hypot(x-p.x,y-p.y)<8;
const inZone=(o,k)=>E.zones.find(z=>z.k===k&&Math.hypot(o.x-z.x,o.y-z.y)<z.r);
const slip=o=>bgk==='n'&&Math.hypot(o.x,o.y)<ICE||!!inZone(o,'oil');
const ghosty=o=>isMe(o)?ghost()||coop.inv>0:o.state==='roll'&&o.t<.4||o.state==='leap';
const bowls=()=>bgk==='n'?[0,1,2,3].map(i=>i*1.571+.5):bgk==='v'?[0,1,2,3].map(i=>i*1.571+.6):[];
const drums=()=>OLD.includes(bgk)?[0,1,2,3,4,5].map(i=>i*1.047+.26):[];
const nearA=(L,a,w)=>L.findIndex(b=>Math.abs(wrap(a-b))<w);
const wallHit=(a,b)=>dist(a,b)<4.5&&MAP.ray(a.x,a.y,b.x,b.y,1.3);

/* ---------- 傷害：場景造成的都走這裡 ----------
   by：誰造成的（'me'、玩家編號、敵人編號，或空的＝場景自己）。 */
function harm(o,dm,a,{by='',stag=0,po=0,blk=0,from}={}){if(!live()||!up_(o))return false;
  if(isMe(o)){if(coop.inv>0)return false;if(ghost()){evaded();return false}
    if(blk&&p.state==='block'&&from&&off(p,from)<BACK){spend(p,14);sfx.clang();V3.spark({x:p.x+.4*Math.cos(p.f),u:1.2,y:p.y+.4*Math.sin(p.f)},10);say('擋下來了','#dfe2e2',0,132);dm*=.2;stag=0;if(p.st<=0)stag=.7}
    take(dm,a,by&&by!=='me'&&Net.peers.has(by)?by:'');if(alive()&&stag&&!(p.rage>0))set(p,'stag',stag)}
  else{if(ghosty(o))return false;if(by==='me'){o.mine=clock;o.ang='me';o.angT=clock;stat.hits++;stat.dmg+=dm}
    partE(o,'b',dm,true,-1);if(o.hp<=0)return true;if(stag&&!(o.boss&&stag<1)){o.hv=0;o.feintAt=0;set(o,'stag',o.boss?.6:stag)}}
  if(po&&up_(o)&&typeof poise==='function')poise(o,po);return true}
function ignite(o,t=2.6){if(!up_(o)||!live()||ghosty(o))return;const was=o.bu>0;o.bu=Math.max(o.bu||0,t);if(was)return;o.buT=.4;const id=isMe(o)?Net.me:o.id;E.fl.set(id,clock+t);en('bu',{i:id,v:t});sfx.fire();
  if(isMe(o))say('著火了，翻滾可以滅火','#ff9a5a',0,132);else if(!o.boss&&o.state==='ready'&&yes(.6)){set(o,'fear',1);icon(o,'sweat',1.2)}}
function burnStep(o,dt){if(!(o.bu>0))return;const id=isMe(o)?Net.me:o.id;if(o.state==='roll'||!live()){o.bu=0;E.fl.delete(id);en('bu',{i:id,v:0});if(isMe(o)&&live())say('火滅了','#a8f0ff',0,132);return}
  o.bu-=dt;o.buT-=dt;if(o.buT<=0){o.buT=.5;o.flash=.04;if(isMe(o)){if(coop.inv>0)return;if(p.hid>0)p.hid=.05;p.hp-=2;coop.hurt=Math.max(coop.hurt||0,.4);if(p.hp<=0)downMe()}else{o.hp-=2.5;if(o.hp<=0)killFoe(o)}}
  const z=inZone(o,'oil');if(z)en('ig',{i:z.id}),light(z)}
const light=z=>{if(z.k!=='oil')return;z.k='fire';z.t=4.5;z.r=Math.min(1.5,z.r+.15);sfx.fire();V3.shock(z.x,z.y,z.r+.4,'#ff9a3a')};
function zone(k,x,y,r,t,id){if(E.zones.length>7)E.zones.shift();E.zones.push({k,x,y,r,t,id:id||nid(),b:clock})}

/* ---------- 一、撞擊 ---------- */
const push0=push;
push=function(o,a,v){if(!coop||v<.45||!o||o.pl)return push0(o,a,v);if(!isMe(o)&&o.owner!==Net.me){en('pu',{i:o.id,a:R2(a),v:R2(v)});return}knock(o,a,v,E.src)};
function knock(o,a,v,by=''){if(!up_(o))return;if(o.boss)v*=.45;const s=Math.min(14,v*7);o.kx=(o.kx||0)*.3+s*Math.cos(a);o.ky=(o.ky||0)*.3+s*Math.sin(a);o.kb=by;o.kh=new Set();o.kw=0;if(s>6)V3.dust(o.x,o.y,5);if(!isMe(o)&&!o.boss&&s>4&&!['stag','hit','roll'].includes(o.state)){o.hv=0;o.feintAt=0;set(o,'hit',Math.min(.5,s*.05))}}
function crash(o,sp,a,txt,q){const dm=Math.min(14,3+sp*1),me=isMe(o),who=me?'你':o.nm;sfx.brk();if(near8(o.x,o.y))shake=Math.max(shake,me?7:5);V3.dust(o.x,o.y,14,1.6);V3.spark({x:q.x,u:1.1,y:q.y},12);V3.shock(o.x,o.y,1.5,'#ffe0a0');coop.hype=Math.min(1.3,coop.hype+.35);
  if(o.kb==='me'||me)say(me?'你撞上'+txt:who+'撞上'+txt+'！',me?'#ff9a5a':'#ffe27a',0,me?120:30);harm(o,dm,a,{by:o.kb,stag:1,po:35})}
function knockStep(o,dt){let sp=Math.hypot(o.kx||0,o.ky||0);if(sp<.4||!up_(o)){o.kx=o.ky=0;return}
  o.x+=o.kx*dt;o.y+=o.ky*dt;const d=Math.exp(-(slip(o)?1.4:4.2)*dt);o.kx*=d;o.ky*=d;sp*=d;if(!isMe(o)&&sp>2){o.vx*=.8;o.vy*=.8}const a=Math.atan2(o.ky,o.kx);if(sp>4&&Math.random()<dt*25)V3.dust(o.x,o.y,2);
  // 柱子
  for(const q of MAP.obs()){const D=Math.hypot(o.x-q.x,o.y-q.y),nx=(o.x-q.x)/(D||1),ny=(o.y-q.y)/(D||1),vn=o.kx*nx+o.ky*ny;if(D<q.r+MAP.body(o)+.04&&vn<0){if(vn<-3){crash(o,-vn,a,{bam:'竹叢',lan:'石燈籠',rock:'大石頭',pine:'松樹'}[q.t]||'石柱',q);if(q.t==='bam')bamGo(MAP.obs().indexOf(q),a);if(q.t==='lan')ignite(o)}
    o.kx-=1.35*vn*nx;o.ky-=1.35*vn*ny;return}}
  // 圍欄：旁邊有戰鼓或火盆就會觸發
  const R=Math.hypot(o.x,o.y);if(R>=FIELD-.03){const nx=o.x/R,ny=o.y/R,vn=o.kx*nx+o.ky*ny;if(vn>0){if(vn>3&&!o.kw){o.kw=1;const w=Math.atan2(o.y,o.x),b=nearA(bowls(),w,.2),r=nearA(drums(),w,.2);crash(o,vn,a,b>=0?'火盆':r>=0?'戰鼓':bgk==='r'?'石牆':'圍欄',{x:nx*(FIELD+.5),y:ny*(FIELD+.5)});if(b>=0){bowlGo(b);ignite(o,3)}if(r>=0)drumGo(r)}o.kx-=1.3*vn*nx;o.ky-=1.3*vn*ny}}
  // 物件
  if(sp>3)for(const q of E.props)if(Math.hypot(o.x-q.x,o.y-q.y)<.85){smash(q,o.kb);break}
  // 撞到別人：保齡球
  if(sp>3.4){const hit=(t,id,mineT)=>{if(o.kh.has(id)||dist(o,t)>(t.boss||o.boss?1.35:1.05)||Math.abs(wrap(ang(o,t)-a))>1.5)return;o.kh.add(id);const dm=4+sp*.8,b=ang(o,t);sfx.hit();V3.star3({x:t.x,u:1.1,y:t.y},.7,.14);
      if(mineT){if(harm(t,dm,b,{by:o.kb,stag:.6,po:15})&&up_(t))knock(t,b,sp*.1,o.kb),t.kh.add(isMe(o)?'me':o.id)}else en('cr',{i:id,a:R2(b),v:R2(sp*.1),d:R2(dm)});
      if(o.kb==='me'&&!isMe(t))say(o.nm?o.nm+'撞倒'+(t.nm||'別人')+'！':'撞倒'+t.nm+'！','#ffe27a',0,30);o.kx*=.55;o.ky*=.55};
    for(const t of upAll())if(t!==o)hit(t,t.id,t.owner===Net.me);
    if(!isMe(o)&&alive()&&o.kb!=='me')hit(p,'me',true);
    if(coop.pvp)for(const m of rivals())if(m.id!==o.kb)hit(m,m.id,false)}}

/* ---------- 二、物件 ---------- */
const okP=(x,y,g=1.3)=>Math.hypot(x,y)<FIELD-.8&&!MAP.obs().some(q=>Math.hypot(x-q.x,y-q.y)<q.r+.9)&&!E.props.some(q=>Math.hypot(x-q.x,y-q.y)<g)&&!(bgk==='r'&&SPIKE.some(s=>Math.hypot(x-s.x,y-s.y)<SPR+.5));
function addProp(K,x,y,id=nid(),fall=1){if(E.gone.has(id)||E.props.some(q=>q.id===id))return;E.props.push({id,K,x,y,b:fall?clock:-9,n:clock})}
function seed(n){for(let i=0;i<n;i++)for(let k=0;k<20;k++){const[x,y]=spot(3,7.6*GS);if(okP(x,y)){addProp([0,2,1,0,2,1,0][i%7],x,y,nid(),0);break}}}
const drop=id=>{E.gone.add(id);if(E.gone.size>300)E.gone=new Set([...E.gone].slice(-120));E.props=E.props.filter(q=>q.id!==id);E.toss=E.toss.filter(q=>q.id!==id)};
/* 打破：發起的電腦通知大家，每台電腦各自算自己的人 */
function smash(q,by='',x=q.x,y=q.y,ex=''){if(E.gone.has(q.id))return;drop(q.id);en('br',{i:q.id,K:q.K,x:R2(x),y:R2(y),by:by==='me'?Net.me:by,ex});burst(q.K,x,y,by,ex,q.id);
  if(q.K===2)E.props.filter(o=>Math.hypot(o.x-x,o.y-y)<2.2).forEach((o,i)=>E.lat.push({t:.13+i*.09,f:()=>smash(o,by)}));       // 連環爆
  if(q.K===0&&live()&&yes(.15))Net.state.host?addItem('h',0,x,y,15):en('fd',{x:R2(x),y:R2(y)})}
function burst(K,x,y,by,ex,id){const o_={x,y},R=[1.05,1.05,2.3][K];if(E.burstFx)E.burstFx(K,x,y);if(near8(x,y))shake=Math.max(shake,[3,2,9][K]);
  if(K===2){sfx.boom();V3.shock(x,y,2.7,'#ffb04a');V3.shock(x,y,1.6,'#fff0a0');V3.spark({x,u:.8,y},40,2);V3.dust(x,y,26,2.6);V3.smoke(x,y,.9);coop.hype=1.3;sfx.crowd(.2)}else{K?sfx.pot():sfx.wood();V3.dust(x,y,12,1.4)}
  for(const o of locals()){const me=isMe(o),oid=me?'@'+Net.me:o.id,D=dist(o,o_);if(D>R+(o.boss?.4:0)||K<2&&oid===ex||K===2&&MAP.ray(x,y,o.x,o.y,1.3))continue;const a=D>.05?ang(o_,o):rnd(0,6.28),k=1-D/R;
    const h=harm(o,[8,4,(me?18:21)*(.5+.5*k)][K],a,{by,stag:[.45,.3,.7][K],po:[9,5,18][K],blk:K<2,from:o_});if(h&&up_(o)){knock(o,a,[.55,.3,.8+.9*k][K],by);if(K===2)ignite(o,1)}}
  if(K===1&&live())zone('oil',x,y,1.3,12,'z'+id);
  if(K===2){for(const z of E.zones)if(z.k==='oil'&&Math.hypot(z.x-x,z.y-y)<z.r+2)E.lat.push({t:.15,f:()=>light(z)});MAP.obs().forEach((q,i)=>{if(q.t==='bam'&&(!by||by==='me')&&Math.hypot(q.x-x,q.y-y)<2.2)bamGo(i,Math.atan2(q.y-y,q.x-x))})}}
/* 丟：飛行由丟的人的電腦計算 */
function hurl(K,o,a,d,own,ex,by,id=nid()){const v=12,t=Math.max(.12,d/v);E.toss.push({id,K,x:o.x+.4*Math.cos(a),y:o.y+.4*Math.sin(a),u:1.75,a,v,vu:(4.5*t*t-1.35)/t,l:2,own,ex,by});sfx.dodge();if(own)en('th',{i:id,K,x:R2(o.x),y:R2(o.y),a:R2(a),d:R2(d)})}
function tossStep(dt){for(const q of[...E.toss]){q.l-=dt;const ox=q.x,oy=q.y;q.x+=Math.cos(q.a)*q.v*dt;q.y+=Math.sin(q.a)*q.v*dt;q.vu-=9*dt;q.u+=q.vu*dt;if(q.l<=0||!q.own&&q.u<-.4){E.toss=E.toss.filter(o=>o!==q);continue}if(!q.own)continue;
    const w=MAP.ray(ox,oy,q.x,q.y,Math.max(0,q.u)),out=Math.hypot(q.x,q.y)>FIELD+.4,h=q.u<1.9&&[...upAll(),...(alive()?[p]:[]),...rivals()].some(o=>(isMe(o)?'@'+Net.me:o.pl?'@'+o.id:o.id)!==q.ex&&!(o.pl&&!coop.pvp)&&dist(o,q)<(o.boss?.95:.65)&&!ghosty2(o));
    if(q.u<=.15||w||out||h)smash(q,q.by,w?ox:q.x,w?oy:q.y,q.ex)}}
const ghosty2=o=>!o.pl&&ghosty(o);
/* 砍到物件：木箱油罐會破，火藥桶往前飛 */
function chop(o,f,R,arc,by,ex){for(const q of[...E.props]){if(Math.hypot(q.x-o.x,q.y-o.y)>R||arc<3&&Math.abs(wrap(Math.atan2(q.y-o.y,q.x-o.x)-f))>arc)continue;if(MAP.ray(o.x,o.y,q.x,q.y))continue;
    if(q.K===2){drop(q.id);en('pk',{i:q.id});sfx.clang();const T=by==='me'&&p.tgo&&up_(p.tgo)&&dist(p.tgo,p)<9&&off(p,p.tgo)<.7?p.tgo:null;hurl(2,{x:q.x,y:q.y},T?ang(q,T):f,T?Math.max(1.6,dist(q,T)):4.6,1,ex,by);if(by==='me')say('把火藥桶打飛！','#ffe27a',0,30)}else smash(q,by,q.x,q.y,ex)}}

/* ---------- 三、機關 ---------- */
const cool=(k,t)=>{if((E.cd[k]||-99)>clock)return 1;E.cd[k]=clock+t;return 0};
const pair=(fn,t)=>i=>{if(live()&&i>=0&&fn(i))en(t,{i})};
function drumDo(i){const a=drums()[i];if(a===undefined||cool('d'+i,8))return 0;const o={x:8.6*GS*Math.cos(a),y:8.6*GS*Math.sin(a)};sfx.drum(1);sfx.drum(1,.14);V3.shock(o.x,o.y,3.4,'#ffd75a');V3.shock(o.x,o.y,2,'#ffffff');if(near8(o.x,o.y))shake=Math.max(shake,5);
  for(const q of locals())if(dist(q,o)<3.3&&!ghosty(q)&&!(q.kx*q.kx+q.ky*q.ky>9)){if(harm(q,4,ang(o,q),{stag:.45,po:12})&&up_(q))knock(q,ang(o,q),1,E.src)}return 1}
function bowlDo(i){const a=bowls()[i];if(a===undefined||cool('b'+i,15))return 0;const x=7.55*GS*Math.cos(a),y=7.55*GS*Math.sin(a);sfx.fire();sfx.brk();V3.spark({x:x*1.12,u:1,y:y*1.12},30,1.6);zone('fire',x,y,1.35,6,'b'+i+(clock|0));return 1}
const drumGo=pair(drumDo,'dr'),bowlGo=pair(bowlDo,'fb');
function bamDo(i,a){const q=MAP.obs()[i];if(!q||q.t!=='bam'||cool('m'+i,20))return 0;E.bam.push({q,a,t:0,h:0});sfx.crack();return 1}
const bamGo=(i,a)=>{if(live()&&bamDo(i,a))en('bf',{i,a:R2(a)})},BL=5.2,BT=.85;
function spikeDo(i){const s=SPIKE[i];if(!s||bgk!=='r'||cool('s'+i,9))return 0;E.spk[i]={t:0,h:new Set()};sfx.tick();sfx.clang();return 1}
const spikeGo=pair(spikeDo,'sp');
function rockDo(x,y){E.rocks.push({x,y,t:0});if(near8(x,y))sfx.warn()}
function gearStep(dt){const L=locals(),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  if(bgk==='r')SPIKE.forEach((s,i)=>{const e=E.spk[i];if(!e){if(live())for(const o of L)if(far(o,s)<SPR-.2&&!ghosty(o)&&o.state!=='rush'){spikeGo(i);break}return}
    const w=e.t;e.t+=dt;if(w<.55&&e.t>=.55){sfx.thrust();sfx.chop();V3.dust(s.x,s.y,10,1.2)}if(e.t>.55&&e.t<1.4)for(const o of L)if(!e.h.has(o)&&far(o,s)<SPR){e.h.add(o);if(harm(o,14,rnd(0,6.28),{by:clock-(o.kT||-9)<1.5?o.kb:'',stag:.8,po:25})&&isMe(o))say('踩到地刺','#ff9a5a',0,120)}if(e.t>1.7)E.spk[i]=null});
  for(const b of E.bam){const w=b.t;b.t+=dt;if(!b.h&&b.t>=BT){b.h=1;const c=Math.cos(b.a),s=Math.sin(b.a);sfx.brk();sfx.drum(.8);if(near8(b.q.x,b.q.y))shake=Math.max(shake,6);for(let i=1;i<6;i++)V3.dust(b.q.x+c*i,b.q.y+s*i,6,1.3);
      const on=o=>{const u=(o.x-b.q.x)*c+(o.y-b.q.y)*s,v=(o.y-b.q.y)*c-(o.x-b.q.x)*s;return u>0&&u<BL+.6&&Math.abs(v)<.75?v||.01:0};
      for(const o of L){const v=on(o);if(v&&harm(o,17,b.a,{stag:.9,po:22})){if(isMe(o))say('被倒下的竹子壓到','#ff9a5a',0,120);if(up_(o))knock(o,b.a+Math.sign(v)*1.57,.7,'')}}
      if(Net.state.host)for(const o of[...E.props])if(on(o))smash(o)}}E.bam=E.bam.filter(b=>b.t<4);
  for(const r of E.rocks){const w=r.t;r.t+=dt;if(w<1.5&&r.t>=1.5){sfx.boom();V3.shock(r.x,r.y,1.7,'#ffe0a0');V3.dust(r.x,r.y,26,2.2);if(near8(r.x,r.y))shake=Math.max(shake,7);for(const o of L)if(far(o,r)<1.35){const a=ang(r,o);if(harm(o,18,a,{stag:.8,po:22})&&up_(o))knock(o,a,1.5,'')}if(Net.state.host)for(const o of[...E.props])if(far(o,r)<1.5)smash(o)}}E.rocks=E.rocks.filter(r=>r.t<2.6);
  for(const z of E.zones){z.t-=dt;if(z.k==='fire'){for(const o of L)if(far(o,z)<z.r-.1)ignite(o,2);for(const y of E.zones)if(y.k==='oil'&&far(y,z)<y.r+z.r-.2&&z.b<clock-.2&&z.t<5.6)light(y);
      if(Net.state.host)for(const q of E.props)if(q.K===2&&far(q,z)<z.r+.1){smash(q);break}}}E.zones=E.zones.filter(z=>z.t>0)}
/* 房主：補物件、城堡投石 */
function hostStep(dt){if(!Net.state.host||coop.ph!=='fight'&&!coop.prac)return;if((E.dropT-=dt)<=0){E.dropT=coop.prac?8:rnd(18,24);if(E.props.length<(coop.prac?3:4))for(let k=0;k<20;k++){const[x,y]=spot(2.8,7.4*GS);if(okP(x,y)&&!locals().some(o=>Math.hypot(o.x-x,o.y-y)<1.2)){const K=pick([0,0,1,2,2]),id=nid();addProp(K,x,y,id);en('ad',{i:id,K,x:R2(x),y:R2(y)});break}}}
  if(bgk==='k'&&!coop.prac&&(E.rockT-=dt)<=0){E.rockT=rnd(15,22);const L=[...upAll(),...(alive()?[p]:[]),...mates().filter(m=>m.st!=='dead')],o=pick(L);if(o){let x=o.x+rnd(-1,1),y=o.y+rnd(-1,1);const R=Math.hypot(x,y);if(R>8*GS){x*=8*GS/R;y*=8*GS/R}rockDo(x,y);en('ro',{x:R2(x),y:R2(y)})}}}

/* ---------- 玩家：X ---------- */
Object.assign(SK,{shov:{nm:'肩撞',tip:'把人撞開，撞到東西更痛',cd:2.5,st:16,dur:.48},lob:{nm:'投擲',tip:'撿起旁邊的東西丟出去',cd:0,st:8,dur:.6}});for(const k of['shov','lob'])if(!SKID.includes(k))SKID.push(k);
for(const k of UNB)if(SK[k]){SK[k].ub=1;SK[k].tip+='（不能擋）'}
const nearP=()=>{let b=null,d=1.75;for(const q of E.props){const D=Math.hypot(q.x-p.x,q.y-p.y)+.35*Math.abs(wrap(Math.atan2(q.y-p.y,q.x-p.x)-p.f));if(D<d+.5&&Math.hypot(q.x-p.x,q.y-p.y)<1.75){d=D-.5;b=q}}return b};
function use(){E.xT=clock}
function tryUse(){if(clock-E.xT>.25||!alive()||coop.over||!(['ready','block','emote','wind'].includes(p.state)||p.state==='recover'&&p.t>p.dur*.35))return;E.xT=-9;const q=nearP(),id=q?'lob':'shov',S=SK[id];
  if(!q&&p.cd.shov>0){say('肩撞還要 '+Math.ceil(p.cd.shov)+' 秒','#b2b6c4',0,132);sfx.no();return}if(p.st<S.st*.6){say('體力不足','#ff8a5a',0,132);sfx.no();return}
  spend(p,S.st);p.shot=0;if(p.hid>0)p.hid=.1;q?aimFar(9.5):aimAt(3);if(!q)p.cd.shov=S.cd;p.f=p.tgo?ang(p,p.tgo):p.face;p.em=SKID.indexOf(id);p.skid=id;p.n=0;p.pow=1;p.fast=false;p.feinted=false;p.adir='UR';p.cs=0;q?set(p,'skill',S.dur):set(p,'cast',.36);inp.q=0;inp.atk=null;inp.held=null;p.held=null;
  if(q){p.held=q.K;drop(q.id);en('pk',{i:q.id,K:q.K});sfx.grunt(1)}else sfx.dodge()}
{const n0=newSkill;newSkill=function(id,dt,once,T,D){
  if(id==='lob'){if(T&&up_(T))turn(p,ang(p,T),12*dt);if(once(0,.32)&&p.held!=null){const K=p.held;p.held=null;const t=T&&up_(T)?dist(T,p)/12:0,x=T?T.x+(T.vx||0)*t*.6:0,y=T?T.y+(T.vy||0)*t*.6:0,a=T?Math.atan2(y-p.y,x-p.x):p.f;hurl(K,p,a,T?clamp(Math.hypot(x-p.x,y-p.y),1.6,9):5.5,1,'@'+Net.me,'me')}return 0}
  if(id==='shov'){if(once(0,.13)){let n=0;for(const f of victims())if(dist(f,p)<1.8+(f.boss?.3:0)&&off(p,f)<.95&&strikeOn(f,'S',1,{stag:.6,push:1.5}))n++;n+=E.props.length;chop(p,p.f,1.7,.95,'me','@'+Net.me);n-=E.props.length;if(!n){p.whiff=true;p.dur+=.22;for(const f of mine())if(f.state==='ready'&&!f.vs&&dist(f,p)<3.4&&yes(DF().punish)){f.cool=0;f.punish=1}}}return p.t<.2?6.5:0}
  return n0(id,dt,once,T,D)}}
/* 冰面和油：腳會滑，起步慢、停不住 */
function slide(o,x0,y0,vx0,vy0,dt){if(!slip(o)||o.state==='leap'||o.state==='rush')return;const k=1-Math.exp(-dt*2.6),q=1-Math.exp(-dt*11),m=Math.max(0,1-k/Math.max(q,1e-4)),vx=o.vx,vy=o.vy;o.vx=vx0+(vx-vx0)*(1-m);o.vy=vy0+(vy-vy0)*(1-m);o.x+=(o.vx-vx)*dt;o.y+=(o.vy-vy)*dt}
{const s0=stepP;stepP=function(dt){if(p.held!=null&&!(p.state==='skill'&&p.skid==='lob')){const K=p.held,id=nid();p.held=null;addProp(K,p.x+.8*Math.cos(p.f),p.y+.8*Math.sin(p.f),id,0);en('ad',{i:id,K,x:R2(p.x+.8*Math.cos(p.f)),y:R2(p.y+.8*Math.sin(p.f))})}
  tryUse();const x=p.x,y=p.y,a=p.vx,b=p.vy;s0(dt);slide(p,x,y,a,b,dt)}}

/* ---------- 敵人：會丟東西、會把你推向機關、會躲 ----------
   難度只影響「多常想到」：aim 看出你背後有機關、read 看懂機關快發動了 */
function hazardAt(x,y,armed){for(const z of E.zones)if(z.k==='fire'&&Math.hypot(x-z.x,y-z.y)<z.r+.35)return z;for(const r of E.rocks)if(r.t<1.5&&Math.hypot(x-r.x,y-r.y)<1.7)return r;
  if(bgk==='r')for(let i=0;i<3;i++)if((E.spk[i]||armed&&!((E.cd['s'+i]||-99)>clock))&&Math.hypot(x-SPIKE[i].x,y-SPIKE[i].y)<SPR+.3)return SPIKE[i];
  for(const b of E.bam)if(!b.h){const c=Math.cos(b.a),s=Math.sin(b.a),u=(x-b.q.x)*c+(y-b.q.y)*s,v=(y-b.q.y)*c-(x-b.q.x)*s;if(u>0&&u<BL+.8&&Math.abs(v)<1.05)return{x:x+s*Math.sign(v||1),y:y-c*Math.sign(v||1)}}return null}
/* 從 f 往 t 的方向把 t 推出去，2 公尺內會不會撞到東西 */
function backed(f,t){const a=ang(f,t),c=Math.cos(a),s=Math.sin(a);if(MAP.ray(t.x,t.y,t.x+2*c,t.y+2*s,0,.35))return 1;for(let d=.7;d<2.2;d+=.7){const x=t.x+d*c,y=t.y+d*s;if(Math.hypot(x,y)>FIELD+.1||hazardAt(x,y,1)||E.props.some(q=>q.K===2&&Math.hypot(q.x-x,q.y-y)<.8))return 1}return 0}
{const a0=attackE;attackE=function(f,dir,feint,k){const t=tgt(f),D=dist(f,t);if(wallHit(f,t)&&f.state==='ready'&&yes(.35+.65*DF().aim)){f.cool=.25;return}
  if(!f.an&&f.w!=='bow'&&dir!=='S'&&D<2.1&&f.state==='ready'&&yes(.12+DF().aim*.6)&&backed(f,t)){dir='S';feint=0}a0(f,dir,feint,k)}}
function foeEnv(f,dt,t){const c=coop,df=DF();f.ev=(f.ev||0)-dt;
  // 正在舉東西
  if(f.hk!=null){if(f.state!=='wind'||f.type!=='shot'){const K=f.hk,id=nid();f.hk=null;addProp(K,f.x,f.y,id,0);en('ad',{i:id,K,x:R2(f.x),y:R2(f.y)});return false}
    f.t+=dt;turn(f,ang(f,t),6*dt);f.told=true;f.vx*=.8;f.vy*=.8;if(f.t>=f.dur){const K=f.hk,d=dist(f,t),tt=d/12*df.lead,x=t.x+(t.vx||0)*tt,y=t.y+(t.vy||0)*tt,a=Math.atan2(y-f.y,x-f.x)+rnd(-.12,.12)*(1.3-df.lead);f.hk=null;hurl(K,f,a,clamp(Math.hypot(x-f.x,y-f.y),1.6,9),1,f.id,f.id);set(f,'recover',.45);f.whiff=false}return true}
  if(f.state!=='ready'||!live())return false;
  if(f.ev<=0){f.ev=.2;const h=hazardAt(f.x+(f.vx||0)*.3,f.y+(f.vy||0)*.3,f.sm??(f.sm=yes(df.aim*.9)));f.av=h&&yes(.12+.88*df.read)?{x:h.x,y:h.y}:null}
  if(f.av){const w=ang(f.av,f),v=3*(f.sp||1)*dt;f.x+=v*Math.cos(w);f.y+=v*Math.sin(w)}
  if(f.an||f.w==='bow'||f.cut&6||c.prac)return false;const D=dist(f,t);
  if(f.gp){const q=E.props.find(o=>o.id===f.gp);if(!q||clock>f.gt||D<2.6)f.gp='';else{const w=ang(f,q);f.x+=2.6*dt*Math.cos(w);f.y+=2.6*dt*Math.sin(w)}}
  if(D<2.7||D>8.5||clock<E.aiT)return false;const q=E.props.find(o=>Math.hypot(o.x-f.x,o.y-f.y)<(f.gp===o.id?1.05:1.3));
  if(q&&!(q.K===2&&D<3.4)&&yes(dt*(f.gp?20:.8+.7*df.aim))&&!MAP.ray(f.x,f.y,t.x,t.y,1.3)){E.aiT=clock+(c.br?5:8);f.gp='';f.hk=q.K;drop(q.id);en('pk',{i:q.id,K:q.K,f:f.id});f.type='shot';f.adir='U';f.hv=0;f.feintAt=0;f.hld=0;f.t0k=clock;set(f,'wind',.8);sfx.grunt(.9);icon(f,'alert',.8);return true}
  if(!f.gp&&f.role!=='atk'&&yes(dt*.2)){const n=E.props.filter(o=>Math.hypot(o.x-f.x,o.y-f.y)<3.6)[0];if(n){f.gp=n.id;f.gt=clock+2.2}}return false}
const wrapE=fn=>function(f,dt,M,t){const T=t||p;if(foeEnv(f,dt,T))return;const x=f.x,y=f.y,a=f.vx,b=f.vy;fn(f,dt,M,T);slide(f,x,y,a,b,dt)};
stepE=wrapE(stepE);stepH=wrapE(stepH);stepA=wrapE(stepA);

/* ---------- 四、隔著柱子砍不到，以及砍到場景 ---------- */
const clank=(a,b,quiet)=>{const h=wallHit(a,b);if(!h)return 0;if(clock-(E.ck||-9)>.12){E.ck=clock;V3.spark({x:h.x,u:1.2,y:h.y},8);if(!quiet)sfx.clang()}const i=MAP.obs().indexOf(h.q);if(h.q.t==='bam'&&yes(.4))bamGo(i,ang(a,b));return 1};
{const h0=hitFoe;hitFoe=function(f,dir,k){if(!p.shotHit&&clank(p,f)){say('被柱子擋住','#b2b6c4');return false}const so=p.sko||{},v=dir==='S'?so.push||.6:so.push||(p.shotHit?0:wp.push)||0,s=E.src;E.src='me';const far=f.owner!==Net.me,r=h0(f,dir,k);if(r&&far&&v>=.45)en('pu',{i:f.id,a:R2(ang(p,f)),v:R2(v)});E.src=s;return r}}
{const h0=hitPl;hitPl=function(m,dir,k,o){if(!p.shotHit&&clank(p,m))return false;return h0(m,dir,k,o)}}
{const h0=hitP;hitP=function(f){if(f.w!=='bow'&&clank(f,p)){f.whiff=true;return}const s=E.src;E.src='';foeChop(f);if(f.type==='bash'){const x=p.kx,st=p.state;h0(f);if(alive()&&p.state==='stag'&&p.kx!==x)knock(p,ang(f,p),1.15,'')}else h0(f);E.src=s}}
{const h0=hitO;hitO=function(f,o){if(clank(f,o,!near6(o))){f.whiff=true;return}const s=E.src;E.src=f.id;foeChop(f);h0(f,o);if(f.type==='bash'&&!f.whiff&&up_(o)&&o.owner===Net.me)knock(o,ang(f,o),1.15,f.id);E.src=s}}
const foeChop=f=>chop(f,f.f,1.5+Math.max(0,f.rr),.7,'',f.id);
{const a0=aoe;aoe=function(o,r,v,K){if(alive()&&dist(o,p)<r&&MAP.ray(o.x,o.y,p.x,p.y,1.3)){say('柱子替你擋下了','#a8f0ff',0,132);return}a0(o,r,v,K)}}
{const a0=aoeAll;aoeAll=function(f,r,v,c){a0(f,r,v,c);chop(f,0,r,9,'',f.id)}}
{const g0=gotHit;gotHit=function(id,q){const s=E.src;E.src=id;g0(id,q);E.src=s}}
function scene_(R,arc){const w=Math.atan2(p.y,p.x),r=Math.hypot(p.x,p.y);if(r>7&&Math.abs(wrap(p.f-w))<1){drumGo(nearA(drums(),w,.17));const b=nearA(bowls(),w,.17);if(b>=0)bowlGo(b)}
  MAP.obs().forEach((q,i)=>{if(q.t==='bam'&&Math.hypot(q.x-p.x,q.y-p.y)<R*.8+q.r&&Math.abs(wrap(Math.atan2(q.y-p.y,q.x-p.x)-p.f))<.7){q.cut=(q.cut||0)+1;V3.dust(q.x,q.y,4);sfx.wood();if(q.cut>=2){q.cut=0;bamGo(i,p.f)}}})}
{const s0=swing;swing=function(n2){const R=(wp.stab?2.15:REACH[p.type]||2.1)+wp.reach,d=p.adir,arc=ARC[d]||.9,f=p.f;s0(n2);chop(p,f,R,Math.max(.5,arc),'me','@'+Net.me);if(!n2)scene_(R,arc)}}
{const s0=sweepHit;sweepHit=function(dir,k,R,arc,o){const r=s0(dir,k,R,arc,o);chop(p,p.f,R,arc>3?9:arc,'me','@'+Net.me);return r}}
{const s0=stepProj;stepProj=function(dt){if(E.props.length)for(const q of coop.proj)if(q.own&&q.l>0)for(const o of E.props)if(Math.hypot(q.x-o.x,q.y-o.y)<.5&&q.u<1.5){q.l=.0001;smash(o,q.by?'':'me');break}s0(dt)}}

/* ---------- 每一步 ---------- */
/* 物件擋路：推開人，敵人會順著繞 */
function solveP(o){if(o.state==='leap'||o.state==='roll')return;for(const q of E.props){const R=.36+MAP.body(o)*.8,dx=o.x-q.x,dy=o.y-q.y,D=Math.hypot(dx,dy);if(D>=R)continue;if(o.state==='rush'){smash(q,'');return}const nx=D>.01?dx/D:1,ny=D>.01?dy/D:0,d=R-D;o.x=q.x+nx*R;o.y=q.y+ny*R;if(!isMe(o)){const s=o.orb||1;o.x-=ny*s*d*.9;o.y+=nx*s*d*.9}}}
function reset(){E.props=[];E.zones=[];E.toss=[];E.lat=[];E.rocks=[];E.bam=[];E.spk=[];E.cd={};E.fl.clear();E.carry.clear();E.dropT=20;E.rockT=12;E.aiT=clock+8;if(p){p.kx=p.ky=0;p.bu=0;p.held=null}}
{const s0=stepCoop;stepCoop=function(dt){const c=coop;for(const q of E.lat)q.t-=dt;for(const q of E.lat.filter(q=>q.t<=0))q.f();E.lat=E.lat.filter(q=>q.t>0);
  for(const o of locals()){knockStep(o,dt);if(Math.hypot(o.kx||0,o.ky||0)>2)o.kT=clock;burnStep(o,dt)}
  // 舉著東西的敵人死了或換人管：東西掉下來
  for(const f of c.ents.values())if(f.hk!=null&&(f.owner!==Net.me||!up_(f))){const K=f.hk;f.hk=null;if(f.owner===Net.me){const id=nid();addProp(K,f.x,f.y,id,0);en('ad',{i:id,K,x:R2(f.x),y:R2(f.y)})}}
  if(coop!==c)return;s0(dt);if(!coop)return;for(const o of locals()){solveP(o);inField(o,FIELD)}tossStep(dt);gearStep(dt);hostStep(dt);for(const[k,t]of E.fl)if(t<clock)E.fl.delete(k);for(const[k,q]of E.carry)if((q.t-=dt)<=0)E.carry.delete(k)}}
{const s0=startCoop;startCoop=function(prac){reset();s0(prac);reset();E.gone.clear();if(Net.state.host)seed(prac?3:5)}}
{const s0=phase;phase=function(ph){s0(ph);if(ph==='fight'){const keep=E.props;reset();if(Net.state.host)seed(coop.md===4?3:5);else E.props=keep}else if(ph==='rest'){E.rocks=[];E.zones=[];E.bam=[]}}}

/* ---------- 連線 ---------- */
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&d.g.w)d.g.w.e=E.props.map(q=>[q.id,q.K,R2(q.x),R2(q.y)]);return s0.call(this,d)}}
{const r0=readCoop;readCoop=function(id,raw,s){const o=r0(id,raw,s);if(coop&&raw&&s.host&&raw.w&&Array.isArray(raw.w.e)&&!Net.state.host){const L=raw.w.e.slice(0,10).filter(a=>Array.isArray(a)&&typeof a[0]==='string'&&!E.gone.has(a[0].slice(0,12))).map(a=>{const i=a[0].slice(0,12),w=E.props.find(q=>q.id===i);return w||{id:i,K:num(a[1],0,2)|0,x:num(a[2],-15,15),y:num(a[3],-15,15),b:-9,n:-9}});for(const q of E.props)if(!L.includes(q)&&clock-q.n<1)L.push(q);E.props=L}return o}}
{const e0=coopEvent;coopEvent=function(id,q){if(!q||q.k!=='en')return e0(id,q);if(!coop)return;const i=typeof q.i==='string'?q.i.slice(0,14):'',n=num(q.i,0,20)|0,x=num(q.x,-15,15),y=num(q.y,-15,15),a=num(q.a,-7,7),K=num(q.K,0,2)|0,f=coop.ents.get(i),own=f&&f.owner===Net.me&&up_(f);
  switch(q.t){
    case'pu':if(own)knock(f,a,num(q.v,0,3),id);break;
    case'cr':{const o=i===Net.me?alive()&&p:own&&f;if(o&&harm(o,num(q.d,0,20),a,{by:coop.pvp||o!==p?id:'',stag:.6,po:15})&&up_(o))knock(o,a,num(q.v,0,2),id);break}
    case'br':{if(E.gone.has(i))break;drop(i);let by=typeof q.by==='string'?q.by.slice(0,14):'';burst(K,x,y,by===Net.me?'me':by,typeof q.ex==='string'?q.ex.slice(0,40):'',i);break}
    case'ad':if(E.props.length<10)addProp(K,x,y,i);break;
    case'pk':drop(i);if(q.K!==undefined)E.carry.set(typeof q.f==='string'?q.f.slice(0,14):id,{K,t:q.f?.8:.34});break;
    case'th':hurl(K,{x,y},a,num(q.d,0,10),0,'','',i);break;
    case'bu':if(num(q.v,0,5)>0)E.fl.set(i,clock+num(q.v,0,5));else E.fl.delete(i);break;
    case'ig':{const z=E.zones.find(z=>z.id===i);if(z)light(z);break}
    case'fd':if(Net.state.host)addItem('h',0,x,y,15);break;
    case'dr':drumDo(n);break;case'fb':bowlDo(n);break;case'bf':bamDo(n,a);break;case'sp':spikeDo(n);break;case'ro':rockDo(x,y);break}}}

/* ---------- 聲音 ---------- */
Object.assign(sfx,{boom(){tone(95,28,.7,1,'sine');tone(160,35,.35,.7,'sawtooth');hiss(900,80,.7,1,.5);hiss(3000,300,.18,.6,.6)},wood(){tone(230,90,.1,.4,'square');hiss(1400,400,.13,.5,.9);hiss(800,300,.12,.3,1,'bandpass',.07)},pot(){hiss(4200,1800,.14,.45,1.4);tone(1500,700,.1,.14,'triangle')},fire(){hiss(400,1300,.55,.4,.5)},crack(){for(let i=0;i<4;i++)hiss(2600,900,.05,.4,1.4,'bandpass',i*.13);tone(300,80,.5,.2,'sawtooth',.1)}});

/* ---------- 畫面 ---------- */
if(V3&&V3.raw){let S=null,T,pool,pm=new Map(),zm=new Map(),fm=[],deb=[],sp=null,bm=new Map(),rm=new Map(),geo;
  const A=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m},me=(g,c)=>{const m=new T.Mesh(g);m.c=c;return m},bx=(w,h,d,c)=>me(new T.BoxGeometry(w,h,d),c),cy=(a,b,h,c,n=8)=>me(new T.CylinderGeometry(a,b,h,n),c);
  /* 小零件合成一個模型，一個物件只畫一次 */
  function bake(L){const P=[],N=[],C=[],I=[],col=new T.Color();let o=0;for(const m of L){m.updateMatrix();const g=m.geometry.applyMatrix4(m.matrix),q=g.attributes.position,n=g.attributes.normal;col.set(m.c);for(let i=0;i<q.count;i++){P.push(q.getX(i),q.getY(i),q.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(col.r,col.g,col.b)}for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o);o+=q.count;g.dispose()}
    const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('normal',new T.Float32BufferAttribute(N,3));e.setAttribute('color',new T.Float32BufferAttribute(C,3));e.setIndex(I);return e}
  function init(){const r=V3.raw;if(!r.scene)return false;S=r.scene;T=THREE;pool=new T.MeshLambertMaterial({vertexColors:true});const glow=new T.MeshBasicMaterial({vertexColors:true,fog:false});
    const wood='#b07a44',dk='#7a4e2c',R=Math.random;
    geo={p:[bake([bx(.62,.6,.62,wood),...[-1,1].flatMap(s=>[A(bx(.68,.1,.68,dk),0,s*.25,0),A(bx(.68,.66,.1,dk),0,0,s*.28),A(bx(.1,.66,.68,dk),s*.28,0,0)])]),
      bake([A(cy(.2,.3,.22,'#8a5a3c',9),0,.16,0),A(cy(.3,.18,.34,'#9c6844',9),0,-.12,0),A(cy(.13,.17,.1,'#7a4a32',9),0,.31,0),A(cy(.17,.17,.05,'#e8d0a0',9),0,.38,0),A(cy(.31,.31,.05,'#e8c060',9),0,.05,0)]),
      bake([cy(.27,.27,.66,'#a83a2c',10),A(cy(.31,.31,.2,'#c04a34',10),0,0,0),...[-.24,.24].map(y=>A(cy(.315,.3,.07,'#3a3440',10),0,y,0)),A(cy(.22,.22,.03,'#e0b070',10),0,.34,0),A(cy(.02,.02,.2,'#f0e0c0',4),.06,.43,0,0,0,-.4),A(bx(.2,.2,.02,'#ffd75a'),0,0,.31),A(bx(.2,.2,.02,'#ffd75a'),0,0,-.31)])],
      chip:[bake([bx(.34,.07,.12,wood)]),bake([bx(.18,.05,.16,'#9c6844')]),bake([bx(.26,.06,.16,'#a83a2c')])],
      fire:bake([[0,0,1],[.62,.1,.72],[-.5,.42,.8],[-.25,-.62,.7],[.45,.62,.55],[.3,-.45,.6],[-.75,-.15,.5]].flatMap(([x,z,s])=>[A(me(new T.ConeGeometry(.3*s,1.05*s,5),'#ff7a2a'),x,.5*s,z),A(me(new T.ConeGeometry(.17*s,.62*s,5),'#ffe070'),x+.2*s,.31*s,z+.16*s),A(me(new T.ConeGeometry(.15*s,.55*s,5),'#ffc040'),x-.2*s,.27*s,z-.16*s)])),
      flame:bake([A(me(new T.ConeGeometry(.17,.6,5),'#ff7a2a'),0,.3,0),A(me(new T.ConeGeometry(.1,.36,5),'#ffe070'),.06,.2,.08)]),
      spike:bake(Array.from({length:19},(_,i)=>{const r=i?i<7?.36:.7:0,a=i<7?i*1.047:i*.5236+.2;return A(me(new T.ConeGeometry(.06,.75,5),i%2?'#c8d0e0':'#8a94a8'),r*Math.cos(a),0,r*Math.sin(a))})),
      plate:bake([A(cy(SPR,SPR,.04,'#6a5a50',18),0,.02,0),A(cy(SPR-.09,SPR-.09,.05,'#94806a',18),0,.02,0),...Array.from({length:19},(_,i)=>{const r=i?i<7?.36:.7:0,a=i<7?i*1.047:i*.5236+.2;return A(cy(.075,.075,.06,'#241c24',6),r*Math.cos(a),.02,r*Math.sin(a))}),...[0,1,2,3].map(i=>A(bx(.22,.06,.1,'#c84a34'),(SPR-.05)*Math.cos(i*1.571),.03,(SPR-.05)*Math.sin(i*1.571),0,-i*1.571,0))]),
      bam:bake([-.3,-.1,.12,.32].flatMap((z,i)=>{const h=BL-.3+i%2*.5;return[A(cy(.06,.08,h,['#6fa03c','#8cb848','#5a8a38'][i%3],6),0,h/2,z),...[1,2,3,4].map(k=>A(cy(.09,.09,.05,'#c8d878',6),0,k*1.05+i*.1,z)),...[0,1,2].map(k=>A(bx(.75,.03,.16,k%2?'#4f8a34':'#7cb040'),(k%2?-.3:.3),h*.7+k*.4,z,0,k,.4))]})),
      rock:bake([me(new T.IcosahedronGeometry(.55,0),'#8a8694'),A(me(new T.IcosahedronGeometry(.38,0),'#a8a4b0'),.25,.2,.1)].map(m=>{const g=m.geometry;if(!g.index){g.setIndex([...Array(g.attributes.position.count).keys()])}return m})),glow};
    return true}
  const mk=(g,m=pool,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=sh;o.receiveShadow=sh;S.add(o);return o};
  E.burstFx=(K,x,y)=>{if(!S)return;for(let i=0;i<(K===2?10:7);i++){if(deb.length>36)S.remove(deb.shift().m);const m=mk(geo.chip[K],pool,false),a=rnd(0,6.28),v=rnd(1,K===2?6:3);deb.push({m,t:rnd(.9,1.5),v:[v*Math.cos(a),rnd(2,K===2?6:4),v*Math.sin(a)],r:[rnd(-9,9),rnd(-9,9)]});m.position.set(x,.5,y)}
    if(K===2){const L=[];for(let i=0;i<22;i++){const a=rnd(0,6.28),d=rnd(.15,1);L.push(A(me(new T.IcosahedronGeometry(rnd(.14,.3),0),d<.45?'#fff0a0':pick(['#ffc050','#ff9a3a','#ff6a2a','#8a3a2a'])),d*Math.cos(a),rnd(.1,1.1),d*Math.sin(a),a))};for(const q of L)q.geometry.setIndex([...Array(q.geometry.attributes.position.count).keys()]);const m=mk(bake(L),geo.glow,false);m.position.set(x,0,y);deb.push({m,t:.32,boom:.32,v:[0,0,0],r:[0,0],own:1})}};
  function sync(cm,dt){if(!S&&!init())return;const c=clock_t,on=!!coop,seen=new Set(),show=(id,K,x,u,y,ry,rx=0)=>{let m=pm.get(id);if(!m){m=mk(geo.p[K]);pm.set(id,m)}m.position.set(x,u,y);m.rotation.set(rx,ry,0);seen.add(id)};
    if(on){for(const q of E.props){const t=clock-q.b,u=t<.45?6*(1-t/.45)**1.5:0;show(q.id,q.K,q.x,(q.K?q.K===1?.3:.33:.33)+u,q.y,(q.x*3+q.y*5)%6)}
      for(const q of E.toss)show(q.id,q.K,q.x,Math.max(.1,q.u),q.y,-q.a,c*13);
      if(p.held!=null)show('hm',p.held,p.x,2.25,p.y,-p.f);for(const f of coop.ents.values())if(f.hk!=null&&up_(f))show('h'+f.id,f.hk,f.x,f.boss?2.9:2.35,f.y,-f.f);
      for(const[id,q]of E.carry){const o=coop.ents.get(id)||coop.mp.get(id);if(o)show('c'+id,q.K,o.x,2.3,o.y,-(o.f||0))}}
    for(const[id,m]of pm)if(!seen.has(id)){S.remove(m);pm.delete(id)}
    // 油和火
    const zs=new Set();if(on)for(const z of E.zones){zs.add(z);let m=zm.get(z);if(m&&m.k!==z.k){S.remove(m.a);m.a.geometry.dispose();m.a.material.dispose();if(m.b)S.remove(m.b);m=null}if(!m){const d=new T.Mesh(new T.CircleGeometry(1,14),new T.MeshBasicMaterial({color:z.k==='oil'?'#2a1c30':'#5a2418',transparent:true,opacity:z.k==='oil'?.72:.6,depthWrite:false}));d.rotation.x=-Math.PI/2;S.add(d);m={k:z.k,a:d};if(z.k==='fire'){m.b=mk(geo.fire,geo.glow,false)}else{const g=new T.Mesh(new T.CircleGeometry(.3,8),new T.MeshBasicMaterial({color:'#8a78b0',transparent:true,opacity:.55,depthWrite:false}));g.position.set(-.3,.35,.004);g.scale.set(1.3,.5,1);d.add(g)}zm.set(z,m)}
      const k=Math.min(1,(clock-z.b)*6+.2)*Math.min(1,z.t*1.5+.1);m.a.position.set(z.x,.014,z.y);m.a.scale.setScalar(z.r*k);if(m.b){m.b.position.set(z.x,0,z.y);m.b.scale.set(z.r*k,(1+.22*Math.sin(c*19+z.x*9))*k,z.r*k);m.b.rotation.y=Math.floor(c*7)*1.3;if(Math.random()<dt*9)V3.spark({x:z.x+rnd(-.8,.8),u:.6,y:z.y+rnd(-.8,.8)},1,.35)}}
    for(const[z,m]of zm)if(!zs.has(z)){S.remove(m.a);m.a.geometry.dispose();m.a.material.dispose();if(m.b)S.remove(m.b);zm.delete(z)}
    // 身上的火
    let n=0;if(on)for(const[id]of E.fl){const o=id===Net.me?p:coop.ents.get(id)||coop.mp.get(id);if(!o||o.state==='dead')continue;for(let i=0;i<3;i++){const m=fm[n]||(fm[n]=mk(geo.flame,geo.glow,false));n++;m.visible=true;const a=i*2.1+c*2,h=(o.hh||1);m.position.set(o.x+.26*Math.cos(a),(.35+i*.42)*h,o.y+.26*Math.sin(a));m.scale.setScalar(.8+.35*Math.sin(c*21+i*2))}}for(;n<fm.length;n++)fm[n].visible=false;
    // 地刺
    const ar=bgk==='r'&&on;if(ar&&!sp)sp=SPIKE.map(s=>{const a=mk(geo.plate),b=mk(geo.spike);a.castShadow=false;a.position.set(s.x,0,s.y);b.position.set(s.x,-.5,s.y);return[a,b]});if(sp)sp.forEach(([a,b],i)=>{const e=E.spk[i],t=e?e.t:9;a.visible=ar;b.visible=ar&&!!e;b.position.y=t<.55?-.34+.03*Math.sin(t*70):t<.62?.34:t<1.4?.36:Math.max(-.5,.36-(t-1.4)*3)});
    // 倒下的竹子
    const bs=new Set(on&&bgk==='j'?E.bam:[]);for(const b of bs){let m=bm.get(b);if(!m){m=mk(geo.bam);m.rotation.order='YXZ';bm.set(b,m)}const k=Math.min(1,b.t/BT),d=k*k*k*1.5+(b.t<BT?.03*Math.sin(b.t*40):0);m.position.set(b.q.x+.3*Math.cos(b.a),.1-Math.max(0,b.t-3.2)*1.2,b.q.y+.3*Math.sin(b.a));m.rotation.set(0,-b.a,-d)}for(const[b,m]of bm)if(!bs.has(b)){S.remove(m);bm.delete(b)}
    // 投石
    const rs=new Set(on?E.rocks:[]);for(const r of rs){let m=rm.get(r);if(!m){m=mk(geo.rock);rm.set(r,m)}const k=Math.min(1,r.t/1.5),v=Math.max(0,1-(r.t-2.1)*2);m.position.set(r.x*(1+(1-k)*1.6)+0,.35+14*(1-k)*(k+.35)-(1-Math.min(1,v)),r.y*(1+(1-k)*1.6));m.rotation.set(k*6,k*4,0);m.visible=r.t>.35;
      if(r.t<1.5)(cm.rings||(cm.rings=[])).push(['rk'+r.x+r.y,r.x,r.y,1.35,'#ff5a2a'],['rl'+r.x+r.y,r.x,r.y,.1+1.2*k,'#ffb04a'])}for(const[r,m]of rm)if(!rs.has(r)){S.remove(m);rm.delete(r)}
    if(on&&cm.rings){SPIKE.forEach((s,i)=>{if(ar&&E.spk[i]&&E.spk[i].t<.55)cm.rings.push(['sk'+i,s.x,s.y,SPR+.05,'#ff5a2a'])});for(const b of E.bam)if(!b.h)for(let i=1;i<5;i++)cm.rings.push(['bm'+b.q.x+i,b.q.x+Math.cos(b.a)*i*1.25,b.q.y+Math.sin(b.a)*i*1.25,.62,'#ffb04a']);const q=alive()&&scene==='fight'&&nearP();if(q)cm.rings.push(['px',q.x,q.y,.5,'#ffffff',1])}
    for(let i=deb.length;i--;){const d=deb[i],m=d.m;d.t-=dt;if(d.t<=0||!on){S.remove(m);if(d.own)m.geometry.dispose();deb.splice(i,1);continue}if(d.boom){const k=1-d.t/d.boom;m.scale.setScalar((.5+1.3*Math.sqrt(k))*(k>.6?(1-k)/.4+.01:1));continue}d.v[1]-=11*dt;m.position.x+=d.v[0]*dt;m.position.y=Math.max(.05,m.position.y+d.v[1]*dt);m.position.z+=d.v[2]*dt;if(m.position.y<=.05){d.v[0]*=.8;d.v[2]*=.8;d.v[1]*=-.3}else{m.rotation.x+=d.r[0]*dt;m.rotation.z+=d.r[1]*dt}}}
  const r0=V3.render;V3.render=function(L,cm,dt){sync(cm,dt);return r0(L,cm,dt)}}
/* 提示：旁邊有東西能丟就寫出來，否則顯示肩撞 */
const h0=hud;hud=function(){h0();if(!coop||scene!=='fight'||endT||!alive()||wheel)return;const q=nearP(),cd=p.cd.shov||0,x=296,Y=H-60;panel(x,Y,84,17,.8);const no=!q&&(cd>0||p.st<10);rect(x+1,Y+1,15,15,no?'#3a3252':q?'#ffffff':GOLD);text('X',x+8,Y+2,no?STEEL:INK,1,1,'');text(q?'丟'+PN[q.K]:cd>0?'肩撞 '+Math.ceil(cd):'肩撞',x+20,Y+1,no?'#8d86a6':q?GOLD:PAPER)};
/* 每張地圖的提示：第一次進到這張圖時說一次 */
const TIP={s:'把人打向場邊的戰鼓，鼓聲會震倒旁邊的人',k:'城外在投石，看到紅圈快走開',v:'場邊的火盆打得翻，把人撞進去',j:'竹叢砍兩刀就會倒，壓到的人都會受傷',n:'中間是冰面，被撞到會滑很遠',r:'地上有刺板，踩到就會彈出來，把人推上去'},told=new Set();
{const p1=phase;phase=function(ph){p1(ph);if(ph==='fight'&&!coop.prac&&!told.has(bgk)){told.add(bgk);const k=bgk;E.lat.push({t:2.2,f:()=>say(TIP[k]||'','#a8f0ff',0,120)})}}}
return{E,knock,hurl,smash,use,harm,ignite,addProp,zone,slip,nearP,spikeGo,bamGo,drumGo,bowlGo,rockDo,SPIKE,backed}})();
