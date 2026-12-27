/* ================= 選單介面（網頁元素） ================= */
const MODES=[0,3,2,1,4,5],SAY=['來戰！','等我一下','手下留情','再來一場'];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function setKit(k,v){const K=Net.state.char||SET.char,L={...(SET.lo||{})};L[K]={...kit(K),[k]:v};SET.lo=L;save();sfx.ui()}
/*MENU2*/
/* 小圖示：流派、路線的圖案和武器，跟遊戲裡同一套 */
const im=(id,c=GOLD)=>`<img src="${icoU(id,c)}" alt="">`,MIC=['n','r','E','x','t','z'],NIC={net:'x',solo:'n',prac:'u',les:'v',lskip:'x',resume:'n',back:'n',set:'m',help:'v',quit:'X'};
let netMsg='',busy=false,back='title',toastT=0;
const touch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
const nav=(L,cls_='')=>`<div class="nav ${cls_}">`+L.map(([a,t,s])=>`<button data-a="${a}">${NIC[a]?im(NIC[a],a==='quit'?STEEL:GOLD):''}<b>${t}</b>${s?`<small>${s}</small>`:''}</button>`).join('')+'</div>';
const seg=(a,L,v,dis)=>`<div class="seg">`+L.map((t,i)=>`<button data-a="${a}:${i}" aria-pressed="${i===v}"${dis?' disabled':''}>${t}</button>`).join('')+'</div>';
const floorSeg=(v,lk)=>`<div class="seg">`+TSTART.map(n=>`<button data-a="tfl:${n}" aria-pressed="${n===v}"${lk||n>(SET.tower|0)+1?' disabled':''}>${n}</button>`).join('')+'</div>';
const MAPN=['輪流',...MAP.ALL.map(k=>MAP.NM[k])];
/* 玩法：名稱與一句說明，順序跟 MODES 一樣 */
const MNM=['闖關','猛獸場','大混戰','玩家混戰','爬塔','連戰奪刃'],MTIP=['人和野獸輪番上場，共七波','全是野獸，最後是獸王巨熊','各陣營互相攻擊，坐收漁利','玩家互打，先贏兩回合獲勝','五十層，每十層一個 BOSS','一對一，贏了就拿走對手的武器'];
const hasPn=()=>boxed()&&!!BOX.pn,key=k=>`<kbd>${k}</kbd>`;
/* 可以點的小方塊；data-t 是滑過去時在面板底下顯示的一句說明 */
const chip=(a,t,on,tip,dis)=>`<button data-a="${a}" aria-pressed="${!!on}" data-t="${esc(tip||'')}"${dis?' disabled':''}>${t}</button>`;
/* 右側面板：配裝。上面四格是現在的搭配，點一格就在下面列出可以換的東西 */
const pips=(t,n)=>`<span class="pip">${t}<i>${[1,2,3,4,5].map(i=>`<b${i<=n?' class="on"':''}></b>`).join('')}</i></span>`;
function tryInfo(s,id){const C=CLS[id],w=s===1?WPN[id]:null,k=s>1?trySk(s,id):'',R=w&&w.rng,five=v=>clamp(Math.round(v),1,5);
  const m=s===0?`<span>${WPN[C.w].nm}</span>`:w?pips('傷害',five(R?R.dm/8:w.dmg*(w.dual?2:1)*3))+pips('速度',five(5.6-2.6*w.wind))+pips('距離',R?5:five(2.4+3.2*w.reach)):`<span>鬥志 ${s===3?3:1} 格</span><span>冷卻 ${Math.round(cdOf(k,s-1)*10)/10} 秒</span>${SK[k].ub?'<span class="ub">不能擋</span>':''}`;
  return`<h3>${tryNm(s,id)}</h3><div class="meta">${m}</div><p>${esc(tryTip(s,id).replace('（不能擋）',''))}</p>${s===1&&FEEL2[id]?`<p>連段中按右鍵接「${FEEL2[id][0][4].n}」，跑起來砍是衝刺擊</p>`:''}`}
