/* ================= 場景的像素貼圖與光影 =================
   接在 scene-night.js 後面。每張地圖一筆 PIX[代號]：地面、圍牆、光束。只換外觀，不碰場地大小、障礙物、機關。
   地面、圍牆、天空都是低解析的像素畫（一格約 2.5～4 公分），明暗先畫在貼圖上，兩個色階之間用網點。 */
const bay4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),hs=(a,b)=>{let s=Math.imul((a*4)|0,374761393)+Math.imul((b*4)|0,668265263)|0;s=Math.imul(s^s>>>13,1274126177);s=Math.imul(s^s>>>15,1103515245);return((s^s>>>16)>>>0)/4294967296};
/* 算距離。Math.hypot 慢很多，逐點畫貼圖時差好幾倍 */
const hy=(a,b)=>Math.sqrt(a*a+b*b);
/* 平滑的雜訊：成片的髒污、受潮 */
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
/* 色階：由暗到亮；t＝0～1，中間用網點過渡 */
const ramp=L=>{const P=L.map(rgb),n=P.length-1;return(t,x,y)=>P[Math.max(0,Math.min(n,Math.floor(Math.max(0,t)*n+bay4[(y&3)*4+(x&3)])))]};
const pixT=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t};
/* 畫一次就留著，之後換回這張圖不用重畫。
   逐點畫的地板和牆很花時間，所以在選單時先一小段一小段畫好（prepPx，由 smooth.js 每格呼叫）：
   時間到就丟出 LATE 停下來，下次從停的那一列接著畫。還沒畫完就要用時，once 會一口氣把剩下的畫完。
   所以放進 once 的函式每次都要畫出一樣的東西，不能用 Math.random。 */
const OC={},JB={},LATE={};let PJ=null;
const run_=(k,f,ms)=>{const J=JB[k]||(JB[k]={b:[]});J.n=0;J.end=ms?performance.now()+ms:0;PJ=J;try{OC[k]=f();delete JB[k]}finally{PJ=null}return OC[k]},once=(k,f)=>OC[k]||run_(k,f);
const paintPx=(w,h,f)=>{const[c,q]=cvs(w,h),J=PJ,b=J&&J.b[J.n]||{y:0,im:q.createImageData(w,h)},d=b.im.data;if(J)J.b[J.n++]=b;
  for(let i=b.y*w*4;b.y<h;b.y++){if(J&&J.end&&performance.now()>J.end)throw LATE;for(let x=0;x<w;x++,i+=4){const p=f(x,b.y);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}}q.putImageData(b.im,0,0);return[c,q]};
const px=(q,c,x,y,rows)=>rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]!=='.')fill(q,Array.isArray(c)?c[+s[i]]:c,x+i,y+j,1,1)});
const RAMP={cold:ramp(['#0e1428','#1a2440','#2a3858','#3e5072','#58698a','#7886a2','#a0aabc']),warm:ramp(['#1c1220','#3a2030','#5e3430','#8c5434','#bc7c40','#e0ac5c','#f8dc94']),moss:ramp(['#101c20','#1c3428','#30502e','#4e7038','#789048']),gold:ramp(['#3a2420','#6e4a24','#a8782c','#dcae48','#fce08c']),blue:ramp(['#10183a','#1c2c60','#2c4a90','#4a74b8','#86acd8'])};
const warmth=(w,t,x,y)=>w>bay4[((y>>1)&3)*4+((x>>1)&3)]*.9+.05?RAMP.warm(t,x,y):RAMP.cold(t,x,y);
/* 光束落地的位置（場地座標，半徑 9.5 以內） */
const BEAMS=[[-5.4,-2.2],[-1.2,-6.2],[4.6,-4.6],[-4.2,4.9],[5.8,3.1]];
/* ---- 石板地 ---- */
function flag(N){const W=[.62,.5,.78,.42,.7,.86,.42,.8,.92,.46,.86,.98,.5,.9,1],R0=[];let r=.9;for(const w of W){R0.push([r,r+w]);r+=w}const m=19.1/N;
  return paintPx(N,N,(x,y)=>{const X=(x+.5)*m-9.55,Y=(y+.5)*m-9.55,r=hy(X,Y),a=Math.atan2(Y,X)+Math.PI;let t,k=-1,e=9,h=.5,gold=0,blue=0,u=0,v=0;
    if(r<.9){// 正中央的星形徽章
      const s=Math.abs((a/(Math.PI/4)%1)-.5)*2,st=r<.2+.6*Math.pow(s,2);gold=st;t=st?.55+.3*((a/(Math.PI/8)|0)%2):.32+vn(X*9,Y*9)*.12;e=Math.min(.9-r,9);if(r>.82)t=.12;h=.5}
    else for(let i=0;i<R0.length;i++)if(r<R0[i][1]){k=i;const[p,q]=R0[i],n=Math.max(8,Math.round(6.283*(p+q)/2/(i%5===3?.62:1.12))),o=hs(i,3)*6.283,f=((a+o)/6.283*n%n+n)%n,j=Math.floor(f),wob=(vn(X*3,Y*3)-.5)*.05;u=f-j;v=(r-p)/(q-p);e=Math.min(r-p,q-r,Math.min(u,1-u)*6.283*r/n)+wob;h=hs(i*17+j,i);if(i%5===3){if(j%2)gold=1;else blue=1}break}
    if(t===undefined)t=.44+h*.17;
    if(k>=0){// 石板邊：縫是暗的，左上受光、右下落影
      if(e<.028)t=.06;else if(e<.075){const lx=u<.5?1:-1,ly=v>.5?1:-1,ca=Math.cos(a),sa=Math.sin(a),nx=Math.min(u,1-u)*6.283*r<Math.min(v,1-v)*2?-lx*-sa:ly*-ca,ny=Math.min(u,1-u)*6.283*r<Math.min(v,1-v)*2?-lx*ca:ly*-sa;t+=(nx*-.6+ny*-.8)>0?.13:-.1}
      const s=vn(X*1.7+9,Y*1.7);t+=(vn(X*6,Y*6)-.5)*.16+(hs(x,y)-.5)*.07-(s>.62?.1:0);
      // 裂縫
      if(h>.72){const c=Math.abs(vn(X*2.3+h*40,Y*2.3)-.5);if(c<.012)t-=.2}}
    // 光：中央亮、外圈的火盆暖、光束落地處偏冷白
    let w=0,li=.88+.2*Math.max(0,1-r/7);for(let i=0;i<8;i++){const b=i*.785+.39,d=hy(X-9.7*Math.cos(b),Y-9.7*Math.sin(b));w=Math.max(w,1-d/4.4)}w=Math.max(0,w);li*=1-.34*Math.max(0,(r-6)/3.5)*(1-w);t=t*li+w*w*.2;for(const[bx,by]of BEAMS){const d=hy((X-bx)/1.25,(Y-by)/.8);if(d<1)t+=.12*Math.min(1,(1-d)*3)}
    if(gold)return RAMP.gold(t*(k<0?1.15:.98),x,y);if(blue)return RAMP.blue(t*1.1,x,y);
    if(k>=6&&e<.13&&vn(X*1.3+40,Y*1.3)>.55&&hs(x>>1,y>>1)>.35)return RAMP.moss(t+.16,x,y);
    return warmth(Math.min(.95,w*1.25-.06),t,x,y)})[0]}
