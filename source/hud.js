/* ================= 鏡頭與戰鬥介面 ================= */
const INK='#0e0a10',PAPER='#f4e6c8',GOLD='#ffcf5a',RED='#ff4a32',JADE='#7fdc92',STEEL='#b3b0b8',PURP='#c77dff';
/* 戰鬥介面專用色：漆面、凸起的漆面、木頭、黃銅、朱漆、沒點亮的燈籠 */
const HU={lac:'#1d1418',lac2:'#33222a',wood:'#6b4128',brass:'#b98a45',red:'#cf3f2c',off:'#4a3a3e',lit:'#ff8a3a'};
let cam3={x:0,y:0,h:2,tx:1,ty:0,th:1,fov:58};
function camera(dt){const c=coop,L=L_(),k=Math.min(1,dt*5.5);
  if(c.over){c.oa=(c.oa??c.cy+Math.PI)+dt*.22;const a=c.oa,o=c.cam||{};Object.assign(o,{x:o.x+(p.x+3.3*Math.cos(a)-o.x)*k*.4,y:o.y+(p.y+3.3*Math.sin(a)-o.y)*k*.4,h:o.h+(1.5-o.h)*k*.4,tx:o.tx+(p.x-.9*Math.sin(a)-o.tx)*k*.4,ty:o.ty+(p.y+.9*Math.cos(a)-o.ty)*k*.4});Object.assign(cam3,o,{th:1,fov:50});return}
  if(L&&alive()&&p.state!=='emote')c.cy=wrap(c.cy+wrap(ang(p,L)-c.cy)*k);
  const em=p.state==='emote',near=upFoes().filter(f=>dist(f,p)<4.2).length;c.cd+=((em?2.7:near>1?4.15:3.55)+(p.run?.35:0)-c.cd)*Math.min(1,dt*3);
  // 做動作時鏡頭繞到側前方，看得到臉
  c.eo=(c.eo||0)+((em&&!near?2.8:0)-(c.eo||0))*Math.min(1,dt*3.2);const cy=c.cy+c.eo;
  // 貼近對手時鏡頭往旁邊讓、抬高一點，自己的背才不會把他的起手動作擋住
  const T_=L||softT(),nr=T_&&!em?clamp((4.6-dist(T_,p))/2.2,0,1):0;c.nr=(c.nr||0)+(nr-(c.nr||0))*Math.min(1,dt*3.5);
  const fx=Math.cos(cy),fy=Math.sin(cy),s0=L?1.4:.8,s=c.sh=(c.sh||.8)+((s0+(2.3-s0)*c.nr)*(1-Math.min(1,c.eo/2))-(c.sh||.8))*Math.min(1,dt*4),q=1-.35*Math.abs(c.cp);let x=p.x-fx*c.cd*q-fy*s,y=p.y-fy*c.cd*q+fx*s,h=(L?2.5:2.15+.35*c.nr)-c.eo*.3+c.cp*2.2;
  const R=Math.hypot(x,y);const B=FIELD+.5;if(R>B){x*=B/R;y*=B/R;h+=Math.min(1.3,(R-B)*.55)}
  const w=(L?.35:.8)*(1-.6*c.nr),e=1-c.eo/2.8,tx=p.x+(fx*2.4-fy*s*w)*e,ty=p.y+(fy*2.4+fx*s*w)*e,z=Math.min(1,dt*(c.eo>.05?9:16)),o=c.cam;if(!o)c.cam={x,y,h,tx,ty};else{o.x+=(x-o.x)*z;o.y+=(y-o.y)*z;o.h+=(h-o.h)*z;o.tx+=(tx-o.tx)*z;o.ty+=(ty-o.ty)*z}
  Object.assign(cam3,c.cam,{th:1.12-c.cp*.6,fov:p.run?64:58})}
