/* ================= 連線 =================
   Net 只管三件事：每個人的狀態（後到的人也看得到）、一次性的事件、誰在房裡。
   在 Claude 頁面裡走 room；直接打開檔案或網站時走 PeerJS（瀏覽器直連，房主轉發）。 */
const CHARS=CKEY,MAXP=5;   // 一個房間最多幾個人
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',newCode=()=>Array.from({length:4},()=>pick([...ABC])).join('');
const clean=t=>[...String(t??'').replace(/[\p{C}]/gu,'')].slice(0,8).join('').trim();
function okState(s,id){const raw=s&&s.g;s=s&&typeof s==='object'?s:{};return{name:clean(s.name)||'無名',char:CHARS.includes(s.char)?s.char:'s',ready:!!s.ready,host:!!s.host,df:clamp(+s.df|0,0,4),mode:clamp(+s.mode|0,0,5),tf:TSTART.includes(+s.tf)?+s.tf:1,map:clamp(+s.map|0,0,6),ff:s.ff?1:0,em:Array.isArray(s.em)?[clamp(+s.em[0]|0,0,7),+s.em[1]||0]:null,t:+s.t||0,
  seats:Array.isArray(s.seats)?s.seats.filter(x=>typeof x==='string').slice(0,MAXP):null,phase:s.phase==='play'?'play':'lobby',g:id===Net.me?null:readCoop(id,raw,s)}}
const Net={on:false,me:'',code:'',peers:new Map(),state:{},tr:null,gen:0,
  async open(host,code,st){this.close();const gen=++this.gen;this.state={...st,host,t:Date.now()};
    const T=window.claude&&window.claude.use?roomTr:peerTr;
    for(let i=0;;i++){this.code=code||newCode();
      try{const tr=await T(host,this.code,this);if(gen!==this.gen){tr.close();throw{msg:''}}this.tr=tr;break}
      catch(e){if(e&&e.taken&&!code&&i<4)continue;this.peers.clear();throw e}}
    this.on=true;this.push()},
  push(){this.peers.set(this.me,okState(this.state,this.me));this.tr&&this.tr.state(this.state)},
  set(p){Object.assign(this.state,p);this.push()},
  send(d){this.tr&&this.tr.event(d)},
  close(){this.gen++;const t=this.tr;this.tr=null;this.on=false;this.peers.clear();if(t)t.close()},
  gotState(id,s){const n=!this.peers.has(id);this.peers.set(id,okState(s,id));lobby.changed(n?id:null)},
  gone(id){if(this.peers.delete(id))lobby.left(id)},
  gotEvent(id,d){if(d&&typeof d==='object')lobby.event(id,d)},
  lost(m){if(this.on){this.close();lobby.kicked(m)}}};
const fail=(msg,x)=>({msg,...x});

