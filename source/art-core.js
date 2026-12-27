/* ================= 三渲二美術：材質、描邊、造型工具 =================
   插在 view3.js 的 V3 裡面、return 之前（所有外觀附加檔之後）。
   材質種類 k：0 布、1 金屬、2 皮膚、3 頭髮、4 自己發光、5 地面。
   id：零件編號，寫進畫面的透明度欄位，後製用它畫零件之間的墨線；0＝不畫線（花紋、眼睛）。 */
const CU={uPx:{value:0},uLit:{value:C('#fff')},uShade:{value:C('#667')},uRim:{value:C('#fff')},uScn:{value:new T.Vector4(1,1,1,0)}};
const LOOK={s:[[1.24,1.06,.88],[.47,.32,.50],[1.3,.62,.3]],k:[[1.04,1.10,1.18],[.36,.42,.62],[.55,.8,1.2]],v:[[1.0,1.04,1.18],[.27,.36,.64],[.2,1.15,.8]],j:[[1.18,1.18,.92],[.36,.52,.42],[.9,1.1,.45]],n:[[1.12,1.06,1.02],[.46,.54,.86],[1.1,.85,.8]],r:[[1.24,1.12,.94],[.52,.39,.44],[1.2,.9,.5]]};
const METAL=new Set('#9cabbd #aeb9c8 #d6e2e6 #dfe2e2 #8a93a8 #66738f #f0c14b #c8963a #dcae52 #a8782c #b8863a #e0a840 #c07a24 #e8d8a0 #ffffff #474660 #e8eef2 #b9c6d6 #f4f8ff #e0e9f5 #e4ecf6 #8c9cb2 #9fb0c4 #8a6024 #f0d890'.split(' ')),SKIN=new Set('#e6a878 #c98858 #d8a070 #a8683c #d8906a #f0b68a'.split(' '));
const kindOf=c=>METAL.has(c)?1:SKIN.has(c)?2:0;
let idn=0;let RIG=0,DRAB=0;const nid=()=>.06+.88*((idn=(idn+.618034)%1)),bid=i=>i?RIG?Math.round((.53+.41*i)*256)/256:.05+.41*i:0;
function celPatch(s){const u=this.userData;Object.assign(s.uniforms,CU);s.uniforms.uK={value:new T.Vector2(u.k||0,u.id||0)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aK;varying vec2 vK;varying vec3 vO;uniform vec2 uK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK+uK;vO=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vK;varying vec3 vO;uniform float uPx;uniform vec4 uScn;uniform vec3 uLit,uShade,uRim;float gN=0.,gS=1.;vec3 gL=vec3(0.,1.,0.);')
  .replace('#include <gradientmap_pars_fragment>','').replace('#include <lights_toon_pars_fragment>',`varying vec3 vViewPosition;struct ToonMaterial{vec3 diffuseColor;};
void RE_Direct_Toon(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 c,const in ToonMaterial m,inout ReflectedLight r){gL=l.direction;gN=dot(n,l.direction);gS=l.color.g/max(directionalLights[0].color.g,.001);}
void RE_IndirectDiffuse_Toon(const in vec3 i,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 c,const in ToonMaterial m,inout ReflectedLight r){}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon`)
  .replace(/vec3 outgoingLight = [^;]*;/,`vec3 b=diffuseColor.rgb,N=normal,V=normalize(vViewPosition);float kd=floor(vK.x+.5),w=.015+fwidth(gN)*.6;
if(uPx>.5&&kd!=4.&&kd!=5.&&vK.y>.01){vec3 q=vO*42.,e=fwidth(q),c=floor(q);float a=(1.-smoothstep(.45,1.1,max(e.x,max(e.y,e.z)))),h=fract(sin(dot(c,vec3(12.99,78.23,37.72)))*43758.5),g=fract(sin(dot(floor(c/4.),vec3(39.35,11.14,83.16)))*24634.6);gN+=(h-.5)*.16*a;
b*=1.+(h>.82?.08:h<.18?-.09:0.)*a;if(vK.y>.5&&kd!=2.){float m=g*.62+h*.38;b*=1.-(kd==1.?.11:.17)*step(m,.3)*a+(kd==1.?.16:.07)*step(.76,m)*a;}}
if(uScn.w>0.&&kd!=4.&&kd!=5.&&vK.y<.5){b*=uScn.rgb;if(uPx>.5){vec3 q=vO*28.,e=fwidth(q),c=floor(q+.01);float a=1.-smoothstep(.6,1.6,max(e.x,max(e.y,e.z))),h=fract(sin(dot(c,vec3(12.99,78.23,37.72)))*43758.5),g=fract(sin(dot(floor(c/5.),vec3(39.35,11.14,83.16)))*24634.6),m=g*.6+h*.4;b*=1.-(.26*step(m,.34)+.12*step(h,.2)-.16*step(.8,m))*a*uScn.w;gN+=(h-.5)*.2*a;}}
float lit=min(smoothstep(.04-w,.04+w,gN),smoothstep(.38,.62,gS)),deep=1.-smoothstep(-.6-w,-.6+w,gN);
vec3 sh=mix(b,b*b*1.3,.4)*uShade;if(kd==2.)sh=b*uShade*vec3(1.5,1.08,.92);
float ndv=max(dot(N,V),0.),ndh=max(dot(N,normalize(gL+V)),0.);
vec3 outgoingLight=mix(sh,b*uLit,lit)*mix(1.,.8,deep);
if(kd==1.){float ry=reflect(-V,N).y,f=fwidth(ry)+.03;outgoingLight*=mix(1.,.62,smoothstep(-.02+f,-.02-f,ry)*smoothstep(-.62-f,-.62+f,ry));outgoingLight+=(b*.5+.16)*uLit*smoothstep(.42-f,.42+f,ry)*smoothstep(.78+f,.78-f,ry)*mix(.22,.7,lit);outgoingLight+=uLit*.75*smoothstep(.955,.965,ndh)*lit;}
else if(kd==3.)outgoingLight+=(b+.05)*uLit*.75*smoothstep(.86,.88,ndh)*smoothstep(.965,.945,ndh)*lit;
if(kd==4.)outgoingLight=b*1.25;else if(kd!=5.)outgoingLight+=uRim*(b*.6+.1)*smoothstep(.66,.74,1.-ndv)*smoothstep(-.25,.1,gN)*mix(.35,.8,gS);`)
  .replace('#include <opaque_fragment>',`#include <opaque_fragment>
#ifdef OPAQUE
gl_FragColor.a=kd==5.?1.:clamp(vK.y,0.,.95);
#endif`)}
class Cel extends T.MeshToonMaterial{constructor(p){super(p);this.onBeforeCompile=celPatch;this.customProgramCacheKey=()=>'cel4'}}
mat=function(c,tex,k){const key=(RIG?'!':'')+c+(tex||'')+'|'+(k??'');let m=mats.get(key);if(!m){m=new Cel({color:C(c),map:tex?TX[tex]:null});m.userData={k:k??kindOf(c),id:bid(tex?.31:nid())};mats.set(key,m)}return m};
vmat=function(tx){let m=vmats.get(tx);if(!m){m=new Cel({vertexColors:true,map:tx||null});m.userData={k:0,id:0};vmats.set(tx,m)}return m};
/* ---- 精簡模型 ----
   和原模型共用頂點，只是把格子狀的頂點往隔壁併，另外排一份三角形接在索引後面，所以之後改頂點位置也會跟著動。
   thin(g) 回傳精簡的三角形；bake 把它放在索引的後半段，畫之前用 drawRange 選前半或後半。 */
const near=(n,k)=>{const P=Array.from({length:k+1},(_,i)=>Math.round(i*n/k)),o=[];for(let i=0;i<=n;i++)o.push(P.reduce((a,b)=>Math.abs(b-i)<Math.abs(a-i)?b:a));return o},half=(n,k)=>near(n,Math.min(n,Math.max(k,Math.ceil(n/2))));
/* 小於 3.5 公分的零件（鉚釘、繩結）在精簡模型裡省略 */
const tiny=(P,v,n)=>{for(let k=0;k<3;k++){let a=9,b=-9;for(let i=v;i<v+n;i++){const x=P[i*3+k];if(x<a)a=x;if(x>b)b=x}if(b-a>.035)return false}return true};
function thin(g){const q=g.parameters||{},n=g.attributes.position.count;let f;if(!g.index)return null;
  if(g.loft){const{K,n:c}=g.loft,m=c+1,R_=half(K,2),S=half(c,4),e=(K+1)*m;f=v=>v>=e?v:R_[v/m|0]*m+S[v%m]}
  else if(g.type==='SphereGeometry'){const w=q.widthSegments,m=w+1,S=half(w,5),R_=half(q.heightSegments,3);if(n!==m*(q.heightSegments+1))return null;f=v=>R_[v/m|0]*m+S[v%m]}
  else if(g.type==='LatheGeometry'){const s=q.segments,m=q.points.length,S=half(s,q.phiLength>6?5:2);if(n!==m*(s+1))return null;const R_=m>7?half(m-1,4):null;f=v=>S[v/m|0]*m+(R_?R_[v%m]:v%m)}
  else if(g.type==='CylinderGeometry'){const s=q.radialSegments,m=s+1,e=m*(q.heightSegments+1),S=half(s,4);if(q.openEnded||s<6)return null;f=v=>{if(v<e)return(v/m|0)*m+S[v%m];const u=(v-e)%(s+m);return u<s?v:v-u+s+S[u-s]}}
  else if(g.type==='BoxGeometry'&&q.widthSegments===3)f=v=>{const u=v%16,x=u%4,y=u>>2;return v-u+(y>1?12:0)+(x>1?3:0)};
  else return null;
  const I=g.index.array,o=[],p=g.attributes.position.array,eq=(a,b)=>a===b||p[a*3]===p[b*3]&&p[a*3+1]===p[b*3+1]&&p[a*3+2]===p[b*3+2];for(let i=0;i<I.length;i+=3){const a=f(I[i]),b=f(I[i+1]),c=f(I[i+2]);if(!eq(a,b)&&!eq(b,c)&&!eq(a,c))o.push(a,b,c)}return o}
/* 人和野獸的陰影一律用精簡模型，場景物件（prop）的陰影維持原樣；畫面上，觀眾和遠景在像素模式用精簡的；其他東西離鏡頭 LODD 公尺以上才用。自動畫質降到第 2 級後全部用精簡的 */
const LODD=5,pick_=(g,lo)=>{const n=g.hi;if(n)g.setDrawRange(lo?n:0,lo?g.index.count-n:n)};
T.Mesh.prototype.onBeforeShadow=function(){pick_(this.geometry,!this.geometry.prop)};T.Mesh.prototype.onAfterShadow=function(){pick_(this.geometry,false)};
T.Mesh.prototype.onBeforeRender=function(r,s,c){const g=this.geometry;if(!g.hi)return;const e=this.matrixWorld.elements,p=c.matrixWorld.elements,far=(e[12]-p[12])**2+(e[13]-p[13])**2+(e[14]-p[14])**2>LODD*LODD;pick_(g,SET.auto&&ql>=2||!clean&&(this.isInstancedMesh||g.big||far&&!g.prop))};
/* 併成一個網格：保留每個零件的顏色、材質種類、編號 */
bake=function(G,keep=[]){const by=new Map();for(const m of G.children)if(m.isMesh&&!m.isInstancedMesh&&!keep.includes(m)&&m.material.isMeshToonMaterial&&!m.material.vertexColors&&m.visible&&!m.children.length){const k=m.material.map||null;if(!by.has(k))by.set(k,[]);by.get(k).push(m)}
  for(const[k,Q]of by){let nv=0,ni=0;const lo=[];for(const m of Q){const g=m.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
    const P=new Float32Array(nv*3),N_=new Float32Array(nv*3),U=new Float32Array(nv*2),Cc=new Float32Array(nv*3),K_=new Float32Array(nv*2),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),n3=new T.Matrix3();let v=0,i=0;
    for(const m of Q){m.updateMatrix();n3.getNormalMatrix(m.matrix);const g=m.geometry,a=g.attributes,c=m.material.color,u=m.material.userData,id=bid(m.userData.id??nid()),n=a.position.count,e=m.matrix.elements,ne=n3.elements,p=a.position.array,q=a.normal.array,uv=a.uv&&a.uv.array,vc_=a.color&&a.color.array,vk=a.aK&&a.aK.array;
      for(let j=0;j<n;j++){const x=p[j*3],y=p[j*3+1],z=p[j*3+2],s=(v+j)*3;P[s]=e[0]*x+e[4]*y+e[8]*z+e[12];P[s+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[s+2]=e[2]*x+e[6]*y+e[10]*z+e[14];const X=q[j*3],Y=q[j*3+1],Z=q[j*3+2],A=ne[0]*X+ne[3]*Y+ne[6]*Z,B_=ne[1]*X+ne[4]*Y+ne[7]*Z,D=ne[2]*X+ne[5]*Y+ne[8]*Z,l=Math.hypot(A,B_,D)||1;N_[s]=A/l;N_[s+1]=B_/l;N_[s+2]=D/l;
        Cc[s]=c.r;Cc[s+1]=c.g;Cc[s+2]=c.b;if(vc_&&m.material.vertexColors){Cc[s]=vc_[j*3];Cc[s+1]=vc_[j*3+1];Cc[s+2]=vc_[j*3+2]}K_[(v+j)*2]=u.k||0;K_[(v+j)*2+1]=id;if(uv){U[(v+j)*2]=uv[j*2];U[(v+j)*2+1]=uv[j*2+1]}}
      const flip=m.matrix.determinant()<0;if(g.index){const ix=g.index.array;for(let j=0;j<ix.length;j+=3){I[i++]=ix[j]+v;I[i++]=ix[j+(flip?2:1)]+v;I[i++]=ix[j+(flip?1:2)]+v}}else for(let j=0;j<n;j+=3){I[i++]=v+j;I[i++]=v+j+(flip?2:1);I[i++]=v+j+(flip?1:2)}
      const small=g.type!=='ShapeGeometry'&&g.type!=='CircleGeometry'&&tiny(P,v,n),th=small?[]:thin(g)||(g.index?g.index.array:Array.from({length:n},(_,j)=>j));for(let j=0;j<th.length;j+=3)lo.push(th[j]+v,th[j+(flip?2:1)]+v,th[j+(flip?1:2)]+v);
      v+=n;G.remove(m);g.dispose()}
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('normal',new T.BufferAttribute(N_,3));ge.setAttribute('uv',new T.BufferAttribute(U,2));ge.setAttribute('color',new T.BufferAttribute(Cc,3));ge.setAttribute('aK',new T.BufferAttribute(K_,2));const J=new I.constructor(ni+lo.length);J.set(I);J.set(lo,ni);ge.setIndex(new T.BufferAttribute(J,1));ge.hi=ni;ge.setDrawRange(0,ni);
    const r=new T.Mesh(ge,vmat(k));r.castShadow=Q[0].castShadow;r.receiveShadow=Q[0].receiveShadow;r.baked=1;G.add(r)}return G};
/* ---- 花紋：高解析，乾淨的線 ---- */
function stex(n,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d');fill(q,'#fff',0,0,n,n);q.scale(n/8,n/8);fn(q);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
const pth=(q,c,P,w)=>{q.beginPath();P.forEach((p,i)=>i?p.length>2?q.quadraticCurveTo(...p):q.lineTo(...p):q.moveTo(...p));if(w){q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.stroke()}else{q.fillStyle=c;q.fill()}};
Object.assign(TX,{
  tiger:stex(128,q=>{for(const[x,y,d]of[[0,1,1],[4,2.6,-1],[0,4.4,1],[4,6,-1],[1,7.4,1]])pth(q,'#3a2030',[[x,y],[x+1.6,y+.7*d,x+3.6,y+.1],[x+1.6,y+1.5*d,x,y+.75]])},2,2),
  lace:stex(64,q=>{for(let i=0;i<4;i++){fill(q,'#c88a80',i*2+.55,0,.9,8);fill(q,'#8a4850',i*2+.55,3.4,.9,.7)}},7,1),
  mail:stex(64,q=>{for(let y=0;y<4;y++)for(let x=-1;x<4;x++){q.beginPath();q.arc(x*2+1+(y%2),y*2+1.2,1.02,.35,2.8);q.strokeStyle='#6f7894';q.lineWidth=.55;q.stroke()}},6,6),
  pleat:stex(64,q=>{fill(q,'#b0b0cc',0,0,1.6,8);fill(q,'#7c80a8',0,0,.7,8)},8,1),
  quilt:stex(64,q=>{for(const p of[[[0,0],[8,8]],[[8,0],[0,8]]])pth(q,'#a88c80',p,.5)},7,3),
  wood:stex(64,q=>{for(const x of[0,2.7,5.4]){fill(q,'#a07a68',x,0,.35,8);pth(q,'#d8b8a4',[[x+1.4,0],[x+1.9,4,x+1.3,8]],.25)}},2,1),
  jag:stex(128,q=>{for(const[x,y,r]of[[1.6,1.6,1.15],[5.6,2.6,1.25],[2.9,5.4,1.2],[6.7,6.6,1.1],[.4,7.6,.6]]){q.beginPath();q.arc(x,y,r,.3,5.6);q.strokeStyle='#4a2418';q.lineWidth=.62;q.stroke();q.beginPath();q.arc(x,y,.35,0,7);q.fillStyle='#b87848';q.fill()}},3,2),
  lamel:stex(64,q=>{for(let y=0;y<2;y++){fill(q,'#6a4c40',0,y*4,8,.5);for(let x=0;x<4;x++){fill(q,'#8a6858',x*2+(y%2),y*4,.35,4);q.beginPath();q.arc(x*2+1+(y%2),y*4+1.4,.3,0,7);q.fillStyle='#5a3c34';q.fill()}}},7,3),
  scale:stex(64,q=>{for(let y=0;y<4;y++)for(let x=-1;x<4;x++){q.beginPath();q.arc(x*2+1+(y%2),y*2,1.05,.05,3.1);q.strokeStyle='#8a4a28';q.lineWidth=.5;q.stroke()}},7,4)});
['#2c55a8','#9a2f36','#3c7050','#5b4180'].forEach((c,i)=>{const t=TX['shield'+i]=stex(256,q=>{fill(q,'#eef0ee',0,0,8,8);fill(q,c,4,0,4,4);fill(q,c,0,4,4,4);fill(q,'#f0c14b',3.55,0,.9,8);fill(q,'#f0c14b',0,3.75,8,.9);q.fillStyle='#f0c14b';for(const[x,y]of[[1.8,2],[6.2,6]]){q.beginPath();for(let k=0;k<10;k++){const a=k*.6283-1.571,r=k%2?.38:.9;q.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}q.fill()}});t.wrapS=t.wrapT=T.ClampToEdgeWrapping});
/* ---- 基本形狀換成圓潤的版本（原本的程式碼呼叫同一組名字，所以全部一起變好） ---- */
const M_=(ge,c,t,k)=>new T.Mesh(ge,mat(vc(c),t,k));
/* 不畫墨線的花紋 */
const deco=m=>{m.userData.id=0;return m};
box=(w,h,d,c,t)=>{const m=Math.min(w,h,d);if(m<.021||Math.max(w,h,d)<.075){const q=M_(new T.BoxGeometry(w,h,d),c,t);if(m<.021)q.userData.id=0;return q}
  const r=Math.min(m*.32,.03),ge=new T.BoxGeometry(w,h,d,3,3,3),p=ge.attributes.position,n=ge.attributes.normal,H=[w/2,h/2,d/2],v=[0,0,0];for(let i=0;i<p.count;i++){let l=0;const o=[p.getX(i),p.getY(i),p.getZ(i)];for(let k=0;k<3;k++){const s=Math.sign(o[k]),e=Math.abs(o[k])>H[k]-.0001;o[k]=s*(H[k]-r);v[k]=e?s:0;l+=v[k]*v[k]}l=Math.sqrt(l)||1;p.setXYZ(i,o[0]+v[0]/l*r,o[1]+v[1]/l*r,o[2]+v[2]/l*r);n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return M_(ge,c,t)};
cyl=(a,b,h,c,t,n=8)=>M_(new T.CylinderGeometry(a,b,h,Math.max(a,b)<.05?8:n<5?n:Math.max(a,b)>.24?26:14),c,t);
ball=(r,c,t)=>M_(new T.SphereGeometry(r,r>.08?16:8,r>.08?11:6),c,t);
/* 旋轉成形。prof＝[[半徑,高度]…] 由下往上；a＝[起,迄] 角度，0 是正面、往右為正 */
function lathe(prof,c,t,{sx=1,sz=1,n,a,k}={}){let g;const P=prof.map(p=>new T.Vector2(Math.max(p[0],.0005),p[1]));if(a){const l=(a[1]-a[0])*Math.PI/180;g=new T.LatheGeometry(P,n||Math.max(3,Math.ceil(Math.abs(l)*2.6)),Math.PI-a[1]*Math.PI/180,l)}else g=new T.LatheGeometry(P,n||18);if(sx!==1||sz!==1)g.scale(sx,1,sz);return M_(g,c,t,k)}
/* 甲片：有厚度的弧形板，下緣 r0,y0、上緣 r1,y1 */
const lame=(r0,y0,r1,y1,c,t,o={})=>{const h=o.th||.016;return lathe([[r0-h,y0],[r0,y0],[r1,y1],[r1-h,y1],[r0-h,y0]],c,t,o)};
/* 沿著曲線長出來的形狀：四肢、毛髮、角、羽毛、獸身。P＝[[右,上,前]…]，R＝各點粗細 */
function loft(P,R,c,t,{n=8,w=1,h=1,sub=3,ref,k}={}){n=Math.min(n,14);sub=Math.min(sub,4);const V_=P.map(p=>L(...p)),K=(V_.length-1)*sub,cv_=V_.length>2?new T.CatmullRomCurve3(V_):new T.LineCurve3(V_[0],V_[1]),q=[];for(let i=0;i<=K;i++)q.push(cv_.getPoint(i/K));
  const all=q[K].clone().sub(q[0]).normalize(),rf=ref?L(...ref):Math.abs(all.y)>.75?new T.Vector3(0,0,1):UP,p=[],nm=[],uv=[],ix=[],d=new T.Vector3(),s=new T.Vector3(),u=new T.Vector3(),m=n+1;
  for(let i=0;i<=K;i++){d.subVectors(q[Math.min(K,i+1)],q[Math.max(0,i-1)]).normalize();s.crossVectors(d,rf).normalize();u.crossVectors(s,d);const f=i/sub,a=Math.min(R.length-1,f|0),b=Math.min(R.length-1,a+1),z=f-a,e=z*z*(3-2*z),r=R[a]+(R[b]-R[a])*e;
    for(let j=0;j<=n;j++){const o=j/n*6.2832,x=Math.cos(o),y=Math.sin(o);p.push(q[i].x+s.x*x*r*w+u.x*y*r*h,q[i].y+s.y*x*r*w+u.y*y*r*h,q[i].z+s.z*x*r*w+u.z*y*r*h);const A=x/w,B_=y/h,l=Math.hypot(A,B_);nm.push((s.x*A+u.x*B_)/l,(s.y*A+u.y*B_)/l,(s.z*A+u.z*B_)/l);uv.push(j/n,i/K)}}
  for(let i=0;i<K;i++)for(let j=0;j<n;j++){const a=i*m+j;ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}
  for(const e of[0,K]){const o=p.length/3;d.subVectors(q[e?K:1],q[e?K-1:0]).normalize().multiplyScalar(e?1:-1);p.push(q[e].x,q[e].y,q[e].z);nm.push(d.x,d.y,d.z);uv.push(.5,e?1:0);for(let j=0;j<n;j++)e?ix.push(e*m+j,e*m+j+1,o):ix.push(e*m+j+1,e*m+j,o)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  {const a=ix[0]*3,b=ix[1]*3,e=ix[2]*3,x1=p[b]-p[a],y1=p[b+1]-p[a+1],z1=p[b+2]-p[a+2],x2=p[e]-p[a],y2=p[e+1]-p[a+1],z2=p[e+2]-p[a+2];if((y1*z2-z1*y2)*nm[a]+(z1*x2-x1*z2)*nm[a+1]+(x1*y2-y1*x2)*nm[a+2]<0)for(let i=0;i<ix.length;i+=3){const z=ix[i];ix[i]=ix[i+1];ix[i+1]=z}}
  g.setIndex(ix);g.loft={K,n};return M_(g,c,t,k)}
/* 刀刃：中線＋兩側寬度，菱形剖面，刀背和刀鋒兩種顏色。刀鋒朝 +X（f=1 時朝前） */
function blade(P,wb,we,th,cb='#b9c6d6',ce='#e0e9f5',f=0){const n=P.length,G=new T.Group();for(const e of[0,1]){const v=[],C_=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1,s=e?we[i]:-wb[i],h=th/2*Math.min(1,(wb[i]+we[i])/.012);return[[P[i][0],P[i][1],h],[P[i][0]+y/l*s,P[i][1]-x/l*s,0],[P[i][0],P[i][1],-h]]};
    for(let i=0;i<n-1;i++){const a=C_(i),b=C_(i+1),tri=(...q)=>{for(const z of e?q:[q[0],q[2],q[1]])v.push(...z)};tri(a[0],a[1],b[1]);tri(a[0],b[1],b[0]);tri(a[2],b[1],a[1]);tri(a[2],b[2],b[1])}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();const m=M_(g,e?ce:cb,0,1);m.userData.id=.5;if(f)m.rotation.y=Math.PI/2;G.add(m)}return G.children.slice()}
/* 平面花紋（眼睛、紋章）：面朝前 */
function deca(P,c,k=0){const s=new T.Shape();P.forEach((p,i)=>i?p.length>2?s.quadraticCurveTo(-p[0],p[1],-p[2],p[3]):s.lineTo(-p[0],p[1]):s.moveTo(-p[0],p[1]));const g=new T.ShapeGeometry(s,6);g.rotateY(Math.PI);return deco(M_(g,c,0,k))}
const disc=(a,b,c,k)=>{const g=new T.CircleGeometry(1,14);g.scale(a,b,1);g.rotateY(Math.PI);return deco(M_(g,c,0,k))};
/* ---- 後製：墨線、泛光、調色；清晰模式再加一次反鋸齒 ---- */
let rt2,fx2,clean=false;
/* ---- 像素色盤 ----
   十七個色系各六階，暗部往紫轉、亮部往黃轉（像素畫的上色習慣），再加兩組灰階。
   預先算好每個顏色對應的兩個色盤色和混合比例，著色器只要查表。 */
const PALH=[[25,.17],[45,.16],[62,.13],[85,.15],[125,.14],[155,.12],[195,.1],[235,.12],[262,.15],[295,.17],[340,.16],[55,.06],[250,.065],[262,.1],[30,.1],[50,.12],[75,.1]],PALL=[.17,.31,.45,.6,.76,.9];
function palette(){const o=[],put=(L_,C_,H)=>{const h=H*Math.PI/180,a=C_*Math.cos(h),b=C_*Math.sin(h),l=(L_+.3963377774*a+.2158037573*b)**3,m=(L_-.1055613458*a-.0638541728*b)**3,s=(L_-.0894841775*a-1.291485548*b)**3,g=x=>{x=Math.min(1,Math.max(0,x));return x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055};o.push([g(4.0767416621*l-3.3077115913*m+.2309699292*s),g(-1.2684380046*l+2.6097574011*m-.3413193965*s),g(-.0041960863*l-.7034186147*m+1.707614701*s)])},
  turn=(h,to,k)=>{let d=((to-h+540)%360)-180;return h+d*k};
  for(const[h,c]of PALH)PALL.forEach((l,i)=>{const k=(i-2.5)/2.5;put(l,c*[.6,.9,1,1,.85,.45][i],k<0?turn(h,295,-k*.28):turn(h,95,k*.22))});
  for(const[h,c]of[[275,.035],[70,.02]])for(const l of[.12,.24,.37,.5,.64,.78,.9])put(l,c,h);put(.985,.01,95);return o}
function palLUT(){const lab=c=>{const f=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4,r=f(c[0]),g=f(c[1]),b=f(c[2]),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]},
  P=palette(),Q=P.map(lab),n=P.length,D_=new Uint8Array(1024*64*4);
  for(let r=0;r<32;r++)for(let g=0;g<32;g++)for(let b=0;b<32;b++){const c=lab([r/31,g/31,b/31]);let A=0,da=9;for(let i=0;i<n;i++){const q=Q[i],d=(c[0]-q[0])**2+1.6*((c[1]-q[1])**2+(c[2]-q[2])**2);if(d<da){da=d;A=i}}
    const a=Q[A];let B=A,t=0,db=da;for(let i=0;i<n;i++){if(i===A)continue;const q=Q[i],x=q[0]-a[0],y=q[1]-a[1],z=q[2]-a[2],l=x*x+y*y+z*z;if(l>.05)continue;const k=Math.min(.5,((c[0]-a[0])*x+(c[1]-a[1])*y+(c[2]-a[2])*z)/l);if(k<=.02)continue;const d=(c[0]-a[0]-x*k)**2+1.6*((c[1]-a[1]-y*k)**2+(c[2]-a[2]-z*k)**2)+l*.02;if(d<db){db=d;B=i;t=k}}
    const e=(g*1024+b*32+r)*4,f=((g+32)*1024+b*32+r)*4;for(let k=0;k<3;k++){D_[e+k]=P[A][k]*255+.5;D_[f+k]=P[B][k]*255+.5}D_[e+3]=t*255;D_[f+3]=255}
  const x=new T.DataTexture(D_,1024,64);x.minFilter=x.magFilter=T.NearestFilter;x.needsUpdate=true;return x}
const POSTF=`varying vec2 v;uniform sampler2D t,z;uniform vec2 px;uniform float hurt,grey,th,cl;uniform sampler2D lut;uniform float rim;
float D(vec2 o){float d=texture2D(z,v+o*px).r;return .1*80./(80.-d*79.9);}
float B(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p/2.);float m=a.x*2.+a.y*3.-4.*a.x*a.y,n=b.x*2.+b.y*3.-4.*b.x*b.y;return (4.*m+n)/16.;}
/* 分組：編號的尾數，1 自己金、2 隊友綠、3 敵人暗紅 */
vec4 TM(float a){float k=mod(floor(a*1024.+.5),4.);return k<.5?vec4(.84,.8,.7,0.):k<1.5?vec4(1.,.56,.07,1.):k<2.5?vec4(.04,.86,.32,1.):vec4(.62,.13,.08,.9);}
void main(){vec4 c4=texture2D(t,v);vec3 c=c4.rgb;vec2 q=v*2.-1.;
vec3 bl=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;vec2 r=vec2(cos(a),sin(a))*px;bl+=max(texture2D(t,v+r*mix(3.,th*4.,cl)).rgb-1.05,0.);if(cl>.5)bl+=max(texture2D(t,v+r.yx*th*9.).rgb-1.05,0.)*.5;}c+=min(bl,vec3(4.))*.07;
float d=D(vec2(0.)),mn=d;vec2 at_=vec2(0.);float hit=0.;
for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a),sin(a))*th;if(cl<.5){if(i>3)break;o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);}float e=D(o);if(d-e>.13+e*.03)hit+=1.;if(e<mn){mn=e;at_=o;}}
float ln=(cl>.5?smoothstep(.5,2.5,hit):step(.5,hit))*(1.-smoothstep(13.,20.,mn));
if(ln>0.){vec3 s=texture2D(t,v+at_*px*1.5).rgb;c=mix(c,s*.13+vec3(.012,.006,.018),ln*.96);if(cl>.5&&mn<9.5){float a=texture2D(t,v+at_*px).a;if(a>.5&&a<.97){vec4 q4=TM(a);c=mix(c,q4.rgb*.75,q4.a*ln*.8);}}}
float a0=c4.a,ie=0.;if(a0<.97&&a0>.01&&d<13.){vec2 e=vec2(cl>.5?th*.5:1.,0.);for(int i=0;i<4;i++){vec2 o=i==0?e:i==1?-e:i==2?e.yx:-e.yx;if(cl<.5&&(i==1||i==3))continue;float a=texture2D(t,v+o*px).a;if(a<.97&&a>.01&&abs(a-a0)>.012)ie+=cl>.5?.5:1.;}
c=mix(c,c*c*.35+c*.12,min(ie,1.)*(1.-ln)*mix(.55,.9,cl)*(1.-smoothstep(mix(4.,7.,cl),mix(7.,12.,cl),d)));}
bool rm=ln>.5;if(cl<.5&&rim>0.&&ln<.5&&!(a0<.97&&a0>.5&&d<11.)){float r=0.,ra=0.;for(int i=0;i<12;i++){vec2 o=i<4?(i==0?vec2(2.,0.):i==1?vec2(-2.,0.):i==2?vec2(0.,2.):vec2(0.,-2.)):i<8?(i==4?vec2(1.,1.):i==5?vec2(-1.,1.):i==6?vec2(1.,-1.):vec2(-1.,-1.)):(i==8?vec2(1.,0.):i==9?vec2(-1.,0.):i==10?vec2(0.,1.):vec2(0.,-1.));float a=texture2D(t,v+o*px).a,e=D(o);if(a<.97&&a>.5&&e<9.5&&d-e>.35+e*.04){r=1.;ra=a;}}vec4 tc=TM(ra);c=mix(c,tc.rgb,r*max(rim,tc.a));rm=r>0.;}
c=pow(clamp(c,0.,1.),vec3(1./2.2));
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07-grey);c=mix(c,c*c*(3.-2.*c),.28);
float vg=dot(q,q);c*=1.-.2*vg*vg*.45;c=mix(c,vec3(.62,.05,.08),clamp(hurt*(vg*.75-.1),0.,.85));
if(cl<.5&&(a0>=.97||a0<=.5)&&!rm){c=pow(floor(pow(c,vec3(.85))*15.+.25+B(gl_FragCoord.xy)*.5)/15.,vec3(1./.85));}else if(cl<.5){vec3 i=floor(clamp(c,0.,1.)*31.+.5);vec2 u=vec2((i.b*32.+i.r+.5)/1024.,(i.g+.5)/64.);vec4 A=texture2D(lut,u);c=A.a>.35+.17*B(gl_FragCoord.xy)?texture2D(lut,u+vec2(0.,.5)).rgb:A.rgb;}gl_FragColor=vec4(c,1.);}`;
const FXF=`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 L_=vec3(.299,.587,.114),m=texture2D(t,v).rgb;float a=dot(texture2D(t,v+vec2(-1.,-1.)*px).rgb,L_),b=dot(texture2D(t,v+vec2(1.,-1.)*px).rgb,L_),c=dot(texture2D(t,v+vec2(-1.,1.)*px).rgb,L_),d=dot(texture2D(t,v+px).rgb,L_),M=dot(m,L_),lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));
vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078),k=1./(min(abs(g.x),abs(g.y))+r);g=clamp(g*k,-8.,8.)*px;vec3 A=.5*(texture2D(t,v+g*(1./3.-.5)).rgb+texture2D(t,v+g*(2./3.-.5)).rgb),B_=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb);float q=dot(B_,L_);gl_FragColor=vec4(q<lo||q>hi?A:B_,1.);}`;
const init0=init;init=function(){if(R)return ok;if(!init0())return false;const gl=R.getContext(),bf=gl.blendFuncSeparate.bind(gl);
  // 半透明特效不改寫零件編號
  gl.blendFuncSeparate=(a,b,c,d)=>c===gl.ONE&&d===gl.ONE_MINUS_SRC_ALPHA?bf(a,b,gl.ZERO,gl.ONE):bf(a,b,c,d);
  R.shadowMap.type=T.PCFShadowMap;rt.dispose();rt=new T.WebGLRenderTarget(RW,RH,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(RW,RH)});rt2=new T.WebGLRenderTarget(RW,RH,{depthBuffer:false});
  const u=post.material.uniforms;u.t.value=rt.texture;u.z.value=rt.depthTexture;u.cl={value:0};u.lut={value:palLUT()};u.rim={value:.8};post.material.dispose();post.material=new T.ShaderMaterial({uniforms:u,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:POSTF});
  fx2=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:rt2.texture},px:u.px},depthTest:false,vertexShader:post.material.vertexShader,fragmentShader:FXF}));fx2.frustumCulled=false;fx2.sc=new T.Scene();fx2.sc.add(fx2);sun.shadow.normalBias=.03;shadowQ(1024);return true};
