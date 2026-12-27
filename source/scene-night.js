/* ================= 燈火夜祭：六張地圖的夜景、小裝飾、粒子 =================
   接在 art-scene.js 後面。只換外觀：天空、地面貼圖、光色、後製、圍欄外的佈景、貼著圍欄的小東西、粒子。
   不碰場地大小、障礙物（MAP、props.solid 的模型）、機關和 env.js 的物件。
   每張圖一筆 NIGHT[代號]，dress() 把它套到場景；障礙物上的光暈掛在模型底下，模型倒下或藏起來時會跟著走。 */
const lin=c=>{const q=C(c);return new T.Vector3(q.r,q.g,q.b)};
/* ---------- 後製：遠處融進夜色、稍微失焦、四角壓暗 ---------- */
const PU={fA:{value:12},fB:{value:34},fK:{value:.5},fC:{value:new T.Vector3()},dof:{value:1},lift:{value:new T.Vector3()},gain:{value:new T.Vector3(1,1,1)},vig:{value:.3}};
{const i1=init;init=function(){const n=!R,r=i1();if(n&&r){const m=post.material;Object.assign(m.uniforms,PU);m.fragmentShader=m.fragmentShader
  .replace('void main(){','uniform float fA,fB,fK,dof,vig;uniform vec3 fC,lift,gain;void main(){')
  .replace('vec2 q=v*2.-1.;','vec2 q=v*2.-1.;float d0=D(vec2(0.));if(dof>0.){float w=smoothstep(12.,25.,d0)*dof;if(w>.02){vec3 s=c*2.;for(int i=0;i<6;i++){float a=float(i)*1.047+.3;vec2 o=vec2(cos(a),sin(a))*(.6+1.2*w);if(D(o)>11.)s+=texture2D(t,v+o*px).rgb;else s+=c;}c=mix(c,s/8.,min(1.,w*1.5));}}')
  .replace('c=pow(clamp(c,0.,1.),vec3(1./2.2));','if(d0<60.)c=mix(c,fC,smoothstep(fA,fB,d0)*fK);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=c*gain+lift*(1.-c);')
  .replace('float vg=dot(q,q);','float vg=dot(q,q);c*=1.-vig*smoothstep(.5,1.9,vg);')}return r}}

