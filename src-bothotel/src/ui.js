/* =====================================================================
   BOTHOTEL · ui: HUD, Rates, Guests + reviews, Supplies, Build, Team,
   Books (occupancy / ADR / RevPAR chart), Academy, Goals, reports.
   ===================================================================== */
const UI={panel:null,hT:0,lastCash:null};
const X=`<button class="x" data-close>×</button>`;
const cls=n=>n>0?'gu':n<0?'gd':'';
function bindClose(C){C.querySelectorAll('[data-close]').forEach(b=>b.onclick=closePanel);}
function closePanel(){UI.panel=null;closeModal();}
function openPanel(p,arg){if(!S||S.demo)return;initAudio();UI.panel=p;({rates:ratesUI,guests:guestsUI,supplies:suppliesUI,build:buildUI,team:teamUI,books:booksUI,learn:learnUI,goals:goalsUI})[p](arg);}
const bar=(v,col)=>`<div class="bar2" style="margin-top:4px"><i style="width:${clamp(v,0,100)}%;background:${col}"></i></div>`;
const starsTxt=r=>'★'.repeat(Math.round(r))+'☆'.repeat(5-Math.round(r));
function renderHUD(){if(!S||S.demo)return;const hc=$('#hCash');hc.textContent=money0(S.cash);hc.className=S.cash<0?'gd':'';if(UI.lastCash!=null&&S.cash>UI.lastCash+.5){hc.classList.remove('fu');void hc.offsetWidth;hc.classList.add('fu');}UI.lastCash=S.cash;
  const n=roomCount(),o=occCount(),d=dirtyCount();$('#hOcc').innerHTML=`${o}/${n}<small>${d?d+' dirty':'all clean'}</small>`;$('#hOcc').className=d>n*.3?'gd':'';
  $('#hRankN').textContent=RANKS[rankIdx()].name;$('#hStar').textContent=S.rating.toFixed(1)+'★';$('#hStarB').style.width=(S.rating/5*100)+'%';$('#hQ').textContent=S.queue.length?`${S.queue.length} in line`:'No line';$('#hQ').className=S.queue.length>3?'gd':'gu';
  const h=6+18*S.clock/DAY_LEN,hh=Math.floor(h)%24,mm=Math.floor((h-Math.floor(h))*60);$('#mClock').textContent=`Night ${S.day} · ${DOW[dowIdx()]}${isWeekend()?' (weekend)':''} · ${(hh+11)%12+1}:${String(mm).padStart(2,'0')} ${hh<12?'AM':'PM'}`;$('#clockFill').style.width=(S.clock/DAY_LEN*100)+'%';
  $('#mSt').textContent=S.speed?'OPEN':'PAUSED';$('#mSt').className='st'+(S.speed?' on':'');}
/* ---------- 3D thumbnail studio (stations + staff) ---------- */
const TH={r:null,s:null,cam:null,cache:{}};
const HUES=['#F472B6','#60A5FA','#FACC15','#4ADE80','#A78BFA','#FB923C','#22D3EE','#F87171'];
const ROLE_HAT={clerk:'#F59E0B',house:'#38BDF8',chef:'#F8FAFC',maint:'#22C55E',sales:'#A855F7',events:'#EC4899'};
const BIG_ST=new Set(['pool','ball','spa','suite','pent','single','double','family','bfast','lounge']);
function thInit(){if(TH.r)return;TH.r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TH.r.setPixelRatio(1);TH.r.setSize(360,240,false);TH.r.outputEncoding=THREE.sRGBEncoding;TH.r.toneMapping=THREE.ACESFilmicToneMapping;TH.r.toneMappingExposure=.9;TH.r.setClearColor(0x000000,0);
  TH.s=new THREE.Scene();if(scene&&scene.environment)TH.s.environment=scene.environment;TH.s.add(new THREE.HemisphereLight(0xffffff,0x2B3440,.55));const d=new THREE.DirectionalLight(0xfff1d8,1.55);d.position.set(5,9,7);TH.s.add(d);const r=new THREE.DirectionalLight(0x93c5fd,.75);r.position.set(-7,4,-5);TH.s.add(r);TH.cam=new THREE.PerspectiveCamera(30,1.5,.05,400);}
function thRender(obj,w,h,yaw,tilt){TH.r.setSize(w,h,false);TH.cam.aspect=w/h;TH.cam.updateProjectionMatrix();TH.s.add(obj);obj.updateMatrixWorld(true);
  const b=new THREE.Box3();obj.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox)b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});
  if(b.isEmpty()){b.set(V(-1,0,-1),V(1,2,1));}
  const c=b.getCenter(V()),sz=b.getSize(V()),m=Math.max(sz.x,sz.y*1.2,sz.z,.5),a=yaw==null?.7:yaw,d=m*(tilt||1.9)+.35;
  TH.cam.position.set(c.x+Math.sin(a)*d,c.y+m*.55+.2,c.z+Math.cos(a)*d);TH.cam.lookAt(c.x,c.y+sz.y*.05,c.z);TH.r.render(TH.s,TH.cam);TH.s.remove(obj);}
