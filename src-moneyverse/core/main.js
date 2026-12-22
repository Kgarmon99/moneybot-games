/* =====================================================================
   MONEYVERSE CORE · boot, title, frame loop. The kit draws the UI.
   ===================================================================== */

const UI={hT:0,svT:0};
function titleOn(){return !$('#title').hidden;}
function blocked(){return titleOn()||modalOpen()||!S||S.demo;}
function togglePause(){if(!S||S.demo)return;setSpeed(S.speed?0:1);}
function setSpeed(n){if(!S)return;S.speed=n;$$('#speed button').forEach(b=>b.classList.toggle('on',+b.dataset.s===n));}
function updatePlayer(){}function nearFork(){return false;}function toggleRide(){}function toggleTwin(){}function toggleOverview(){}

/* ---------- title: a name, a topic, a colour. That's it. ---------- */
const TCOLS=[CFG.accent,'#FF3B5C','#F97316','#FACC15','#22C55E','#38BDF8','#A855F7','#EC4899','#F8FAFC'];
let pickCol=CFG.accent,pickNiche=CFG.styles[0].id;
function startGame(fresh){
  const name=($('#pname').value||'').trim().slice(0,22)||CFG.defaultName;
  if(fresh||!load())newState(name,pickNiche,pickCol);else S=load();
  S.demo=false;S.speed=S.speed??1;
  scene.remove(W.g);if(PX.ring)scene.remove(PX.ring);if(PX.sky)scene.remove(PX.sky);buildWorld();buildPolish();cleanPolish();placeMe();
  $('#title').hidden=true;document.body.classList.remove('titling');
  P.rig.root.visible=true;camS.mode='play';camS.yaw=0;
  setSpeed(S.speed);kitInit();kitUI();initAudio();save();
  const c=W.center();
  flyIn([[V(c.x,30,c.z+40),V(c.x,0,c.z)],[V(c.x+12,14,c.z+18),V(c.x,0,c.z)]],
    ()=>{if(!fresh)advise(`Welcome back to <b>${esc(S.name)}</b>. ${mny(S.totals.rev)} earned so far.`,6000);
      else advise(CFG.intro,9000);});}
function howTo(){
  const C=openModal(`<div class="howto-w"><img src="${MB_ASSETS.logo}" class="ht-logo" alt="">
    <div class="eyebrow">How to play</div><h2>${esc(CFG.howTitle)}</h2>
    <div class="howto">${CFG.how.map(h=>`<div><i>${h[0]}</i><b>${esc(h[1])}</b><p>${esc(h[2])}</p></div>`).join('')}</div>
    <p class="ht-arrow">Space = the big button · Esc = menu · tap things in the world</p></div>
    <div class="mact"><button class="btn pri big" id="ok" data-focus>Got it</button></div>`,{cls:'dark panel wide'});
  C.querySelector('#ok').onclick=closeModal;}