/* 直連版：房主的電腦當中心，其他人連到他 */
function peerTr(host,code,N){return new Promise((ok,no)=>{
  if(!window.Peer)return no(fail('這個瀏覽器不支援連線'));
  const idOf=c=>'honor-arena-'+c.toLowerCase(),conns=new Map(),opts=window.PEER_OPTS||{};let done=false,up=null;
  const pr=host?new Peer(idOf(code),opts):new Peer(opts),seen=new Map();
  const bad=e=>{if(!done){done=true;clearTimeout(tm);pr.destroy();no(e)}};
  const tm=setTimeout(()=>bad(fail(host?'連不到配對伺服器，請再試一次':'連不上房主，可能是對方網路擋住直連')),14000);
  /* 戰鬥中的狀態每次都是完整的一份，對方網路塞住時就跳過這一份，不要越積越慢 */
  const busy=(c,m)=>m.a==='s'&&m.s&&m.s.g&&m.s.phase!=='lobby'&&c.dataChannel&&c.dataChannel.bufferedAmount>6e4;
  const tx=(m,not)=>{for(const[id,c]of conns)if(id!==not&&c.open&&!busy(c,m))try{c.send(m)}catch(e){}};
  /* 自己卡住（載入地圖、分頁睡著）的時候，訊息只是還沒讀到，不能當成對方斷線 */
  let lb=Date.now();const beat=setInterval(()=>{const n=Date.now();tx({a:'hb'});if(n-lb>4000)for(const id of seen.keys())seen.set(id,n);lb=n;for(const[id,t]of seen)if(n-t>14000){const c=conns.get(id);drop(id);if(c)c.close()}},2000);
  function drop(id){if(!conns.delete(id))return;seen.delete(id);if(host){N.gone(id);tx({a:'bye',from:id})}else N.lost('房主離開了，房間已關閉')}
  const tr={state(s){tx({a:'s',from:N.me,s})},event(d){tx({a:'e',from:N.me,d})},close(){done=true;clearTimeout(tm);clearInterval(beat);tx({a:'bye',from:N.me});setTimeout(()=>pr.destroy(),150)}};
  function rx(id,m){if(!m||typeof m!=='object')return;if(m.a==='full'&&!host){if(!done)bad(fail('房間已經滿 '+MAXP+' 個人了'));return}seen.set(id,Date.now());const from=host?id:m.from;if(typeof from!=='string'||from===N.me)return;
    if(m.a==='s'){if(host){if(m.s&&typeof m.s==='object')m.s.host=false;tx({a:'s',from,s:m.s},id)}N.gotState(from,m.s)}
    else if(m.a==='e'){if(host)tx({a:'e',from,d:m.d},id);N.gotEvent(from,m.d)}
    else if(m.a==='bye'){if(host||from===up)drop(id);else N.gone(from)}}
  pr.on('error',e=>{const t=e&&e.type;if(t==='unavailable-id')bad(fail('房號重複',{taken:true}));else if(t==='peer-unavailable')bad(fail('找不到這個房號。請確認有沒有打錯，也請大家重新整理網頁，版本要一樣（你是 '+VER+'）'));
    else if(!done)bad(fail(t==='browser-incompatible'?'這個瀏覽器不支援連線':'連不到配對伺服器，請檢查網路'))});
  pr.on('disconnected',()=>{if(done&&!pr.destroyed)setTimeout(()=>{try{!pr.destroyed&&pr.reconnect()}catch(e){}},1500)});
  pr.on('open',id=>{if(N.me!==id&&!done)N.me=id;
    if(host){if(!done){done=true;clearTimeout(tm);ok(tr)}return}
    if(done)return;up=idOf(code);const c=pr.connect(up,{reliable:true,metadata:{v:VER}});
    c.on('data',m=>{if(m&&m.a==='ver'&&!done){const v=okVer(m.v);return bad(fail(verCmp(VER,v)<0?'你的版本 '+VER+' 比較舊，房主是 '+v+'。請重新整理網頁再加入':'房主的版本 '+v+' 比較舊，你是 '+VER+'。請房主重新整理網頁，再開一次房間'))}if(m&&m.a==='hi'&&!done){done=true;clearTimeout(tm);conns.set(up,c);seen.set(up,Date.now());ok(tr);return}rx(up,m)});c.on('close',()=>drop(up))});
  if(host)pr.on('connection',c=>{c.on('open',()=>{
      const v=okVer(c.metadata&&c.metadata.v);if(v!==VER){c.send({a:'ver',v:VER});setTimeout(()=>c.close(),600);tell(verCmp(v,VER)<0?'有人用舊版本'+(v==='0'?'':' '+v)+' 想加入，請他重新整理網頁':'你的版本 '+VER+' 比較舊，請重新整理網頁再開房間');return}
      if(conns.size>=MAXP-1){c.send({a:'full'});setTimeout(()=>c.close(),400);return}
      conns.set(c.peer,c);seen.set(c.peer,Date.now());c.send({a:'hi'});
      setTimeout(()=>{for(const[id,s]of N.peers)if(id!==c.peer&&c.open)c.send({a:'s',from:id,s:id===N.me?N.state:s})},60)});
    c.on('data',m=>{if(conns.get(c.peer)===c)rx(c.peer,m)});c.on('close',()=>{if(conns.get(c.peer)===c)drop(c.peer)})});
})}

/* Claude 頁面版：狀態和事件都放在 presence（一般訪客也能送） */
async function roomTr(host,code,N){
  const room=await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),15000))]);
  if(!room)throw fail('這裡不能連線，請確認已登入 Claude 並受邀');
  let nr;try{nr=await room.join('ha5-'+code.toLowerCase())}catch(e){throw fail(e&&e.code==='not_permitted'?'你還沒有加入這個頁面的權限':'連線失敗，請再試一次')}
  let seq=0,ev=[],off=[],hostId=null;const last=new Map(),t0=Date.now();
  await new Promise(r=>{const w=()=>{const m=nr.peers().find(p=>p.sameTab),h=nr.peers().find(p=>!p.sameTab&&p.presence.st&&p.presence.st.host);if(m)N.me=m.peer;if((m&&h)||Date.now()-t0>(host?1800:4500))r();else setTimeout(w,120)};w()});
  const h=nr.peers().find(p=>!p.sameTab&&p.presence.st&&p.presence.st.host);
  if(host&&h){nr.leave();throw fail('房號重複',{taken:true})}
  if(!host&&!h){nr.leave();throw fail('找不到這個房號，請確認有沒有打錯')}
  if(!N.me){nr.leave();throw fail('連線失敗，請再試一次')}
  if(!host){hostId=h.peer;const s=h.presence.st.seats;if(Array.isArray(s)&&s.length>=MAXP){nr.leave();throw fail('房間已經滿 '+MAXP+' 個人了')}}
  const take=p=>{if(p.sameTab||p.kind!=='viewer'||!p.presence.st)return;const st={...p.presence.st};if(p.peer!==hostId)st.host=false;N.gotState(p.peer,st);
    const e=Array.isArray(p.presence.ev)?p.presence.ev:[];if(!last.has(p.peer)){last.set(p.peer,e.reduce((a,x)=>Math.max(a,+x.i||0),0));return}
    for(const x of e)if(+x.i>last.get(p.peer)){last.set(p.peer,+x.i);N.gotEvent(p.peer,x.d)}};
  setTimeout(()=>{off.push(nr.onPeers(c=>{for(const p of[...c.joined,...c.updated])take(p);for(const p of c.left){N.gone(p.peer);if(p.peer===hostId)N.lost('房主離開了，房間已關閉')}},()=>N.lost('連線中斷了')))},0);
  const put=x=>nr.presence(x).catch(()=>{});
  return{state(s){put({st:{...s}})},event(d){ev=[...ev,{i:++seq,d}].slice(-10);put({ev})},close(){off.forEach(f=>f());nr.leave().catch(()=>{})}};
}