function buildFor(key){const [kind,a,b]=key.split(':');
  if(kind==='st'){const G=new THREE.Group();buildProp(a,G,Math.max(1,+b||1));G.traverse(o=>{if(o.isSprite)o.visible=false;});const w=new THREE.Group();w.add(G);return w;}
  if(kind==='wk'){if(!GLTF.crowd)return null;const hue=+b||0,body=new THREE.MeshStandardMaterial({color:HUES[hue%HUES.length],roughness:.32,metalness:.08});
    const rig=makeRig(GLTF.crowd,body,1.55);hardHat(rig,mat(ROLE_HAT[a]||'#FACC15',{roughness:.35,metalness:.1}));if(a==='house'||a==='maint')vest(rig);
    rigPlay(rig,a==='events'?'DanceSide':a==='chef'?'Clap':'Idle');rig.mixer.update(.8);const w=new THREE.Group();w.add(rig.root);w.userData.rig=rig;return w;}
  return null;}
function thumb(key){if(TH.cache[key])return TH.cache[key];thInit();const o=buildFor(key);if(!o)return '';
  const tilt=key.startsWith('wk:')?1.55:BIG_ST.has((key.split(':')[1]||''))?1.35:1.85;
  thRender(o,key.startsWith('wk:')?280:360,key.startsWith('wk:')?360:240,key.startsWith('wk:')?.35:null,tilt);
  if(key.startsWith('st:pool'))W.swim=W.swim.filter(s=>s.m.parent);
  return TH.cache[key]=TH.r.domElement.toDataURL('image/png');}
function img(key,cls){const src=thumb(key);return src?`<img class="${cls||''}" src="${src}" alt="" draggable="false">`:`<div class="ico">${(STATIONS[key.split(':')[1]]||{}).icon||'👷'}</div>`;}
function preview(key,title,sub){thInit();const o=buildFor(key);if(!o){toast('Preview not ready yet.','bad');return;}const back=UI.panel;UI.panel=null;
  const C=openModal(`<div class="pv"><div class="eyebrow">Preview</div><h2>${title}</h2><div class="pv-stage"><canvas id="pvC"></canvas><span class="pv-tag">360° PREVIEW</span></div>${sub?`<p class="sub">${sub}</p>`:''}<div class="mact"><button class="btn pri" id="pvOk" data-focus>Back</button></div></div>`,{cls:'dark pvcard'});
  const cv=$('#pvC'),w=Math.min(680,innerWidth-60),h=Math.round(w*.56),g2=cv.getContext('2d');cv.width=w;cv.height=h;let a=.4,on=true,last=performance.now();
  const loop=t=>{if(!on||!document.body.contains(cv))return;const dt=Math.min(.05,(t-last)/1000);last=t;a+=.012;if(o.userData.rig)o.userData.rig.mixer.update(dt);
    thRender(o,w,h,a,key.startsWith('wk:')?1.5:BIG_ST.has((key.split(':')[1]||''))?1.3:1.65);g2.clearRect(0,0,w,h);g2.drawImage(TH.r.domElement,0,0,w,h);requestAnimationFrame(loop);};requestAnimationFrame(loop);
  C.querySelector('#pvOk').onclick=()=>{on=false;if(key.startsWith('st:pool'))W.swim=W.swim.filter(s=>s.m.parent);closeModal();if(back)openPanel(back);};}
function bindPreviews(C){C.querySelectorAll('[data-pv]').forEach(b=>b.onclick=e=>{e.preventDefault();preview(b.dataset.pv,b.dataset.pt||'Preview',b.dataset.ps||'');});}


