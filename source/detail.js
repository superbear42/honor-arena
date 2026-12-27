/* ================= 十二職業的細節 =================
   在原本的身體上加職業特色：披風、頭飾、腰間配件、護肘護膝、紋章。只改外觀。
   配件放在背後、肩上、頭上、腰側，胸前和雙手留空，出招才看得清楚。
   布料 drape 每格算一次，會避開背、臀和往後踢的腿。 */
/* ---- 披風：7×8 的格子，雙層有厚度；貼圖是小張像素畫 ---- */
const DC=7,DR=8,dG=new T.Vector3(),dP=[0,1,2,3,4,5,6,7].map(()=>new T.Vector3()),dQ=new T.Quaternion();
function drape(o,up,tx,{w0=.42,w1=.6,len=.85,y=1.44,z=.17,x=0,rag=0,fold=.02,hip=[.27,.225]}={}){
  const n=DC*DR,P=new Float32Array(n*6),N_=new Float32Array(n*6),U=new Float32Array(n*4),Cc=new Float32Array(n*6).fill(1),K_=new Float32Array(n*4),I=[];
  for(let s=0;s<2;s++)for(let r=0;r<DR;r++)for(let c=0;c<DC;c++){const i=s*n+r*DC+c;U[i*2]=s?1-c/(DC-1):c/(DC-1);U[i*2+1]=1-r/(DR-1);K_[i*2+1]=bid(.77);if(s)Cc.fill(.55,i*3,i*3+3);if(r<DR-1&&c<DC-1){const a=i,b=i+1,d=i+DC,e=d+1;s?I.push(a,b,d,b,e,d):I.push(a,d,b,b,d,e)}}
  const E=[];for(let c=0;c<DC-1;c++)E.push([(DR-1)*DC+c,(DR-1)*DC+c+1]);for(let r=0;r<DR-1;r++)E.push([(r+1)*DC,r*DC],[r*DC+DC-1,(r+1)*DC+DC-1]);for(const[a,b]of E)I.push(a,a+n,b,b,a+n,b+n);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N_,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(Cc,3));g.setAttribute('aK',new T.BufferAttribute(K_,2));g.setIndex(I);
  const m=new T.Mesh(g,vmat(tx));m.frustumCulled=false;up.add(m);const d={m,w0,w1,len,y,z,x,rag,fold,hip,a:.12,v:0,s:0,p:Math.random()*6};(o.dr_||(o.dr_=[])).push(d);hangDrape(o,d,0);return m}
function hangDrape(o,d,dt){const P=d.m.geometry.attributes.position.array,n=DC*DR,sp=Math.min(1,(o.sp||0)/5),down=(o.fall||0)>.25;
  dQ.copy(o.up.quaternion).invert();dG.set(0,-1,0).applyQuaternion(dQ);const lean=Math.atan2(dG.z,-dG.y);
  // 目標角度：重力加上跑步的風，用彈簧追，停下來時會盪一下
  const want=down?.02:clamp(lean*.8+.07+sp*.85,.04,1.25);d.v+=((want-d.a)*70-d.v*11)*Math.min(dt,.033);d.a=clamp(d.a+d.v*Math.min(dt,.033),0,1.35);const sw=down?0:clamp((o.tw||0)*.22,-.3,.3);d.s+=(sw-d.s)*Math.min(1,dt*7);
  // 會撞到布的點：腳跟、膝蓋、手肘
  const pt=(k,m,e)=>{dP[k].set(0,e,0).applyQuaternion(m.quaternion).multiplyScalar(m.scale.y).add(m.position)};
  if(o.sh[1]&&dt)for(let i=0;i<2;i++){dP[i].copy(o.foot[i].position);pt(2+i,o.sh[i],.5);pt(4+i,o.fa[i],-.5);pt(6+i,o.th[i],.2)}else for(const p of dP)p.set(0,0,-9);if(dt)for(const p of dP)p.sub(o.up.position).applyQuaternion(dQ);
  // 臀部是橢圓，會跟著骨盆轉；ha、hb、hc 是轉過的橢圓式子
  const pq=o.pel&&o.pel.quaternion,th=pq?2*Math.atan2(pq.y,pq.w):0,hs=Math.sin(th),hk=Math.cos(th),ia=1/d.hip[0]**2,ib=1/d.hip[1]**2,ha=hk*hk*ia+hs*hs*ib,hc=hs*hs*ia+hk*hk*ib,hb=hs*hk*(ib-ia);
  const ds=d.len/(DR-1);let y=d.y,z=d.z;
  for(let r=0;r<DR;r++){const t=r/(DR-1),A=d.a*(.35+.8*t)+(down?0:(.02+.09*sp)*Math.sin(clock_t*(2.2+7*sp)-t*4+d.p)*t);if(r){y-=Math.cos(A)*ds;z+=Math.sin(A)*ds}
    const back=y>1?d.z:d.z+Math.min(.09,(1-y)*.24);if(z<back)z=back;const w=(d.w0+(d.w1-d.w0)*Math.pow(t,.8))/2;
    for(let c=0;c<DC;c++){const u=c/(DC-1)*2-1,X=d.x+u*w+d.s*t*d.len*.5,cu=(1-t)*(1-t);let Z=z-u*u*.1*cu+Math.sin(u*7.5+d.p+(down?0:clock_t*(1+4*sp)*.6))*d.fold*(.35+t),Y=y-u*u*.045*cu;
      if(!down&&Y<1.02){const g=1/Math.min(1,.72+(1.02-Y)*.75)**2,D_=hb*hb*X*X-hc*(ha*X*X-1/g);if(D_>0){const q=(-hb*X+Math.sqrt(D_))/hc+.035;if(q>Z)Z=q}}
      if(d.rag&&r===DR-1)Y+=d.rag*((c*5+2)%4)/3;
      if(!down)for(let k=0;k<8;k++){const p=dP[k],a=(X-p.x)/.17,b=(Y-p.y)/.26,q=p.z+(k>5?.17:k>3?.075:.11)-.3*(a*a+b*b);if(q>Z&&q-Z<.6)Z=q}
      const i=(r*DC+c)*3,j=i+n*3;P[i]=X;P[i+1]=Y;P[i+2]=Z+.007;P[j]=X;P[j+1]=Y;P[j+2]=Z-.007}}
  // 法線：格子相鄰點的外積
  const N_=d.m.geometry.attributes.normal.array;for(let r=0;r<DR;r++)for(let c=0;c<DC;c++){const l=(r*DC+Math.max(0,c-1))*3,h=(r*DC+Math.min(DC-1,c+1))*3,a=(Math.max(0,r-1)*DC+c)*3,b=(Math.min(DR-1,r+1)*DC+c)*3,x1=P[h]-P[l],y1=P[h+1]-P[l+1],z1=P[h+2]-P[l+2],x2=P[a]-P[b],y2=P[a+1]-P[b+1],z2=P[a+2]-P[b+2];let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;const q=Math.hypot(nx,ny,nz)||1,i=(r*DC+c)*3,j=i+n*3;N_[i]=nx/q;N_[i+1]=ny/q;N_[i+2]=nz/q;N_[j]=-nx/q;N_[j+1]=-ny/q;N_[j+2]=-nz/q}
  d.m.geometry.attributes.position.needsUpdate=d.m.geometry.attributes.normal.needsUpdate=true}