/* 敵人站在鏡頭和自己中間：畫成半透明，看得到自己 */
function inWay(f){if(f.state==='dead'||!alive())return false;const dx=p.x-cam3.x,dy=p.y-cam3.y,D=Math.hypot(dx,dy)||1,ex=f.x-cam3.x,ey=f.y-cam3.y,t=(ex*dx+ey*dy)/D;return t>0&&t<D-.55&&Math.abs(ex*dy-ey*dx)/D<(f.K==='g'||f.boss?.95:.65)}
const NOINJ={h:0,l:0,r:0,tl:0,tr:0,b:0};
const emN=i=>EMO[i]?EMO[i][0]:'cheer';
function world(dt){const c=coop,A=[],st=s=>s==='dodge'?'hop':s==='cast'?'wind':s;camera(dt);
  A.push({id:'me',cs:p.state==='cast'?p.skid:'',K:Net.state.char,x:p.x,y:p.y,f:p.f,st:p.state==='recover'&&p.rip>0?'ready':st(p.state),w:p.w,suit:p.ak,arm:apArm(p.ap/p.apm),cut:p.cut,rage:p.rage>0,ad:p.state==='cast'?'UR':p.state==='skill'?p.skid:p.state==='emote'?emN(p.em):p.state==='ready'||p.state==='block'||(p.state==='recover'&&p.rip>0)?p.dir:p.adir,fi:p.fi|0,t:p.t,dur:p.dur,mir:1,knee:1,flash:alive()||p.t<.12?p.flash:0,tired:p.st<15,gh:p.hid>0});if(p.hid>0&&Math.random()<dt*3)V3.smoke(p.x,p.y,.3);if(p.eye>0&&Math.random()<dt*8)V3.dust(p.x,p.y,1,.8);
  for(const m of mates()){let v=c.mp.get(m.id);if(!v)c.mp.set(m.id,v={x:m.x,y:m.y,f:m.f,s:m.st,t:0});if(v.s!==m.st||(m.st==='emote'&&m.t+.4<v.lt)){v.s=m.st;v.t=0;if(m.st==='dodge'&&!m.hd)V3.dust(m.x,m.y,6);if(m.st==='cast'&&!m.hd){V3.star3({x:v.x,u:1.75,y:v.y},1,.25);if(c.pvp&&near6(v))sfx.warn()}}v.po=m.po;v.brk=m.po<0?1:0;if(!!v.hd!==!!m.hd){v.hd=m.hd;V3.smoke(m.x,m.y,m.hd?1:.6)}v.lt=m.t;v.t+=dt;const k=Math.min(1,dt*11);v.x+=(m.x-v.x)*k;v.y+=(m.y-v.y)*k;v.f=wrap(v.f+wrap(m.f-v.f)*k);v.m=m;
    {const ar=apArm(m.ap);if(v.ar&&v.ak===m.ak)for(const q in ar)if(v.ar[q]&&!ar[q])V3.dropGear(m.id,q);v.ar=ar;v.ak=m.ak;Object.assign(v,{id:m.id,pl:1,state:m.st,adir:m.ad,hp:m.hp,max:100,vis:(v.vis||100)+(m.hp-(v.vis||100))*Math.min(1,dt*4),st:100,nm:m.name,K:m.char,inj:NOINJ,arm:null})}
    if(m.ct&&!v.ct&&CUTS.some(k=>m.ct===CB[k]))V3.sever(m.id,CUTS.find(k=>m.ct===CB[k]));v.ct=m.ct;
    if(!m.hd)A.push({id:m.id,cs:m.st==='cast'?SKID[m.em]:'',cut:m.ct,K:m.char,x:v.x,y:v.y,f:v.f,st:st(m.st),hv:isUnb(v),ad:m.st==='cast'?'UR':m.st==='skill'?SKID[m.em]||'step':m.st==='emote'?emN(m.em):m.ad,w:m.w,suit:m.ak,arm:v.ar,fi:m.fi,rage:m.rg,t:v.t,dur:m.st==='roll'?.58:.3,mir:1,knee:1,hide:Math.hypot(v.x-cam3.x,v.y-cam3.y)<1})}
  for(const id of c.mp.keys())if(!Net.peers.has(id))c.mp.delete(id);
  for(const f of c.ents.values()){const e=f.state==='emote',stt=f.state==='ready'&&(f.gw||f.K==='k'&&f.owner!==Net.me&&dist(f,p)<5)&&f.w==='sns'?'guard':f.state;A.push({id:f.id,sk:f.state==='dead'?clamp((f.t-2.3)/.85,0,1):0,K:f.K,va:f.va,ally:f.ally,look:f.look||f.sp_,w:f.w,boss:f.boss,x:f.x,y:f.y,f:f.f,st:stt,ad:e?emN(f.em):f.state==='ready'||f.state==='block'?f.guard:f.adir,t:f.t,dur:f.dur,mir:-1,arm:f.arm,cut:f.cut,noSh:f.noSh,lf:f.lf,flash:f.flash,foe:1,hv:isUnb(f),rage:f.rage,tired:f.st<20,gh:inWay(f),hide:Math.hypot(f.x-cam3.x,f.y-cam3.y)<(f.K==='g'?2:f.boss?1.5:1.15)})}
  // 不能擋的招：出招瞬間提醒一次。看不到的方向用文字講明，隊友被瞄準的不吵
  {const S0=c.ubS||(c.ubS=new Map()),now=[...upFoes(),...(c.pvp?[...c.mp.values()].filter(v=>v.m&&!v.m.hd&&v.m.st!=='dead'):[])].filter(o=>isUnb(o)&&dist(o,p)<7);for(const o of now)if(!S0.has(o)){if(alive()&&!c.over&&!o.vs){const r=wrap(ang(p,o)-c.cy);if(o.pl||!o.hv)sfx.warn();if(Math.abs(r)>.95&&(o.pl||o.owner===Net.me||dist(o,p)<4))say((Math.abs(r)>2.3?'背後':r<0?'左邊':'右邊')+'有擋不住的招，快閃','#d89aff',0,132)}S0.set(o,1)}for(const o of S0.keys())if(!now.includes(o))S0.delete(o)}
  const R=cam3.rings=[],L=L_();if(!c.over){for(const o of c.ubS.keys())R.push(['ub'+(o.id||o.m.id),o.x,o.y,(o.boss?1.1:.78)+.08*Math.sin(clock*22),PURP]);for(const z of c.fields)R.push(['fd'+z.x,z.x,z.y,z.r,'#ffd75a']);if(p.shU>clock&&!c.over)R.push(['sh',p.x,p.y,.72,'#a8f0ff']);if(p.holy>0)R.push(['ho',p.x,p.y,.62,GOLD]);if(p.eye>0)R.push(['ey',p.x,p.y,.7,'#a8d0ff']);if(p.hid>0)R.push(['hi',p.x,p.y,.66,'#8d8aa4']);if(p.du){const d=c.ents.get(p.du.id);if(d&&d.state!=='dead')R.push(['du',d.x,d.y,1,'#ff7a3a',1])}for(const f of c.ents.values())if(f.ally&&f.state!=='dead')R.push(['al'+f.id,f.x,f.y,.5,JADE]);if(p.state==='roll'&&ghost())R.push(['inv',p.x,p.y,.6,'#a8f0ff']);if(L)R.push(['lock',L.x,L.y,L.boss?.8:.6,GOLD,1]);for(const v of c.mp.values())if(v.m&&!v.m.hd)R.push(['m'+v.m.id,v.x,v.y,.5,v.m.st==='dead'?'#ff8a5a':c.pvp?RED:JADE]);if(c.pvp){const z=zoneR();if(z<ZR-.05){R.push(['zone',0,0,z,'#ff5a2a']);R.push(['zone2',0,0,z*1.035,'#ffb04a'])}}for(const f of c.ents.values())if(f.hv&&f.state==='spin')R.push(['z'+f.id,f.x,f.y,(f.an?3.2:3.1)*Math.min(1,.3+f.t/f.dur*.7),PURP]);else if(f.state==='leap'&&f.owner===Net.me)R.push(['z'+f.id,f.gx,f.gy,f.K==='g'?2:1.3,PURP]);else if(f.state==='scrape')for(let i=1;i<6;i++)R.push(['z'+f.id+i,f.x+Math.cos(f.f)*i*1.1,f.y+Math.sin(f.f)*i*1.1,.32,PURP])}
  cam3.items=c.items;cam3.proj=c.proj;cam3.sk=calm?0:shake*SET.shake/100;cam3.hurt=(c.hurt||0)+(p.hp<30&&alive()?.35+.15*Math.sin(clock*5):0);cam3.grey=alive()||c.over?0:.85;cam3.hype=c.hype+(c.over?1:0);
  if(!V3.render(A,cam3,dt)){noGL();return false}return true}
