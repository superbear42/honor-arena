/* ================= 四個新職業的外觀 =================
   插在 view3.js 的 V3 裡面、return 之前。p 斯巴達戰士、o 蒙古戰士、z 豹戰士、u 關刀武將
   武器：dor 長矛圓盾、sab 蒙古彎刀、mac 黑曜石鋸劍、gdo 關刀 */
const XPAL={p:{arm:'#c98858',fore:'#b8863a',leg:'#c98858',shin:'#c8963a',boot:'#6e3f2b'},o:{arm:'#2f6a8a',fore:'#7a4a2c',leg:'#2a5f7c',shin:'#6e3f2b',boot:'#4a2a1e'},
  z:{arm:'#d8a048',fore:'#d8a048',leg:'#d8a048',shin:'#d8a048',boot:'#7a4a2c'},u:{arm:'#a8282c',fore:'#c8963a',leg:'#7a1c24',shin:'#2b2433',boot:'#1c1824'}};
const XHAND={p:'#c98858',o:'#d8a070',z:'#a8683c',u:'#e6a878'};
TX.jag=ctex(16,16,q=>{fill(q,'#fff',0,0,16,16);for(const[x,y]of[[1,1],[9,3],[4,8],[12,10],[0,13]]){fill(q,'#4a2418',x,y,3,3);fill(q,'#c88858',x+1,y+1,1,1)}fill(q,'#4a2418',7,0,1,1);fill(q,'#4a2418',8,13,2,1)},2,2);
TX.lamel=ctex(8,8,q=>{fill(q,'#fff',0,0,8,8);fill(q,'#5a4038',0,0,8,1);fill(q,'#5a4038',0,4,8,1);for(let i=0;i<8;i+=4){fill(q,'#8a7060',i,1,1,3);fill(q,'#8a7060',i+2,5,1,3)}},3,3);
TX.scale=ctex(8,8,q=>{fill(q,'#fff',0,0,8,8);q.fillStyle='#8a4a28';for(const[x,y]of[[0,3],[1,4],[2,4],[3,3],[4,3],[5,4],[6,4],[7,3],[2,7],[3,0],[4,0],[5,7],[6,7],[1,7]])q.fillRect(x,y,1,1)},4,4);
/* 披風：掛在背後，跑起來會揚起（擺動寫在 animate 的外層） */
function cape(o,up,c,c2,w=.5,h=.95){const k=new T.Group();k.position.copy(L(0,1.44,-.2));k.add(at(box(w,h*.5,.03,c),0,-h*.25,0),at(box(w*1.18,h*.5,.03,c),0,-h*.7,-.04,.09),at(box(w*1.2,.05,.035,c2),0,-h*.94,-.06,.09));for(const s of[-1,0,1])k.add(at(box(.025,h*.86,.035,c2),s*w*.32,-h*.48,-.03,.05));bake(k);up.add(k);o.cape=k}
function eagle(){const G=new T.Group(),w=[];G.add(at(cyl(.05,.075,.2,'#6a4630',0,6),0,.12,0,.3),at(ball(.052,'#f2ead8',0,6),0,.25,.03),at(cone(.02,.06,'#f0c14b',4),0,.245,.09,-1.7),at(box(.07,.13,.02,'#f2ead8'),0,-.01,-.07,.5),at(box(.075,.02,.02,'#2b1a18'),0,.265,.06));for(const s of[-1,1]){const q=new T.Group();q.position.copy(L(s*.05,.17,0));q.add(at(box(.24,.025,.13,'#6a4630'),s*.12,0,0),at(box(.22,.02,.1,'#3c2820'),s*.32,0,-.03));G.add(q);w.push(q)}G.w=w;bake(G);return G}
const fold=(e,k)=>e.w.forEach((q,i)=>{const s=i?1:-1;q.rotation.set(0,s*1.35*k,s*(-1.15*k));q.scale.setScalar(1-.35*k)});
Object.assign(NEWR,{
  // 斯巴達：青銅肌肉胸甲、深紅披風、高鬃科林斯盔、脛甲
  p(up,hd,G,o){up.add(at(cyl(.25,.19,.5,'#c98858'),0,1.2,0),at(cyl(.19,.23,.14,'#8a1f2b','pleat'),0,.88,0),at(cyl(.215,.215,.08,'#6e3f2b'),0,.98,0));cape(o,up,'#a81f2c','#6e1420',.52,1);
    up.add(G('b',at(cyl(.27,.215,.42,'#c8963a'),0,1.24,0),...[-1,1].map(s=>at(ball(.105,'#dcae52'),s*.105,1.33,.155)),at(box(.022,.24,.03,'#8a6024'),0,1.17,.225),...[0,1].flatMap(j=>[-1,1].map(s=>at(box(.08,.055,.03,'#dcae52'),s*.055,1.19-j*.075,.222))),at(cyl(.15,.2,.06,'#dcae52'),0,1.46,0)));
    two((k,s,t)=>{up.add(G(k,at(box(.16,.06,.26,'#dcae52'),s*.25,1.49,0,0,0,s*-.25),...[-1,0,1].map(i=>at(box(.05,.17,.03,'#8a1f2b'),s*.34,1.36,i*.085,0,Math.PI/2,0))));
      up.add(G(t,...[0,1,2].map(i=>at(box(.07,.27,.03,i%2?'#a8412c':'#8a3a26'),s*(.045+i*.078),.79,.205-i*.035,-.1,s*-i*.3)),...[0,1,2].map(i=>at(box(.045,.04,.02,'#f0c14b'),s*(.045+i*.078),.68,.23-i*.035)),at(box(.1,.25,.03,'#8a3a26'),s*.12,.8,-.19,.12)))});
    hd.add(face('#c98858','#2b1a18','#6a4a2a',o),at(box(.16,.1,.06,'#2b1a18'),0,-.1,.095));
    // 盔：眼孔、護鼻、頰片，頭頂一道前後向的紅鬃
    const crest=[];for(let i=0;i<9;i++){const a=-.75+i*.29;crest.push(at(box(.055,.17,.085,i%2?'#d8323a':'#b8222c'),0,.05+.27*Math.cos(a),-.27*Math.sin(a),a))}
    hd.add(G('h',at(ball(.178,'#c8963a'),0,.055,-.015),at(cyl(.168,.176,.17,'#c8963a'),0,-.045,-.025),at(box(.31,.03,.05,'#dcae52'),0,.092,.13),at(box(.27,.05,.03,'#160e14'),0,.035,.15),...(o.slit=[-1,1].map(s=>at(box(.052,.026,.03,'#ffe8a0'),s*.062,.035,.157))),at(box(.034,.15,.035,'#dcae52'),0,.005,.172),...[-1,1].map(s=>at(box(.085,.17,.05,'#c8963a'),s*.095,-.085,.135,0,s*.35)),at(box(.035,.05,.36,'#8a6024'),0,.225,-.02),...crest))},
  // 蒙古：尖頂皮毛盔、藍色長袍、札甲、背後的弓和箭袋、肩上的鷹
  o(up,hd,G,o){up.add(at(cyl(.225,.19,.5,'#2f6a8a'),0,1.2,0),at(cyl(.2,.335,.44,'#2f6a8a'),0,.78,0),at(cyl(.34,.34,.04,'#e0a840'),0,.575,0),at(cyl(.215,.215,.12,'#e07a2c'),0,.98,0),at(box(.06,.3,.03,'#e07a2c'),-.13,.82,.22,-.12),at(box(.05,.62,.03,'#e0a840'),.03,1.1,.215,0,0,-.18),at(cyl(.075,.06,.34,'#7a4a2c'),.27,.82,-.06,.25,0,.15));
    for(let i=0;i<5;i++)up.add(at(box(.014,.13,.045,i%2?'#f2ead8':'#c23a32'),.24+(i%3)*.026,1.04,-.09-.018*i,.25,0,.15));
    const bw=new T.Group();[[0,-.42,.1],[0,-.2,0],[0,.02,-.03],[0,.24,0],[0,.46,.1]].reduce((a,b)=>{const m=bone(.018,.018,'#8a5a2c');span(m,L(a[2],a[1],0),L(b[2],b[1],0));bw.add(m);return b});bw.position.copy(L(-.02,1.2,-.26));bw.rotation.z=.6;bake(bw);up.add(bw);
    up.add(G('b',at(cyl(.255,.225,.34,'#a8703c','lamel'),0,1.24,0),at(cyl(.09,.09,.03,'#e0a840',0,8),0,1.27,.25,Math.PI/2),at(cyl(.17,.24,.09,'#c8b090'),0,1.46,0)));
    two((k,s,t)=>{up.add(G(k,at(box(.09,.25,.27,'#a8703c','lamel'),s*.32,1.33,0,0,0,s*.2),at(box(.11,.05,.29,'#c8b090'),s*.29,1.46,0,0,0,s*.2)));up.add(G(t,at(box(.19,.36,.05,'#a8703c','lamel'),s*.15,.78,.21,-.16),at(box(.05,.34,.27,'#a8703c','lamel'),s*.28,.78,0,0,0,s*.16)))});
    hd.add(face('#d8a070','#1c1418','#3a2418',o),at(box(.055,.02,.03,'#1c1418'),.052,-.048,.137,0,0,-.35),at(box(.055,.02,.03,'#1c1418'),-.052,-.048,.137,0,0,.35),at(cone(.03,.1,'#1c1418',5),0,-.145,.115,Math.PI));for(const s of[-1,1])hd.add(at(cyl(.022,.016,.26,'#1c1418',0,5),s*.14,-.2,-.02),at(box(.045,.035,.045,'#e07a2c'),s*.14,-.33,-.02));
    hd.add(G('h',at(cone(.155,.24,'#8a93a8',9),0,.215,-.01),at(cyl(.158,.172,.07,'#aeb9c8'),0,.09,-.01),at(new T.Mesh(new T.TorusGeometry(.165,.052,6,12),mat('#7a5438')),0,.082,-.015,Math.PI/2),...[-1,1].map(s=>at(box(.05,.17,.13,'#7a5438'),s*.165,-.035,-.02)),at(cyl(.012,.012,.12,'#e0a840',0,5),0,.38,-.01),at(ball(.03,'#e0a840',0,6),0,.35,-.01),at(cone(.055,.2,'#c22f38',6),0,.41,-.07,-2.3)));
    const e=eagle();e.position.copy(L(-.34,1.53,.0));fold(e,1);up.add(e);o.egl=e},
  // 豹戰士：張口豹頭盔、豹皮緊身衣、綠咬鵑羽背飾、綠松石
  z(up,hd,G,o){up.add(at(cyl(.23,.185,.5,'#d8a048','jag'),0,1.2,0),at(cyl(.19,.2,.12,'#d8a048','jag'),0,.9,0),at(cyl(.205,.205,.08,'#1c8a7a'),0,.98,0),at(box(.17,.44,.03,'#f2ead8'),0,.77,.21,-.08),at(box(.17,.06,.035,'#c23a32'),0,.68,.226,-.08),at(box(.17,.05,.035,'#1c8a7a'),0,.6,.236,-.08),at(box(.16,.4,.03,'#f2ead8'),0,.78,-.2,.08));
    const fan=new T.Group();for(let i=0;i<9;i++){const a=(i-4)*.27,l=.74-.045*Math.abs(i-4),q=new T.Group();q.add(at(box(.085,l,.018,i%2?'#1f9a5a':'#2cc07a'),0,l/2+.12,0),at(box(.05,.1,.022,'#2a5ac8'),0,l+.08,-.002),at(box(.055,.13,.024,'#c23a32'),0,.16,.002));q.rotation.z=-a;fan.add(q)}fan.position.copy(L(0,1.32,-.23));fan.rotation.x=.24;for(const q of fan.children)bake(q);up.add(fan);o.fan=fan;
    up.add(G('b',at(cyl(.25,.215,.34,'#f2ead8','quilt'),0,1.25,0),at(cyl(.17,.27,.07,'#1c8a7a'),0,1.45,0),at(cyl(.2,.285,.035,'#f0c14b'),0,1.415,0),at(cyl(.075,.075,.03,'#f0c14b',0,8),0,1.28,.245,Math.PI/2),at(box(.06,.06,.03,'#1c8a7a'),0,1.28,.265,0,0,.785)));
    two((k,s,t)=>{up.add(G(k,at(ball(.135,'#d8a048','jag'),s*.29,1.42,0),...[-1,0,1].map(i=>at(cone(.022,.09,'#f2ead8',4),s*.39,1.38,i*.07,0,0,-s*1.9))));up.add(G(t,at(box(.17,.25,.05,'#d8a048','jag'),s*.135,.76,.155,-.12),at(box(.18,.04,.06,'#1c8a7a'),s*.135,.64,.17,-.12)))});
    hd.add(face('#a8683c','#1c1418','#2a1a10',o),at(box(.2,.022,.02,'#c23a32'),0,-.022,.134),at(box(.018,.06,.02,'#1c8a7a'),0,-.105,.125));for(const s of[-1,1])hd.add(at(cyl(.032,.032,.02,'#1c8a7a',0,8),s*.142,-.045,.02,0,0,Math.PI/2));
    // 盔：臉從豹子張開的嘴裡露出來
    hd.add(G('h',at(ball(.185,'#d8a048','jag'),0,.085,-.04),at(cyl(.175,.16,.2,'#d8a048','jag'),0,-.06,-.06),at(box(.21,.085,.17,'#d8a048','jag'),0,.17,.145,.12),at(box(.17,.06,.07,'#f2ead8'),0,.15,.225),at(box(.065,.045,.04,'#2b1418'),0,.187,.25),...[-1,1].flatMap(s=>[at(box(.05,.042,.045,'#a8f05a'),s*.082,.222,.135),at(box(.016,.042,.048,'#140c10'),s*.082,.222,.137),at(cone(.032,.085,'#ffffff',4),s*.075,.1,.222,Math.PI),at(ball(.058,'#d8a048',0,6),s*.135,.265,-.05),at(ball(.034,'#4a2418',0,6),s*.135,.27,-.015),at(cone(.02,.06,'#ffffff',4),s*.095,-.125,.13)]),at(box(.23,.05,.12,'#d8a048','jag'),0,-.165,.1),at(box(.03,.05,.2,'#4a2418'),0,.262,.03)))},
  // 武將：雙翎紫金冠、獸面吞肩、魚鱗甲、背後四面靠旗、長鬚
  u(up,hd,G,o){up.add(at(cyl(.225,.19,.5,'#a8282c'),0,1.2,0),at(cyl(.2,.3,.36,'#7a1c24','pleat'),0,.82,0),at(cyl(.22,.22,.1,'#2b2433'),0,.98,0),at(box(.15,.13,.05,'#f0c14b'),0,.98,.205),at(box(.06,.035,.03,'#7a1c24'),0,.97,.235));
    const fl=new T.Group();for(const[s,a]of[[-1,.62],[-1,.24],[1,.24],[1,.62]]){const q=new T.Group();q.add(at(cyl(.011,.011,1.0,'#f0c14b',0,5),0,.5,0),at(box(.23,.3,.014,'#1f6a4a'),s*.125,.8,0),at(box(.23,.035,.018,'#f0c14b'),s*.125,.635,0),at(box(.03,.3,.018,'#f0c14b'),s*.235,.8,0),at(box(.09,.09,.02,'#f0c14b'),s*.12,.81,0,0,0,.785),at(cone(.025,.07,'#d6e2e6',4),0,1.03,0));bake(q);q.rotation.z=-s*a;q.position.copy(L(s*.05,0,0));fl.add(q)}fl.position.copy(L(0,1.14,-.23));fl.rotation.x=.16;up.add(fl);o.fan=fl;
    up.add(G('b',at(cyl(.262,.225,.4,'#e0a840','scale'),0,1.245,0),at(box(.05,.4,.03,'#7a1c24'),0,1.24,.24),at(cyl(.115,.115,.03,'#f0c14b',0,10),0,1.27,.25,Math.PI/2),at(cyl(.085,.085,.036,'#e8eef2',0,10),0,1.27,.256,Math.PI/2),...[-1,1].map(s=>at(box(.17,.045,.03,'#7a1c24'),s*.13,1.37,.215,0,0,s*.5)),at(cyl(.15,.23,.07,'#1f6a4a'),0,1.465,0)));
    two((k,s,t)=>{up.add(G(k,at(ball(.15,'#e0a840'),s*.31,1.44,0),at(box(.13,.075,.17,'#c07a24'),s*.39,1.42,0,0,0,s*-.3),...[-1,1].flatMap(i=>[at(box(.03,.035,.04,'#fff8e8'),s*.42,1.5,i*.055),at(cone(.018,.06,'#ffffff',4),s*.45,1.37,i*.06,Math.PI)]),at(box(.07,.24,.25,'#e0a840','scale'),s*.345,1.28,0,0,0,s*.18)));
      up.add(G(t,at(box(.2,.4,.05,'#e0a840','scale'),s*.15,.76,.22,-.17),at(box(.21,.04,.06,'#1f6a4a'),s*.15,.57,.255,-.17),at(box(.05,.36,.29,'#e0a840','scale'),s*.29,.78,0,0,0,s*.17)))});
    hd.add(face('#d8906a','#17121a','#1c1418',o),at(box(.13,.025,.03,'#17121a'),0,-.043,.142));const bd=at(cone(.095,.4,'#17121a',7),0,-.29,.115,Math.PI+.1);hd.add(bd);for(const s of[-1,1])hd.add(at(cyl(.018,.008,.26,'#17121a',0,5),s*.115,-.18,.085,.08,0,s*.06));for(const b of o.face.brow){b.scale.set(1.25,1.5,1)}
    const pl=[];for(const s of[-1,1]){const P=[[.05,.24],[.13,.5],[.27,.76],[.46,.96],[.68,1.05],[.88,1.0]];for(let i=0;i<5;i++){const[a,b]=P[i],[c,d]=P[i+1],m=bone(.026-.004*i,.028-.004*i,i%2?'#e8c070':'#7a3a20');span(m,L(s*a,b,-.03-i*.07),L(s*c,d,-.1-i*.07));pl.push(m)}}
    hd.add(G('h',at(ball(.176,'#e0a840'),0,.06,-.015),at(cyl(.172,.18,.1,'#c07a24'),0,-.02,-.04),at(cyl(.182,.182,.045,'#f0c14b'),0,.085,-.01),at(cone(.075,.14,'#f0c14b',6),0,.275,-.01),at(ball(.04,'#d8323a',0,6),0,.36,-.01),at(box(.13,.12,.03,'#f0c14b'),0,.15,.165,.15,0,.785),at(ball(.035,'#d8323a',0,6),0,.15,.19),...[-1,1].map(s=>at(ball(.042,'#d8323a',0,6),s*.13,.19,.09)),...[-1,1].map(s=>at(box(.03,.16,.13,'#e0a840','scale'),s*.17,-.075,-.02)),...pl))}});
{const rig0=rig;rig=function(K,boss,va){const o=rig0(K,boss,va);if(XHAND[K])for(const h of o.hand)h.material=mat(XHAND[K]);if(K==='z')for(const m of[...o.ua,...o.th,...o.sh])m.material=mat('#d8a048','jag');return o};}