/* 布的像素畫：底色、摺子的暗紋、下襬髒污，再畫上紋章。24×36 格 */
const rag_=(q,W,H,c)=>{const N_=(x,y)=>Math.abs(Math.sin(x*12.99+y*78.23)*43758.5)%1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const h=.65*N_(x>>2,y>>2)+.35*N_(x,y);if(h<.12+.38*Math.pow(y/H,2))fill(q,c,x,y,1,1)}};
const cloth=(c,dk,lt,fn)=>ctex(24,36,q=>{fill(q,c,0,0,24,36);for(const x of[3,9,14,20])for(let y=0;y<36;y++){if((x+y)%2||y>10)fill(q,dk,x+(y>22?1:0),y,1,1);if(y%3)fill(q,lt,x+2,y,1,1)}rag_(q,24,36,dk);fn(q)});
const hem=(q,c,c2,h=3)=>{fill(q,c,0,36-h,24,h);if(c2)for(let x=0;x<24;x+=2)fill(q,c2,x,37-h,1,1);fill(q,c,0,0,1,36);fill(q,c,23,0,1,36)};
Object.assign(TX,{
  dS:cloth('#26305e','#1a2146','#3a4886',q=>{hem(q,'#f4ead8',null,1);for(let x=0;x<24;x+=6)px(q,'#f4ead8',x,30,['..##..','.####.','######','######','######','######']);px(q,'#f4ead8',7,8,['...####...','.########.','.##.##.##.','##..##..##','##########','##########','##..##..##','.##.##.##.','.########.','...####...'])}),
  dK:cloth('#2c55a8','#1f3f86','#4472c8',q=>{hem(q,'#f0c14b','#a8782c',3);px(q,'#f0c14b',7,8,['....##....','...####...','....##....','.#..##..#.','##########','##########','.#..##..#.','....##....','....##....','....##....','....##....','...####...','....##....'])}),
  dV:ctex(24,36,q=>{fill(q,'#7a6048',0,0,24,36);for(let y=0;y<36;y+=2)for(let x=0;x<24;x+=3){const h=Math.abs(Math.sin(x*7.1+y*3.7)*99)%1,X=x+(y>>1)%3;fill(q,h>.6?'#a88a68':h>.3?'#5c4634':'#8f7259',X,y,1,3);if(h>.8)fill(q,'#c8b090',X+1,y+1,1,2)}for(let y=0;y<36;y++)fill(q,'#4a3828',11+(y%2),y,2,1)}),
  dH:cloth('#3c5636','#2a3e28','#55744a',q=>{for(const[x,y]of[[4,8],[15,5],[9,16],[18,19],[3,24],[13,28]]){px(q,'#5a7a4a',x,y,['.##.','####','###.','.#..']);fill(q,'#2a3e28',x+1,y+1,1,2)}fill(q,'#2a3e28',0,34,24,2)}),
  dP:cloth('#b8222c','#8a1620','#dc4a48',q=>{hem(q,'#f0c14b',null,1);for(let x=0;x<24;x+=4)px(q,'#f0c14b',x,30,['####','#...','#.##','####'])}),
  dL:cloth('#9a2436','#701828','#c84452',q=>{hem(q,'#f0c14b','#fff0b0',2);px(q,'#f0c14b',8,12,['#.#..#.#','########','.######.','..####..','...##...','..####..'])}),
  dU:cloth('#1f6a4a','#144a34','#38946a',q=>{hem(q,'#f0c14b','#a8782c',3);px(q,'#f0c14b',5,7,['....#####.....','..##.....##...','.#..###....#..','.#.#...#....#.','.#.#.#..#...#.','..#..##.#...#.','...#...#...#..','....###...#.##','.........#.#..','..##....#..#..','.#..####..#...','..#......#....','...######.....'])})});