/* ---- 石磚圍牆：一段 768×150 格，繞四次。拱門裡有爐火，牆上有火把、掛毯、藤蔓 ---- */
function rampart(){const W=768,H=150,TO=[96,288,480,672],AR=[192,576],TP=[0,384];
  const[c,q]=paintPx(W,H,(x,y)=>{const D=(p,s)=>{const d=Math.abs(x-p);return Math.min(d,W-d)};let w=0;for(const p of TO)w=Math.max(w,1-hy(D(p),(y-62)*1.1)/92);for(const p of AR)w=Math.max(w,1-hy(D(p),(y-122))/84);w=Math.max(0,w);
    const row=Math.floor(y/11),off=row%2*12+hs(row,1)*7,bw=24,bx=(x+off)%W,j=Math.floor(bx/bw),u=bx-j*bw,v=y-row*11,h=hs(j,row);let t=.3+h*.2;const g=h>.8?0:1;
    if(v<1||u<1)t=.05;else if(v<2.2||u<2)t+=.13;else if(v>9||u>bw-3)t-=.09;t+=(vn(x/5,y/5)-.5)*.2*g+(hs(x,y)-.5)*.06;t-=vn(x/17,y/30)>.62?.09:0;
    if(y<14){const m=(x%28);if(m<16&&y<11)return[0,0,0];t+=y<14&&m>=16&&y<2?.2:0}else if(y<19)t=y<16?.62:y>17?.1:.42;
    t=t*(.62+.42*(1-y/H))+w*w*.62;const vy=vn(x/11,3)*60-14;if(D(192)>40&&D(576)>40&&y>14&&y<vy+16&&hs(x>>1,y>>1)>.3)return RAMP.moss(.25+w*.5+hs(x>>2,y>>2)*.4,x,y);
    return warmth(w*1.35,t,x,y)});
  // 城垛缺口做成透明
  {const im=q.getImageData(0,0,W,14),d=im.data;for(let i=0;i<d.length;i+=4)if(!d[i]&&!d[i+1]&&!d[i+2])d[i+3]=0;q.putImageData(im,0,0)}
  const R=(c,x,y,w,h)=>fill(q,c,x,y,w,h);
  for(const p of AR){for(let y=70;y<H;y++)for(let x=p-30;x<p+30;x++){const dx=x-p+.5,o=y<100?hy(dx,(y-100)):Math.abs(dx);if(o<30&&o>=22){const s=y<100?Math.floor(Math.atan2(y-100,dx)*7):Math.floor(y/9),e=(y<100?(Math.atan2(y-100,dx)*7%1+1)%1<.12:y%9<1)||o<23;const k=RAMP.warm(e?.12:.42+hs(s,p+(dx>0?1:0))*.3,x,y);R(`rgb(${k})`,x,y,1,1)}else if(o<22){const f=Math.max(0,1-hy(dx/20,(y-140)/52)),k=RAMP.warm(f*.95+(hs(x,y)-.5)*.05,x,y);R(`rgb(${k})`,x,y,1,1)}}
    for(let i=-14;i<=14;i+=7)R('#1a1018',p+i,82,2,68);for(const y of[96,112,128])R('#1a1018',p-21,y,42,2);
    for(let i=0;i<9;i++){const h=8+hs(i,p)*14;R(['#ff8a30','#ffc850','#fff0a0'][i%3],p-13+i*3,H-h,3,h)}}
  for(const p of TO){R('#1a1420',p-2,62,4,14);R('#3a2c38',p-5,60,10,3);R('#c8963a',p-4,59,8,2);for(const[a,b,w,h,k]of[[-4,46,8,13,'#ff7a2a'],[-3,42,6,14,'#ffb040'],[-1,40,3,6,'#ff8a30'],[-2,49,4,9,'#fff0a0']])R(k,p+a,b,w,h)}
  for(const p of TP)for(const o of[0,W]){const X=p+o;for(let y=30;y<104;y++)for(let x=-17;x<17;x++){if(y>96&&Math.abs(((x+17)%11)-5)<(y-96)*.8)continue;const e=Math.abs(x)>14||y<33||y>92&&y<95,t=.5+Math.sin(x*.7)*.12+(hs(x,y)-.5)*.1;const k=e?RAMP.gold(t+.12,x&255,y):ramp(['#1c0a18','#4a1424','#84202c','#b83a38'])(t+.08,x&255,y);R(`rgb(${k})`,X+x,y,1,1)}
    px(q,'#e8bc50',X-9,46,['.#..#.#..#..#.#...'.slice(0,18),'.#######.########.'.slice(0,18),'..##############..','...############...','.....##.##.##.....','......#######.....','.......#####......','.....#########....','....##..###..##...','........###.......','.......#####......','......##...##.....'])}
  return c}
