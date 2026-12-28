/* 新玩家的第一場：敵人在鏡頭前、基本按鍵提示、敗因、預設難度。node tests/newbie.js */
const {GAME,TMP}=require('./_paths');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1280,height:720}}),er=[];let bad=0;p.on('pageerror',e=>er.push(e.stack.slice(0,400)));
const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,JSON.stringify(x));if(!v)bad++};
await p.goto(GAME);await p.waitForSelector('[data-a=les]');
await p.evaluate(()=>{const d=duel,r=d.V3.render;d.manual(true);d.V3.render=(...a)=>window.show?r(...a):true;window.adv=t=>{for(let i=0;i<t*60;i++)d.frame(1/60)}});
const pic=async n=>{await p.evaluate(()=>{window.show=1;adv(.04);window.show=0});await p.screenshot({path:TMP+'/new-'+n+'.png'})};
ok('沒玩過的人預設新手',await p.evaluate(()=>duel.SET.df===0));
await p.evaluate(()=>{duel.act('solo');adv(.3);document.querySelector('[data-a="pn:rule"]').click();adv(.1)});await pic('rule');
ok('沒選到的玩法都有短說明',await p.$$eval('.modes button',B=>B.every(q=>q.querySelector('small,em')&&q.querySelector('small,em').textContent)));
const go=()=>p.evaluate(()=>{duel.startSolo('s');adv(3.1)});
const A=[];for(let i=0;i<12;i++){await go();A.push(await p.evaluate(()=>{const c=duel.coop,q=duel.s.p,f=[...c.ents.values()][0];return f?Math.round(Math.abs(duel.wrap(duel.ang(q,f)-c.cy))*57.3):999}));if(i<6)await pic('start'+i)}
ok('第一個敵人在鏡頭前（偏離幾度）',A.every(a=>a>8&&a<33),A);
// 轉過頭再開打，也要在眼前
const T=[];for(const a of[.8,1.6,3.1,-2]){T.push(await p.evaluate(a=>{duel.startSolo('s');adv(1);duel.coop.cy+=a;adv(2.1);const c=duel.coop,q=duel.s.p,f=[...c.ents.values()][0];return Math.round(Math.abs(duel.wrap(duel.ang(q,f)-c.cy))*57.3)},a))}
ok('先轉視角也一樣',T.every(a=>a>8&&a<33),T);
// 敗因
const why=async(n,f,w)=>{await go();const t=await p.evaluate(f=>{const d=duel,c=d.coop,q=d.s.p,F=[...c.ents.values()][0];adv(1);c.inv=0;q.ap=0;q.hp=1;q.state='ready';F.x=q.x+1.2;F.y=q.y;F.f=Math.PI;q.f=0;F.adir='UL';F.type='swing';F.hv=0;eval(f);adv(3.2);const e=document.querySelector('.res p');return[d.scene,e&&e.textContent]},f);ok('敗因：'+n,t[0]==='end'&&t[1].includes(w),t)};
await why('從沒擋過','d.hitP(F)','按住 Q 擋');await pic('end');await why('紫光','F.hv=1;d.hitP(F)','紫光不能擋');await why('機關','d.take(50,0,"")','機關');
await why('被圍','for(const k of [1,2]){const m=d.mkFoe("s","zz"+k,q.x-1,q.y+k*.5);c.ents.set(m.id,m)}d.hitP(F)','一個一個打');
// 按鍵提示用熟就不見
await go();const K=await p.evaluate(()=>{const S=duel.SET;S.ka=12;S.kb=4;S.kd=4;adv(.5);dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));adv(1);return{kd:S.kd,saved:JSON.parse(localStorage.getItem('honor-set')).kd}});
ok('閃避用過會記次數、有存檔',K.kd===5&&K.saved===5,K);await pic('used');
await p.evaluate(()=>duel.LES.start(7));
ok('教學橫幅還在時敵人不出招',await p.evaluate(()=>{let w=0;for(let i=0;i<108;i++){adv(1/60);if([...duel.coop.ents.values()].some(f=>f.state==='wind'))w++}return w===0}));
ok('橫幅消失後照常出紫光',await p.evaluate(()=>{for(let i=0;i<400;i++){const c=duel.coop,q=duel.s.p,f=[...c.ents.values()][0];if(f){q.x=f.x-2;q.y=f.y;q.f=0;f.f=Math.PI}adv(1/60);if(f&&f.per&&f.state==='wind')return true}return false}));
ok('沒有錯誤',!er.length,er.slice(0,2));console.log(bad?'有 '+bad+' 項沒過':'全部通過');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
