/* ================= 選單介面（網頁元素） ================= */
const CHARS_=CKEY.map(k=>[k,CLS[k].nm,WPN[CLS[k].w].nm,CLS[k].pas]),CTIP=['人和野獸輪番上場，共七波','全是野獸，最後是獸王巨熊','各陣營互相攻擊，坐收漁利'],MODES=[0,3,2,1],SAY=['來戰！','等我一下','手下留情','再來一場'];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kitLine=()=>{const q=kit(SET.char);return'C '+(q.c?SK[q.c].nm:'武器招式')+'，V '+SK[q.v].nm};
function setKit(k,v){const K=(scene==='room'?Net.state.char:0)||SET.char,L={...(SET.lo||{})};L[K]={...kit(K),[k]:v};SET.lo=L;save();sfx.ui()}
let netMsg='',busy=false,back='title',toastT=0;
const touch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
const nav=(L,big)=>`<div class="nav${big?' big':''}">`+L.map(([a,t,s])=>`<button data-a="${a}"><b>${t}</b>${s?`<small>${s}</small>`:''}</button>`).join('')+'</div>';
const seg=(a,L,v,dis)=>`<div class="seg">`+L.map((t,i)=>`<button data-a="${a}:${i}" aria-pressed="${i===v}"${dis?' disabled':''}>${t}</button>`).join('')+'</div>';
const MAPN=['輪流',...MAP.ALL.map(k=>MAP.NM[k])];
const PAGES={
  title:()=>`<div class="col"><h1>榮耀戰魂</h1><p class="sub">亂世擂台：人和野獸，搶同一座擂台</p><span class="ver">v${VER}</span>${nav([['net','三人連線'],['solo','單人闖關'],['prac','練習場'],['set','設定'],['help','操作說明']],1)}<p style="margin-top:calc(var(--p)*5)">${touch?'這個遊戲需要滑鼠和鍵盤':SET.trained?'':'第一次玩，建議先進練習場'}</p></div>`,
  solo:()=>`<div class="col solo"><div class="r"><label>職業</label><div class="seg cls">${CHARS_.map(c=>`<button data-a="ch:${c[0]}" aria-pressed="${SET.char===c[0]}">${c[1]}</button>`).join('')}</div></div><p style="min-height:calc(var(--p)*34)">${CHARS_.filter(c=>c[0]===SET.char).map(c=>c[2]+'，'+c[3])[0]}<br>${kitLine()}</p><div class="r"><label>玩法</label>${seg('crs',['闖關','猛獸場','大混戰'],SET.crs)}</div><p style="">${CTIP[SET.crs]}</p><div class="r"><label>難度</label>${seg('df',DIFF.map(d=>d.nm),SET.df)}</div><p style="">${DIFF[SET.df].tip}</p><div class="r"><label>地圖</label>${seg('map',MAPN,SET.map)}</div><div class="row" style="margin-top:calc(var(--p)*8)"><button class="btn main" data-a="go">開始</button><button class="btn" data-a="kit">配招</button><button class="btn" data-a="title">返回</button></div></div>`,
  kit:()=>{const K=(scene==='room'?Net.state.char:0)||SET.char,q=kit(K),W=WPN[CLS[K].w],row=(k,id,on,t)=>`<button data-a="${k}:${id}" aria-pressed="${on}"><b>${t}</b></button>`,I=q.c||W.sk[1];return`<div class="sheet kit"><h2>${CLS[K].nm}的招式</h2><p>E 是手上武器的招式，會跟著武器換。C 和 V 可以自己選。</p><h3>C　${q.c?SK[I].nm:'武器招式'}</h3><div class="seg cls">${row('kc','',!q.c,'武器招式')}${ARTS.map(id=>row('kc',id,q.c===id,SK[id].nm)).join('')}</div><p class="tip">${q.c?SK[I].tip:'跟著武器換，現在是'+SK[I].nm+'：'+SK[I].tip}</p><h3>V　${SK[q.v].nm}</h3><div class="seg cls">${ULTS[K].map((id,i)=>row('kv',id,q.v===id,SK[id].nm)).join('')}</div><p class="tip">${SK[q.v].tip}</p><button class="btn main" data-a="back">完成</button></div>`},
  net:()=>`<div class="col"><h2>三人連線</h2><label for="nick">你的名字</label><input type="text" id="nick" maxlength="8" autocomplete="off" placeholder="取個名字" value="${esc(SET.name)}"${busy?' disabled':''}><div class="row" style="margin:calc(var(--p)*8) 0"><button class="btn main" data-a="host"${busy?' disabled':''}>開新房間</button></div><label for="code">或輸入朋友給的房號</label><div class="row"><input type="text" id="code" maxlength="4" autocomplete="off" spellcheck="false" placeholder="四個字"${busy?' disabled':''}><button class="btn" data-a="join"${busy?' disabled':''}>加入</button></div><p id="nmsg" role="status" style="min-height:calc(var(--p)*34);margin-top:calc(var(--p)*6);color:${busy?'var(--steel)':'#ff9a7a'}">${esc(netMsg)}</p><div class="row"><button class="btn" data-a="title">返回</button></div></div>`,
  set:()=>{const R=(k,t,a,b,s,u)=>`<label for="s-${k}">${t}</label><div><input type="range" id="s-${k}" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${SET[k]}"> <output>${SET[k]}${u}</output></div>`;
    return`<div class="sheet"><h2>設定</h2><div class="set">${R('sens','滑鼠靈敏度',30,250,10,'%')}${R('vol','音量',0,100,5,'%')}${R('mus','音樂',0,100,5,'%')}${R('shake','畫面晃動',0,100,10,'%')}<label>像素大小</label>${seg('pix',['粗','標準','細'],SET.pix)}<label>上下視角</label>${seg('inv',['一般','反轉'],SET.inv)}<label>受傷效果</label>${seg('blood',['火花','濺血'],SET.blood)}<label>自動畫質</label>${seg('auto',['關','開'],SET.auto)}<label>斷肢效果</label>${seg('limb',['關','開'],SET.limb)}</div><button class="btn main" data-a="back">完成</button></div>`},
  help:()=>`<div class="sheet"><h2>操作說明</h2><dl class="keys">${[['W A S D','走動'],['Shift','奔跑，消耗體力'],['滑鼠','轉視角、選出刀方向'],['空白鍵','短距離閃步'],['空白鍵兩下','翻滾，途中無敵'],['Tab','鎖定或解除'],['滾輪','換鎖定目標'],['左鍵','揮砍，或射箭'],['右鍵 / F','突刺，能穿騎士板甲'],['按住 Q','格擋正面的攻擊'],['盾牌亮時 Q','彈刀，連彈幾次就能破勢'],['按住左鍵','舉刀換方向可以騙招'],['E / C','招式，花一格鬥志'],['V','絕技，花三格鬥志'],['G','換上地上的裝備'],['X','丟旁邊的東西，沒東西就肩撞'],['按住 T','做動作，或按 1 到 8'],['按住 R','救起倒地的隊友'],['M','靜音'],['Esc','選單']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p>推撞和過肩摔破格擋，格擋和彈刀剋揮砍，騙招剋彈刀，突刺打斷起手，翻滾躲推撞和紫光。</p><p>把人撞上柱子、圍欄、戰鼓或別人都會受傷。砍火藥桶會把它打飛，油碰到火會燒起來。</p><p>兩人的刀同時砍出去會拼刀，接著看誰出手快。架勢條滿了就破勢，這時砍中就是處決。</p><p>鬥志靠彈刀、拼刀、騙招、砍中累積。放招有起手，會被打斷，按 Q 或空白鍵可以收招騙人。</p><p>飛來的箭可以擋、可以翻滾，抓準時機格擋還能打回去。</p><p>打掉盔甲後再重擊同一個部位，會斷手斷腳。</p><p>從背後砍擋不住，也比較痛。連續砍中三下，第三下特別重。</p><p style="color:#d89aff;margin:calc(var(--p)*3) 0 calc(var(--p)*10)">紫光的攻擊不能擋，要翻滾。翻滾閃過後，下一刀特別痛。</p><button class="btn main" data-a="back">返回</button></div>`,
  pause:()=>`<div class="sheet" style="width:calc(var(--p)*170)"><h2>${Net.on?'選單':'暫停'}</h2>${nav([['resume','繼續'],['set','設定'],['help','操作說明'],['quit',Net.on?'離開房間':'離開']])}</div>`,
  end:()=>{const pv=coop.pvp,w=pv||coop.over==='win',me=Net.peers.get(Net.me),P=[{n:(me?me.name:'你'),s:[stat.kills,Math.round(stat.dmg),stat.perfect,stat.rev]},...mates().map(m=>({n:m.name,s:m.s}))],best=i=>P.length>1?P.reduce((a,b)=>b.s[i]>a.s[i]?b:a):null,T=pv?[['首席打手',1]]:[['救命恩人',3],['格擋大師',2],['首席打手',1]],tt=new Map();for(const[t,i]of T){const b=best(i);if(b&&b.s[i])tt.set(b,t)}
    return`<div class="res"><h2 style="font-size:calc(var(--p)*${pv?24:36});color:${w?'var(--gold)':'#ff7a5a'}">${pv?esc(nameOf(coop.champ))+' 稱霸擂台':w?'擂台是你們的':'倒在第 '+coop.wave+' 波'}</h2><p>${pv?'打了 '+coop.wave+' 個回合':w?DIFF[coop.df].nm+'難度，全部打完':P.length>1?'記得互相救援，別被包圍':'被包圍時先跑開，再一個一個打'}</p><table><tr><th>名字</th><th>擊倒</th><th>傷害</th><th>彈刀</th>${P.length>1&&!pv?'<th>救援</th>':''}</tr>${P.map(q=>`<tr><td>${esc(q.n)}${tt.get(q)?`<small>${tt.get(q)}</small>`:''}</td>${q.s.slice(0,P.length>1&&!pv?4:3).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table><div class="row">${Net.on?'<button class="btn main" data-a="lobby">回到大廳</button>':'<button class="btn main" data-a="again">再打一次</button><button class="btn" data-a="lobby">換職業</button>'}</div></div>`.replace('擂台是你們的',P.length>1?'擂台是你們的':'擂台是你的')},
  room:()=>{const S=lobby.seats(),me=Net.state,h=lobby.host(),df=h.df,n=S.length,lk=!me.host||me.phase==='play';return`<span class="ver">v${VER}</span><div class="top"><div class="row"><span>房號</span><span class="code">${esc(Net.code)}</span><button class="btn" data-a="copy">複製</button></div><div class="row"><button class="btn" data-a="leave">離開</button></div></div>
    <div class="rules">${seg('mode',['闖關','猛獸場','大混戰','三人混戰'],MODES.indexOf(h.mode),lk)}<div class="row"><span>難度</span>${seg('rdf',DIFF.map(d=>d.nm),df,lk)}</div><div class="row"><span>地圖</span>${seg('rmap',MAPN,h.map|0,lk)}</div>${h.mode===1?'<p>玩家互打，先贏兩回合獲勝，場上的敵人也會互打</p>':(h.mode===2?'<p>三個人一隊，各陣營互相攻擊</p>':h.mode===3?'<p>三個人一隊，對抗野獸</p>':'')+`<div class="row"><span>友軍傷害</span>${seg('ff',['關','開'],h.ff,lk)}</div>`}${me.host?'':'<p>由房主決定規則</p>'}</div>
    <div class="seats">${[2,1,0].map(j=>{const i=2-j,id=S[i],s=id&&Net.peers.get(id);if(!s)return`<div class="seat"><span class="m">等朋友加入</span></div>`;const mine=id===Net.me,b=lobby.bub.get(id),pg=lobby.ping.get(id),C=CHARS_.find(c=>c[0]===s.char);return`<div class="seat on${s.ready?' rdy':''}">${b?`<span class="bub">${esc(b.t)}</span>`:''}<div class="l"><span class="${mine?'g':''}">${esc(s.name)}${s.host?'・房主':''}</span><span class="${s.ready?'j':'m'}">${s.ready?'準備好了':'選角中'}</span></div><div class="l"><span class="m">${C[1]}　${C[2]}</span>${mine&&!s.ready?'<span class="sw"><button class="btn" data-a="sw:-1" aria-label="上一個角色">←</button><button class="btn" data-a="sw:1" aria-label="下一個角色">→</button><button class="btn" data-a="kit">配招</button></span>':pg!==undefined&&!mine?`<span class="m">${pg} ms</span>`:''}</div></div>`}).join('')}</div>
    <div class="bot"><div><div class="emos">${EMO.map((e,i)=>`<button class="btn" data-a="em:${i}">${e[1]}</button>`).join('')}</div><div class="row" style="margin-top:calc(var(--p)*3)">${SAY.map((t,i)=>`<button class="btn" data-a="say:${i}">${t}</button>`).join('')}</div></div><div class="row"><span class="m" style="color:var(--steel)">${h.mode===1&&n<2?'混戰至少要兩個人':n<3?'還可以再加 '+(3-n)+' 人':''}</span><button class="btn${me.ready?'':' main'}" data-a="ready">${me.ready?'取消準備':'準備'}</button>${me.host?`<button class="btn main" data-a="start"${lobby.can()?'':' disabled'}>開始</button>`:''}</div></div>${lobby.goT?`<div class="count">${Math.max(1,3-((performance.now()-lobby.goT)/1000|0))}</div>`:''}`}};
let shown='',html_='';
function page(){return sub_||(paused?'pause':scene==='fight'?'':scene)}
let sub_='';
/* 畫面內容沒變就不重畫，避免打字或焦點被打斷 */
function render(){const s=page();if(s!==shown){html_=null;sfx.ui&&shown&&s&&sfx.ui()}const h=s?PAGES[s]():'';if(h===html_)return;const act_=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.a:'',vals=s===shown&&s==='net'?[$('#nick')?.value,$('#code')?.value]:null;html_=h;ui.dataset.s=s;ui.innerHTML=h;
  if(vals){if(vals[0]!==undefined)$('#nick').value=vals[0];if(vals[1])$('#code').value=vals[1]}
  const keep=s===shown&&act_&&ui.querySelector(`[data-a="${act_}"]`);if(keep)keep.focus();else if(s!==shown){const f=s==='net'?$(SET.name?'#code':'#nick'):ui.querySelector(s==='room'?'[data-a=ready]':s==='solo'?`[data-a="ch:${SET.char}"]`:'.nav button,.btn.main');f&&f.focus({preventScroll:s==='help'})}shown=s;if(!s)cv.focus()}
function tell(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2200)}
/* ---------- 大廳 ---------- */
const lobby={host(){return[...Net.peers.values()].find(s=>s.host)||{df:1,mode:0,ff:0}},ping:new Map(),bub:new Map(),goT:0,emq:0,sec:0,
  seats(){const h=[...Net.peers].find(([,s])=>s.host);return h&&h[1].seats||(h?[h[0]]:[])},
  // 只有房主排座位，避免三台電腦順序不同
  reseat(){if(!Net.state.host)return;const cur=(Net.state.seats||[Net.me]).filter(x=>Net.peers.has(x));for(const id of Net.peers.keys())if(!cur.includes(id)&&cur.length<3)cur.push(id);if(JSON.stringify(cur)!==JSON.stringify(Net.state.seats))Net.set({seats:cur})},
  changed(id){this.reseat();if(id){const s=Net.peers.get(id);tell(s.name+' 進來了');sfx.drum(.5)}
    const h=[...Net.peers.values()].find(s=>s.host);if(h&&!Net.state.host){if(h.phase==='play'&&!this.goT&&!coop)this.go();if(h.phase==='lobby'&&coop)toLobby();if(h.phase==='lobby'&&this.goT)this.goT=0}if(scene==='room'||scene==='end')render()},
  left(id){this.ping.delete(id);tell('有人離開了');if(coop)say('有隊友離線了','#ff8a5a',0,112);else this.reseat();if(scene==='room')render()},
  event(id,d){if(d.k==='ping')Net.send({k:'pong',to:id,t:+d.t||0});else if(d.k==='pong'&&d.to===Net.me){const v=performance.now()-d.t;if(v>=0&&v<9999)this.ping.set(id,Math.round(v))}
    else if(d.k==='say'&&SAY[d.n]){this.bub.set(id,{t:SAY[d.n],l:2.5});sfx.ui();render()}else coopEvent(id,d)},
  kicked(m){if(coop)endCoop();this.goT=0;sub_='';scene='net';netMsg=m||'';sfx.no();render()},
  go(){this.goT=performance.now();sub_='';sfx.drum(1);sfx.drum(1,1);sfx.drum(1,2);sfx.perfect();render()},
  can(){const s=this.seats();return s.length>=(this.host().mode===1?2:1)&&s.every(id=>Net.peers.get(id)?.ready)},
  em(i){Net.set({em:[i,++this.emq]});if(EMO[i][0]==='laugh')sfx.laugh();else if(EMO[i][0]==='clap')sfx.clap();else sfx.ui()},
  tick(dt){let ch=0;for(const[k,b]of this.bub)if((b.l-=dt)<=0){this.bub.delete(k);ch=1}this.sec+=dt;if(this.sec>.25){this.sec=0;ch=1}if(this.goT&&performance.now()-this.goT>3000){this.goT=0;startCoop();return}if(ch)render()}};
async function enter(host){if(busy)return;audio();const name=clean($('#nick').value),code=$('#code').value.toUpperCase().trim();if(!name){netMsg='先取個名字';render();$('#nick').focus();return}
  if(!host&&!/^[A-Z0-9]{4}$/.test(code)){netMsg='房號是四個英文字母或數字';render();$('#code').focus();return}
  SET.name=name;save();busy=true;netMsg=host?'正在開房間…':'正在加入 '+code+'…';render();
  try{await Net.open(host,host?'':code,{name,char:SET.char,ready:false,phase:'lobby',seats:null,df:SET.df,map:SET.map,mode:SET.mode,ff:SET.ff});busy=false;netMsg='';lobby.ping.clear();lobby.bub.clear();lobby.goT=0;lem.clear();scene='room';lobby.reseat()}
  catch(e){busy=false;netMsg=e&&e.msg!==undefined?e.msg:'連線失敗，請再試一次';if(netMsg)sfx.no()}render()}
function swap(n){if(Net.state.ready||lobby.goT)return;const c=CHARS[(CHARS.indexOf(Net.state.char)+n+CHARS.length)%CHARS.length];SET.char=c;save();Net.set({char:c});sfx.swing();render()}
/* ---------- 按鈕動作 ---------- */
function act(a){audio();const[k,v]=a.split(':');
  const F={title(){Net.close();busy=false;scene='title';sub_=''},net(){scene='net';netMsg=''},solo(){scene='solo'},prac(){startPrac()},set(){sub_='set'},kit(){sub_='kit'},kc(){setKit('c',v)},kv(){setKit('v',v)},help(){sub_='help'},back(){sub_=''},
    ch(){SET.char=v;save();sfx.swing()},limb(){SET.limb=+v;save()},auto(){SET.auto=+v;ql=0;V3.shadow(1024);save();fit()},df(){SET.df=+v;save();sfx.ui()},go(){startSolo(SET.char)},again(){const c=SET.char;endCoop();startSolo(c)},
    pix(){SET.pix=+v;save();fit()},inv(){SET.inv=+v;save()},blood(){SET.blood=+v;save()},
    host(){enter(true)},join(){enter(false)},copy(){(navigator.clipboard?navigator.clipboard.writeText(Net.code):Promise.reject()).then(()=>tell('房號已複製'),()=>tell('請直接把房號唸給朋友'))},
    leave(){Net.close();lobby.goT=0;scene='net';netMsg=''},rdf(){if(Net.state.host){SET.df=+v;save();Net.set({df:+v})}},mode(){if(Net.state.host){SET.mode=MODES[+v];save();Net.set({mode:SET.mode})}},crs(){SET.crs=+v;save()},map(){SET.map=+v;save();sfx.ui()},rmap(){if(Net.state.host){SET.map=+v;save();Net.set({map:+v})}},ff(){if(Net.state.host){SET.ff=+v;save();Net.set({ff:+v})}},sw(){swap(+v)},em(){emote(+v)},
    say(){Net.send({k:'say',n:+v});lobby.bub.set(Net.me,{t:SAY[+v],l:2.5})},ready(){if(!lobby.goT){Net.set({ready:!Net.state.ready});sfx.drum(.7)}},start(){if(Net.state.host&&lobby.can()&&!lobby.goT){Net.set({phase:'play'});lobby.go()}},
    resume(){paused=false;lock()},quit(){paused=false;const on=Net.on;endCoop();Net.close();scene=on?'net':'title';netMsg=''},lobby(){toLobby()}};
  if(F[k]){F[k]();render()}}
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a)});
ui.addEventListener('mouseover',e=>{const b=e.target.closest('.nav button');if(b&&document.activeElement!==b&&!/INPUT/.test(document.activeElement.tagName))b.focus()});
ui.addEventListener('focusin',e=>{const a=e.target.dataset&&e.target.dataset.a;if(a&&a.startsWith('ch:')&&a!=='ch:'+SET.char){SET.char=a.slice(3);save();render()}});
ui.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;SET[k]=+e.target.value;e.target.nextElementSibling.textContent=SET[k]+'%';html_=null;save();audio();if(k==='vol'&&out){out.gain.value=mute?0:SET.vol/100;sfx.ui()}});
/* ---------- 遊戲輸入 ---------- */
const playing=()=>scene==='fight'&&!paused&&!!coop;
function pause(){if(playing()&&!endT){paused=true;sub_='';wheel=null;inp.held=null;for(const k of['w','a','s','d','q','r','sh'])inp[k]=0;unlock();render()}}
addEventListener('mousemove',e=>{if(!playing())return;const x=clamp(e.movementX,-150,150),y=clamp(e.movementY,-150,150);
  if(wheel){wheel.x+=x;wheel.y+=y;const L=Math.hypot(wheel.x,wheel.y);if(L>60){wheel.x*=60/L;wheel.y*=60/L}wheel.i=L>16?Math.round((Math.atan2(wheel.x,-wheel.y)/6.283+1)*8)%8:-1;return}
  mv[0]+=x;mv[1]+=y;const L=Math.hypot(...mv),R=46;if(L>R){mv[0]*=R/L;mv[1]*=R/L}
  if(!L_()||!alive()||p.state==='emote'){const s=SET.sens/100;coop.cy=wrap(coop.cy+x*.0032*s);coop.cp=clamp(coop.cp+y*.0022*s*(SET.inv?-1:1),-.35,.75)}});
cv.addEventListener('mousedown',e=>{audio();if(!playing())return;e.preventDefault();cv.focus();if(document.pointerLockElement!==cv)lock();if(wheel||endT||!alive())return;if(e.button===0)atkBtn('swing');if(e.button===2)atkBtn('thrust')});
addEventListener('mouseup',e=>{if(e.button===0||e.button===2)inp.held=null});
addEventListener('wheel',e=>{if(playing()&&clock-(coop.lockT||0)>.2)pickLock(e.deltaY>0?1:-1)},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
const KEY={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ShiftLeft:'sh',ShiftRight:'sh',KeyR:'r',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
addEventListener('keydown',e=>{const c=e.code,inText=e.target.tagName==='INPUT'&&e.target.type==='text';
  if(inText){if(c==='Enter'&&!e.isComposing)enter(e.target.id==='nick'&&!$('#code').value);if(c==='Escape')e.target.blur();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(c==='KeyM'&&!e.repeat){mute=!mute;if(out)out.gain.value=mute?0:SET.vol/100;tell(mute?'已靜音':'聲音開啟');return}
  if(playing()){if(['Space','ArrowUp','ArrowDown','Tab'].includes(c))e.preventDefault();if(e.repeat)return;if(KEY[c])inp[KEY[c]]=1;
    if(!endT&&alive()){if(c==='KeyQ'){inp.q=1;blockBtn()}if(c==='Space')dodgeBtn();if(c==='KeyF')atkBtn('thrust');if(c==='KeyE')skillBtn(0);if(c==='KeyC')skillBtn(1);if(c==='KeyV')skillBtn(2);if(c==='KeyG')grab();if(c==='KeyX')ENV.use();if(c==='Tab')toggleLock();if(c==='KeyT')wheel={x:0,y:0,i:-1};if(/^Digit[1-8]$/.test(c))emote(+c[5]-1)}
    if(c==='Escape'||c==='KeyP')pause();return}
  if(c==='Escape'){if(sub_)act('back');else if(paused)act('resume');else if(scene==='solo'||scene==='net')act('title');return}
  if(scene==='room'&&!sub_&&/^Digit[1-8]$/.test(c)){emote(+c[5]-1);return}
  const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[c];if(d&&e.target.type!=='range'){e.preventDefault();const B=[...ui.querySelectorAll('button:not(:disabled)')],i=B.indexOf(document.activeElement);if(B.length)B[(i+d+B.length)%B.length].focus()}});
addEventListener('keyup',e=>{const c=e.code;if(KEY[c])inp[KEY[c]]=0;if(c==='KeyQ')inp.q=0;if(c==='KeyF')inp.held=null;if(c==='KeyT'&&wheel){const i=wheel.i;wheel=null;if(i>=0&&playing())emote(i)}});
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===cv;if(locked&&!l)pause();locked=l;if(l)mv=[0,-30]});
setInterval(()=>{if(Net.on)Net.send({k:'ping',t:performance.now()})},2000);
addEventListener('pagehide',()=>Net.close());