/* ---------- Build ---------- */
function buildUI(){const r=rankIdx();const C=openModal(`${X}<div class="eyebrow">Your hotel</div><h2>🔨 Build rooms + amenities</h2><p style="color:#C9D1DA;margin:-4px 0 10px">Every guest room is a slot you can see into. More rooms = more nights to sell, but each one costs money to clean and keep up.</p>
  <div class="slots">${SLOTS.map(sl=>{const st=S.st[sl.i],def=STATIONS[sl.t],lk=r<sl.lvl,c=st?def.up[st.tier-1]:def.cost,tier=st?st.tier:1,nx=st&&c!=null?st.tier+1:null;
    const wr=st&&st.wear>0?`<p style="color:${st.wear>=100?'#F87171':st.wear>60?'#FACC15':'#9CA3AF'}">${st.wear>=100?'⚠ BROKEN':'Wear '+Math.round(st.wear)+'%'} · <a href="#" data-fix="${sl.i}" style="color:#93C5FD">repair ${money0(repairCost(sl.i))}</a></p>`:'';
    const tag=lk?'LOCKED':!st?'BUILD':`TIER ${tier}`;
    const act=lk?'':st?(c!=null?`<button class="btn" data-up="${sl.i}">Upgrade ${money0(c)}</button>`:'<span class="maxd">MAX</span>'):`<button class="btn pri" data-buy="${sl.i}">Build ${money0(def.cost)}</button>`;
    const next=nx?`<div class="nx">${img('st:'+sl.t+':'+nx)}<div><small>NEXT TIER</small><b>Tier ${nx}</b><button class="lnk" data-pv="st:${sl.t}:${nx}" data-pt="${esc(def.name)} · Tier ${nx}" data-ps="What you get when you upgrade.">${ic('eye')} Preview</button></div></div>`:'';
    return `<div class="slotc ${lk?'lock':''}"><div class="pvthumb">${img('st:'+sl.t+':'+tier,lk?'gray':'')}<span class="tb t${Math.min(tier,3)}">${tag}</span>
      <button class="pvbtn" data-pv="st:${sl.t}:${tier}" data-pt="${esc(def.name)}${st?' · Tier '+tier:''}" data-ps="${esc(def.line)}" title="Preview">${ic('eye')}</button></div>
      <div class="slotbody"><b>${def.name}</b>${st?`<span class="pips">${Array.from({length:def.up.length+1},(_,i)=>i+1).map(k=>`<i class="${k<=st.tier?'on':''}"></i>`).join('')}</span>`:''}
      <p>${lk?'🔒 Unlocks at '+RANKS[sl.lvl].name:def.line}${isRoom(sl.t)?` <span style="color:#FDE68A">· guests think a night is worth ~${money0(roomWorth(sl.t,null,tier))}</span>`:''}</p>${wr}${next}<div class="slotacts">${act}</div></div></div>`;}).join('')}</div>`,{cls:'dark panel wide xwide'});
  bindClose(C);bindPreviews(C);C.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const x=buyStation(+b.dataset.buy);if(x.err){toast(x.err,'bad');sfx('bad');return;}built(+b.dataset.buy);buildUI();});
  C.querySelectorAll('[data-fix]').forEach(a=>a.onclick=e=>{e.preventDefault();const x=repair(+a.dataset.fix);if(x.err){toast(x.err,'bad');return;}sfx('good');toast(`<b>Repaired</b> · ${money0(x.c)}`,'good');refreshWear();buildUI();});
  C.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const x=upgradeStation(+b.dataset.up);if(x.err){toast(x.err,'bad');sfx('bad');return;}built(+b.dataset.up,true);buildUI();});}
function built(slot,up){refreshSlots();autoAssign();sfx('big');const sl=SLOTS[slot];burst(sl.x,1.5,sl.z,{n:30,add:true,color:GOLD,spread:3,up:4,g:6,life:1,size:.06});toast(`<b>${up?'Upgraded':'Built'}</b> · ${STATIONS[sl.t].name}`,'good');}