/* ---------- 光暈：一張圖一次畫完。透明度那一格是描邊用的編號，不能動到 ---------- */
const GLOWM=o=>Object.assign(o,{transparent:true,depthWrite:false,fog:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
let glowT_;const glowT=()=>glowT_||(glowT_=(()=>{const[c,q]=cvs(64,64),g=q.createRadialGradient(32,32,0,32,32,32);for(const[p,a]of[[0,.95],[.16,.5],[.42,.17],[.75,.04],[1,0]])g.addColorStop(p,`rgba(255,255,255,${a})`);q.fillStyle=g;q.fillRect(0,0,64,64);return new T.CanvasTexture(c)})());
function halos(L){const n=L.length,g=new T.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3),z=new Float32Array(n),s=new Float32Array(n);L.forEach(([x,y,w,k,r],i)=>{p.set([x*GS,y,w*GS],i*3);const q=C(k);c.set([q.r,q.g,q.b],i*3);z[i]=r;s[i]=i*2.4});g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('sz',new T.BufferAttribute(z,1));g.setAttribute('sd',new T.BufferAttribute(s,1));
  const m=new T.Points(g,GLOWM(new T.ShaderMaterial({uniforms:{t:{value:glowT()},ck:{value:0},H:{value:300}},vertexShader:'attribute vec3 color;attribute float sz,sd;uniform float ck,H;varying vec3 vc;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vc=color*(.82+.12*sin(ck*7.+sd)+.08*sin(ck*17.+sd*3.));p.z+=.45;gl_Position=projectionMatrix*p;gl_PointSize=min(H*.6,sz*H*projectionMatrix[1][1]*.5/max(.5,-p.z));}',fragmentShader:'uniform sampler2D t;varying vec3 vc;void main(){gl_FragColor=vec4(vc,texture2D(t,gl_PointCoord).a);}'})));m.frustumCulled=false;m.renderOrder=3;m.onBeforeRender=function(){this.material.uniforms.ck.value=clock_t;this.material.uniforms.H.value=RH};return m}
/* 掛在障礙物上的光暈和地上的光池 */
function lampOn(m,h,c,s){const q=halos([[0,h,0,c,s]]);q.nk=1;const f=new T.Mesh(new T.PlaneGeometry(3.6,3.6),GLOWM(new T.MeshBasicMaterial({map:glowT(),color:c,opacity:.42})));f.rotation.x=-Math.PI/2;f.position.y=.03;f.renderOrder=1;f.nk=1;m.add(q,f)}

/* ---------- 背景畫法 ---------- */
const layMat=c=>{const t=smoothT(c,1);t.wrapT=T.ClampToEdgeWrapping;return new T.MeshBasicMaterial({map:t,side:T.BackSide,alphaTest:.5,fog:false})};
function layer({r,h,y=0,p},R){const[c,q]=cvs(2560,256);q.scale(4,4);p(q,R);const m=new T.Mesh(new T.CylinderGeometry(r,r,h,40,1,true),layMat(c));m.position.y=y+h/2;m.scale.set(GS,1,GS);return m}
function mist(r,h,c,o){const[k,q]=cvs(512,64),R=rndS(r*77|0),g=q.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,.9)');q.fillStyle=g;for(let i=0;i<26;i++){const x=R()*512,w=30+R()*70,t=R()*34;for(const o of[-512,0,512]){q.beginPath();q.ellipse(x+o,64,w,64-t,0,0,7);q.globalAlpha=.3;q.fill()}}
  const m=new T.Mesh(new T.CylinderGeometry(r,r,h,32,1,true),new T.MeshBasicMaterial({map:smoothT(k,2),color:c,transparent:true,opacity:o,side:T.BackSide,depthWrite:false,fog:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));m.material.map.wrapT=T.ClampToEdgeWrapping;m.position.y=h/2-.05;m.scale.set(GS,1,GS);m.renderOrder=1;m.onBeforeRender=function(){this.rotation.y=clock_t*.012*(r%2?1:-1)};return m}
const blob=(q,c,x,y,r)=>{q.fillStyle=c;for(const o of[-640,0,640]){q.beginPath();q.arc(x+o,y,r,0,7);q.fill()}},wrapD=(q,x,f)=>{for(const o of[-640,0,640]){q.save();q.translate(x+o,0);f();q.restore()}};
const NP_={
  stars(q,R,n,y){for(let i=0;i<n;i++){q.globalAlpha=.3+R()*.6;PAINT.ball(q,R()*SW_,R()*y,.3+R()*.5,'#fff4d8')}q.globalAlpha=1},
  moon(q,x,y,r,c,d){for(const[k,a]of[[2,.12],[1.46,.2]]){q.globalAlpha=a;PAINT.ball(q,x,y,r*k,c)}q.globalAlpha=1;PAINT.ball(q,x,y,r,c);for(const[a,b,s]of[[-.3,-.24,.15],[.3,.24,.21],[.23,-.4,.1],[-.36,.34,.09]])PAINT.ball(q,x+a*r,y+b*r,s*r,d)},
  lights(q,R,n,y,h,c='#ffd888',g='#ff9a40'){for(let i=0;i<n;i++){const x=R()*SW_,v=y+R()*h;q.globalAlpha=.25;PAINT.ball(q,x,v,2.2,g);q.globalAlpha=1;PAINT.ball(q,x,v,.8,c)}},
  win(q,x,y,w,h,c='#ffd070'){q.globalAlpha=.22;q.fillStyle='#ff9a40';q.fillRect(x-w,y-h*.4,w*3,h*1.8);q.globalAlpha=1;q.fillStyle=c;q.fillRect(x,y,w,h)}};
/* 地面：原本的圖案乘上夜裡的光（中間亮、外圈暗），所以每張圖的地面還是認得出來 */
function nightFloor(src,N,L){const[c,q]=cvs(N,N);q.imageSmoothingEnabled=true;q.drawImage(src,0,0,N,N);q.globalCompositeOperation='multiply';const g=q.createRadialGradient(N/2,N/2,0,N/2,N/2,N*.52);L.forEach(([p,k])=>g.addColorStop(p,k));q.fillStyle=g;q.fillRect(0,0,N,N);return c}

/* ---------- 小零件 ---------- */
const gm=c=>mat(c,0,4),glo=(m,c)=>{m.material=gm(c);m.userData.id=0;return m};
const polar=(a,d)=>[d*Math.cos(a),d*Math.sin(a)];
/* 燈籠串：在 n 段之間垂下來 */
function garland(g,H,n,r,y,cs,o={}){for(let i=0;i<n;i++){const a=i/n*6.2832+(o.a||0),b=a+6.2832/n,q=new T.Group(),P=[],pt=t=>{const k=1+.12*Math.sin(t*3.14);return[r*(Math.cos(a)*(1-t)+Math.cos(b)*t)*k,y-(o.sag||.8)*Math.sin(t*3.14),r*(Math.sin(a)*(1-t)+Math.sin(b)*t)*k]};for(let j=0;j<=6;j++){const[x,v,z]=pt(j/6);P.push([x,v+.25,-z])}q.add(deco(loft(P,[.014,.014],'#2a1c34',0,{n:4,sub:2})));
  const m=o.m||8;for(let j=1;j<=m;j++){const[x,v,z]=pt(j/(m+1)),c=cs[j%cs.length];if(o.flag){const f=cone(.2,.42,c,3);f.geometry.scale(1/GS,-1,.12);f.rotation.y=-(a+b)/2+1.571;q.add(at(f,x,v,z,0,-(a+b)/2+1.571,0));continue}const s=ball(o.s||.17,c);glo(s,c);s.geometry.scale(1/GS,1.25,1/GS);q.add(at(s,x,v,z),at(cyl(.05,.05,.05,'#2a1c34'),x,v+.22,z));H.push([x,v,z,o.h||'#ff8a3a',1.15])}g.push(q)}}
/* 火盆 */
function brazier(g,H,a,d,o={}){const q=new T.Group(),[x,z]=polar(a,d),h=o.h||1.1,y=o.y||0;q.add(at(cyl(.05,.13,h,'#1e1828'),0,h/2,0),at(lathe([[.1,h-.08],[.3,h+.02],[.36,h+.2],[.32,h+.2]],'#3a3048',0,{n:9}),0,0,0),glo(at(cyl(.3,.3,.05,'#ffb050'),0,h+.17,0),'#ffb050'));for(const[r,k,c]of[[.2,.62,'#ff7a2a'],[.12,.42,'#ffe07a']]){const f=loft([[0,h+.15,0],[.03,h+.15+k*.4,.02],[-.03,h+.15+k,0]],[r,r*.8,.01],c,0,{n:7});q.add(glo(f,c))}q.scale.set(1/GS,1,1/GS);q.position.set(x,y,z);g.push(q);H.push([x,y+h+.4,z,'#ff8030',2.9])}
/* 草叢、花 */
function tufts(g,R,n,cs,fl,r0=9.02,r1=9.4){for(let i=0;i<n;i++){const a=R()*6.283,d=r0+R()*(r1-r0),q=new T.Group(),[x,z]=polar(a,d),k=.7+R()*.7;for(let j=0;j<4;j++){const b=j*1.57+R(),l=.07+R()*.07,h=(.16+R()*.16)*k;q.add(loft([[0,0,0],[l*.5*Math.cos(b),h*.65,l*.5*Math.sin(b)],[l*1.3*Math.cos(b),h,l*1.3*Math.sin(b)]],[.022,.016,.002],cs[j%cs.length],0,{n:4,sub:1}))}if(fl&&i%3===0){const c=fl[i%fl.length],b=ball(.045,c);q.add(at(b,.03,.25*k,.02))}q.scale.set(1/GS,1,1/GS);q.position.set(x,0,z);g.push(q)}}
/* 沿著圍欄腳邊放一圈小燈 */
function edge(g,H,R,n,f,c,h,s,d=9.12){for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832+R()*.12,[x,z]=polar(a,d),q=f(i);q.scale.set(1/GS,1,1/GS);q.position.set(x,0,z);q.rotation.y=-a-1.571;g.push(q);H.push([x,h,z,c,s])}}
const G_=(...m)=>{const q=new T.Group();q.add(...m);return q};
const andon=c=>()=>G_(at(box(.26,.04,.26,'#2a1c30'),0,.03,0),glo(at(box(.2,.32,.2,c),0,.22,0),c),at(box(.26,.04,.26,'#2a1c30'),0,.4,0));

/* ---------- 六張地圖 ----------
   look 亮面、暗面、輪廓光；fc 遠處的夜色；fl 地面光線由內到外；tint 場外佈景的夜色；wx 環境粒子 [種類, 數量, 顏色] */