/* ---- 天空：黃昏的紫藍、粉色地平線、薄霧裡的城堡 ---- */
function dusk(q,H_,R){const P=PAINT;P.grad(q,H_,[[0,'#0c1230'],[.34,'#22356a'],[.58,'#3f5a8e'],[.76,'#7e7898'],[.88,'#e08c80'],[1,'#f0b088']]);NP_.stars(q,R,130,50);NP_.moon(q,120,30,13,'#f4f0dc','#d0ccd0');
  for(const[x,y,w]of[[60,50,90],[190,62,110],[330,44,90],[470,60,120],[600,50,80]])P.cloud(q,x,y,w,'#5f7098','#2f4272');P.ridge(q,'#52608c',H_,96,[[3,5,1],[7,3,2]]);
  const tw=(x,w,y,c,l,win)=>{q.fillStyle=c;q.fillRect(x-w/2,y,w,H_);pth(q,c,[[x-w*.66,y],[x,y-w*1.9],[x+w*.66,y]]);q.fillStyle=l;q.fillRect(x-w/2,y,w*.22,H_);pth(q,l,[[x-w*.66,y],[x,y-w*1.9],[x-w*.3,y]]);q.fillStyle=c;q.fillRect(x-.6,y-w*1.9-8,1.2,9);if(win)for(let i=0;i<win;i++){q.fillStyle='#ffc868';q.fillRect(x-1.4,y+6+i*11,2.8,5)}};
  for(const[c,l,o]of[['#4a5684','#66749e',0],['#2c3a66','#465a8a',1]]){const B=o?[[250,17,62,2],[280,22,42,4],[312,13,24,2],[338,28,50,4],[372,15,58,2],[396,20,70,2],[60,20,66,2],[96,14,78,1],[540,22,64,2],[575,15,76,1]]:[[232,14,60,0],[265,16,46,0],[297,18,28,0],[326,14,14,0],[356,18,38,0],[384,14,56,0],[410,14,64,0]];for(const[x,w,y,n]of B)tw(x,w,y,c,l,n);q.fillStyle=c;q.fillRect(o?240:225,o?82:74,o?166:192,H_);if(o)for(let i=0;i<21;i++)q.fillRect(240+i*8,77,4.5,6)}
  for(const[y,a]of[[92,.35],[102,.5],[110,.6]]){q.globalAlpha=a;q.fillStyle='#b487a0';for(let i=0;i<15;i++){q.beginPath();q.ellipse(R()*SW_,y+R()*6,50+R()*60,4+R()*5,0,0,7);q.fill()}}q.globalAlpha=1;P.ridge(q,'#262850',H_,112,[[9,4,1],[17,2.4,3],[31,1.4,2]]);NP_.lights(q,R,70,112,14)}