/* ---------- Rates: one price per room type, against Rusty ---------- */
function ratesUI(){const types=ROOM_ORDER.filter(t=>has(t)||t==='single'||t==='double');let r={...S.rates},ota=S.ota;
  const C=openModal(`${X}<div class="eyebrow">Front desk · revenue management</div><h2>🛎️ Room rates</h2>
  <div class="dz"><div>${types.map(t=>`<div class="rateRow"><h4>${ROOMT[t].icon} ${ROOMT[t].name} ${has(t)?`<small style="color:#9CA3AF">· ${roomsOfType(t).length} built</small>`:'<small style="color:#64748B">· none built yet</small>'}</h4>
      <div class="sl"><input type="range" data-t="${t}" min="${Math.round(ROOMT[t].worth*.35)}" max="${Math.round(ROOMT[t].worth*2.6)}" step="1" value="${r[t]}"><b data-v="${t}"></b></div><div class="rateInfo" data-i="${t}"></div></div>`).join('')}
    <h4>Booking sites</h4><label class="tog"><input type="checkbox" id="rOta" ${ota?'checked':''}> List on BookBot.com <small>+35% travelers see you · they keep 15% of the bookings they send</small></label>
    <h4>Marketing</h4><div class="slots mkt" style="grid-template-columns:1fr">
      <div class="slotc"><div class="ico">📰</div><div><b>Flyers at the airport</b><p>$350 · a few more travelers for a few days.</p></div><button class="btn" data-ad="flyers">Run</button></div>
      <div class="slotc"><div class="ico">📱</div><div><b>Social media ads</b><p>$900 · a bigger boost.</p></div><button class="btn" data-ad="social">Run</button></div>
      <div class="slotc"><div class="ico">🛣️</div><div><b>Highway billboard</b><p>$2,200 · the biggest boost.</p></div><button class="btn" data-ad="billboard">Run</button></div></div>
  </div><div><div class="calc" id="rCalc"></div><div class="mact" style="margin-top:12px"><button class="btn pri big" id="rGo" style="width:100%">Save rates</button></div></div></div>`,{cls:'dark panel wide xwide'});
  bindClose(C);const calc=()=>{let tot=0;types.forEach(t=>{const w=avgWorth(t),rr=rustyRate(t),v=r[t];C.querySelector(`[data-v="${t}"]`).textContent=money0(v)+'/night';
      const verdict=v>w*1.08?['gd','Most guests will say no']:v<w*.7?['','Cheap: fills up, leaves money on the table']:['gu','Good value'];
      C.querySelector(`[data-i="${t}"]`).innerHTML=`Guests think it's worth <b>${money0(w)}</b>${rr?` · Rusty charges <b>${money0(rr)}</b>`:''} · <b class="${verdict[0]}">${verdict[1]}</b>`;});
    const wk=isWeekend(),tr=travelersToday();
    $('#rCalc').innerHTML=iconize(`<div class="row"><span>Travelers in town today</span><b>~${tr.toFixed(0)}</b></div><div class="row"><span>Tonight is</span><b>${DOW[dowIdx()]}${wk?' (weekend: families + couples)':' (weekday: business)'}</b></div>
      <div class="row"><span>Your rating</span><b>${S.rating.toFixed(1)} ${starsTxt(S.rating)}</b></div><div class="row"><span>Rooms built</span><b>${roomCount()}</b></div>
      <div class="row"><span>Last night: occupancy</span><b>${S.hist.length?(S.hist[S.hist.length-1].occ*100).toFixed(0)+'%':'—'}</b></div><div class="row"><span>Last night: ADR</span><b>${S.hist.length?money0(S.hist[S.hist.length-1].adr):'—'}</b></div>
      <div class="verdict">A room you don't sell tonight earns <b>$0 forever</b>. Price too high and rooms sit empty; too low and you leave money on the table. Watch RevPAR in the Books.</div>`);};
  C.querySelectorAll('[data-t]').forEach(i=>i.oninput=()=>{r[i.dataset.t]=+i.value;calc();});$('#rOta').onchange=e=>{ota=e.target.checked;};
  $('#rGo').onclick=()=>{setRates(r,ota);toast('<b>Rates saved</b>','good');sfx('good');if(ota&&!S.lessons.commission)advise('💡 BookBot brings more travelers, but keeps <b>15%</b> of every booking it sends. That is a cost to win a customer.',9000);closePanel();};
  C.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{const x=runAds(b.dataset.ad);if(x.err){toast(x.err,'bad');sfx('bad');return;}toast(`<b>Campaign running</b> · ${money0(x.c)}`,'good');sfx('big');calc();});calc();}

