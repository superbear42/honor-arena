/* ================= 連戰奪刃：一對一，贏了拿走對手的武器，對手一場比一場聰明 =================
   單人玩法 coop.md===5。放在 tryout.js 之後、ui.js 之前，由 core.js、hud.js、ui.js 呼叫 STK。
   聰明只靠 AI：血量、傷害的倍率十二場都一樣，不會隨場次增加。變聰明分兩層：
   1. 基本功：DIFF 的參數從選的難度起，一路爬到最高一級。
   2. 研究你：記下你這一輪的習慣，越後面的對手知道越多項，並換成對應的打法。 */
const STK=(()=>{
/* 一對一沒有別人幫忙，所以對手比圍毆時耐打（VIG）、下手重一點（DMX）。十二場都是同一個倍率，不是難度 */
const N=12,VIG=1.8,DMX=1.25,on=()=>!!coop&&coop.md===5;
/* 每個職業用哪一套基本 AI；第五場起，部分對手改拿這些少見的武器 */
const BASE={s:'s',k:'k',v:'v',n:'n',m:'s',d:'d',h:'h',l:'d',p:'d',o:'s',z:'n',u:'v'},ODD=['spr','dul','ham','fst','scy','nag','odc','kus','rap','bos','fla','snk'];
/* 對手拿各種武器的手感：[起手, 傷害, 連段, 多出的距離] */
const FEEL={spr:[1.06,.95,0,.55],dul:[.84,.72,.25,0],ham:[1.12,1.18,-.05,.05],odc:[1.2,1.25,-.1,.5],nag:[1.05,1,.05,.4],scy:[1.15,1.12,0,.4],trd:[1,1,0,.45],kus:[.92,.95,.1,.1],ton:[.88,.85,.2,-.1],
  fst:[.8,.68,.3,-.2],dor:[1.02,.92,0,.35],sab:[.9,.88,.15,.05],mac:[.95,.92,.05,0],gdo:[1.18,1.2,-.05,.45],rap:[.86,.8,.2,.25],bos:[.95,.85,.2,.25],fla:[1.15,1.08,0,.2],snk:[1,.95,.05,.45]};
/* 習慣：名稱、他怎麼對付你、判斷方式（回傳 0 以上的強度，1 以上算明顯） */
const HAB={
  dir:{n:()=>'老是砍'+DN[Y_.top],d:'會先防那個方向',v:()=>Y_.att<6?0:Y_.share/.36},
  blk:{n:()=>'愛按住格擋',d:'會用推撞破防',v:()=>Y_.blk/Y_.t/.26},
  rol:{n:()=>'愛閃愛翻滾',d:'會等你落地才出刀',v:()=>Y_.rol/Y_.t/.13},
  par:{n:()=>'愛抓彈刀',d:'會多用騙招',v:()=>Y_.par/Y_.t/.05},
  fei:{n:()=>'愛用騙招',d:'不容易上當',v:()=>Y_.att<6?0:Y_.fei/Y_.att/.25},
  rus:{n:()=>'一直搶攻',d:'會退半步，等你揮空',v:()=>Y_.att/Y_.t/.5},
  ski:{n:()=>'愛放招式',d:'會盯著你的起手',v:()=>Y_.ski/Y_.t/.07}};
const fresh=()=>({t:1,att:0,dirs:{},top:'U',share:0,blk:0,rol:0,par:0,fei:0,ski:0});
let Y_=fresh(),S={};
/* 一輪的資料：foes 對手順序、got 奪來的武器、use 各武器出手次數、kn 目前對手知道的習慣、next 下一個對手 */
function begin(){const me=Net.state.char;Y_=fresh();S={got:[p.w],use:{},kn:[],next:null,pend:'',st:'',pf:0,foes:CKEY.filter(k=>k!==me).sort(()=>Math.random()-.5),d:null,dn:-1,skip:0,by:''};
  // 弓手不排在前兩場，先讓玩家熟悉近身
  const i=S.foes.indexOf('h');if(i>=0&&i<2)[S.foes[i],S.foes[4]]=[S.foes[4],S.foes[i]];plan(1)}
/* 排好下一個對手：職業、武器、他研究出來的習慣（第二場起一項、第五場起兩項、第九場起三項） */
function plan(n){const me=Net.state.char,last=n>=N,k=last?me:S.foes[(n-1)%S.foes.length];let w=CLS[k].w;
  if(last){w=Object.keys(S.use).sort((a,b)=>S.use[b]-S.use[a])[0]||S.got[0];if(!FEEL[w]&&!['kat','sns','axe','bow'].includes(w))w='kat'}
  else if(k!=='k'&&k!=='h'&&(S.got.includes(w)||n>4&&yes(.5))||w==='xbw'||w==='knf'){const L=ODD.filter(x=>!S.got.includes(x));if(L.length)w=pick(L)}
  const m=n<2?0:n<5?1:n<9?2:3;S.kn=Object.keys(HAB).map(id=>[id,HAB[id].v()]).filter(q=>q[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,m).map(q=>({id:q[0],n:HAB[q[0]].n(),d:HAB[q[0]].d}));
  S.next={n,k,w,nm:last?'你的影子':CLS[k].nm,top:Y_.top};S.dn=-1}
const kn=id=>S.kn.some(q=>q.id===id);
/* 這一場的 AI 參數：兩級難度之間取中間值，再加上針對習慣的部分 */
function df(){const n=Math.max(1,coop.wave);if(S.d&&S.dn===n)return S.d;const top=DIFF.length-1,L=Math.min(top,coop.df+(top-coop.df)*(n-1)/(N-1)),i=Math.min(top-1,L|0),t=L-i,a=DIFF[i],b=DIFF[i+1],o={nm:'連戰'};
  for(const k in a)if(typeof a[k]==='number')o[k]=a[k]+(b[k]-a[k])*t;
  const up=(k,v)=>{o[k]=Math.max(o[k],v)};
  if(kn('dir'))up('learn',.75);if(kn('blk')){up('learn',.75);up('aim',.6)}if(kn('rol')){up('hold',.85);up('learn',.7)}if(kn('par')){up('feint',1.6);up('learn',.6)}
  if(kn('fei'))up('read',.8);if(kn('rus')){up('bait',.55);up('punish',.85);up('evade',.4)}if(kn('ski')){up('see',.95);up('read',.75)}
  S.d=o;S.dn=n;return o}
/* 對手進場：站在玩家對面 */
function spawn(){const c=coop,q=S.next&&S.next.n===c.wave?S.next:(plan(c.wave),S.next),B=q.w==='bow'?'h':q.k==='k'&&q.w!=='sns'||BASE[q.k]==='h'?'d':BASE[q.k],a=Math.hypot(p.x,p.y)>1?Math.atan2(-p.y,-p.x):p.f,F=FOE[B],D=df(),s=Math.min(1,(c.wave-1)/(N-1));c.que=[];
  const f=mkFoe(B,'e'+(++c.id)+'w'+c.wave,6.2*GS*Math.cos(a),6.2*GS*Math.sin(a)),W=FEEL[q.w]||[1,1,0,0],m=F.m;f.f=ang(f,p);
  // 名字、外觀、武器換成這一場的；數值用原本的公式重算
  Object.assign(f,{w:q.w,w0:q.w,look:q.k,nm:q.nm,rr:W[3],m:{...m,wind:m.wind*W[0],dmg:m.dmg*DMX*W[1],feint:Math.min(.75,Math.max(m.feint,.12)*D.feint),combo:clamp(m.combo*D.link+W[2],0,.7),cool:m.cool.map(v=>v*D.cool),
    // 防守的本事也跟著場次長：看得更快、擋得更準、更會彈刀
    react:m.react*(1-.55*s),def:m.def+(.94-m.def)*s,perf:Math.min(.5,Math.max(m.perf,.04+(kn('rus')?.04:0))*D.parry)}});
  if(kn('dir'))f.mem={[q.top]:4};f.hp=f.max=f.vis=F.hp*VIG;c.ents.set(f.id,f);S.foe=f.id}
function intro(){const q=S.next,k=S.kn[0];banner(q.n>=N?'最後一場　你的影子':'第 '+q.n+' 場　'+q.nm,q.n>=N?'他用你的武器，也懂你的打法':k?'他知道你'+k.n:WPN[q.w].nm+'：'+WPN[q.w].tip.split('；')[0],'#ff7a4a');if(q.n>=N){const f=coop.ents.get(S.foe);if(f)V3.smoke(f.x,f.y,1.2)}}
/* 打倒對手：他的武器歸你 */
function down(f){if(f.id!==S.foe||S.last===f.id)return;S.last=f.id;S.won=coop.wave;if(coop.wave>(SET.stk|0)){SET.stk=coop.wave;save()}
  if(coop.wave<N&&WPN[f.w0]){if(!S.got.includes(f.w0))S.got.push(f.w0);S.pend=f.w0;S.pt=clock+.7}}
function rest(){const c=coop;p.hp=Math.min(p.max,p.hp+45);for(const k in p.inj)p.inj[k]*=.5;p.bl=null;
  wear(Net.state.char,Math.min(1,(p.ak===Net.state.char&&p.apm?Math.max(0,p.ap)/p.apm:0)+.5));
  // 舊習慣慢慢淡掉，中途改打法是有用的
  plan(c.wave+1);for(const k of['t','att','blk','rol','par','fei','ski'])Y_[k]*=.6;Y_.t=Math.max(1,Y_.t);for(const k in Y_.dirs)Y_.dirs[k]*=.6;
  c.t=11;S.skip=0;c.hype=1;sfx.perfect();sfx.crowd()}
const resting=()=>on()&&coop.ph==='rest'&&coop.wave>0&&!coop.over&&alive();
function take_(w){if(!resting()||S.pend||w===p.w||!['ready','block','emote','recover'].includes(p.state))return;p.shot=0;inp.held=null;wield(w);sfx.pick('w')}
/* 場間換武器：滾輪或數字鍵；Enter 直接開打 */
function wheel_(d){if(!resting()||!S.got.length)return false;const n=S.got.length,i=S.got.indexOf(p.w);take_(S.got[((i<0?0:i)+d+n)%n]);return true}
function key(c){if(!resting())return false;if(c==='Enter'){if(coop.t>1.2&&!S.pend)coop.t=1.2;return true}const m=/^Digit([1-9])$/.exec(c);if(!m)return false;if(S.got[m[1]-1])take_(S.got[m[1]-1]);return true}
/* 記下玩家的習慣 */
function watch(dt){if(coop.ph==='fight'&&alive()&&!coop.over){Y_.t+=dt;if(p.state==='block')Y_.blk+=dt;if(p.state!==S.st){if(p.state==='roll'||p.state==='dodge')Y_.rol++;if(p.state==='cast')Y_.ski++}
    if(stat.perfect>S.pf)Y_.par+=stat.perfect-S.pf;S.pf=stat.perfect;
    // 已經被看穿的習慣，讓對手一開場就照著打，不用重新觀察
    if(kn('blk'))coop.hb=Math.max(coop.hb,.5);if(kn('rol'))coop.hd=Math.max(coop.hd,.55);if(kn('par'))coop.hpf=Math.max(coop.hpf,.55)}
  S.st=p.state;if(S.pend&&clock>S.pt&&alive()&&['ready','block','recover','emote'].includes(p.state)){const w=S.pend;S.pend='';p.shot=0;inp.held=null;wield(w);sfx.pick('w');V3.shock(p.x,p.y,1.6,'#ffd75a');banner('奪下'+wp.nm,wp.tip.split('；')[0],GOLD_);sendCoop()}}
{const s0=startCoop;startCoop=function(prac){s0(prac);if(on())begin()}}
{const s0=stepCoop;stepCoop=function(dt){const c=coop;s0(dt);if(coop===c&&on())watch(dt)}}
{const s0=swing;swing=function(n2){if(on()&&!n2){Y_.att++;if(p.feinted)Y_.fei++;S.use[p.w]=(S.use[p.w]||0)+1;Y_.dirs[p.adir]=(Y_.dirs[p.adir]||0)+1;let s=0;for(const k in Y_.dirs){s+=Y_.dirs[k];if(Y_.dirs[k]>(Y_.dirs[Y_.top]||0))Y_.top=k}Y_.share=(Y_.dirs[Y_.top]||0)/s}return s0(n2)}}
{const d0=foeDown;foeDown=function(f){d0(f);if(on()&&!f.ally)down(f)}}
{const d0=downMe;downMe=function(){if(on()){const f=coop.ents.get(S.foe);S.by=f?f.nm:''}d0()}}
/* 外觀用十二職業的模型 */
{const r0=V3.render;V3.render=function(L,cm,dt){if(on())for(const a of L){const f=a.foe&&coop.ents.get(a.id);if(f&&f.look){a.K=f.look;a.suit=f.look}}return r0(L,cm,dt)}}
/* 場間面板：下一個對手、他知道你什麼、奪來的武器 */
function panel_(){if(!on()||scene!=='fight'||paused||endT||wheel||!resting())return;const q=S.next,T=['下一場 '+q.n+' / '+N+'　'+q.nm+'・'+WPN[q.w].nm],w0=S.kn.map(k=>'他知道你'+k.n+'，'+k.d),w=Math.min(W-16,Math.max(tw(T[0]),...w0.map(t=>tw(t)),150)+28),h=24+(w0.length||1)*16,x=W/2-w/2|0,y=ban?104:46;
  panel(x,y,w,h,.82);text(T[0],W/2,y+4,GOLD,1,1);if(w0.length)w0.forEach((t,i)=>text(t,W/2,y+21+i*16,'#8cc0ec',1,1));else text('他還摸不清你的習慣',W/2,y+21,STEEL,1,1);
  // 奪來的武器：一列放不下就換行
  const G=S.got.map((id,i)=>[id,(i<9?i+1+' ':'')+WPN[id].nm]),R=[[]];let l=0;for(const g_ of G){const k=tw(g_[1])+14;if(l+k>Math.min(W-24,440)){R.push([]);l=0}R[R.length-1].push([...g_,k]);l+=k}
  let Y=H-112-R.length*18;text('滾輪或數字鍵選武器，Enter 直接開打',W/2,Y-17,STEEL,1,1);for(const r of R){let X=W/2-r.reduce((s,q)=>s+q[2],0)/2|0;for(const[id,t,k]of r){const o=id===p.w&&!S.pend;panel(X,Y,k-3,16,.85);if(o)rect(X+1,Y+1,k-5,14,GOLD);text(t,X+5,Y,o?INK:PAPER,1,0,o?'':undefined);X+=k}Y+=18}}
{const h0=hud;hud=function(){h0();panel_()}}
/* 結算文字 */
const title=()=>coop.over==='win'?'百兵之主':'倒在第 '+coop.wave+' 場',note=()=>(coop.over==='win'?'連影子都贏不了你':(S.by?'敗給'+S.by+'。':'')+(S.won?'連勝 '+S.won+' 場，奪下 '+(S.got.length-1)+' 把武器':'先看懂他的連段，再找空檔'))+(SET.stk?'　最佳 '+SET.stk+' 場':'');
return{N,df,spawn,intro,rest,wheel:wheel_,key,title,note,plan,get S(){return S},get H(){return Y_}}})();