const NIGHT={
/* 夕照：祭典。橘燈籠、攤販、五重塔、煙火 */
s:{bg:'#0c1030',look:[[1.26,1.08,.86],[.30,.32,.62],[1.1,.62,.3]],th:{sun:'#ffd49a',amb:'#4a5496',cloth:'#5a4668',dot:'#ff9a48',flag:'#8a2440'},fcol:['#5c5478','#7a6884','#443e64'],fc:'#26356a',lift:[.012,.016,.045],gain:[1.05,1.02,1],crowd:'#8a80b0',dust:'#c8a0a0',
  wx:[['leaf',90,['#f090b0','#ffc0d0']],['fly',46,['#ffd070','#ffb050']],['ember',40,['#ff9a40','#ffd070']]],fw:1,mist:[15.5,2,'#6a5ab0',.35],
  sky(q,H_,R){const P=PAINT;P.grad(q,H_,[[0,'#0c1030'],[.4,'#1c2760'],[.72,'#3a3f86'],[.9,'#7a5490'],[1,'#c0707c']]);NP_.stars(q,R,150,72);NP_.moon(q,160,50,26,'#fff2cc','#f2dca8');for(const[x,y,w]of[[70,58,70],[250,64,80],[430,40,90],[580,60,70]])P.cloud(q,x,y,w,'#4a4a90','#2c3470');P.ridge(q,'#2a2f66',H_,92,[[2,8,1],[5,4,2.4]]);P.ridge(q,'#20244e',H_,103,[[3,5,4],[8,2,1]]);NP_.lights(q,R,120,101,18)},
  layers:[{r:24,h:8,y:-.6,p(q,R){const D='#1c1e46';for(let i=0;i<13;i++){const x=i*49+R()*16,n=i%6===2?4:1+R()*2|0;for(let j=0;j<=n;j++){const y=60-j*11,w=17-j*(n>3?2.6:3);wrapD(q,x,()=>{pth(q,D,[[-w,y-8],[-w*.6,y-10,-w*.5,y-14],[w*.5,y-14],[w*.6,y-10,w,y-8]]);q.fillStyle=D;q.fillRect(-w*.6,y-9,w*1.2,11);q.fillStyle=j%2?'#ffb050':'#ffd070';for(let k=-1;k<2;k++)q.fillRect(k*w*.36-1.5,y-6,3,5)})}}q.fillStyle=D;q.fillRect(0,58,640,8)}},
    {r:18.5,h:5.4,y:-.4,p(q,R){for(let i=0;i<26;i++){const x=i*24.6+R()*8,y=28+R()*12,s=.8+R()*.6;q.fillStyle='#17183a';for(const o of[-640,0,640])q.fillRect(x+o-1.2,y,2.4,40);for(const[a,b,r]of[[0,0,10],[-9,5,7],[9,5,7]])blob(q,'#2c2456',x+a*s,y+b*s,r*s);blob(q,'#5a3468',x+2,y-3,5*s)}q.fillStyle='#17183a';q.fillRect(0,56,640,10)}}],
  floor(q,N,R,C_){q.globalAlpha=1;const S=N/30;for(let y=0;y<30;y++)for(let x=-1;x<31;x++){const o=(y%2)*S*.5;q.fillStyle=[C_[0],'#625a80','#575074'][R()*3|0];q.fillRect(x*S+o+N*.0012,y*S+N*.0012,S-N*.0024,S-N*.0024)}const g=q.createRadialGradient(N/2,N/2,0,N/2,N/2,N*.5);for(const[p,c]of[[0,'rgba(255,196,120,.62)'],[.45,'rgba(240,150,96,.42)'],[.8,'rgba(150,80,100,.16)'],[1,'rgba(40,36,90,.35)']])g.addColorStop(p,c);q.fillStyle=g;q.fillRect(0,0,N,N);
    const ln=(r,w,c,a)=>{q.globalAlpha=a;q.strokeStyle=c;q.lineWidth=N*w;q.beginPath();q.arc(N/2,N/2,N*r,0,7);q.stroke()};ln(.43,.006,'#ffd890',.55);ln(.2,.004,'#6a3a50',.6);ln(.19,.0015,'#6a3a50',.6);
    for(let i=0;i<200;i++){const a=R()*6.28,d=N*(.5-.2*R()*R()),s=N*.0034;q.globalAlpha=.75;q.save();q.translate(N/2+d*Math.cos(a),N/2+d*Math.sin(a));q.rotate(R()*6);pth(q,['#f090b0','#ffc0d0','#c86a90'][i%3],[[-s,0],[0,-s,s,0],[0,s*.8,-s,0]]);q.restore()}q.globalAlpha=1},
  extra(g,R,H){garland(g,H,6,9.6,3.7,['#ffd070','#ff8038']);
    for(let i=0;i<9;i++){const a=i*.698+.35,d=13.8+R()*1.6,q=new T.Group();q.add(loft([[0,0,0],[.1,1.2,.05],[-.1,2.6,0]],[.24,.15,.08],'#2c1c38',0,{n:7}));[[0,3.2,0,1],[-1,2.9,.2,.75],[1.05,3,-.1,.8],[.3,3.8,.2,.7]].forEach(([X,Y,F,r],j)=>{const b=ball(r,j%2?'#a04a78':'#8a3c70');b.geometry.scale(1,.72,1);b.userData.id=.3;const c=ball(r*.55,'#d87a90');c.geometry.scale(1,.6,1);c.userData.id=.3;q.add(at(b,X,Y,F),at(c,X-.1,Y-r*.3,F+.2))});q.position.set(d*Math.cos(a),0,d*Math.sin(a));q.rotation.y=R()*6;g.push(q)}
    for(let i=0;i<8;i++){const a=i*.785+.7,q=new T.Group(),c=i%2?'#c23a3a':'#2c5a9a',[x,z]=polar(a,12.5);q.add(at(box(1.9,.9,.8,'#4a3048'),0,.9,0),glo(at(box(1.7,.7,.1,'#ffd890'),0,1.75,-.3),'#ffd890'),at(box(2.2,.12,1.2,c),0,2.3,0,.18),...[0,1,2,3,4].map(j=>at(box(.4,.32,.04,j%2?'#f2e4cc':c),(j-2)*.42,2.05,.55)));q.position.set(x,.1,z);q.rotation.y=-a-1.571;g.push(q);H.push([x*.95,1.9,z*.95,'#ff9a48',2.4])}
    edge(g,H,R,12,andon('#ffc070'),'#ff8a3a',.24,1.3);tufts(g,R,46,['#3e5a5c','#4f6e64'],['#ff8a9a','#ffd8a0'])}},
/* 城堡：藍色月光、金色窗火、紅藍旗串 */
k:{bg:'#0a1734',look:[[1.24,1.14,.98],[.46,.52,.80],[1.05,.82,.42]],th:{sun:'#ffe2b0',amb:'#48609c',cloth:'#3a4c78',dot:'#f0c14b',flag:'#a02a3a'},fc:'#1c3668',lift:[.008,.018,.045],gain:[1.02,1.03,1.03],crowd:'#8290b8',dust:'#a8b4cc',
  fl:[[0,'#ffe8c8'],[.5,'#f0ccb0'],[.82,'#9c98c4'],[1,'#6472ac']],tint:'#7c8cc4',wx:[['ember',84,['#ffb050','#ffe08a']],['mote',50,['#b8ccf0','#8aa4d8']]],mist:[15.5,2.2,'#5a7ac0',.36],
  sky(q,H_,R){const P=PAINT;P.grad(q,H_,[[0,'#0a1734'],[.45,'#17336a'],[.8,'#3464a0'],[1,'#7aa4c4']]);NP_.stars(q,R,170,76);NP_.moon(q,160,42,20,'#eef4ff','#ccdaf0');for(const[x,y,w]of[[90,46,70],[215,56,80],[400,30,80],[560,50,90]])P.cloud(q,x,y,w,'#38609c','#1f3f78');P.ridge(q,'#1f3c70',H_,90,[[3,6,1],[7,3,2]]);
    const W='#1c2e58',L_='#3a5c98',tw=(x,w,y,rf)=>{q.fillStyle=W;q.fillRect(x-w/2,y,w,H_);q.fillStyle=L_;q.fillRect(x-w/2,y,w*.1,H_);if(rf){pth(q,'#27427e',[[x-w*.68,y],[x,y-w*1.4],[x+w*.68,y]]);pth(q,'#4a74b8',[[x-w*.68,y],[x,y-w*1.4],[x-w*.3,y]]);q.fillStyle=W;q.fillRect(x-.5,y-w*1.4-9,1,10);pth(q,'#d83a48',[[x+.5,y-w*1.4-9],[x+10,y-w*1.4-6.5],[x+.5,y-w*1.4-4]])}else{q.fillStyle=W;for(let i=0;i<5;i++)q.fillRect(x-w*.58+i*w*.25,y-5,w*.16,6);q.fillRect(x-w*.58,y,w*1.16,3)}for(let j=0;j<4;j++)for(const s of w>40?[-.3,0,.3]:[0])if(R()<.8)NP_.win(q,x+s*w-1.3,y+10+j*13,2.6,5)};
    tw(262,24,62,1);tw(378,24,62,1);tw(292,22,48,1);tw(348,22,48,1);tw(320,46,34);tw(320,18,18,1);q.fillStyle=W;q.fillRect(236,84,168,H_);for(let i=0;i<22;i++)q.fillRect(236+i*7.8,79,4.4,6);tw(60,26,72,1);tw(560,26,72,1);tw(480,30,80);tw(130,28,82);q.fillStyle='#182850';q.fillRect(0,104,SW_,H_);NP_.lights(q,R,110,104,18)},
  layers:[{r:24,h:6,y:-.6,p(q,R){const D='#14224a';for(let i=0;i<24;i++){const x=i*26.7+R()*8,w=9+R()*5,y=34+R()*12;wrapD(q,x,()=>{pth(q,D,[[-w,64],[-w,y],[0,y-w*1.1],[w,y],[w,64]]);q.fillStyle=i%2?'#ffc860':'#ffb050';q.fillRect(-4.5,y+3,3,4.5);q.fillRect(2,y+3,3,4.5)})}q.fillStyle=D;q.fillRect(0,56,640,10)}}],
  extra(g,R,H){garland(g,H,8,9.7,3.9,['#c8323e','#f0c14b','#2f5cb0','#f0e6d0'],{flag:1,m:7,sag:.6});for(let i=0;i<8;i++)brazier(g,H,i*.785+.39,11.6,{h:2.1,y:.2});
    edge(g,H,R,14,i=>G_(...[[0,0,.26],[.13,.06,.17],[-.11,.09,.12]].flatMap(([x,z,h])=>[at(cyl(.045,.05,h,'#e8dcc4'),x,h/2,z),glo(at(ball(.035,'#ffd070'),x,h+.05,z),'#ffd070')]),at(cyl(.24,.27,.05,'#4a567c'),0,.02,0)),'#ffa850',.3,1.15);tufts(g,R,34,['#3a5a78','#4c6e80'],['#d8e4ff','#8ab0f0'])}},
/* 峽灣：極光、火把、發光符石 */
v:{bg:'#061226',look:[[1.14,1.14,1.04],[.42,.54,.76],[.45,1.15,.85]],th:{sun:'#ffeccc',amb:'#3c6494',cloth:'#2a4a66',dot:'#58e0b0',flag:'#1f6a74'},fc:'#123a5c',lift:[.004,.022,.04],gain:[1,1.04,1.03],crowd:'#7c90b4',dust:'#d0e4f4',
  fl:[[0,'#ffdcae'],[.4,'#d8b8a4'],[.8,'#6c90b0'],[1,'#48709c']],tint:'#8aa4cc',wx:[['snow',130,['#e8f6ff','#b8dcf0']],['ember',60,['#ff9a40','#ffd070']]],mist:[15.5,2.2,'#4aa0a8',.34],skyKeep:1,
  after(q,H_,R){NP_.lights(q,R,70,106,12,'#ffd890');q.globalAlpha=.5;for(let i=0;i<60;i++){q.fillStyle=i%2?'#ffb060':'#7af0c0';q.fillRect(R()*SW_,115+R()*6,.8,2+R()*3)}q.globalAlpha=1},
  extra(g,R,H){for(let i=0;i<8;i++)brazier(g,H,i*.785+.2,11.7,{h:2,y:.2});for(let i=0;i<6;i++){const[x,z]=polar(i*1.047+.75,11.9);H.push([x*.98,1.2,z*.98,'#40f0b0',2])}
    garland(g,H,8,9.7,3.7,['#8af0c8','#ffd070'],{m:4,sag:.55,s:.13,h:'#58e0a0'});
    edge(g,H,R,12,i=>G_(at(loft([[0,-.05,0],[.02,.24,0],[0,.46,0]],[.17,.15,.05],'#44587c',0,{n:7,h:.5}),0,0,0),glo(at(box(.03,.2,.02,'#7affd0'),0,.24,.1),'#7affd0'),glo(at(box(.1,.03,.02,'#7affd0'),.02,.28,.1,0,0,.6),'#7affd0')),'#38e8a8',.26,1.2);tufts(g,R,30,['#5a7c90','#7ca0b0'],['#e8f8ff'])}},
/* 竹林：翠綠、螢火蟲、天燈、低低的大月亮 */
j:{bg:'#04201f',H:130,look:[[1.18,1.14,.86],[.32,.46,.50],[.85,1.1,.42]],sun:'#ffe8b0',si:2.1,gnd:'#2c5a58',fc:'#0f4a48',lift:[.004,.026,.026],gain:[1.02,1.04,.99],crowd:'#7ea09c',dust:'#a8b878',
  fl:[[0,'#ffe2a8'],[.42,'#dcbc8c'],[.8,'#6c9484'],[1,'#3c6c68']],tint:'#6c9c98',wx:[['fly',130,['#d8ff70','#a8f060']],['leaf',56,['#a8c860','#d8c050']]],sl:34,mist:[14.5,2.4,'#58a890',.34],
  sky(q,H_,R){const P=PAINT;P.grad(q,H_,[[0,'#04201f'],[.4,'#0c4442'],[.75,'#2a7a68'],[1,'#8ab880']]);NP_.stars(q,R,110,60);NP_.moon(q,160,66,38,'#fff6c8','#e8dca0');P.ridge(q,'#1c6258',H_,92,[[2,8,1],[5,4,3]]);P.ridge(q,'#124842',H_,103,[[3,6,2],[8,2,1]]);
    for(const[c,n,b]of[['#1a5a50',90,30],['#0e3e3a',70,12],['#082c2a',50,0]])for(let i=0;i<n;i++){const x=R()*SW_;if(Math.abs(x-160)<34&&i%4)continue;const y=b*R(),w=.7+R()*1.2;q.fillStyle=c;q.fillRect(x,y,w,H_);for(let k=0;k<6;k++){const u=y+R()*60,s=R()<.5?-1:1;pth(q,c,[[x,u],[x+s*5,u+1],[x+s*9,u+5],[x+s*4,u+3]])}}
    for(let i=0;i<26;i++){const x=R()*SW_,y=14+R()*62,s=1+R()*1.3;q.globalAlpha=.2;P.ball(q,x,y,s*3.4,'#ff9a40');q.globalAlpha=1;pth(q,'#ffc870',[[x-s,y-s*1.4],[x+s,y-s*1.4],[x+s*.75,y+s],[x-s*.75,y+s]])}},
  extra(g,R,H){for(let i=0;i<8;i++){const[x,z]=polar(i*.785+.39,9.5);H.push([x,2.35,z,i%2?'#ff8a3a':'#ff6a3a',2.2])}garland(g,H,8,9.5,3.0,['#ff7a48','#ffc870'],{m:4,sag:.5,s:.14,a:.39});for(const a of[1.5708,-1.5708]){const[x,z]=polar(a,10);H.push([x,3.6,z,'#ff6a3a',3])}
    edge(g,H,R,12,i=>G_(at(cyl(.09,.1,.4,'#7a9a48'),0,.2,0),at(cyl(.1,.1,.03,'#a8c868'),0,.4,0),glo(at(cyl(.07,.07,.05,'#ffe890'),0,.41,0),'#ffe890'),at(cyl(.06,.07,.26,'#6a8a40'),.17,.13,.04),glo(at(cyl(.045,.045,.05,'#ffe890'),.17,.27,.04),'#ffe890')),'#d8d050',.4,1.2);tufts(g,R,90,['#3c7a4c','#5a9a50','#2c6248'],['#f8f0a0','#ff9a80'])}},
/* 雪嶺：紫色雪夜、雪燈籠、山上的寺院燈火 */
n:{bg:'#120f34',H:130,look:[[1.14,1.08,1.08],[.48,.46,.78],[.95,.85,1.35]],sun:'#ffe4cc',si:1.7,gnd:'#5058a0',fc:'#3a3c80',lift:[.016,.012,.045],gain:[1.02,1.01,1.03],crowd:'#8a86bc',dust:'#f0f0ff',
  fl:[[0,'#f4cca4'],[.42,'#d0a8a8'],[.8,'#8080b8'],[1,'#5c62a8']],tint:'#7a7cc0',wx:[['snow',250,['#ffffff','#d0d4ff']],['ember',36,['#ff9a50','#ffd080']]],mist:[15.5,2.4,'#8a86d8',.36],
  sky(q,H_,R){const P=PAINT;P.grad(q,H_,[[0,'#120f34'],[.42,'#2c2a6c'],[.75,'#6a5ea8'],[1,'#d0a0b8']]);NP_.stars(q,R,190,74);NP_.moon(q,160,40,17,'#fff4f4','#dcd0e4');P.peaks(q,'#3a3a80','#5a5ca8','#d8d8ff',H_,102,R,9,58);P.peaks(q,'#2a2a64','#40428a','#b4b8f0',H_,112,R,13,34);
    // 寺院和上山的燈
    const X=330,D='#1c1a48';pth(q,'#2e2e6c',[[X-90,H_],[X-30,72],[X+24,66],[X+90,H_]]);for(let i=0;i<3;i++){const y=72-i*10,w=20-i*4.5;pth(q,D,[[X-w,y-5],[X-w*.6,y-7,X-w*.5,y-11],[X+w*.5,y-11],[X+w*.6,y-7,X+w,y-5]]);pth(q,'#e0e0ff',[[X-w,y-5],[X-w*.6,y-7.6,X-w*.5,y-11],[X+w*.5,y-11],[X+w*.6,y-7.6,X+w,y-5],[X,y-8]]);q.fillStyle=D;q.fillRect(X-w*.6,y-5,w*1.2,7);for(const s of[-.4,0,.4])NP_.win(q,X+s*w-1,y-3.4,2,3.6)}
    for(let i=0;i<26;i++){const t=i/25,x=X-6+26*Math.sin(t*9)*t,y=76+t*46;q.globalAlpha=.3;P.ball(q,x,y,2.4,'#ff9a50');q.globalAlpha=1;P.ball(q,x,y,.9,'#ffe0a0')}
    for(let i=0;i<34;i++)P.pine(q,R()*SW_,122,14+R()*16,'#1c1c4c');NP_.lights(q,R,60,112,12)},
  layers:[{r:25,h:6,y:-.6,p(q,R){const D='#1a1a48';for(let i=0;i<12;i++){const x=i*53+R()*14,w=15+R()*6,y=42+R()*6;wrapD(q,x,()=>{pth(q,D,[[-w,64],[-w,y],[0,y-13],[w,y],[w,64]]);pth(q,'#c8ccf8',[[-w-3,y+2],[0,y-15],[w+3,y+2],[w,y+3],[0,y-10],[-w,y+3]]);q.fillStyle='#ffc060';q.fillRect(-6,y+5,4,5);q.fillRect(3,y+5,4,5)})}q.fillStyle=D;q.fillRect(0,57,640,8)}}],
  extra(g,R,H){for(let i=0;i<4;i++){const[x,z]=polar(i*1.571+.5,9);H.push([x,1.5,z,'#ff8030',3.2])}garland(g,H,6,9.95,3.6,['#ffc070','#c8a0ff'],{m:6,sag:.6,s:.14,a:.12,h:'#e08a70'});
    edge(g,H,R,14,i=>{const b=ball(.26,'#eef2ff');b.geometry.scale(1,.9,1);return G_(at(b,0,.12,0),glo(at(ball(.12,'#ffc060'),0,.13,.17),'#ffc060'),at(ball(.09,'#ffffff'),0,.37,0))},'#ff9a48',.16,1.25)}},
/* 競技場：暗紅、整圈火盆、冒火的火山 */
r:{bg:'#160a22',H:232,look:[[1.26,1.06,.86],[.52,.38,.58],[1.35,.5,.28]],sun:'#ffd098',si:2.2,gnd:'#5c3a58',fc:'#4a2038',lift:[.02,.008,.028],gain:[1.05,1,.98],crowd:'#a08298',dust:'#d8a878',
  fl:[[0,'#f0dcd0'],[.42,'#d0a8a8'],[.8,'#946c88'],[1,'#684c74']],tint:'#94688a',wx:[['ember',150,['#ff7a30','#ffc860']],['mote',40,['#e8b080','#c89080']]],mist:[15,1.6,'#a04a50',.22],
  sky(q,H_,R){const P=PAINT;P.grad(q,H_,[[0,'#160a22'],[.3,'#3a1438'],[.55,'#7a2844'],[.8,'#d05a40'],[1,'#ff9a50']]);NP_.stars(q,R,170,90);NP_.moon(q,160,58,19,'#ffd8b0','#eab088');for(const[x,y,w]of[[80,70,80],[230,86,70],[540,66,90],[600,96,60]])P.cloud(q,x,y,w,'#6a2848','#40183c');
    // 火山：山口發光、岩漿往下流、煙往旁邊飄
    const X=380,Y=92;for(let i=0;i<9;i++){q.globalAlpha=.5;P.cloud(q,X+8+i*13,Y-10-i*5.4,14+i*5,i<3?'#a8404a':'#5a2444','#36143a')}q.globalAlpha=.25;P.ball(q,X,Y,34,'#ff6a30');q.globalAlpha=.4;P.ball(q,X,Y,18,'#ff8a3a');q.globalAlpha=1;pth(q,'#2c1230',[[X-130,H_],[X-70,150],[X-13,Y],[X+13,Y],[X+66,148],[X+130,H_]]);pth(q,'#4a1c3c',[[X-130,H_],[X-70,150],[X-13,Y],[X-4,Y],[X-30,150],[X-50,H_]]);q.fillStyle='#ffc060';q.fillRect(X-12,Y-1,24,2.4);for(const s of[[-3,-14,-6,-22],[4,10,20,16],[0,2,-3,6]])for(const[w,c]of[[4,'#d8402c'],[1.8,'#ffb050']]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(X+s[0],Y);q.bezierCurveTo(X+s[1],Y+24,X+s[2],Y+40,X+s[3],Y+66);q.stroke()}P.ridge(q,'#24102c',H_,158,[[3,5,1],[7,3,2]])},
  extra(g,R,H){for(let i=0;i<16;i++)brazier(g,H,i*.3927+.2,10,{h:.7,y:1.8});garland(g,H,10,18,11.6,['#ffb050','#ff7a38'],{m:5,sag:.9,s:.22});for(let i=0;i<20;i++){const[x,z]=polar(i*.314+.08,18.2);H.push([x,8.2,z,'#ff7030',4.2])}
    edge(g,H,R,12,i=>i%2?G_(at(lathe([[.07,0],[.16,.14],[.17,.26],[.08,.4],[.1,.46]],'#b86a48',0,{n:9}),0,0,0),at(lathe([[.172,.2],[.175,.25]],'#3a2030',0,{n:9}),0,0,0)):G_(at(lathe([[.08,0],[.06,.12],[.22,.2],[.2,.24]],'#8a5a3c',0,{n:9}),0,0,0),glo(at(cone(.12,.26,'#ffb050',7),0,.34,0),'#ffb050')),'#ff7a30',.3,1.3);tufts(g,R,30,['#8a7048','#a88858'],null)}}};