/* ---------- Guests: who stays, what they say ---------- */
function guestsUI(){const segs=SEG_ORDER.map(k=>({k,n:S.hist.slice(-7).reduce((a,h)=>a,0)}));const last=S.hist[S.hist.length-1];
  const C=openModal(`${X}<div class="eyebrow">Night ${S.day} · ${occCount()} rooms occupied</div><h2>⭐ Guests + reviews</h2>
  <div class="cards4"><div><em>Rating</em><b>${S.rating.toFixed(2)}</b><small style="color:#FDE68A">${starsTxt(S.rating)}</small></div><div><em>In line now</em><b>${S.queue.length}</b></div><div><em>Rooms to clean</em><b class="${dirtyCount()?'gd':'gu'}">${dirtyCount()}</b></div><div><em>vs Rusty (share)</em><b class="${S.rusty.share>.5?'gu':'gd'}">${Math.round(S.rusty.share*100)}%</b></div></div>
  <h3 style="margin:14px 0 6px">Who books here</h3><div class="segs">${SEG_ORDER.map(k=>{const s=SEGS[k],best=bestOffer(k);return `<div class="seg"><i style="background:${s.col}">${s.icon}</i><div><b>${s.name}</b><p>Wants: ${s.wants.map(t=>ROOMT[t].name).join(' or ')}. Likes: ${Object.keys(s.likes).map(a=>AMEN[a].name).join(', ')||'a low price'}.</p>
    <p style="color:${best&&best.sur>=0?'#4ADE80':'#FCA5A5'}">${best?`Your ${ROOMT[best.t].name} at ${money0(best.rate)} · they'd pay up to ${money0(best.w)}`:'You have nothing they want yet'}</p></div></div>`;}).join('')}</div>
  <h3 style="margin:14px 0 6px">Latest reviews</h3><div class="goals">${S.reviews.slice(0,8).map(r=>`<div class="goal"><i>${SEGS[r.seg].icon}</i><div><b style="color:#FDE68A">${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</b><p>"${esc(r.text)}" · ${SEGS[r.seg].name}, night ${r.day}</p></div></div>`).join('')||'<div class="empty">No reviews yet. Guests review you when they check out.</div>'}</div>
  ${last?`<p style="color:#C9D1DA;margin-top:10px">Last night ${last.walk} travelers left without a room: ${Object.entries(last.walkWhy).filter(e=>e[1]).map(([k,v])=>`${v} ${({price:'thought it was too pricey',full:'found no clean room',wait:'gave up in line',rusty:"chose Rusty's"})[k]}`).join(', ')||'none'}.</p>`:''}`,{cls:'dark panel wide xwide'});bindClose(C);}

/* ---------- Supplies: perishable stock + vendors ---------- */
function suppliesUI(){const u=usePerNight();let v='quick';const q={toil:0,linen:0,food:0};
  const C=openModal(`${X}<div class="eyebrow">Supplies closet</div><h2>🧴 Supplies</h2>
  <div class="cards4">${['toil','linen','food'].map(id=>{const s=SUPPLY[id],st=stock(id),dn=u[id]?st/u[id]:99;return `<div><em>${s.icon} ${s.name}</em><b class="${dn<1.2&&(id!=='food'||has('bfast'))?'gd':''}">${Math.round(st)}</b><small>${id==='food'&&!has('bfast')?'no breakfast bar':dn>30?'plenty':'~'+dn.toFixed(1)+' nights left'}${incoming(id)?' · +'+incoming(id)+' coming':''}</small></div>`;}).join('')}<div><em>🧺 In the wash</em><b>${S.dirtyLinen}</b><small>back tomorrow</small></div></div>
  <div class="dz"><div><h4>Vendor</h4><div class="vend">${Object.keys(VENDORS).map(k=>`<button data-vd="${k}" class="${k===v?'on':''}"><b>${VENDORS[k].icon} ${VENDORS[k].name}</b><small>${VENDORS[k].line}</small></button>`).join('')}</div>
    <h4>Order</h4>${['toil','linen','food'].map(id=>`<div class="ordRow"><span>${SUPPLY[id].icon} ${SUPPLY[id].name} <small>${money0(SUPPLY[id].cost)}/${SUPPLY[id].unit} · ${SUPPLY[id].use}</small></span><div><button class="btn sm" data-m="${id}">−10</button><b data-q="${id}">0</b><button class="btn sm" data-p="${id}">+10</button></div></div>`).join('')}
    <label class="tog"><input type="checkbox" id="sAuto" ${S.autoOrder?'checked':''}> Auto-reorder every night from QuickTruck <small>keeps ~2.5 nights of stock</small></label></div>
    <div><div class="calc" id="sCalc"></div><div class="mact" style="margin-top:12px"><button class="btn pri big" id="sGo" style="width:100%">Place order</button></div></div></div>`,{cls:'dark panel wide xwide'});
  bindClose(C);const calc=()=>{['toil','linen','food'].forEach(id=>C.querySelector(`[data-q="${id}"]`).textContent=q[id]);const c=orderCost(q,v);
    $('#sCalc').innerHTML=`<div class="row"><span>Used per night (recently)</span><b>${Math.round(u.toil)} kits${has('bfast')?' · '+Math.round(u.food)+' plates':''}</b></div><div class="row"><span>Order total</span><b>${money0(c)}</b></div><div class="row"><span>Arrives</span><b>${VENDORS[v].lead===1?'Tomorrow morning':'In 2 days'}</b></div>
      <div class="verdict">Running out costs more than the item: guests who find no shampoo leave bad reviews. But breakfast food <b>spoils in 3 days</b>, so don't over-order it.</div>`;};
  C.querySelectorAll('[data-vd]').forEach(b=>b.onclick=()=>{v=b.dataset.vd;C.querySelectorAll('[data-vd]').forEach(x=>x.classList.toggle('on',x===b));calc();});
  C.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{q[b.dataset.p]+=10;calc();});C.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{q[b.dataset.m]=Math.max(0,q[b.dataset.m]-10);calc();});
  $('#sAuto').onchange=e=>{S.autoOrder=e.target.checked;save();};
  $('#sGo').onclick=()=>{const lines={};Object.keys(q).forEach(k=>{if(q[k])lines[k]=q[k];});const r=placeOrder(lines,v);if(r.err){toast(r.err,'bad');sfx('bad');return;}toast(`<b>Ordered</b> · ${money0(r.c)} from ${VENDORS[v].name}`,'good');sfx('good');closePanel();};calc();}
