const {GAME}=require('./_paths');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));await p.goto(GAME);await p.waitForFunction(()=>window.duel&&document.querySelector('#ui button'));
console.log((await p.evaluate(()=>{duel.manual(true);duel.SET.crs=0;duel.SET.df=0;const out=[],ok=(n,v,x)=>out.push((v?'OK ':'FAIL ')+n+' '+x);
const setup=(K,W,lo)=>{duel.SET.lo=lo?{[K]:lo}:{};duel.startSolo(K);const c=duel.coop,P=duel.s.p;c.wave=1;c.ph='fight';c.t=0;c.que=[];c.ents.clear();P.x=P.y=P.f=0;P.sp=3;c.cy=0;if(duel.ENV)duel.ENV.E.props=[];const f=duel.mkFoe('s','t0',1.6,0);f.f=Math.PI;f.cool=99;f.m={...f.m,def:0,perf:0};c.ents.set('t0',f);return[c,P,f]};
const hit=f=>Object.assign(f,{state:'strike',type:'swing',adir:'UL',t:.08,dur:.2,done:false,hv:0,feintAt:0});const run=(s,g)=>{for(let i=0;i<s*100;i++){g&&g(i);duel.stepCoop(.01)}};
// 狂暴中起手挨打
let[c,P,f]=setup('v',0,{v:'bers'});P.rage=6;P.sp=3;duel.skillBtn(0);const s0=P.state;run(.05);hit(f);f.x=1.3;f.y=0;run(.3);const hp=P.hp,sk=P.skid;run(2,()=>{f.cool=99});ok('狂暴中起手挨打不當機',s0==='cast'&&hp<P.max,s0+' 血'+hp.toFixed(0)+' '+sk+' → '+P.state);
[c,P,f]=setup('v',0);duel.skillBtn(0);run(.05);hit(f);f.x=1.3;f.y=0;run(.15);ok('沒狂暴照樣被打斷',P.state!=='cast'&&P.state!=='skill',P.state);
// 決鬥
[c,P,f]=setup('d',0);P.tgo=f;duel.skillBtn(2);run(.8);const du=!!P.du;P.sp=0;P.hp=50;f.x=1.4;f.y=0;f.hp=0;f.mine=duel.s.clock;duel.killFoe(f);ok('決鬥獲勝回血回鬥志',du&&P.sp>=1&&P.hp>=70,'鬥志'+P.sp.toFixed(1)+' 血'+P.hp.toFixed(0));
// 騎士護甲
const ap={};for(const K of['k','s']){[c,P,f]=setup(K,0);const a=P.ap;hit(f);f.x=1.3;f.f=Math.PI;run(.1);ap[K]=[P.max-P.hp,a-P.ap].map(x=>x.toFixed(1))}ok('騎士護甲',+ap.k[0]<+ap.s[0],JSON.stringify(ap));
return out})).join('\n'));await b.close()})()
