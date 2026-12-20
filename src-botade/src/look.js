/* =====================================================================
   BOT-ADE · look: sky dome + sun, time of day (morning → golden hour),
   post-processing, street detail, stand dressing, and sale "juice".
   ===================================================================== */
const LOOK={f:.05,fT:.05,weather:'sunny',sky:null,lamps:[],bulbs:[],lampLights:[],birds:[],flies:[],coins:[],pour:0,menuTex:null,menuPrice:-1,flare:null};

/* ---------- post-processing (skipped on slow machines) ---------- */
let composer=null,finalPass=null;
const FINAL={uniforms:{tDiffuse:{value:null},exposure:{value:1.0},sat:{value:1.14},vig:{value:.9},warm:{value:0},time:{value:0},retro:{value:0},aspect:{value:1.6}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float exposure,sat,vig,warm,time,retro,aspect;varying vec2 vUv;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 uv=vUv;if(retro>.5){vec2 g=vec2(240.*aspect,240.);uv=(floor(uv*g)+.5)/g;}
    vec3 c=aces(texture2D(tDiffuse,uv).rgb*exposure);
    float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);
    c*=mix(vec3(.97,1.,1.04),vec3(1.05,1.,.94),smoothstep(.2,.85,l));
    c*=mix(vec3(1.),vec3(1.08,.98,.86),warm);
    vec2 p=vUv-.5;c*=1.-vig*dot(p,p)*.7;
    c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41667))-.055,step(.0031308,c));
    c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/220.;
    if(retro>.5){float l=dot(c,vec3(.3,.59,.11));l=pow(l,1.9);l=floor(l*6.+.5)/6.;c=vec3(.2,1.,.45)*(l*1.15+.015);
      float sl=.78+.22*sin(vUv.y*240.*6.2832);c*=sl;vec2 q=vUv-.5;c*=1.-dot(q,q)*1.4;c+=vec3(0.,.035,.01);}
    gl_FragColor=vec4(c,1.);}`};
function initPost(){
  // soft studio environment so bots, glass and coins pick up reflections
  const e=new THREE.Scene();e.background=new THREE.Color('#6E8FAA');const pan=(c,x,y,z,w,h,ry,rx)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);e.add(m);};
  pan('#D8E6F0',0,9,0,14,14,0,Math.PI/2);pan('#2F5A26',0,-8,0,30,30,0,Math.PI/2);pan('#C9A876',-10,2,0,6,12,Math.PI/2);pan('#7FA7C4',10,2,0,6,12,Math.PI/2);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(e,.04).texture;pm.dispose();
  if(LOW||PARAMS.has('nopost'))return;
  const pr=Math.min(devicePixelRatio,1.5),sz=new THREE.Vector2(innerWidth*pr,innerHeight*pr);
  const rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{type:THREE.HalfFloatType,samples:renderer.capabilities.isWebGL2?4:0});
  composer=new THREE.EffectComposer(renderer,rt);composer.addPass(new THREE.RenderPass(scene,camera));
  composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(sz.x/2,sz.y/2),.32,.5,1.25));
  finalPass=new THREE.ShaderPass(FINAL);composer.addPass(finalPass);renderer.toneMapping=THREE.NoToneMapping;
  const asp=()=>finalPass.uniforms.aspect.value=innerWidth/innerHeight;asp();addEventListener('resize',()=>{const s=renderer.getDrawingBufferSize(new THREE.Vector2());composer.setSize(s.x,s.y);asp();});}
function renderFrame(t){const post=composer&&!LOOK.noPost,tm=post?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;if(renderer.toneMapping!==tm){renderer.toneMapping=tm;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true);});}
  if(post){finalPass.uniforms.time.value=t%10;composer.render();}else{renderer.toneMappingExposure=.95*(LOOK.exNow||1);renderer.render(scene,camera);}}

/* ---------- sky dome with a real sun ---------- */
function buildSky(){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color('#9CC98A')},sunDir:{value:V(0,1,0)},sunCol:{value:new THREE.Color()},sunAmt:{value:1},cloud:{value:0}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,hor,bot,sunCol,sunDir;uniform float sunAmt,cloud;varying vec3 vP;
   float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
   void main(){vec3 d=normalize(vP);float h=d.y;vec3 c=h>0.?mix(hor,top,pow(h,.55)):mix(hor,bot,clamp(-h*6.,0.,1.));
     float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(s,900.)*6.+pow(s,60.)*.5+pow(s,6.)*.18)*sunAmt;
     c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.92,.95,1.),cloud*.6);gl_FragColor=vec4(c,1.);}`});
  LOOK.sky=new THREE.Mesh(new THREE.SphereGeometry(260,32,16),m);LOOK.sky.renderOrder=-10;scene.add(LOOK.sky);scene.background=null;}