/* ---- 武器 ---- */
{const weapon0=weaponMesh;weaponMesh=function(id,va=0){const w=new T.Group(),o={w,len:.85,hold:-.17};
  const cut=(P,d,c)=>{const s=new T.Shape();P.forEach((q,i)=>i?q.length>2?s.quadraticCurveTo(...q):s.lineTo(...q):s.moveTo(...q));const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),mat(c));m.position.z=-d/2;return m};
  if(id==='dor'){VAR=va;w.add(at(cyl(.018,.02,1.85,'#7a4a2c'),0,.35,0),at(cyl(.026,.026,.16,'#8a1f2b'),0,.02,0),at(cyl(.034,.022,.1,'#c8963a'),0,1.3,0),at(cone(.055,.32,'#e8d8a0',4),0,1.5,0),at(cone(.03,.16,'#c8963a',5),0,-.65,0,Math.PI));o.len=1.62;o.hold=.42;
    const s=new T.Group(),Q=Math.PI/2;s.add(at(cyl(.43,.43,.035,'#a8782c',0,16),0,0,0,Q),at(cyl(.3,.4,.05,'#c8963a',0,16),0,0,.035,-Q),at(cyl(.36,.36,.03,'#7a4a2c',0,14),0,0,-.025,Q),at(cyl(.29,.3,.03,'#dcae52',0,16),0,0,.055,-Q));for(const q of[-1,1])s.add(at(box(.07,.44,.025,'#a81f2c'),q*.098,0,.078,0,0,q*.42));for(let i=0;i<12;i++){const a=i*.5236;s.add(at(box(.035,.035,.02,'#f0d890'),.4*Math.cos(a),.4*Math.sin(a),.03))}o.shield=s;return o}
  if(id==='sab'){w.add(at(cyl(.018,.02,.19,'#3a2430'),0,-.04,0),at(ball(.032,'#e0a840',0,6),0,-.15,.01),at(box(.15,.025,.05,'#e0a840'),0,.06,0),at(box(.03,.12,.02,'#c23a32'),0,-.2,-.02));
    w.add(cut([[.03,.07],[.1,.5,-.12,.94],[-.012,.52,-.03,.07]],.02,'#d6e2e6'),cut([[.03,.07],[.1,.5,-.12,.94],[.055,.5,.012,.07]],.025,'#ffffff'));o.axe=1;o.len=.86;return o}
  if(id==='mac'){w.add(at(cyl(.02,.024,.26,'#7a4a2c'),0,-.06,0),at(ball(.036,'#1c8a7a',0,6),0,-.2,0),at(cyl(.027,.027,.1,'#c23a32'),0,-.04,0),at(box(.036,.62,.105,'#a8703c'),0,.39,0),at(box(.04,.1,.075,'#a8703c'),0,.72,0),at(box(.042,.06,.108,'#1c8a7a'),0,.2,0),at(box(.042,.04,.108,'#f0c14b'),0,.5,0));
    for(let i=0;i<6;i++)for(const s of[-1,1])w.add(at(box(.014,.088,.05,i%2?'#1c1a2c':'#3a3854'),0,.14+i*.102,s*.07),at(box(.017,.03,.014,'#8a90c0'),0,.15+i*.102,s*.09));w.add(at(box(.014,.05,.05,'#3a3854'),0,.78,0));o.len=.8;o.hold=-.14;return o}
  if(id==='gdo'){w.add(at(cyl(.024,.024,1.9,'#8a2430'),0,.22,0),at(cyl(.034,.034,.05,'#f0c14b'),0,-.35,0),at(cyl(.034,.034,.05,'#f0c14b'),0,.62,0),at(cone(.036,.14,'#d6e2e6',5),0,-.8,0,Math.PI),at(cyl(.05,.034,.16,'#f0c14b'),0,1.2,0),at(ball(.055,'#f0c14b',0,6),0,1.13,0),at(cone(.055,.2,'#d8323a',6),0,1.0,0));
    w.add(cut([[-.045,1.24],[.09,1.26],[.27,1.42,.2,1.78],[.17,1.86],[.1,1.7,-.02,1.62],[-.15,1.68],[-.07,1.5],[-.13,1.42],[-.05,1.38]],.03,'#d6e2e6'));const e=cut([[.09,1.26],[.27,1.42,.2,1.78],[.17,1.86],[.21,1.5,.06,1.32]],.036,'#ffffff');w.add(e,at(box(.07,.09,.04,'#1f6a4a'),.02,1.42,0),at(ball(.022,'#f0c14b',0,6),.03,1.5,.02));o.axe=1;o.len=1.8;o.hold=-.42;return o}
  return weapon0(id,va)};}

