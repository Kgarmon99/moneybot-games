/* =====================================================================
   BOTHOTEL · main: boot, title, walking around the hotel, cleaning rooms
   yourself, the check-in rush mini-game, sim callbacks, frame loop.
   ===================================================================== */
const MILL={on:false},CX={riding:false,cars:[]},OUT={out:false};
function titleOn(){return !$('#title').hidden;}
function blocked(){return titleOn()||modalOpen()||camS.mode==='cine'||!S||S.demo||RUSH.on;}
function running(){return S&&!S.demo&&S.speed>0;}
function nearFork(){return false;}function toggleRide(){}function toggleTwin(){}
function togglePause(){if(!S||S.demo)return;setSpeed(S.speed?0:1);}
function setSpeed(n){if(!S)return;S.speed=n;$$('#speed button').forEach(b=>b.classList.toggle('on',+b.dataset.s===n));}
function toggleOverview(){camS.over=!camS.over;}

/* ---------- interactions ---------- */
function slotRadius(sl){return ROOMT[sl.t]?ROOM_SZ[sl.t]/2+.3:sl.t==='pool'?5:sl.t==='ball'?5:sl.t==='spa'?3.4:2.6;}
function nearestAct(){if(!S||blocked())return null;let best=null,bd=1e9;
  SLOTS.forEach(sl=>{const d=Math.hypot(P.pos.x-sl.x,P.pos.z-sl.z);if(d<slotRadius(sl)&&d<bd){bd=d;best={sl};}});
  W.spots.forEach(s=>{const d=Math.hypot(P.pos.x-s.x,P.pos.z-s.z);if(d<s.r&&d<bd){bd=d;best={spot:s};}});
  if(!best)return null;if(best.spot){const s=best.spot;return {label:s.label,f:()=>openPanel(s.k)};}
  const sl=best.sl,st=S.st[sl.i],def=STATIONS[sl.t];
  if(!st)return rankIdx()<sl.lvl?{label:`${def.name} · unlocks at ${RANKS[sl.lvl].name}`,f:()=>openPanel('goals')}:{label:`Build ${def.name} (${money0(def.cost)})`,f:()=>{const r=buyStation(sl.i);if(r.err){toast(r.err,'bad');sfx('bad');}else built(sl.i);}};
  if(isRoom(sl.t)){const rs=roomState(sl.i);if((st.wear||0)>=100)return {label:`Repair ${def.name} (${money0(repairCost(sl.i))})`,f:()=>{const r=repair(sl.i);if(r.err){toast(r.err,'bad');return;}sfx('good');refreshWear();toast(`<b>Repaired</b> · ${money0(r.c)}`,'good');}};
    if(rs==='dirty')return {label:`Clean this ${def.name}`,f:()=>cleanByHand(sl.i)};if(rs==='occ')return {label:`${def.name} · a guest is staying (${S.rooms[sl.i].g.left} more night${S.rooms[sl.i].g.left>1?'s':''})`,f:()=>openPanel('guests')};
    return {label:`${def.name} · clean + ready · upgrade`,f:()=>openPanel('build')};}
  if(sl.t==='desk')return S.queue.length>=3&&!S.flags['rush'+S.day]?{label:`Rush hour! Check in ${S.queue.length} guests fast`,f:startRush}:{label:'Room rates + marketing',f:()=>openPanel('rates')};
  if(sl.t==='laundry')return {label:'Supplies + linen',f:()=>openPanel('supplies')};
  return {label:`${def.name} · upgrade`,f:()=>openPanel('build')};}