/* ---------- time of day: f 0 = morning, .5 = noon, .85 golden hour, 1 = sunset ---------- */
const TOD=[
  {f:0,   top:'#4A9BE2',hor:'#FFE9CF',sun:'#FFE2B5',si:1.6,hi:.35,ex:.8, warm:.3},
  {f:.45, top:'#2378D0',hor:'#A9DBFA',sun:'#FFF4E0',si:2.2,hi:.42,ex:.78,warm:0},
  {f:.8,  top:'#3466B8',hor:'#FFB677',sun:'#FFAE5C',si:2.0,hi:.32,ex:.82,warm:.4},
  {f:1,   top:'#2E4380',hor:'#FF7A55',sun:'#FF7F45',si:1.4,hi:.24,ex:.86,warm:.65}];
const _c1=new THREE.Color(),_c2=new THREE.Color();
function lerpTOD(f){let a=TOD[0],b=TOD[TOD.length-1];for(let i=0;i<TOD.length-1;i++)if(f>=TOD[i].f&&f<=TOD[i+1].f){a=TOD[i];b=TOD[i+1];break;}const k=(f-a.f)/Math.max(.001,b.f-a.f);
  const mix=(x,y)=>_c1.set(x).lerp(_c2.set(y),k).clone();return {top:mix(a.top,b.top),hor:mix(a.hor,b.hor),sun:mix(a.sun,b.sun),si:a.si+(b.si-a.si)*k,hi:a.hi+(b.hi-a.hi)*k,ex:a.ex+(b.ex-a.ex)*k,warm:a.warm+(b.warm-a.warm)*k};}
function setTOD(f){LOOK.f=f;const w=LOOK.weather,L=lerpTOD(f),u=LOOK.sky.material.uniforms;
  const grey=w==='rainy'?.85:w==='snowy'?.7:w==='cloudy'?.5:w==='chilly'?.35:0;const dim=w==='rainy'?.3:w==='snowy'?.5:w==='cloudy'?.6:w==='chilly'?.75:1;
  const g=new THREE.Color(w==='rainy'?'#7D8896':'#B7C3CE');u.top.value.copy(L.top).lerp(g,grey);u.hor.value.copy(L.hor).lerp(g.clone().offsetHSL(0,0,.08),grey);u.cloud.value=grey;
  if(w==='hot'&&f<.8){u.hor.value.lerp(new THREE.Color('#FFE9C7'),.35);}
  const el=.35+Math.sin(Math.PI*clamp(f*.92+.04,0,1))*.95,az=-1.1+f*2.3;const dir=V(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)*.6-.4).normalize();
  u.sunDir.value.copy(dir);u.sunCol.value.copy(L.sun);u.sunAmt.value=dim*(w==='hot'?1.4:1);
  sun.position.copy(dir).multiplyScalar(40);sun.color.copy(L.sun);sun.intensity=L.si*dim*(w==='hot'?1.12:1);hemi.intensity=L.hi*(w==='rainy'?.9:1);hemi.color.copy(u.hor.value).lerp(new THREE.Color('#FFFFFF'),.5);
  scene.fog.color.copy(u.hor.value).lerp(u.top.value,.3);
  if(finalPass){finalPass.uniforms.exposure.value=L.ex*(w==='rainy'?.78:w==='cloudy'?.9:1);finalPass.uniforms.warm.value=L.warm*(grey?.3:1);finalPass.uniforms.sat.value=w==='rainy'?.82:w==='cloudy'?1.0:1.16;}
  LOOK.exNow=L.ex*(w==='rainy'?.78:w==='cloudy'?.9:1);if(!finalPass)renderer.toneMappingExposure=1.05*L.ex;
  const night=clamp((f-.8)/.15,0,1)*(1)+(w==='rainy'?.6:0);LOOK.night=clamp(night,0,1);
  LOOK.bulbs.forEach(b=>b.material.emissiveIntensity=.15+LOOK.night*2.6);LOOK.lampLights.forEach(l=>l.intensity=LOOK.night*14);
  if(LOOK.flare){LOOK.flare.visible=w==='hot'||w==='sunny';}}

