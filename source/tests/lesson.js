/* 教學關：用真的按鍵和滑鼠把每一課做完。node tests/lesson.js [shot] */
const {GAME,TMP}=require('./_paths');const {chromium}=require('playwright');const shot=process.argv[2]==='shot';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1280,height:720}}),er=[];let bad=0;p.on('pageerror',e=>er.push(e.stack.slice(0,500)));
const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x));if(!v)bad++};
await p.goto(GAME);await p.waitForSelector('[data-a=les]');
await p.evaluate(()=>{const d=duel,r=d.V3.render;d.manual(true);d.V3.render=(...a)=>window.show?r(...a):true;
 const K=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,bubbles:true})),cv=document.querySelector('#h');
 const held=new Set(),hold=(c,v)=>{if(v&&!held.has(c)){held.add(c);K('keydown',c)}if(!v&&held.has(c)){held.delete(c);K('keyup',c)}};
 const up=()=>{for(const c of[...held])hold(c,0);dispatchEvent(new MouseEvent('mouseup',{button:0}));dispatchEvent(new MouseEvent('mouseup',{button:2}))};
 const mouse=(btn,v)=>(v?cv:window).dispatchEvent(new MouseEvent(v?'mousedown':'mouseup',{button:btn,bubbles:true}));
 const tap=c=>{K('keydown',c);K('keyup',c)},P=()=>d.s.p,S=()=>d.LES.S,F=()=>S()&&S().f[0]&&S().f[0].state!=='dead'?S().f[0]:null;
 const adv=t=>{for(let i=0;i<t*60;i++)d.frame(1/60)};window.adv=adv;
 // 面向對手，往前走用 W
 const face=(o,k=1)=>{d.coop.cy=d.ang(P(),o)+(k<0?Math.PI:0)};
 const D=[[0,-40],[40,-20],[-40,-20]];let di=0;
 const click=btn=>{mouse(btn,1);adv(.04);mouse(btn,0)};
 const near=(r=1.9)=>{const f=F();if(!f)return false;face(f);const D=d.dist(f,P());hold('KeyW',D>r);return D<=r};
 // 每一步怎麼做；一格呼叫一次
 const B={
  '0.0':()=>hold('KeyW',1),'0.1':()=>{hold('KeyW',1);hold('ShiftLeft',1);d.coop.cy+=.03},'0.2':()=>{if(!d.coop.lock)tap('Tab')},
  hit:()=>{if(near()&&['ready','recover'].includes(P().state)&&!d.s.inp.atk){d.aim(...D[di++%3]);click(0)}},
  varr:()=>{if(!near())return;if(['ready'].includes(P().state))click(0);else if(P().state==='recover'&&P().landed)click(2)},
  dash:()=>{const f=F();if(!f)return;if(P().state!=='ready'){face(f);hold('KeyW',1);return}const D=d.dist(f,P());if(S().bk||D<3.6){S().bk=D<5?1:0;face(f,-1);hold('ShiftLeft',1);hold('KeyW',1);if(Math.hypot(P().x,P().y)>8)S().bk=0;return}face(f);hold('ShiftLeft',1);hold('KeyW',1);if(D<3.4+.6&&P().rnT>.4)click(0)},
  block:()=>{near(2.4);hold('KeyQ',1)},dodge:()=>{near(2.4);if(P().state==='ready')tap('Space')},
  roll:()=>{const f=F();near(2.4);if(f&&d.tth(f)<.12&&P().state==='ready'){tap('Space');adv(.02);tap('Space')}},
  parry:()=>{const f=F();if(!f)return;if(f.brk>0){hold('KeyQ',0);return B.hit()}near(2.4);if(f.state==='wind'&&d.tth(f)<.25&&P().state==='ready'){tap('KeyQ')}},
  feint:()=>{if(!near())return;if(P().state==='ready'){d.aim(0,-40);mouse(0,1);adv(.12);d.aim(40,-20);adv(.05);mouse(0,0)}},
  bash:()=>{if(near(1.6)&&P().state==='ready'&&!(P().cd.shov>0))tap('KeyX')},
  bashhit:()=>{const f=F();if(f&&f.state==='stag'){if(near()&&['ready','recover'].includes(P().state))click(0)}else B.bash()},
  cut:()=>{const f=F();if(near(2)&&f.state==='wind'&&f.t>.3&&f.dur-f.t>.3&&P().state==='ready')click(2)},
  see:()=>{const f=F();if(!f)return;if(!near(2.6))return;if(f.per&&f.dur-f.t<.02&&P().state==='ready'){hold('KeyW',1);tap('Space')}},
  skill:()=>{if(near()&&P().state==='ready')tap('KeyE')},ult:()=>{if(near()&&P().state==='ready')tap('KeyV')},
  toss:()=>{const q=d.ENV.E.props[0],f=F();if(!f)return;if(!q){hold('KeyW',0);face(f);return}const D=Math.hypot(q.x-P().x,q.y-P().y);if(D>1.2){d.coop.cy=Math.atan2(q.y-P().y,q.x-P().x);hold('KeyW',1)}else{hold('KeyW',0);face(f);if(P().state==='ready')tap('KeyX')}},
  boom:()=>{const q=d.ENV.E.props[0],f=F();if(!f)return;if(!q){hold('KeyW',0);return}face(f);const D=Math.hypot(q.x-P().x,q.y-P().y);if(D>1.5){d.coop.cy=Math.atan2(q.y-P().y,q.x-P().x);hold('KeyW',1)}else{hold('KeyW',0);if(P().state==='ready')click(0)}},
  mix:()=>({guard:B.feint,atk:B.cut,peril:B.see})[S().sit](),
  real:()=>{const L=S().f.filter(f=>f.state!=='dead').sort((a,b)=>d.dist(a,P())-d.dist(b,P()));if(!L.length)return;const t=d.coop.threat;P().hp=Math.max(P().hp,60);if(t&&d.tth(t)<.25){if(t.hv||t.adir==='S'){if(P().state==='ready')tap('Space')}else if(P().state==='ready')tap('KeyQ');return}const f=L[0];face(f);const D=d.dist(f,P());hold('KeyW',D>1.9);if(D<=1.9&&P().state==='ready'){d.aim(...[[0,-40],[40,-20],[-40,-20]][di++%3]);click(0)}}};
 const M={'1.0':'hit','1.1':'hit','1.2':'hit','1.3':'varr','1.4':'dash','2.0':'block','2.1':'dodge','2.2':'roll','3.0':'parry','3.1':'parry','4.0':'hit','4.1':'feint','5.0':'bash','5.1':'bashhit','6.0':'cut','7.0':'dodge7','7.1':'see','8.0':'hit','8.1':'skill','8.2':'ult','9.0':'toss','9.1':'boom','9.2':'bash','10.0':'mix','11.0':'real','12.0':'real'};
 B.dodge7=()=>{const f=F();if(!f||!near(2.6))return;if(f.per&&f.dur-f.t<.02&&P().state==='ready')tap('Space')};
 window.play=(i,k)=>{const id=i+'.'+k;let t=0;up();while(t<90){if(!S()||S().i!==i||S().k!==k||S().ok||S().end)break;(B[M[id]]||B[id])();adv(1/60);t+=1/60}up();let w=0;while(S()&&S().i===i&&S().k===k&&(S().ok||S().end)&&w++<240)adv(1/60);return{t:+t.toFixed(1),n:S()&&S().n,f:F()&&[F().state,+d.dist(F(),P()).toFixed(1)],p:P()&&P().state}}});
