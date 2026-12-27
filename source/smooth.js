/* smooth.js 順暢：減少進場、換地圖、打鬥中的停頓，畫面不變
   插在 V3 的最後、return 之前。五件事：
   1. 著色器（顯示卡用的小程式）在載入畫面就先準備好，而且用過就一直留著。
      three.js 會在最後一個使用它的材質消失時把它刪掉，下次再重做一次；擊中的星光每次都是新材質，所以每次擊中都可能停一下。
   2. 地板和牆的像素貼圖在選單和沙盒裡一小段一小段先畫好（scene-pixel.js 的 run_）。
   3. 一個人的影子原本要畫二、三十次，改成併成一份、只畫一次。零件的位置、大小、藏起來都跟著原本的零件。
   4. 自動畫質關陰影時不改燈光設定，否則全部著色器要重做，越慢的電腦停越久。
   5. 好幾個敵人同時出現時，一格只做一個人的模型，其他人晚一兩格出現。
   新增材質種類（透明、雙面、有沒有貼圖、頂點色…的新組合）時，加進 warmG；tests/smooth.js 會檢查打鬥中有沒有臨時準備的著色器。 */

/* ---- 1. 著色器 ---- */
let pinned=0;const pin=()=>{const P=R.info.programs;for(;pinned<P.length;pinned++)P[pinned].usedTimes++};
const warmG=()=>{const G=new T.Group(),tx=TX.wood,geo=(n)=>{const g=new T.PlaneGeometry(.001,.001),c=g.attributes.position.count;if(n)g.setAttribute('color',new T.BufferAttribute(new Float32Array(c*n).fill(1),n));g.setAttribute('aK',new T.BufferAttribute(new Float32Array(c*2),2));return g},g0=geo(0),g3=geo(3),g4=geo(4),bare=g=>{g=g.clone();g.deleteAttribute('normal');return g},n0_=bare(g0),n4=bare(g4),VM=XFX.sfxLab.VM,skg=n=>{const g=geo(n),c=g.attributes.position.count;g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(c*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(c*4),4));return g},k3=skg(3),sb=new T.Skeleton([new T.Bone()]);
  const put_=(m,g=g0,inst)=>{const o=inst?new T.InstancedMesh(g,m,1):new T.Mesh(g,m);if(inst){o.setMatrixAt(0,new T.Matrix4());if(inst>1)o.setColorAt(0,C('#fff'))}o.frustumCulled=false;o.castShadow=o.receiveShadow=true;G.add(o)};
  const cel=p=>{const m=new Cel(p);m.userData={k:0,id:0};return m},B=p=>new T.MeshBasicMaterial(p),D=T.DoubleSide,K=T.BackSide;
  // 人物、武器、場景：單色或頂點色，有沒有貼圖，隱身時半透明；雙面的布
  for(const v of[false,true]){const g=v?g3:g0;for(const map of[null,tx])for(const transparent of[false,true])put_(cel({vertexColors:v,map,transparent}),g);put_(cel({vertexColors:v,side:D}),g)}
  put_(cel({vertexColors:true}),g3,2);put_(B({fog:false}),g0,2);   // 觀眾、火星
  // 會彎的布：平常、隱身、被打到閃光
  const skin=m=>{const q=new T.SkinnedMesh(k3,m);q.bind(sb,new T.Matrix4());q.boundingSphere=new T.Sphere();q.frustumCulled=false;q.castShadow=q.receiveShadow=true;G.add(q)};
  for(const map of[null,tx])for(const transparent of[false,true])skin(cel({vertexColors:true,map,transparent}));skin(B({}));
  // 地圖上的障礙物
  put_(new T.MeshToonMaterial({vertexColors:true,gradientMap:grad}),g3);put_(new T.MeshLambertMaterial({vertexColors:true}),g3);
  // 特效：光圈、煙、血跡、箭、警示、刀光、遠景
  for(const fog of[false,true])for(const side of[T.FrontSide,D])for(const transparent of[false,true])put_(B({fog,side,transparent}));
  const F=p=>B({fog:false,...p}),tr={transparent:true};
  put_(F({map:tx,...tr}));put_(F({map:tx,side:K}));put_(F({map:tx,side:K,...tr}));put_(F({map:tx,side:K,alphaTest:.5}));put_(F({side:K,...tr}));
  put_(F({vertexColors:true}),g3);put_(F({vertexColors:true,side:D,...tr}),g3);put_(F({vertexColors:true,side:D,...tr}),n4);put_(F({side:D,...tr}),n0_);put_(VM,n4);
  {const s=new T.Sprite(new T.SpriteMaterial({map:tx,fog:false,transparent:true}));s.scale.setScalar(.001);s.frustumCulled=false;G.add(s)}
  return G};