function pnKit(){const s=TRY.s,cur=tryCur(s),own=p.w===CLS[Net.state.char].w;
  return`<aside class="pn kit" aria-label="配裝"><header><h2>配裝</h2><button class="btn x" data-a="pn" aria-label="關閉配裝">關閉${key('B')}</button></header>
  <div class="slots">${[0,1,2,3].map(i=>`<button data-a="sl:${i}" aria-pressed="${i===s}" aria-label="${TRYN[i]}：${tryNm(i,tryCur(i))}">${key(i+1)}<small>${['','','C','V'][i]}</small><b>${tryNm(i,tryCur(i))}</b></button>`).join('')}</div>
  <div class="opts o${s}">${tryIds(s).map(id=>`<button data-a="op:${id}" data-o="${id}" aria-pressed="${id===cur}">${s===1?`<img src="${wicoU(id)}" alt="">`:''}<span>${tryNm(s,id)}</span></button>`).join('')}</div>
  <div class="info" role="status">${tryInfo(s,cur)}</div>
  ${s===1&&!own?`<button class="lnk" data-a="wp:0">${boxed()?'只在這裡試用，開打時會換回':'換回'}${WPN[CLS[Net.state.char].w].nm}</button>`:''}
  <div class="demo"><span>試招</span>${[0,1,2].map(i=>`<button class="btn" data-a="demo:${i}">${key('ECV'[i])}${SK[skOf(i)].nm}</button>`).join('')}</div>
  ${boxed()?`<div class="ln"><span>陪練</span><div class="chips">${SPARN.map((t,i)=>`<button data-a="spar:${i}" aria-pressed="${(coop.spar|0)===i}">${t}</button>`).join('')}</div></div>`:''}</aside>`}
/* 滑過選項先看說明，移開就回到現在選的 */
for(const t of['mouseover','focusin'])ui.addEventListener(t,e=>{const q=ui.querySelector('.kit .info');if(!q||!trying())return;const b=e.target.closest('[data-o]');q.innerHTML=tryInfo(TRY.s,b?b.dataset.o:tryCur(TRY.s))});
/* 右側面板：規則 */
function pnRule(){const h=lobby.host(),lk=!Net.state.host||!!lobby.goT,on=Net.on;
  return`<aside class="pn" aria-label="規則"><header><h2>規則</h2><button class="btn x" data-a="pn" aria-label="關閉">Esc</button></header>${lk&&on?'<p class="pas">由房主決定</p>':''}
  <div class="modes">${MODES.map((m,i)=>m===1&&!on||m===5&&on?'':`<button data-a="mode:${i}" aria-pressed="${h.mode===m}"${lk?' disabled':''}>${im(MIC[i],h.mode===m?'#fff3c4':BRASS)}<b>${MNM[i]}</b>${h.mode===m?`<small>${MTIP[i]}</small>`:''}</button>`).join('')}</div>
  ${h.mode===4?`<div class="ln"><span>起點</span>${floorSeg(h.tf||1,lk)}</div><p class="tip">${SET.tower?'最高第 '+SET.tower+' 層。':''}打倒 BOSS 會解鎖新起點</p>`:`<div class="ln"><span>難度</span><div class="chips">${DIFF.map((d,i)=>chip('rdf:'+i,d.nm,h.df===i,d.tip,lk)).join('')}</div></div>
  <div class="ln"><span>地圖</span><div class="chips">${MAPN.map((t,i)=>chip('rmap:'+i,t,(h.map|0)===i,'',lk)).join('')}</div></div>
  ${on&&h.mode!==1?`<div class="ln"><span>誤傷</span><div class="chips">${chip('ff:0','關',!h.ff,'砍不到隊友',lk)}${chip('ff:1','開',h.ff,'砍到隊友會受傷',lk)}</div></div>`:''}<p class="tip" role="status">${esc(BOX.tip||DIFF[h.df].tip)}</p>`}</aside>`}