function noGL(){rect(0,0,W,H,'#140e22');text('這個瀏覽器沒有開啟 3D 繪圖',W/2,H/2-14,RED,1,1);text('請改用 Chrome 或 Edge，並開啟硬體加速',W/2,H/2+6,PAPER,1,1)}
/* ---------- 小圖示 ---------- */
function bits_(rows,x,y,cl,k=1){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(cl[r[i]])rect(x+i*k,y+j*k,k,k,cl[r[i]])})}
const IC={alert:[['..##..','..##..','..##..','..##..','......','..##..'],GOLD],anger:[['.#..#.','##..##','......','......','##..##','.#..#.'],RED],sweat:[['...#..','..##..','.####.','.####.','.####.','..##..'],'#8ad4ff'],laugh:[['#....#','.#..#.','......','######','#....#','.####.'],GOLD],heavy:[['#....#','.#..#.','..##..','..##..','.#..#.','#....#'],PURP],mark:[['#####.','######','#####.','#.....','#.....','#.....'],'#ff9a5a']};
function bubble(x,y,k){const I=IC[k];if(!I)return;x|=0;y|=0;poly([[x-9,y-18],[x+9,y-18],[x+9,y-3],[x+3,y-3],[x,y+2],[x-3,y-3],[x-9,y-3]],INK);poly([[x-7,y-16],[x+7,y-16],[x+7,y-5],[x-7,y-5]],'#2a2140');bits_(I[0],x-6,y-17,{'#':I[1]},2)}
/* 來刀方向的箭頭 */
const RP={U:[0,-1],UL:[-.9,-.42],UR:[.9,-.42],DL:[-.66,.75],DR:[.66,.75]};
function mark(x,y,dir,c,k){if(dir==='T'||dir==='S'){star(x,y,9*k,4,INK,0,.45);star(x,y,7*k,4,c,0,.45);return}const[a,b]=RP[dir],P=q=>[[x-a*q,y-b*q],[x+a*q-b*q*.9,y+b*q+a*q*.9],[x+a*q*.35,y+b*q*.35],[x+a*q+b*q*.9,y+b*q-a*q*.9]];poly(P(10*k),INK);poly(P(7*k),c)}
/* 刀身形的長條：右端斜切像刀尖，two=1 時兩端都斜切 */
function blade(x,y,w,h,f,v,c1,c2,cap=1,two=0){x|=0;y|=0;w|=0;const q=Math.round(w*clamp(f,0,1)),t=Math.round(w*clamp(v||0,0,1));
  for(let j=-1;j<=h;j++){const a=two?Math.max(0,j):0;rect(x+a-1,y+j,w-Math.max(0,j)-a+2,1,INK)}
  for(let j=0;j<h;j++){const a=two?j:0,e=w-j,R=(n,c)=>{const b=Math.min(n,e);if(b>a)rect(x+a,y+j,b-a,1,c)};R(w,HU.lac2);if(t>q)R(t,PAPER);R(q,j<h*.3?c2:c1);if(cap<1)for(let i=Math.max(a,Math.round(w*cap));i<e;i+=3)rect(x+i,y+j,1,1,'#7a2030')}}
function hbar(x,y,w,h,f,v,c1,c2,cap=1){if(h>=5)return blade(x,y,w,h,f,v,c1,c2,cap,1);rect(x-1,y-1,w+2,h+2,INK);rect(x,y,w,h,HU.lac2);if(v>f)rect(x,y,w*clamp(v,0,1),h,PAPER);const q=Math.round(w*clamp(f,0,1));rect(x,y,q,h,c1);rect(x,y,q,Math.max(1,h>>2),c2);if(cap<1)for(let i=Math.round(w*cap);i<w;i+=3)rect(x+i,y,1,h,'#5a1a2c')}
/* 小燈籠：鬥志、波數都用它。x 是中心，q 是點亮多少 */
function lantern(x,y,q,c=HU.lit,hot='#ffe9a8'){x|=0;y|=0;rect(x-3,y-1,7,13,INK);rect(x-4,y+1,9,9,INK);rect(x-2,y,5,1,HU.brass);rect(x-2,y+10,5,1,HU.brass);rect(x-3,y+2,7,7,HU.off);rect(x-2,y+1,5,9,HU.off);
  if(q>=1){rect(x-3,y+2,7,7,c);rect(x-2,y+1,5,9,c);rect(x-1,y+3,3,5,hot)}else if(q>0){const n=Math.max(1,Math.round(7*q));rect(x-3,y+9-n,7,n,'#a0522e')}
  for(const j of[3,6])rect(x-3,y+j,7,1,q>=1?'#c9582a':INK)}
