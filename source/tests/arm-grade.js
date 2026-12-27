/* 武器升階的外觀：升到絕世後，武器上要多出發光零件，名鍛的材質也要和素刃不同。
   v1.23.0 的 foe-look.js 包住 setWeapon 時漏傳第四個參數，外觀整個沒出現，這個測試用來擋住同樣的錯 */
const {GAME}=require('./_paths');const {chromium}=require('playwright');(async()=>{let bad=0;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:270}});p.on('pageerror',e=>{bad++;console.log('ERR',e.stack.slice(0,300))});await p.goto(GAME);await p.waitForSelector('[data-a=solo]');
await p.evaluate(()=>{duel.manual(true);duel.SET.auto=0});await p.click('[data-a=solo]');await p.evaluate(()=>{duel.act('mode:4');duel.act('go');for(let i=0;i<20;i++)duel.frame(1/60)});
const r=await p.evaluate(()=>{const look=()=>{for(let i=0;i<4;i++){duel.s.p.hp=100;duel.coop.inv=9;duel.frame(1/60)}const o=duel.V3.sfxLab.rigs.get('me')||[...duel.V3.sfxLab.rigs.values()].find(o=>o.wid===duel.s.p.w);let g=0,c=0;o.wp.traverse(x=>{if(!x.isMesh)return;if((x.om||x.material).transparent)g++;const a=x.geometry.attributes.color;if(a)for(let i=0;i<a.count;i++)c+=a.getX(i)+a.getY(i)*3+a.getZ(i)*7});return[g,Math.round(c)]},out=[];
for(const w of Object.keys(duel.WPN)){towerRun.R.wl=0;duel.wield(w);const L=[look()];for(let i=1;i<4;i++){towerForge.up();L.push(look())}out.push([w,L])}return out});
for(const[w,L]of r){const ok=L[3][0]>L[0][0]&&L[2][1]!==L[0][1]&&L[1][1]!==L[0][1];if(!ok)bad++;console.log(ok?'OK  ':'FAIL',w,L.map(x=>x.join('/')).join('  '))}
await b.close();console.log(bad?'FAIL 共 '+bad+' 項':'全部通過');process.exit(bad?1:0)})();
