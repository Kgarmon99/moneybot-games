/* =====================================================================
   BOT-ADE · engine: three.js setup, MoneyBot rigs (same models and emotes
   as the MoneyVerse games), particles, sound, the talking narrator.
   ===================================================================== */
if(THREE.ColorManagement){THREE.ColorManagement.legacyMode=false;THREE.ColorManagement.enabled=true;}
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const PARAMS = new URLSearchParams(location.search);
const TEST = PARAMS.has('test');
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const rand = (a,b) => a + Math.random()*(b-a), ri = (a,b) => Math.floor(rand(a,b+1)), pick = a => a[Math.floor(Math.random()*a.length)];
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = c => (c<0?'−':'') + '$' + (Math.abs(c)/100).toFixed(2);
const LOW = PARAMS.has('low') || (navigator.hardwareConcurrency||4) <= 2;

let renderer, scene, camera, sun, hemi;
const BOX = new THREE.BoxGeometry(1,1,1), MATS = {};
function mat(c,o={}){const k=c+JSON.stringify(o);return MATS[k]||(MATS[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.02},o)));}
function bx(g,w,h,d,x,y,z,m,cast=true){const o=new THREE.Mesh(BOX,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=cast&&!LOW;o.receiveShadow=true;g.add(o);return o;}
function cy(g,rt,rb,h,x,y,z,m,seg=20){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y,z);o.castShadow=!LOW;o.receiveShadow=true;g.add(o);return o;}
function sp(g,r,x,y,z,m,seg=16){const o=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(8,seg*.6|0)),m);o.position.set(x,y,z);o.castShadow=!LOW;g.add(o);return o;}
function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;}

function initThree(){
  renderer=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:!LOW,powerPreference:'high-performance',preserveDrawingBuffer:TEST});
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=!LOW;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();scene.background=new THREE.Color('#7CC7F2');scene.fog=new THREE.Fog('#BFE3F7',95,200);
  camera=new THREE.PerspectiveCamera(40,1,.3,400);
  hemi=new THREE.HemisphereLight(0xFFFFFF,0x6B8E5A,.9);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xFFF1D6,1.6);sun.position.set(-18,30,22);sun.castShadow=!LOW;sun.shadow.mapSize.set(1024,1024);
  const c=sun.shadow.camera;c.left=-26;c.right=26;c.top=22;c.bottom=-14;c.near=1;c.far=90;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun);
  addEventListener('resize',resize);resize();initPost();}
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,window.QUALPR||(LOW?1:1.5)));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;
  camera.fov=innerWidth<innerHeight?60:40;camera.updateProjectionMatrix();const c=$('#confetti');c.width=innerWidth;c.height=innerHeight;}
function project(x,y,z){const v=V(x,y,z).project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,on:v.z<1&&v.z>-1};}

/* ----- MoneyBot rigs (lifted from the MoneyVerse engine) ----- */
const GLTF={},MB={};
function setupMaterials(){
  MB.face=new THREE.MeshStandardMaterial({color:'#05070D',roughness:.18,metalness:.1});
  MB.coin=new THREE.MeshStandardMaterial({color:'#FBBF24',roughness:.35,metalness:.45,emissive:'#F59E0B',emissiveIntensity:.3});
  MB.hero=new THREE.MeshStandardMaterial({color:'#F8FAFC',roughness:.24,metalness:.05});
  const em=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:1,roughness:.6});
  MB.eye={g:em('#16A34A','#22C55E'),y:em('#D97706','#F59E0B'),b:em('#0369A1','#38BDF8'),p:em('#9D174D','#F472B6')};}