/* ---- 姿勢 ---- */
{const pose0=newPose;newPose=function(W,st,ad,t,dur,mir){const run=st==='run';
  if(W==='dor'){const y=ad[0]==='U'?.18:ad[0]==='D'?-.3:0,x=ad.endsWith('L')?.08:ad.endsWith('R')?-.1:0,P={g:[.36,1.05,.0],d:[-.06+x*.4,.1+y*.3,1],lean:.1,tw:-.2,sg:[-.16,1.2,.46],k:14,cr:.1};
    if(st==='ready')return P;if(run){P.g=[.4,1.12,-.05];P.d=[0,.35,1];P.lean=.28;return P}
    if(st==='block'){P.k=30;P.cr=.16;P.g=[.36,1.66,-.12];P.d=[-.12,-.12,1];P.sg=[ad.endsWith('R')?.12:ad.endsWith('L')?-.16:0,ad==='U'?1.55:ad[0]==='D'?1.02:1.26,.54];return P}
    if(ad==='S'||!['wind','strike','recover'].includes(st))return null;
    if(st==='wind'){P.k=20;if(ad==='T'){P.g=[.6,1.15,-.22];P.d=[1.1,.05,-.5];P.tw=-1.1;P.cr=.18}else{P.g=[.5,1.72+y*.3,-.46];P.d=[-.14+x,-.05+y*.7,1];P.tw=-.95;P.lean=-.12;P.cr=.18}P.lg=.3;P.k=14;return P}
    if(st==='recover'&&t>dur*.5)return newPose('dor','ready',ad,0,1,mir);const q=st==='recover'?1:clamp(t/.13,0,1);P.k=60;P.sg=[-.3,1.12,.28];if(ad==='T'){const a=1.5-2.5*q;P.g=[.3+.05*Math.cos(a),1.15,.36];P.d=[Math.sin(a),0,Math.cos(a)];P.tw=-.6+1.2*q}else{P.g=[.2,1.58+y*.35,.0+.62*q];P.d=[-.1,-.1+y*.5,1];P.tw=.4;P.lean=.34;P.cr=.2}P.lg=-.32;return P}
  if(W==='sab'&&(st==='ready'||run)){const s=Math.sin(clock_t*2.4)*.03;return run?{g:[.42,1.2,-.18],d:[.5,.55,-.75],sg:[-.3,1.2,.42],lean:.36,tw:-.2,k:12,cr:.06,free:1}:{g:[.4,1.34+s,.16],d:[-.3,.9,.38],sg:[-.3,1.12,.36],lean:.06,tw:-.35,k:12,cr:.1,free:1}}
  if(W==='mac'&&(st==='ready'||run)){const s=Math.sin(clock_t*3.1)*.03;return run?{g:[.42,.9,-.2],d:[.5,-.1,-.9],sg:[-.38,.95,.25],lean:.5,tw:-.1,k:12,cr:.16,free:1}:{g:[.44,1.22+s,-.02],d:[.42,.8,-.4],sg:[-.32,1.1-s,.46],lean:.26,tw:-.4,k:12,cr:.2,free:1}}
  if(W==='gdo'&&st==='ready')return{g:[.3,1.0,.12],d:[.32,1,.1],sg:[-.2,1.2,.3],lean:-.02,tw:-.25,k:11,cr:.05};
  if(W==='gdo'&&run)return{g:[.36,.98,-.02],d:[.35,-.12,-.95],sg:[-.2,1.1,.3],lean:.32,tw:-.3,k:12,cr:.06};
  return pose0(W,st,ad,t,dur,mir)};}
{const skill0=newSkillPose;newSkillPose=function(id,t,sh,W,p_){const hop=(h,l)=>{const q=pose('hop','U',t,1,1,sh,'');q.hop=h;if(l)q.lean=l;return q},S=Math.sin;
  switch(id){
    case'kick':return t<.16?{g:[.42,1.3,-.1],d:[.4,.8,-.2],sg:[-.3,1.2,.3],lean:-.12,tw:-.2,k:22,cr:.1,free:1}:{g:[.5,1.35,-.15],d:[.5,.8,-.2],sg:[-.42,1.3,.05],lean:-.42,tw:.1,k:34,cr:.02,free:1,hd:-.35};
    case'phal':{const u=(t%.42)/.42,j=u<.35?u/.35:1-(u-.35)/.65;return{g:[.34,1.62,-.18+.62*j],d:[-.1,-.1,1],sg:[-.02,1.25,.55],lean:.2,tw:-.25+.3*j,k:34,cr:.2}}
    case'tmop':return{g:[.42,1.75+.02*S(t*40),.02],d:[.1,1,.1],sg:[-.4,1.35,.35],lean:-.2,tw:0,k:14,cr:.06,free:1,hd:-.35};
    case'laso':{const a=t*24;return t<.24?{g:[.35,1.75,.0],d:[S(a)*.8,.3,Math.cos(a)*.8],sg:[-.3,1.2,.3],lean:-.05,tw:-.3,k:26,cr:.08,free:1}:{g:[.1+(t>.42?.45:0),1.25,.75-(t>.42?.75:0)],d:[.2,.6,.5],sg:[-.1,1.15,.55-(t>.42?.35:0)],lean:t>.42?-.25:.25,tw:t>.42?-.7:.5,k:30,cr:.14,free:1}}
    case'gall':{const u=(t%.22)/.22;return{g:[.06+.14*u,1.45,.42-.4*u],d:[-.16,0,1],sg:[-.1,1.46,.62],lean:.02,tw:-.45,k:30,cr:.1,free:1,gone:1,xbow:u}}
    case'hawk':return t<.2?{g:[.36,1.0,.1],d:[.3,-.6,.4],sg:[-.35,1.0,.3],lean:.14,tw:.2,k:20,cr:.12,free:1}:{g:[.38,1.0,.05],d:[.3,-.6,.4],sg:[-.22,1.95,.25],lean:-.12,tw:.1,k:26,cr:0,free:1,hd:-.3};
    case'pnce':return t<.36?hop(1.0*S(Math.min(1,t/.36)*3.14),.75):p_('strike',t<.5?'U':'DL',(t-.36)%.14);
    case'gash':return t<.12?p_('wind','UR'):t<.27?p_('strike','UR',t-.12):t<.36?p_('wind','DL'):p_('strike','DL',t-.36);
    case'jagu':{const u=t%.4,n=t/.4|0;return u<.16?hop(.75*S(u/.16*3.14),.9):p_('strike',['UR','DL','U','UL','DR'][n%5],u-.16)}
    case'drag':return t<.54?{g:[.36,.88,-.12],d:[.42,-.24,-.95],sg:[-.1,1.05,.3],lean:.46,tw:-.6,k:20,cr:.14}:p_('strike','DR',t-.54);
    case'bann':return t<.3?p_('wind','U'):p_('strike','U',t-.3);
    case'azur':return t<.2?p_('wind','DR'):t<.52?p_('wind','UR'):p_('strike','UR',t-.52)}
  return skill0(id,t,sh,W,p_)};}
