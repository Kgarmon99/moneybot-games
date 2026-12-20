/* =====================================================================
   BOT-ADE 3.0 · UI extras: icons, Bot Bank, sticker book, pour button,
   cinematic shots, graphics quality.
   ===================================================================== */
Object.assign(IC,{
  cocoa:'<svg viewBox="0 0 64 64"><path d="M14 20h34v26a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10z" fill="#FDE68A" stroke="#92400E" stroke-width="3"/><path d="M48 26h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#92400E" stroke-width="4"/><ellipse cx="31" cy="22" rx="15" ry="4" fill="#7C3F1D"/><path d="M24 4c-3 4 3 6 0 10M34 4c-3 4 3 6 0 10" stroke="#CBD5E1" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  marsh:'<svg viewBox="0 0 64 64"><rect x="8" y="28" width="22" height="18" rx="7" fill="#fff" stroke="#F9A8D4" stroke-width="3"/><rect x="32" y="20" width="24" height="20" rx="8" fill="#fff" stroke="#F9A8D4" stroke-width="3"/><rect x="22" y="40" width="22" height="16" rx="7" fill="#FCE7F3" stroke="#F9A8D4" stroke-width="3"/></svg>',
  milk:'<svg viewBox="0 0 64 64"><path d="M22 6h20v8l6 10v32H16V24l6-10z" fill="#fff" stroke="#60A5FA" stroke-width="3"/><path d="M16 30h32v14H16z" fill="#BFDBFE"/><path d="M22 14h20" stroke="#60A5FA" stroke-width="3"/><text x="32" y="41" font-size="10" font-family="Fredoka,sans-serif" font-weight="700" fill="#1D4ED8" text-anchor="middle">MILK</text></svg>',
  snowy:'<svg viewBox="0 0 64 64"><path d="M18 36a10 10 0 0 1 2-20 14 14 0 0 1 26 4 9 9 0 0 1 0 16z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/><g stroke="#60A5FA" stroke-width="3" stroke-linecap="round"><path d="M22 44v12M16 50h12M18 46l8 8M26 46l-8 8"/><path d="M42 44v12M36 50h12M38 46l8 8M46 46l-8 8"/></g></svg>',
  stickers:'<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="10" fill="#FEF3C7" stroke="#F59E0B" stroke-width="3"/><path d="M32 16l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/></svg>',
  bank:'<svg viewBox="0 0 64 64"><path d="M8 24L32 10l24 14z" fill="#FDE68A" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/><g fill="#FEF3C7" stroke="#B45309" stroke-width="3"><rect x="13" y="28" width="7" height="20"/><rect x="28.5" y="28" width="7" height="20"/><rect x="44" y="28" width="7" height="20"/></g><rect x="8" y="50" width="48" height="6" fill="#FDE68A" stroke="#B45309" stroke-width="3"/></svg>'});
IC.cold=IC.cold||IC.sunny;IC.chilly=IC.chilly||IC.cloudy;IC.mild=IC.mild||IC.sunny;

/* ---------- Bot Bank (shown inside the store) ---------- */
function bankHTML(){const B=S.bank;return `<div class="bank"><div class="bh">${IC.bank}<div><b>Bot Bank</b><span>Savings earn <em>10% interest</em> every week. Money in the bank is safe from bad days.</span></div></div>
  <div class="bgrid"><div><small>In savings</small><b>${money(B.save)}</b>${B.interest?`<i>+${money(B.interest)} interest so far</i>`:''}</div>
  <div><small>Loan</small><b class="${B.owe?'neg':''}">${B.owe?money(B.owe):'None'}</b>${B.owe?`<i>Due day ${B.due}</i>`:'<i>Borrow $20, pay back $22</i>'}</div></div>
  <div class="bact"><button class="buy" data-bank="dep5" ${S.cash>=500?'':'disabled'}><span>Save $5</span></button><button class="buy" data-bank="depall" ${S.cash>0?'':'disabled'}><span>Save all</span></button>
  <button class="undo w" data-bank="wd" ${B.save?'':'disabled'}>Take out ${money(Math.min(500,B.save))}</button>
  ${B.owe?`<button class="undo w" data-bank="repay" ${S.cash>0?'':'disabled'}>Pay back</button>`:`<button class="undo w" data-bank="borrow">Borrow $20</button>`}</div></div>`;}
function bindBank(C,re){C.querySelectorAll('[data-bank]').forEach(b=>b.onclick=()=>{const k=b.dataset.bank;
  if(k==='dep5')deposit(500);if(k==='depall')deposit(S.cash);if(k==='wd')withdraw(500);if(k==='repay')repay();
  if(k==='borrow'){borrow();say('You borrowed 20 dollars. You must pay back 22 dollars in a week. The extra 2 dollars is the cost of borrowing.');if(!S.lessons.loan)S.pendingLesson='loan';}
  else if((k==='dep5'||k==='depall')&&!S.lessons.interest){S.pendingLesson='interest';say('Your money is in the Bot Bank. Every week the bank adds 10 percent interest. That is free money for saving!');}
  save();hud();re();});}