/* 職業印章：朱漆方塊、銅邊、一個字 */
function seal(x,y,s,t,c=HU.red,k=1){rect(x+1,y,s-2,s,INK);rect(x,y+1,s,s-2,INK);rect(x+2,y+1,s-4,s-2,HU.brass);rect(x+1,y+2,s-2,s-4,HU.brass);rect(x+2,y+2,s-4,s-4,c);if(t)text(t,x+s/2,y+(s-12*k)/2-k,PAPER,k,1)}
function panel(x,y,w,h,a=.72){g.globalAlpha=a;rect(x+2,y,w-4,h,INK);rect(x,y+2,2,h-4,INK);rect(x+w-2,y+2,2,h-4,INK);g.globalAlpha=1}
/* 架勢條：從中間往兩邊長，滿了就破勢 */
function poBar(x,y,w,f,h=2){if(f.brk>0){if(h===3||h===5){if((clock*9|0)%2)rect(x-w/2,y,w,h,GOLD);return}if(f===p||f===L_()||f===VS.foe)return;text('破勢',x,y-19,(clock*9|0)%2?GOLD:'#ff6a4a',1,1);return}const v=clamp((f.po||0)/100,0,1);if(v<.04)return;const q=Math.max(1,Math.round(w/2*v));rect(x-w/2-1,y-1,w+2,h+2,INK);rect(x-q,y,q*2,h,v>.7?(clock*8|0)%2?'#fff':'#ff7a3a':'#ffb04a');rect(x-1,y-1,2,h+2,PAPER)}
/* 「不能擋」的牌子：整個遊戲只有它用紫底，閃白邊 */
function ubTag(x,y){x|=0;y=Math.max(20,y|0);const on=(clock*12|0)%2&&!calm,w=44;poly([[x-w/2-6,y-10],[x-w/2,y-20],[x+w/2,y-20],[x+w/2+6,y-10],[x+w/2,y],[x+6,y],[x,y+7],[x-6,y],[x-w/2,y]],on?'#fff':INK);poly([[x-w/2-3,y-10],[x-w/2+1,y-18],[x+w/2-1,y-18],[x+w/2+3,y-10],[x+w/2-1,y-2],[x+4,y-2],[x,y+3],[x-4,y-2],[x-w/2+1,y-2]],'#7a2fc0');text('不能擋',x,y-17,'#fff',1,1)}
/* ---------- 頭上標示 ---------- */
function overhead(){const c=coop,L=L_(),cl=(clock*12|0)%2&&!calm;if(c.over)return;
  const top=!L&&c.md===4?upFoes().find(f=>f.boss):null;
  for(const f of c.ents.values()){if(f.state==='dead')continue;const q=at(f,f.hg);if(q.x<6||q.x>W-6||q.y<-40)continue;const y=clamp(q.y,40,H-60),D=dist(f,p),me=f.owner===Net.me;
    if(f!==L&&f!==top&&D<9){const w=f.boss?60:30;const fc=f.ally?JADE:c.br?FAC[fac(f)][1]:'';hbar(q.x-w/2|0,y|0,w,3,f.hp/f.max,f.vis/f.max,fc||(me?RED:'#c98a4a'),fc||(me?'#ff9a7a':'#e8b87a'));if(c.br&&!f.ally&&!f.vs&&me){rect(q.x-w/2-8,y-2,7,7,INK);rect(q.x-w/2-7,y-1,5,5,(clock*6|0)%2?RED:'#fff')}}
    if(!f.ally)poBar(q.x|0,y+(f===L?0:5)|0,f.boss?60:30,f);
    let up=y-6;
    if(c.mark&&c.mark.id===f.id){bubble(q.x,up,'mark');up-=22}else if(f.icT>0||(!me&&f.ic)){bubble(q.x,up,f.ic);up-=22}
    if(me&&!f.vs&&!f.ally&&['wind','charge','spin','scrape','rush','crouch','leap'].includes(f.state)){const o=f===c.threat;if(isUnb(f)){ubTag(q.x,up)}else if(f.type==='shot')text('箭',q.x,up-14,cl?'#ff9a7a':RED,1,1);else mark(q.x,up-(o?9:6),f.adir,cl?'#ffd0c0':RED,o?1.45:1)}
    if(f.dizzy>4||f.state==='stag')for(let i=0;i<4;i++){const t=clock*6+i*1.57;star(q.x+16*Math.cos(t),y+12+4*Math.sin(t),4,4,GOLD,0,.3)}}
  for(const v of c.mp.values()){const m=v.m;if(!m||m.hd)continue;const q=at(v,m.st==='dead'?1.5:2.2);if(q.x<0||q.x>W)continue;const y=clamp(q.y-14,4,H-60);if(m.st==='dead'){if(c.pvp)continue;text('按住 R 救援',q.x,y-14,'#ff9a5a',1,1)}else if(c.pvp&&v!==L)hbar(q.x-17|0,y+16|0,34,3,m.hp/(c.md===4?p.max:100),0,RED,'#ff9a7a');text(m.name,q.x,y,c.pvp?'#ff9a7a':JADE,1,1);if(c.pvp&&v!==L)poBar(q.x|0,y+21|0,34,v);if(c.pvp&&(m.st==='cast'||m.st==='skill')&&SK[SKID[m.em]])text(SK[SKID[m.em]].nm,q.x,y-14,isUnb(v)?cl?'#fff':PURP:'#ffe27a',1,1);if(c.pvp&&isUnb(v))ubTag(q.x,y-14);if(c.pvp&&(m.st==='wind'||m.st==='strike'&&m.t<.1)&&dist(v,p)<7)mark(q.x,y-(v===L?24:12),FLIP[m.ad]||'U',cl?'#ffd0c0':RED,1.3);if(m.rg)text('戰吼',q.x,y-14,'#ff9a5a',1,1)}
  const I=c.nearI;if(I&&alive()){const q=at(I,1.35),[n,t]=itemInfo(I);seal(q.x-8|0,clamp(q.y-18,28,H-122)|0,16,'G',HU.lac2);const s=I.k==='w'?SK[WPN[I.v].sk[0]].nm+'、'+SK[WPN[I.v].sk[1]].nm:'',l=n,hot=upFoes().some(f=>dist(f,p)<5);
    // 打鬥中只寫名字；安全時才攤開說明，放在小地圖上面
    if(hot)text(n,q.x+13,clamp(q.y-17,29,H-121),GOLD);else{const w=Math.max(tw(l),tw(t),s?tw(s):0)+20,h=s?50:36,x=W-8-w,y=H-66-h;panel(x,y,w,h,.85);rect(x,y+2,3,h-4,I.k==='w'?GOLD:'#8ab8ff');text(l,x+w/2,y+4,GOLD,1,1);text(t,x+w/2,y+19,PAPER,1,1);if(s)text(s,x+w/2,y+34,STEEL,1,1)}}}