/* 掛在身上會擺的東西：往後擺，k 是幅度 */
const hang=(o,up,x,y,f,m,k=.6,v=1)=>{const g=new T.Group();g.position.copy(L(x,y,f));g.add(...m);bake(g);up.add(g);swingers(o,g,-k,v);return g};
/* 刀鞘：左腰，尾端朝後 */
const scab=(c,b,len=.68,cu=.05)=>[loft([[-.19,1.0,.13],[-.262,.95,-.04],[-.3,.9-cu,-.04-len*.55],[-.3,.9,-.04-len]],[.026,.027,.024,.016],c,0,{w:.62,h:1.15,n:8}),...[[-.232,.974,.03],[-.285,.905,-.3]].map(p=>at(ball(.034,b),...p)),at(ball(.024,b),-.3,.9,-.04-len)];
/* 刀鞘掛在骨盆上；胯比胸口先轉時跟著披風讓開，鞘尾才不會戳穿披風 */
const scabG=(o,...q)=>{const g=new T.Group(),v=L(-.2,.98,.05);g.position.copy(v);for(const m of scab(...q)){if(m.geometry&&m.position.lengthSq()<1e-9&&!m.rotation.x)m.geometry.translate(-v.x,-v.y,-v.z);else m.position.sub(v);g.add(m)}bake(g);o.scb=g;return g};
/* 角、頭盔翅膀、尖刺 */
const horn=(P,R,c='#e8dcc0',b='#c8963a')=>[loft(P,R,c,0,{n:8}),at(ball(R[0]*1.18,b),...P[0])];
const wing=(s,c,c2,k=1)=>[0,1,2,3].map(i=>loft([[s*.165,.03+i*.025,.045-i*.02],[s*(.2+.012*i),.1+i*.05*k,-.06-i*.012],[s*(.225+.01*i),.13+i*.085*k,-.17-i*.012]],[.02,.034,.004],i%2?c2:c,0,{n:6,h:.35,ref:[1,0,0]}));
const spike=(x,y,f,dx,dy,df,r,c='#d6e2e6')=>loft([[x,y,f],[x+dx,y+dy,f+df]],[r,.002],c,0,{n:6,sub:1});
const DET={
  s(up,hd,G,o){drape(o,up,TX.dS,{hip:[.29,.24],w0:.36,w1:.56,len:.86,z:.215,y:1.42});
    up.add(scabG(o,'#1c1824','#f0c14b',.66,.07),loft([[-.235,.97,.05],[-.31,.86,.02],[-.29,.78,-.04],[-.32,.7,-.05]],[.013,.014,.013,.004],'#bd3530',0,{n:6}),...[-1,1].map(s=>loft([[s*.05,1.02,.17],[s*.11,.95,.19],[s*.09,.86,.21]],[.014,.016,.004],'#f0c14b',0,{n:6})));
    // 鍬形中間的日輪和三支光芒、面具的獠牙、吹返的家紋
    o.gear.h.add(at(cyl(.045,.045,.014,'#f0c14b'),0,.2,.175,Math.PI/2),at(disc(.026,.026,'#bd3530'),0,.2,.186),...[-1,0,1].map(i=>loft([[i*.03,.23,.172],[i*.045,.35+.07*!i,.168]],[.014,.003],i?'#f0d890':'#f0c14b',0,{h:.4,n:6,ref:[0,0,1]})),...[-1,1].flatMap(s=>[loft([[s*.034,-.108,.158],[s*.038,-.078,.166]],[.0095,.001],'#fff8e8',0,{n:6}),at(disc(.018,.018,'#f0c14b'),s*.196,.05,.1,0,-s*1.05)]));
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(at(disc(.04,.04,'#f0c14b'),s*.374,1.3,0,0,-s*Math.PI/2,0),at(ball(.02,'#f0c14b'),s*.35,1.47,.11),at(ball(.02,'#f0c14b'),s*.35,1.47,-.11));
    o.gear.b.add(...[-1,1].map(s=>at(ball(.026,'#f0c14b'),s*.115,1.4,.15)),...[-1,1].map(s=>loft([[s*.115,1.39,.165],[s*.06,1.33,.2],[0,1.35,.205]],[.009,.01,.009],'#f0c14b',0,{n:5})))},
  k(up,hd,G,o){drape(o,up,TX.dK,{w0:.42,w1:.62,len:.92,z:.2,y:1.45});
    up.add(scabG(o,'#3a2a3c','#f0c14b',.62,.01),...belt('#6e3f2b',null,.985,.19,.03));
    o.gear.h.add(...[-1,1].flatMap(s=>[...wing(s,'#f0c14b','#f0d890'),at(ball(.036,'#f0c14b'),s*.172,.045,.03)]),...Array.from({length:8},(_,i)=>loft([pol(.168,i*45+22.5,.125,1.05),pol(.166,i*45+22.5,.185,1.05)],[.014,.003],'#f0c14b',0,{n:5,sub:1})));
    o.gear.b.add(lame(.2,1.4,.12,1.49,'#aeb9c8',0,{sz:.82}),lame(.204,1.395,.2,1.412,'#f0c14b',0,{sz:.82}),at(ball(.03,'#d02a2a'),0,1.425,.158),...[-1,1].map(s=>at(ball(.034,'#f0c14b'),s*.15,1.44,.09)));
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(loft([[s*.2,1.5,.1],[s*.215,1.575,.03],[s*.215,1.575,-.05],[s*.2,1.5,-.11]],[.01,.034,.034,.01],'#aeb9c8',0,{w:.3,n:7,ref:[1,0,0]}),loft([[s*.29,1.545,.09],[s*.3,1.56,0],[s*.29,1.545,-.09]],[.006,.012,.006],'#f0c14b',0,{n:6}),at(ball(.022,'#f0c14b'),s*.4,1.44,0))},
  v(up,hd,G,o){drape(o,up,TX.dV,{hip:[.3,.25],w0:.46,w1:.6,len:.74,z:.215,y:1.44,rag:.07,fold:.026});
    // 牛角盔、左肩的狼頭、腰間的角杯
    o.gear.h.add(...[-1,1].flatMap(s=>horn([[s*.165,.075,.0],[s*.215,.085,.03],[s*.246,.15,.05],[s*.238,.245,.045],[s*.21,.305,.03]],[.04,.037,.03,.018,.003])));
    const c='#7a6a5c',l='#b8a890';o.gear.l.add(loft([[.215,1.545,-.05],[.27,1.565,.03],[.3,1.54,.11],[.315,1.505,.185]],[.075,.078,.05,.03],c,0,{n:9,h:.85}),loft([[.29,1.505,.1],[.31,1.48,.18]],[.034,.018],l,0,{n:7,h:.6}),at(ball(.016,'#1c1418'),.318,1.52,.21),...[-1,1].flatMap(s=>[loft([[.262+s*.045,1.61,.0],[.262+s*.06,1.68,-.02]],[.026,.003],c,0,{n:6,w:.6}),at(M_(new T.SphereGeometry(.011,8,6),'#ffd24a',0,4),.287+s*.036,1.572,.095),spike(.308+s*.018,1.495,.185,0,-.035,0,.007,'#fff8e8')]));
    up.add(loft([[-.2,.95,.1],[-.25,.9,.08],[-.262,.83,.1],[-.24,.78,.14]],[.03,.027,.018,.003],'#e8dcc0',0,{n:8}),at(ball(.034,'#c8963a'),-.2,.955,.1),at(ball(.03,'#e8dcc0'),0,.955,.175),...[-1,1].map(s=>at(ball(.008,'#1c1418'),s*.012,.96,.2)));
    o.gear.b.add(...[-1,1].map(s=>loft([[s*.12,1.44,.13],[s*.07,1.385,.185],[0,1.36,.2]],[.011,.012,.011],'#c8963a',0,{n:6})),at(ball(.024,'#2a8ac0'),0,1.355,.205))},
  n(up,hd,G,o){for(const w of o.sw_)if(w.k===.8)w.k=-.8;
    // 鬼面半罩、額上小角、交叉的第二把忍刀、腰上的煙霧彈
    hd.add(lame(.138,-.135,.15,-.028,'#474660',0,{a:[-66,66],sz:1.17,th:.01}),...[-1,1].flatMap(s=>[loft([[s*.018,-.05,.18],[s*.06,-.045,.168],[s*.095,-.02,.14]],[.006,.009,.003],'#c03040',0,{n:5}),spike(s*.028,-.105,.166,0,.034,.006,.0085,'#fff8e8'),spike(s*.05,-.085,.163,0,-.03,.004,.007,'#fff8e8')]),deco(loft([[-.05,-.094,.166],[0,-.098,.175],[.05,-.094,.166]],[.004,.004,.004],'#1a1018',0,{n:5})));
    o.gear.h.add(...[-1,1].map(s=>loft([[s*.05,.12,.142],[s*.064,.18,.165],[s*.055,.235,.16]],[.02,.015,.002],'#c03040',0,{n:7})));
    up.add(loft([[.2,1.5,-.185],[-.16,1.0,-.185]],[.022,.02],'#1c1c2c',0,{n:8}),loft([[.24,1.555,-.185],[.2,1.5,-.185]],[.018,.02],'#8a2430',0,{n:8}),...[0,1].map(i=>at(ball(.034,'#474660'),.13+i*.055,.945,.115-i*.04)));
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(...[0,1].map(i=>loft([[s*(.2+i*.03),1.525-i*.04,0],[s*(.3+i*.02),1.53-i*.05,0],[s*(.385+i*.012),1.475-i*.06,0]],[.075,.085,.008],i?'#3c4066':'#1c1c2c',0,{n:8,h:.22})),loft([[s*.3,1.55,0],[s*.385,1.487,0]],[.01,.004],'#c03040',0,{n:5}))},
  m(up,hd,G,o){
    // 白頭巾、斗笠邊的符紙、腰間的注連繩、袈裟底下的黑漆胴
    hd.add(lathe([[.2,-.21],[.165,-.15],[.142,-.08],[.146,.02],[.135,.07]],'#f4ead8',0,{sz:1.08,a:[48,312],n:22}),lathe([[.21,-.215],[.16,-.165],[.128,-.15]],'#f4ead8',0,{sz:1.02}));
    for(const a of[62,100,138,222,260,298]){const p=pol(.3,a,.045,1),g=new T.Group();g.position.copy(L(...p));g.rotation.y=-a*Math.PI/180;g.add(at(box(.052,.15,.008,'#f4ead8'),0,-.09,0),...[-1,1].map(q=>at(disc(.007,.04,'#c03040'),0,-.09,q*.0055,0,q>0?0:Math.PI)));bake(g);o.gear.h.add(g);swingers(o,g,-.22,1.3)}
    o.gear.b.add(...stack(4,1.03,1.36,.196,.214,.01,'#2b2433',0,'#c8963a',{sz:.8,n:26}));
    up.add(...Array.from({length:14},(_,i)=>{const a=i*25.7,p=pol(.186,a,.975,.82);return loft([[p[0],p[1]-.022,p[2]],pol(.19,a+24,1.0,.82)],[.024,.024],i%2?'#e8dcc0':'#d8c48a',0,{n:6,sub:1})}),...[-1,1].map(s=>deca([[0,0],[.035,-.05],[.005,-.055],[.045,-.115],[.0,-.12],[.03,-.19],[-.02,-.11],[.012,-.105],[-.025,-.05],[.005,-.045],[-.02,0]],'#ffffff').translateX(-s*.075).translateY(.965).translateZ(-.178)));
    // 大念珠
    for(let i=0;i<11;i++){const a=(i-5)*.33;up.add(at(ball(i===5?.05:.038,i===5?'#c8963a':'#3a1c18'),Math.sin(a)*.2,1.43-.16*Math.cos(a*.8),.03+.175*Math.cos(a*.75)))}},
  d(up,hd,G,o){
    // 左肩獅頭、右肩尖刺帶、頭盔兩側的羽飾、冠軍腰帶
    const c='#f0c14b',k='#c8963a';o.gear.l.add(at(ball(.082,c),.325,1.49,.03),loft([[.335,1.485,.08],[.35,1.465,.125]],[.045,.032],k,0,{n:8}),...Array.from({length:9},(_,i)=>{const a=-.4+i*.49;return loft([[.32+.06*Math.cos(a),1.49+.06*Math.sin(a),.02],[.325+.125*Math.cos(a),1.49+.125*Math.sin(a),-.02]],[.032,.003],i%2?k:'#a8782c',0,{n:6,sub:1})}),...[-1,1].flatMap(s=>[at(M_(new T.SphereGeometry(.011,8,6),'#ff6a3a',0,4),.33+s*.034,1.51,.098),spike(.35+s*.018,1.45,.13,0,-.034,0,.008,'#fff8e8')]),at(ball(.014,'#3a2018'),.352,1.482,.152));
    o.gear.r.add(...[0,1,2].map(i=>{const a=(-35+i*35)*Math.PI/180;return spike(-.268-.1*Math.cos(a),1.335,.1*Math.sin(a),-.075*Math.cos(a),.02,.075*Math.sin(a),.02)}));
    o.gear.h.add(...[-1,1].flatMap(s=>plume([[s*.165,.1,.0],[s*.2,.22,-.03],[s*.205,.31,-.1]],[.012,.028,.006],'#d8323a','#f06a5a',6)));
    up.add(...Array.from({length:7},(_,i)=>at(cyl(.034,.034,.014,'#f0d890'),...pol(.192,(i-3)*24,.96,.78),Math.PI/2,-(i-3)*.42)),deco(loft([[.03,1.39,.176],[.075,1.31,.192],[.1,1.22,.165]],[.006,.008,.003],'#8a4a34',0,{n:5})),deco(loft([[.055,1.4,.172],[.105,1.33,.18],[.13,1.26,.15]],[.005,.007,.003],'#8a4a34',0,{n:5})));
    hang(o,up,0,.93,.2,[box(.13,.36,.014,'#8a2430'),box(.135,.03,.018,'#f0c14b'),box(.05,.05,.02,'#f0c14b')].map((m,i)=>at(m,0,[-.18,-.34,-.2][i],0,i>1?0:0,0,i>1?.785:0)),.18)},
  h(up,hd,G,o){drape(o,up,TX.dH,{w0:.44,w1:.62,len:.9,z:.2,y:1.4,rag:.12,fold:.026});
    for(const g of up.children.slice())if(g.isGroup&&g!==o.dr_[0].m&&Math.abs(g.rotation.z-.38)<.001)g.position.z+=.05;
    // 鹿角、面巾、肩上的皮葉、大腿外側的獵刀、狼尾
    o.gear.h.add(...[-1,1].flatMap(s=>[loft([[s*.075,.165,.03],[s*.12,.25,.0],[s*.19,.31,-.04],[s*.205,.4,-.06]],[.019,.017,.014,.003],'#d8c4a0',0,{n:7}),loft([[s*.12,.25,.0],[s*.115,.325,.045]],[.013,.002],'#d8c4a0',0,{n:6}),loft([[s*.175,.3,-.03],[s*.245,.335,-.0]],[.012,.002],'#d8c4a0',0,{n:6})]));
    hd.add(lame(.128,-.145,.139,-.035,'#6a3a2c',0,{a:[-80,80],sz:1.14,th:.01}),deco(lame(.14,-.052,.1405,-.038,'#c8963a',0,{a:[-80,80],sz:1.14,th:.006})));
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(...[0,1,2].map(i=>loft([[s*.2,1.53-i*.03,.07-i*.07],[s*.32,1.5-i*.02,.075-i*.075],[s*.395,1.4-i*.012,.08-i*.08]],[.03,.052,.003],i%2?'#5a7a4a':'#4a6a3c',0,{n:7,h:.25})));
    hang(o,up,.17,.95,-.12,[loft([[0,0,0],[.02,-.12,-.03],[.02,-.27,-.02],[.0,-.36,-.0]],[.018,.05,.04,.003],'#8f7259',0,{n:8}),loft([[.0,-.3,-.0],[.0,-.38,.0]],[.03,.002],'#f2ead8',0,{n:6})],.5)},
  l(up,hd,G,o){drape(o,up,TX.dL,{w0:.3,w1:.42,len:.62,z:.2,y:1.45,x:.1});
    // 眼罩、黑金蝕刻、金鍊、護喉、短劍
    hd.add(at(disc(.032,.027,'#1c1418'),-.047,.012,.132,0,.33),deco(loft([[-.12,.055,.05],[-.05,.045,.125],[.04,.08,.12],[.11,.11,.04]],[.005,.006,.006,.005],'#1c1418',0,{n:5})));
    o.gear.b.add(lame(.19,1.41,.115,1.5,'#9cabbd',0,{sz:.84}),lame(.194,1.405,.19,1.42,'#f0c14b',0,{sz:.84}),...[-1,1].flatMap(s=>[deco(loft([[s*.045,1.38,.168],[s*.1,1.3,.158],[s*.075,1.2,.158],[s*.03,1.1,.16]],[.007,.01,.008,.004],'#c8963a',0,{n:5})),loft([[s*.12,1.4,.14],[s*.075,1.33,.19],[0,1.29,.205]],[.0105,.0115,.0105],'#f0c14b',0,{n:6})]),at(cyl(.034,.034,.016,'#f0c14b'),0,1.275,.21,Math.PI/2),at(ball(.015,'#d02a2a'),0,1.275,.222));
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(...[-1,0,1].map(i=>spike(s*.3,1.52,i*.075,s*.035,.07,i*.012,.016,'#f0c14b')));
    up.add(scabG(o,'#3a2430','#f0c14b',.4,.01),new T.Mesh(new T.TorusGeometry(.034,.009,6,12),mat('#aeb9c8'))),at(up.children[up.children.length-1],-.18,1.01,.16,1.1);
    o.gear.h.add(at(ball(.03,'#d02a2a'),-.165,.12,.06),at(ball(.02,'#f0c14b'),-.165,.12,.085))},
  p(up,hd,G,o){up.remove(o.cape);o.cape=null;drape(o,up,TX.dP,{w0:.46,w1:.7,len:.98,z:.225,y:1.46,fold:.03});
    up.add(loft([[-.25,1.47,.02],[-.17,1.5,-.12],[0,1.5,-.17],[.17,1.5,-.12],[.25,1.47,.02]],[.035,.05,.05,.05,.035],'#b8222c',0,{n:8}),scabG(o,'#6e3f2b','#dcae52',.42,.01));
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(at(cyl(.045,.045,.02,'#f0d890'),s*.2,1.45,.17,Math.PI/2,0,0),at(ball(.02,'#b8222c'),s*.2,1.45,.185),...stack(3,1.27,1.47,.115,.1,.008,'#c8963a',0,'#f0d890',{a:s>0?[0,180]:[-180,0],n:10}).map(m=>{m.position.x=s*.255;return m}));
    // 垂到背後的長鬃
    const g=new T.Group();g.position.copy(L(0,.0,-.27));g.add(...plume([[0,.05,.0],[0,-.08,-.05],[0,-.24,-.05],[0,-.4,-.0]],[.03,.045,.04,.006],'#d8323a','#b8222c',9));bake(g);o.gear.h.add(g);swingers(o,g,-.35);
    o.gear.b.add(...[-1,1].map(s=>deco(loft([[s*.05,1.42,.2],[s*.13,1.38,.185],[s*.18,1.3,.14]],[.006,.008,.004],'#f0d890',0,{n:5}))))},
  o(up,hd,G,o){
    for(const m of o.gear.b.children.slice())if(m.isMesh&&Math.abs(m.position.y-1.46)<.001)o.gear.b.remove(m);
    o.gear.b.add(...[0,45,95,140,180,220,265,315].flatMap(a=>{const p=pol(.155,a,1.475-.02*Math.cos(a*Math.PI/180),.85);return fur(...p,.07,'#9a7a58','#c8b090',8,.8)}),...[-1,1].map(s=>loft([[s*.17,1.4,.13],[s*.09,1.33,.215],[0,1.3,.235]],[.01,.011,.01],'#e0a840',0,{n:6})));
    // 盔後的狼尾、耳旁的毛尾、腰上的彎刀鞘
    for(const[x,f,l]of[[0,-.17,.42],[.16,-.05,.3],[-.16,-.05,.3]]){const g=new T.Group();g.position.copy(L(x,.03,f));g.add(loft([[0,0,0],[0,-l*.35,-.035],[0,-l*.75,-.03],[0,-l,0]],[.018,.042,.036,.003],x?'#5a4030':'#e8dcc0',0,{n:8}),loft([[0,-l*.8,-.02],[0,-l*1.03,.0]],[.028,.002],x?'#c8b090':'#2b1a18',0,{n:6}));bake(g);o.gear.h.add(g);swingers(o,g,-.3)}
    up.add(scabG(o,'#8a2430','#e0a840',.6,.12));
    // 獵鷹：原本是方塊，換成有羽毛的
    const e=o.egl;if(e){for(const m of e.children.slice())if(m.isMesh)e.remove(m);const b='#6a4630',d='#3c2820';e.add(loft([[0,.0,-.03],[0,.08,.0],[0,.17,.02],[0,.23,.02]],[.03,.066,.058,.036],b,0,{n:9}),loft([[0,.05,.045],[0,.13,.062],[0,.19,.05]],[.012,.034,.02],'#e8dcc0',0,{n:7,h:.5}),at(ball(.046,'#f2ead8'),0,.255,.03),loft([[0,.258,.065],[0,.25,.1],[0,.228,.106]],[.017,.013,.001],'#f0c14b',0,{n:6}),...[-1,1].flatMap(s=>[at(ball(.0095,'#1c1418'),s*.03,.265,.06),deco(loft([[s*.012,.28,.068],[s*.04,.278,.045]],[.007,.004],d,0,{n:5})),...[0,1].map(i=>spike(s*(.02+i*.018),.0,.02,0,-.035,.03,.009,'#f0c14b'))]),...[-1,0,1].map(i=>loft([[i*.012,.02,-.03],[i*.03,-.1,-.075],[i*.035,-.17,-.085]],[.02,.026,.008],i?b:d,0,{n:6,h:.3})));bake(e);
      e.w.forEach((q,i)=>{const s=i?1:-1;for(const m of q.children.slice())q.remove(m);q.add(loft([[0,0,.03],[s*.16,.01,.05],[s*.32,.0,.02]],[.035,.04,.012],b,0,{n:7,h:.35}),...[0,1,2,3,4].map(j=>loft([[s*(.06+j*.06),0,.02],[s*(.09+j*.075),-.004,-.08-.012*j],[s*(.1+j*.085),-.004,-.13-.01*j]],[.024,.03,.004],j%2?d:b,0,{n:6,h:.2,ref:[0,1,0]})));bake(q)})}},
  z(up,hd,G,o){
    // 金色日輪背飾、寬項圈、尾巴、膝上的翡翠面具
    if(o.fan){const g=grp(at(cyl(.14,.14,.022,'#c8963a'),0,.02,.035,Math.PI/2),at(cyl(.1,.1,.026,'#f0c14b'),0,.02,.028,Math.PI/2),...Array.from({length:12},(_,i)=>{const a=i*.5236;return loft([[.13*Math.cos(a),.02+.13*Math.sin(a),.03],[.2*Math.cos(a),.02+.2*Math.sin(a),.03]],[.024,.002],i%2?'#f0c14b':'#c23a32',0,{n:5,sub:1,h:.5})}));bake(g);g.position.z=.1;o.fan.add(g)}
    o.gear.b.add(...[[.235,1.395,'#f0c14b'],[.215,1.43,'#1c8a7a'],[.19,1.463,'#c23a32'],[.16,1.49,'#f0c14b']].map(([r,y,c])=>lame(r,y,r-.025,y+.032,c,0,{sz:.84})),...Array.from({length:9},(_,i)=>{const a=(i-4)*17,p=pol(.236,a,1.385,.84);return loft([p,[p[0]*1.02,p[1]-.055,p[2]+.006]],[.014,.003],i%2?'#f2ead8':'#2cb090',0,{n:6,sub:1})}));
    const t=new T.Group();t.position.copy(L(0,.96,-.19));t.add(loft([[0,0,0],[.02,-.16,-.12],[.05,-.36,-.14],[.09,-.46,-.24],[.1,-.42,-.36]],[.034,.034,.033,.032,.02],'#d8a048','jag',{n:9}),loft([[.1,-.425,-.35],[.09,-.37,-.41]],[.026,.006],'#2b1a18',0,{n:8}));bake(t);up.add(t);swingers(o,t,-.35,.7);o.tl_=t;
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(...[-1,0,1].map(i=>loft([[s*.33,1.5,i*.07],[s*.42,1.54,i*.09-.03],[s*.47,1.5,i*.1-.07]],[.013,.026,.003],i?'#1f9a5a':'#2a5ac8',0,{n:6,h:.4})))},
  u(up,hd,G,o){drape(o,up,TX.dU,{hip:[.34,.27],w0:.42,w1:.64,len:.92,z:.23,y:1.4,fold:.03});
    if(o.fan)o.fan.position.z+=.045;
    // 獸面吞肩：眼、角、獠牙；護心鏡的紅穗；腰間佩劍
    for(const[k,s]of[['l',1],['r',-1]])o.gear[k].add(...[-1,1].flatMap(i=>[at(M_(new T.SphereGeometry(.017,8,6),'#ff5a3a',0,4),s*.43,1.485,i*.058),loft([[s*.36,1.55,i*.06],[s*.41,1.6,i*.1],[s*.4,1.66,i*.115]],[.02,.015,.002],'#f0d890',0,{n:6}),spike(s*.45,1.4,i*.05,s*.012,.055,0,.012,'#fff8e8')]),loft([[s*.42,1.53,-.07],[s*.455,1.5,0],[s*.42,1.53,.07]],[.012,.018,.012],'#1f6a4a',0,{n:6}));
    up.add(scabG(o,'#1c1824','#e0a840',.62,.0),loft([[-.17,1.45,-.1],[-.19,1.49,.0],[-.14,1.43,.13],[0,1.37,.2],[.12,1.41,.16],[.19,1.49,.02],[.17,1.45,-.1]],[.03,.036,.034,.03,.034,.036,.03],'#1f6a4a',0,{n:8}));
    hang(o,up,.0,.93,.23,[at(box(.1,.3,.014,'#1f6a4a'),0,-.15,0),at(box(.105,.03,.018,'#f0c14b'),0,-.285,0),at(cyl(.03,.03,.02,'#f0c14b'),0,-.13,0,Math.PI/2)],.16)}};