/* ---------- Team ---------- */
function teamUI(keep){const cands=candidates();const n=S.staff.length;
  const row=(w,crew)=>{const key=`wk:${w.role}:${w.hue%HUES.length}`;
    return `<div class="candcard"><div class="pvthumb tall">${img(key)}<span class="tb">${ROLES[w.role].icon} ${ROLES[w.role].name.split(' ')[0].toUpperCase()}</span>
      <button class="pvbtn" data-pv="${key}" data-pt="${esc(w.name)} · ${esc(ROLES[w.role].name)}" data-ps="${esc(ROLES[w.role].line)}" title="Preview">${ic('eye')}</button></div>
      <div class="slotbody"><b>${esc(w.name)}</b><p>${ROLES[w.role].name} · ${money0(w.wage)}/day<span class="skill"><i style="width:${w.skill*100}%"></i></span><br>
      ${crew?(w.role==='house'?'Cleaning rooms':w.role==='maint'?'Fixing worn rooms':w.role==='sales'?'Watching demand':w.slot!=null?'At: '+STATIONS[SLOTS[w.slot].t].name:'<span style="color:#FDE68A">Needs a station</span>'):ROLES[w.role].line}</p>
      <div class="slotacts"><button class="btn${crew?'':' pri'}" data-${crew?'go':'hire'}="${w.id}">${crew?'Let go':'Hire'}</button></div></div></div>`;};
  const C=openModal(`${X}<div class="eyebrow">${n} on payroll · wages ${money0(wagesPerDay())} a day</div><h2>👥 Your team</h2>
  <h3 class="teamh">Hire today <span class="mut">${cands.length} looking for work</span></h3>
  <div class="cand">${cands.map(c=>row(c,false)).join('')}</div>
  <h3 class="teamh">On payroll <span class="mut">${n||'none yet'}</span></h3>
  ${n?`<div class="crewwrap"><div class="cand roster">${S.staff.map(w=>row(w,true)).join('')}</div></div>`:'<div class="empty">Just you so far. You check guests in and clean rooms yourself. A housekeeper is usually the first hire: dirty rooms can&#39;t be sold.</div>'}
  <p style="color:#9CA3AF;font-size:12.5px;margin-top:10px">Wages are paid every day, whether you sell anything or not. That is a fixed cost.</p>`,{cls:'dark panel wide xwide'});
  const CW=C.querySelector('.crewwrap');
  if(keep){C.scrollTop=keep.c||0;if(CW)CW.scrollTop=keep.w||0;}
  const snap=()=>({c:C.scrollTop,w:CW?CW.scrollTop:0});
  bindClose(C);bindPreviews(C);C.querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{const s=snap();const r=hire(+b.dataset.hire);if(r&&r.err){toast(r.err,'bad');sfx('bad');return;}teamUI(s);});C.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const s=snap();letGo(+b.dataset.go);teamUI(s);});}

/* ---------- Books: the hotel numbers ---------- */
function drawChart(cv,hist){const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);if(!hist.length)return;const n=hist.length,bw=w/n,maxA=Math.max(50,...hist.map(x=>x.adr));
  g.strokeStyle='rgba(255,255,255,.08)';for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,h*i/4);g.lineTo(w,h*i/4);g.stroke();}
  hist.forEach((x,i)=>{const bh=x.occ*(h-22);g.fillStyle=x.occ>=.8?'#22C55E':x.occ>=.5?'#F59E0B':'#EF4444';g.fillRect(i*bw+bw*.18,h-bh-14,bw*.64,bh);g.fillStyle='#9CA3AF';g.font='600 10px Barlow';g.textAlign='center';g.fillText(x.dow[0],i*bw+bw/2,h-2);});
  g.strokeStyle='#FDE68A';g.lineWidth=2.5;g.beginPath();hist.forEach((x,i)=>{const y=h-14-(x.adr/maxA)*(h-26);i?g.lineTo(i*bw+bw/2,y):g.moveTo(i*bw+bw/2,y);});g.stroke();
  g.fillStyle='#FDE68A';hist.forEach((x,i)=>{const y=h-14-(x.adr/maxA)*(h-26);g.beginPath();g.arc(i*bw+bw/2,y,3,0,7);g.fill();});}