function doAction(){const a=nearestAct();if(a&&a.f)a.f();}
function updateAct(){const a=nearestAct(),b=$('#act');if(!a){b.hidden=true;return;}b.hidden=false;b.innerHTML=`<kbd>${TOUCH?'TAP':'E'}</kbd> ${esc(a.label)}`;}
/* clean a room yourself: three quick passes */
const CLEAN={k:null,n:0};
function cleanByHand(k){if(CLEAN.k!==k){CLEAN.k=k;CLEAN.n=0;}CLEAN.n++;const sl=SLOTS[k];rigPlay(P.rig,pick(['Clap','Nod']),true);burst(sl.x,1,sl.z,{n:10,add:true,color:'#BAE6FD',spread:1.6,up:2,g:5,life:.6,size:.05});sfx('tick');
  if(CLEAN.n<3){floatAt(sl.x,2.2,sl.z,['Stripping the bed…','Fresh towels…'][CLEAN.n-1],'#BAE6FD');return;}
  const r=cleanRoom(k,'you');CLEAN.k=null;if(r.err){toast(r.err,'bad');sfx('bad');return;}sfx('good');floatAt(sl.x,2.4,sl.z,'READY TO SELL','#4ADE80',true);refreshRooms();
  if(!S.flags.cleanTold){S.flags.cleanTold=1;advise('A dirty room can\'t be sold, so every hour it waits is a sale you might lose. A <b>housekeeper</b> cleans rooms for you all day.',10000);}}

/* ---------- check-in rush: tap on the beat ---------- */
const RUSH={on:false};const CLASS=RUSH,SHOW=RUSH;
function startRush(){closeAll();initAudio();S.flags['rush'+S.day]=1;Object.assign(RUSH,{on:true,i:0,n:Math.min(10,S.queue.length+3),score:0,t:0,dur:1.05,res:[]});$('#show').classList.add('on');$('#letter').classList.add('on');
  camS.mode='cine';camS.cineHard=false;camS.cinePos=V(DESK.x+3,4.5,DESK.z+8);camS.cineLook=V(DESK.x,1.4,DESK.z+1.5);P.pos.set(DESK.x,0,DESK.z-.8);P.ry=0;
  advise('<b>Rush hour!</b> Tap (or Space) every time the ring hits the circle: keycard, smile, next guest!',5000);}
function showTap(){if(!RUSH.on||RUSH.t<.15)return;const k=RUSH.t/RUSH.dur,err=Math.abs(k-1);const g=err<.08?'PERFECT':err<.18?'GREAT':err<.32?'GOOD':'MISS';const pts={PERFECT:3,GREAT:2,GOOD:1,MISS:0}[g];RUSH.score+=pts;RUSH.res.push(g);
  $('#shPop').textContent=g;$('#shPop').style.color=pts?'#fff':'#F87171';sfx(pts?'coin':'bad');rigPlay(P.rig,pts?pick(['Wave','Nod','Clap']):'Facepalm',true);
  if(pts){burst(DESK.x,1.8,DESK.z+1.4,{n:pts*6,add:true,color:GOLD,spread:1.5,up:3,g:5,life:.7,size:.05});if(S.queue.length){const p=S.queue.shift();const r=checkIn(p);hook('served',p,r);}}
  RUSH.i++;RUSH.t=0;if(RUSH.i>=RUSH.n)setTimeout(endShow,700);}
function tickShow(dt){if(!RUSH.on)return;RUSH.t+=dt;const k=RUSH.t/RUSH.dur;$('#shRing').style.transform=`scale(${Math.max(.05,2.2-1.7*k)})`;$('#shRing').style.opacity=k>1.35?0:1;
  if(RUSH.i<RUSH.n&&k>1.45){RUSH.res.push('MISS');$('#shPop').textContent='MISS';$('#shPop').style.color='#F87171';RUSH.i++;RUSH.t=0;if(RUSH.i>=RUSH.n)setTimeout(endShow,700);}
  if(Math.floor(RUSH.t*8)!==RUSH.beat){RUSH.beat=Math.floor(RUSH.t*8);if(RUSH.beat%2===0)tone(70,.08,'sine',.05);}$('#shSc').textContent=`GUEST ${Math.min(RUSH.i+1,RUSH.n)} / ${RUSH.n}  ·  ${RUSH.score} PTS`;}