/* 混戰對手舉刀時，也標出來刀方向 */
const rivalAim=()=>{if(!coop.pvp)return null;const v=rivals().filter(v=>!v.hd&&(v.state==='wind'||v.state==='strike')&&dist(v,p)<4&&off(v,p)<.7).sort((a,b)=>dist(a,p)-dist(b,p))[0];return v?{...v,adir:WPN[v.m.w].stab&&v.adir==='T'?'UR':FLIP[v.adir],riv:1}:null};
/* ---------- 準心 ---------- */
function reticle(){const c=coop,L=L_(),T=c.threat&&!c.threat.hv?c.threat:rivalAim(),B=ubMe(),f=B||T||L,m=clock_t;if(!f&&!inp.held&&p.state!=='wind'){rect(W/2-2,H/2-10,4,4,INK);rect(W/2-1,H/2-9,2,2,PAPER);return}
  const o=f?at(f,f.an?f.hg*.55:1.2):{x:W/2,y:H*.47},on=o.x>W*.12&&o.x<W*.88,tx=on?o.x:W/2,ty=on?clamp(o.y,H*.25,H*.66):H*.47;c.rx+=(tx-c.rx)*.28;c.ry+=(ty-c.ry)*.28;const cx=Math.round(c.rx),cy=Math.round(c.ry),open=T&&!B&&!T.riv&&off(p,T)<BACK+.35&&tth(T)<=T.m.win&&!T.feintAt,R=28,fl=(clock*14|0)%2&&!calm;
  // 自己的方向是金色刀尖；來刀是紅色大刀尖，越靠近圈圈越快砍到
  for(const k of DIRS){const[a,b]=RP[k],me=p.dir===k,foe=T&&!B&&T.adir===k,near=foe&&!T.riv?clamp(tth(T),0,.75)*22:0,q=R+near+(me&&!foe&&p.state==='wind'?-5:0),X=cx+a*q,Y=cy+b*q,P=(s,w)=>[[X-a*s,Y-b*s],[X-b*w+a*s*.35,Y+a*w+b*s*.35],[X+a*s*.8,Y+b*s*.8],[X+b*w+a*s*.35,Y-a*w+b*s*.35]];
    if(foe){poly(P(19,13),INK);poly(P(16,10),fl?'#ffd0c0':RED);poly(P(8,4),'#fff');if(me){const x=cx+a*R,y=cy+b*R;ring(x,y,5,2,GOLD)}}
    else if(me){const O=(s,w)=>[[X+a*s,Y+b*s],[X-b*w-a*s*.5,Y+a*w-b*s*.5],[X-a*s*.15,Y-b*s*.15],[X+b*w-a*s*.5,Y-a*w-b*s*.5]];poly(O(13,10),INK);poly(O(9,6),p.rip>0?'#fff':GOLD)}
    else{const x=cx+a*R|0,y=cy+b*R|0;rect(x-2,y-2,5,5,INK);rect(x-1,y-1,3,3,'#a39a94')}
    if(L&&L.known===k&&!foe){rect(X-3,Y-12,6,3,INK);rect(X-2,Y-11,4,1,'#8cc0ec')}}
  if(B){const z=fl?1.12:1,S=(k,c)=>poly([[cx-k*z,cy-k*z],[cx+k*z,cy-k*z],[cx+k*z,cy+k*.15],[cx,cy+k*1.25*z],[cx-k*z,cy+k*.15]],c),X=(w,c)=>{poly([[cx-15,cy-15+w],[cx-15+w,cy-15],[cx+15,cy+15-w],[cx+15-w,cy+15]],c);poly([[cx+15,cy-15+w],[cx+15-w,cy-15],[cx-15,cy+15-w],[cx-15+w,cy+15]],c)};S(14,INK);S(11,'#7a2fc0');X(8,INK);X(5,fl?'#fff':PURP);text(B.per?'前閃':'閃',cx,cy+20,fl?'#fff':PURP,2,1)}
  else if(open){const s=p.perfect?JADE:'#fff',z=1+.12*Math.sin(m*30);poly([[cx-13*z,cy-13*z],[cx+13*z,cy-13*z],[cx+13*z,cy+2],[cx,cy+16*z],[cx-13*z,cy+2]],INK);poly([[cx-10*z,cy-10*z],[cx+10*z,cy-10*z],[cx+10*z,cy+1],[cx,cy+12*z],[cx-10*z,cy+1]],s);rect(cx-1,cy-8,3,17,p.perfect?'#2f8a50':'#4a86d0')}
  else if(T&&(T.adir==='T'||T.adir==='S')){star(cx,cy,15,4,INK,0,.4);star(cx,cy,12,4,fl?'#ffd0c0':RED,0,.4)}
  else{rect(cx-2,cy-2,4,4,INK);rect(cx-1,cy-1,2,2,PAPER)}
  if(p.rip>0&&!B){const w=44;rect(cx-w/2-1,cy+40,w+2,4,INK);rect(cx-w/2,cy+41,w*p.rip,2,'#fff');text('反擊',cx,cy+44,(clock*12|0)%2?'#fff':GOLD,1,1)}}