const flag=(id,s)=>s?`<div class="flag on${s.ready||s.host?' rdy':''}${id===Net.me?' me':''}"><i>${GLY[s.char]||''}</i><span>${esc(s.name)}</span><em>${s.host?'房主':s.ready?'好了':'試招中'}</em></div>`:'<div class="flag"><i></i><span>空位</span><em>最多 '+MAXP+' 人</em></div>';
const HELP=[['按鍵',()=>`<dl class="keys">${[['W A S D','走動'],['Shift','奔跑'],['左鍵','揮砍，或射箭'],['右鍵 / F','突刺，能穿騎士板甲'],['滑鼠','轉視角、選出刀方向'],['按住 Q','格擋；連按彈不開刀，還花體力'],['空白鍵','閃步，按兩下翻滾'],['挨打時空白鍵','掙脫，花體力推開旁邊的人，七秒一次'],['E / C','招式，花一格鬥志'],['V','絕技，花三格鬥志'],['X','丟旁邊的東西，沒東西就肩撞'],['G','換上地上的裝備'],['Tab','鎖定，滾輪換目標'],['按住 R','救起倒地的隊友'],['按住 T','做動作'],['1 2 3 4','練習場和大廳：換職業、武器、招式'],['B','練習場和大廳：打開配裝'],['M','靜音']].map(([a,b])=>`<dt>${a.split(' ').map(k=>/^(按住|\/|挨打時.*)$/.test(k)?`<span>${k.replace('空白鍵','')}</span>`+(k.includes('空白鍵')?'<kbd>空白鍵</kbd>':''):`<kbd>${k}</kbd>`).join('')}</dt><dd>${b}</dd>`).join('')}</dl>`],
  ['攻防',()=>`<ul class="tips">${['盾牌亮起的瞬間按 Q 是彈刀。連彈幾次，對手就會破勢','架勢條滿了就破勢，這時砍中就是處決','按住左鍵舉刀，中途換方向可以騙招','推撞和過肩摔破格擋，格擋和彈刀剋揮砍','騙招剋彈刀，突刺打斷起手，翻滾躲推撞','<em>紫光的攻擊不能擋，要翻滾。</em>閃過後下一刀特別痛','放招有起手，會被打斷。按 Q 或空白鍵可以收招','連續砍中三下，第三下特別重。背後砍也更痛'].map(t=>`<li>${t}</li>`).join('')}</ul>`],
  ['場地',()=>`<ul class="tips">${['把人撞上柱子、圍欄、戰鼓或別人，都會受傷','砍火藥桶會把它打飛','油碰到火會燒起來，著火時翻滾可以滅火','飛來的箭可以擋，抓準時機還能打回去','打掉盔甲後再重擊同一個部位，會斷手斷腳'].map(t=>`<li>${t}</li>`).join('')}</ul>`]];