function endShow(){if(!RUSH.on)return;RUSH.on=false;$('#show').classList.remove('on');$('#letter').classList.remove('on');camS.mode='play';
  const max=RUSH.n*3,k=RUSH.score/max,rb=+(.05+.25*k).toFixed(2),hype=Math.round(4+14*k);S.rating=clamp(S.rating+rb,1,5);S.hype=Math.min(100,S.hype+hype);save();confetti(200);sfx('win');
  const C=openModal(`<div class="report"><div class="eyebrow">Rush hour over</div><h2>${k>=.8?'Five-star front desk!':k>=.5?'Smooth check-ins':'A bit chaotic…'}</h2><div class="vs"><div><em>Score</em><b>${RUSH.score}/${max}</b></div><div><em>Rating</em><b class="gu">+${rb.toFixed(2)}★</b></div><div><em>Buzz</em><b class="gu">+${hype}</b></div></div>
    <p style="color:#FDE68A">Long lines make guests leave before they ever pay. Fast check-ins mean more rooms sold and better reviews. A <b>desk clerk</b> speeds the line up every day.</p><div class="mact"><button class="btn pri big" id="ok" data-focus>Back to the lobby</button></div></div>`,{cls:'dark panel'});C.querySelector('#ok').onclick=closeModal;}

/* ---------- sim callbacks ---------- */
HOOKS.checkin=r=>{if(!S.flags.firstGuest){S.flags.firstGuest=1;setTimeout(()=>advise(`Your first guest! <b>${money0(r.rate)}</b> × ${r.nights} night${r.nights>1?'s':''}. When they check out, the room needs cleaning before you can sell it again.`,10000),400);}};
HOOKS.walkout=why=>{if(why==='dirty'&&!S.flags.dirtyTold){S.flags.dirtyTold=1;advise('A guest left because every room of the kind they wanted was <b>dirty</b>. Clean rooms yourself (walk in and press E) or hire a housekeeper.',10000);}
  if(why==='price'&&!S.flags.priceTold){S.flags.priceTold=1;advise('A guest thought your rate was <b>too high</b> for what they get. Check <b>Rates</b>: what guests think a room is worth goes up with your rating and amenities.',10000);}};
HOOKS.night=n=>{toast(`<b>Night ${n.day} closed</b> · ${n.sold}/${n.avail} rooms (${(n.occ*100).toFixed(0)}%) · ADR ${money0(n.adr)} · <span class="${cls(n.net)}">${n.net>=0?'+':''}${money0(n.net)}</span>`,n.net>=0?'good':'bad');
  n.reviews.forEach((r,i)=>setTimeout(()=>toast(`${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)} "${esc(r.text)}"`,r.stars>=4?'good':'bad'),600+i*900));
  if(n.stock&&!S.flags.stockTold){S.flags.stockTold=1;advise('Guests ran out of <b>toiletries</b> last night, and they will say so in their reviews. Open <b>Supplies</b> and keep a couple of nights of stock.',11000);}
  if(n.waste&&!S.flags.wasteTold){S.flags.wasteTold=1;advise(`${n.waste} breakfast plates <b>spoiled</b>. Food you throw away is money you paid for nothing. Order closer to what guests eat.`,10000);}
  if(n.day===2&&!S.flags.perishTold){S.flags.perishTold=1;advise(`Last night ${n.avail-n.sold} room${n.avail-n.sold===1?'':'s'} stayed empty. That money is gone forever: a hotel room is <b>perishable</b>.`,10000);}
  if(S.cash<0&&!S.flags.debt){S.flags.debt=1;advise('Cash is below zero! Rent and wages come every night, full or not. Fill rooms or cut costs (or visit Bot Bank).',10000);}refreshWear();refreshStarSign();checkRank();};