const LAMPC={s:'#ffa050',j:'#ffb860'};

/* ---------- 套到場景 ---------- */
for(const k of['s','k','v']){const S=NIGHT[k],sk0=SKY[k],fl0=FLOOR[k],f0=FCOL[k];LOOK[k]=S.look;TH[k]={...TH[k],...S.th};SKY[k]=S.skyKeep?(q,H_,R)=>{sk0(q,H_,R);S.after(q,H_,R)}:S.sky;
  if(S.floor){FLOOR[k]=S.floor;FCOL[k]=S.fcol;EXTRA[k]=()=>{}}else{FCOL[k]=f0.map(c=>'#'+C(c).multiply(C(S.fl[3][1])).getHexString());FLOOR[k]=(q,N,R)=>{fill(q,f0[0],0,0,N,N);fl0(q,N,R,f0);const c=nightFloor(q.canvas,N,S.fl);q.globalAlpha=1;q.drawImage(c,0,0)}}}
let NT=null;
function dress(k,P,S){const R=rndS(k.charCodeAt(0)*577+3),H=[];
  // 場外佈景染成夜色；障礙物和人物不染
  if(P.back){for(const m of P.back.children.slice()){if(!m.isMesh)continue;const g=m.geometry.parameters||{};if(g.radiusTop===26){P.back.remove(m);m.material.map&&m.material.map.dispose();m.geometry.dispose();continue}if(m.isInstancedMesh)continue;
    if(m.geometry.type==='PlaneGeometry'){if(m.material.map){const t=smoothT(nightFloor(m.material.map.image,1536,S.fl));t.wrapS=t.wrapT=T.ClampToEdgeWrapping;m.material.map.dispose();m.material.map=t}else m.material.color.multiply(C(S.fl[3][1]));m.material.needsUpdate=true}}
    // 染的是複製出來的材質：原本的那份人物、武器、障礙物也在用
    {const Q=new Map();const v=new T.Vector3(),out=m=>{const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();m.updateWorldMatrix(true,false);v.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld);return Math.hypot(v.x,v.z)>10.5||g.boundingSphere.radius>9};P.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.geometry.type==='PlaneGeometry'||!m.material.color||m.material.transparent||!m.material.vertexColors||!out(m))return;let q=Q.get(m.material);if(!q){q=m.material.clone();if(m.material.onBeforeCompile===celPatch){q.onBeforeCompile=celPatch;q.customProgramCacheKey=()=>'cel4'}q.color.set(S.tint);Q.set(m.material,q)}m.material=q})}}
  else if(S.tint)P.traverse(m=>{if(m.isMesh&&m.geometry.big&&!m.isInstancedMesh){m.material=m.material.clone();m.material.onBeforeCompile=celPatch;m.material.customProgramCacheKey=()=>'cel4';m.material.color.set(S.tint)}});
  P.traverse(m=>{if(m.isInstancedMesh){m.material.color.set(S.crowd)}});
  if(S.H){const[c,q]=cvs(4096,Math.round(S.H*6.4));q.scale(6.4,6.4);S.sky(q,S.H,R);const h=26*Math.PI*S.H/640,m=new T.Mesh(new T.CylinderGeometry(26,26,h,48,1,true),new T.MeshBasicMaterial({map:S.flat?(o=>{o.repeat.set(-2,1);o.generateMipmaps=false;o.minFilter=T.NearestFilter;return o})(pixT(chunk(c,1024,S.cool))):smoothT(c,-2),side:T.BackSide,fog:false,depthWrite:false}));m.material.map.wrapT=T.ClampToEdgeWrapping;m.position.y=(h/2-.6)*GS;m.scale.setScalar(GS);m.renderOrder=-9;P.add(m)}
  const g=[];S.extra(g,R,H);const X=new T.Group();for(const q of g){q.updateMatrix();for(const m of q.children.slice()){m.updateMatrix();m.applyMatrix4(q.matrix);X.add(m)}}bake(X);for(const m of X.children){m.castShadow=false;m.geometry.big=1}X.scale.set(GS,1,GS);P.add(X);
  if(P.fires)for(const f of P.fires){f.updateWorldMatrix(true,false);const p=new T.Vector3().setFromMatrixPosition(f.matrixWorld);if(!S.H)H.push([p.x/GS,p.y,p.z/GS,'#ff8030',3])}
  P.add(halos(H));P.lampPos=H.filter(q=>q[1]<3&&q[4]>1.2);for(const l of S.layers||[])P.add(layer(l,R));P.add(mist(...S.mist));
  for(const s of P.solid||[])if(s.q.t==='lan')lampOn(s.m,1.2,LAMPC[k]||'#ffa050',1.9)}
