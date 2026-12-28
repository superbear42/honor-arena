/* ================= 新玩家的第一場 =================
   放在 lesson.js 之後、ui.js 之前。
   一、還沒用熟的基本按鍵（攻擊、格擋、閃避）列在招式木牌右邊，各自用夠次數就不再出現；次數存在 SET.ka、kb、kd。
   二、單人倒下時，依最後那一下怎麼中的給一句提示：NEWB.why()。 */
const NEWB=(()=>{
const KEYS=[['ka','左鍵','攻擊',12],['kb','Q','格擋',4],['kd','空白','閃避',5]];
let cur=null,last=null,def=0,was='';
const real=()=>!!coop&&!coop.prac&&scene==='fight';
function used(k){const K=KEYS.find(q=>q[0]===k);if(SET[k]<K[3]){SET[k]++;save()}}

/* ---------- 記下最後怎麼中招 ---------- */
{const s0=startCoop;startCoop=function(q){cur=last=null;def=0;was='';s0(q)}}
{const h0=hitP;hitP=function(f){if(!real())return h0(f);const h=p.hp,a=p.ap,b=p.state==='block',n=stat.perfect;cur=f;h0(f);cur=null;
  if(stat.perfect>n||b&&p.hp>=h&&p.ap>=a&&!f.whiff){def++;used('kb')}}}
{const t0=take;take=function(v,a,by){if(real()){const f=cur;
    last={hv:!!(f&&f.hv),back:!!f&&off(p,f)>BACK,st:p.st,trap:by!==undefined,leap:!f&&by===undefined,near:upFoes().filter(o=>dist(o,p)<3.6).length}}
  return t0(v,a,by)}}
function why(){const l=last;if(!l)return'他舉刀時，按住 Q 擋';
  if(l.trap)return'離機關和火藥桶遠一點';
  if(l.hv)return'紫光不能擋，按空白鍵閃開';
  if(l.leap)return'他撲過來時，按兩下空白鍵翻滾';
  if(l.near>1)return'先跑開，再一個一個打';
  if(!def)return'他舉刀時，按住 Q 擋';
  if(l.st<20)return'體力見底就擋不住，先退開喘口氣';
  if(l.back)return'別背對他，按 Tab 鎖定';
  return'盾牌亮起的瞬間按 Q，可以彈開'}

/* ---------- 基本按鍵 ---------- */
function keys(){if(!real()||endT||!alive()||wheel)return;
  if(p.state!==was){if(p.state==='strike')used('ka');if(p.state==='dodge'||p.state==='roll'&&was!=='dodge')used('kd');was=p.state}
  const x=Math.max(210,Math.min(W/2-66,W-206))+140;let y=H-54;
  for(const[k,c,t,n]of KEYS){if(SET[k]<n)text(t,x+keycap(x,y,c)+4,y+1,PAPER);y+=17}}
{const h0=hud;hud=function(){h0();keys()}}
return{why,keys}})();