HOOKS.week=w=>{closeAll();sfx('win');queueModal(()=>weekReport(w));};
HOOKS.event=e=>queueModal(()=>eventUI(e));
HOOKS.break=k=>{sfx('bad');toast(`<b>🔧 ${STATIONS[S.st[k].t].name} needs repairs!</b> Guests will notice.`,'bad');if(!S.flags.breakTold){S.flags.breakTold=1;advise('Rooms wear out as guests use them: that is <b>depreciation</b>. Walk in and repair it, or hire a maintenance tech.',10000);}};
HOOKS.linenOut=()=>advise('You\'re out of clean <b>linen sets</b>, so rooms can\'t be made up. Order more in Supplies (a laundry room helps too).',10000);
HOOKS.delivery=()=>{sfx('good');toast('<b>🚚 Delivery arrived</b> · supplies restocked','good');};
HOOKS.hire=w=>{sfx('good');toast(`<b>Hired</b> · ${esc(w.name)}, ${ROLES[w.role].name}`,'good');};
HOOKS.mission=m=>{sfx('win');confetti(60);toast(`<b>🎯 Goal complete</b> · ${esc(m[1])}`,'good');checkRank();};
function checkRank(){const r=rankIdx();if(S.rank==null)S.rank=r;if(r>S.rank){S.rank=r;save();refreshSlots();sfx('big');celebrate();queueModal(()=>{const C=openModal(`<div class="report"><div class="eyebrow">Level up</div><h2>You're a ${RANKS[r].name}!</h2><p style="color:#C9D1DA">New rooms and amenities just unlocked.</p><div class="mact"><button class="btn pri big" id="ok" data-focus>Let's go</button></div></div>`,{cls:'dark panel'});C.querySelector('#ok').onclick=closeModal;});}}
function closeAll(){if(modalOpen()&&UI.panel){UI.panel=null;closeModal();}}

/* ---------- title, saves, settings ---------- */
function startGame(fresh){const name=($('#pname').value||'').trim().slice(0,18)||'The Bot Inn';S=(!fresh&&load())||newState(name);S.demo=false;S.speed=S.speed||1;autoAssign();
  scene.remove(W.g);COLL.length=0;W.slots=[];W.spots=[];W.people=[];W.staff={};buildWorld();buildPolish();
  $('#title').hidden=true;document.body.classList.remove('titling');P.rig.root.visible=true;P.pos.set(0,0,20);P.ry=Math.PI;camS.mode='play';camS.yaw=0;refreshSlots();refreshStarSign();setSpeed(S.speed);renderHUD();initAudio();kitInit();save();
  flyIn([[V(-16,9,40),V(0,4,10)],[V(14,14,32),V(0,1,0)],[V(0,22,10),V(0,0,-10)],[V(0,10,30),V(0,1,18)]],()=>{if(fresh)howTo(true);else advise(`Welcome back to <b>${esc(S.name)}</b>. Cash: <b>${money0(S.cash)}</b>.`,6000);});}
function howTo(first){const C=openModal(`<div class="howto-w"><img src="${MB_ASSETS.logo}" class="ht-logo" alt=""><div class="eyebrow">${first&&S?esc(S.name)+' is open':'How to play'}</div><h2>Turn a roadside motel into a hotel chain</h2>
  <div class="howto"><div><i>🛎️</i><b>Set your rates</b><p>Travelers compare your price to Rusty's next door, then wait in line at your desk.</p></div>
  <div><i>🧹</i><b>Turn the rooms</b><p>Guests stay a few nights. When they leave, the room is dirty: clean it (walk in, press E) or hire housekeepers.</p></div>
  <div><i>⭐</i><b>Earn your stars</b><p>Clean rooms, stocked supplies, short lines and fair prices mean better reviews, and better reviews let you charge more.</p></div>
  <div><i>📊</i><b>Grow</b><p>Every empty room is money gone forever. Build more rooms, a breakfast bar, a pool, suites, a spa, a ballroom.</p></div></div>
  <p class="ht-arrow">Walk with WASD or the stick · E to interact · 1 2 3 speed · Space pauses</p></div><div class="mact"><button class="btn pri big" id="ok" data-focus>${S&&!S.demo?'Open the doors':'Got it'}</button></div>`,{cls:'dark panel wide'});
  C.querySelector('#ok').onclick=()=>{closeModal();if(S&&!S.demo&&first)advise('Walk to the <b>front desk</b> (or tap <b>Rates</b>) and set your room prices. Travelers start arriving right away.',12000);};}
