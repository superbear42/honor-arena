/* ================= 爬塔 BOSS 的場地機制 =================
   接在 tower-scene.js 後面。每個 BOSS 除了原本的招式，還會改變場地：
   10 裂山巨熊＝落石（引牠站進圈裡會砸到牠）、20 影丸＝煙遁和分身、30 將軍＝槍陣和盾陣、40 狂王＝火圈縮小、50 塔主＝前面的都會。
   場地招都不能擋，所以照規則用紫色：先有紫圈或紫線、警告聲，再落下；翻滾可以躲。
   由負責 BOSS 的那台電腦決定時機，用事件 tb 告訴大家；傷害每人算自己和自己負責的敵人。火圈大小由 BOSS 的階段決定，不用另外傳。 */
const TBX=(()=>{
const on=RUN.on;
Object.assign(TBOSS[10],{tip:'紫圈會落石，引牠自己站進去'});Object.assign(TBOSS[20],{tip:'分身一碰就散，別被騙了'});Object.assign(TBOSS[30],{tip:'嘍囉在，他就有盾陣，先清旁邊'});Object.assign(TBOSS[40],{tip:'火圈會越縮越小，別被推出去'});Object.assign(TBOSS[50],{tip:'落石、分身、槍陣、火圈，他都會'});
/* 招式：c 圓圈、l 直線。r 半徑或半寬，t 預警秒數，dm 傷害 */
const KIND={rock:{r:1.75,t:1.45,dm:15,c:'#ff9a5a'},smok:{r:1.7,t:1,dm:13,c:'#c0c8e0'},lanc:{r:.75,t:1.5,dm:16,c:'#ffe9b0',line:1}},KS=Object.keys(KIND);
let Z=[],rad=0,out=0;
const bossOf=()=>on()&&coop.ph==='fight'&&TBOSS[coop.wave]?upFoes().find(f=>f.boss&&f.id[0]==='e'&&f.id.endsWith('w'+coop.wave)):null;
const clones=()=>upFoes().filter(f=>f.cln),guards=f=>upFoes().filter(o=>o!==f&&!o.cln);
const walled=f=>on()&&f.boss&&coop.wave===30&&f.ph>=1&&guards(f).length>0;
const inside=(z,o,e=0)=>{if(!KIND[z.k].line)return dist(z,o)<z.r+e;const dx=o.x-z.x,dy=o.y-z.y;return Math.abs(-dx*Math.sin(z.a)+dy*Math.cos(z.a))<z.r+e};
function put(L){for(const[k,x,y,a,late]of L){if(!KIND[k]||Z.length>13)continue;const K=KIND[k];Z.push({k,x,y,a:a||0,r:K.r,t:K.t+(late||0),T:K.t+(late||0)})}if(L.length&&alive()){sfx.warn();if(Z.some(z=>inside(z,p,.6)))say('快躲開！',PURP,0,120)}}
function cast(L){L=L.map(([k,x,y,a=0,l=0])=>[k,R2(clamp(x,-FIELD,FIELD)),R2(clamp(y,-FIELD,FIELD)),R2(a),R2(l)]);Net.send({k:'tb',z:L.map(([k,...q])=>[KS.indexOf(k),...q])});put(L)}
{const e0=coopEvent;coopEvent=function(id,q){if(!q||q.k!=='tb')return e0(id,q);if(!on()||!Array.isArray(q.z))return;put(q.z.slice(0,8).filter(Array.isArray).map(z=>[KS[num(z[0],0,KS.length-1)|0],num(z[1],-15,15),num(z[2],-15,15),num(z[3],-7,7),num(z[4],0,2)]))}}
function hit(z){const K=KIND[z.k],up=1+coop.wave*.006;
  if(K.line){for(let i=-4;i<=4;i++){const x=z.x+i*2.4*Math.cos(z.a),y=z.y+i*2.4*Math.sin(z.a);if(Math.hypot(x,y)<FIELD+.5){V3.dust(x,y,4,1);V3.star3({x,u:.8,y},.5,.12)}}sfx.thrust();sfx.quake()}
  else{V3.shock(z.x,z.y,z.r+.2,K.c);V3.dust(z.x,z.y,14,1.6);z.k==='smok'?(V3.smoke(z.x,z.y,.6),sfx.eswing()):sfx.quake()}
  if(alive()&&dist(z,p)<6)shake=Math.max(shake,4);
  if(alive()&&inside(z,p))ENV.harm(p,K.dm*up,K.line?z.a:ang(z,p),{stag:.45});
  for(const f of upAll()){if(f.owner!==Net.me||f.cln||!inside(z,f,.1))continue;if(f.boss){if(z.k==='rock'&&coop.wave===10){poise(f,60);f.flash=.1;say('砸中牠了！',GOLD,0,30)}continue}ENV.harm(f,(f.ally?6:14)*RUN.scale(),ang(z,f),{stag:.7,po:f.ally?0:30})}}

/* ---------- 分身：一碰就散，打人很輕。名字由編號決定 ---------- */
{const m0=mkFoe;mkFoe=function(kind,id,x,y){const f=m0(kind,id,x,y);if(on()&&/^q\w+w\d+$/.test(id)){const B=TBOSS[coop.wave];f.cln=1;f.nm=B?B.nm.split(' ').pop():f.nm;f.hp=f.max=f.vis=2;f.w=B&&B.w||f.w;for(const k in f.arm)f.arm[k]=0;f.m={...f.m,dmg:f.m.dmg*.35,def:0,perf:0,cool:[1.2,2.4]}}return f}}
{const l0=loot;loot=function(f){if(!f.cln)return l0(f)}}
function split(f,n){V3.smoke(f.x,f.y,.8);sfx.gong();const a0=rnd(0,6.28),T=spots_();for(let i=0;i<n;i++){const m=T[i%T.length]||f,a=a0+i*6.28/n,o=mkFoe('n','q'+(Math.random()*1e5|0).toString(36)+'w'+coop.wave,clamp(m.x+3*Math.cos(a),-7,7),clamp(m.y+3*Math.sin(a),-7,7));o.f=ang(o,m);o.cool=rnd(.8,1.6);coop.ents.set(o.id,o);V3.smoke(o.x,o.y,.6);if(m.id&&m!==f)give(o,m.id)}say('分身！有兩個是假的',PURP,0,120);sendCoop()}
const spots_=()=>[...(alive()?[{x:p.x,y:p.y}]:[]),...mates().filter(m=>m.st!=='dead').map(m=>({id:m.id,x:(coop.mp.get(m.id)||m).x,y:(coop.mp.get(m.id)||m).y}))];

/* ---------- 每個 BOSS 的節奏。q 是玩家位置；回傳下一次要等幾秒 ---------- */
const near=(m,r)=>{const a=rnd(0,6.28),d=rnd(0,r);return[m.x+d*Math.cos(a),m.y+d*Math.sin(a)]};
const rocks=(S,n=1)=>cast(S.flatMap(m=>[...Array(n)].map((_,i)=>['rock',...near(m,i?3.2:.5),0,i*.35])));
function lances(S,n){const m=pick(S),a=rnd(0,3.14),c=Math.cos(a+1.571),s=Math.sin(a+1.571);cast([...Array(n)].map((_,i)=>{const d=(i-(n-1)/2)*2.7;return['lanc',m.x+d*c,m.y+d*s,a,i*.18]}))}
function vanish(f,S){const m=pick(S),q=[...near(m,.3)];cast([['smok',q[0],q[1]]]);f.jmp={x:q[0],y:q[1],t:KIND.smok.t};V3.smoke(f.x,f.y,.8)}
const ACT={
  10:(f,S)=>{if(!f.ph)return 1;rocks(S,f.ph>1?3:2);return f.ph>1?6.5:8},
  20:(f,S)=>{if(f.ph&&!clones().length&&!(f.spT>clock)){f.spT=clock+20;split(f,S.length>1?3:2);return 5}vanish(f,S);return f.ph>1?6:8.5},
  30:(f,S)=>{lances(S,3+f.ph);return f.ph>1?6:8},
  40:(f,S)=>{if(!f.ph)return 1;rocks(S,1);return 7},
  50:(f,S)=>{const r=Math.random();if(!f.ph){rocks(S,2);return 7.5}if(!clones().length&&!(f.spT>clock)){f.spT=clock+26;split(f,2);return 4.5}r<.4?lances(S,3+f.ph):r<.75?rocks(S,2):vanish(f,S);return f.ph>1?5:6.5}};
/* 火圈：40 層和 50 層，跟著 BOSS 的階段縮小 */
const ringTo=f=>f&&f.ph?(coop.wave===40?[0,.74,.55][f.ph]:coop.wave===50&&f.ph>1?.66:0)*FIELD:0;
{const s0=stepCoop;stepCoop=function(dt){const c=coop;s0(dt);if(coop!==c||!on())return;if(c.ph!=='fight'||c.over){Z=[];rad=0;return}
  for(const z of Z)z.t-=dt;for(const z of Z)if(z.t<=0)hit(z);Z=Z.filter(z=>z.t>0);const f=bossOf(),to=ringTo(f);
  if(to){if(!rad){rad=FIELD;say('火圈縮小了！',PURP,0,120);sfx.fire()}rad=Math.max(to,rad-.7*dt)}else rad=0;
  if(rad&&alive()&&c.inv<=0&&Math.hypot(p.x,p.y)>rad+.15){p.hp-=6*dt;c.hurt=Math.max(c.hurt||0,.4);if((out-=dt)<=0){out=1.4;say('快回到圈內','#ff5a3a',0,120);sfx.warn()}if(p.hp<=0)downMe()}
  if(!f||f.owner!==Net.me)return;
  if(f.wl&&!walled(f)&&f.ph){f.wl=0;poise(f,110);say('盾陣破了！',GOLD,0,120);sfx.brk()}else if(!f.wl&&walled(f)){f.wl=1;say('盾陣！先清掉旁邊的人',PURP,0,120)}
  if(f.jmp&&(f.jmp.t-=dt)<=0){const j=f.jmp;f.jmp=null;if(!(f.brk>0)&&f.state!=='stag'){V3.smoke(f.x,f.y,.7);const o={x:j.x,y:j.y,K:f.K};MAP.solve(o);inField(o,FIELD);f.x=o.x;f.y=o.y;set(f,'recover',.45);f.cool=Math.min(f.cool,.6)}}
  if(f.brk>0||f.state==='stag'||f.state==='roar')return;f.zt=(f.zt??5)-dt;if(f.zt<=0){const S=spots_();f.zt=S.length?ACT[coop.wave](f,S):2}}}
/* 盾陣：旁邊還有嘍囉時，傷害減半 */
{const q0=partE;partE=function(f,k,dm,quiet,sv){return q0(f,k,walled(f)?dm*.5:dm,quiet,sv)}}
{const d0=foeDown;foeDown=function(f){d0(f);if(!on()||!f.boss||!TBOSS[coop.wave])return;Z=[];for(const o of mine())if(o.cln)later_(o)}}
const later_=o=>{o.mine=-99;V3.smoke(o.x,o.y,.5);killFoe(o)};

/* ---------- 畫面 ---------- */
{const h0=hud;hud=function(){h0();if(!on()||scene!=='fight'||endT)return;const f=bossOf();if(f&&walled(f)){const q=at(f,f.hg);if(q.x>6&&q.x<W-6)text('盾陣',q.x,clamp(q.y,40,H-60)-24,PURP,1,1)}}}
if(V3&&V3.raw){let S0,G;const P=[],r0=V3.render;V3.render=function(L,cm,dt){const S=V3.raw.scene;if(S&&cm){cm.rings=cm.rings||[];if(S!==S0){S0=S;P.length=0;G=G||new THREE.PlaneGeometry(1,1)}
    const A=on()?Z.filter(z=>KIND[z.k].line):[];while(P.length<Math.min(8,A.length)){const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:PURP,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.rotation.order='YXZ';S.add(m);P.push(m)}
    P.forEach((m,i)=>{const z=A[i];m.visible=!!z;if(z){m.position.set(z.x,.03,z.y);m.rotation.set(-Math.PI/2,-z.a,0);m.scale.set(30,z.r*2,1);m.material.opacity=.18+.45*(1-z.t/z.T)}});
    if(on()){Z.forEach((z,i)=>{if(KIND[z.k].line)return;cm.rings.push(['ba'+i,z.x,z.y,z.r,(z.t*8|0)%2?'#ffffff':PURP]);cm.rings.push(['bb'+i,z.x,z.y,Math.max(.1,z.r*(1-z.t/z.T)),PURP])});
      if(rad){cm.rings.push(['bfr',0,0,rad+.25,(clock*6|0)%2?'#ff6a2a':'#ffb04a']);cm.rings.push(['bfq',0,0,rad+.7,'#ff3a1a'])}}}
  return r0(L,cm,dt)}}
return{KIND,ACT,cast,put,split,clones,walled,bossOf,get Z(){return Z},get rad(){return rad}}})();
window.towerBoss=TBX;