for(const k of['kick','phal','tmop','laso','gall','hawk','bann'])NOTR.add(k);
/* 披風、踢腿、騎射的弓：在原本的動作算完之後補上 */
{const K_=new T.Vector3(),A_=new T.Vector3(),E_=new T.Vector3(),animate0=animate;animate=function(o,a,dt){animate0(o,a,dt);
  if(o.cape){const v=Math.min(1,o.sp/4.5),w=.1+.95*v+.05*Math.sin(clock_t*(3+7*v)+a.x)-o.lean*.7;o.cp=(o.cp??w)+(w-(o.cp??w))*Math.min(1,dt*9);o.cape.rotation.x=clamp(o.cp,.02,1.35)}
  if(o.fan)o.fan.rotation.z=.04*Math.sin(clock_t*2.7+a.y)-.05*Math.sin(o.ph||0)*Math.min(1,o.sp/3);
  if(o.egl){o.egl.visible=!(a.id==='me'&&hawkT>0);o.egl.rotation.y=.3*Math.sin(clock_t*.9)}
  const kick=a.st==='skill'&&(a.ad==='kick'||a.ad==='volt'),kt=a.ad==='volt'?a.t-.24:a.t;o.kk=(o.kk||0)+((kick&&kt>.1&&kt<.44?1:0)-(o.kk||0))*Math.min(1,dt*26);
  if(o.kk>.03){A_.set(.11,.86-o.cr,0);K_.copy(o.foot[0].position).add(L(0,.04,-.05));K_.lerp(L(.02,1.06,.84),o.kk);ik(A_,K_,.43,.42,L(.1,1,.4),E_);span(o.th[0],A_,E_);span(o.sh[0],E_,K_);o.foot[0].position.copy(K_).add(L(0,.03*o.kk,.05));o.foot[0].rotation.x=1.25*o.kk}else if(o.foot[0].rotation.x)o.foot[0].rotation.x=0;
  const g=a.st==='skill'&&a.ad==='gall';if(g&&!o.gb){o.gb=weaponMesh('bow').off;bake(o.gb);o.root.add(o.gb)}if(o.gb){o.gb.visible=g;if(g){o.gb.position.copy(o.hand[1].position);o.gb.rotation.set(0,0,.2)}}}}