/* 正衝著我來、擋不住的那一招（最近的一個） */
const ubMe=()=>{const c=coop;if(!c.ubS||!alive())return null;return[...c.ubS.keys()].filter(o=>isUnb(o)&&!o.vs&&dist(o,p)<(o.pl||o.owner===Net.me?7:4)).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null};
/* ---------- 身體部位圖 ---------- */
const DOLL={h:[5,0,6,6],l:[0,7,4,10],r:[12,7,4,10],b:[5,7,6,9],tl:[3,17,5,9],tr:[8,17,5,9]};
function doll(x,y,f,arm,mk){for(const k in DOLL){if(f.cut&&f.cut&CB[k])continue;const[a,b,w,h]=DOLL[k],L=lv(f,k),full=ARMOR[k]*(f.boss?1.5:1)*(arm?FOE[f.K].ak:1);rect(x+a-1,y+b-1,w+2,h+2,mk===k&&(clock_t*5|0)%2?'#fff':INK);rect(x+a,y+b,w-0,h,arm&&arm[k]>0?(arm[k]<full*.55?'#c0703a':HU.brass):L===2?'#e0303a':L===1?'#f07048':arm?PAPER:'#8a7a70')}}
const cord=(n,d)=>{const x=W-14-(n-1)*d-7,w=(n-1)*d+14;rect(x,4,w,3,INK);rect(x,5,w,1,HU.wood)};
/* ---------- 主介面 ---------- */
function hud(){const c=coop,L=L_()||VS.foe,left=upFoes().length,more=Net.state.host?(c.que||[]).length:c.qn||0,fight=scene==='fight'&&!endT;
  if(fight&&alive()&&!wheel)reticle();
  if(L&&fight){const w=Math.min(210,W*.36),x=W/2-w/2|0,k0=PART[p.dir],rear=off(L,p)>BACK,k1=rear?SWAP[k0]||k0:k0,k=L.cut&CB[k1]?'b':k1;const wk=rear||!L.pl&&!(L.arm[k]>0);doll(x-22,7,L,L.arm,k);text(L.nm,x,6,L.boss?GOLD:PAPER);text(wOf(L).nm,x+tw(L.nm)+7,6,STEEL);if(rear||!L.pl){const t=rear?'背後':(L.an?pnm(L,k):PNAME[k])+(wk?'':'　有甲');if(wk)star(x+w-tw(t)-8,13,5,4,GOLD,0,.4);text(t,x+w,6,wk?GOLD:STEEL,1,2)}blade(x,22,w,L.boss?9:7,L.hp/L.max,L.vis/L.max,'#c92a35','#ff7058',1,1);const yb=L.boss?34:32;rect(x+w*.2-1,yb-1,w*.6+2,3,INK);rect(x+w*.2,yb,w*.6*clamp(L.st/100,0,1),1,GOLD);poBar(x+w/2|0,yb+4,w*(VS.foe===L?1:.8)|0,L,VS.foe===L?5:3)}
  else if(c.md===4&&fight&&upFoes().some(f=>f.boss)){const B=upFoes().find(f=>f.boss),w=Math.min(230,W*.4),x=W/2-w/2|0;text(B.nm,W/2,6,GOLD,1,1);blade(x,22,w,9,B.hp/B.max,B.vis/B.max,'#c92a35','#ff7058',1,1)}
  else if(left&&fight&&alive()&&!c.prac){if(clock<20)text('Tab 鎖定',W/2,8,STEEL,1,1)};
  // 左上：隊伍（混戰時是對手）
  mates().forEach((m,i)=>{const y=8+i*31,d=m.st==='dead',q=m.hp/(c.md===4?p.max:100),lo=m.hp<35;seal(6,y,24,GLY[m.char]||'',d?'#4a3a3e':c.pvp?HU.red:'#2f6a4c');text(m.name,35,y-1,d?'#ff9a5a':PAPER);
    if(d){text(c.pvp?'出局':'倒地',35,y+12,(clock*3|0)%2&&!c.pvp?GOLD:'#ff9a5a')}else{blade(35,y+15,80,6,q,0,lo?'#e2603a':'#46a864',lo?'#ff9a7a':'#9df0a8');if(m.ap>0)rect(35,y+13,80*m.ap,1,'#8ab8ff');if(m.hd)text('隱身',117,y-1,STEEL,1,2)}
    if(c.pvp)for(let j=0;j<(c.wins[m.id]||0);j++)star(111-j*12,y+5,6,5,GOLD,-.3,.45)});
  // 右上：波數
  if(c.prac&&LES.on()){text(LES.title(),W-10,8,GOLD,1,2);text('Enter 跳過這步',W-10,24,STEEL,1,2)}else if(c.prac)text('練習場',W-10,8,GOLD,1,2);else if(c.pvp){text(c.wave?'混戰 第 '+c.wave+' 回合':'混戰',W-10,8,GOLD,1,2);text(c.ph==='rest'?Math.max(1,Math.ceil(c.t))+' 秒後開始':zoneR()<ZR-.05?'火圈縮小中':'火圈 '+Math.max(0,Math.ceil(45+c.t))+' 秒後縮小',W-10,24,zoneR()<ZR-.05?'#ff9a5a':PAPER,1,2);for(let j=0;j<(c.wins[Net.me]||0);j++)star(100+j*14,H-52,7,5,GOLD,-.3,.45);
    c.feed=c.feed.filter(q=>(q.l-=1/60)>0).slice(-4);c.feed.forEach((q,i)=>text(q.t,W-10,44+i*15,'#ff9a7a',1,2))}else if(c.md===4){const d0=towerTier(c.wave)*10;cord(10,11);for(let i=0;i<10;i++){const X=W-14-(9-i)*11,n=d0+i+1;lantern(X,8,n<=c.wave?1:0,n===c.wave?RED:'#c98a3a',n===c.wave?'#fff':'#ffd98a');if(i===9&&n>c.wave)rect(X-1,12,3,3,RED)}
    text(c.wave?c.wave+' / '+TTOP+' 層':'爬塔',W-8,24,GOLD,1,2);text(c.ph==='rest'?'下一層 '+Math.max(1,Math.ceil(c.t))+' 秒':left+more?'剩 '+(left+more)+' 個':'',W-8,39,PAPER,1,2)}else{const NW=NWV(),dn=NW>8?10:14;cord(NW,dn);for(let i=0;i<NW;i++){const cur=i===c.wave-1;lantern(W-14-(NW-1-i)*dn,8,i<c.wave?1:0,cur?RED:'#c98a3a',cur?'#fff':'#ffd98a')}
    text(c.ph==='rest'&&c.wave<NW?(c.md===5?'下一場 ':'下一波 ')+Math.max(1,Math.ceil(c.t))+' 秒':c.br||c.md===5?'':left+more?'剩 '+(left+more)+' 個':'',W-8,24,PAPER,1,2)}
  if(c.br&&!c.prac&&c.ph==='fight'){let y=c.pvp?106:24;for(const k in FAC){const n=upFoes().filter(f=>fac(f)===k).length;if(n){text(FAC[k][0]+' '+n,W-10,y,FAC[k][1],1,2);y+=14}}}
  // 左下：自己
  const y=H-42,low=p.hp<30,bt=low&&!calm&&(clock*4|0)%2,hurt=p.cut||Object.keys(DOLL).some(k=>lv(p,k));
  seal(8,y,36,hurt?'':GLY[Net.state.char]||'',low?(bt?'#e0402c':'#7a1f1c'):hurt?HU.lac:HU.red,2);if(hurt)doll(18,y+5,p,null,'');
  blade(50,y+3,150,11,p.hp/p.max,p.vis/p.max,low?'#e2402a':'#46a864',low?(bt?'#fff':'#ff9a7a'):'#9df0a8');text(Math.ceil(Math.max(0,p.hp)),182,y+1,PAPER,1,2);if(p.ap>0){rect(49,y-1,152*Math.min(1,p.ap/75)+1,4,INK);rect(50,y,150*Math.min(1,p.ap/75),2,'#8ab8ff')}
  blade(50,y+18,128,5,p.st/PST,0,p.st<20?'#e2402a':'#d09a30','#ffe27a',maxSt(p)/PST);
  // 鬥志：三盞燈籠
  {const fl=clock-(p.spT||-9)<.5&&(clock*12|0)%2;for(let i=0;i<3;i++){const q=clamp((p.sp||0)-i,0,1);lantern(55+i*13,y-15,q,fl?'#fff':HU.lit)}
    if((p.po>8||p.brk>0)&&alive())poBar(W/2|0,H/2+58|0,110,p,4)}
  // 武器與技能冷卻
  {const x=50,Y0=H-17;skillRow(Math.max(210,Math.min(W/2-66,W-206)),H-38);const lb=wp.nm+(p.rage>0?'・'+(p.ls>0?'狂暴 ':'戰吼 ')+Math.ceil(p.rage):p.eye>0?'・心眼 '+Math.ceil(p.eye):p.holy>0?'・聖護 '+Math.ceil(p.holy):p.hid>0?'・隱身 '+Math.ceil(p.hid):'');text(lb,x,Y0,p.rage>0?'#ff9a5a':PAPER);
    if(wp.rng){const R=wp.rng;if(R.ld){const q=p.load>0?1-p.load/R.ld:1;hbar(x+tw(lb)+8,Y0+6,50,4,q,0,q<1?STEEL:GOLD,'#fff')}else{const n=ammo();for(let i=0;i<R.am;i++){rect(x+tw(lb)+7+i*6,Y0+2,5,11,INK);rect(x+tw(lb)+8+i*6,Y0+3,3,9,i<n?GOLD:HU.off)}}if(p.state==='wind'&&p.shot&&R.dr){const q=Math.min(1,p.t/R.dr);hbar(W/2-24,H/2+44,48,4,q,0,q<1?PAPER:GOLD,'#fff')}}
    if(wp.chg&&p.state==='wind'){const q=clamp((p.t-p.minW)/.9,0,1);hbar(W/2-24,H/2+44,48,4,q,0,q<1?PAPER:GOLD,'#fff')}}
  radar();
  // 打鬥提示
  // 說明放上方襯底，不蓋住人；打鬥的短字放在對手右邊，不蓋住他的血條
  sayAll(ban?104:LES.on()?96:46);
  if(fight&&alive()){edges();if(c.near){text('按住 R 救 '+c.near.name,W/2,H-94,JADE,1,1);hbar(W/2-40,H-77,80,5,c.rev/1.6,0,'#46a864','#9df0a8')}
    else if(!c.prac&&!c.wave&&clock<26&&!wheel&&!msgs.some(m=>m.lo))text('T 做動作',W-10,H-76,STEEL,1,2)}
  if(!alive()&&!c.over){band(H*.3-8,68);text('你倒下了',W/2,H*.3,RED,2,1);if(mates().some(m=>m.st!=='dead'))text(c.pvp?'下一回合再來':'撐住，隊友會來救你',W/2,H*.3+34,PAPER,1,1)}
  if(c.prac&&!LES.on()&&fight&&clock<8)text('Esc 離開',W-10,24,STEEL,1,2)
  if(!c.wave&&!c.prac&&fight){const t=c.pvp?'玩家混戰：先贏兩回合，敵人也會互打':c.md===4?'爬塔：五十層，每十層有一個 BOSS':c.md===5?'連戰奪刃：贏了拿走對手的武器，對手會越來越聰明':c.md===2?'大混戰：不同顏色的陣營會互相攻擊，活到最後':wp.nm+'：'+wp.tip.split('；')[0],w=tw(t)+28;panel(W/2-w/2,H*.3,w,22);text(t,W/2,H*.3+5,GOLD,1,1)}
  if(ban&&!(c.md===4&&towerRun.R.Q.length)){const t=ban.l,a=Math.min(1,t*6,(1.9-t)*3),h=ban.s?54:38;g.globalAlpha=a;band(44,h,Math.min(1,t*5),ban.c);ban.c===GOLD||ban.c==='#ffd75a'?title(ban.t,W/2,50,2,1):text(ban.t,W/2,50,ban.c,2,1);if(ban.s)text(ban.s,W/2,79,PAPER,1,1);g.globalAlpha=1}
  if(wheel)drawWheel()}
