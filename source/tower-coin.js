/* ================= 爬塔的銀兩花在哪 =================
   接在 tower-orn.js 後面。收入和漲價的數字在 tower-path.js 的 ECO、px。
   商人：每次打倒 BOSS 後都會來。
   換一批：獎勵、飾品、神兵、淬鍊都能花錢重抽，同一區越換越貴，打倒 BOSS 後重算。
   鍛造：武器升三階，是整趟的長期目標。
   加練：商店裡把一張卡升到貳。塔印：把用不完的銀兩換成下一趟的解鎖，這一趟越買越貴；全部解鎖後就不賣。 */
const TCOIN=(()=>{
const on=RUN.on,H=RUN.hooks,rm=()=>RUN.R,tier=()=>towerTier(Math.max(1,coop.wave)),up=c=>Math.round(c*(1+.2*tier()));
const used=()=>{const R=rm();if(R.rrT!==tier()){R.rrT=tier();R.rr=0}return R.rr},rrCost=()=>up(8+6*used());
/* 包住一個選單，最後多一個「換一批」。mk 會重新抽一個一樣的選單 */
function again(D,mk){let cur=D,list=null,of=null;const op={get n(){return'換一批 '+rrCost()+' 銀'},d:'',c:GOLD,small:1,stay:1,get no(){return rm().ag<rrCost()},f(){const c=rrCost(),n=mk();if(!n)return;rm().ag-=c;rm().rr++;cur=n;sfx.gong()}};
  return{get t(){return cur.t},get o(){const o=cur.o;if(of!==o){of=o;list=o.some(q=>!q.small&&(q.id||q.ic||q.c)&&o.length>1)?[...o,op]:o}return list},auto(){cur.auto()}}}
const wrap=(k,mk)=>{const b0=H.build[k];H.build[k]=G=>(b0?b0(G):[]).filter(Boolean).map(D=>again(D,()=>mk(D,G)))};
wrap('pick',D=>D.mk?D.mk():null);wrap('orn',()=>ORNS.dlg());{const a0=H.build.arms;wrap('arms',(D,G)=>a0(G)[0])};wrap('forge',()=>ARMS.temperDlg());
/* ---------- 鍛造：武器升三階，跟著人走，換武器也留著。每階改一件事，外觀由別的模組看 towerForge 決定 ---------- */
const LV=[{n:'素刃',d:'',c:'#b2b6c4'},{n:'精鍛',d:'砍中時多打對手架勢',c:'#cfe0f0',p:60},{n:'名鍛',d:'彈刀或閃過後，下一刀掃到旁邊的人',c:'#6ad0ff',p:110},{n:'絕世',d:'打倒敵人時，震開周圍的人',c:'#ffcf5a',p:170}];
const level=()=>on()?rm().wl|0:0;let hot=-9,kt=-9;
const FORGE={LV,level,of(id){const s=Net.peers.get(id);return s&&s.g&&s.g.me&&s.g.me.wl|0},onUp(){},hot:()=>level()>1&&clock-hot<2,up(){const R=rm(),n=level()+1;if(!on()||!LV[n])return;R.wl=n;sfx.perfect();V3.shock(p.x,p.y,3,LV[n].c);say('武器鍛成'+LV[n].n,LV[n].c,0,120);try{FORGE.onUp(n)}catch(e){console.error(e)}sendCoop()}};
const forgeOpt=()=>{const R=rm(),L=LV[level()+1];return{n:L.n,d:L.d,c:L.c,tc:GOLD,stay:1,lv:level()+1,get no(){return level()>=this.lv||R.ag<L.p},get tag(){return level()>=this.lv?'賣完':L.p+' 銀'},f(){R.ag-=L.p;FORGE.up()}}};
{const s0=Net.set;Net.set=function(d){if(d&&d.g&&level())d.g.me.wl=level();return s0.call(this,d)}}
{const r0=readCoop;readCoop=function(id,raw,s){const o=r0(id,raw,s);if(o&&raw&&raw.me)o.me.wl=num(raw.me.wl,0,3)|0;return o}}
{const e0=evaded;evaded=function(){e0();if(level()>1)hot=clock}}
{const h0=hitP;hitP=function(f){const n=stat.perfect;h0(f);if(stat.perfect>n&&level()>1)hot=clock}}
{const h0=hitFoe;hitFoe=function(f,dir,k){const cl=p.cl,r=h0(f,dir,k),l=level();if(!r||!l||f.pl||dir==='S'||p.cl===clock&&p.cl!==cl)return r;if(f.state!=='dead')poise(f,f.boss?3:6);if(l>1&&clock-hot<2){hot=-9;ARMS.blast(f,2.4,8,18,.5,LV[l].c,f)}return r}}
{const d0=foeDown;foeDown=function(f){d0(f);if(level()>2&&!f.ally&&clock-(f.mine||-99)<3&&clock-kt>.6&&alive()){kt=clock;ARMS.blast(f,3,0,24,1.3,LV[3].c,f)}}}
/* 鐵匠也能鍛造 */
{const m0=H.room.m;H.room.m=()=>{const D=m0();if(level()<3)D.o.splice(1,0,forgeOpt());return D}}

/* 商店：先賣鍛造，鍛到頂之後改賣塔印；另外多賣加練 */
const SEAL=[80,140,200,260,320],sealCost=()=>SEAL[Math.min(SEAL.length-1,rm().sb|0)];
{const s0=H.room.s;H.room.s=()=>{const D=s0(),R=rm(),c=PATH.px(30);let sold=0;
  const i=D.o.findIndex(o=>o.small);D.o.splice(i<0?D.o.length:i,0,...(level()<3?[forgeOpt()]:META.room()?[{n:'塔印',d:'這一趟結束後，用來解鎖新東西',c:'#c9a0ff',stay:1,tc:GOLD,get no(){return R.ag<sealCost()||!META.room()},get tag(){return META.room()?sealCost()+' 銀':'賣完'},f(){const k=sealCost();R.sb=(R.sb|0)+1;R.ag-=k;META.seal(1);say('塔印 +1','#c9a0ff',0,120)}}]:[]));
  D.o.splice(D.o.length-1,0,{n:'加練 '+c+' 銀',d:'升級一張卡',c:'#ffb03a',small:1,stay:1,get no(){return sold||R.ag<c||!RUN.upable().length},f(){sold=1;R.ag-=c;R.Q.unshift(PATH.upDlg())}});return D}}
/* 打倒 BOSS 之後一定遇到商人，不佔樓層，身上的錢有地方花 */
H.build.merc=()=>[H.room.s()];
{const n0=H.next;H.next=G=>{const R=rm();if(G.k==='forge'){R.mcG=G;RUN.open('merc',{},45);return true}return n0(G.k==='merc'?R.mcG||{k:'pick',n:coop.wave}:G)}}
return{FORGE,again,rrCost,sealCost,used}})();
window.towerCoin=TCOIN;window.towerForge=TCOIN.FORGE;
