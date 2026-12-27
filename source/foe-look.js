/* ================= 敵我一眼分清 =================
   敵人小兵：換成「無名兵」。衣服灰撲撲、臉藏在帽子或面罩底下只露兩點紅眼，沒有披風、金飾和羽毛。
   六種兵各有三種頭、三種配色、兩種身體，用敵人的編號挑，所以連線時每台電腦看到的都一樣。
   玩家：職業造型不動，加上戰魂飄帶、發亮的扣玉、腳下微光。隊友同一套，每人一個顏色。
   描邊：自己金色、隊友和同伴綠色、敵人暗紅。分組寫在零件編號的尾數（1/1024 一格），後製讀出來上色。
   霸主、宿敵、賞金首、連戰的對手維持職業造型，才顯得特別。只改外觀。 */
const GC=['#6d665c','#4a443f','#5b4130','#5d6168','#7a7e85','#63685c','#424641','#4d3c2c','#685b4d','#897865','#5a636c','#3d444d','#524133','#585d64','#777d85'],GP=i=>GC.slice(i*5,i*5+5),GSK='#a98a6e',GBONE='#cfc3a6',GDK='#1c1618',GEYE='#ff4a2a';
for(const i of[3,4,8,9,13,14])METAL.add(GC[i]);SKIN.add(GSK);
const GSASH={s:'#a5432f',n:'#a5432f',k:'#41648a',h:'#41648a',v:'#b07a30',d:'#b07a30'};
TX.shield4=stex(128,q=>{fill(q,'#b0a898',0,0,8,8);for(let i=0;i<5;i++){fill(q,i%2?'#9c9484':'#a69e8e',i*1.6,0,1.6,8);fill(q,'#5c544c',i*1.6,0,.14,8)}pth(q,'#6a4038',[[1.4,1.6],[6.6,6.4]],.8);pth(q,'#6a4038',[[6.6,1.6],[1.4,6.4]],.8)});TX.shield4.wrapS=TX.shield4.wrapT=T.ClampToEdgeWrapping;
/* 兩點紅眼 */
const geyes=(f=.128,y=.012,w=.02)=>[-1,1].map(s=>GLO(at(new T.Mesh(new T.BoxGeometry(w*1.5,w*.62,.008),mat(GEYE)),s*.045,y,f,0,-s*.3,s*-.16),GEYE));
const wrapHead=(c,eye=1)=>[lathe([[.07,-.2],[.105,-.15],[.128,-.08],[.134,.0],[.126,.07],[.09,.13],[.004,.152]],c,0,{n:14,sz:1.08}),lame(.137,-.025,.137,.045,GDK,0,{a:[-52,52],sz:1.08,th:.006,n:6}),...(eye?geyes(.148):[])];
/* 頭：每種兵三款。回傳 [帽子底下, 可以打掉的帽子] */
const GH={
  s:[p=>[wrapHead(p[1]),[lathe([[.27,.035],[.275,.042],[.16,.115],[.07,.165],[.004,.18]],p[3],0,{n:20}),lathe([[.004,.15],[.14,.09],[.27,.035]],p[1],0,{n:20}),lathe([[.272,.03],[.282,.036],[.272,.048]],p[4],0,{n:20})]],
    p=>[[...wrapHead(p[0])],[lame(.143,.05,.141,.1,p[2],0,{sz:1.08,n:14}),lame(.15,.05,.147,.105,p[3],0,{a:[-42,42],sz:1.08,n:6}),loft([[.02,.07,-.15],[.07,.02,-.2],[.09,-.08,-.22]],[.02,.026,.006],p[2],0,{n:5,h:.4}),loft([[-.02,.07,-.15],[-.05,-.0,-.2],[-.05,-.12,-.21]],[.02,.026,.006],p[2],0,{n:5,h:.4})]],
    p=>[wrapHead(p[1]),[lathe([[.235,-.03],[.24,-.022],[.2,.07],[.12,.15],[.004,.185]],'#a8905e',0,{n:16}),lathe([[.004,.16],[.11,.13],[.235,-.03]],'#6e5a38',0,{n:16}),lathe([[.215,.02],[.222,.028],[.205,.06]],p[2],0,{n:16})]]],
  k:[p=>[wrapHead(p[3]),[lathe([[.225,.045],[.23,.054],[.158,.085],[.145,.14],[.08,.19],[.004,.2]],p[3],0,{n:18,sz:1.05}),lathe([[.15,.07],[.225,.045]],p[1],0,{n:18,sz:1.05}),loft([[0,.09,.17],[0,.19,.06],[0,.19,-.08],[0,.08,-.18]],[.01,.013,.013,.01],p[4],0,{n:5})]],
    p=>[wrapHead(p[1],0),[lathe([[.13,-.19],[.158,-.15],[.165,.0],[.165,.12],[.15,.15],[.004,.165]],p[3],0,{n:16,sz:1.05}),lame(.171,-.0,.171,.035,GDK,0,{a:[-60,60],sz:1.05,th:.006,n:7}),lame(.174,-.015,.174,.0,p[4],0,{a:[-70,70],sz:1.05,n:7}),box(.022,.2,.014,p[4]).translateZ(-.178).translateY(-.04),...geyes(.185,.018)]],
    p=>[wrapHead(p[1]),[lathe([[.15,.03],[.156,.05],[.14,.13],[.09,.19],[.004,.22]],p[4],0,{n:14,sz:1.06}),lathe([[.17,-.2],[.158,-.1],[.153,.04]],p[3],'mail',{n:14,sz:1.06,a:[62,298]}),loft([[0,.06,.168],[0,-.02,.18],[0,-.075,.176]],[.013,.015,.012],p[4],0,{n:5,h:.5})]]],
  v:[p=>[wrapHead(p[2]),[...fur(0,.06,-.02,.16,p[1],p[0],16,.85),loft([[-.09,.15,.05],[-.12,.24,.0]],[.045,.004],p[1],0,{n:5}),loft([[.09,.15,.05],[.12,.24,.0]],[.045,.004],p[1],0,{n:5})]],
    p=>[wrapHead(GDK,0),[lathe([[.1,-.13],[.14,-.06],[.152,.03],[.142,.1],[.09,.16],[.004,.18]],GBONE,0,{n:14,sz:1.1}),...[-1,1].flatMap(s=>[at(ball(.034,GDK),s*.052,.012,.142),loft([[s*.13,.08,.02],[s*.2,.09,.02],[s*.225,.17,.03]],[.03,.024,.003],p[4],0,{n:6})]),...[-1,0,1].map(i=>at(box(.006,.04,.01,GDK),i*.026,-.085,.138)),...geyes(.172,.012,.016)]],
    p=>[[...wrapHead(p[0],0),...geyes(.15)],[lathe([[.15,.02],[.158,.04],[.14,.12],[.08,.18],[.004,.19]],p[2],0,{n:14,sz:1.06}),lathe([[.156,.02],[.166,.03],[.16,.055]],p[4],0,{n:14,sz:1.06}),lame(.146,-.15,.156,-.03,p[3],0,{a:[-62,62],sz:1.06,n:7}),...[-2,-1,0,1,2].map(i=>loft([[i*.028,-.13,.15-Math.abs(i)*.012],[i*.03,-.23,.13]],[.02,.003],p[1],0,{n:4}))]]],
  n:[p=>[wrapHead(p[1]),[lathe([[.16,-.19],[.155,-.08],[.157,.04],[.14,.12],[.08,.18],[.004,.195]],p[0],0,{n:14,sz:1.1,a:[48,312]}),lathe([[.157,.055],[.14,.12],[.08,.18],[.004,.195]],p[0],0,{n:6,sz:1.1,a:[-50,50]})]],
    p=>[wrapHead(p[1],0),[lathe([[.07,-.165],[.12,-.125],[.146,-.05],[.153,.02],[.147,.08],[.12,.125],[.1,.12]],GBONE,0,{a:[-72,72],sz:1.1,n:10}),...[-1,1].map(s=>loft([[s*.07,.09,.12],[s*.1,.19,.09]],[.04,.004],GBONE,0,{n:5,h:.5})),...geyes(.168,.018),at(box(.05,.008,.01,'#8a3028'),0,-.075,.15)]],
    p=>[wrapHead(p[1],0),[lathe([[.165,-.21],[.172,-.2],[.158,.16],[.13,.19],[.004,.2]],'#a08a5c',0,{n:14}),...[-.12,-.02,.1].map(y=>lathe([[.166-y*.04,y],[.172-y*.04,y+.008],[.164-y*.04,y+.018]],'#6e5a38',0,{n:14})),lame(.17,.02,.169,.055,GDK,0,{a:[-48,48],n:6,th:.006}),...geyes(.176,.036)]]],
  h:[p=>[wrapHead(p[1]),[lathe([[.2,-.2],[.165,-.1],[.158,.04],[.142,.12],[.09,.18],[.004,.21]],p[0],0,{n:14,sz:1.08,a:[50,310]}),lathe([[.158,.06],[.142,.12],[.09,.18],[.004,.21]],p[0],0,{n:6,sz:1.08,a:[-52,52]}),loft([[0,.17,-.06],[0,.13,-.2],[0,.02,-.27]],[.075,.05,.005],p[0],0,{n:6})]],
    p=>[wrapHead(p[0]),[lathe([[.15,.05],[.156,.06],[.17,.11],[.12,.15],[.004,.16]],p[2],0,{n:14,sz:1.08}),loft([[-.09,.075,.13],[0,.065,.215],[.09,.075,.13]],[.012,.03,.012],p[2],0,{n:6,h:.4})]],
    p=>[wrapHead(p[1]),[lathe([[.21,.03],[.214,.038],[.15,.075],[.14,.15],[.1,.17],[.004,.172]],p[1],0,{n:16}),lathe([[.142,.085],[.15,.09],[.146,.115]],p[2],0,{n:14})]]],
  d:[p=>[wrapHead(p[2]),[lathe([[.158,.02],[.164,.05],[.145,.13],[.08,.18],[.004,.19]],p[3],0,{n:14,sz:1.06}),...[-50,-25,0,25,50].map(a=>loft([pol(.17,a,.04,1.06),pol(.176,a,-.06,1.06),pol(.13,a,-.17,1.06)],[.009,.009,.009],p[4],0,{n:4})),lame(.18,-.075,.18,-.055,p[4],0,{a:[-60,60],sz:1.06,n:7})]],
    p=>[wrapHead(GDK,0),[lathe([[.19,-.22],[.15,-.15],[.15,.0],[.14,.09],[.09,.16],[.03,.21],[.004,.215]],p[0],0,{n:14,sz:1.06}),lathe([[.13,-.165],[.158,-.155],[.15,-.135]],p[2],0,{n:14,sz:1.06}),...[-1,1].map(s=>at(ball(.028,GDK),s*.047,.012,.143)),...geyes(.17,.012,.015)]],
    p=>[wrapHead(p[1]),[lathe([[.15,.02],[.158,.03],[.14,.13],[.08,.18],[.004,.19]],p[4],0,{n:14,sz:1.06}),lame(.166,-.13,.17,.05,p[3],0,{a:[14,72],sz:1.06,n:5}),...[-1,0,1].map(i=>spike(0,.17-Math.abs(i)*.012,-i*.07,0,.07,-i*.02,.018,p[3]))]]]};