const set1=setTheme;setTheme=function(k){if(theme===k)return;set1(k);const S=NIGHT[k];if(!S)return;if(MAP.has(k)){sun.color.set(S.sun);sun.intensity=S.si;hemi.groundColor.set(S.gnd);hemi.color.set('#a8b0e0');CU.uLit.value.setRGB(...S.look[0]);CU.uShade.value.setRGB(...S.look[1]);CU.uRim.value.setRGB(...S.look[2]);const w=MAP.wx(k);w.dust=S.dust}else if(sky){sun.intensity=2.3;hemi.intensity=1.55;hemi.color.set('#ece4f4');sky.material.depthWrite=false;sky.renderOrder=-9}
  PU.fC.value.copy(lin(S.fc));PU.lift.value.set(...S.lift);PU.gain.value.set(...S.gain);scene3.fog.near=60;scene3.fog.far=200;scene3.background=C(S.bg);sun.position.set(-6,8,-4);if(!props.nt){props.nt=1;dress(k,props,S)}NT=S;amb_(S)};

/* ---------- 環境粒子 ----------
   fly 螢火蟲（會一明一滅）、ember 火星（從燈火往上飄）、snow 雪、leaf 花瓣和葉子、mote 浮塵。
   靠近鏡頭、貼著人物的會先藏起來，不擋出招方向和紫色警告；自動降畫質時數量跟著減少。 */