/* ---------- textures ---------- */
function noiseTex(base,cols,n,rep,fn){const t=canvasTex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=pick(cols);g.globalAlpha=rand(.15,.6);const s=rand(1,4);g.fillRect(rand(0,w),rand(0,h),s,s*rand(1,3));}g.globalAlpha=1;fn&&fn(g,w,h);});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);return t;}
function plankTex(){return canvasTex(256,256,(g,w,h)=>{g.fillStyle='#E9D2B0';g.fillRect(0,0,w,h);for(let i=0;i<6;i++){const y=i*h/6;g.fillStyle=i%2?'#E2C7A1':'#EDD8B8';g.fillRect(0,y,w,h/6);g.fillStyle='rgba(120,80,40,.35)';g.fillRect(0,y,w,2);
  for(let k=0;k<14;k++){g.fillStyle='rgba(140,95,50,.12)';g.fillRect(rand(0,w),y+rand(4,h/6-4),rand(20,90),1.5);}g.fillStyle='rgba(90,60,30,.5)';g.beginPath();g.arc(rand(10,w-10),y+h/12,2.5,0,6.28);g.fill();}});}

/* ---------- the street, dressed ---------- */
function buildLook(){
  buildSky();
  const g=W.g;
  // textured ground
  const grassT=noiseTex('#55B04A',['#3F9A3A','#6CC45A','#4FA544','#7DD06A','#3A8F35'],5000,[40,20],(c,w,h)=>{for(let i=0;i<60;i++){c.fillStyle=pick(['#FDE047','#FFFFFF','#F9A8D4','#C4B5FD']);c.beginPath();c.arc(rand(0,w),rand(0,h),rand(1.2,2.4),0,6.28);c.fill();}});
  LOOK.grassTex=grassT;LOOK.groundMat=new THREE.MeshStandardMaterial({map:grassT,roughness:.95});g.children.filter(m=>m.isMesh&&m.material&&m.material.color&&m.material.color.getHexString&&Math.abs(m.scale.x-120)<.1&&m.scale.z>5&&m.position.z!==14).forEach(m=>{m.material=LOOK.groundMat;});
  const road=g.children.find(m=>m.isMesh&&Math.abs(m.scale.x-120)<.1&&m.position.z===14);if(road)road.material=new THREE.MeshStandardMaterial({map:noiseTex('#40464F',['#30353C','#4B525C','#383E46','#555D68'],9000,[24,2]),roughness:.92});
  // crosswalk
  for(let i=0;i<7;i++)bx(g,.7,.03,4.6,-14+i*1.2,.02,14,mat('#F8FAFC',{roughness:.6}),false);
  // grass tufts + flowers (instanced)
  const tuft=new THREE.ConeGeometry(.07,.3,3);tuft.translate(0,.15,0);const N=LOW?600:2600;const im=new THREE.InstancedMesh(tuft,new THREE.MeshStandardMaterial({color:'#FFFFFF',roughness:.9}),N);
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),pos=new THREE.Vector3(),col=new THREE.Color();let n=0;
  const spot=()=>{for(let tries=0;tries<20;tries++){const x=rand(-40,40),z=Math.random()<.75?rand(-9,3.6):rand(17.5,24);if(Math.abs(x-STAND_X)<3.2&&z>-2.2)continue;if(z<-7&&Math.abs(((x+44)%11)-5.5)<4.4)continue;return [x,z];}return [rand(-40,-30),0];};
  for(;n<N;n++){const [x,z]=spot();pos.set(x,0,z);q.setFromEuler(new THREE.Euler(rand(-.25,.25),rand(0,6.28),rand(-.25,.25)));const s=rand(.7,1.5);sc.set(s,s*rand(.8,1.4),s);M.compose(pos,q,sc);im.setMatrixAt(n,M);im.setColorAt(n,col.set(pick(['#3F9A3A','#5BB84D','#4AA640','#6CC45A','#2F8A33'])));}
  im.receiveShadow=true;g.add(im);LOOK.tufts=im;
  const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshStandardMaterial({roughness:.6}),LOW?120:420);
  for(let i=0;i<fl.count;i++){const [x,z]=spot();pos.set(x,rand(.18,.3),z);sc.setScalar(rand(.8,1.4));M.compose(pos,q.identity(),sc);fl.setMatrixAt(i,M);fl.setColorAt(i,col.set(pick(['#F472B6','#FDE047','#FFFFFF','#A78BFA','#FB923C','#F87171'])));}
  g.add(fl);LOOK.flowers=fl;
  // street lamps
  for(const x of [-26,-14,14,26]){const l=new THREE.Group();l.position.set(x,0,9.1);g.add(l);cy(l,.09,.13,4.6,0,2.3,0,mat('#334155',{metalness:.6,roughness:.4}),10);bx(l,.9,.08,.08,.38,4.55,0,mat('#334155',{metalness:.6}));
    const b=sp(l,.22,.78,4.42,0,new THREE.MeshStandardMaterial({color:'#FFF7D6',emissive:'#FFD27A',emissiveIntensity:.2,roughness:.3}),12);LOOK.bulbs.push(b);
    cy(l,.26,.18,.2,.78,4.6,0,mat('#1E293B',{metalness:.5}),12);}
  [-1,1].forEach(k=>{const pl=new THREE.PointLight('#FFC978',0,18,2);pl.position.set(k*14,4.2,9.1);g.add(pl);LOOK.lampLights.push(pl);});
  // parked cars
  [[-18,'#EF4444'],[9,'#3B82F6'],[24,'#F8FAFC']].forEach(([x,c])=>car(g,x,11.3,c));
  // bench, hydrant, mailbox
  const bn=new THREE.Group();bn.position.set(8.5,0,8.2);bn.rotation.y=Math.PI;g.add(bn);bx(bn,2.4,.12,.6,0,.62,0,mat('#B45309'));bx(bn,2.4,.5,.1,0,1.05,-.28,mat('#B45309'));[-1,1].forEach(k=>bx(bn,.1,.62,.6,k*1.05,.31,0,mat('#1F2937',{metalness:.5})));
  const hy=new THREE.Group();hy.position.set(-6.5,0,8.4);g.add(hy);cy(hy,.22,.26,.8,0,.4,0,mat('#DC2626',{roughness:.4}),12);sp(hy,.22,0,.85,0,mat('#DC2626',{roughness:.4}),12);cy(hy,.08,.08,.5,0,.55,0,mat('#DC2626'),8).rotation.z=Math.PI/2;
  // hills + distant Bot City skyline
  LOOK.hills=[];[[-70,-80,38,'#6FBF5E'],[-20,-95,46,'#5AAE4E'],[40,-85,40,'#78C766'],[95,-90,44,'#64B657'],[-120,-90,40,'#5FB052']].forEach(([x,z,r,c])=>{const h=sp(g,r,x,-r*.62,z,mat(c,{roughness:1}),24);h.castShadow=false;LOOK.hills.push(h);});
  const sky=LOOK.skyline=new THREE.Group();sky.position.set(0,0,-120);g.add(sky);const bm=mat('#9DB7CF',{roughness:.9}),bm2=mat('#B5CADC',{roughness:.9});
  for(let i=0;i<22;i++){const w=rand(5,10),h=rand(10,30);bx(sky,w,h,6,-90+i*8.5+rand(-2,2),h/2,rand(-8,8),i%2?bm:bm2,false);}
  bx(sky,9,52,9,6,26,0,mat('#A8C3D9'),false);const crown=sp(sky,5,6,54,0,new THREE.MeshStandardMaterial({color:'#39E75F',emissive:'#39E75F',emissiveIntensity:.6}),16);crown.scale.set(1,.6,1);
  // birds + butterflies
  for(let i=0;i<7;i++){const b=new THREE.Group();const wm=mat('#1F2937');const l=bx(b,.6,.04,.16,-.28,0,0,wm,false),r=bx(b,.6,.04,.16,.28,0,0,wm,false);b.userData={l,r,a:rand(0,6.28),R:rand(14,30),h:rand(16,24),v:rand(.12,.25),cx:rand(-20,20)};g.add(b);LOOK.birds.push(b);}
  for(let i=0;i<6;i++){const b=new THREE.Group();const c=pick(['#F472B6','#FDE047','#60A5FA','#FB923C']);const wm=new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.5});
    const l=new THREE.Mesh(new THREE.PlaneGeometry(.22,.18),wm),r=l.clone();l.position.x=-.11;r.position.x=.11;l.geometry.translate(-.0,0,0);b.add(l,r);b.userData={l,r,o:V(rand(-12,12),rand(.6,1.6),rand(-3,3)),p:rand(0,6.28)};g.add(b);LOOK.flies.push(b);}
  // sun glare sprite
  const ft=canvasTex(128,128,(c)=>{const r=c.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,240,200,.9)');r.addColorStop(.25,'rgba(255,220,150,.35)');r.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=r;c.fillRect(0,0,128,128);});
  LOOK.flare=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));LOOK.flare.scale.set(60,60,1);scene.add(LOOK.flare);
  dressStand();buildSigns();buildRival();buildPlaces();buildSeasonFX();prepSeasonArt();}