/* 四肢：上臂、前臂、手、大腿、小腿、腳。少一點甲片，跑起來也輕 */
const glimb=(p,{arm=p[0],fore=p[1],leg=p[1],shin=p[2],cu=p[3],k=1,hand=p[2]}={})=>i=>[limb(.31,flesh([.082*k,.088*k,.068*k],.31,arm)),limb(.31,flesh([.064*k,.066*k,.048*k],.31,fore),lame(.074*k,.08,.056*k,.26,cu,0,{n:9})),fist(hand),limb(.43,flesh([.108*k,.122*k,.116*k,.084],.43,leg)),limb(.42,flesh([.078,.076,.064,.05],.42,leg),lame(.086,.06,.068,.34,shin,0,{n:9})),boot(p[2],GDK)];
const gsash=(c,s=1)=>loft([[s*.17,1.45,.08],[s*.04,1.25,.2],[-s*.15,1.01,.14]],[.026,.034,.03],c,0,{h:.25,n:6}),gsashB=(c,s=1)=>loft([[s*.17,1.45,-.08],[s*.03,1.25,-.19],[-s*.15,1.01,-.12]],[.026,.034,.03],c,0,{h:.25,n:6}),
  gknot=c=>{const g=grp(at(ball(.036,c),0,0,0),loft([[0,0,.01],[-.03,-.11,.05],[-.01,-.21,.05]],[.016,.026,.02],c,0,{h:.3,n:5}));g.position.copy(L(-.17,.97,.1));return[bake(g)]};