function sayAll(y0){const c=coop,seen=new Set();let hi=0,lo=0;for(let i=msgs.length;i--;){const m=msgs[i];if(seen.has(m.t))continue;seen.add(m.t);g.globalAlpha=Math.min(1,m.l*3);
    if(m.lo){if(lo<2){const w=tw(m.t)+16,y=y0+lo++*17,a=g.globalAlpha;g.globalAlpha=a*.6;rect(W/2-w/2,y-2,w,16,INK);g.globalAlpha=a;text(m.t,W/2,y,m.c,1,1)}}
    else if(hi<3){const rx=c.rx||W/2,x=rx+46,k=m.l>.9?1:0,y=(c.ry||H*.45)-10-k-hi++*15;if(x+tw(m.t)<W-8)text(m.t,x,y,m.c);else text(m.t,rx-46,y,m.c,1,2)}
    g.globalAlpha=1}}
/* 一筆刷過去的墨痕，兩端散開；c 是上下兩條細線的顏色 */
function band(y,h,k=1,c=HU.brass){const a0=g.globalAlpha,w=Math.min(W*.46,250)*k,e=j=>18*Math.abs(Math.sin(j*2.3))+10*Math.abs(Math.sin(j*.9+1));y|=0;for(let j=0;j<h;j+=2){const l=w-e(j),r=w-e(j+7);g.globalAlpha=a0*.84;rect(W/2-l,y+j,l+r,2,INK);g.globalAlpha=a0*.4;rect(W/2-l-14,y+j,10,2,INK);rect(W/2+r+4,y+j,12,2,INK)}g.globalAlpha=a0;rect(W/2-w*.62,y+1,w*1.24,1,c);rect(W/2-w*.62,y+h-2,w*1.24,1,c)}
/* 看不到的敵人出手：圍著畫面中心指方向；受傷也標方向 */
function edges(){const c=coop,cx=W/2,cy=H/2,U=ubMe();if(U){const r=wrap(ang(p,U)-c.cy),v=calm?.5:.35+.3*Math.abs(Math.sin(clock*12));for(let i=0;i<6;i++){g.globalAlpha=v*(1-i/6);const n=5;if(r<-.5)rect(i*n,0,n,H,PURP);if(r>.5)rect(W-(i+1)*n,0,n,H,PURP);if(Math.abs(r)>2.3)rect(0,H-(i+1)*n,W,n,PURP)}g.globalAlpha=1}
  const rx=W*.33,ry=H*.36,arrow=(a,col,s)=>{const r=wrap(a-c.cy),x=cx+Math.sin(r)*rx,y=cy-Math.cos(r)*ry,u=Math.sin(r),v=-Math.cos(r),P=q=>[[x+u*q,y+v*q],[x-v*q*.9-u*q*.4,y+u*q*.9-v*q*.4],[x+v*q*.9-u*q*.4,y-u*q*.9-v*q*.4]];poly(P(s+3),INK);poly(P(s),col);return[x-u*(s+16),y-v*(s+16),r]};
  const SH=o=>o.pl?isUnb(o)&&dist(o,p)<7:['wind','charge','spin','scrape','rush','crouch','leap'].includes(o.state)||o.state==='strike'&&!o.done;
  for(const f of[...upFoes().filter(f=>!f.vs&&f.owner===Net.me||f.hv&&dist(f,p)<4.5),...(c.pvp?[...c.mp.values()].filter(v=>v.m&&!v.m.hd):[])])if(SH(f)){const q=V3.project(f.x,1.2,f.y),r=wrap(ang(p,f)-c.cy);if(q&&q.x>10&&q.x<W-10&&Math.abs(r)<1.5)continue;const on=(clock*10|0)%2,ub=isUnb(f),[x,y]=arrow(ang(p,f),ub?(on?'#fff':PURP):on?RED:'#ffb09a',ub?18:13);text((Math.abs(r)>2.3?'背後':r<0?'左邊':'右邊'),x,y-6,ub?PURP:PAPER,1,1)}
  for(const h of c.hurtA){const r=wrap(h.a-c.cy);g.globalAlpha=Math.min(1,h.t*1.6);for(let i=-7;i<=7;i++){const a=r+i*.045,x=cx+Math.sin(a)*rx*.62,y=cy-Math.cos(a)*ry*.75;rect(x-2,y-2,5,5,'#c22f38')}g.globalAlpha=1}}