function booksUI(){const t=S.totals,pr=t.rev-t.costs,h=S.hist.slice(-14),last=S.hist[S.hist.length-1];
  const rows=S.hist.slice(-7).reverse().map(x=>`<tr><td><b>${x.dow} · night ${x.day}</b></td><td>${x.sold}/${x.avail}</td><td class="${x.occ>=.7?'gu':x.occ<.4?'gd':''}">${(x.occ*100).toFixed(0)}%</td><td>${money0(x.adr)}</td><td><b>${money0(x.revpar)}</b></td><td class="${cls(x.net)}">${money0(x.net)}</td></tr>`).join('');
  const C=openModal(`${X}<div class="eyebrow">${esc(S.name)} · the books</div><h2>📊 Occupancy, ADR, RevPAR</h2><div class="mact" style="justify-content:flex-start;margin:-4px 0 10px"><button class="btn" id="toBank">🏦 Bot Bank: loans + credit${S.kit&&S.kit.loan?' · owe '+money0(S.kit.loan):''}</button></div>
    <div class="cards4"><div><em>All-time revenue</em><b>${money0(t.rev)}</b></div><div><em>All-time costs</em><b>${money0(t.costs)}</b></div><div><em>Profit</em><b class="${cls(pr)}">${money0(pr)}</b></div><div><em>Guests hosted</em><b>${t.guests}</b></div></div>
    ${last?`<div class="kv"><div><em>Last night occupancy</em><b>${(last.occ*100).toFixed(0)}%</b></div><div><em>ADR (avg rate)</em><b>${money0(last.adr)}</b></div><div><em>RevPAR</em><b>${money0(last.revpar)}</b></div><div><em>Costs last night</em><b>${money0(last.cost)}</b></div></div>`:''}
    <h3 style="margin:12px 0 4px">Last 14 nights <small style="color:#9CA3AF">bars = occupancy · gold line = average rate</small></h3><canvas id="bChart" width="760" height="170" style="width:100%;background:#0B0F14;border-radius:10px"></canvas>
    <p style="color:#C9D1DA">Room revenue <b>${money0(t.roomRev)}</b> · extras (shop, spa, ballroom) <b>${money0(t.extra)}</b> · booking-site fees <b class="gd">−${money0(t.otaFee)}</b> · room-nights sold <b>${t.nights}</b>.</p>
    ${rows?`<table class="hold"><tr><th>Night</th><th>Sold</th><th>Occ</th><th>ADR</th><th>RevPAR</th><th>Net</th></tr>${rows}</table>`:'<div class="empty">Finish a night to see your numbers.</div>'}`,{cls:'dark panel wide xwide'});
  bindClose(C);$('#toBank').onclick=bankUI;drawChart($('#bChart'),h);}
/* ---------- Academy + careers ---------- */
function learnUI(tab){tab=tab||'lessons';const C=openModal(`${X}<div class="eyebrow">MoneyBot Academy</div><h2>🎓 The business of hotels</h2>
  <div class="tabsB"><button data-t="lessons" class="${tab==='lessons'?'on':''}">Lessons (${Object.keys(S.lessons).length}/${LESSONS.length})</button><button data-t="careers" class="${tab==='careers'?'on':''}">Careers</button></div>
  ${tab==='lessons'?`<div class="lgrid">${LESSONS.map((l,i)=>`<div class="lcard ${S.lessons[l.id]?'done':''}" data-l="${i}"><b>${esc(l.t)}</b><p>${esc(l.b.slice(0,70))}…</p></div>`).join('')}</div>`
   :`<div class="careers">${CAREERS.map(c=>`<div><b>${esc(c[0])}</b><p>${esc(c[1])}</p><small>🎓 ${esc(c[2])}</small></div>`).join('')}</div>`}`,{cls:'dark panel wide'});
  bindClose(C);C.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>learnUI(b.dataset.t));C.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>lessonUI(+b.dataset.l));}
function lessonUI(i){const l=LESSONS[i];const C=openModal(`${X}<div class="eyebrow">Lesson ${i+1} of ${LESSONS.length}</div><h2>${esc(l.t)}</h2><p style="font-size:17px;line-height:1.5;color:#E5E7EB">${esc(l.b)}</p>
  <h3 style="margin:14px 0 4px">Quick check</h3><p>${esc(l.q)}</p><div class="quiz">${l.a.map((a,j)=>`<button data-a="${j}">${esc(a)}</button>`).join('')}</div><div class="mact" style="margin-top:12px"><button class="btn" id="back">← All lessons</button></div>`,{cls:'dark panel'});
  bindClose(C);$('#back').onclick=()=>learnUI();C.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const ok=+b.dataset.a===l.c;b.classList.add(ok?'ok':'no');
    if(ok){sfx('good');if(!S.lessons[l.id]){S.lessons[l.id]=1;S.happy=Math.min(100,S.happy+1);save();toast(`<b>Lesson learned</b> · ${esc(l.t)}`,'good');}C.querySelectorAll('[data-a]').forEach(x=>x.disabled=true);
      const nx=LESSONS.findIndex((x,j)=>j>i&&!S.lessons[x.id]);if(nx>=0){const n=document.createElement('button');n.className='btn pri';n.textContent='Next lesson →';n.onclick=()=>lessonUI(nx);$('.mact').appendChild(n);}}else{sfx('bad');b.disabled=true;}});}