function openSettings(){
  const C=openModal(`<button class="x" id="cx">×</button><div class="eyebrow">Settings</div><h2>Settings</h2>
    <div>${[['master','Master volume'],['sfx','Sound effects'],['music','Music']].map(([k,l])=>
      `<label style="display:flex;justify-content:space-between;gap:12px;margin:8px 0">${l}<input type="range" min="0" max="1" step=".05" value="${SET[k]}" data-k="${k}"></label>`).join('')}
    <label style="display:flex;justify-content:space-between;margin:8px 0">Graphics<select data-g>${
      [['-1','Auto'],['0','Low (Chromebook)'],['1','Medium'],['2','High']].map(([v,l])=>
        `<option value="${v}" ${String(SET.gfx)===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
    <p style="color:#9CA3AF;font-size:12.5px">Graphics changes apply after a reload. ${GAME} v${VERSION}</p>
    <div class="mact"><button class="btn pri" id="ok">Done</button></div>`,{cls:'dark panel'});
  C.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{SET[i.dataset.k]=+i.value;saveSet();applySoundMode();});
  C.querySelector('[data-g]').onchange=e=>{SET.gfx=+e.target.value;saveSet();};
  C.querySelector('#ok').onclick=C.querySelector('#cx').onclick=closeModal;}
function openPause(){
  if(!S||S.demo)return;kitCloseSheet();
  const C=openModal(`<div class="eyebrow">${esc(S.name)}</div><h2>Paused</h2>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button class="btn pri big" id="pr">Resume</button><button class="btn" id="ph">How to play</button>
      <button class="btn" id="ps">Settings</button><button class="btn" id="pq">Save + quit to title</button></div>`,{cls:'dark panel'});
  $('#pr').onclick=closeModal;$('#ph').onclick=()=>{closeModal();howTo();};
  $('#ps').onclick=()=>{closeModal();openSettings();};$('#pq').onclick=()=>{save();location.reload();};}
function initTitle(){
  $('#tVer').textContent=`v${VERSION} · a MoneyBot tycoon · every creator and brand is made up`;
  const s=load();$('#btnCont').hidden=!s;
  if(s){$('#contInfo').textContent=`${s.name} · ${mny(s.totals.rev)} earned · day ${s.day}`;$('#pname').value=s.name;}
  $('#teamc').innerHTML=TCOLS.map(c=>`<button data-c="${c}" style="background:${c}" class="${c===pickCol?'on':''}"></button>`).join('');
  $$('#teamc button').forEach(b=>b.onclick=()=>{pickCol=b.dataset.c;$$('#teamc button').forEach(x=>x.classList.toggle('on',x===b));});
  $('#nichep').innerHTML=CFG.styles.map(n=>`<button data-n="${n.id}" class="${n.id===pickNiche?'on':''}">
    <b>${n.i} ${esc(n.n)}</b><small style="color:#8FA0B2">${esc(n.d)}</small></button>`).join('');
  $$('#nichep button').forEach(b=>b.onclick=()=>{pickNiche=b.dataset.n;$$('#nichep button').forEach(x=>x.classList.toggle('on',x===b));});
  $('#btnNew').innerHTML=`<b>${s?'Start over':esc(CFG.startBtn)}</b><small>${esc(CFG.startLine)}</small>`;
  $('#btnNew').disabled=false;
  $('#btnCont').onclick=()=>startGame(false);
  $('#btnNew').onclick=()=>{if(s&&!$('#btnNew').dataset.arm){$('#btnNew').dataset.arm=1;
      $('#btnNew').innerHTML='<b>Tap again to start over</b><small>This replaces your saved game</small>';return;}startGame(true);};
  $('#btnHow').onclick=()=>howTo();$('#btnSet').onclick=openSettings;}

/* ---------- boot ---------- */
async function boot(){
  bootTips();bootProg(8);
  try{await Promise.race([Promise.all(["700 40px 'Barlow Condensed'","800 40px 'Barlow Condensed'","600 20px 'Barlow'"].map(f=>document.fonts.load(f))),
    new Promise(r=>setTimeout(r,2500))]);}catch(e){}
  bootProg(15);initThree();renderer.toneMappingExposure=.9;setupMaterials();initFX();bootProg(26);
  const [h,c]=await Promise.all([parseGLB(MB_ASSETS.hero),parseGLB(MB_ASSETS.crowd)]);
  const clips=emoteClips();h.animations.push(...clips);c.animations.push(...clips.map(x=>x.clone()));
  GLTF.hero=h;GLTF.crowd=c;if(typeof SCENE!=='undefined'&&SCENE.load)await SCENE.load();bootProg(62);
  /* behind the title: a finished studio, so you see where you're headed */
  newState(CFG.title.replace(' Tycoon',''),CFG.styles[0].id,CFG.accent);S.demo=true;S.rooms=[1,1,1,1];S.totals.rev=2.4e6;S.totals.jobs=20;S.rep=90;
  PADS.forEach((p,i)=>S.pads[i]=Math.min(ST[p.t].cost.length,2));Object.keys(STAFF).forEach(k=>S.staff[k]=k===CFG.workerKey?3:1);
  P.rig=makeRig(GLTF.hero,MB.hero,1.6);scene.add(P.rig.root);
  buildWorld();buildPolish();cleanPolish();placeMe();
  bootProg(86);initInput();bindUI();renderer.compile(scene,camera);initTitle();bootDone();
  requestAnimationFrame(frame);}
function titleCam(t){camS.mode='cine';camS.cineHard=false;const a=t*.05;
  camS.cinePos=V(Math.sin(a)*26,17,Math.cos(a)*26);camS.cineLook=V(0,0,0);}

function bindUI(){
  $$('#speed button').forEach(b=>b.onclick=()=>setSpeed(+b.dataset.s));
  $('#btnMute').onclick=()=>{initAudio();cycleSound();};soundBtn();
  addEventListener('pointerdown',()=>initAudio(),{once:true});
  $('#btnPause').onclick=openPause;
  $('#advisor').onclick=()=>$('#advisor').classList.add('hide');
  addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
    if(e.code==='Escape'){if(KITUI.sheetKey)kitCloseSheet();else if(modalOpen())closeModal();else if(!titleOn())openPause();return;}
    if(blocked())return;
    if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat||current())G.doAction(false);return;}
    const k={Digit1:1,Digit2:2,Digit3:3}[e.code];if(k)setSpeed(k);},true);}

/* ---------- the frame loop ---------- */
let last=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  const raw=(now-last)/1000;last=now;
  const dt=Math.min(.05,raw),sdt=Math.min(.3,raw),t=now/1000;
  try{updateAudio(dt);}catch(e){}
  if(S&&!S.demo&&camS.mode!=='cine'){
    G.tick(sdt);
    UI.hT-=dt;if(UI.hT<=0){UI.hT=.15;kitFrame();
      $('#mClock').textContent=`Day ${S.day}`;$('#clockFill').style.width=S.min/DAY_MIN*100+'%';}
    UI.svT-=dt;if(UI.svT<=0){UI.svT=10;save();}
    if(S.combo&&performance.now()-S.lastTap>1200)S.combo=0;}
  else if(S&&!S.demo)kitPlaceCoach&&KITUI.coachSel&&kitPlaceCoach();
  if(titleOn())titleCam(t);
  tickWorld(dt,t);tickPolish(dt,t);
  updateCamera(dt,t);stepFX(dt);renderFrame(t);drawConfetti();}
boot();