/* 準備失敗也不能擋住遊戲：頂多跟以前一樣，用到時才準備 */
const warm=()=>warm_().catch(e=>console.warn('smooth',e));
/* 載入畫面時呼叫：先擺好選單的場景，請瀏覽器在背景準備著色器，同時畫牆；最後真的畫一次。最多等 4 秒，超過就先開選單 */
async function warm_(){if(!init())return;theme_();pin();const G=warmG();scene3.add(G);const sh=proxyWarm(G);G.position.set(0,.5,0);cam.position.set(0,1,3);cam.lookAt(0,.5,0);scene3.updateMatrixWorld();cam.updateMatrixWorld();
  try{R.setRenderTarget(rt);const a=R.compileAsync(scene3,cam);R.setRenderTarget(clean?rt2:null);const b=R.compileAsync(post.sc,post.cam);R.setRenderTarget(null);const c=clean&&R.compileAsync(fx2.sc,post.cam);
    await new Promise(r=>setTimeout(r));for(const k of['k','v','j','n'])once(k+'w',PIX[k].wall);
    const done=await Promise.race([Promise.all([a,b,c]).then(()=>1),new Promise(r=>setTimeout(r,4000))]);
    if(done){R.setRenderTarget(rt);R.render(scene3,cam);present()}}catch(e){console.warn('smooth',e)}
  pin();sh();scene3.remove(G);G.traverse(m=>{if(m.geometry&&!m.isSprite)m.geometry.dispose();if(m.material&&m.material!==XFX.sfxLab.VM)m.material.dispose()})}
const theme_=()=>{if(theme!==bgk){setTheme(bgk);sun.position.multiplyScalar(GS);weather()}};

/* ---- 2. 地板和牆先畫好：選單每格最多 5 毫秒，打鬥中只用 1.5 毫秒，已經在掉格就先不做 ---- */
const PQ=[...'jnrkv'].flatMap(k=>[[k+'f',()=>floorOf(k)()],...(PIX[k].wall?[[k+'w',PIX[k].wall]]:[])]);
function prepPx(dt){while(PQ.length&&OC[PQ[0][0]])PQ.shift();if(!PQ.length)return;const busy=coop&&!coop.box;if(busy&&dt>.02)return;
  if(!busy){const k=SET.map>0&&MAP.ALL[SET.map-1],i=k?PQ.findIndex(q=>q[0][0]===k&&!OC[q[0]]):-1;if(i>0)PQ.unshift(...PQ.splice(i,1))}
  try{run_(...PQ[0],busy?1.5:5)}catch(e){if(e!==LATE)throw e}}

/* ---- 3. 影子併成一份 ----
   用骨架網格：每個零件當一根骨頭，骨頭的位置就是零件的位置；零件藏起來時骨頭縮成一點。
   會變形的布、有鏤空貼圖的零件不併，照原本的方式畫。 */
const DM=new T.MeshDepthMaterial(),PXM={[T.FrontSide]:new T.MeshBasicMaterial(),[T.DoubleSide]:new T.MeshBasicMaterial({side:T.DoubleSide})};
class Bones{constructor(n){this.n=n;let s=Math.max(4,Math.ceil(Math.sqrt(n*4)/4)*4);this.boneMatrices=new Float32Array(s*s*4);this.boneTexture=new T.DataTexture(this.boneMatrices,s,s,T.RGBAFormat,T.FloatType);this.boneTexture.needsUpdate=true;this.bones=[];this.frame=-1}update(){}computeBoneTexture(){return this}dispose(){this.boneTexture.dispose()}}
const matOf=m=>m.om||m.gm||m.material,canMerge=m=>{const a=matOf(m),g=m.geometry;return m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&!Array.isArray(a)&&a.visible&&!(a.alphaTest>0)&&!m.customDepthMaterial&&PXM[a.side]&&g.attributes.position&&!g.attributes.position.isInterleavedBufferAttribute&&!g.morphAttributes.position&&!g.soft};
function proxyMake(L){const by={};for(const m of L){const s=matOf(m).side;(by[s]||(by[s]=[])).push(m)}const bn=new Bones(L.length),out={L,bn,ms:[],id:new Map(L.map((m,i)=>[m,i])),gv:L.map(m=>m.geometry.attributes.position.version),ge:L.map(m=>m.geometry)};
  for(const s in by){let nv=0,ni=0;const Q=by[s].map(m=>{const g=m.geometry,lo=g.hi&&!g.prop,I=g.index,a=lo?g.hi:0,b=lo?I.count:g.hi||(I?I.count:g.attributes.position.count),q={m,g,a,b,nv};nv+=g.attributes.position.count;ni+=b-a;return q});
    const P=new Float32Array(nv*3),S=new Uint16Array(nv*4),W_=new Float32Array(nv*4),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let i=0;
    for(const{m,g,a,b,nv:o}of Q){const p=g.attributes.position,n=p.count,x=g.index&&g.index.array,k=out.id.get(m);P.set(p.array.subarray(0,n*3),o*3);for(let j=0;j<n;j++){S[(o+j)*4]=k;W_[(o+j)*4]=1}for(let j=a;j<b;j++)I[i++]=o+(x?x[j]:j)}
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('skinIndex',new T.BufferAttribute(S,4));ge.setAttribute('skinWeight',new T.BufferAttribute(W_,4));ge.setIndex(new T.BufferAttribute(I,1));
    const k=new T.SkinnedMesh(ge,PXM[s]);k.skeleton=bn;k.bindMode='attached';k.customDepthMaterial=DM;k.boundingSphere=new T.Sphere();k.frustumCulled=false;k.castShadow=true;k.visible=false;k.matrixAutoUpdate=false;scene3.add(k);out.ms.push(k)}
  return out}