function car(g,x,z,c){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);const body=mat(c,{roughness:.25,metalness:.35});
  const b=bx(t,4.2,.8,1.9,0,.75,0,body);const cab=bx(t,2.3,.75,1.75,-.2,1.5,0,body);
  bx(t,2.1,.6,1.78,-.2,1.52,0,new THREE.MeshStandardMaterial({color:'#1E293B',roughness:.05,metalness:.6}));
  [[-1.35,.95],[-1.35,-.95],[1.35,.95],[1.35,-.95]].forEach(([wx,wz])=>{const w=cy(t,.38,.38,.3,wx,.38,wz,mat('#111827'),14);w.rotation.x=Math.PI/2;});
  [[2.11,.6],[2.11,-.6]].forEach(([hx,hz])=>bx(t,.04,.18,.3,hx,.85,hz,new THREE.MeshStandardMaterial({color:'#FFF7D6',emissive:'#FFF2C4',emissiveIntensity:.4}),false));}

/* ---------- dressing the stand: planks, bunting, string lights, plants, live chalkboard ---------- */
function dressStand(){const s=W.stand;
  W.standMat.map=plankTex();W.standMat.needsUpdate=true;
  // bunting across the awning front
  const cols=['#EF4444','#FACC15','#22C55E','#3B82F6','#F472B6','#FB923C'];
  for(let i=0;i<13;i++){const tri=new THREE.Mesh(new THREE.ConeGeometry(.17,.36,3),mat(cols[i%cols.length],{roughness:.6}));tri.rotation.z=Math.PI;tri.rotation.y=Math.PI/6;tri.position.set(-2.4+i*.4,3.06-Math.sin(i/12*Math.PI)*.18,2.46);s.add(tri);}
  // string lights along the posts' top
  for(let i=0;i<14;i++){const x=-2.3+i*4.6/13;const b=sp(s,.07,x,3.18-Math.sin(i/13*Math.PI)*.2,2.52,new THREE.MeshStandardMaterial({color:'#FFF7D6',emissive:pick(['#FDE047','#FB923C','#F472B6','#7DD3FC']),emissiveIntensity:.3,roughness:.3}),8);LOOK.bulbs.push(b);}
  // potted plants + a little lemon tree
  [[-2.75,2.2],[2.75,2.2]].forEach(([x,z])=>{const p=new THREE.Group();p.position.set(x,0,z);W.g.add(p);cy(p,.36,.28,.6,0,.3,0,mat('#C2410C',{roughness:.7}),14);sp(p,.42,0,.85,0,mat('#3E9B47',{roughness:.9}),12);
    for(let k=0;k<5;k++)sp(p,.08,Math.cos(k*1.3)*.32,1.05+rand(-.1,.1),Math.sin(k*1.3)*.32,mat(pick(['#F472B6','#FDE047','#FFFFFF'])),8);});
  const lt=new THREE.Group();lt.position.set(-3.6,0,.2);W.g.add(lt);cy(lt,.5,.4,.8,0,.4,0,mat('#F8FAFC',{roughness:.5}),16);cy(lt,.07,.1,1.4,0,1.4,0,mat('#8B5A2B'),8);sp(lt,.9,0,2.5,0,mat('#3E9B47',{roughness:.9}),14);
  for(let k=0;k<8;k++){const l=sp(lt,.13,Math.cos(k*.8)*.75,2.3+Math.sin(k*1.7)*.4,Math.sin(k*.8)*.75,mat('#FACC15',{roughness:.4}),10);l.scale.set(1.2,.9,.9);}
  // chalkboard A-frame that always shows today's price
  const cb=new THREE.Group();cb.position.set(3.4,0,3.0);cb.rotation.y=-.45;W.g.add(cb);
  [-1,1].forEach(k=>{const f=bx(cb,1.2,1.6,.07,0,.85,k*.25,mat('#8B5A2B'));f.rotation.x=k*.16;});
  LOOK.menuTex=canvasTex(256,320,()=>{});const face=new THREE.Mesh(new THREE.PlaneGeometry(1.02,1.36),new THREE.MeshStandardMaterial({map:LOOK.menuTex,roughness:.95}));face.position.set(0,.9,.3);face.rotation.x=-.16;cb.add(face);drawMenu();}