const AN=300,am=[],SLN=40,FWN=110;let AM=null,SL=null,FW=null;const Q_=()=>SET.auto?[1,.7,.42,.22][Math.min(3,ql|0)]:1;
const ptsM=(n,size,map,bl)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3).fill(-50),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));let m=new T.PointsMaterial({size,vertexColors:true,sizeAttenuation:true,fog:false,depthWrite:false});if(map){m.map=map;GLOWM(m)}const p=new T.Points(g,m);p.frustumCulled=false;p.renderOrder=4;scene3.add(p);return p};
function amb_(S){if(!AM){AM=ptsM(AN,.055);SL=ptsM(SLN,1.5,glowT());FW=ptsM(FWN,.62,glowT());SL.d=[];FW.d=[];for(let i=0;i<SLN;i++){const a=rnd(0,6.28),r=rnd(15,27)*GS;SL.d.push({x:r*Math.cos(a),z:r*Math.sin(a),y:rnd(3,15),v:rnd(.18,.4),s:rnd(0,6)});SL.geometry.attributes.color.setXYZ(i,1,.5,.16)}FW.t=2;WT.visible=false}
  am.length=0;for(const[t,n,c]of S.wx)for(let i=0;i<n&&am.length<AN;i++){const q={t,c:C(c[i%c.length]).clone(),s:rnd(0,6.28),x:rnd(-9,9),z:rnd(-9,9),y:rnd(0,6),k:rnd(.6,1.4),r:(i*.618)%1};if(t==='fly')q.y=rnd(.2,2.4);am.push(q)}SL.visible=!!S.sl;FW.visible=!!S.fw;FW.geometry.attributes.position.array.fill(-50);FW.geometry.attributes.position.needsUpdate=true}
