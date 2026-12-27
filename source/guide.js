/* ================= 說明書、遊戲介紹、更新紀錄 =================
   放在 ui.js 後面。說明書的分頁填進 ui.js 的 HELP，更新紀錄是另一頁 PAGES.news。
   職業、武器、招式、難度、玩法直接讀遊戲資料，改數值或加武器不用改這裡。
   更新紀錄由 build.py 從 ../CHANGELOG.md 嵌進來，每版只要改 CHANGELOG.md 再建置。
   改規則時（按鍵、攻防、爬塔、場地）要一起改這裡的字。 */
const NOTES=/*NOTESDATA*/[];
{const li=L=>`<ul class="tips">${L.map(t=>`<li>${t}</li>`).join('')}</ul>`,
  sec=(t,h)=>`<h3>${t}</h3>${h}`,
  keys=L=>`<dl class="keys">${L.map(([k,b])=>`<dt>${k.split(' ').map(x=>/^[A-Z0-9/]$|^(空白鍵|Shift|Tab|Enter|Esc)$/.test(x)?`<kbd>${x}</kbd>`:`<span>${x}</span>`).join('')}</dt><dd>${b}</dd>`).join('')}</dl>`,
  rows=L=>`<dl class="rows">${L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`,
  wids=()=>WID.filter(k=>WPN[k]&&WPN[k].nm),
  unb=id=>UNB.has(id)?'<em>（不能擋）</em>':'';
let wsel='kat',csel='s';
const intro=()=>`<p class="lead">亂世之中，刀劍說話。走進擂台，看清對手的招，活到最後。</p>
  <div class="nums">${[[CKEY.length,'職業'],[wids().length,'武器'],[MAP.ALL.length,'地圖'],[MNM.length,'玩法']].map(([n,t])=>`<span><b>${n}</b>${t}</span>`).join('')}</div>
  ${rows([['看招破招','格擋、彈刀、騙招、推撞互相剋制。架勢滿了就能處決。'],['場地也是武器','把人撞上柱子、丟火藥桶、引敵人踩機關。'],['一起打','單人打電腦，或 2 到 '+MAXP+' 人連線合作、混戰。'],['爬五十層','每十層一個 BOSS，沿路收神兵、飾品和增益卡。']])}
  <p>第一次玩：先進教學關，再到練習場按 <kbd>B</kbd> 換職業和武器。</p>`;
const ctl=()=>sec('移動和攻防',keys([['W A S D','走動'],['Shift','奔跑'],['滑鼠','轉視角、選出刀方向'],['左鍵','揮砍或射箭，按住是舉刀蓄力'],['右鍵 / F','突刺，能穿板甲'],['按住 Q','格擋'],['空白鍵','閃步；按兩下或跑步中是翻滾'],['挨打時 空白鍵','掙脫（32 體力，七秒一次）'],['Tab','鎖定，滾輪換目標']]))+
  sec('招式和互動',keys([['E / C','招式（1 格鬥志）'],['V','絕技（3 格鬥志）'],['X','丟旁邊的東西，沒有就肩撞'],['G','換上地上的裝備'],['按住 R','救倒地的隊友'],['按住 T','動作輪盤'],['1 ~ 8','比賽中直接做動作'],['Esc / P','暫停、選單'],['M','靜音']]))+
  sec('大廳和練習場',keys([['1 ~ 4','換職業、武器、C 招、V 絕技，再用滾輪選'],['B','配裝面板'],['O','比賽規則'],['按住 Y','喊話'],['Enter','開始或準備']]));
const fight=()=>sec('基本',li(['盾牌亮起的瞬間按 <kbd>Q</kbd> 是彈刀；一直狂按彈不開，還多花體力','彈刀、推撞、拼刀會累積架勢。滿了就<b>破勢</b>，再砍中就是<b>處決</b>','按住左鍵舉刀，中途換方向是騙招','<em>紫光的招不能擋，要閃開。</em>閃過後下一刀特別痛','連段打到一半按右鍵是<b>變招</b>；跑起來的第一刀是<b>衝刺擊</b>']))+
  sec('相剋',rows([['格擋、彈刀','剋揮砍'],['推撞、過肩摔','破格擋'],['騙招','剋彈刀'],['突刺','打斷起手'],['翻滾','躲推撞和紫光']])+'<p>剋到對方出金字，被剋到出紅字。</p>')+
  sec('鬥志',li(['彈刀、拼刀、騙招、閃過、砍中會漲，最多三格','放招有起手，挨打會被打斷；按 <kbd>Q</kbd> 或<kbd>空白鍵</kbd>收招，退一半']))+
  sec('單挑（只剩一個敵人）',li(['對手會連著出好幾刀，連續彈刀破勢最快','對手血越少，架勢回得越慢','看到紫光突刺，<b>往前</b>閃就是識破（老練以上才會出）','處決大約打掉一半血（BOSS 除外）']))+
  sec('團戰（兩個以上）',li(['敵人輪流上，出完手會換人','敵人的重兵器橫掃會打到他們自己人','處決時你不會受傷，旁邊的敵人會被震住']));
const cls_=()=>{const c=CLS[csel]?csel:'s',q=CLS[c],U=ULTS[c]||[q.sk];return`<div class="pick">${CKEY.map(k=>`<button data-a="gc:${k}" aria-pressed="${k===c}">${CLS[k].nm}</button>`).join('')}</div>
  <div class="card"><h3>${q.nm}</h3>${rows([['拿手武器',WPN[q.w].nm],['天生特長',q.pas],...U.map((id,i)=>[i?'　':'絕技（三選一）',`<b>${SK[id].nm}</b>　${SK[id].tip}${unb(id)}`])])}</div><p>任何職業都能換別的武器和招式。</p>`};
const wpn=()=>{const L=wids(),k=L.includes(wsel)?wsel:L[0],w=WPN[k],F2=FEEL2[k];return`<div class="pick icons">${L.map(i=>`<button data-a="gw:${i}" aria-pressed="${i===k}" aria-label="${WPN[i].nm}" title="${WPN[i].nm}"><img src="${wicoU(i)}" alt=""></button>`).join('')}</div>
  <div class="card"><h3>${w.nm}</h3><p>${w.tip}</p>${rows([...w.sk.map((id,i)=>[i?'　':'招式',`<b>${SK[id].nm}</b>　${SK[id].tip}${unb(id)}`]),...(F2&&F2[0]&&F2[0][4]&&F2[0][4].n?[['變招',`<b>${F2[0][4].n}</b>（連段中按右鍵）`]]:[])])}</div>`+
  sec('武學（任何武器都能裝在 C）',rows(ARTS.map(id=>[SK[id].nm,SK[id].tip+unb(id)])))};
const modes=()=>sec('玩法',rows(MNM.map((n,i)=>[n,MTIP[i]+(i===5?'（限單人）':i===3?'（要連線）':'')])))+
  sec('難度（只改敵人怎麼打）',rows(DIFF.map(d=>[d.nm,d.tip]))+'<p>血量和傷害每一級都一樣；爬塔不選難度，越高層越強。</p>')+
  sec('連線',li(['一個人開房間，把四個字的房號給朋友','最多 '+MAXP+' 人，每個人的版本要一樣（重新整理網頁就會更新）','大廳就是沙盒，可以邊等邊試招','合作時可以由房主決定要不要誤傷隊友']));
const tower=()=>sec('怎麼爬',li(['共五十層，每十層換一區、打一個 BOSS：裂山巨熊、忍首 影丸、鐵壁將軍、血斧狂王、塔主 天下無雙','打倒 BOSS 後體力護甲全滿、變強，並解鎖下一區的起點','第 2、5、7、10 層過關可以三選一拿卡，按 <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>','上樓前選路（連線時投票）']))+
  sec('路線',rows([['普通','照常打，拿銀兩'],['精英','敵人更強，多一次獎勵'],['休息','回血或升級卡片'],['商店','花銀兩買東西'],['事件','有得有失'],['鐵匠、酒館','淬鍊武器、覺醒神兵；請傭兵']]))+
  sec('神兵和飾品',li(['每區第 3 層可以拿神兵，手上拿著那種武器才有效','神兵有兩種覺醒；打倒 BOSS 後可以淬鍊武器','飾品分掛飾、手飾、腰飾，各戴一個，每個都有好處也有代價']))+
  sec('銀兩和塔印',li(['銀兩可以買卡和補給、換一批獎勵、把武器鍛造三階','每過五層拿塔印，打倒 BOSS 再多拿，輸了也留著','塔印用來解鎖新卡、新事件和開局方式','按 <kbd>Esc</kbd> 看「我的搭配」']));
const field=()=>sec('撞和丟',li(['把人撞上柱子、圍欄、戰鼓或別人都會受傷','<kbd>X</kbd> 丟木箱、油罐、火藥桶；砍火藥桶會把它打飛','油碰到火會燒，著火時翻滾滅火','飛來的箭可以擋，抓準時機能打回去','障礙物打得壞；石柱和樹倒下前地上有圈','打掉盔甲後重擊同一個部位，會斷手斷腳']))+
  sec('各地圖的機關',rows(MAP.ALL.map(k=>[MAP.NM[k],{s:'戰鼓',k:'投石',v:'火盆',j:'會倒的竹子',n:'冰面',r:'地刺'}[k]||'—'])));
HELP.length=0;HELP.push(['介紹',intro],['按鍵',ctl],['攻防',fight],['職業',cls_],['武器',wpn],['玩法',modes],['爬塔',tower],['場地',field]);
PAGES.help=()=>`<div class="sheet help book"><div class="shead"><h2>說明書</h2><button class="btn main" data-a="back">返回</button></div>${seg('hp',HELP.map(h=>h[0]),hp_)}<div class="hb">${HELP[hp_][1]()}</div></div>`;
/* 更新紀錄：最新一版打開，其他點了再展開 */
let nopen='';
PAGES.news=()=>`<div class="sheet help book"><div class="shead"><h2>更新紀錄</h2><button class="btn main" data-a="back">返回</button></div><div class="hb">${NOTES.map(([v,d,L])=>{const o=v===nopen;return`<section class="rel"><button data-a="nv:${v}" aria-expanded="${o}"><b>v${v}</b>${v===VER?'<em>目前版本</em>':''}<small>${d}</small></button>${o?li(L):''}</section>`}).join('')}</div></div>`;
{const t0=PAGES.title;PAGES.title=()=>t0().replace('<button data-a="help">說明書</button>','<button data-a="help">說明書</button><button data-a="news">更新紀錄</button>').replace(`<span class="ver">v${VER}</span>`,`<button class="ver" data-a="news" aria-label="更新紀錄">v${VER}</button>`)}
{const a0=act;act=function(a){const[k,v]=a.split(':');
  if(k==='news'){audio();sub_='news';nopen=NOTES.length?NOTES[0][0]:'';sfx.ui();render()}
  else if(k==='nv'){nopen=nopen===v?'':v;sfx.ui();render()}
  else if(k==='gc'){csel=v;sfx.ui();render()}
  else if(k==='gw'){wsel=v;sfx.ui();render()}
  else a0(a)}}}