function drawMenu(){if(!LOOK.menuTex||!S||LOOK.menuPrice===S.price)return;LOOK.menuPrice=S.price;const c=LOOK.menuTex.image,g=c.getContext('2d'),w=c.width,h=c.height;
  g.fillStyle='#1F3A2E';g.fillRect(0,0,w,h);g.strokeStyle='#8B5A2B';g.lineWidth=14;g.strokeRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<40;i++)g.fillRect(rand(10,w-10),rand(10,h-10),rand(10,40),2);
  g.textAlign='center';g.fillStyle='#FDE68A';g.font='700 46px Fredoka, sans-serif';g.fillText(PROD().name,w/2,70);g.fillStyle='#FFFFFF';g.font='500 28px Fredoka, sans-serif';g.fillText(S.product==='cocoa'?'hot cocoa':'fresh lemonade',w/2,110);
  g.fillStyle='#FACC15';g.beginPath();g.ellipse(w/2,165,36,26,0,0,6.28);g.fill();g.fillStyle='#22C55E';g.beginPath();g.ellipse(w/2+34,140,14,7,-.6,0,6.28);g.fill();
  g.fillStyle='#FFFFFF';g.font='700 70px Fredoka, sans-serif';g.fillText(money(S.price),w/2,262);g.font='500 24px Fredoka, sans-serif';g.fillText('per cup',w/2,296);LOOK.menuTex.needsUpdate=true;}

