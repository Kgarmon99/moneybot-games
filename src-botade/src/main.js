/* =====================================================================
   BOT-ADE · main: boot, camera, loop, buttons.
   ===================================================================== */
const UI={demo:true};
const CAM={mode:'title',shot:null,t:0,look:V(0,1.6,1.5)};
function camTarget(t){const port=innerWidth<innerHeight;const prepOpen=!$('#prep').hidden&&innerWidth>860;
  if(CAM.cine){const c=cineTarget();if(c)return c;}
  if(CAM.shot==='truck'){const a=CAM.t*.35;return [V(Math.sin(a)*13,6,1+Math.cos(a)*13),V(0,2.2,.5)];}
  if(CAM.mode==='title'){const a=Math.sin(t*.12)*.45,fly=Math.max(0,1-t/5),e=fly*fly*(3-2*fly);return [V(Math.sin(a)*14+2+e*-18,4.4+Math.sin(t*.2)*.3+e*9,15.5+Math.cos(a)*2+e*14),V(0,3.0-e*.8,0)];}
  const ox=prepOpen?3.2:0;
  if(port)return [V(1.5,6.4,21),V(0,2.7,1.5)];
  return [V(5.2+ox,4.5,14.6),V(ox*.55,2.6,1.2)];}
function updateCamera(dt,t){CAM.t+=dt;if(CAM.cine)CAM.ct+=dt;const [p,l]=camTarget(t);const k=1-Math.exp(-2.2*dt);camera.position.lerp(p,k);CAM.look.lerp(l,k);camera.lookAt(CAM.look);}

let last=performance.now(),demoT=0;
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;W.t+=dt;
  const sdt=dt*(S&&S.phase==='open'?RUN.speed:1);
  W.ade.mixer.update(dt);W.helper.mixer.update(dt);if(W.rusty&&W.rusty.root.visible)W.rusty.mixer.update(dt);tickQuality(dt);
  if(S&&S.phase==='open')tickOpen(sdt);
  else{W.custs.slice().forEach(c=>stepCustomer(c,sdt));demoT-=dt;if((UI.demo||(S&&S.phase!=='open'))&&demoT<=0&&W.custs.length<5){demoT=rand(1.6,3.2);spawnCustomer({});}}
  // ambience: clouds drift, rain falls, speaker bounces
  W.clouds.forEach(c=>{c.position.x+=c.userData.v*dt;if(c.position.x>70)c.position.x=-70;});
  if(W.rain.visible){const a=W.rain.geometry.attributes.position.array;for(let i=0;i<a.length;i+=6){a[i+1]-=22*dt;a[i+4]-=22*dt;if(a[i+4]<0){const y=22+Math.random()*4;a[i+1]=y;a[i+4]=y-.7;}}W.rain.geometry.attributes.position.needsUpdate=true;}
  if(W.up.speaker.visible){const s=1+Math.max(0,Math.sin(t*8.4))*.05;W.up.speaker.scale.set(s,s,s);}
  tickLook(dt,t);stepFX(dt);updateCamera(dt,t);renderFrame(t);drawConfetti(dt);music(sdt);hud();pourHud();}

function bootProg(p){const b=$('#bootBar');if(b)b.style.width=p+'%';}
async function boot(){bootProg(10);
  try{await Promise.race([document.fonts.load("700 40px Fredoka"),new Promise(r=>setTimeout(r,2000))]);}catch(e){}
  initThree();setupMaterials();initFX();bootProg(30);
  const [h,c]=await Promise.all([parseGLB(MB_ASSETS.hero),parseGLB(MB_ASSETS.crowd)]);const clips=emoteClips();h.animations.push(...clips);c.animations.push(...clips.map(x=>x.clone()));GLTF.hero=h;GLTF.crowd=c;bootProg(70);
  S=newState();S.demo=true;S.inv={lemon:12,sugar:12,cup:20,ice:10};S.up={sign:1,umbrella:1,speaker:1};S.paint='sun';
  buildWorld();applyWeather('sunny');LOOK.fT=.88;setTOD(.88);refreshStand();bootProg(100);
  const sv=load();S=null;
  setTimeout(()=>{$('#boot').classList.add('done');setTimeout(()=>$('#boot').remove(),600);},200);
  bindButtons();bindPour();applyGfxPref();applyClassic();requestAnimationFrame(loop);showTitle();
  if(TEST)window.__ready=true;}
