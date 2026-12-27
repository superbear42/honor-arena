/* ================= 把聲音接到遊戲 =================
   放在 audio.js 後面。audioTick(dt) 每一格呼叫一次：決定放哪首歌、激烈程度、收聽位置、敵人腳步、低血量心跳。
   只讀遊戲狀態，不會改到戰鬥。 */
let AC,out,mute=false;
function audio(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=mute?0:SET.vol/100;
  const up=AC.createGain(),cp=AC.createDynamicsCompressor();up.gain.value=1.5;cp.threshold.value=-7;cp.knee.value=6;cp.ratio.value=12;cp.attack.value=.002;cp.release.value=.14;SND.init(AC,out);out.connect(up);up.connect(cp);cp.connect(AC.destination)}if(AC.state!=='running')AC.resume()}catch(e){}}
// 舊的簡易合成器：給還在用 tone、hiss 的程式（例如 classes.js 的 sfx.hawk）
let noiseB;function tone(f,f2,d,v,type='sine',at=0){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(a);a.connect(out);o.start(t);o.stop(t+d)}
function hiss(f,f2,d,v,q=1,type='bandpass',at=0){if(!AC)return;if(!noiseB){noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const n=noiseB.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1}const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(.0005,t);a.gain.linearRampToValueAtTime(v,t+d*.25);a.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b);b.connect(a);a.connect(out);s.start(t,Math.random()*.5);s.stop(t+d)}
// 地圖代號對應的歌與腳步（j 竹林 n 雪嶺 r 競技場），新增地圖就在這裡加
const MAPSONG={s:'sam',k:'kni',v:'vik',j:'sam',n:'vik',r:'kni'},MAPGND={k:'k',v:'v',n:'v'};
const matE=f=>f.an?'a':f.arm&&'skv'.includes(f.K)&&Object.values(f.arm).some(v=>v>0)?f.K:'',matP=()=>p.ap>0?({p:'k',o:'v',u:'s',z:''}[p.ak]??p.ak):'';
const foeCry=f=>f.an?sfx.beast(f.K,'d',f):(sfx.scream(f.boss?.7:1,f),sfx.fall(f)),foeSwing=f=>f.an?f.type==='lunge'?sfx.beast(f.K,'a',f):sfx.beast(f.K,f.K==='w'?'a':'g',f):sfx.swing(f.w,f);
// 我被打中：p.tgh 是誰打的（hurtP、arrowMe 會先記下來）；沒有記就是衝撞或範圍攻擊
function hurtMe(by){const t=p.tgh,o=t&&coop.ents.get(t);p.tgh='';if(o&&o.an)sfx[o.K==='w'||o.K==='b'?'bite':'claw']();sfx.hurt(t==='arw'?t:o?o.an?'fst':o.w:by?'kat':'blu',matP())}
const mz={wave:-1,n:'',lv:0,hold:0,hb:0,load:0,vol:-1,cp:null,on:0},walks=new WeakMap();
function audioTick(dt){const c=coop,v=(SET.mus??80)/100;if(v!==mz.vol){mz.vol=v;SND.vol('u',v)}SND.gnd=MAPGND[bgk]||'s';
  if(!c){mz.wave=-1;mz.cp=null;SND.music('menu',0);return}
  if(mz.cp!==c){mz.cp=c;mz.wave=-1;mz.lv=0;mz.hold=0;mz.load=0}
  SND.me=p.w;SND.ear(p.x,p.y,c.cy||0);
  if(c.over){SND.music(c.over==='win'?'win':'lose',2);return}
  if(paused&&!Net.on){SND.music(mz.n,0);return}
  const E=upFoes().filter(f=>!f.ally),th=MAPSONG[bgk]||'sam',B=E.filter(f=>f.boss);
  if(c.ph==='fight'&&(c.wave!==mz.wave&&(E.length||c.pvp)||B.length&&!/boss|bear/.test(mz.n))){const old=mz.n;mz.wave=c.wave;mz.n=c.prac?'sam':B.length?B.every(f=>f.an)?'bear':'boss':E.length&&E.every(f=>f.an)?'bst':th;
    if(!c.prac&&mz.n!==old){if(mz.n==='boss'||mz.n==='sam')sfx.gong();else sfx.horn()}}
  if(!mz.n||mz.wave<0)mz.n=th;
  // 層級：休息 0、開打 1、危急或人多或霸主進入下一階段 2。升得快，降要等 5 秒
  const hot=c.ph==='fight'&&(alive()&&p.hp<35||E.length>=4||B.some(f=>f.ph>0)||c.pvp&&c.wave>2),w=c.prac?0:c.ph!=='fight'?0:hot?2:1;
  mz.hold-=dt;if(w>=mz.lv){mz.lv=w;if(w)mz.hold=5}else if(mz.hold<=0||c.ph!=='fight')mz.lv=w;SND.music(mz.n,mz.lv);
  if(alive()&&p.hp<35&&c.ph==='fight'&&(mz.hb-=dt)<=0){mz.hb=.55+p.hp*.012;sfx.heart()}
  if(p.load>mz.load+.2)setTimeout(()=>sfx.reload(),350);mz.load=p.load||0;
  for(const f of E){let q=walks.get(f);if(!q){walks.set(f,{x:f.x,y:f.y,d:0});continue}const m=Math.hypot(f.x-q.x,f.y-q.y);q.x=f.x;q.y=f.y;if(m>1.5||f.state==='dead')continue;q.d+=m;if(q.d>(f.an?.8:1.15)){q.d=0;if(dist(f,p)<8)f.an?sfx.hoof(f):sfx.step(f,f.K==='k'?1:f.K==='v'?.6:.35)}}}
SND.load();