/* ---------- sticker book ---------- */
function stickerBook(back){const got=S.stickers||{},n=Object.keys(got).length;
  const C=openModal(`<div class="menu"><div class="eyebrow">Sticker book</div><h2>${n} of ${STICKERS.length} stickers</h2>
    <div class="stgrid">${STICKERS.map(([id,name,em,how])=>`<div class="stk ${got[id]?'got':''}"><i>${got[id]?em:'?'}</i><b>${got[id]?esc(name):'???'}</b><small>${esc(how)}</small></div>`).join('')}</div>
    <button class="open" id="sbBack" data-focus>Back</button></div>`,{cls:'card wide'});
  say(n?'You have '+n+' stickers. Can you find them all?':'Earn stickers by playing. Can you find them all?');
  C.querySelector('#sbBack').onclick=()=>{closeModal();back&&back();};}

/* ---------- the pour button ---------- */
function bindPour(){const b=$('#pourBtn');const down=e=>{e.preventDefault();pourDown();},up=e=>{e.preventDefault();releasePour();};
  b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);
  addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&S&&S.phase==='open'&&!$('#modal').classList.contains('on')){e.preventDefault();pourDown();}});
  addEventListener('keyup',e=>{if(e.code==='Space'&&S&&S.phase==='open'){e.preventDefault();releasePour();}});}
function pourHud(){const el=$('#pour');if(!S||S.phase!=='open'){el.hidden=true;return;}const f=RUN.queue[0],ready=f&&f.state==='atCounter';el.hidden=false;
  el.classList.toggle('ready',!!ready);el.classList.toggle('hold',RUN.pour.hold);const fl=clamp(RUN.pour.fill,0,1.15);$('#pourFill').style.height=(fl/1.15*100)+'%';
  $('#pourFill').style.background=PROD().liquid;$('#pourLbl').textContent=ready?(RUN.pour.hold?'Let go at the line!':'Hold to pour'):'Waiting for a bot…';
  if(ready&&!RUN.pour.hold){const left=Math.max(0,(S.up.helper?1.5:2.7)-RUN.serveT);$('#pourTimer').style.width=(left/(S.up.helper?1.5:2.7)*100)+'%';}else $('#pourTimer').style.width='0%';}
function pourResult(q,tip){const t={perfect:'PERFECT POUR!',good:'Nice pour',short:'A little short',spill:'Spill!'}[q];if(!t)return;const el=document.createElement('div');el.className='pres '+q;
  el.innerHTML=t+(tip?` <b>+${money(tip)} tip</b>`:'');$('#pour').appendChild(el);setTimeout(()=>el.remove(),1100);}

/* ---------- cinematic shots ---------- */
function cine(kind){if(QUAL.reduced)return;CAM.cine=kind;CAM.ct=0;}
function cineTarget(){const k=CAM.cine,t=CAM.ct;
  if(k==='open'){if(t>2.4){CAM.cine=null;return null;}const e=t/2.4,a=1-Math.pow(1-e,3);return [V(-2.5+a*7.7,1.6+a*2.9,6+a*8.6),V(0,2.0+a*.6,1)];}
  if(k==='queue'){if(t>2.2){CAM.cine=null;return null;}return [V(9-t*.6,2.2,9.5),V(1.5,1.4,2.5)];}
  if(k==='jar'){if(t>1.8){CAM.cine=null;return null;}return [V(1.2,2.9,4.6),V(-.8,2.1,.8)];}
  return null;}

/* ---------- graphics quality: Auto / High / Low ---------- */
const QUAL={pref:(()=>{try{return localStorage.getItem('botade.gfx')||'auto';}catch(e){return 'auto';}})(),lvl:LOW?0:2,acc:0,n:0,reduced:matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches};
function setQuality(l){QUAL.lvl=l;LOOK.noPost=l<2;renderer.shadowMap.enabled=l>=1&&!LOW;window.QUALPR=l>=2?1.5:l===1?1.1:.8;
  if(LOOK.tufts)LOOK.tufts.count=l>=2?LOOK.tufts.userData.full||LOOK.tufts.count:Math.floor((LOOK.tufts.userData.full||LOOK.tufts.count)*.35);
  scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true);});resize();if(composer){const v=renderer.getDrawingBufferSize(new THREE.Vector2());composer.setSize(v.x,v.y);}}
function applyGfxPref(){if(LOOK.tufts&&!LOOK.tufts.userData.full)LOOK.tufts.userData.full=LOOK.tufts.count;const p=QUAL.pref;setQuality(p==='high'?2:p==='low'?0:(LOW?0:2));}
function tickQuality(dt){if(QUAL.pref!=='auto'||QUAL.lvl===0)return;QUAL.acc+=dt;QUAL.n++;if(QUAL.n<90)return;const avg=QUAL.acc/QUAL.n;QUAL.acc=0;QUAL.n=0;
  if(avg>.034){setQuality(QUAL.lvl-1);console.log('[bot-ade] graphics lowered to',QUAL.lvl);}}
function setGfxPref(p){QUAL.pref=p;try{localStorage.setItem('botade.gfx',p);}catch(e){}applyGfxPref();}