function radar(){const X=W-34,Y=H-34,k=2.25,c=coop;g.globalAlpha=.7;for(let j=-27;j<=27;j++){const w=Math.round(Math.sqrt(27.5*27.5-j*j));rect(X-w,Y+j,w*2,1,INK)}g.globalAlpha=1;ring(X,Y,28,1,INK);ring(X,Y,27,1,HU.brass);poly([[X,Y-2],[X-9,Y-22],[X+9,Y-22]],HU.lac2);
  const put=(o,cl,r)=>{const D=Math.min(11.1,dist(o,p)),a=D?ang(p,o)-c.cy:0,x=Math.round(X+Math.sin(a)*D*k),y=Math.round(Y-Math.cos(a)*D*k);rect(x-r-1,y-r-1,r*2+2,r*2+2,INK);rect(x-r,y-r,r*2,r*2,cl)};
  for(const o of MAP.obs())if(dist(o,p)<11.1)put(o,'#8a84a4',Math.max(1,Math.round(o.r*2.6)));for(const i of c.items)if(dist(i,p)<11.1)put(i,i.k==='w'?GOLD:i.k==='a'?'#8ab8ff':'#a8f0b0',1);for(const m of mates())if(!m.hd&&(!c.pvp||m.st!=='dead'))put(m,m.st==='dead'?'#ff8a5a':c.pvp?'#ff8a3a':JADE,2);for(const f of c.ents.values())if(f.ally&&f.state!=='dead')put(f,JADE,2);for(const f of upFoes())put(f,f.hv?PURP:f.state==='wind'&&(clock*10|0)%2?'#fff':f.id===c.lock?GOLD:c.br?FAC[fac(f)][1]:RED,f.boss?3:2);poly([[X,Y-4],[X+3,Y+3],[X-3,Y+3]],'#fff')}
/* ---------- 動作輪盤 ---------- */
function drawWheel(){const cx=W/2,cy=H/2,R=Math.min(96,H*.3);g.globalAlpha=.55;rect(0,0,W,H,INK);g.globalAlpha=1;const n=EMO.length;
  EMO.forEach((e,i)=>{const a=i/n*6.283,x=cx+Math.sin(a)*R*1.15,y=cy-Math.cos(a)*R,on=wheel.i===i;panel(x-27,y-13,54,25,on?1:.85);if(on){rect(x-27,y-13,54,2,GOLD);rect(x-27,y+10,54,2,GOLD)}text((i+1)+' '+e[1],x,y-7,on?GOLD:PAPER,1,1)});
  const e=EMO[wheel.i];text(e?e[1]:'移動滑鼠選動作',cx,cy-14,e?GOLD:STEEL,e?2:1,1);if(e&&e[2]){const T=e[2].split('，');T.forEach((t,i)=>text(t,cx,cy+14+i*15,PAPER,1,1))}}
/* ---------- 舞台：標題、選角、大廳共用 ---------- */
const still=(id,K,x,y,f,st='ready',o={})=>({id,K,x,y,f,st,ad:'UR',t:clock_t,dur:1,mir:1,...o});
let rst={i:0,t:0};const lem=new Map();
function draw(dt){g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
  if(coop){if(!world(paused&&!Net.on?0:dt))return;if(scene==='fight'){overhead();hud()}return}
  bgk=MAP.ALL[(scene==='room'?lobby.host().map:scene==='solo'?SET.map:0)-1]||'s';const t=clock_t;let L=[],cm;
  if(scene==='room'){const seats=lobby.seats();lobby.tick(dt);seats.forEach((id,i)=>{const s=Net.peers.get(id);if(!s)return;let e=lem.get(id);if(s.em&&(!e||e.q!==s.em[1])){lem.set(id,e={i:s.em[0],q:s.em[1],t:0,n:e||s.em[1]>0})}if(e)e.t+=dt;const E=e&&EMO[e.i],go=E&&e.n&&e.t<(E[3]||6);L.push(still('r'+id,s.char,0,(1-i)*1.9,0,go?'emote':s.ready?'block':'ready',go?{ad:E[0],t:e.t}:{ex:s.ready?'angry':''}))});
    cm={x:5.4,y:0,h:1.5,tx:0,ty:0,th:.86,fov:36,hype:lobby.can()?.8:.1}}
  else if(scene==='solo'){const K=SET.char;if(rst.K!==K)rst={K,t:0,i:pick([0,1,2])};rst.t+=dt;const go=rst.t<2;L=[still('s0',K,0,0,.15,go?'emote':'ready',go?{ad:EMO[rst.i][0],t:rst.t}:{ex:rst.t%9>7.6?'smug':''})];const a=.25+.14*Math.sin(t*.4),s=W/H>1.5?.62:.3;cm={x:3.3*Math.cos(a)-s*0,y:3.3*Math.sin(a),h:1.45,tx:0,ty:s*1.15,th:1,fov:44,hype:.15}}
  else{const a=.5+.3*Math.sin(t*.15),w=(id,K,x,y,st,o)=>still(id,K,x,y,ang({x,y},{x:0,y:0}),st,{mir:-1,...o});L=[still('t0','s',0,0,.62,'ready',{ex:'angry'}),w('t1','k',-1.9,1.5,'guard',{va:1}),w('t2','v',-1.1,-2.3,'charge',{va:2,rage:1}),w('t3','s',.1,2.7,'ready',{va:3}),w('t4','k',-3.2,-.4,'ready',{va:2})];cm={x:4.1*Math.cos(a),y:4.1*Math.sin(a),h:1.35,tx:-.95*Math.sin(a),ty:.95*Math.cos(a),th:1.05,fov:44,hype:.2}}
  if(!V3.render(L,cm,dt))noGL()}