const spawnE=q=>{const L=props.lampPos;if(L&&L.length){const l=L[Math.random()*L.length|0];q.x=l[0]*GS+rnd(-.2,.2);q.z=l[2]*GS+rnd(-.2,.2);q.y=l[1];q.l=rnd(1,3.4)*q.k}else q.l=1};
function stepAmb(dt,cm){if(!AM||!NT)return;PU.dof.value=NT.flat||SET.auto&&(ql|0)>=1?0:1;const P=AM.geometry.attributes.position,K=AM.geometry.attributes.color,n=Q_(),wr=(v,c)=>((v-c+9)%18+18)%18-9+c,B_=[];for(const o of rigs.values())B_.push(o.root.position);
  const dx=cm.tx-cm.x,dz=cm.ty-cm.y,dl=Math.hypot(dx,dz)||1;
  for(let i=0;i<AN;i++){const q=am[i];if(!q||q.r>n){P.setXYZ(i,0,-50,0);continue}q.s+=dt;let b=1,h=0;
    if(q.t==='fly'){q.x+=Math.sin(q.s*.7*q.k+i)*.5*dt;q.z+=Math.cos(q.s*.55*q.k+i*2)*.5*dt;q.y=clamp(q.y+Math.sin(q.s*1.1+i)*.25*dt,.15,2.6);b=Math.max(0,Math.sin(q.s*1.5*q.k+i*1.7));b=b*b*1.5;if(b<.12)h=1}
    else if(q.t==='ember'){q.l=(q.l??-1)-dt;if(q.l<=0)spawnE(q);q.y+=(.55+.5*q.k)*dt;q.x+=Math.sin(q.s*2.3+i)*.35*dt;q.z+=Math.cos(q.s*1.9+i)*.35*dt;b=Math.min(1.3,q.l)*(.8+.4*Math.sin(q.s*19+i))}
    else if(q.t==='snow'){q.x+=(.45+.3*Math.sin(q.s))*dt;q.z+=.3*Math.cos(q.s*.7)*dt;q.y-=.75*q.k*dt}
    else if(q.t==='leaf'){q.x+=(.35+.7*Math.sin(q.s*1.4+i))*dt;q.z+=.6*Math.cos(q.s*1.1+i)*dt;q.y-=(.38+.22*Math.sin(q.s*2.8+i))*q.k*dt;b=.75+.35*Math.sin(q.s*3+i)}
    else{q.x+=.12*Math.sin(q.s*.4+i)*dt;q.z+=.12*Math.cos(q.s*.3+i)*dt;q.y+=.06*Math.sin(q.s*.5+i)*dt;b=.5+.3*Math.sin(q.s+i)}
    if(q.t!=='ember'){q.x=wr(q.x,cm.tx);q.z=wr(q.z,cm.ty);if(q.y<0)q.y=6}
    // 鏡頭到目標之間的視線留空
    const ex=q.x-cm.x,ez=q.z-cm.y,al=(ex*dx+ez*dz)/dl;if(al<dl+.6&&al>-1&&Math.abs(ex*dz-ez*dx)/dl<.55+.12*Math.max(0,al)&&al<dl+.6)h=1;if(ex*ex+ez*ez<2.6)h=1;if(!h)for(const o of B_){const a=q.x-o.x,c=q.z-o.z;if(a*a+c*c<.9&&q.y<2.3){h=1;break}}
    P.setXYZ(i,q.x,h?-50:q.y,q.z);K.setXYZ(i,q.c.r*b,q.c.g*b,q.c.b*b)}P.needsUpdate=K.needsUpdate=true;
  // 天燈
  if(SL.visible){const p=SL.geometry.attributes.position;SL.d.forEach((q,i)=>{q.y+=q.v*dt;q.s+=dt;if(q.y>17)q.y=2;p.setXYZ(i,i/SLN<n?q.x+Math.sin(q.s*.3)*.8:0,i/SLN<n?q.y:-50,q.z)});p.needsUpdate=true}
  // 煙火：很遠、不會閃到場內
  if(FW.visible){const p=FW.geometry.attributes.position,c=FW.geometry.attributes.color;FW.t-=dt;if(FW.t<=0&&n>.3){FW.t=rnd(3.5,7);const a=rnd(0,6.28),r=23*GS,x=r*Math.cos(a),z=r*Math.sin(a),y=rnd(9,13),k=pick([['#ffd070','#ff8a3a'],['#7ae0ff','#e8f8ff'],['#ff8a9a','#ffd8a0'],['#a0f0a0','#fff0a0']]);FW.l=2;for(let i=0;i<FWN;i++){const u=Math.acos(1-2*(i+.5)/FWN),w=i*2.4,v=(i%3?3.4:2);FW.d[i]={x,y,z,vx:v*Math.sin(u)*Math.cos(w),vy:v*Math.cos(u),vz:v*Math.sin(u)*Math.sin(w),c:C(k[i%3?0:1]).clone()}}}
    if(FW.l>0){FW.l-=dt;const b=Math.min(1,FW.l/1.2)*(FW.l<.7?.6+.6*Math.random():1),e=Math.exp(-1.6*dt);FW.d.forEach((q,i)=>{q.vx*=e;q.vy=q.vy*e-.9*dt;q.vz*=e;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;p.setXYZ(i,q.x,FW.l>0?q.y:-50,q.z);c.setXYZ(i,q.c.r*b,q.c.g*b,q.c.b*b)});p.needsUpdate=c.needsUpdate=true}}}