const pic=async n=>{if(!shot)return;await p.evaluate(()=>{window.show=1;adv(.04);window.show=0});await p.screenshot({path:TMP+'/les-'+n+'.png'})};
if(shot)await pic('title');
await p.evaluate(()=>{duel.act('les')});await p.waitForSelector('.lg');await pic('page');ok('第一次進來是從頭開始',await p.$eval('.les .main',e=>e.textContent==='從頭開始'));
const L=await p.evaluate(()=>duel.LES.L.map(l=>[l.nm,l.s.length]));const ch=await p.evaluate(()=>duel.SET.char='v');await p.click('.les .main');
const only=process.argv[3];
for(let i=0;i<L.length;i++){if(only!==undefined&&+only!==i)continue;if(i===4&&only===undefined){ok('必學四課做完，回選課頁問要不要去打',await p.evaluate(()=>duel.scene==='les'&&duel.SET.trained===1&&document.querySelector('.les .main').dataset.a==='solo'&&!!document.querySelector('[data-a="lc:4"]')));await pic('must');await p.evaluate(()=>duel.LES.start(4))}if(only!==undefined)await p.evaluate(i=>duel.LES.start(i),i);const a=await p.evaluate(()=>duel.LES.S&&duel.LES.S.i);if(a!==i){ok('進到第 '+(i+1)+' 課',false,a);await p.evaluate(i=>duel.LES.start(i),i)}
 for(let k=0;k<L[i][1];k++){if(shot){await p.evaluate(()=>adv(2.2));await pic(i+'-'+k)}const r=await p.evaluate(([i,k])=>play(i,k),[i,k]);ok('第 '+(i+1)+' 課 '+L[i][0]+' 第 '+(k+1)+' 步（'+r.t+' 秒）',r.t<90,r);if(r.t>=90)await p.keyboard.press('Enter')}}
if(only===undefined){const q=await p.evaluate(()=>({sc:duel.scene,les:duel.SET.les,ch:duel.SET.char,n:document.querySelectorAll('.lg .ok').length}));ok('全部學會後回到選課頁，紀錄有存',q.sc==='les'&&q.les===(1<<L.length)-1&&q.n===L.length,q);ok('玩家選的職業沒被改掉',q.ch==='v',q);await pic('done');
 await p.click('[data-a="lc:3"]');await p.evaluate(()=>adv(.3));await p.keyboard.press('Escape');ok('Esc 暫停，有跳過和選課',await p.$('[data-a=lskip]')&&await p.$('[data-a=les]'));await pic('pause');await p.click('[data-a=resume]');
 await p.keyboard.press('Enter');ok('Enter 跳過這一步',await p.evaluate(()=>duel.LES.S.k===1));const w=await p.evaluate(()=>duel.s.p.w);await p.keyboard.press('Digit2');ok('教學中按數字不會換武器',await p.evaluate(()=>duel.s.p.w)===w);
 ok('被打倒會原地站起來',await p.evaluate(()=>{duel.coop.inv=0;duel.take(999,0);adv(1);return duel.s.p.hp>50&&duel.s.p.state!=='dead'&&duel.scene==='fight'}));
 await p.evaluate(()=>{duel.act('les')});ok('回選課',await p.evaluate(()=>duel.scene==='les'));await p.keyboard.press('Escape');ok('Esc 回主選單',await p.evaluate(()=>duel.scene==='title'));
 ok('練習場照舊、教學不影響',await p.evaluate(()=>{duel.act('prac');adv(2);return!duel.LES.on()&&duel.coop.ents.size===1&&duel.s.p.sp===3&&duel.kit('v')&&duel.net.state.char==='v'}))}
ok('沒有錯誤',!er.length,er.slice(0,2));console.log(bad?'有 '+bad+' 項沒過':'全部通過');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