const gplate=(p,w=1,o={})=>lathe([[.17*w,1.02],[.19*w,1.17],[.212*w,1.29],[.208*w,1.37],[.16*w,1.43]],p[3],0,{sz:.82,n:18,...o});
const GB={
  s:{a:p=>glimb(p,{arm:p[0],fore:p[1],leg:p[1]}),b(up,hd,G,o,p,c,x){up.add(torso(p[0]),skirt(.98,.16,.68,.22,p[0],{amp:.012,fold:6}),...belt(c,0,.965,.17,.07),...gknot(c));
    up.add(G('b',...(x?[gplate(p,.98)]:stack(3,1.02,1.38,.188,.205,.012,p[3],0,p[1],{sz:.82,n:18})),gsash(p[2]),gsash(p[2],-1)));pair((k,s,t,a)=>{up.add(G(k,at(box(.035,.2,.22,p[3]),s*.345,1.33,0,0,0,s*.24),at(box(.13,.024,.22,p[2]),s*.27,1.475,0,0,0,s*-.42)));up.add(G(t,lame(.262,.66,.192,.92,p[3],0,{a,sz:.86}),lame(.266,.655,.258,.685,p[1],0,{a,sz:.86})))})}},
  k:{a:p=>glimb(p,{arm:p[1],fore:p[1],leg:p[1],shin:p[3],cu:p[4],hand:p[3]}),b(up,hd,G,o,p,c,x){up.add(torso(p[1],0,1.04),skirt(.99,.17,.58,.24,x?p[0]:c,{amp:.014,fold:6,slit:.1}),...belt(p[2],p[3]));
    up.add(G('b',gplate(p,1.05),...(x?[deca([[-.04,1.4],[.04,1.4],[.04,1.02],[-.04,1.02]],c).translateZ(-.187)]:[]),lame(.2,1.02,.2,1.05,p[4],0,{sz:.84,n:16})));pair((k,s,t,a)=>{const d=ball(.115,p[3]);d.scale.set(1.05,.86,1.05);up.add(G(k,at(d,s*.28,1.43,0,0,0,s*-.25),at(lame(.118,-.05,.114,.01,p[4],0,{a:s>0?[0,180]:[-180,0]}),s*.27,1.4,0)));up.add(G(t,lame(.25,.68,.19,.91,p[3],0,{a,sz:.84})))})}},
  v:{a:p=>glimb(p,{arm:GSK,fore:GSK,leg:p[1],cu:p[2],k:1.08,hand:GSK}),b(up,hd,G,o,p,c,x){up.add(torso(x?GSK:p[0],0,1.12,.8),skirt(1.0,.185,.7,.245,p[2],{amp:.02,fold:6}),...belt(c,p[3],.96,.188,.075));
    up.add(G('b',...(x?[gsash(p[2]),gsashB(p[2]),gsash(p[2],-1),gsashB(p[2],-1),at(cyl(.05,.05,.02,p[3]),0,1.25,.2,Math.PI/2)]:[gplate(p,1.1,{}),gsash(p[2])]),...fur(0,1.47,-.09,.13,p[1],p[0],9,.6)));pair((k,s,t,a)=>{up.add(G(k,...(s>0||!x?fur(s*.265,1.45,0,.135,p[1],p[0],11,.75):[at(lame(.112,-.05,.106,.0,p[2],0,{n:10}),s*.262,1.37,0,0,0,-s*.3)])));up.add(G(t,lame(.29,.66,.212,.9,p[1],0,{a,sz:.84})))})}},
  n:{a:p=>glimb(p,{arm:p[1],fore:p[1],leg:p[1],shin:p[0],cu:p[0],k:.94,hand:p[1]}),b(up,hd,G,o,p,c,x){up.add(torso(p[1],0,.94),...lapel(p[0]),skirt(.98,.155,.76,.19,p[1],{amp:.01,fold:5,slit:.08}),...belt(c,0,.965,.166,.06));
    if(x)up.add(at(loft([[-.18,1.48,-.16],[.16,1.0,-.16]],[.022,.02],p[2],0,{n:6}),0,0,0));up.add(G('b',lathe([[.17,1.05],[.186,1.17],[.2,1.29],[.196,1.36],[.16,1.42]],p[0],0,{sz:.78,n:16}),gsash(c)));pair((k,s,t,a)=>{up.add(G(k,at(lame(.106,-.07,.094,.045,p[0],0,{a:s>0?[5,175]:[-175,-5]}),s*.255,1.42,0)));up.add(G(t,lame(.225,.7,.18,.9,p[0],0,{a,sz:.84})))})}},
  h:{a:p=>glimb(p,{arm:p[0],fore:p[2],leg:p[1],k:.96}),b(up,hd,G,o,p,c,x){up.add(torso(p[0]),skirt(.99,.16,.66,.225,p[0],{amp:.016,fold:6}),...belt(p[2],p[3]));
    const Q=grp(at(cyl(.058,.048,.4,p[2]),0,0,0),...[0,1,2,3].map(i=>at(box(.03,.07,.006,i%2?GBONE:c),.028*Math.cos(i*1.6),.26+.02*(i%2),.028*Math.sin(i*1.6),0,i*.8)));Q.position.copy(L(-.09,1.27,-.19));Q.rotation.z=.38;bake(Q);up.add(Q);
    up.add(G('b',lathe([[.166,1.02],[.184,1.17],[.204,1.29],[.2,1.37],[.15,1.43]],p[2],0,{sz:.79,n:16}),gsash(c)),...(x?[at(lathe([[.25,-.18],[.2,-.06],[.11,.03]],p[1],0,{sz:.8,n:14}),0,1.5,0)]:[]));pair((k,s,t,a)=>{const d=ball(.1,p[2]);d.scale.set(1.05,.85,1.1);up.add(G(k,at(d,s*.265,1.43,0,0,0,-s*.2)));up.add(G(t,lame(.24,.66,.18,.92,p[2],0,{a,sz:.84})))})}},
  d:{a:p=>glimb(p,{arm:GSK,fore:GSK,leg:GSK,shin:p[3],cu:p[2],k:1.03,hand:GSK}),b(up,hd,G,o,p,c,x){up.add(torso(GSK,0,1.08,.79),skirt(.98,.172,.68,.235,c,{amp:.022,fold:7}),...belt(p[2],p[3],.965,.182,.08));
    up.add(G('b',...(x?[gsash(p[2]),gsashB(p[2]),at(cyl(.048,.048,.018,p[3]),0,1.25,.195,Math.PI/2)]:[lathe([[.168,1.0],[.186,1.1],[.198,1.2],[.2,1.24]],p[2],0,{sz:.82,n:16}),...[1,-1].map(s=>loft([[s*.1,1.24,.15],[s*.14,1.44,.07],[s*.12,1.4,-.13]],[.022,.024,.022],p[2],0,{h:.35,n:5}))])));
    up.add(G('l',...stack(3,1.28,1.48,.145,.1,.008,p[3],0,0,{a:[-10,190],n:9}).map(m=>{m.position.x=.25;return m})),G('r',at(lame(.105,-.06,.098,-.02,p[2],0,{n:10}),-.268,1.36,0,0,0,-.35)));pair((k,s,t,a)=>up.add(G(t,lame(.25,.7,.19,.92,p[2],0,{a,sz:.82}))))}}};
