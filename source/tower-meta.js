/* ================= 爬塔的局外成長和結算 =================
   塔印：每過 5 層 1 個，每個 BOSS 再 2 個，過層當下就存檔。只能解鎖新卡、新事件和起始選項，不加血也不加攻擊。
   存在自己瀏覽器的 honor-tower，和原本的設定分開。全部解鎖後就不再發。
   結算是自己的一層網頁（#tw），蓋住原本的結算；按鈕用 ui.js 的 act('again')、act('lobby')。 */
const META=(()=>{
const on=RUN.on,H=RUN.hooks,rm=()=>RUN.R,KEY='honor-tower';
const D={s:0,u:[]};
const LOCK={jiao:3,qing:3,zhai:3,feih:3,poch:3,yinx:3,daoq:4,liao:4,yida:5};
const ST={
  school:{n:'流派開局',d:'開局選一個流派拿一張，第一次小獎勵取消',c:3},
  rich:{n:'帶錢開局',d:'開局有 40 銀兩，第一次小獎勵取消',c:3},
  debt:{n:'背債開局',d:'開局拿一張代價卡，再拿一張稀有卡',c:3}};
const EVL={ev4:{n:'沒人看守的車隊',d:'新事件：搶銀兩，下一層打精英',c:2,i:4},ev5:{n:'換命鏡',d:'新事件：普通卡換稀有卡',c:2,i:5}};
const ALL=[...Object.keys(EVL).map(id=>({id,...EVL[id],g:'事'})),...Object.keys(ST).map(id=>({id,...ST[id],g:'始'})),...Object.keys(LOCK).map(id=>({id,n:RUN.CARD[id].n,d:RUN.CARD[id].d+(RUN.CARD[id].w?'，但'+RUN.CARD[id].w:''),c:LOCK[id],g:RUN.SCH[RUN.CARD[id].s][1],s:RUN.CARD[id].s}))];
function load(){D.s=0;D.u=[];try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');D.s=clamp(+o.s|0,0,99);if(Array.isArray(o.u))D.u=ALL.map(a=>a.id).filter(id=>o.u.includes(id))}catch(e){}}
function store(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
load();
const has=id=>D.u.includes(id),left=()=>ALL.filter(a=>!has(a.id));
/* 剩下的東西買得完就不再發 */
function seal(n){const need=left().reduce((a,b)=>a+b.c,0),m=Math.min(n,Math.max(0,need-D.s));if(m<=0)return;D.s+=m;rm().sl=(rm().sl|0)+m;store()}
function unlock(id){const a=ALL.find(a=>a.id===id);if(!a||has(id)||D.s<a.c)return false;D.s-=a.c;D.u.push(id);(rm().nu=rm().nu||[]).push(id);store();return true}
H.pool=id=>!LOCK[id]||has(id);
H.evs=()=>[0,1,2,3].concat(Object.keys(EVL).filter(has).map(id=>EVL[id].i));

/* ---------- 過層：發塔印。towerRecord 每過一層每台電腦都會叫一次 ---------- */
{const r0=towerRecord;towerRecord=function(n){const R=rm();if(on()&&n>(R.ln|0)){R.ln=n;if(n%5===0)seal(1);if(n%10===0)seal(2)}r0(n)}}
{const b0=H.begin;H.begin=()=>{b0&&b0();const R=rm();R.b0=SET.tower|0;R.ln=coop.wave}}
{const p0=phase;phase=function(ph){p0(ph);if(on()&&(ph==='lose'||ph==='win')&&!rm().end){const R=rm();R.end=1;if(!R.sl&&coop.wave-(lobby.host().tf||1)>=1)seal(1);sendCoop()}}}

/* ---------- 起始選項 ---------- */
/* 連線時房主不知道別人有沒有起始選項，所以一律開；沒有的人會立刻算選好 */
H.startStage=()=>Net.on||Object.keys(ST).some(has);
const opt=(n,d,c,f)=>({n,d,c,f}),add=(...L)=>rm().Q.splice(1,0,...L.filter(Boolean));
function schoolDlg(){return{t:'選流派',o:H.own.split('').map(s=>opt(RUN.SCH[s][0],'',RUN.SCH[s][2],()=>{const d=RUN.cardDlg('small',RUN.SCH[s][0],id=>RUN.CARD[id].s===s);add(d)})),auto(){this.o[0].f()}}}
function startDlg(){const L=Object.keys(ST).filter(has);if(!L.length)return null;const F={
    school(){rm().sk=1;add(schoolDlg())},rich(){rm().sk=1;rm().ag=(rm().ag|0)+40},
    debt(){add(RUN.cardDlg([0,60,40],'代價',id=>RUN.CARD[id].s==='c'),RUN.cardDlg([0,100,0],'稀有獎勵',id=>RUN.CARD[id].r===1&&!'cx'.includes(RUN.CARD[id].s)))}};
  return{t:'怎麼開局',o:[opt('照常','從零開始','#b8c4dc',()=>{}),...L.map(id=>opt(ST[id].n,ST[id].d,GOLD,F[id]))],auto(){}}}
H.build.start=G=>[startDlg(),...RUN.build.start(G)];
H.build.pick=G=>{const L=RUN.build.pick(G),R=rm();if(R.sk&&RUN.rewardOf(G.n)==='small'){R.sk=0;say('這次的小獎勵已經在開局用掉',STEEL,0,120);return L.slice(1)}return L};

/* ---------- 結算 ---------- */
const css=document.createElement('style');css.textContent=`
.tw-end #ui{visibility:hidden}
#tw{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(14,10,16,.66);overflow:auto}
.tw-end #tw{display:flex}
#tw .b{width:calc(var(--p)*410);max-width:96vw;margin:auto;padding:calc(var(--p)*12) calc(var(--p)*18);border-image:var(--f-card) 10 fill/calc(var(--p)*10);image-rendering:pixelated}
#tw .h{display:flex;justify-content:space-between;align-items:center;gap:calc(var(--p)*10);margin-bottom:calc(var(--p)*7)}#tw h2{margin:0}#tw .h p{text-align:right;color:var(--steel)}#tw .new{color:var(--gold)}
#tw .p{display:grid;grid-template-columns:calc(var(--p)*78) 1fr auto;gap:calc(var(--p)*8);align-items:center;padding:calc(var(--p)*5) 0;border-top:var(--p) solid var(--brass-d)}
#tw .p b{font-weight:400;display:block;white-space:nowrap;overflow:hidden}#tw .p small{font-size:inherit;color:var(--steel);display:block}
#tw .k{display:flex;flex-wrap:wrap;gap:calc(var(--p)*2) calc(var(--p)*9)}#tw .k span{display:flex;align-items:center;gap:calc(var(--p)*2)}
#tw .p>em{font-style:normal;color:var(--steel);text-align:right}#tw .p>em u{text-decoration:none;color:var(--paper);margin-left:calc(var(--p)*4)}
#tw .s{display:flex;align-items:center;gap:calc(var(--p)*5);padding-top:calc(var(--p)*7);border-top:var(--p) solid var(--brass-d);color:var(--gold)}#tw .s i{font-style:normal;color:var(--jade)}
#tw .l{display:flex;flex-wrap:wrap;gap:calc(var(--p)*3);margin:calc(var(--p)*5) 0 calc(var(--p)*3)}
#tw .l .btn{display:flex;align-items:center;gap:calc(var(--p)*4);padding:calc(var(--p)*2) calc(var(--p)*7)}#tw .l .btn img{width:calc(var(--p)*14)}
#tw .d{min-height:calc(var(--p)*17)}
#tw .f{display:flex;justify-content:flex-end;gap:calc(var(--p)*6);margin-top:calc(var(--p)*7)}#tw .f .btn{padding:calc(var(--p)*4) calc(var(--p)*14)}
#tw img{image-rendering:pixelated;vertical-align:middle}
`;document.head.append(css);
const box=document.createElement('div');box.id='tw';document.body.append(box);let html='',tip='';
const chips=C=>TUI.cnts(C).map(([s,n])=>`<span>${TUI.img(icoU(TUI.SI[s],RUN.SCH[s][2]),14)}${RUN.SCH[s][0]} ${n}</span>`).join('')||'<span style="color:var(--steel)">沒拿到卡片</span>';
/* 主要流派：張數最多的那個，至少兩張 */
const style=C=>{const s=H.own.split('').map(s=>[s,RUN.count(s,C)]).sort((a,b)=>b[1]-a[1])[0];return(H.tagOf?H.tagOf(C):'')+(s[1]>1?RUN.SCH[s[0]][0]+'流':'混搭')};
function page(){const c=coop,R=rm(),w=c.over==='win',rec=(w?TTOP:c.wave)>0&&(SET.tower|0)>(R.b0|0),me=[Net.peers.get(Net.me)?.name||'你',R.cards,[stat.kills,Math.round(stat.dmg),stat.perfect]],P=[me,...mates().map(m=>[m.name,m.rn?m.rn.c:{},m.s])],L=left().sort((a,b)=>a.c-b.c);
  return`<div class="b"><div class="h"><h2 class="ttl">${w?'登上塔頂':'倒在第 '+c.wave+' 層'}</h2><p>最高過了 ${SET.tower|0} 層${rec?'<br><span class="new">新紀錄</span>':''}</p></div>
${P.map(([n,C,s])=>`<div class="p"><div><b>${esc(n)}</b><small>${style(C)}</small></div><div class="k">${chips(C)}</div><em>擊倒<u>${s[0]}</u>　彈刀<u>${s[2]}</u></em></div>`).join('')}
<div class="s">${TUI.img(icoU('t',GOLD),14)}<span>塔印 ${D.s}${R.sl?'（這次 +'+R.sl+'）':''}</span>${(R.nu||[]).length?'<i>新解鎖：'+R.nu.map(id=>ALL.find(a=>a.id===id).n).join('、')+'</i>':''}</div>
${L.length?`<div class="l">${L.map(a=>`<button class="btn" data-u="${a.id}"${D.s<a.c?' disabled':''}>${a.n}<img src="${icoU('t',D.s<a.c?DIM:GOLD)}" alt="塔印">${a.c}</button>`).join('')}</div><p class="d">${tip||'用塔印解鎖新的卡片、事件和開局方式'}</p>`:'<p class="d">全部解鎖了</p>'}
<div class="f">${Net.on?'<button class="btn main" data-t="lobby">回到大廳</button>':'<button class="btn" data-t="lobby">換職業</button><button class="btn main" data-t="again">再爬一次</button>'}</div></div>`}
function show(){const v=on()&&scene==='end'&&!sub_;if(!v){if(html){html=tip='';box.innerHTML='';document.body.classList.remove('tw-end')}return}
  const h=page();if(h===html)return;const first=!html,a=document.activeElement?.dataset?.u;html=h;box.innerHTML=h;document.body.classList.add('tw-end');const b=!first&&a&&box.querySelector(`[data-u="${a}"]`)||first&&box.querySelector('.f .main');b&&b.focus({preventScroll:true})}
{const d0=draw;draw=function(dt){d0(dt);show()}}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.t)act(b.dataset.t);else if(unlock(b.dataset.u)){sfx.perfect();tip='';show()}});
for(const t of['mouseover','focusin'])box.addEventListener(t,e=>{const b=e.target.closest('[data-u]'),p_=box.querySelector('.d');if(b&&p_){const a=ALL.find(a=>a.id===b.dataset.u);p_.textContent=a.n+'：'+a.d}});
/* 還缺塔印嗎：手上的已經夠買完全部就不缺 */
const room=()=>left().reduce((a,b)=>a+b.c,0)>D.s;
return{room,D,ALL,LOCK,has,left,seal,unlock,load,startDlg,style}})();
window.towerMeta=META;