let hp_=0;
const PAGES={
  title:()=>`<div class="col"><h1>榮耀戰魂</h1>${nav([['net','多人連線'],['solo','單人'],['les','教學關'],['prac','練習場']],'big')}<div class="mini"><button data-a="set">設定</button><button data-a="help">操作說明</button></div>${touch?'<p>這個遊戲需要滑鼠和鍵盤</p>':SET.trained?'':'<p>第一次玩，先進教學關</p>'}<span class="ver">v${VER}</span></div>`,
  net:()=>`<div class="netc"><h2>多人連線</h2><label for="nick">你的名字</label><input type="text" id="nick" maxlength="8" autocomplete="off" placeholder="取個名字" value="${esc(SET.name)}"${busy?' disabled':''}><button class="btn main" data-a="host"${busy?' disabled':''}>開新房間</button><hr><label for="code">朋友給的房號</label><div class="row"><input type="text" id="code" maxlength="4" autocomplete="off" spellcheck="false" placeholder="四個字"${busy?' disabled':''}><button class="btn" data-a="join"${busy?' disabled':''}>加入</button></div><p id="nmsg" role="status" style="color:${busy?'var(--steel)':'#ff9a7a'}">${esc(netMsg)}</p><div class="mini"><button data-a="title">返回</button></div></div>`,
  set:()=>{const R=(k,t,a,b,s,u)=>`<label for="s-${k}">${t}</label><div><input type="range" id="s-${k}" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${SET[k]}"> <output>${SET[k]}${u}</output></div>`;
    return`<div class="sheet"><div class="shead"><h2>設定</h2><button class="btn main" data-a="back">完成</button></div><div class="set">${R('sens','滑鼠靈敏度',30,250,10,'%')}${R('vol','音量',0,100,5,'%')}${R('mus','音樂',0,100,5,'%')}${R('shake','畫面晃動',0,100,10,'%')}<label>像素大小</label>${seg('pix',['粗','標準','細','清晰'],SET.pix)}<label>沒鎖定時</label>${seg('lk',['角色面向敵人','鏡頭也跟著轉','自己轉視角'],SET.lk|0)}<label>上下視角</label>${seg('inv',['一般','反轉'],SET.inv)}<label>受傷效果</label>${seg('blood',['火花','濺血'],SET.blood)}<label>自動畫質</label>${seg('auto',['關','開'],SET.auto)}<label>斷肢效果</label>${seg('limb',['關','開'],SET.limb)}</div></div>`},
  help:()=>`<div class="sheet help"><div class="shead"><h2>操作說明</h2>${seg('hp',HELP.map(h=>h[0]),hp_)}<button class="btn main" data-a="back">返回</button></div><div class="hb">${HELP[hp_][1]()}</div></div>`,
  les:()=>LES.page(),
  pause:()=>{if(LES.on())return`<div class="sheet slim"><h2>暫停</h2>${nav([['resume','繼續'],['lskip','跳過這課'],['les','選課'],['set','設定'],['quit','離開']])}</div>`;const M=TUI.sheet();return`<div class="sheet ${M?'two':'slim'}"><div><h2>${Net.on?'選單':'暫停'}</h2>${nav([['resume','繼續'],['set','設定'],['help','操作說明'],['quit',Net.on?'離開房間':'離開']])}</div>${M}</div>`},
  menu:()=>{const M=TUI.sheet();return`<div class="sheet ${M?'two':'slim'}"><div><h2>選單</h2>${nav([['back','繼續'],['set','設定'],['help','操作說明'],['quit',Net.on?'離開房間':'回主選單']])}</div>${M}</div>`},
  end:()=>{const pv=coop.pvp,w=pv||coop.over==='win',me=Net.peers.get(Net.me),P=[{n:(me?me.name:'你'),me:1,c:Net.state.char,s:[stat.kills,Math.round(stat.dmg),stat.perfect,stat.rev]},...mates().map(m=>({n:m.name,c:m.char,s:m.s}))],best=i=>P.length>1?P.reduce((a,b)=>b.s[i]>a.s[i]?b:a):null,T=pv?[['首席打手',1]]:[['救命恩人',3],['格擋大師',2],['首席打手',1]],tt=new Map();for(const[t,i]of T){const b=best(i);if(b&&b.s[i])tt.set(b,t)}
    return`<div class="res${P.length>3?' many':''}${w?' win':''}"><i class="stamp" aria-hidden="true">${pv?'霸':w?'勝':'敗'}</i><h2${w?' class="ttl"':''}>${coop.md===5?STK.title():pv?esc(nameOf(coop.champ))+' 稱霸擂台':w?(coop.md===4?'登上塔頂':'擂台是你們的'):'倒在第 '+coop.wave+(coop.md===4?' 層':' 波')}</h2><p>${coop.md===5?esc(STK.note()):pv?'打了 '+coop.wave+' 個回合':w?(coop.md===4?'五十層全部打通':DIFF[coop.df].nm+'難度，全部打完'):P.length>1?'倒地的隊友可以按 R 救起來':'先跑開，再一個一個打'}</p><table><tr><th>名字</th><th>擊倒</th><th>傷害</th><th>彈刀</th>${P.length>1&&!pv?'<th>救援</th>':''}</tr>${P.map(q=>`<tr${q.me?' class="me"':''}><td><i>${GLY[q.c]||''}</i><span>${esc(q.n)}${tt.get(q)?`<small>${tt.get(q)}</small>`:''}</span></td>${q.s.slice(0,P.length>1&&!pv?4:3).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table><div class="row">${Net.on?'<button class="btn main" data-a="lobby">回到大廳</button>':'<button class="btn main" data-a="again">再打一次</button><button class="btn" data-a="lobby">回沙盒</button>'}</div></div>`.replace('擂台是你們的',P.length>1?'擂台是你們的':'擂台是你的')},
  tkit:()=>pnKit(),
  /* 開打前的沙盒：四個角落各一件事，其他收進面板 */
  box:()=>{const S=lobby.seats(),me=Net.state,h=lobby.host(),on=Net.on,mi=MODES.indexOf(h.mode),need=lobby.why();
    return`<div class="tl">${on?`<button class="code" data-a="copy" aria-label="複製房號 ${esc(Net.code)}">${esc(Net.code)}<small>複製</small></button>`:''}</div>
    ${BOX.pn?'':`<div class="tr"><button class="sum" data-a="pn:rule">${im(MIC[mi])}<span>${MNM[mi]}</span><span>${h.mode===4?'第 '+(h.tf||1)+' 層起':DIFF[h.df].nm}</span><span>${h.mode===4?'':MAPN[h.map|0]}</span>${key('O')}</button><button class="btn sq" data-a="menu" aria-label="選單">≡</button></div>`}
    ${on?`<div class="flags${S.length>2?' many':''}">${Array.from({length:Math.min(MAXP,S.length+1)},(_,i)=>flag(S[i],S[i]&&Net.peers.get(S[i]))).join('')}</div>`:''}
    ${BOX.pn?(BOX.pn==='kit'?pnKit():pnRule()):`<div class="br"><button class="btn" data-a="pn:kit">配裝${key('B')}</button>${on?me.host?`<button class="btn main" data-a="start"${lobby.can()&&!lobby.goT?'':' disabled'}>${need||'開始'}${need?'':key('Enter')}</button>`:`<button class="btn${me.ready?'':' main'}" data-a="ready">${me.ready?'取消準備':'準備'}${key('Enter')}</button>`:`<button class="btn main" data-a="go">開始${key('Enter')}</button>`}</div>`}
    ${lobby.goT?`<div class="count">${Math.max(1,3-((performance.now()-lobby.goT)/1000|0))}</div>`:''}`}};
let shown='',html_='';
function page(){return sub_||(paused?'pause':scene==='fight'?boxed()?'box':trying()&&BOX.pn==='kit'?'tkit':'':scene)}
let sub_='';
/* 畫面內容沒變就不重畫，避免打字或焦點被打斷 */
function render(){const s=page();if(s!==shown){html_=null;sfx.ui&&shown&&s&&sfx.ui()}const h=s?PAGES[s]():'';if(h===html_&&ui.dataset.ctl===(trying()&&coop.ctl?'1':'0'))return;const act_=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.a:'',vals=s===shown&&s==='net'?[$('#nick')?.value,$('#code')?.value]:null;html_=h;ui.dataset.s=s;ui.dataset.ctl=trying()&&coop.ctl?1:0;cv.style.cursor=trying()&&!coop.ctl?'pointer':'';ui.innerHTML=h;
  if(vals){if(vals[0]!==undefined)$('#nick').value=vals[0];if(vals[1])$('#code').value=vals[1]}
  const keep=s===shown&&act_&&ui.querySelector(`[data-a="${act_}"]`);if(keep)keep.focus();else if(s!==shown){const f=s==='net'?$(SET.name?'#code':'#nick'):s!=='box'&&s!=='tkit'&&ui.querySelector('.nav button,.btn.main');f&&f.focus({preventScroll:s==='help'})}shown=s;if(!s||(s==='box'||s==='tkit')&&!keep)cv.focus()}
function tell(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2200)}
/* ---------- 大廳 ---------- */
const lobby={host(){return[...Net.peers.values()].find(s=>s.host)||{df:1,mode:0,ff:0}},ping:new Map(),bub:new Map(),goT:0,emq:0,sec:0,hp:'',
  seats(){const h=[...Net.peers].find(([,s])=>s.host);return h&&h[1].seats||(h?[h[0]]:[])},
  // 只有房主排座位，避免每台電腦順序不同
  reseat(){if(!Net.state.host)return;const cur=(Net.state.seats||[Net.me]).filter(x=>Net.peers.has(x));for(const id of Net.peers.keys())if(!cur.includes(id)&&cur.length<MAXP)cur.push(id);if(JSON.stringify(cur)!==JSON.stringify(Net.state.seats))Net.set({seats:cur})},
  changed(id){this.reseat();if(id){const s=Net.peers.get(id);tell(s.name+' 進來了');sfx.drum(.5)}
    const h=[...Net.peers.values()].find(s=>s.host);if(h&&!Net.state.host){const was=this.hp;this.hp=h.phase;if(h.phase==='play'&&was!=='play'&&!this.goT&&(!coop||coop.box))this.go();if(h.phase==='lobby'&&coop&&!coop.box)toLobby();if(h.phase==='lobby'&&this.goT)this.goT=0}if(boxed()||scene==='end')render()},
  left(id){this.ping.delete(id);tell('有人離開了');if(coop&&!coop.box)say('有隊友離線了','#ff8a5a',0,112);else this.reseat();if(boxed())render()},
  event(id,d){if(d.k==='ping')Net.send({k:'pong',to:id,t:+d.t||0});else if(d.k==='pong'&&d.to===Net.me){const v=performance.now()-d.t;if(v>=0&&v<9999)this.ping.set(id,Math.round(v))}
    else if(d.k==='say'&&SAY[d.n]){this.bub.set(id,{t:SAY[d.n],l:2.5});sfx.ui();render()}else coopEvent(id,d)},
  kicked(m){if(coop)endCoop();this.goT=0;sub_='';scene='net';netMsg=m||'';sfx.no();render()},
  go(){this.goT=performance.now();sub_='';BOX.pn='';sfx.drum(1);sfx.drum(1,1);sfx.drum(1,2);sfx.perfect();render()},
  // 房主按開始就算準備好了，只等其他人
  why(){const s=this.seats(),w=s.filter(id=>{const q=Net.peers.get(id);return q&&!q.host&&!q.ready}).length;return s.length<(this.host().mode===1?2:1)?'混戰要兩個人':w?'等 '+w+' 人準備':''},can(){return!this.why()},
  em(i){Net.set({em:[i,++this.emq]});if(EMO[i][0]==='laugh')sfx.laugh();else if(EMO[i][0]==='clap')sfx.clap();else sfx.ui()},
  tick(dt){let ch=0;for(const[k,b]of this.bub)if((b.l-=dt)<=0){this.bub.delete(k);ch=1}this.sec+=dt;if(this.sec>.25){this.sec=0;ch=1}if(this.goT&&performance.now()-this.goT>3000){this.goT=0;startCoop();return}if(ch)render()}};
async function enter(host){if(busy)return;audio();const name=clean($('#nick').value),code=$('#code').value.toUpperCase().trim();if(!name){netMsg='先取個名字';render();$('#nick').focus();return}
  if(!host&&!/^[A-Z0-9]{4}$/.test(code)){netMsg='房號是四個英文字母或數字';render();$('#code').focus();return}
  SET.name=name;save();busy=true;netMsg=host?'正在開房間…':'正在加入 '+code+'…';render();
  try{await Net.open(host,host?'':code,{name,char:SET.char,ready:false,phase:'lobby',seats:null,df:SET.df,map:SET.map,mode:SET.mode,tf:towerStart(),ff:SET.ff});busy=false;netMsg='';lobby.ping.clear();lobby.bub.clear();lobby.goT=0;lobby.hp='';lem.clear();lobby.reseat();startBox()}
  catch(e){busy=false;netMsg=e&&e.msg!==undefined?e.msg:'連線失敗，請再試一次';if(netMsg)sfx.no()}render()}
function swap(n){boxChar(CKEY[(CKEY.indexOf(Net.state.char)+n+CKEY.length)%CKEY.length])}
/* 規則改了就存起來，並告訴其他人 */
function rule(d){if(!Net.state.host||lobby.goT)return;for(const k in d)if(k in SET)SET[k]=d[k];save();Net.set(d);sfx.ui()}
/* ---------- 按鈕動作 ---------- */
function act(a){audio();const[k,v]=a.split(':');
  const F={title(){Net.close();busy=false;scene='title';sub_=''},net(){scene='net';netMsg=''},solo(){soloBox()},prac(){startPrac()},les(){LES.leave()},lc(){LES.start(+v)},lskip(){LES.skip()},set(){sub_='set'},menu(){sub_='menu';boxCtl(0)},hp(){hp_=clamp(+v,0,HELP.length-1)},pn(){if(v==='kit'||BOX.pn==='kit'&&!v){tryPanel();return}BOX.pn=v===BOX.pn?'':v||'';BOX.tip='';boxCtl(0)},kit(){tryPanel(1)},sl(){TRY.s=clamp(+v,0,3);sfx.ui()},op(){const s=TRY.s;trySet(s,v);if(s>1)tryDemo(s-1)},demo(){tryDemo(clamp(+v,0,2))},wp(){if(trying())boxWpn(+v?WID[(WID.indexOf(p.w)+ +v+WID.length)%WID.length]:CW[Net.state.char])},spar(){boxSpar(+v)},kc(){trySet(2,v)},kv(){trySet(3,v)},help(){sub_='help'},back(){const m=sub_;sub_=boxed()&&m!=='menu'?'menu':''},
    ch(){trying()?boxChar(v):(SET.char=v,save());BOX.tip=''},limb(){SET.limb=+v;save()},auto(){SET.auto=+v;ql=0;V3.shadow(1024);save();fit()},go(){startSolo(SET.char)},again(){const c=SET.char;endCoop();startSolo(c)},
    pix(){SET.pix=+v;save();fit()},inv(){SET.inv=+v;save()},lk(){SET.lk=+v;LK.id=null;save()},blood(){SET.blood=+v;save()},
    host(){enter(true)},join(){enter(false)},copy(){(navigator.clipboard?navigator.clipboard.writeText(Net.code):Promise.reject()).then(()=>tell('房號已複製'),()=>tell('請直接把房號唸給朋友'))},
    leave(){Net.close();lobby.goT=0;scene='net';netMsg=''},rdf(){BOX.tip='';rule({df:+v})},mode(){const m=MODES[+v];BOX.tip='';if(!Net.on)SET.crs=Math.max(0,[0,3,2,4,5].indexOf(m));if(Net.on)rule({mode:m});else{save();Net.set({mode:m});sfx.ui()}},tfl(){SET.tfl=+v;rule({tf:+v})},rmap(){rule({map:+v})},ff(){rule({ff:+v})},sw(){swap(+v)},em(){emote(+v)},
    say(){if(!SAY[+v])return;Net.send({k:'say',n:+v});lobby.bub.set(Net.me,{t:SAY[+v],l:2.5});sfx.ui()},ready(){if(!lobby.goT){Net.set({ready:!Net.state.ready});sfx.drum(.7)}},start(){if(Net.state.host&&lobby.can()&&!lobby.goT){Net.set({phase:'play',ready:true});lobby.go()}},
    resume(){paused=false;if(coop&&coop.prac&&!coop.box)coop.ctl=1;lock()},quit(){paused=false;sub_='';lobby.goT=0;const on=Net.on;endCoop();Net.close();scene=on?'net':'title';netMsg=''},lobby(){toLobby()}};
  if(F[k]){F[k]();render()}}
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){act(b.dataset.a);if(e.detail&&trying()&&!sub_)cv.focus()}});
/* 滑過或選到時，在面板底下顯示一句說明 */
for(const t of['mouseover','focusin'])ui.addEventListener(t,e=>{const b=e.target.closest('[data-t]'),q=ui.querySelector('.pn .tip[role]');if(b&&q&&b.dataset.t)q.textContent=BOX.tip=b.dataset.t});
ui.addEventListener('mouseover',e=>{const b=e.target.closest('.nav button');if(b&&document.activeElement!==b&&!/INPUT/.test(document.activeElement.tagName))b.focus()});
ui.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;SET[k]=+e.target.value;e.target.nextElementSibling.textContent=SET[k]+'%';html_=null;save();audio();if(k==='vol'&&out){out.gain.value=mute?0:SET.vol/100;sfx.ui()}});
/* ---------- 遊戲輸入 ---------- */
const playing=()=>scene==='fight'&&!paused&&!!coop&&!(coop.box&&sub_);
function pause(){if(boxed()){if(coop.ctl)boxCtl(0);return}if(playing()&&!endT){paused=true;sub_='';wheel=null;inp.held=null;for(const k of['w','a','s','d','q','r','sh'])inp[k]=0;unlock();render()}}
addEventListener('mousemove',e=>{if(!playing())return;const x=clamp(e.movementX,-150,150),y=clamp(e.movementY,-150,150);
  if(wheel){wheel.x+=x;wheel.y+=y;const L=Math.hypot(wheel.x,wheel.y);if(L>60){wheel.x*=60/L;wheel.y*=60/L}const n=wheel.say?SAY.length:8;wheel.i=L>16?Math.round((Math.atan2(wheel.x,-wheel.y)/6.283+1)*n)%n:-1;return}if(coop.prac&&!coop.ctl)return;
  mv[0]+=x;mv[1]+=y;const L=Math.hypot(...mv),R=46;if(L>R){mv[0]*=R/L;mv[1]*=R/L}
  if(freeLook()){const s=SET.sens/100;coop.cy=wrap(coop.cy+x*.0032*s);coop.cp=clamp(coop.cp+y*.0022*s*(SET.inv?-1:1),-.35,.75)}});
cv.addEventListener('mousedown',e=>{audio();if(!playing())return;e.preventDefault();cv.focus();if(coop.prac&&!coop.ctl){BOX.ct=clock;boxCtl(1);return}if(document.pointerLockElement!==cv)lock();if(wheel||endT||!alive())return;if(e.button===0)atkBtn('swing');if(e.button===2)atkBtn('thrust')});
addEventListener('mouseup',e=>{if(e.button===0||e.button===2)inp.held=null});
addEventListener('wheel',e=>{if(playing()&&!STK.wheel(e.deltaY>0?1:-1)&&!tryWheel(e.deltaY>0?1:-1)&&clock-(coop.lockT||0)>.2)pickLock(e.deltaY>0?1:-1)},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
const KEY={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ShiftLeft:'sh',ShiftRight:'sh',KeyR:'r',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
addEventListener('keydown',e=>{const c=e.code,inText=e.target.tagName==='INPUT'&&e.target.type==='text';
  if(inText){if(c==='Enter'&&!e.isComposing)enter(e.target.id==='nick'&&!$('#code').value);if(c==='Escape')e.target.blur();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(c==='KeyM'&&!e.repeat){mute=!mute;if(out)out.gain.value=mute?0:SET.vol/100;tell(mute?'已靜音':'聲音開啟');return}
  if(trying()&&!sub_&&!paused&&!e.repeat){const b=document.activeElement,on=b&&b.tagName==='BUTTON';if(tryKey(c)){e.preventDefault();return}
    if(c==='KeyO'&&boxed()){act('pn:rule');return}
    if(c==='Enter'&&!on&&boxed()){e.preventDefault();act(!Net.on?'go':Net.state.host?'start':'ready');return}
    if((c==='Escape'||c==='KeyP')&&(BOX.pn||boxed())){if(BOX.pn==='kit'){TRY.was=0;act('pn')}else BOX.pn?act('pn'):coop.ctl?boxCtl(0):act('menu');return}
    if(BOX.pn&&/^Arrow/.test(c)){e.preventDefault();const B=[...ui.querySelectorAll('.pn button:not(:disabled)')],i=B.indexOf(b),d=c==='ArrowDown'||c==='ArrowRight'?1:-1;if(B.length)B[i<0?0:(i+d+B.length)%B.length].focus();return}
    if(on&&(c==='Space'||c==='Enter'))return}
  if(playing()){if(['Space','ArrowUp','ArrowDown','Tab'].includes(c))e.preventDefault();if(e.repeat)return;if(STK.key(c)||LES.key(c))return;if(KEY[c])inp[KEY[c]]=1;
    if(!endT&&alive()){if(c==='KeyQ'){inp.q=1;blockBtn()}if(c==='Space')dodgeBtn();if(c==='KeyF')atkBtn('thrust');if(c==='KeyE')skillBtn(0);if(c==='KeyC')skillBtn(1);if(c==='KeyV')skillBtn(2);if(c==='KeyG')grab();if(c==='KeyX')ENV.use();if(c==='Tab')toggleLock();if(c==='KeyT')wheel={x:0,y:0,i:-1};if(c==='KeyY'&&coop.box)wheel={x:0,y:0,i:-1,say:1};if(/^Digit[1-8]$/.test(c))emote(+c[5]-1)}
    if(c==='Escape'||c==='KeyP')pause();return}
  if(c==='Escape'){if(sub_)act('back');else if(paused)act('resume');else if(scene==='net'||scene==='les')act('title');return}
  const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[c];if(d&&e.target.type!=='range'){e.preventDefault();const B=[...ui.querySelectorAll('button:not(:disabled)')],i=B.indexOf(document.activeElement);if(B.length)B[(i+d+B.length)%B.length].focus()}});
addEventListener('keyup',e=>{const c=e.code;if(KEY[c])inp[KEY[c]]=0;if(c==='KeyQ')inp.q=0;if(c==='KeyF')inp.held=null;if((c==='KeyT'||c==='KeyY')&&wheel){const i=wheel.i,s=wheel.say;wheel=null;if(i>=0&&playing())s?act('say:'+i):emote(i)}});
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===cv;if(locked&&!l&&!(trying()&&!coop.ctl))pause();locked=l;if(l)mv=[0,-30]});
setInterval(()=>{if(Net.on)Net.send({k:'ping',t:performance.now()})},2000);
addEventListener('pagehide',()=>Net.close());