/* ---------- sale juice: pour, coin arc, hearts ---------- */
function pourFx(){LOOK.pour=.55;}
function coinArc(from){const m=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.04,16),MB.coin);m.rotation.x=Math.PI/2;W.g.add(m);const to=W.items.jar.getWorldPosition(new THREE.Vector3()).add(V(0,.6,0));
  LOOK.coins.push({m,a:from.clone(),b:to,t:0,d:.6});}
function hearts(p){burst(p.x,p.y+1.6,p.z,{n:7,color:'#F472B6',up:2.2,spread:.8,g:1.5,life:1,size:.16});burst(p.x,p.y+1.6,p.z,{n:5,color:'#FDE047',up:2.6,spread:1,g:2,life:.8,size:.1});}
function tickLook(dt,t){
  if(Math.abs(LOOK.fT-LOOK.f)>.001)setTOD(LOOK.f+(LOOK.fT-LOOK.f)*Math.min(1,dt*1.5));
  drawMenu();tickSeason(dt,t);if(PLACESETS.beach&&PLACESETS.beach.visible)PLACESETS.beach.sea.position.y=.05+Math.sin(t*.8)*.04;
  LOOK.birds.forEach(b=>{const u=b.userData;u.a+=u.v*dt;b.position.set(u.cx+Math.cos(u.a)*u.R,u.h+Math.sin(u.a*2)*1.2,-12+Math.sin(u.a)*u.R*.5);b.rotation.y=-u.a;const f=Math.sin(t*9+u.R)*.6;u.l.rotation.z=f;u.r.rotation.z=-f;});
  LOOK.flies.forEach(b=>{const u=b.userData;u.p+=dt;b.position.set(u.o.x+Math.sin(u.p*.7)*2,u.o.y+Math.sin(u.p*2.3)*.4,u.o.z+Math.cos(u.p*.5)*1.5);b.rotation.y=u.p*.7;const f=Math.sin(t*18+u.p)*1.1;u.l.rotation.y=f;u.r.rotation.y=-f;});
  if(LOOK.flare&&LOOK.flare.visible){const d=LOOK.sky.material.uniforms.sunDir.value;LOOK.flare.position.copy(camera.position).add(d.clone().multiplyScalar(200));LOOK.flare.material.opacity=(LOOK.weather==='hot'?.9:.55)*(1-LOOK.night*.6);}
  const P=W.items.pit;if(P){if(LOOK.pour>0){LOOK.pour-=dt;const k=Math.sin(clamp(1-LOOK.pour/.55,0,1)*Math.PI);P.rotation.z=-k*.75;P.position.y=1.54+k*.25;if(Math.random()<.5)burst(-.9,2.0,1.1,{n:2,color:'#FDE047',up:.6,spread:.4,size:.08,life:.35});}else{P.rotation.z*=.8;P.position.y=1.54;}}
  for(let i=LOOK.coins.length-1;i>=0;i--){const c=LOOK.coins[i];c.t+=dt/c.d;const k=Math.min(1,c.t);const p=c.a.clone().lerp(c.b,k);p.y+=Math.sin(k*Math.PI)*2.2;c.m.position.copy(p);c.m.rotation.z+=dt*14;
    if(k>=1){W.g.remove(c.m);LOOK.coins.splice(i,1);burst(c.b.x,c.b.y,c.b.z,{n:12,color:'#FDE047',up:2,spread:1.2,size:.12,life:.5});sfx('coin');}}
  if(LOOK.night>.05){LOOK.bulbs.forEach((b,i)=>{if(i>=8)b.material.emissiveIntensity=(.15+LOOK.night*2.4)*(.85+.15*Math.sin(t*3+i));});}}