/* ---- 分組：0 其他、1 自己、2 隊友和同伴、3 敵人 ---- */
const teamOf=a=>a.foe?a.ally?2:3:a.id==='me'?1:coop&&coop.pvp?3:2;
function tag(root,t){root&&root.traverse(m=>{if(!m.isMesh||!m.material.isMeshToonMaterial)return;const g=m.geometry;let k=g.attributes.aK;if(!k){if(!m.material.userData.id)return;k=new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2);k.free_=1;g.setAttribute('aK',k)}
  const A=k.array,d=t/1024;for(let i=1;i<A.length;i+=2)A[i]=k.free_?d:A[i]>.5?Math.floor(A[i]*256+.01)/256+d:A[i];k.needsUpdate=true})}
/* ---- 玩家的戰魂：肩後兩條飄帶、扣玉、腳下微光。自己的飄帶短一點，免得擋視線 ---- */
const HERO=['#f2a81e','#1fd486','#2fa4f0','#f0609a','#e8e4d0'],HDIM=['#b8701a','#148a5a','#1c68b0','#b03468','#9aa09a'];
/* 隊友的顏色照座位排，跟進房順序走 */
const heroC=a=>{if(a.id==='me')return 0;const i=mates().map(m=>m.id).sort().indexOf(a.id);return 1+(i<0?0:i%4)};
let discT;const discTex=()=>{if(!discT){const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d');for(let y=0;y<32;y++)for(let x=0;x<32;x++){const r=Math.hypot(x-15.5,y-15.5)/16,v=r>1?0:r>.86?.9:r>.78?.25:.38*(1-r);if(v){q.fillStyle=`rgba(255,255,255,${v})`;q.fillRect(x,y,1,1)}}discT=new T.CanvasTexture(c);discT.magFilter=T.NearestFilter}return discT};
function hero(o,ci){const c=HERO[ci],d=HDIM[ci];
  for(const s of[-1,1]){const g=new T.Group();g.position.copy(L(s*.2,1.47,-.17));const w=s>0?1:.82;g.scale.setScalar(ci?.95:.76);
    g.add(...[[c,0],[d,.022]].map(([q,e])=>GLOB(loft([[0,-e,0],[s*.1,.05-e,-.12],[s*.2,-.05-e,-.26*w],[s*.26,-.2-e,-.42*w],[s*.36,-.33-e,-.62*w],[s*.4,-.5-e,-.72*w]],[.03,.046,.05,.046,.036,.004],q,0,{h:.14,n:6,ref:[0,1,0]}),q)),glow(new T.OctahedronGeometry(.036),c));bake(g);o.up.add(g);swingers(o,g,-1.05,1.25)}
  const m=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({map:discTex(),color:c,transparent:true,opacity:.42,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.renderOrder=1;o.disc=m;o.root.add(m)}
/* 會發光但不爆亮：種類 4，不乘倍率 */
const GLOB=(m,c)=>{m.material=mat(c,0,4);m.userData.id=.3;return m};
{const r0=rig;rig=function(K,boss,va=0,a){const T_=a?teamOf(a):0,g=a&&a.foe&&!a.ally&&!boss&&!a.look&&GB[K];let o;
  if(g){const h=hash(String(a.id)),p=GP((h>>>2)%3),c=GSASH[K],B0=BODY[K],L0=LB[K],H_=GH[K][h%3],x=(h>>>5)%2;
    BODY[K]=(up,hd,G,o)=>{o.face={eye:[],brow:[],mouth:null};o.grunt=1;g.b(up,hd,G,o,p,c,x);const[q,e]=H_(p);hd.add(...q);hd.add(G('h',...e))};LB[K]=g.a(p);
    try{o=r0(K,boss,va)}finally{BODY[K]=B0;LB[K]=L0}o.root.scale.setScalar(.97)}
  else{o=r0(K,boss,va);if(a&&!a.foe&&!o.beast)hero(o,heroC(a))}
  if(a){o.tm=T_;tag(o.root,T_)}return o}}
{const s0=setWeapon;setWeapon=function(o,id,art){const w=o.wp;DRAB=o.grunt?1:0;try{s0(o,id,art)}finally{DRAB=0}if(o.tm&&o.wp!==w)for(const m of[o.wp,o.off,o.shield])tag(m,o.tm)}}
{const s0=setSuit;setSuit=function(o,k){const g=o.gear;s0(o,k);if(o.tm&&o.gear!==g)for(const q in o.gear)tag(o.gear[q],o.tm)}}
/* 腳下微光貼著地面；倒地和隱身時收掉 */
{const a0=animate;animate=function(o,a,dt){a0(o,a,dt);if(o.disc){const m=o.disc;m.visible=a.st!=='dead'&&!a.gh;m.position.y=(.03-o.root.position.y)/(o.root.scale.y||1)}}}