function openSettings(){const C=openModal(`<button class="x" id="cx">×</button><div class="eyebrow">Settings</div><h2>Settings</h2>
  <div>${[['master','Master volume'],['sfx','Sound effects'],['music','Music']].map(([k,l])=>`<label style="display:flex;justify-content:space-between;gap:12px;margin:8px 0">${l}<input type="range" min="0" max="1" step=".05" value="${SET[k]}" data-k="${k}"></label>`).join('')}
  <label style="display:flex;justify-content:space-between;margin:8px 0">MoneyBot tips<input type="checkbox" data-c="tips" ${SET.tips?'checked':''}></label>
  <label style="display:flex;justify-content:space-between;margin:8px 0">Graphics<select data-g>${[['-1','Auto'],['0','Low (Chromebook)'],['1','Medium'],['2','High']].map(([v,l])=>`<option value="${v}" ${String(SET.gfx)===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
  <p style="color:#9CA3AF;font-size:12.5px">Graphics changes apply after a reload. ${GAME} v${VERSION}</p><div class="mact"><button class="btn pri" id="ok">Done</button></div>`,{cls:'dark panel'});
  C.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{SET[i.dataset.k]=+i.value;saveSet();applySoundMode();});C.querySelectorAll('[data-c]').forEach(i=>i.onchange=()=>{SET[i.dataset.c]=i.checked;saveSet();});
  C.querySelector('[data-g]').onchange=e=>{SET.gfx=+e.target.value;saveSet();};C.querySelector('#ok').onclick=C.querySelector('#cx').onclick=closeModal;}
function openPause(){if(!S||S.demo)return;closeAll();const C=openModal(`<div class="eyebrow">${esc(S.name)}</div><h2>Paused</h2><div style="display:flex;flex-direction:column;gap:8px"><button class="btn pri big" id="pr">Resume</button><button class="btn" id="ph">How to play</button><button class="btn" id="ps">Settings</button><button class="btn" id="pq">Save + quit to title</button></div>`,{cls:'dark panel'});
  $('#pr').onclick=closeModal;$('#ph').onclick=()=>{closeModal();howTo();};$('#ps').onclick=()=>{closeModal();openSettings();};$('#pq').onclick=()=>{save();location.reload();};}
function initTitle(){$('#tVer').textContent=`v${VERSION} · a MoneyBot tycoon · every hotel and guest is made up`;const s=load();$('#btnCont').hidden=!s;if(s){$('#contInfo').textContent=`${s.name} · night ${s.day} · ${s.rating.toFixed(1)}★ · ${money0(s.cash)}`;$('#pname').value=s.name;}
  $('#btnNew').innerHTML=`<b>${s?'New hotel':'Open your hotel'}</b><small>$7,000, three rooms and a flickering sign</small>`;$('#btnNew').disabled=false;
  $('#btnCont').onclick=()=>startGame(false);$('#btnNew').onclick=()=>{if(s&&!$('#btnNew').dataset.arm){$('#btnNew').dataset.arm=1;$('#btnNew').innerHTML='<b>Tap again to start over</b><small>This replaces your saved hotel</small>';return;}startGame(true);};
  $('#btnHow').onclick=()=>howTo();$('#btnSet').onclick=openSettings;}

/* ---------- sound: lobby ---------- */
function updateAudio(dt){if(!AUD.on)return;const V2=AUD.v,t=AC.currentTime,set=(n,v,tc)=>V2[n]&&V2[n].gain.setTargetAtTime(v,t,tc||.2);const inside=P.pos.z<HALL.z1||titleOn();
  set('room',inside?.05+Math.min(.06,W.people.length*.004):.03,.5);set('road',inside?.004:.05,.5);set('hum',inside?.01:0,.4);['weld','laser','paint','furn','roll','wind'].forEach(k=>set(k,0));music();}

/* ---------- boot + loop ---------- */
async function boot(){bootTips();bootProg(8);['#hud','#dock','#title .chips'].forEach(s=>{const e=$(s);if(e)e.innerHTML=iconize(e.innerHTML);});
  try{await Promise.race([Promise.all(["700 40px 'Barlow Condensed'","800 40px 'Barlow Condensed'","600 20px 'Barlow'"].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
  bootProg(15);initThree();setupMaterials();initFX();bootProg(25);
  const [h,c]=await Promise.all([parseGLB(MB_ASSETS.hero),parseGLB(MB_ASSETS.crowd)]);const clips=emoteClips();h.animations.push(...clips);c.animations.push(...clips.map(x=>x.clone()));GLTF.hero=h;GLTF.crowd=c;bootProg(60);
  S=newState('BotHotel');S.demo=true;S.rating=4.4;S.totals.rev=3e5;[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,21].forEach(i=>{S.st[i]={t:SLOTS[i].t,tier:i%3===0?2:1};if(isRoom(SLOTS[i].t))S.rooms[i]={state:pick(['clean','occ','occ','dirty']),g:{seg:'biz',left:2,rate:90,size:1,waited:0,id:-i,stock:0}};});
  camS.dist=15;camS.pitch=.64;buildWorld();buildPolish();P.rig=makeRig(GLTF.hero,MB.hero,1.72);scene.add(P.rig.root);P.rig.root.visible=false;
  bootProg(85);initInput();bindUI();renderer.compile(scene,camera);initTitle();bootDone();camera.position.set(14,16,30);requestAnimationFrame(frame);}
function bindUI(){$$('#speed button').forEach(b=>b.onclick=()=>setSpeed(+b.dataset.s));$('#btnMute').onclick=()=>{initAudio();cycleSound();};soundBtn();
  addEventListener('pointerdown',()=>initAudio(),{once:true});addEventListener('keydown',()=>initAudio(),{once:true});
  $('#btnView').onclick=toggleOverview;$('#btnPause').onclick=openPause;$('#act').onclick=doAction;$('#advisor').onclick=()=>$('#advisor').classList.add('hide');$('#hRank').onclick=()=>{if(!blocked())openPanel('goals');};
  $$('#dock [data-p]').forEach(b=>b.onclick=()=>{if(!blocked())openPanel(b.dataset.p);});$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&UI.panel)closePanel();});
  $('#show').style.pointerEvents='none';addEventListener('pointerdown',e=>{if(RUSH.on){e.preventDefault();showTap();}},true);
  addEventListener('keydown',e=>{if(RUSH.on&&(e.code==='Space'||e.code==='KeyE')){e.preventDefault();e.stopPropagation();showTap();return;}if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
    if(e.code==='Escape'){if(UI.panel&&modalOpen())closePanel();else if(!modalOpen()&&!titleOn())openPause();}if(blocked())return;
    if(e.code==='KeyN'&&!e.repeat){openPanel('books');setTimeout(bankUI,50);return;}const k={KeyF:'rates',KeyC:'guests',KeyU:'supplies',KeyB:'build',KeyH:'team',KeyK:'books',KeyL:'learn',KeyG:'goals'}[e.code];if(k&&!e.repeat)openPanel(k);},true);}
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000,dt=Math.min(.05,raw),sdt=Math.min(.25,raw);last=now;const t=now/1000;try{updateAudio(dt);}catch(e){}
  if(S&&!S.demo){if((!modalOpen()||!UI.panel)&&!RUSH.on){for(let i=0;i<S.speed;i++){simStep(sdt);if(Math.random()<sdt*travelersToday()/DAY_LEN)spawnTraveler();}}
    UI.hT-=dt;if(UI.hT<=0){UI.hT=.25;renderHUD();updateAct();refreshRooms();}UI.svT=(UI.svT||0)-dt;if(UI.svT<=0){UI.svT=10;save();}
    if(!blocked()||camS.mode==='cine')updatePlayer(dt);else P.rig.mixer.update(dt);tickPeople(dt*Math.max(1,S.speed),t);}
  else if(S&&S.demo){tickPeople(dt,t);}
  UI.qT=(UI.qT||0)-dt;if(UI.qT<=0){UI.qT=.5;tickQuest();refreshWear();}tickPolish(dt,t);
  tickShow(dt);tickWorld(dt,t);updateCamera(dt,t);stepFX(dt);renderFrame(t);drawConfetti();}
boot();