function parseGLB(b64){const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer;return new Promise((res,rej)=>new THREE.GLTFLoader().parse(bin,'',res,rej));}
function emoteClips(){const out=[],J=MB_ASSETS.joints.map(n=>THREE.PropertyBinding.sanitizeNodeName(n));for(const name in MB_ASSETS.clips){const c=MB_ASSETS.clips[name],tr=[];c.tracks.forEach(t=>{const nm=J[t.j];if(t.p==='r')tr.push(new THREE.QuaternionKeyframeTrack(nm+'.quaternion',t.k,t.v));else if(t.p==='t')tr.push(new THREE.VectorKeyframeTrack(nm+'.position',t.k,t.v));else tr.push(new THREE.VectorKeyframeTrack(nm+'.scale',t.k,t.v));});out.push(new THREE.AnimationClip(name,c.dur,tr));}return out;}
let blobT=null;
function blob(sz){if(!blobT)blobT=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,0,0,.4)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.set(sz,sz,1);m.renderOrder=1;return m;}
function makeRig(gltf,body,height,eye){
  const model=THREE.SkeletonUtils.clone(gltf.scene),eyes=[];
  model.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;o.castShadow=!LOW;const n=(o.material&&o.material.name)||'';
    if(n==='Silver')o.material=body;else if(n==='eyes'){o.material=MB.eye[eye||'g'];eyes.push(o);}else if(n==='Face'||n==='Hat')o.material=MB.face;else if(n==='Coin')o.material=MB.coin;else if(!n)o.material=body;});
  const root=new THREE.Group();root.add(model);const mixer=new THREE.AnimationMixer(model),acts={};gltf.animations.forEach(c=>acts[c.name]=mixer.clipAction(c));acts.Idle.play();mixer.update(Math.random()*1.5);
  const box=new THREE.Box3().setFromObject(model),h=box.max.y-box.min.y,s=height/h;model.position.y=-box.min.y;root.scale.setScalar(s);
  const rig={root,model,mixer,acts,eyes,cur:'Idle',bones:{},body,h:height};model.traverse(o=>{if(o.isBone)rig.bones[o.name]=o;});
  mixer.addEventListener('finished',()=>rigPlay(rig,'Idle'));root.add(blob(4.6));return rig;}
function rigPlay(rig,name,once){const a=rig.acts[name];if(!a||(rig.cur===name&&!once))return;const prev=rig.acts[rig.cur];a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=false;a.play();if(prev&&prev!==a)prev.crossFadeTo(a,.2,false);rig.cur=name;}

/* ----- particles: soft sprites for splashes, coins, rain ----- */
const FX={p:[],geo:null,mesh:null,N:600};
function initFX(){const g=new THREE.BufferGeometry();const pos=new Float32Array(FX.N*3),col=new Float32Array(FX.N*3),sz=new Float32Array(FX.N);
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('size',new THREE.BufferAttribute(sz,1));
  const tex=canvasTex(64,64,(c)=>{const r=c.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,64,64);});
  const m=new THREE.ShaderMaterial({uniforms:{map:{value:tex},sc:{value:innerHeight}},vertexShader:'attribute float size;varying vec3 vC;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*600./-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform sampler2D map;varying vec3 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);if(t.a<.02)discard;gl_FragColor=vec4(vC,t.a);}',transparent:true,depthWrite:false,vertexColors:true});
  FX.geo=g;FX.mesh=new THREE.Points(g,m);FX.mesh.frustumCulled=false;scene.add(FX.mesh);}
function burst(x,y,z,o={}){const n=o.n||10;for(let i=0;i<n;i++){if(FX.p.length>=FX.N)FX.p.shift();const a=Math.random()*6.283,s=rand(.3,1)*(o.spread||1.6);
  FX.p.push({x,y,z,vx:Math.cos(a)*s,vy:rand(.5,1.2)*(o.up||2.4),vz:Math.sin(a)*s,g:o.g==null?8:o.g,life:o.life||.6,max:o.life||.6,size:o.size||.12,c:new THREE.Color(o.color||'#FDE047')});}}
function stepFX(dt){const P=FX.p;for(let i=P.length-1;i>=0;i--){const p=P[i];p.life-=dt;if(p.life<=0){P.splice(i,1);continue;}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;}
  const pos=FX.geo.attributes.position.array,col=FX.geo.attributes.color.array,sz=FX.geo.attributes.size.array;
  for(let i=0;i<FX.N;i++){const p=P[i];if(p){pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;col[i*3]=p.c.r;col[i*3+1]=p.c.g;col[i*3+2]=p.c.b;sz[i]=p.size*Math.min(1,p.life/p.max*2);}else sz[i]=0;}
  FX.geo.attributes.position.needsUpdate=FX.geo.attributes.color.needsUpdate=FX.geo.attributes.size.needsUpdate=true;}