/* 縮成低解析，再用網點壓成少數色階 */
function chunk(src,w,cool){const h=Math.round(src.height*w/src.width),[c,q]=cvs(w,h);q.imageSmoothingQuality='high';q.drawImage(src,0,0,w,h);const im=q.getImageData(0,0,w,h),d=im.data;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4)for(let k=0;k<3;k++){if(cool&&!k&&d[i+2]>d[i+1]+4){const e=Math.max(0,d[i]-d[i+1]*.8);d[i+1]+=e*.45;d[i]-=e*.75}const v=d[i+k]/255*13+bay4[(y&3)*4+(x&3)]-.5;d[i+k]=Math.round(Math.max(0,Math.min(13,Math.round(v)))/13*255)}q.putImageData(im,0,0);return c}
/* ---- 斜射光束：從月亮那邊照下來，邊緣用網點，靠近鏡頭會淡掉 ---- */
function shafts(BE,col,op){const p=[],e=[],s=[],ix=[];BE.forEach(([x,z],i)=>{const a=[x*GS-7.5,11,z*GS-5],b=[x*GS,0,z*GS],o=i*4;for(const[t,k]of[[0,-1],[0,1],[1,-1],[1,1]]){p.push(...(t?b:a));e.push(b[0]-a[0],b[1]-a[1],b[2]-a[2]);s.push(k,t,i)}ix.push(o,o+1,o+2,o+1,o+3,o+2)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('e',new T.Float32BufferAttribute(e,3));g.setAttribute('s',new T.Float32BufferAttribute(s,3));g.setIndex(ix);
  const m=new T.Mesh(g,GLOWM(new T.ShaderMaterial({side:T.DoubleSide,uniforms:{ck:{value:0},co:{value:new T.Vector4(...lin(col).toArray(),op)}},vertexShader:'attribute vec3 e,s;varying vec3 vs;varying float vd;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 d=normalize((modelViewMatrix*vec4(e,0.)).xyz),n=normalize(cross(d,normalize(p.xyz)));p.xyz+=n*s.x*mix(.4,1.,s.y);vs=s;vd=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float ck;uniform vec4 co;varying vec3 vs;varying float vd;float B(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p/2.);return(4.*(a.x*2.+a.y*3.-4.*a.x*a.y)+b.x*2.+b.y*3.-4.*b.x*b.y)/16.;}void main(){float x=abs(vs.x),k=(1.-x*x)*smoothstep(0.,.25,vs.y)*(1.-.45*vs.y)*smoothstep(3.,8.,vd)*(.85+.15*sin(ck*.5+vs.z*2.+vs.x*5.));k=floor(k*4.+B(gl_FragCoord.xy))/4.;gl_FragColor=vec4(co.rgb,k*co.a);}'})));m.frustumCulled=false;m.renderOrder=3;m.castShadow=false;m.onBeforeRender=function(){this.material.uniforms.ck.value=clock_t};return m}
/* ================= 其他地圖的地面 =================
   ext＝貼圖涵蓋的寬度（場地座標）；X、Y 是場地座標，r 離中心多遠 */
const plane=(N,ext,f)=>paintPx(N,N,(x,y)=>{const m=ext/N,X=(x+.5)*m-ext/2,Y=(y+.5)*m-ext/2;return f(X,Y,hy(X,Y),x,y)})[0];
const ring_=(n,r,o=0)=>Array.from({length:n},(_,i)=>polar(i/n*6.2832+o,r));
const pool=(L,X,Y,R)=>{let w=0;for(const[a,b]of L)w=Math.max(w,1-hy(X-a,Y-b)/R);return Math.max(0,w)};
/* 不規則石塊：回傳 [離邊緣多遠, 石塊編號, 邊的方向] */
const CP=new Float32Array(64*64*3);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const o=(j*64+i)*3;CP[o]=.15+.7*hs(i,j);CP[o+1]=.15+.7*hs(j+7,i+3);CP[o+2]=hs(i+5,j+9)}
const cell=(X,Y)=>{X+=1024;Y+=1024;const i=Math.floor(X),j=Math.floor(Y);let a=99,b=99,id=0,dx=0,dy=0;for(let v=j-1;v<j+2;v++)for(let u=i-1;u<i+2;u++){const o=((v&63)*64+(u&63))*3,p=X-u-CP[o],q=Y-v-CP[o+1],d=p*p+q*q;if(d<a){b=a;a=d;id=CP[o+2];dx=p;dy=q}else if(d<b)b=d}return[Math.sqrt(b)-Math.sqrt(a),id,dx+dy]};
Object.assign(RAMP,{clay:ramp(['#241428','#42243a','#6a3c46','#94584e','#bc7a5c','#dca47a','#f4d0a0']),dusk:ramp(['#14142e','#262448','#40385e','#5e5070','#7e6c84','#a08c98']),snow:ramp(['#1c2c50','#30487a','#5070a4','#80a0c8','#b4cce2','#e4f0f8']),ice:ramp(['#10243e','#1c3a5c','#2c567e','#4678a0','#74a4c0','#b0d4e0']),rock:ramp(['#101c30','#1e3048','#324a62','#4c667c','#6c8696','#94aab0']),
  soil:ramp(['#1a1a18','#302a20','#4c3e2a','#6c5a34','#8e7a44','#b49c5c','#dcc888']),leaf:ramp(['#0c2420','#163c2c','#285a34','#46803c','#74a848','#acd068']),slab:ramp(['#1c1622','#372c3a','#5c4c52','#86716a','#ac9480','#ceb698','#ecd8b4']),sand:ramp(['#2c1420','#54242c','#8a4030','#bc683c','#dc9450','#f0bc74','#fce0a8']),blood:ramp(['#240c18','#481420','#78202a','#a43430','#c8543c']),wood:ramp(['#1a1018','#34201e','#543424','#7a4e2e','#a0703c','#c89a58']),rune:ramp(['#0c3a44','#187068','#34b894','#7af0c8','#d0fff0'])});
/* 0～1 的機率用成片網點判斷，兩種材質交界才不會糊掉 */
const mixD=(w,x,y)=>w>bay4[(y&3)*4+(x&3)];
const FLOORS={
  /* 夕照：神社前的方石板，縫裡長青苔，落櫻 */
  s(N,ext){const L=ring_(12,9.2,.262);return plane(N,ext,(X,Y,r,x,y)=>{const S=1.18,j=Math.floor(Y/S),o=(j&1)*.5*S,i=Math.floor((X+o)/S),u=(X+o)/S-i,v=Y/S-j,h=hs(i+31,j+17),e=Math.min(u,1-u,v,1-v)*S+(vn(X*4,Y*4)-.5)*.06;let t=.46+h*.16+(vn(X*6,Y*6)-.5)*.16+(hs(x,y)-.5)*.06;
    if(e<.03)t=.1;else if(e<.08)t+=Math.min(u,v)*S<.09?.13:-.1;if(vn(X*1.5+5,Y*1.5)>.63)t-=.09;if(h>.75&&Math.abs(vn(X*2.3+h*40,Y*2.3)-.5)<.012)t-=.2;
    const w=pool(L,X,Y,3.6),c=Math.max(0,1-r/7.5);t=t*(.8+.26*c)+w*w*.18;const ln=Math.abs(r-8.2);if(ln<.07||Math.abs(r-3.8)<.045)t+=.24;
    if(hs(x>>1,y>>1)>.9965-.004*Math.max(0,r-5)/4)return rgb(['#f090b0','#ffc4d4','#c86a90'][hs(x>>1,(y>>1)+9)*3|0]);if(e<.11&&vn(X*1.2+40,Y*1.2)>.56&&hs(x>>1,y>>1)>.35&&r>4)return RAMP.moss(t+.1,x,y);
    return(mixD(.35+.75*Math.max(c*.8,w),x>>1,y>>1)?RAMP.slab:RAMP.dusk)(t,x,y)})},
  /* 峽灣：岩板上積雪，中間是會發光的符文陣 */
  v(N,ext){const L=ring_(8,10,.2),TR=[0,1,2].map(i=>{const a=i*2.094-1.571;return[.85*Math.cos(a),.85*Math.sin(a)]});return plane(N,ext,(X,Y,r,x,y)=>{const[e,h,d]=cell(X*.72,Y*.72);let t=.46+h*.18+(vn(X*6,Y*6)-.5)*.18+(hs(x,y)-.5)*.06;if(e<.045)t=.08;else if(e<.11)t+=d<0?.13:-.1;
    const w=pool(L,X,Y,4.4);t=t*(.88+.16*Math.max(0,1-r/7));let g=9;for(const[a,b]of TR){const px_=X-a,py=Y-b;let q=-9;for(let k=0;k<3;k++){const c=k*2.094+1.571;q=Math.max(q,px_*Math.cos(c)+py*Math.sin(c))}g=Math.min(g,Math.abs(q-.95))}
    g=Math.min(g,Math.abs(r-4.5),Math.abs(r-4.1));if(r>4.1&&r<4.5){const f=(Math.atan2(Y,X)/6.2832*24+24)%1;if(f>.42&&f<.52||f>.5&&f<.7&&Math.abs((r-4.1)/.4-f*1.6+.45)<.12)g=0}
    if(g<.045)return RAMP.rune(.5+.35*vn(X*2,Y*2)+(hs(x,y)-.5)*.1,x,y);const sn=vn(X*.8+3,Y*.8)*.7+vn(X*3,Y*3)*.3+Math.max(0,r-5.5)*.09-(r<5?.12:0);if(sn>.6||e<.05&&sn>.5)return(w>.35&&mixD(w*.8,x>>1,y>>1)?RAMP.clay:RAMP.snow)(.5+(sn-.6)*.7+(hs(x,y)-.5)*.08+w*.3,x,y);
    if(g<.2)t+=.06;return mixD(w*1.2-.1,x>>1,y>>1)?RAMP.warm(t+w*.2,x,y):RAMP.rock(t,x,y)})},
  /* 竹林：泥土小路、踏石、苔蘚、落葉 */
  j(N,ext){const L=ring_(8,9.5,.39);return plane(N,ext,(X,Y,r,x,y)=>{const n1=vn(X*.7+4,Y*.7)*.6+vn(X*2.6,Y*2.6)*.4,w=pool(L,X,Y,3.8),c=Math.max(0,1-r/8),[e,h,d]=cell(X*.62+9,Y*.62);let t=.42+(vn(X*5,Y*5)-.5)*.24+(hs(x,y)-.5)*.1+c*.12+w*.14;
    if(hs(x>>1,(y>>1)+5)>.991)return RAMP.leaf(.65+hs(x>>1,y>>1)*.35,x,y);if(hs((x+y)>>1,y)>.997)return rgb('#d8a848');
    if(h>.5&&r>2.2&&r<8.6&&e>.16){t=.56+h*.12+(vn(X*6,Y*6)-.5)*.18+(hs(x,y)-.5)*.07+c*.06+w*.1;if(e<.26)t+=d<0?.14:-.16;if(n1>.55&&hs(x>>1,y>>1)>.4)return RAMP.moss(t,x,y);return RAMP.rock(t+.04,x,y)}if(h>.5&&r>2.2&&r<8.6&&e>.1)t-=.2;
    const gr=n1+(r-5.4)*.07;if(gr>.6||gr>.52&&hs(x>>1,y>>1)>.5){const bl=hs(x>>1,Math.floor(y/4));return RAMP.leaf(.3+bl*.3+w*.25+(y%4===0?.14:0)+c*.1,x,y)}return RAMP.soil(t,x,y)})},
  /* 雪嶺：結冰的湖面，裂紋、被風掃過的雪、岸邊的雪堆 */
  n(N,ext){const L=ring_(4,9,.5);return plane(N,ext,(X,Y,r,x,y)=>{const w=pool(L,X,Y,4.6),bank=r+(vn(X*.9,Y*.9)-.5)*1.8,[e,h]=cell(X*.34+2,Y*.34+5),[e2]=cell(X*.9+20,Y*.9);let t=.5+h*.1+(vn(X*.6+Y*.3,Y*.5-X*.2)-.5)*.3+(hs(x,y)-.5)*.05+.12*Math.max(0,1-r/7);
    if(bank>8.1){const k=.62+(vn(X*2.4,Y*2.4)-.5)*.4+(hs(x,y)-.5)*.08;return(mixD(w*1.3-.1,x>>1,y>>1)?RAMP.clay:RAMP.snow)(k+w*.25-(bank<8.3?.3:0),x,y)}
    if(e<.022)return RAMP.snow(.95,x,y);if(e<.055)t+=.16;if(e2<.02&&h>.45)t+=.2;const st=vn((X+Y)*.5,(X-Y)*3.2);if(st>.72)t+=.14;const s=vn(X*.8+13,Y*.8)*.65+vn(X*3,Y*3)*.35+Math.max(0,bank-6.5)*.14;if(s>.66)return RAMP.snow(.6+(s-.66)*1.2+(hs(x,y)-.5)*.1,x,y);
    return mixD(w*1.1-.12,x>>1,y>>1)?RAMP.clay(t+.1,x,y):RAMP.ice(t,x,y)})},
  /* 競技場：耙過的沙地，紅色圓環，乾掉的血跡和碎石 */
  r(N,ext){const L=ring_(16,10,.2);return plane(N,ext,(X,Y,r,x,y)=>{const w=pool(L,X,Y,3.4),c=Math.max(0,1-r/8);let t=.52+(vn(X*1.1,Y*1.1)-.5)*.22+(vn(X*6,Y*6)-.5)*.12+(hs(x,y)-.5)*.1+c*.1+w*.14-Math.max(0,r-7)*.04;const rk=Math.sin(r*15+vn(X,Y)*5);if(rk>.55)t+=.05;else if(rk<-.75)t-=.09;
    const wb=(vn(X*2.2,Y*2.2)-.5)*.24,wr=hs(x>>1,y>>1)>.16+vn(X*3+8,Y*3)*.5;if(wr&&(Math.abs(r-7.2+wb)<.2||Math.abs(r-3.1+wb)<.13))return RAMP.blood(t+.2,x,y);const B=vn(X*.8+21,Y*.8)*.7+vn(X*4,Y*4)*.3;if(B>.79)return RAMP.blood(t-.05+(.8-B)*.5,x,y);
    const[e,h,d]=cell(X*2.1,Y*2.1);if(h>.93&&e>.32)return RAMP.dusk(.62+(d<0?.2:-.1),x,y);return RAMP.sand(t,x,y)})}};
/* ================= 圍牆和街景 =================
   先畫平塗的像素圖 base，再打光（四周偏冷、燈旁邊偏暖，用網點分階），最後畫會發光的 glow */
function strip(W,H,o){const[c,q]=cvs(W,H),R=rndS(o.seed);o.base(q,W,H,R);const im=q.getImageData(0,0,W,H),d=im.data,A=o.amb.map(v=>v),K=o.warm||[1.25,.84,.5];
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){if(d[i+3]<128){d[i+3]=0;continue}d[i+3]=255;let w=0;for(const[a,b,r,s]of o.lamps){const e=Math.abs(x-a),u=Math.min(e,W-e);if(u<r)w=Math.max(w,(1-hy(u,(y-b)*1.1)/r)*(s||1))}w=Math.floor(Math.max(0,w)*6+bay4[(y&3)*4+(x&3)])/6;const n=1+(hs(x,y)-.5)*.1-(vn(x/13+o.seed,y/13)>.64?.12:0);for(let k=0;k<3;k++)d[i+k]=Math.min(255,d[i+k]*(A[k]+K[k]*w)*n)}
  q.putImageData(im,0,0);o.glow&&o.glow(q,W,H,rndS(o.seed+1));return c}
