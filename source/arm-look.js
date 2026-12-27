/* ================= 十把神兵的專屬模型 =================
   接在 detail.js 後面、pixel.js 前面。只換外觀：握把位置、長度、揮砍的面都和原本那把武器一樣，所以姿勢和防穿模不用改。
   武器的座標：y 往上是刀尖，手在 y=0；X 面的武器刀鋒朝 +X，刀類（FP 包起來的）刀鋒朝前。
   覺醒過的（art 結尾是 +）多一層光、飄出來的光點也比較多。 */
/* 發光：4 是不受光的材質，另開一份調亮到會泛光，才壓得過夜景 */
const HOT=c=>{const m=mat(c,0,4.001);if(!m.userData.hot){m.userData.hot=1;m.color.multiplyScalar(1.7)}return m};
const GLO=(m,c)=>{m.material=HOT(c);m.userData.id=0;return m},glow=(g,c)=>GLO(new T.Mesh(g,mat(c)),c);
/* 先在 X 面做好，再整個轉成刀鋒朝前 */
const FP=(...L_)=>L_.flat(3).map(m=>{m.updateMatrix();m.geometry.applyMatrix4(m.matrix);m.position.set(0,0,0);m.scale.set(1,1,1);m.rotation.set(0,Math.PI/2,0);return m});
/* 發光的紋路：沿著折線的一串薄片，厚度比刀身多一點，兩面都看得到 */
const vein=(P,w,th,c)=>P.slice(1).map((b,i)=>{const a=P[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),k=typeof w==='number'?w:w[0]+(w[1]-w[0])*(i+.5)/(P.length-1),g=new T.BoxGeometry(k,l+k*.4,th);g.rotateZ(-Math.atan2(dx,dy));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,0);return glow(g,c)});
/* 平板：X 面上的多邊形，d 是厚度 */
const plate=(P,d,c,z=0,k=1)=>{const s=new T.Shape();P.forEach((p,i)=>i?p.length>2?s.quadraticCurveTo(...p):s.lineTo(...p):s.moveTo(...p));const m=M_(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:d>.012,bevelSize:.005,bevelThickness:.006,bevelSegments:1,curveSegments:6}),c,0,k);m.position.z=z-d/2;return m};
const gem=(r,c,x,y,z=0)=>at(glow(new T.OctahedronGeometry(r),c),x,y,-z);
const rock=(r,c,sx,sy,sz)=>{const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.2*Math.abs(Math.sin(Math.round(x*90)*1.7+Math.round(y*90)*2.3+Math.round(z*90)*3.1));p.setXYZ(i,x*k*sx,y*k*sy,z*k*sz)}g.computeVertexNormals();return M_(g,c,0,0)};
const arc=(r,a0,a1,n,f)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return f(r*Math.cos(a),r*Math.sin(a),i/n)});
/* c 光點的顏色；h 光暈：[中線, 半寬]，朝前的刀 hf=1 */
const LOOKS={
  /* 聽雷：藍黑刀身，刀文是一道閃電；刀鍔是雷神的連鼓，刀背有兩根雷刺 */
  lei:{b:'kat',c:'#8ad4ff',hf:1,h:[[[0,.08],[-.02,.45],[-.075,.86]],.055],f(o){const cv=.075,X=y=>-cv*((y-.06)/.82)**2;
    o.w.add(...wrapG(-.27,.035,.02,'#16224a','#8ad4ff',7),at(ball(.026,'#f0c14b'),0,-.28,0),gem(.018,'#c8f0ff',0,-.315),at(cyl(.05,.05,.016,'#26345c'),0,.045,0),
      ...Array.from({length:8},(_,i)=>{const a=i*.7854;return at(cyl(.019,.019,.024,i%2?'#f0c14b':'#e8eef8'),.064*Math.cos(a),.045,.064*Math.sin(a))}),
      ...FP(katana_(.06,.82,cv,.056,.02,'#26365e','#dcecfa'),vein([.09,.17,.21,.31,.35,.46,.5,.61,.65,.76,.85].map((y,i)=>[X(y)+(i%2?-.012:.012),y]),[.012,.007],.026,'#7ae0ff'),
        plate([[-.018,.1],[-.075,.2],[-.045,.19],[-.085,.3],[-.03,.215],[-.03,.25]],.012,'#26365e'),vein([[-.03,.15],[-.05,.19],[-.066,.255]],.006,.02,'#7ae0ff')));o.len=.88}},
  /* 鎮山：山形的重盾，三座山峰和一顆金色的山心；劍身像一塊石碑 */
  zsh:{b:'sns',c:'#ffd75a',h:[[[0,.1],[0,.45],[0,.8]],.06],f(o){
    o.w.add(...wrapG(-.13,.045,.019,'#3a4a44','#f0c14b',6),at(box(.06,.05,.05,'#f0c14b'),0,-.155,0),plate([[-.15,.045],[-.11,.1],[-.06,.075],[0,.12],[.06,.075],[.11,.1],[.15,.045],[0,.03]],.034,'#f0c14b'),
      ...blade([[0,.08],[0,.3],[0,.62],[0,.72],[0,.82]],[.046,.044,.046,.04,0],[.046,.044,.046,.04,0],.03,'#6e8a80','#c8dcd0'),...vein([[0,.16],[0,.6]],.012,.034,'#ffd75a'),...[.24,.38,.52].flatMap(y=>vein([[-.022,y-.02],[0,y],[.022,y-.02]],.008,.033,'#ffd75a')));o.len=.8;
    const s=new T.Group(),bend=m=>{const g=m.geometry,p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)+x*x*.75)}g.computeVertexNormals();return m},
      ol=[[-.27,.12],[-.24,.31],[-.17,.24],[0,.45],[.17,.24],[.24,.31],[.27,.12],[.29,-.08,.15,-.28],[.08,-.36,0,-.41],[-.08,-.36,-.15,-.28],[-.29,-.08,-.27,.12]],sc=(k,y=0)=>ol.map(p=>p.map((v,i)=>i%2?(v-y)*k+y:v*k));
    s.add(bend(plate(ol,.024,'#f0c14b',-.002)),bend(plate(sc(.9),.02,'#4a6a62',-.022,0)),bend(plate(sc(.88),.012,'#a87440',.02,0)),
      bend(plate([[-.2,-.08],[-.1,.1],[-.05,.04],[0,.28],[.06,.05],[.11,.12],[.2,-.08],[.1,-.2,0,-.24],[-.1,-.2,-.2,-.08]],.02,'#8aa89a',-.044,0)),bend(plate([[-.045,.13],[0,.28],[.045,.13],[.02,.15],[0,.11],[-.02,.15]],.014,'#f4f8f4',-.058,0)),
      ...vein([[-.17,-.08],[-.06,-.05],[0,-.08],[.06,-.05],[.17,-.08]],.01,.01,'#ffd75a').map(m=>{m.position.z=-.062;return bend(m)}),at(cyl(.07,.07,.03,'#f0c14b'),0,-.0,.062,Math.PI/2),gem(.045,'#ffe88a',0,0,-.085),...[[-.21,.2],[.21,.2],[-.21,-.06],[.21,-.06],[0,-.33]].map(([x,y])=>at(ball(.016,'#fff0b0'),x,y,.034-x*x*.75)));o.shield=s}},
  /* 燕雙飛：護手是展開的燕翼，刀根分成燕尾，兩把左右成對 */
  yan:{b:'dul',c:'#a8f0ff',hf:1,h:[[[0,.08],[0,.32],[-.03,.6]],.05],f(o){const b=()=>[...wrapG(-.14,.03,.017,'#16505c','#e8f4f4',5),
      ...FP(plate([[-.01,.02],[-.06,.06,-.115,.18],[-.08,.13,-.06,.14],[-.05,.1,-.03,.1],[0,.075],[.05,.09,.1,.05],[.05,.045,.02,.02]],.02,'#e4f0f4'),plate([[-.02,.035],[-.05,.06,-.09,.135],[-.07,.09,-.02,.065]],.028,'#2a7a8a'),plate([[-.012,-.1],[-.036,-.155],[-.01,-.138],[0,-.13],[.01,-.138],[.036,-.155],[.012,-.1]],.014,'#2a7a8a'),
        katana_(.055,.54,.03,.05,.017,'#3a8a9a','#eafcff'),vein([[-.004,.1],[-.008,.3],[-.02,.48]],[.009,.004],.021,'#a8f8ff')),gem(.015,'#d8ffff',.02,.05),gem(.015,'#d8ffff',-.02,.05)];const g=new T.Group();g.add(...b());o.w.add(...b());o.off=g;o.len=.58}},
  /* 斷嶽：鎚頭是一整塊裂開的山岩，裂縫裡是岩漿 */
  duan:{b:'ham',c:'#ffb04a',h:0,f(o){const el=(p,q)=>Math.sqrt(Math.max(0,1-p*p-q*q)),bits=(P,f)=>P.slice(1).flatMap((b,i)=>{const a=P[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.013);return Array.from({length:n},(_,k)=>{const u=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n,[x,z]=f(u,y),w=.013+.009*hs(i,k),m=glow(new T.BoxGeometry(w,w,w),k%3?'#ff8a2a':'#ffc04a');m.position.set(x,y,z);return m})}),
      cr=(P,s)=>bits(P,(z,y)=>[s*Math.max(.122*el(z/.2,(y-.8)/.135),.09*el((Math.abs(z)-.17)/.068,(y-.8)/.103)),z]),ce=(P,s)=>bits(P,(x,y)=>[x,s*(.17+.066*el(x/.093,(y-.8)/.103))]);
    o.w.add(at(cyl(.026,.028,1.18,'#4a3230'),0,.2,0),...wrapG(-.36,-.08,.029,'#2e2028','#ffb04a',7),at(cone(.03,.08,'#66738f',6),0,-.42,0,Math.PI),at(rock(.16,'#8a8294',.8,.86,1.3),0,.8,0),...[-1,1].map(s=>at(rock(.1,'#aaa4b2',.95,1.05,.7),0,.8,s*.17)),...[-1,1].map(s=>at(cone(.034,.1,'#aaa4b2',5),0,.8+.03*s,s*.255,-s*Math.PI/2)),
      at(box(.2,.05,.09,'#3a3448'),0,.68,0),at(box(.24,.028,.06,'#c8963a'),0,.8,0),at(box(.03,.24,.062,'#c8963a'),.118,.8,0),at(box(.03,.24,.062,'#c8963a'),-.118,.8,0),at(cone(.045,.11,'#8a8294',5),.02,.96,0),at(cone(.03,.08,'#aaa4b2',5),-.03,.94,.05),
      ...[-1,1].flatMap(s=>[...cr([[-.19,.74],[-.13,.8],[-.1,.77],[-.05,.86]],s),...cr([[.05,.73],[.1,.82],[.14,.79],[.2,.86]],s)]),...[-1,1].flatMap(s=>[...ce([[-.07,.75],[-.02,.8],[-.035,.84],[.03,.88]],s),...ce([[-.02,.8],[.05,.77],[.07,.73]],s)]),...[-1,1].map(s=>gem(.034,'#ffc04a',s*.135,.8)));o.hold=-.3;o.len=.95}},
  /* 龍膽：龍頭咬住槍刃，龍身盤在槍桿上，紅鬃當槍纓 */
  long:{b:'spr',c:'#ff8a5a',h:[[[0,1.5],[0,1.64],[0,1.86]],.065],f(o){const G_='#f0c14b',co=Array.from({length:15},(_,i)=>{const a=i*.95;return[.028*Math.cos(a),.72+i*.042,.028*Math.sin(a)]});
    o.w.add(at(cyl(.02,.02,2.0,'#7a1c26'),0,.42,0),at(cone(.03,.12,G_,8),0,-.6,0,Math.PI),loft(co,co.map((_,i)=>.004+.013*Math.min(1,i/5)),G_,0,{n:6,sub:3}),
      loft([[0,1.27,0],[0,1.35,0],[0,1.42,0],[0,1.47,0]],[.03,.05,.052,.038],G_,0,{n:9,w:1.25,h:1}),...[-1,1].flatMap(s=>[loft([[s*.035,1.4,0],[s*.065,1.47,0],[s*.05,1.55,0]],[.024,.022,.006],G_,0,{n:7}),loft([[s*.035,1.38,-.01],[s*.09,1.33,-.02],[s*.13,1.22,-.02]],[.016,.012,.001],'#fff0d0',0,{n:6}),loft([[s*.05,1.44,.02],[s*.11,1.47,.02],[s*.14,1.41,.02]],[.006,.005,.002],'#ff9a5a',0,{n:4}),gem(.014,'#ff5a2a',s*.05,1.415,.034),gem(.014,'#ff5a2a',s*.05,1.415,-.034)]),
      ...Array.from({length:7},(_,i)=>{const a=i*.898;return loft([[.03*Math.cos(a),1.33,.03*Math.sin(a)],[.075*Math.cos(a),1.25,.075*Math.sin(a)],[.06*Math.cos(a),1.11,.06*Math.sin(a)]],[.02,.024,.003],i%2?'#d8323a':'#ff6a3a',0,{n:6,sub:2})}),
      ...blade([[0,1.46],[0,1.53],[0,1.58],[0,1.63],[0,1.69],[0,1.86]],[.016,.046,.034,.054,.04,0],[.016,.046,.034,.054,.04,0],.032,'#e8a87a','#fff2e0'),...vein([[0,1.48],[0,1.8]],[.014,.005],.037,'#ff8a3a'));o.len=1.8;o.hold=.42}},
  /* 連星：夜空色的弓，弓臂上的星連成星座，兩端是彎月 */
  xing:{b:'bow',c:'#d8e0ff',h:0,f(o){const q=new T.Group(),S_=[[.0,.05],[.17,.045],[.33,.065],[.46,.02],[.6,-.055],[.71,-.15]];
    o.w.add(at(cyl(.007,.007,.74,'#c8d4f0'),0,.3,0),at(glow(new T.OctahedronGeometry(.026),'#fff2b0'),0,.7,0),...[0,1,2].map(i=>at(deco(box(.05,.1,.004,'#4a5ab0')),0,-.02,0,0,i*1.05)));
    for(const s of[-1,1]){q.add(loft([[0,0,0],[0,s*.14,.035],[0,s*.36,.06],[0,s*.58,-.05],[0,s*.7,-.16],[0,s*.76,-.15]],[.026,.026,.024,.02,.015,.008],'#28357a',0,{n:8,w:1.3,h:.75,ref:[1,0,0]}),loft([[0,s*.4,.075],[0,s*.52,.09],[0,s*.62,.055]],[.014,.012,.001],'#f0c14b',0,{n:6}),loft([[0,s*.7,-.15],[0,s*.77,-.12],[0,s*.78,-.06]],[.014,.016,.001],'#f0e8c0',0,{n:6}));
      for(const x of[-1,1])S_.forEach(([y,f],i)=>{if(i){q.add(gem(i%2?.017:.024,i%2?'#ffffff':'#ffe88a',x*.031,s*y,-f-.004));const[b,g]=S_[i-1],l=Math.hypot(y-b,f-g);q.add(at(glow(new T.BoxGeometry(.004,l,.007),'#a8c0ff'),x*.031,s*(y+b)/2,(f+g)/2,-s*Math.atan2(f-g,y-b)))}})}
    q.add(...wrapG(-.075,.075,.028,'#1a2048','#f0c14b',5));o.off=q;o.bow=1;o.len=.7}},
  /* 飲血：蝠翼一樣的鐮刃，刃口發紅，接合處有一隻眼睛 */
  yin:{b:'scy',c:'#ff4a5a',h:[[[0,1.2],[.3,1.24],[.62,1.08],[.88,.85]],.055],f(o){
    o.w.add(loft([[0,-.5,0],[.02,0,0],[-.02,.6,0],[0,1.2,0]],[.024,.022,.022,.028],'#2a1620',0,{n:8}),at(cone(.028,.06,'#8a2430',6),0,-.51,0,Math.PI),...wrapG(-.46,-.36,.026,'#8a2430','#e8dcc0',3),...[.35,.55,.75,.95].map((y,i)=>loft([[.0,y,0],[i%2?.05:-.05,y+.03,0],[i%2?.055:-.055,y+.085,0]],[.014,.011,.001],'#6a1a28',0,{n:5,sub:2})),
      plate([[-.06,1.17],[.04,1.33,.3,1.33],[.32,1.42],[.4,1.3],[.52,1.27],[.56,1.34],[.62,1.18],[.7,1.12],[.75,1.16],[.78,1.03],[.88,.86],[.7,1.03,.5,1.11],[.25,1.18,-.02,1.12]],.024,'#4a1424'),
      ...blade([[-.02,1.145],[.2,1.165],[.42,1.13],[.64,1.03],[.885,.85]],[.02,.022,.02,.016,0],[.03,.042,.045,.035,0],.03,'#7a1c2c','#ffd0c8'),...vein([[.06,1.22],[.2,1.25],[.33,1.235],[.46,1.2],[.6,1.12],[.74,1.0]],[.014,.006],.044,'#ff3a4a'),...vein([[.3,1.245],[.32,1.34]],.007,.042,'#ff3a4a'),...vein([[.52,1.17],[.55,1.27]],.007,.042,'#ff3a4a'),
      at(ball(.052,'#8a2430'),0,1.2,0),...[-1,1].flatMap(s=>[at(glow(new T.SphereGeometry(.024,8,6),'#ff5a4a'),0,1.2,s*.04),at(box(.007,.034,.008,'#1a0810'),0,1.2,s*.064)]),loft([[-.03,1.22,0],[-.12,1.29,0],[-.2,1.25,0]],[.03,.024,.001],'#4a1424',0,{n:7}),loft([[-.03,1.17,0],[-.1,1.17,0],[-.14,1.1,0]],[.022,.018,.001],'#6a1a28',0,{n:7}));o.axe=1;o.hold=-.42;o.len=1.25}},
  /* 歸鞘：月白長刀，刀根還套著一截白漆的鞘口，鍔是一彎新月；刀身留著一道道刀傷的光 */
  gui:{b:'odc',c:'#e8f2ff',hf:1,h:[[[-.005,.4],[-.06,.85],[-.17,1.44]],.055],f(o){const X=y=>-.17*((y-.075)/1.38)**2;
    o.w.add(...wrapG(-.45,.05,.023,'#e8eef4','#3a4668',10),at(cyl(.027,.024,.03,'#aeb9c8'),0,-.46,0),
      ...FP(plate(arc(.085,-2.3,2.3,12,(x,z)=>[x,z]).concat(arc(.062,1.9,-1.9,10,(x,z)=>[x+.03,z])),.014,'#dfe8f4')).map(m=>{m.rotation.set(Math.PI/2,0,Math.PI/2);m.position.y=.06;return m}),at(cyl(.03,.03,.02,'#3a4668'),0,.06,0),
      ...FP(katana_(.075,1.38,.17,.072,.022,'#8c9cbc','#f8fcff'),plate([[X(.09)-.045,.085],[X(.36)-.046,.36],[X(.36)+.046,.375],[X(.09)+.045,.085]],.04,'#f0f4f8',0,3),plate([[X(.35)-.052,.335],[X(.38)-.052,.375],[X(.38)+.052,.385],[X(.35)+.052,.345]],.05,'#3a4668'),plate([[-.05,.15],[-.05,.18],[.044,.185],[.044,.155]],.047,'#c03040',0,0),
        [.52,.68,.84,1.0,1.16].flatMap(y=>vein([[X(y)-.024,y-.035],[X(y)+.024,y+.035]],.007,.026,'#c8e8ff'))));o.len=1.42;o.hold=-.32}},
  /* 同命鎖：翡翠鎖鏈，兩個環扣在一起；鏈頭是一把發光的鎖 */
  suo:{b:'kus',c:'#9ad86a',h:[[[-.02,.31],[.12,.335],[.24,.28],[.36,.15]],.05],f(o){const to=(r,t,c)=>new T.Mesh(new T.TorusGeometry(r,t,6,14),mat(c));
    o.w.add(at(cyl(.02,.022,.5,'#26402e'),0,.06,0),...wrapG(-.17,.05,.0225,'#1a2c24','#f0c14b',5),at(to(.026,.008,'#f0c14b'),0,-.195,0),at(cyl(.032,.032,.07,'#f0c14b'),0,.3,0),
      plate([[-.05,.27],[-.07,.36],[.02,.4,.12,.39],[.13,.44],[.18,.38],[.3,.32,.37,.14],[.27,.26,.16,.3],[.06,.32,.03,.27]],.02,'#3a7a4a'),...blade([[.0,.29],[.13,.315],[.24,.265],[.365,.14]],[.012,.014,.012,0],[.022,.028,.025,0],.024,'#5ab06a','#e8ffe0'),...vein([[.0,.345],[.1,.355],[.19,.33],[.27,.27]],[.011,.005],.034,'#b8ff7a'),loft([[-.05,.33,0],[-.11,.36,0],[-.15,.32,0]],[.024,.018,.001],'#3a7a4a',0,{n:6}));o.axe=1;
    const q=new T.Group();for(let i=0;i<7;i++){const t=to(.022,.0075,i%2?'#f0c14b':'#5ab06a');t.scale.y=1.5;q.add(at(t,0,.05+i*.05,0,0,i%2*1.57))}
    q.add(at(to(.034,.011,'#d6e2e6'),0,.415,0),at(box(.11,.1,.055,'#3a7a4a'),0,.48,0),at(box(.12,.018,.062,'#f0c14b'),0,.435,0),at(box(.12,.018,.062,'#f0c14b'),0,.525,0),...[-1,1].flatMap(s=>[at(glow(new T.CylinderGeometry(.014,.014,.006,8),'#d8ff9a'),0,.49,s*.03,Math.PI/2),at(glow(new T.BoxGeometry(.01,.03,.006),'#d8ff9a'),0,.468,s*.03)]));o.off=q;o.len=.45}},
  /* 不動：明王的金拳套，指節是金剛杵，手腕後面一圈火焰 */
  bud:{b:'fst',c:'#ffd75a',h:0,f(o){const b=()=>[at(box(.15,.15,.16,'#8a2430'),0,.02,0),at(box(.175,.06,.185,'#f0c14b'),0,.095,0),at(box(.165,.09,.05,'#f0c14b'),0,.0,-.075),...[-1,0,1].flatMap(i=>[loft([[i*.055,.12,0],[i*.066,.16,.012],[i*.05,.205,0]],[.02,.017,.002],'#fff0b0',0,{n:6}),at(ball(.02,'#c8963a'),i*.055,.125,-.0)]),
      gem(.034,'#ffb03a',0,.03,-.1),gem(.026,'#ff6a2a',0,.03,.09),at(cyl(.085,.07,.06,'#c8963a'),0,-.075,0),at(cyl(.09,.09,.018,'#f0c14b'),0,-.05,0),
      ...Array.from({length:7},(_,i)=>{const a=-Math.PI*.5+(i-3)*.62,x=Math.cos(a),z=Math.sin(a),h=i%2?.035:.06;const c=i%2?'#ffb03a':'#ff6a2a';return GLO(loft([[x*.08,-.06,z*.08],[x*.105,-.085,z*.105],[x*.1,-.09-h,z*.1]],[.022,.02,.001],c,0,{n:5,sub:2}),c)})];const g=new T.Group();g.add(...b());o.w.add(...b());o.off=g;o.len=.2}}};