/* ---- 特效 ---- */
let hawkT=0;
const XFX={
  rope(x,y,x2,y2,l=.4){if(!ok)return;const G=new T.Group(),n=16;for(let i=0;i<n;i++)G.add(own(new T.BoxGeometry(.05,.05,.05),i%2?'#e8d0a0':'#b08850'));const r=own(new T.TorusGeometry(.42,.03,4,14),'#e8d0a0');r.rotation.x=Math.PI/2;G.add(r);add(G,l,(q,t)=>{const k=Math.min(1,t/.3);q.children.forEach((c,i)=>{const f=Math.min(1,i/n)*k;c.position.set(x+(x2-x)*f,1.25+.35*Math.sin(f*3.14)*(1-t),y+(y2-y)*f)})})},
  // 鷹從玩家頭上撲向目標，再拉高飛回來
  hawk(x,y,x2,y2,l=.85){if(!ok)return;const e=eagle();e.scale.setScalar(1.7);e.rotation.order='YXZ';const a=Math.atan2(y2-y,x2-x);add(e,l,(q,t)=>{const d=t<.36,k=d?t/.36:(t-.36)/.64,s=d?k:1-k;q.position.set(x+(x2-x)*s,d?3.4-2.1*k*k:1.3+2.1*Math.sqrt(k),y+(y2-y)*s);q.rotation.set(d?-.7:.45,-(d?a:a+Math.PI)-Math.PI/2,0);const w=d?.55:0;fold(q,w);if(!d)q.w.forEach((m,i)=>{m.rotation.z=(i?1:-1)*.7*Math.sin(t*46)})})},
  hawkOut(l){hawkT=l},
  flag(x,y,r,l){if(!ok)return;const G=new T.Group(),c=new T.Group();G.add(at(cyl(.035,.04,3,'#5a2c24',0,6),0,1.5,0),at(cone(.07,.24,'#f0c14b',5),0,3.1,0),at(cyl(.022,.022,.95,'#f0c14b',0,5),.42,2.82,0,0,0,Math.PI/2));c.add(at(box(.85,1.35,.03,'#a8282c'),0,-.68,0),at(box(.85,.07,.036,'#f0c14b'),0,-1.32,0),at(box(.07,1.35,.036,'#f0c14b'),.4,-.68,0),at(box(.34,.34,.04,'#f0c14b'),-.02,-.62,0,0,0,.785),at(box(.2,.2,.05,'#a8282c'),-.02,-.62,0,0,0,.785));bake(c);c.position.set(.45,2.8,0);G.add(c);const g=own(new T.RingGeometry(r-.09,r,40),'#ffd75a',.75);g.rotation.x=-Math.PI/2;g.position.y=.03;G.add(g);G.position.set(x,0,y);add(G,l,(q,t)=>{const k=Math.min(1,t*l*5);q.scale.set(1,t>.96?(1-t)*25:k,1);c.rotation.set(0,.18*Math.sin(clock_t*4),0);g.material.opacity=.45+.25*Math.sin(clock_t*5)})},
  // 青龍斬：新月形的劍氣往前飛
  wave(x,y,f,R,l){if(!ok)return;const G=new T.Group(),arc=(r,w,c,o_)=>{const m=own(new T.RingGeometry(r-w,r,22,1,-1.15,2.3),c,o_);m.rotation.x=-Math.PI/2;return m},a=arc(1.65,.62,'#2cc07a',.75),b=arc(1.68,.24,'#d8ffe8',.95),v=arc(1.6,.5,'#5af0a0',.6);v.rotation.set(0,0,0);b.position.y=.02;G.add(a,b,v);for(let i=0;i<5;i++){const s=own(new T.BoxGeometry(.5-.07*i,.16,.16),i%2?'#2cc07a':'#a8ffd0',.8);s.position.set(.7-i*.42,.0,0);G.add(s)}G.rotation.order='YXZ';add(G,l,(q,t)=>{const d=R*t;q.position.set(x+Math.cos(f)*d,.95,y+Math.sin(f)*d);q.rotation.set(0,-f,0);q.scale.setScalar(.7+.5*t);q.children.forEach((m,i)=>{m.material.opacity=(t>.75?(1-t)*4:1)*(i<3?.8:.65);if(i>2){m.position.y=.28*Math.sin(t*22-i*1.1);m.position.z=.4*Math.sin(t*22-i*1.1+1)}})})},
  claw(x,y,f,c='#ffe0a0'){if(!ok)return;const G=new T.Group();for(let i=-1;i<2;i++){const m=own(new T.PlaneGeometry(.07,1.15),i?c:'#ffffff',.95);m.position.set(0,0,i*.22);m.rotation.set(0,Math.PI/2,0);m.rotation.x=.0;G.add(m)}G.position.set(x+.55*Math.cos(f),1.15,y+.55*Math.sin(f));G.rotation.order='YXZ';G.rotation.set(.55,-f,0);add(G,.26,(q,t)=>{q.scale.set(1,Math.max(.03,t<.3?t/.3:1-(t-.3)/.7),1)})}};
{const tmp0=stepTmp;stepTmp=function(dt){hawkT=Math.max(0,hawkT-dt);tmp0(dt)};}