const F_=(q,c,x,y,w,h)=>fill(q,c,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
/* 瓦屋頂：上窄下寬，簷角往上翹；一片一片的瓦有亮邊 */
function roof(q,x,y,w,h,C_,ins=.28){for(let j=0;j<h;j++){const t=j/(h-1),k=w*(1-ins*Math.pow(1-t,1.4)),x0=Math.round(x+(w-k)/2),n=Math.round(k);for(let i=0;i<n;i++){const ed=Math.min(i,n-1-i),up=t>.6&&ed<9?Math.round((9-ed)*.35):0,m=(i+((j>>2)&1)*2)%5,r=j&3;F_(q,j<2?C_[3]:m===0?C_[0]:r===0?C_[2]:r===3?C_[0]:C_[1],x0+i,y+j-up,1,1)}}F_(q,'#24161c',x+4,y+h,w-8,2)}
const planks=(q,C_,x,y,w,h,s=6)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)F_(q,i%s===0?C_[0]:hs(x+i,(y+j)>>3)>.72?C_[0]:i%s===1?C_[2]:C_[1],x+i,y+j,1,1)};
const logs=(q,C_,x,y,w,h,s=7)=>{for(let j=0;j<h;j++){const m=j%s;F_(q,m===0?C_[0]:m<3?C_[2]:C_[1],x,y+j,w,1)}for(let i=0;i<w*h/60;i++)F_(q,C_[0],x+hs(i,x)*w,y+hs(x,i)*h,3,1)};
const grille=(q,x,y,w,h,c,n=4)=>{for(let i=1;i<n;i++)F_(q,c,x+i*w/n,y,1,h);F_(q,c,x,y+h/2,w,1)};
const WD=['#3a241c','#6a4228','#8e5e36'],WALLS={
  /* 夕照：木格子窗、白灰牆、綠瓦的老街，照參考圖 */
  s:()=>{const HS=[[0,120],[124,92],[220,136],[360,100],[464,124],[592,84],[680,86]],win=[],lan=[];return strip(768,186,{seed:11,amb:[.38,.47,.68],lamps:HS.flatMap(([x,w])=>[[x+w*.25,140,64,.95],[x+w*.78,140,58,.9]]),
    base(q,W,H,R){HS.forEach(([x,w],i)=>{const two=i%3!==1,y1=two?92:104,T1=[['#1e4a3c','#2f7a5a','#56a87c','#8ad0a0'],['#26345c','#3c5488','#6480b4','#9cb8dc'],['#5a1c24','#963434','#c85a48','#f09070']][i%3];
      F_(q,'#e4d8c0',x+4,y1,w-8,H-y1);for(let k=0;k<=4;k++)F_(q,WD[0],x+4+k*(w-11)/4,y1,3,H-y1);F_(q,WD[1],x+4,y1+18,w-8,3);planks(q,WD,x+5,H-20,w-10,20,5);
      for(let k=0;k<4;k++){const a=x+8+k*(w-11)/4,b=(w-11)/4-4;if((k+i)%3===0){planks(q,WD,a,130,b,H-130,4)}else win.push([a,126,b,38,R()<.85])}
      if(two){F_(q,WD[1],x+12,54,w-24,40);for(let k=0;k<4;k++){const a=x+16+k*(w-32)/4,b=(w-32)/4-3;F_(q,'#d8ccb4',a,58,b,34);if(k%3)win.push([a+1,62,b-2,24,R()<.6])}F_(q,WD[2],x+10,91,w-20,3);for(let k=0;k<w-20;k+=5)F_(q,WD[0],x+10+k,86,1,6);roof(q,x+2,24,w-4,32,T1,.36);F_(q,T1[3],x+w*.18,21,w*.64,3)}
      roof(q,x-3,y1+(two?4:-22),w+6,two?16:36,T1,two?.06:.36);if(i%2)for(let k=0;k<26;k++)F_(q,k>>2&1?'#f0e4d0':'#c23a34',x+w*.3+k*1.6,124+(k%3===0?1:0),2,12)
      ;lan.push([x+w*.14,128],[x+w*.88,128]);
      F_(q,'#4a5a88',x+w*.5-13,y1+(two?22:16),26,9);px(q,'#f4ead8',Math.round(x+w*.5-9),y1+(two?24:18),['.#..###..#..###...','###..#..###..#....','.#..###..#..###...','.#...#...#...#....'])});
      // 櫻樹
      for(const X of[122,356,590]){F_(q,'#3c2430',X-3,84,7,H-84);for(let k=0;k<420;k++){const a=R()*6.28,d=Math.sqrt(R())*30;F_(q,['#c0608c','#e88cac','#ffc0d0','#a04878'][R()*4|0],X+d*Math.cos(a)*1.25,74+d*Math.sin(a)*.8,3,2)}}},
    glow(q,W,H,R){for(const[x,y,w,h,on]of win){F_(q,WD[0],x-1,y-1,w+2,h+2);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const t=on?.72+.2*Math.sin(i*.4+x)-j/h*.16:.2+j/h*.12,k=(on?RAMP.warm:RAMP.cold)(t,i,j);F_(q,`rgb(${k})`,x+i,y+j,1,1)}grille(q,x,y,w,h,WD[0],4)}
      for(const[x,y]of lan){F_(q,'#2a1420',x-3,y-2,8,2);F_(q,'#e8502c',x-4,y,10,11);F_(q,'#ffb050',x-2,y+1,6,9);F_(q,'#fff0a0',x,y+3,2,5);F_(q,'#2a1420',x-3,y+11,8,2)}}})},
  /* 峽灣：原木柵欄、盾牌、積雪的長屋 */
  v:()=>{const LH=[96,480],win=[];return strip(768,170,{seed:23,amb:[.4,.52,.74],lamps:[[32,96,70],[224,96,70],[352,96,70],[416,96,70],[608,96,70],[736,96,70],[96,96,64,.9],[480,96,64,.9]],
    base(q,W,H,R){for(const X of LH){logs(q,WD,X-66,58,132,60,7);for(let j=0;j<44;j++){const w=20+j*3;F_(q,j<30?(j%3?'#dce8f4':'#b0c8e0'):j%3?'#6a4630':'#4a2c20',X-w/2-16,18+j,w+32,1)}for(const s of[-1,1])for(let k=0;k<16;k++)F_(q,k<4?'#c89a58':'#7a4a2c',X+s*(18+k*1.2)-2,18-k,4,3);for(const k of[-44,-18,18,44])win.push([X+k-5,74,10,14])}
      for(let x=0;x<W;x+=9){const h=Math.round(94+hs(x,3)*10),k=hs(x,5);for(let i=0;i<8;i++){const tp=Math.abs(i-3.5)*2;F_(q,i<1?WD[0]:i<3?'#a07850':i<6?'#7a5638':'#54382a',x+i,h+tp,1,H-h);F_(q,'#e4f0f8',x+i,h+tp-3,1,4+(k*3|0))}F_(q,WD[0],x+3,h+22+k*30,2,6)}F_(q,'#54382a',0,118,W,5);F_(q,'#a07850',0,118,W,1);F_(q,'#54382a',0,146,W,5);F_(q,'#a07850',0,146,W,1);
      for(let x=64;x<W;x+=128)for(let y=-13;y<=13;y++)for(let i=-13;i<=13;i++){const d=hy(i,y);if(d<13.2)F_(q,d>11?'#8a93a8':d<3.4?'#d6e2e6':(i*y>0)?['#b83a34','#2c6a8a','#c8963a'][(x>>7)%3]:'#e4d8c0',x+i,130+y,1,1)}
      for(let x=0;x<W;x++)F_(q,vn(x/9,1)>.5?'#e4f0f8':'#b8d0e4',x,H-6-vn(x/14,2)*9,1,20)},
    glow(q){for(const[x,y,w,h]of win){F_(q,'#ffb850',x,y,w,h);F_(q,'#fff0a0',x+2,y+3,w-4,h-7);grille(q,x,y,w,h,WD[0],2)}for(const x of[32,224,352,416,608,736]){F_(q,'#2a1a18',x-1,96,3,18);for(const[a,b,w,h,c]of[[-4,82,9,13,'#ff7a2a'],[-2,77,6,14,'#ffb040'],[-1,86,4,8,'#fff0a0']])F_(q,c,x+a,b,w,h)}}})},
  /* 竹林：一層層的竹子，底下是蕨類和小石燈 */
  j:()=>{const LN=[60,250,440,640];return strip(768,232,{seed:37,amb:[.44,.66,.62],warm:[1.1,.9,.4],lamps:LN.map(x=>[x,196,84,.95]),
    base(q,W,H,R){for(const[n,w,C_,o]of[[70,3,['#123c34','#1a5040','#266850'],0],[46,5,['#1c5438','#2f7c48','#58a858'],1],[24,7,['#2a6a34','#4c9a44','#94d05c'],2]])for(let i=0;i<n;i++){const x=R()*W,l=(R()-.5)*14,s=R()*16;for(let y=0;y<H;y++){const X=x+l*y/H,m=(y+s)%(15+o*5);if(m<1)F_(q,C_[0],X-1,y,w+2,1);else{F_(q,C_[1],X,y,w,1);F_(q,C_[m<3?2:0],X+w-1,y,1,1);F_(q,C_[2],X,y,Math.max(1,w>>2),1)}}for(let k=0;k<5+o*2;k++){const y=R()*H*.75,sd=R()<.5?-1:1;for(let a=0;a<9+o*3;a++)F_(q,C_[a&1?1:2],x+l*y/H+sd*(a+2),y+a*.5,2,a<4?2:1)}}
      for(let x=0;x<W;x++){const h=16+vn(x/11,4)*20;for(let y=0;y<h;y++)F_(q,['#14402c','#24603a','#3e8444'][hs(x>>1,y>>2)*3|0],x,H-y,1,1)}for(let i=0;i<60;i++){const X=R()*W,h=18+R()*16;for(let a=-4;a<5;a++)for(let y=0;y<h-Math.abs(a)*2;y++)F_(q,y%3?'#357a40':'#62a850',X+a*(y/h)*2.6,H-y-6,1,1)}
      for(const x of LN){F_(q,'#7a8a84',x-10,H-14,20,14);F_(q,'#94a49c',x-5,H-34,10,20);F_(q,'#7a8a84',x-10,H-40,20,6);F_(q,'#94a49c',x-8,H-54,16,14);for(let j=0;j<9;j++)F_(q,j%3?'#6c7c78':'#a8b8ac',x-4-j*1.4,H-63+j,8+j*2.8,1)}},
    glow(q,W,H){for(const x of LN){F_(q,'#ffb850',x-5,H-52,10,10);F_(q,'#fff0a0',x-2,H-50,4,6)}}})},
  /* 雪嶺：積雪的木屋、松樹 */
  n:()=>{const CB=[70,262,452,650],win=[];return strip(768,180,{seed:53,amb:[.36,.6,.82],lamps:CB.flatMap(x=>[[x-16,140,58,.95],[x+22,140,58,.95]]),
    base(q,W,H,R){const pine=(x,b,h,d)=>{for(let y=0;y<h;y++){const t=y/h,s=(t*5)%1,w=(3+t*h*.3)*(.55+.45*s);for(let i=-w;i<w;i++){const sn=s<.34&&hs((x+i)>>1,y)>.2;F_(q,sn?(i<0?'#e8f2fc':'#b4cce8'):d?'#1c3a50':i<-w*.3?'#3c7064':'#24504e',x+i,b-h+y,1,1)}}F_(q,'#3a2830',x-2,b,4,8)};
      for(let i=0;i<34;i++)pine(R()*W,150+R()*8,70+R()*44,1);for(let i=0;i<13;i++)pine(i*59+20+R()*14,166,74+R()*34,0);
      for(const X of CB){logs(q,WD,X-44,112,88,H-112,7);for(let j=0;j<44;j++){const w=16+j*2.4;F_(q,j<34?hs(j,X)>.3?'#e8f2fc':'#c4d8ee':'#8ea8cc',X-w/2,76+j,w,1);if(j>12&&j<40)F_(q,WD[1],X-(w-22)/2,80+j,Math.max(0,w-22),1)}F_(q,'#7a6a70',X+22,70,11,26);F_(q,'#e8f2fc',X+20,67,15,4);planks(q,WD,X-8,138,16,42,4);win.push([X-34,128,17,18],[X+17,128,17,18],[X-6,102,12,11])}
      for(let x=0;x<W;x++){const h=9+vn(x/15,6)*16;for(let y=0;y<h;y++)F_(q,y>h-3?'#f0f8ff':vn(x/7,y/5)>.55?'#a8c0e0':'#cce0f4',x,H-y,1,1)}},
    glow(q){for(const[x,y,w,h]of win){F_(q,'#ff9a40',x-1,y-1,w+2,h+2);F_(q,'#ffc860',x,y,w,h);F_(q,'#fff0a8',x+3,y+4,w-7,h-8);grille(q,x,y,w,h,WD[0],2)}}})}};