function goalsUI(){const ri2=rankIdx(),nx=RANKS[ri2+1];const C=openModal(`${X}<div class="eyebrow">From garage gym to fitness empire</div><h2>🎯 Goals</h2>
  <div class="ladder">${RANKS.map((r,i)=>`<div class="${i===ri2?'on':i<ri2?'past':''}">${r.name}<small>${i?r.m+' members · '+money0(r.rev):'Start'}</small></div>`).join('')}</div>
  ${nx?`<p style="color:#C9D1DA">Next: <b>${nx.name}</b>. <b>${nx.m}</b> members (you: ${S.members}) and <b>${money0(nx.rev)}</b> total revenue (you: ${money0(S.totals.rev)}). Unlocks new equipment.</p>`:'<p><b>Fitness Empire.</b> You made it to the top.</p>'}
  <div class="goals">${MISSIONS.map(m=>`<div class="goal ${S.missions[m[0]]?'done':''}"><i>${S.missions[m[0]]?'✅':''}</i><div><b>${esc(m[1])}</b><p>${esc(m[2])}</p></div></div>`).join('')}</div>`,{cls:'dark panel wide'});bindClose(C);}


function goalsUI(){const ri2=rankIdx(),nx=RANKS[ri2+1];const C=openModal(`${X}<div class="eyebrow">From roadside motel to hotel chain</div><h2>🎯 Goals</h2>
  <div class="ladder">${RANKS.map((r,i)=>`<div class="${i===ri2?'on':i<ri2?'past':''}">${r.name}<small>${i?r.rooms+' rooms · '+money0(r.rev):'Start'}</small></div>`).join('')}</div>
  ${nx?`<p style="color:#C9D1DA">Next: <b>${nx.name}</b>. <b>${nx.rooms}</b> guest rooms (you: ${roomCount()}) and <b>${money0(nx.rev)}</b> total revenue (you: ${money0(S.totals.rev)}). Unlocks new rooms and amenities.</p>`:'<p><b>Hotel Chain.</b> You made it to the top.</p>'}
  <div class="goals">${MISSIONS.map(m=>`<div class="goal ${S.missions[m[0]]?'done':''}"><i>${S.missions[m[0]]?'✅':''}</i><div><b>${esc(m[1])}</b><p>${esc(m[2])}</p></div></div>`).join('')}</div>`,{cls:'dark panel wide'});bindClose(C);}

/* ---------- weekly report ---------- */
function weekReport(w){const C=openModal(`<div class="report"><div class="eyebrow">Week ${w.week} wrap-up</div><h2>${w.occ>=.75?'Packed house!':w.occ>=.5?'Solid week':'Too many empty rooms'}</h2>
  <div class="vs"><div><em>Occupancy</em><b class="${w.occ>=.7?'gu':w.occ<.4?'gd':''}">${(w.occ*100).toFixed(0)}%</b></div><div><em>ADR</em><b>${money0(w.adr)}</b></div><div><em>RevPAR</em><b>${money0(w.revpar)}</b></div><div><em>Profit</em><b class="${cls(w.net)}">${money0(w.net)}</b></div></div>
  <canvas id="wChart" width="560" height="140" style="width:100%;background:#0B0F14;border-radius:10px;margin:8px 0"></canvas>
  <p style="color:#C9D1DA;text-align:left">${w.guests} guests stayed and ${w.walk} travelers left without a room. You won <b>${Math.round(w.share*100)}%</b> of travelers vs Rusty. Rating: <b style="color:#FDE68A">${w.rating.toFixed(1)}★</b>.<br>${w.occ<.5?'Empty rooms earn $0. Try lower rates on weekdays, or market the hotel.':w.occ>.9?'You sold almost everything. That usually means your rates could go up.':'RevPAR blends price and occupancy. Push it up a little every week.'}</p>
  <div class="mact"><button class="btn pri big" id="ok" data-focus>Next week</button></div></div>`,{cls:'dark panel'});drawChart($('#wChart'),w.days);C.querySelector('#ok').onclick=closeModal;}
function eventUI(e){const C=openModal(`<div class="eyebrow">Hotel news</div><h2>${esc(e.t)}</h2><p style="font-size:16px;color:#E5E7EB">${esc(e.b)}</p><div class="mact">${e.a.map((a,i)=>`<button class="btn ${i?'':'pri'}" data-i="${i}">${esc(a[0])}</button>`).join('')}</div>`,{cls:'dark panel'});
  C.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const fx=e.a[+b.dataset.i][1];applyEffects(fx);closeModal();refreshWear();
    if(fx.inspect)toast(S.flags.inspect>0?'<b>The inspector loved it.</b> Rating up!':'<b>The inspector found problems.</b> Rating down.',S.flags.inspect>0?'good':'bad');
    else if(fx.cash)toast((fx.cash>0?'+':'')+money0(fx.cash),fx.cash<0?'bad':'good');
    if(e.lesson){const l=LESSONS.find(x=>x.id===e.lesson);if(l&&!S.lessons[l.id])advise(`💡 <b>${l.t}:</b> ${l.b}`,11000);}});}