const fx1=stepFx;stepFx=function(dt,cm){fx1(dt,cm);stepAmb(dt,cm);steps(dt)};

/* ---------- 刀劍火花、腳步揚塵 ---------- */
/* 火花拉成短線，加一圈很短的暖光；紫色只留給不能擋的提醒 */
spark=function(q,n,k=1){if(!ok)return;const m=Math.ceil(n*(Q_()<.5?.6:1));for(let i=0;i<m;i++){const v=rv(rnd(1.6,5.6)*k),c=pick(['#ffffff','#fff0a0','#ffb03a','#ff7a3a']),l=rnd(.16,.46)*k;put(q.x,q.u,q.y,v,c,l);if(i%2===0&&Q_()>.5)put(q.x-v[0]*.014,q.u-v[1]*.014,q.y-v[2]*.014,v,'#ff8a3a',l*.8)}star3(q,.55*k+.2,.13*k);
  const f=new T.Sprite(GLOWM(new T.SpriteMaterial({map:glowT(),color:'#ffb050'})));f.position.set(q.x,q.u,q.y);scene3.add(f);flashes.push({m:f,s:Math.min(1.7,.7+n*.035),l:.16,t:0})};
function steps(dt){if(dt<=0||Q_()<.4)return;const c=NT&&NT.dust||'#ccc';for(const o of rigs.values()){if(!o.root.visible||o.fall>.1)continue;const v=o.sp||0;o.sd_=(o.sd_||0)+v*dt;if(v<2.4){o.sd_=Math.min(o.sd_,.6);continue}if(o.sd_>(o.beast?.75:.95)){o.sd_=0;const p=o.root.position;if(p.y>.12)continue;const n=v>5?4:2,fx_=p.x-(o.lx_??p.x),fz=p.z-(o.lz_??p.z),l=Math.hypot(fx_,fz)||1;for(let i=0;i<n;i++)put(p.x+rnd(-.14,.14),.05,p.z+rnd(-.14,.14),[-fx_/l*rnd(.3,1.1)+rnd(-.3,.3),rnd(.4,1.1),-fz/l*rnd(.3,1.1)+rnd(-.3,.3)],c,rnd(.22,.42),3)}o.lx_=o.root.position.x;o.lz_=o.root.position.z}}