/* ---- 套用 ---- */
Object.assign(NIGHT.k,{look:[[1.22,1.08,.92],[.5,.45,.62],[1.25,.8,.42]],fc:'#38436e',lift:[.012,.01,.03],gain:[1.03,1.01,1.02],sky:dusk,layers:[],flat:1,scn:['#aeb0cc',1],mist:[15.2,1.8,'#8a80a0',.26]});
LOOK.k=NIGHT.k.look;SKY.k=NIGHT.k.sky;Object.assign(TH.k,{sun:'#ffdcb0',amb:'#4c5488',cloth:'#44304c'});
for(const[k,c]of[['s','#d8c8d0'],['v','#c0d0e0'],['j','#c8d4c0'],['n','#c4cce8'],['r','#d8bcb0']])Object.assign(NIGHT[k],{flat:1,scn:[c,1]},k==='r'?{}:{layers:[]});
NIGHT.s.cool=NIGHT.n.cool=1;NIGHT.n.fc='#2c4c80';NIGHT.n.bg='#0c1834';NIGHT.n.gnd='#4a68a0';NIGHT.n.crowd='#7494b4';NIGHT.n.look=[[1.14,1.08,1.04],[.42,.5,.78],[.85,.95,1.3]];if(LOOK.n)LOOK.n=NIGHT.n.look;
const PIX={k:{wall:()=>rampart(),floor:()=>flag(896),beams:BEAMS,bc:'#d0d4f0',bo:.1},
  s:{wall:WALLS.s,beams:[[-5,-3],[4.8,-5]],bc:'#f0d0c0',bo:.05},v:{wall:WALLS.v,beams:[[-4.6,-3.2],[2.2,-6.4],[5.6,1.8]],bc:'#a0f0d8',bo:.07},
  j:{wall:WALLS.j,beams:[...BEAMS,[.6,6.6],[-7,.8]],bc:'#e8f0b0',bo:.12},n:{wall:WALLS.n,beams:[[-5,-3],[4.6,-4.6],[-3.6,5.4]],bc:'#d0e0ff',bo:.07},r:{beams:[[-5.4,-2.2],[4.6,-4.6],[-4.2,4.9],[5.8,3.1]],bc:'#ffc888',bo:.09}};