/* 刀身的形狀照原本的 katana，只是顏色可以換 */
function katana_(y0,l,cv,w,th,cb,ce){const P=[],b=[],e=[];for(let i=0;i<=9;i++){const t=i/9;P.push([-cv*t*t,y0+l*t]);const k=t>.88?Math.max(0,(1-t)/.12):1;b.push(w*.5*(1-.2*t)*(.25+.75*k));e.push(w*.5*(1-.2*t)*k)}return blade(P,b,e,th,cb,ce)}
/* 光暈：中間亮、邊緣淡到零；加色、不寫深度，也不動 alpha（alpha 是描邊用的編號） */
const AUM={},auraM=c=>AUM[c]||(AUM[c]=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.6,side:T.DoubleSide,vertexColors:true,depthWrite:false,fog:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));
let ARTC='';
{const old=weaponMesh;weaponMesh=function(id,va=0){if(!ARTC)return old(id,va);VAR=va;const K=LOOKS[ARTC.replace('+','')],o={w:new T.Group(),len:.85,hold:-.17};K.f(o);
  if(K.h&&ARTC.endsWith('+')){const[P,w]=K.h,W_=P.map((_,i)=>i===P.length-1?0:w*(i?1:.5)),M=auraM(K.c),L_=blade(P,W_,W_,.05);o.aura=M;for(const m of L_){const g_=m.geometry.attributes.position,C_=new Float32Array(g_.count*3);for(let i=0;i<g_.count;i++)C_.fill(Math.min(1,Math.abs(g_.getZ(i))/.024),i*3,i*3+3);m.geometry.setAttribute('color',new T.BufferAttribute(C_,3));m.material=M;m.userData.id=0;if(K.hf)m.rotation.y=Math.PI/2;for(const g of K.b==='dul'?[o.w,o.off]:[o.w])g.add(g===o.w?m:new T.Mesh(m.geometry.clone(),M).copy(m))}}
  o.c=K.c;return o}}
{const s0=setWeapon;setWeapon=function(o,id,art=''){if(art&&(LOOKS[art.replace('+','')]||{}).b!==id)art='';if(o.wid===id&&(o.sj||'')===art)return;o.wid=null;ARTC=art;try{s0(o,id)}finally{ARTC=''}o.sj=art}}
/* 這個人現在拿的是不是神兵：自己看 towerArms，隊友看封包 */
function artOf(a){const A=window.towerArms;if(!A)return'';if(a.id==='me')return A.active()?A.A.id+(A.A.w?'+':''):'';if(a.foe)return'';const s=Net.peers.get(a.id),r=s&&s.g&&s.g.me&&s.g.me.ar;return r&&r.on&&r.id?r.id+(r.w?'+':''):''}
/* 刀身上飄出來的光點 */
{const a0=animate;const v=new T.Vector3();animate=function(o,a,dt){a0(o,a,dt);if(!o.sj||a.gh||a.st==='dead'||!o.wp||!o.wp.visible)return;const up_=o.sj.endsWith('+');if(Math.random()<dt*(up_?9:3.5)){o.root.updateMatrixWorld();const w=o.off&&!o.str&&Math.random()<.5?o.off:o.str?o.off:o.wp,l=o.str?rnd(-.6,.6):o.len*rnd(.35,1);w.localToWorld(v.set(0,l,0));put(v.x+rnd(-.04,.04),v.y,v.z+rnd(-.04,.04),[rnd(-.15,.15),rnd(.15,.5),rnd(-.15,.15)],LOOKS[o.sj.replace('+','')].c,rnd(.35,.7),-.2)}
  if(up_)o.wp.traverse(m=>{if(m.isMesh&&m.material.isMeshBasicMaterial&&m.material.transparent)m.material.opacity=.45+.2*Math.sin(clock_t*4)})}}
/* 自己和隊友拿神兵揮砍時，刀光換成那把神兵的顏色。敵人的刀光（橘、紫）不變；橘色系的神兵改用金色，免得和敵人的混在一起 */
{const TC={duan:'#ffd75a',long:'#ffd75a',yin:'#ff4a7a'},t0=trail;trail=function(o,b,c,foe){const m0=o.tr;t0(o,b,c,foe);if(foe||!o.sj||o.tr===m0||!o.tr)return;const a=o.tr.m.geometry.attributes.color;if(!a)return;const k_=o.sj.replace('+',''),e=C('#58c8ff'),q=C(TC[k_]||LOOKS[k_].c);
  for(let i=0;i<a.count;i++){const k=Math.min(1,Math.max(0,(1-a.getX(i))/(1-e.r)));a.setXYZ(i,1+(q.r-1)*k,1+(q.g-1)*k,1+(q.b-1)*k)}a.needsUpdate=true}}