/* ----- sound: tiny synth, no files ----- */
let AC=null,MASTER=null;const SND={on:true};
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();MASTER=AC.createGain();MASTER.gain.value=.9;MASTER.connect(AC.destination);}catch(e){}}
function tone(f,d,type='sine',vol=.05,when=0,slide=0){if(!AC||!SND.on)return;const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(MASTER);o.start(t);o.stop(t+d+.05);}
function sfx(k){if(!AC)return;
  if(k==='tap')tone(700,.06,'triangle',.04);
  if(k==='buy'){tone(523,.08,'triangle',.05);tone(784,.12,'triangle',.05,.07);}
  if(k==='coin'){tone(1320,.06,'square',.018);tone(1760,.12,'square',.018,.06);}
  if(k==='pour'){tone(300,.25,'sine',.03,0,900);}
  if(k==='no')tone(260,.22,'triangle',.04,0,170);
  if(k==='good'){tone(660,.1,'triangle',.06);tone(990,.16,'triangle',.06,.09);}
  if(k==='win')[523,659,784,1047,1319].forEach((f,i)=>tone(f,.22,'triangle',.06,i*.1));
  if(k==='open')[392,523,659].forEach((f,i)=>tone(f,.14,'triangle',.05,i*.07));}
let musicT=0,musicStep=0;
function music(dt){if(!AC||!SND.on||!SND.music)return;musicT-=dt;if(musicT>0)return;musicT=.25;const n=[0,4,7,9,7,4,2,4][musicStep%8],ch=[0,0,5,5,7,7,5,5][(musicStep>>3)%8];
  tone(392*Math.pow(2,(n+ch)/12),.18,'triangle',.018);if(musicStep%2===0)tone(98*Math.pow(2,ch/12),.22,'sine',.03);musicStep++;}

/* ----- the narrator: speaks every instruction so non-readers can play ----- */
const VOICE={on:true,v:null};
function pickVoice(){const vs=speechSynthesis.getVoices();VOICE.v=vs.find(v=>/en-US/.test(v.lang)&&/Google|Samantha|Aria|Jenny/i.test(v.name))||vs.find(v=>/^en/.test(v.lang))||null;}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
let lastSay='';
function say(text,force){lastSay=text;const b=$('#bubbleText');if(b){b.textContent=text;$('#bubble').classList.add('on');}
  if(!('speechSynthesis' in window)||(!VOICE.on&&!force)||TEST)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(/\$(\d+)\.00/g,'$1 dollars'));if(VOICE.v)u.voice=VOICE.v;u.rate=.98;u.pitch=1.15;speechSynthesis.speak(u);}catch(e){}}

/* ----- confetti ----- */
const CONF=[];
function confetti(n=120){const cols=['#FACC15','#39E75F','#F472B6','#60A5FA','#FB923C','#FFFFFF'];for(let i=0;i<n;i++)CONF.push({x:rand(0,innerWidth),y:rand(-innerHeight*.4,-10),vx:rand(-60,60),vy:rand(140,320),r:rand(0,6),vr:rand(-6,6),w:rand(7,13),h:rand(4,8),c:pick(cols)});}
function drawConfetti(dt){const c=$('#confetti'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);for(let i=CONF.length-1;i>=0;i--){const p=CONF[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.y>innerHeight+20){CONF.splice(i,1);continue;}
  g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore();}}
function floatAt(x,y,z,t,c,big){const p=project(x,y,z);if(!p.on)return;const e=document.createElement('div');e.className='floaty'+(big?' big':'');e.textContent=t;e.style.left=p.x+'px';e.style.top=p.y+'px';if(c)e.style.color=c;$('#pins').appendChild(e);setTimeout(()=>e.remove(),1300);}