const floorOf=k=>PIX[k].floor||(()=>FLOORS[k](...MAP.has(k)?[1024,24]:[896,19.1]));
const set2=setTheme;setTheme=function(k){if(theme===k)return;set2(k);const S=NIGHT[k],Q=PIX[k];CU.uScn.value.set(1,1,1,0);if(!Q||!S)return;const c=lin(S.scn[0]);CU.uScn.value.set(c.x,c.y,c.z,S.scn[1]);
  const own=MAP.has(k),swap=(m,t)=>{const o=m.material.map;m.material.map=t;m.material.needsUpdate=true;o&&o.dispose()};
  if(!own){const o=sky.material.map,t=pixT(once(k+'sky',()=>chunk(o.image,1024,S.cool)));t.repeat.copy(o.repeat);t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.minFilter=T.NearestFilter;swap(sky,t);
    const mid=floor.children[floor.children.length-1];if(mid&&mid.material.map)swap(mid,pixT(once(k+'f',floorOf(k))))}
  if(props.px)return;props.px=1;
  if(own&&props.back){const m=props.back.children.find(m=>m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.material.map);if(m)swap(m,pixT(once(k+'f',floorOf(k))));}
  if(Q.wall){const c=once(k+'w',Q.wall),t=pixT(c);t.repeat.set(-4,1);t.wrapT=T.ClampToEdgeWrapping;const r=15.6,h=2*Math.PI*r*GS/4*c.height/768,w=new T.Mesh(new T.CylinderGeometry(r*GS,r*GS,h,64,1,true),new T.MeshBasicMaterial({map:t,side:T.BackSide,alphaTest:.5,fog:false}));w.position.y=h/2-.3;props.add(w)}
  props.add(shafts(Q.beams,Q.bc,Q.bo))};
/* 換地圖時釋放舊場景的顯示記憶體。竹林、雪嶺、競技場會留著重複使用，其他三張每次都重建，不清掉會越積越多。
   還會用到的東西被清掉也沒關係，下次畫到時會自動重新上傳。 */
{const s3=setTheme;setTheme=function(k){if(theme===k)return;const old=theme&&!MAP.has(theme)?[props,sky,floor]:[];s3(k);for(const g of old)if(g&&!g.parent)g.traverse(m=>{if(m.geometry)m.geometry.dispose();for(const t of[].concat(m.material||[]))if(t.map&&t.map.isCanvasTexture)t.map.dispose()})}}