function bindButtons(){
  $('#bVoice').onclick=()=>{VOICE.on=!VOICE.on;$('#bVoice').innerHTML=VOICE.on?IC.speak:IC.mute;$('#bVoice').setAttribute('aria-label',VOICE.on?'Turn voice off':'Turn voice on');if(!VOICE.on)try{speechSynthesis.cancel();}catch(e){}};
  $('#bSound').onclick=()=>{initAudio();SND.on=!SND.on;$('#bSound').classList.toggle('off',!SND.on);};
  $('#bMenu').onclick=()=>{if(!S)return;openMenu();};
  $('#bubbleHear').onclick=()=>say(lastSay,1);
  $('#bubbleX').onclick=bubbleHide;
  $('#bSpeed').onclick=()=>{RUN.speed=RUN.speed>=3?1:RUN.speed+1;$('#bSpeed').textContent=RUN.speed+'×';sfx('tap');};
  $('#bVoice').innerHTML=IC.speak;$('#bSound').innerHTML=IC.note;$('#bMenu').innerHTML=IC.menu;$('#bubbleHear').innerHTML=IC.speak;$('#bubbleFace').innerHTML=IC.ade;$('#hJarI').innerHTML=IC.jar;$('#goalI').innerHTML=IC.truck;$('#dCupI').innerHTML=IC.cup;$('#dSunI').innerHTML=IC.sunny;
  $('#goalCard').onclick=()=>{if(S&&S.phase==='morning')store(false);};
  document.addEventListener('pointerdown',()=>initAudio(),{once:true});}
function openMenu(){const C=openModal(`<div class="menu"><h2>Menu</h2><div class="mact col">
  ${S.phase==='morning'?'<button class="open" id="mStore">Stand Store</button>':''}
  <button class="ghost big" id="mStickers">Sticker book</button><button class="ghost big" id="mLessons">Lemon Lessons</button><button class="ghost big" id="mClassic">Classic 1973 Mode: ${CLASSIC?'on':'off'}</button><button class="ghost big" id="mGfx">Graphics: ${{auto:'Auto',high:'High',low:'Low (fast)'}[QUAL.pref]}</button><button class="ghost big" id="mSound">Music and sounds: ${SND.on?'on':'off'}</button><button class="ghost big" id="mTeach">Teacher report</button><button class="ghost big" id="mTitle">Title screen</button><button class="open" id="mBack" data-focus>Back to the stand</button></div></div>`,{cls:'card'});
  const back=()=>{closeModal();if(S.phase==='morning')renderPrep();};
  C.querySelector('#mBack').onclick=back;const st=C.querySelector('#mStore');if(st)st.onclick=()=>store(false);
  C.querySelector('#mStickers').onclick=()=>stickerBook(openMenu);C.querySelector('#mGfx').onclick=()=>{setGfxPref({auto:'high',high:'low',low:'auto'}[QUAL.pref]);openMenu();};
  C.querySelector('#mTeach').onclick=teacherReport;C.querySelector('#mClassic').onclick=()=>{setClassic(!CLASSIC);openMenu();};C.querySelector('#mSound').onclick=()=>{initAudio();SND.on=!SND.on;$('#bSound').classList.toggle('off',!SND.on);openMenu();};C.querySelector('#mTitle').onclick=()=>{save();LOOK.fT=.88;$('#prep').hidden=true;S.phase==='open'&&endDayQuiet();S=null;UI.demo=true;CAM.mode='title';showTitle();};
  C.querySelector('#mLessons').onclick=()=>{const ks=Object.keys(LESSONS);const C2=openModal(`<div class="menu"><h2>Lemon Lessons</h2><div class="lgrid">${ks.map(k=>`<button class="lbtn ${S.lessons[k]?'':'locked'}" data-l="${k}" ${S.lessons[k]?'':'disabled'}>${LESSONS[k].t}${S.lessons[k]?'':'<small>Play to unlock</small>'}</button>`).join('')}</div><button class="open" id="lb" data-focus>Back</button></div>`,{cls:'card'});
    C2.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>lesson(b.dataset.l,()=>openMenu()));C2.querySelector('#lb').onclick=back;};}
function endDayQuiet(){W.custs.slice().forEach(removeCustomer);RUN.queue=[];}
boot();