function proxyFree(q){if(!q)return;for(const k of q.ms){scene3.remove(k);k.geometry.dispose()}q.bn.dispose()}
const prox=new Map(),csh_=[];
/* 每次畫影子前：看零件有沒有換過，更新骨頭，暫時關掉零件自己的影子 */
function proxySync(o,root){const now=[],vis=new Map(),walk=(m,v)=>{v=v&&m.visible;if(m.isMesh&&canMerge(m)){vis.set(m,v&&m.castShadow&&matOf(m).visible);if(m.castShadow)now.push(m)}for(const c of m.children)walk(c,v)};walk(root,true);
  let q=prox.get(o),bad=!q||now.some(m=>!q.id.has(m));
  if(q)for(let i=0;i<q.L.length;i++){const m=q.L[i];if(!vis.has(m))continue;if(m.geometry!==q.ge[i])bad=1;else if(m.geometry.attributes.position.version!==q.gv[i]){m.geometry.soft=1;bad=1}}
  if(bad){proxyFree(q);const L=now.filter(m=>!m.geometry.soft);if(!L.length){prox.delete(o);return}prox.set(o,q=proxyMake(L))}
  const M=q.bn.boneMatrices;for(let i=0;i<q.L.length;i++){const m=q.L[i];if(vis.get(m)){M.set(m.matrixWorld.elements,i*16);m.castShadow=false;csh_.push(m)}else M.fill(0,i*16,i*16+16)}q.bn.boneTexture.needsUpdate=true;for(const k of q.ms)k.visible=true}
function proxyWarm(G){const L=[];for(const side of[T.FrontSide,T.DoubleSide]){const m=new T.Mesh(new T.PlaneGeometry(.001,.001),PXM[side]);G.add(m);L.push(m)}const q=proxyMake(L);for(const k of q.ms)k.visible=true;return()=>proxyFree(q)}
function proxyInit(){const S=R.shadowMap,r0=S.render;S.render=function(A,s,c){if(s!==scene3||!A.length||!SHON)return r0.call(this,A,s,c);
  for(const o of rigs.values())if(o.root.visible&&o.root.parent)proxySync(o,o.root);
  try{r0.call(this,A,s,c)}finally{for(const m of csh_)m.castShadow=true;csh_.length=0;for(const q of prox.values())for(const k of q.ms)k.visible=false}};}

/* ---- 4. 關陰影：影子強度設 0、不再更新 ---- */
let SHON=true;
shadowQ=function(n){shq=n;SHON=n>0;sun.castShadow=true;R.shadowMap.enabled=true;sun.shadow.intensity=SHON?1:0;sun.shadow.autoUpdate=SHON;if(!SHON)n=512;n=clean?n*2:n;if(sun.shadow.mapSize.x!==n||!SHON){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.needsUpdate=!SHON}sun.shadow.radius=clean?1.5:1};

{const i0=init;init=function(){const f=!R,r=i0();if(f&&r)proxyInit();return r};
const r0=render;render=function(L,cm,dt){if(!init())return false;prepPx(dt);if(coop&&rigs.size){let n=0;L=L.filter(a=>rigs.has(a.id)||!n++)}const r=r0(L,cm,dt);for(const[o,q]of prox)if(!o.root.parent){proxyFree(q);prox.delete(o)}pin();return r};
const c0=clear;clear=function(){c0();for(const q of prox.values())proxyFree(q);prox.clear()}}
