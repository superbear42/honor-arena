/* ================= 爬塔的畫面：選卡、商店、神兵、右上角、我的搭配 =================
   放在 tower-boss.js 之後、ui.js 之前。只負責畫，規則都在其他 tower-*.js。
   RUN.hooks.draw 換掉原本的選單畫法，RUN.hooks.side＝1 讓舊的右上角文字不畫。
   飾品（window.towerOrn）還沒裝也能用，會自動略過。 */
const TUI=(()=>{
const on=RUN.on,HK=RUN.hooks,rm=()=>RUN.R,A_=()=>ARMS.A,orn=()=>window.towerOrn;HK.side=1;
const byN=(O,n)=>Object.keys(O).find(k=>(O[k].n||O[k][0])===n);
const MISC={養傷:['L','#8fdc78'],磨練:['u','#ffb03a'],拔刀:['n','#6ab8ff'],賣掉:['s','#ffcf5a'],獻血:['b','#ff5a4a'],搶走:['s','#ffcf5a'],交換:['x','#c9a0ff'],離開:['X',STEEL],照常:['n',STEEL],淬鍊:['m','#ffb04a'],分他血:['L','#e0b080'],全力一砍:['z','#ffb04a'],把心得交給他:['t','#8ad4ff'],打一把神兵:['m','#8ad4ff'],流派開局:['t',GOLD],帶錢開局:['s',GOLD],背債開局:['c','#ff4a6a'],精鍛:['m','#cfe0f0'],名鍛:['m','#6ad0ff'],絕世:['m','#ffcf5a'],塔印:['t','#c9a0ff']},SI={p:'p',b:'b',f:'f',h:'h',e:'e',c:'c',x:'x',d:'d',g:'g'};
const WIC={n:'n',e:'E',r:'r',s:'s',v:'v',m:'m',h:'H'};
/* 一個選項該用什麼圖：飾品、神兵、覺醒、卡片流派、路線、事件 */
function art(o){let k;if(o.ic&&orn())return{cv:orn().icon(o.ic)};if(o.s&&SI[o.s])return{i:SI[o.s]};if(k=byN(ARMS.ARM,o.n))return{w:ARMS.ARM[k].b,arm:1};if((o.tag==='覺醒'||o.tag==='雙覺醒'||/^覺醒/.test(o.n))&&A_().id)return{w:ARMS.ARM[A_().id].b,arm:1};if(k=byN(ARMS.TMP,o.n))return{i:'m'};if(k=byN(PATH.WAY,o.n))return{i:WIC[k]||'v'};if(k=byN(RUN.SCH,o.n))return{i:SI[k]};if(byN(SCN.HIRE,o.n))return{i:'E'};if(/^押/.test(o.n))return{i:'s'};const m=MISC[o.n];return{i:m?m[0]:'v'}}
const kindOf=o=>o.no?'card':o.s==='c'?'cardc':o.ic||art(o).arm?'card2':o.id&&RUN.CARD[o.id]?['card','card1','card2'][RUN.CARD[o.id].r]:'card';
/* 斷行：標點不放在行首 */
function lines(t,w){const L=[''];for(const ch of t){if(tw(L.at(-1)+ch)>w&&!'，。、：！？'.includes(ch))L.push('');L[L.length-1]+=ch}return L.filter(Boolean)}
let seen=null,t0=0;
function dlg(){const D=rm().Q[0];if(!D)return;if(D!==seen){seen=D;t0=clock_t}const T=clock_t-t0,big=D.o.filter(o=>!o.small),sm=D.o.filter(o=>o.small),n=Math.max(1,big.length),gap=8,w=Math.min(152,((W-20)/n|0)-gap),iw=w-22,wide=w>=112;
  g.globalAlpha=Math.min(.58,T*3);rect(0,0,W,H,INK);g.globalAlpha=1;
  const M=big.map(o=>({o,d:lines(o.d||'',iw),c:lines(o.w||'',iw),a:art(o),k:kindOf(o)})),top=M.some(m=>m.a.arm)?62:46,body=Math.max(...M.map(m=>m.d.length+m.c.length)),foot=M.some(m=>m.o.s||m.o.tag&&!/銀$/.test(m.o.tag)),h=top+8+(wide?28:18)+body*15+(foot?22:8),smh=sm.length?30:0,x0=(W-(w+gap)*n+gap)/2|0,free=H-74,y=Math.max(54,(free-h-smh-34)/2+38|0);
  // 標題：「商店　銀兩 78」把錢拿出來畫成銅錢，「斷刀塚：說明」拆成兩行
  let[tt,sub='']=String(D.t).split('：'),ag=null;const m=/　銀兩 (\d+)$/.exec(tt);if(m){ag=m[1];tt=tt.replace(m[0],'')}const left=Net.on?Math.max(0,Math.ceil(coop.t)):0,W2=tw(tt,2),ty=y-(sub?47:34);title(tt,W/2,ty,2,1);
  for(const s of[-1,1]){const X=W/2+s*(W2/2+12);for(let i=0;i<34;i++)rect(X+s*i,ty+11,1,i<22?2:1,i%2&&i>16?BRASSD:BRASS);rect(X+s*-3-1,ty+10,4,4,BRASSL)}
  if(ag!==null){const X=W/2+W2/2+54;ico('s',X,ty+5,1,GOLD);text(ag,X+17,ty+5,GOLD)}if(left)text(left+' 秒',W/2-W2/2-54,ty+5,left<6?RED:PAPER,1,2);if(sub)text(sub,W/2,ty+27,PAPER,1,1);
  M.forEach(({o,d,c,a,k},i)=>{const q=clamp((T-i*.06)*6,0,1),x=x0+i*(w+gap),Y=y+Math.round((1-q)*(1-q)*16),cx=x+w/2|0,al=o.no?.55:1;if(q<=0)return;g.globalAlpha=q;fbox(x,Y,w,h,k,.97);
    // 上半部：淡淡的底色托住圖
    g.globalAlpha=q*(o.no?.05:.16);rect(x+6,Y+6,w-12,top-2,o.c);g.globalAlpha=q*(o.no?.03:.1);rect(x+6,Y+6,w-12,(top-2)/2|0,o.c);g.globalAlpha=q*al;
    if(a.cv){g.imageSmoothingEnabled=false;crest(cx,Y+top/2+4,20,o.c);g.drawImage(a.cv,cx-16,Y+top/2-12|0,32,32)}else if(a.arm)wicon(a.w,cx-26,Y+8,2,o.c);else crest(cx,Y+top/2+4|0,20,o.c,a.i,2);
    keycap(x+9,Y+9,D.o.indexOf(o)+1,!o.no);const pr=/^(\d+) 銀$/.exec(o.tag||'');if(pr){const r=x+w-10,z=tw(pr[1]);text(pr[1],r,Y+10,o.no?'#ff8a7a':GOLD,1,2);ico('s',r-z-16,Y+10,1,o.no?DIM:GOLD)}else if(o.tag==='賣完')text('賣完',x+w-10,Y+10,STEEL,1,2);
    let yy=Y+top+9;const nk=wide&&tw(o.n,2)<=iw+8?2:1;if(nk===2){title(o.n,cx,yy,2,1,mixC(o.c,'#ffffff',.55),o.c);yy+=28}else{text(o.n,cx,yy+(wide?6:0),o.c,1,1);yy+=wide?28:18}
    for(const l of d){text(l,cx,yy,PAPER,1,1);yy+=15}for(const l of c){text(l,cx,yy,'#ff8a7a',1,1);yy+=15}
    const fy=Y+h-21;if(o.s){const cnt=o.s!=='x'?RUN.count(o.s):0,s=RUN.SCH[o.s][0]+(cnt&&wide?' 已有 '+cnt:''),tg=o.tag&&!pr&&o.tag!=='賣完'&&wide?o.tag:'',z=tw(s)+(tg?tw(tg)+10:0),X=cx-z/2|0;text(s,X,fy,mixC(o.c,INK,.15));if(tg)text(tg,X+z,fy,o.tc||STEEL,1,2)}else if(o.tag&&!pr&&o.tag!=='賣完')text(o.tag,cx,fy,o.tc||STEEL,1,1);g.globalAlpha=1});
  if(sm.length){const S=sm.map(o=>({o,s:o.n.replace(/ (\d+) 銀$/,'')+(o.d?'　'+o.d:''),p:(/ (\d+) 銀$/.exec(o.n)||[])[1]})),ws=S.map(q=>tw(q.s)+34+(q.p?tw(q.p)+22:0)),tot=ws.reduce((a,b)=>a+b+6,-6);let x=(W-tot)/2|0;const Y=y+h+8;S.forEach((q,i)=>{const o=q.o;fbox(x,Y,ws[i],22,o.no?'slot':'btn');keycap(x+4,Y+3,D.o.indexOf(o)+1,!o.no);text(q.s,x+25,Y+3,o.no?DIM:PAPER);if(q.p){const X=x+25+tw(q.s)+6;ico('s',X,Y+4,1,o.no?DIM:GOLD);text(q.p,X+15,Y+3,o.no?DIM:GOLD)}x+=ws[i]+6})}}
HK.draw=dlg;
/* 右上角：神兵、銀兩、流派張數、飾品，收成一塊牌子 */
const cnts=C=>{const N={};for(const id in C){const s=RUN.CARD[id].s;N[s]=(N[s]||0)+1}return Object.entries(N).sort((a,b)=>b[1]-a[1])};
function side(){const R=rm(),A=A_(),K=ARMS.ARM[A.id],N=cnts(R.cards),O=orn()&&orn().mine?orn().mine():null,w=116,x=W-w-6;let y=58;const h=24+(K?36:0)+Math.ceil(N.length/4)*18+(O&&O.some(Boolean)?26:0);fbox(x,y,w,h,'hud',.82);y+=5;
  if(K){const a=ARMS.active(),m=ARMS.cap();wicon(K.b,x+5,y+2,1,a?K.c:'#8a7f86');text(K.n,x+36,y+1,a?K.c:STEEL);for(let i=0;i<A.w.length;i++)rect(x+36+tw(K.n)+5+i*7,y+6,5,5,K.c);if(!a)text('放下了',x+36,y+16,STEEL);else if(m)for(let i=0;i<m;i++){const q=Math.min(11,(w-44)/m|0),X=x+36+i*q;rect(X,y+19,q-1,8,INK);rect(X+1,y+20,q-3,6,i<A.n?(A.n>=m&&(clock*8|0)%2?'#ffffff':K.c):'#33222a')}else if(A.tm.length)text(A.tm.map(t=>ARMS.TMP[t].n).join(' '),x+36,y+16,STEEL);y+=34;rect(x+6,y-1,w-12,1,BRASSD)}
  ico('s',x+6,y+2,1,GOLD);text(R.ag|0,x+24,y+1,GOLD);const t=Object.keys(R.cards).length;if(t)text(t+' 張卡',x+w-7,y+1,STEEL,1,2);y+=18;
  N.forEach(([s,n],i)=>{const X=x+6+i%4*27,Y=y+(i/4|0)*18;ico(SI[s],X,Y+1,1,RUN.SCH[s][2]);text(n,X+16,Y,PAPER)});y+=Math.ceil(N.length/4)*18;
  if(O&&O.some(Boolean)){orn().draw=false;O.forEach((q,i)=>{const X=x+16+i*30;fbox(X,y+1,22,22,'slot');if(!q)return;g.globalAlpha=q.on?1:.45;g.drawImage(orn().icon(q.id),X+3,y+4,16,16);g.globalAlpha=1;if(q.k<1)rect(X+3,y+20,16*q.k,2,GOLD)})}}
{const h0=hud;hud=function(){if(orn())orn().draw=false;h0();if(!on()||scene!=='fight'||endT)return;if(!RUN.showing())side()}}
/* 網頁：暫停時看完整的搭配 */
const img=(u,n=28)=>`<img src="${u}" alt="" style="width:calc(var(--p)*${n})">`;
function sheet(){if(!on())return'';const R=rm(),A=A_(),K=ARMS.ARM[A.id],O=orn()&&orn().mine?orn().mine().filter(Boolean):[],L=Object.keys(R.cards),row=(i,n,d,c,w='')=>`<li>${i}<div><b style="color:${c}">${n}</b><p>${d}${w?`<em>${w}</em>`:''}</p></div></li>`;
  const a=K?row(img(wicoU(K.b,K.c),26),K.n,K.d,K.c,K.w)+[...A.w].map(k=>row(img(icoU('z',K.c),14),K[k][0],K[k][1],K.c)).join(''):'';
  const t=A.tm.map(id=>{const q=ARMS.TMP[id];return row(img(icoU('m',q.c),14),q.n,q.d,q.c,q.w)}).join(''),o=O.map(q=>{const z=orn().ORN[q.id];return row(img(orn().icon(q.id).toDataURL(),16),z.n,z.d,z.c,z.w)}).join('');
  const c=L.sort((a,b)=>RUN.CARD[a].s<RUN.CARD[b].s?-1:1).map(id=>{const q=RUN.CARD[id],s=RUN.SCH[q.s];return row(img(icoU(SI[q.s],s[2]),14),q.n+(R.cards[id]>1?'・貳':''),q.d,s[2],q.w)}).join('');
  return`<div class="mine"><h3>我的搭配</h3>${a||t||o||c?`<ul>${a}${t}${o}${c}</ul>`:'<p>還沒拿到東西</p>'}</div>`}
return{art,side,dlg,sheet,img,SI,lines,cnts}})();
window.towerUI=TUI;