for(const K in DET){const S=BODY[K]?BODY:NEWR,f0=S[K];S[K]=function(up,hd,G,o){f0(up,hd,G,o);DET[K](up,hd,G,o)}}
/* ---- 手腳的細節：護肘、護膝、綁帶、紋身、手裏劍、鎖鏈 ---- */
const cop=(c,b,r=.05,f=.05)=>{const m=ball(r,c);m.scale.set(1.15,1,.7);return[at(m,0,.0,f),spike(0,0,f+r*.45,0,.0,r*.75,r*.42,b)]};
const LX={
  s:()=>({1:[at(disc(.022,.022,'#f0c14b'),0,.16,.069)],4:cop('#474660','#f0c14b',.056,.05)}),
  k:()=>({1:[at(loft([[-.075,.0,.03],[0,.0,.085],[.075,.0,.03]],[.012,.05,.012],'#d6e2e6',0,{n:8,h:.5}),0,0,0),lame(.079,.15,.074,.17,'#f0c14b',0,{n:12})],4:[loft([[-.09,.0,.02],[0,.0,.095],[.09,.0,.02]],[.012,.055,.012],'#d6e2e6',0,{n:8,h:.5}),lame(.074,.3,.071,.32,'#f0c14b',0,{n:14})]}),
  v:()=>({0:[...[-40,0,40,80].map((a,i)=>deco(lame(.0985,.09,.0985,.1+.06*(i%2),'#2a6a9a',0,{a:[a-5,a+5],th:.004}))),deco(lame(.0985,.165,.098,.177,'#2a6a9a',0,{n:12,th:.004}))],1:[...[-50,0,50].map(a=>spike(...pol(.08,a,.12),...pol(.045,a,0),.013))]}),
  n:i=>({1:[at(disc(.03,.03,'#d6e2e6'),0,.15,.073),...[0,1,2,3].map(k=>{const a=k*1.571+.78;return deco(loft([[.012*Math.cos(a),.15+.012*Math.sin(a),.075],[.048*Math.cos(a),.15+.048*Math.sin(a),.075]],[.013,.001],'#d6e2e6',0,{n:5,sub:1,h:.3}))})],3:i?[]:[lame(.135,.06,.133,.085,'#1c1c2c',0,{n:12}),...[-14,8,30].map(a=>{const p=pol(.135,a,.07);return loft([[p[0],.0,p[2]],[p[0],.19,p[2]*.97]],[.011,.013],'#aeb9c8',0,{n:5,h:.5})})],4:cop('#1c1c2c','#8a2430',.05,.048)}),
  m:()=>({0:[lame(.094,.2,.088,.235,'#c8963a',0,{n:12})],1:[lame(.0745,.13,.0715,.15,'#8a2430',0,{n:12})],4:[...[-1,1].map(s=>loft([[s*.05,.02,.05],[s*.02,.12,.075]],[.009,.009],'#8a2430',0,{n:5}))]}),
  d:i=>({1:i?[]:[...[.12,.17,.22].map((y,j)=>{const m=new T.Mesh(new T.TorusGeometry(.076-j*.006,.011,6,14),mat(j%2?'#8a93a8':'#aeb9c8'));return at(m,0,y,0,1.35,0,.15)})],3:[lame(.124,.1,.121,.125,'#6e3f2b',0,{n:12})],4:[...[-1,1].map(s=>loft([[s*.02,.03,.098],[s*.045,.08,.09],[s*.02,.13,.085]],[.004,.008,.003],'#f0d890',0,{n:5}))]}),
  h:i=>({1:[...[-30,0,30].map(a=>loft([pol(.07,a,.06),pol(.095,a,-.02),pol(.088,a,-.07)],[.006,.016,.002],a?'#e8dcc0':'#bd3530',0,{n:5,h:.4}))],3:i?[lame(.114,.12,.112,.145,'#3a2820',0,{n:12}),loft([[.1,.06,.03],[.112,.24,.03]],[.02,.012],'#3a2820',0,{n:6,h:1.4}),loft([[.098,.0,.03],[.1,.06,.03]],[.012,.014],'#c8963a',0,{n:6})]:[lame(.112,.18,.11,.2,'#3a2820',0,{n:12})]}),
  l:()=>({1:cop('#9cabbd','#f0c14b',.052,.045),4:[...cop('#9cabbd','#f0c14b',.058,.05),lame(.08,.09,.077,.105,'#e0b040',0,{n:12})]}),
  p:()=>({0:[lame(.101,.17,.099,.195,'#dcae52',0,{n:12})],4:[at(ball(.036,'#f0d890'),0,.0,.085),...[-1,1].map(s=>loft([[s*.012,.02,.098],[s*.045,-.0,.092],[s*.06,.05,.078]],[.007,.01,.003],'#f0d890',0,{n:5}))]}),
  o:()=>({0:[lame(.1,.05,.098,.14,'#a8703c','lamel',{a:[-80,80]})],1:[...[.15,.2,.25].map(y=>lame(.079-(y-.12)*.11,y,.078-(y-.12)*.11,y+.01,'#e0a840',0,{n:12}))],4:[...fur(0,.03,0,.075,'#9a7a58','#6a5038',8,.4),lame(.086,.2,.082,.22,'#c23a32',0,{n:12})]}),
  z:()=>({0:[lame(.096,.19,.092,.225,'#f0c14b',0,{n:12}),lame(.097,.2,.0955,.212,'#1c8a7a',0,{n:12})],1:[...[-60,-20,20,60].map((a,i)=>loft([pol(.066,a,.2),pol(.085,a,.12),pol(.09,a,.06)],[.01,.02,.002],i%2?'#1f9a5a':'#2a5ac8',0,{n:5,h:.4}))],4:[at(ball(.046,'#2cb090'),0,.02,.062),...[-1,1].map(s=>at(ball(.01,'#fffaf0'),s*.018,.012,.102)),deco(loft([[-.018,.04,.1],[.018,.04,.1]],[.006,.006],'#c23a32',0,{n:5}))],5:[-1,0,1].map(i=>spike(i*.026,-.02,.14,0,-.014,.05,.011,'#fffaf0'))}),
  u:()=>({0:[loft([[0,.02,0],[0,.12,0],[0,.2,0]],[.105,.11,.098],'#1f6a4a',0,{n:12}),lame(.112,.19,.108,.215,'#f0c14b',0,{n:12})],4:[at(ball(.052,'#f0c14b'),0,.0,.06),...[-1,1].map(s=>at(ball(.011,'#d02a2a'),s*.02,.008,.1))]})};