let shq=1024;function shadowQ(n){shq=n;const on=n>0;R.shadowMap.enabled=on;sun.castShadow=on;if(on){n=clean?n*2:n;sun.shadow.mapSize.set(n,n);sun.shadow.radius=clean?1.5:1;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}
const resize0=resize;resize=function(w,h){const c=SET.pix>=3;resize0(w,h);if(!ok)return;rt2.setSize(w,h);const u=post.material.uniforms;u.cl.value=c?1:0;CU.uPx.value=c?0:1;u.th.value=c?Math.max(1,h/560):1;R.domElement.style.imageRendering=c?'auto':'';if(c!==clean){clean=c;shadowQ(shq)}};
function present(){if(!clean){R.setRenderTarget(null);R.render(post.sc,post.cam);return}R.setRenderTarget(rt2);R.render(post.sc,post.cam);R.setRenderTarget(null);R.render(fx2.sc,post.cam)}
/* ---- 刀光：尾巴漸淡、中間亮邊緣有顏色 ---- */
trail=function(o,b,c,foe){let t=o.tr;if(!t||t.done){const n=16,m=3,ge=new T.BufferGeometry(),cl=new Float32Array(n*m*4),e=C(foe===2?'#b040ff':foe?'#ff8a2a':o.tc||'#58c8ff'),w=C(foe===2?'#f0d8ff':foe?'#fff0c0':'#ffffff');
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[e,e,w][j],a=Math.pow(i/(n-1),1.3)*[0,.55,.95][j];cl.set([q.r,q.g,q.b,a],(i*m+j)*4)}ge.setAttribute('position',new T.BufferAttribute(new Float32Array(n*m*3),3));ge.setAttribute('color',new T.BufferAttribute(cl,4));const ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j;ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}ge.setIndex(ix);
    t=o.tr={pts:[],m:new T.Mesh(ge,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,fog:false})),n,k:m};t.m.frustumCulled=false;scene3.add(t.m);trails.push(t)}
  t.pts.push([b,c]);if(t.pts.length>t.n)t.pts.shift();t.l=o.tl||.14};
stepTrails=function(dt){for(let i=trails.length;i--;){const t=trails[i];t.l-=dt;if(t.l<.08&&t.pts.length>1)t.pts.shift();const a=t.m.geometry.attributes.position,q=t.pts.length;for(let j=0;j<t.n;j++){const p=t.pts[Math.max(0,q-t.n+j)];if(!p)continue;const[b,c]=p;a.setXYZ(j*3,b.x,b.y,b.z);a.setXYZ(j*3+1,b.x+(c.x-b.x)*.62,b.y+(c.y-b.y)*.62,b.z+(c.z-b.z)*.62);a.setXYZ(j*3+2,c.x,c.y,c.z)}a.needsUpdate=true;if(t.l<=0){t.done=1;scene3.remove(t.m);t.m.geometry.dispose();trails.splice(i,1)}}};