/* 併進原本的肢體網格，不增加繪圖次數。limb 依序是上臂、前臂、大腿、小腿 */
let lx=null,li=0;{const l0=limb;limb=function(len,...m){const x=lx&&lx[[0,1,3,4][li++]];return l0(len,...m,...(x||[]))}}
for(const K in LX){const f0=LB[K];LB[K]=i=>{lx=LX[K](i);li=0;try{const q=f0(i);if(lx[5])q[5]=grp(q[5],bake(grp(...lx[5])));return q}finally{lx=null}}}
{const an1=animate;animate=function(o,a,dt){an1(o,a,dt);
  // 尾巴：腿往後踢時跟著抬高、往外讓開
  if(o.tl_&&o.tp){const w=Math.min(o.tp[0],o.tp[1],0),r=clamp((o.tp[1]-o.tp[0])*.5,-.5,.5);o.ta=(o.ta||0)+(w-(o.ta||0))*Math.min(1,dt*12);o.ts=(o.ts||0)+(r-(o.ts||0))*Math.min(1,dt*9);o.tl_.rotation.x+=o.ta*.8-.12;o.tl_.rotation.y+=o.ts}
  // 背後的羽扇和旗子：手舉到身後時收攏、往後倒，讓出空間
  if(o.fan){const F=o.fan;if(!o.fb){o.fb=F.children.map(q=>q.rotation.z);o.fx0=F.rotation.x}dQ.copy(o.up.quaternion).invert();let b=0;for(let i=0;i<2;i++)for(const e of[-.5,0,.5]){dG.set(0,e,0).applyQuaternion(o.fa[i].quaternion).multiplyScalar(o.fa[i].scale.y).add(o.fa[i].position).sub(o.up.position).applyQuaternion(dQ);if(dG.y>1.2)b=Math.max(b,clamp((dG.z-.09)/.16,0,1))}
    o.ff=(o.ff||0)+(b-(o.ff||0))*Math.min(1,dt*16);F.children.forEach((q,i)=>{q.rotation.z=o.fb[i]*(1-.42*o.ff)});F.rotation.x=o.fx0+.22*o.ff}
  if(o.scb)o.scb.rotation.y=Math.min(0,(o.tw||0)-(o.hy||0));
  if(o.dr_)for(const d of o.dr_)hangDrape(o,d,Math.max(dt,1e-4))}}
