/* =====================================================================
   BOT-ADE · ui: big picture buttons, spoken help, the profit report.
   ===================================================================== */
const IC={
  lemon:'<svg viewBox="0 0 64 64"><ellipse cx="30" cy="36" rx="22" ry="17" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/><ellipse cx="22" cy="30" rx="7" ry="4" fill="#FEF9C3"/><path d="M48 22c6-8 12-6 13-4-4 6-9 7-13 4z" fill="#22C55E" stroke="#15803D" stroke-width="2"/><circle cx="52" cy="36" r="3" fill="#CA8A04"/></svg>',
  sugar:'<svg viewBox="0 0 64 64"><path d="M14 18h36l-3 38H17z" fill="#fff" stroke="#9CA3AF" stroke-width="3"/><path d="M14 18l6-8h24l6 8" fill="#F3F4F6" stroke="#9CA3AF" stroke-width="3"/><rect x="20" y="30" width="24" height="12" rx="3" fill="#F472B6"/><text x="32" y="40" font-size="9" font-family="Fredoka,sans-serif" font-weight="700" fill="#fff" text-anchor="middle">SUGAR</text></svg>',
  cup:'<svg viewBox="0 0 64 64"><path d="M16 14h32l-4 42H20z" fill="#fff" stroke="#0EA5E9" stroke-width="3"/><path d="M18 24h28" stroke="#0EA5E9" stroke-width="3"/><path d="M19 36h26" stroke="#FACC15" stroke-width="5"/></svg>',
  ice:'<svg viewBox="0 0 64 64"><rect x="10" y="22" width="22" height="22" rx="5" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3" transform="rotate(-10 21 33)"/><rect x="30" y="18" width="24" height="24" rx="5" fill="#F0F9FF" stroke="#38BDF8" stroke-width="3" transform="rotate(8 42 30)"/><rect x="22" y="36" width="20" height="20" rx="5" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3"/><path d="M27 41l5 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  sunny:'<svg viewBox="0 0 64 64"><g stroke="#F59E0B" stroke-width="4" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(a=>`<line x1="32" y1="6" x2="32" y2="13" transform="rotate(${a} 32 32)"/>`).join('')+'</g><circle cx="32" cy="32" r="14" fill="#FACC15" stroke="#F59E0B" stroke-width="3"/></svg>',
  hot:'<svg viewBox="0 0 64 64"><g stroke="#EA580C" stroke-width="5" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(a=>`<line x1="32" y1="4" x2="32" y2="12" transform="rotate(${a} 32 32)"/>`).join('')+'</g><circle cx="32" cy="32" r="16" fill="#FB923C" stroke="#EA580C" stroke-width="3"/><path d="M25 30q2-3 4 0M35 30q2-3 4 0" stroke="#7C2D12" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M26 38q6 5 12 0" stroke="#7C2D12" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
  cloudy:'<svg viewBox="0 0 64 64"><circle cx="40" cy="22" r="10" fill="#FACC15" stroke="#F59E0B" stroke-width="3"/><path d="M14 46a10 10 0 0 1 2-20 13 13 0 0 1 25 2 9 9 0 0 1 9 18z" fill="#fff" stroke="#94A3B8" stroke-width="3"/></svg>',
  rainy:'<svg viewBox="0 0 64 64"><path d="M12 38a10 10 0 0 1 2-20 13 13 0 0 1 25 2 9 9 0 0 1 9 18z" fill="#CBD5E1" stroke="#64748B" stroke-width="3"/><g stroke="#3B82F6" stroke-width="4" stroke-linecap="round"><line x1="20" y1="45" x2="17" y2="54"/><line x1="31" y1="45" x2="28" y2="56"/><line x1="42" y1="45" x2="39" y2="54"/></g></svg>',
  coin:'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#FACC15" stroke="#CA8A04" stroke-width="4"/><circle cx="32" cy="32" r="16" fill="none" stroke="#EAB308" stroke-width="3"/><text x="32" y="41" font-size="24" font-family="Fredoka,sans-serif" font-weight="700" fill="#A16207" text-anchor="middle">$</text></svg>',
  jar:'<svg viewBox="0 0 64 64"><rect x="16" y="12" width="32" height="6" rx="3" fill="#94A3B8"/><path d="M14 20h36v30a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="3"/><circle cx="26" cy="46" r="6" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/><circle cx="38" cy="48" r="6" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/><circle cx="32" cy="38" r="6" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/></svg>',
  star:'<svg viewBox="0 0 64 64"><path d="M32 6l7.6 16 17.4 2.2-12.8 12 3.3 17.3L32 45l-15.5 8.5 3.3-17.3L7 24.2 24.4 22z" fill="#FACC15" stroke="#CA8A04" stroke-width="3" stroke-linejoin="round"/></svg>',
  starOff:'<svg viewBox="0 0 64 64"><path d="M32 6l7.6 16 17.4 2.2-12.8 12 3.3 17.3L32 45l-15.5 8.5 3.3-17.3L7 24.2 24.4 22z" fill="#E5E7EB" stroke="#CBD5E1" stroke-width="3" stroke-linejoin="round"/></svg>',
  starHalf:'<svg viewBox="0 0 64 64"><defs><linearGradient id="hs"><stop offset="50%" stop-color="#FACC15"/><stop offset="50%" stop-color="#E5E7EB"/></linearGradient></defs><path d="M32 6l7.6 16 17.4 2.2-12.8 12 3.3 17.3L32 45l-15.5 8.5 3.3-17.3L7 24.2 24.4 22z" fill="url(#hs)" stroke="#CA8A04" stroke-width="3" stroke-linejoin="round"/></svg>',
  truck:'<svg viewBox="0 0 64 64"><rect x="4" y="20" width="38" height="24" rx="4" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/><path d="M42 28h10l8 9v7H42z" fill="#FDE047" stroke="#CA8A04" stroke-width="3"/><rect x="10" y="25" width="22" height="9" rx="2" fill="#1F2937"/><circle cx="16" cy="47" r="6" fill="#1F2937"/><circle cx="50" cy="47" r="6" fill="#1F2937"/><ellipse cx="23" cy="15" rx="8" ry="5" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/></svg>',
  sign:'<svg viewBox="0 0 64 64"><path d="M18 58L30 8h4l12 50" fill="none" stroke="#9CA3AF" stroke-width="4"/><rect x="14" y="14" width="36" height="28" rx="4" fill="#FFF7D1" stroke="#B45309" stroke-width="3"/><ellipse cx="32" cy="28" rx="9" ry="7" fill="#FACC15"/></svg>',
  speaker:'<svg viewBox="0 0 64 64"><rect x="14" y="8" width="28" height="48" rx="5" fill="#1F2937"/><circle cx="28" cy="20" r="5" fill="#9CA3AF"/><circle cx="28" cy="40" r="10" fill="#9CA3AF"/><path d="M48 18q6 6 0 12M52 12q10 12 0 24" stroke="#A855F7" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  umbrella:'<svg viewBox="0 0 64 64"><path d="M6 30a26 20 0 0 1 52 0z" fill="#F472B6" stroke="#BE185D" stroke-width="3"/><path d="M19 30a13 20 0 0 1 26 0" fill="#fff" opacity=".7"/><path d="M32 30v24q0 4-4 4" stroke="#6B7280" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  cooler:'<svg viewBox="0 0 64 64"><rect x="8" y="24" width="48" height="30" rx="5" fill="#2563EB"/><rect x="6" y="18" width="52" height="10" rx="4" fill="#fff" stroke="#93C5FD" stroke-width="2"/><rect x="24" y="12" width="16" height="6" rx="3" fill="#1E3A8A"/><path d="M20 38l6 4 6-8" stroke="#BFDBFE" stroke-width="3" fill="none"/></svg>',
  fancy:'<svg viewBox="0 0 64 64"><path d="M18 18h28l-4 40H22z" fill="#F9A8D4" stroke="#DB2777" stroke-width="3"/><path d="M36 18l8-14" stroke="#22C55E" stroke-width="4" stroke-linecap="round"/><path d="M20 30h24" stroke="#fff" stroke-width="4"/><circle cx="26" cy="12" r="5" fill="#FACC15"/></svg>',
  helper:'<svg viewBox="0 0 64 64"><rect x="16" y="14" width="32" height="26" rx="10" fill="#22C55E"/><rect x="21" y="20" width="22" height="13" rx="6" fill="#05070D"/><circle cx="28" cy="27" r="3" fill="#86EFAC"/><circle cx="37" cy="27" r="3" fill="#86EFAC"/><rect x="20" y="42" width="24" height="16" rx="6" fill="#16A34A"/><line x1="32" y1="14" x2="32" y2="6" stroke="#16A34A" stroke-width="3"/><circle cx="32" cy="5" r="3" fill="#FACC15"/></svg>',
  paint:'<svg viewBox="0 0 64 64"><path d="M32 6C16 6 6 18 6 31s9 25 22 25c5 0 5-5 3-8s0-7 5-7h9c7 0 13-5 13-12C58 16 47 6 32 6z" fill="#FDE68A" stroke="#CA8A04" stroke-width="3"/><circle cx="20" cy="26" r="5" fill="#F472B6"/><circle cx="30" cy="17" r="5" fill="#60A5FA"/><circle cx="42" cy="20" r="5" fill="#34D399"/></svg>',
  ade:'<svg viewBox="0 0 64 64"><rect x="10" y="18" width="44" height="36" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/><rect x="16" y="26" width="32" height="18" rx="8" fill="#05070D"/><rect x="22" y="31" width="7" height="8" rx="3" fill="#F59E0B"/><rect x="35" y="31" width="7" height="8" rx="3" fill="#F59E0B"/><ellipse cx="32" cy="13" rx="12" ry="8" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/><path d="M40 6q6-4 9 0-5 3-9 0z" fill="#22C55E"/></svg>',
  speak:'<svg viewBox="0 0 64 64"><path d="M10 24h10l14-12v40L20 40H10z" fill="currentColor"/><path d="M42 22q8 10 0 20M48 16q14 16 0 32" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  mute:'<svg viewBox="0 0 64 64"><path d="M10 24h10l14-12v40L20 40H10z" fill="currentColor"/><path d="M42 24l14 16M56 24L42 40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
  note:'<svg viewBox="0 0 64 64"><path d="M24 46V12l26-6v34" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="18" cy="46" r="7" fill="currentColor"/><circle cx="44" cy="40" r="7" fill="currentColor"/></svg>',
  menu:'<svg viewBox="0 0 64 64"><path d="M12 18h40M12 32h40M12 46h40" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>',
};
const UPICON={sign:'sign',speaker:'speaker',umbrella:'umbrella',cooler:'cooler',fancy:'fancy',helper:'helper'};
function starsHTML(n){let h='';for(let i=1;i<=5;i++)h+=n>=i?IC.star:n>=i-.5?IC.starHalf:IC.starOff;return `<span class="stars">${h}</span>`;}

/* ---------- HUD ---------- */
function hud(){document.body.classList.toggle('prep-open',!$('#prep').hidden);if(!S)return;$('#hCash').textContent=money(S.cash);$('#hDay').textContent='Day '+S.day+(S.daysTotal?'/'+S.daysTotal:'');$('#hWx').innerHTML=IC[S.weather];$('#hStars').innerHTML=starsHTML(S.stars);
  const gc=S.truck?1:clamp(S.cash/S.goalCost,0,1);$('#goalFill').style.width=(gc*100)+'%';$('#goalTxt').textContent=S.truck?'Truck unlocked!':money(S.cash)+' of '+money(S.goalCost);
  if(S.phase==='open'){$('#dayhud').hidden=false;$('#dCups').textContent=cupsAvail();$('#dSold').textContent=S.today.sold;$('#dEarn').textContent=money(S.today.earned);$('#sunDot').style.left=clamp(RUN.T/DAY_SECS*100,0,100)+'%';}else $('#dayhud').hidden=true;}
function bubbleHide(){$('#bubble').classList.remove('on');}

/* ---------- morning: weather, shop, price, open ---------- */
function showMorning(){closeModal();if(S.day>1&&!S.today.paperRead){S.today.paperRead=1;newspaper(showMorning);return;}const w=WEATHER[S.weather];const P=$('#prep');P.hidden=false;renderPrep();
  if(S.day===1)say('Welcome to Bot-Ade! Every cup needs 1 lemon, 1 scoop of sugar, 1 cup and 1 scoop of ice. Buy what you need, pick a price, then open your stand!');
  else if(S.day===2&&!S.lessons.weather){lesson('weather');}
  else say(S.event?`Day ${S.day}. ${S.event.body}`:`Day ${S.day}. ${w.say}`);}
function priceFace(){const w=WEATHER[S.weather],r=S.price/(w.pay*(S.up.fancy?1.2:1));
  if(r<=.6)return ['Bargain!','Lots of bots will buy, but you keep less.','#16A34A'];
  if(r<=1.0)return ['Good price','Most thirsty bots will buy.','#16A34A'];
  if(r<=1.3)return ['A little high','Some bots will say no.','#D97706'];
  return ['Too much!','Most bots will walk away.','#DC2626'];}
function renderPrep(){const w=WEATHER[S.weather],n=cupsAvail(),pr=PROD();const lim=SUP_ORDER.filter(k=>useOf(k)>0&&Math.floor(S.inv[k]/useOf(k))===n);
  const [fT,fS,fC]=priceFace();const cc=Math.round(cupCost()),keep=S.price-cc,sg=S.today.signs||0,r=recipe(),tq=taste(),T=S.today;
  const rec=k=>k==='lemon'?'l':k==='sugar'?'s':'i';
  $('#prep').innerHTML=`
  <div class="places">${PLACE_ORDER.map(id=>{const P=PLACES[id],open=placeOpen(id);return `<button class="plc ${S.place===id?'on':''} ${open?'':'locked'}" data-place="${id}" ${open?'':'disabled'}><b>${P.name}</b><span>${open?(P.fee?money(P.fee)+' fee':'Free'):(id==='park'?'Opens day 2':'Earn '+money(P.unlock)+' total')}</span>${id==='ball'&&open?`<small>${gameDay()?'GAME DAY!':'No game today'}</small>`:''}</button>`;}).join('')}</div>
  <div class="goalsbox"><b>Today's goals</b>${T.goals.map(g=>`<div class="${g.done?'done':''}"><i></i>${esc(g.t)}<em>+$1</em></div>`).join('')}</div>
  <div class="step"><div class="sn">1</div><div class="sh">Today's weather</div><span class="seas">${SEASONS[S.season].name}</span></div>
  <div class="wx" style="--wx:${w.sky}"><div class="wxi">${IC[S.weather]||IC.cloudy}</div><div><b>${w.name}</b><span>${weatherTemp()}°F</span></div><button class="ghost say" data-say="wx" aria-label="Hear it">${IC.speak}</button></div>
  ${S.event?`<div class="evt"><b>${esc(S.event.head)}</b><span>${esc(S.event.body)}</span></div>`:''}
  ${rivalOn()?`<div class="evt rival"><b>RUSTY'S PRICE TODAY: ${money(S.rivalPrice)}</b><span>Rusty's stand is down the block. Bots compare prices and taste.</span></div>`:''}
  <div class="step"><div class="sn">2</div><div class="sh">Buy supplies</div><button class="ghost say" data-say="shop" aria-label="Hear it">${IC.speak}</button></div>
  ${S.chef?`<div class="chef"><b>Recipe card</b><span class="tv ${tq.mult>=1?'ok':'bad'}">${esc(tq.msg)}</span>
    ${SUP_ORDER.filter(k=>k!=='cup').map(k=>`<div class="rr"><span class="ri2">${IC[pr.icon[k]]}</span><span>${pr.sup[k]} per cup</span><button class="rb" data-rec="${k}" data-d="-1" aria-label="Less">−</button><b>${useOf(k)}</b><button class="rb" data-rec="${k}" data-d="1" aria-label="More">+</button></div>`).join('')}</div>`
   :`<div class="recipe">1 cup =&nbsp;${IC[pr.icon.lemon]}+${IC[pr.icon.sugar]}+${IC[pr.icon.cup]}+${IC[pr.icon.ice]}</div>`}
  ${SUP_ORDER.map(k=>{const s=SUPPLIES[k],bought=T.boughtPacks[k]||0,low=lim.includes(k)&&n<30;return `<div class="sup ${low?'low':''}">
    <div class="si">${IC[pr.icon[k]]}</div><div class="sinfo"><b>${pr.sup[k]}</b><span>You have <em>${S.inv[k]}</em></span></div>
    ${bought?`<button class="undo" data-sell="${k}" aria-label="Undo">−</button>`:''}
    <button class="buy" data-buy="${k}" ${S.cash<supPrice(k)?'disabled':''}><span>+${s.pack}</span><small>${money(supPrice(k))}</small></button></div>`;}).join('')}
  <div class="make ${n?'':'zero'}"><span>You can make</span><b>${n}</b><span>cups</span></div>
  ${n&&lim.length<3&&n<40?`<div class="hint">Need more ${lim.map(k=>pr.sup[k].toLowerCase()).join(' and ')} to make more cups.</div>`:''}
  ${S.inv.ice>0&&!S.up.cooler?`<div class="hint ice">${IC[pr.icon.ice]} ${pr.spoil}</div>`:''}
  <div class="step"><div class="sn">3</div><div class="sh">Put up signs</div><button class="ghost say" data-say="signs" aria-label="Hear it">${IC.speak}</button></div>
  <div class="sup sign"><div class="si">${IC.sign}</div><div class="sinfo"><b>${sg} sign${sg===1?'':'s'}</b><span>${sg?'+'+Math.round(SIGN_BOOST(sg)*100)+'% more bots walk by':money(SIGN_COST)+' each · bring more bots'}</span></div>
    <button class="undo" data-sign="-1" ${sg?'':'disabled'} aria-label="Fewer signs">−</button><button class="buy" data-sign="1" ${sg>=5||S.cash<SIGN_COST?'disabled':''}><span>+1</span><small>${money(SIGN_COST)}</small></button></div>
  <div class="step"><div class="sn">4</div><div class="sh">Pick a price</div><button class="ghost say" data-say="price" aria-label="Hear it">${IC.speak}</button></div>
  <div class="price"><button class="pm" data-p="-1" aria-label="Lower price">−</button><div class="pv"><b>${money(S.price)}</b><span style="color:${fC}">${fT}</span></div><button class="pm" data-p="1" aria-label="Raise price">+</button></div>
  <div class="hint">${fS}${rivalOn()?(S.price<=S.rivalPrice?' You are cheaper than Rusty!':' Rusty is cheaper.'):''}</div>
  <div class="keep ${keep>0?'':'neg'}">Each cup costs <b>${cc}¢</b> to make. You keep <b>${keep>=0?money(keep):'nothing'}</b> per cup${keep<0?' (you lose money!)':''}.</div>
  ${PLACES[S.place].fee?`<div class="hint">The ${PLACES[S.place].name} spot fee of ${money(PLACES[S.place].fee)} is paid when you open.</div>`:''}
  <button class="open" id="btnOpen" ${n&&S.cash>=PLACES[S.place].fee?'':'disabled'}>Open the stand!</button>`;
  $$('#prep [data-buy]').forEach(b=>b.onclick=()=>{initAudio();const k=b.dataset.buy;if(buyPack(k)){if(!S.seen['b_'+S.product+k]){S.seen['b_'+S.product+k]=1;say(pr.say[k]);}renderPrep();hud();}else say('Not enough money in the jar for that.');});
  $$('#prep [data-sign]').forEach(b=>b.onclick=()=>{initAudio();if(buySign(+b.dataset.sign)){if(!S.seen.signtalk){S.seen.signtalk=1;say('Signs cost 25 cents. Each sign brings more bots to your stand, but each extra sign helps a little less.');}renderPrep();hud();}});
  $$('#prep [data-sell]').forEach(b=>b.onclick=()=>{sellBackPack(b.dataset.sell);renderPrep();hud();});
  $$('#prep [data-place]').forEach(b=>b.onclick=()=>{if(choosePlace(b.dataset.place)){const P=PLACES[b.dataset.place];say(P.name+'. '+P.what);if(b.dataset.place!=='home'&&!S.lessons.place)lesson('place');else renderPrep();hud();}});
  $$('#prep [data-rec]').forEach(b=>b.onclick=()=>{const k=rec(b.dataset.rec),mx=k==='i'?2:2,mn=k==='i'?0:1;S.recipe[k]=clamp(S.recipe[k]+(+b.dataset.d),mn,mx);sfx('tap');renderPrep();say(taste().msg+' Each cup now costs '+Math.round(cupCost())+' cents.');if(!S.lessons.recipe){setTimeout(()=>lesson('recipe'),400);}});
  $$('#prep [data-p]').forEach(b=>b.onclick=()=>{initAudio();const i=PRICES.indexOf(S.price),j=clamp(i+(+b.dataset.p),0,PRICES.length-1);S.price=PRICES[j];sfx('tap');renderPrep();const f=priceFace();if(!S.seen.pricetalk){S.seen.pricetalk=1;say('Each cup costs '+Math.round(cupCost())+' cents to make. If you charge more, you keep the rest.');}else say(money(S.price)+'. '+f[0]+' '+f[1]);});
  $$('#prep [data-say]').forEach(b=>b.onclick=()=>{const k=b.dataset.say;if(k==='wx')say(w.say,1);if(k==='shop')say('Every cup needs '+SUP_ORDER.map(k=>useOf(k)+' '+pr.sup[k].toLowerCase()).join(', ')+'. You can make '+n+' cups right now.',1);if(k==='price')say('Each cup costs '+cc+' cents to make. Pick a price higher than that so you keep some money.',1);if(k==='signs')say('Signs cost 25 cents each. They bring more bots to your stand. You have '+sg+' today.',1);});
  if(S.day<=2){if(!n){const b=$('#prep [data-buy="'+lim[0]+'"]:not([disabled])');b&&b.classList.add('pulse');}else $('#btnOpen').classList.add('pulse');}
  $('#btnOpen').onclick=()=>{initAudio();if(!cupsAvail()){say('Buy supplies first!');return;}$('#prep').hidden=true;openStand();
    say(S.day===1?'We are open! When a bot reaches the counter, hold the pour button and let go at the line for a tip!':pick(['We are open! Here come the bots!','Open for business!','The stand is open! Watch the bots decide.']));};}


/* ---------- end of day: the profit report ---------- */
function showReport(){const T=S.today,w=WEATHER[T.weather],extra=T.tips+T.bonus;const max=Math.max(T.earned+extra,T.spent,1);
  const notes=[];if(T.missed)notes.push(`<li class="bad">${T.missed} thirsty bot${T.missed>1?'s':''} came when you were <b>sold out</b>.</li>`);
  if(T.pricey)notes.push(`<li class="${T.ripoff?'bad':'meh'}">${T.pricey} bot${T.pricey>1?'s':''} said your price was <b>too high</b>.</li>`);
  if(T.slow)notes.push(`<li class="meh">${T.slow} bot${T.slow>1?'s':''} left because the line was too long.</li>`);
  if(T.stormed)notes.push(`<li class="bad">A storm rolled in, so most bots ran home.</li>`);
  if(T.crewSold)notes.push(`<li class="good">The street crew bought <b>${T.crewSold}</b> cup${T.crewSold>1?'s':''} at lunch!</li>`);
  if(T.busSold)notes.push(`<li class="good">The field trip bought <b>${T.busSold}</b> cup${T.busSold>1?'s':''}!</li>`);
  if(T.signs)notes.push(`<li class="meh">You put up ${T.signs} sign${T.signs>1?'s':''} for ${money(T.signs*SIGN_COST)}.</li>`);
  if(T.melted){const [one,many]=PRODUCTS[T.product].spoiled.split('|');notes.push(`<li class="meh">${T.melted} ${T.melted>1?many:one}. That was ${money(T.melted*10)} wasted.</li>`);}
  if(T.rival)notes.push(`<li class="${T.rival>T.sold?'bad':'meh'}">${T.rival} bot${T.rival>1?'s':''} went to <b>Rusty's</b> instead.</li>`);
  if(T.critic)notes.push(`<li class="${T.critic==='happy'?'good':'bad'}">${T.critic==='happy'?'The food critic loved it! Your stars went up.':'The food critic was not impressed.'}</li>`);
  if(T.perfect)notes.push(`<li class="good">${T.perfect} perfect pour${T.perfect>1?'s':''}!</li>`);
  if(T.fee)notes.push(`<li class="meh">Spot fee at ${PLACES[T.place].name}: ${money(T.fee)}.</li>`);
  if(T.switched)notes.push(`<li class="meh">You sold your old supplies for ${money(T.switched)} when the season changed.</li>`);
  if(T.starsDelta>0)notes.push(`<li class="good">Happy customers! Your stars went up.</li>`);else if(T.starsDelta<0)notes.push(`<li class="bad">Some bots left unhappy. Your stars went down.</li>`);
  const C=openModal(`<div class="report">
    ${CLASSIC?classicReportHTML(T):''}<div class="rtop">${IC[T.weather]}<div><div class="eyebrow">Day ${T.day}${S.daysTotal?' of '+S.daysTotal:''} is done</div><h2>${T.best?'New best day!':T.profit>0?'Nice work!':T.profit===0?'You broke even':'A tough day'}</h2></div>${T.best?'<div class="badge">BEST</div>':''}</div>
    <div class="row earn"><div class="ri">${IC.coin}</div><div class="rl"><b>Money earned</b><span>${T.sold} cup${T.sold===1?'':'s'} × ${money(T.price)}</span></div><div class="rv">${money(T.earned)}</div></div>
    <div class="bar"><i style="width:${T.earned/max*100}%;background:#22C55E"></i></div>
    ${extra?`<div class="row earn"><div class="ri">${IC.star}</div><div class="rl"><b>Tips + goal bonus</b><span>${money(T.tips)} tips · ${money(T.bonus)} goals</span></div><div class="rv">${money(extra)}</div></div>`:''}
    <div class="row spend"><div class="ri">${IC.sugar}</div><div class="rl"><b>Money spent</b><span>${['supplies',T.signs?'signs':'',T.fee?'spot fee':''].filter(Boolean).join(' + ')}</span></div><div class="rv">${money(T.spent)}</div></div>
    <div class="bar"><i style="width:${T.spent/max*100}%;background:#F87171"></i></div>
    <div class="row profit ${T.profit<0?'neg':''}"><div class="ri">${IC.jar}</div><div class="rl"><b>Profit</b><span>${money(T.earned+extra)} − ${money(T.spent)}</span></div><div class="rv">${money(T.profit)}</div></div>
    ${T.profit<0&&cupsAvail()>0?`<div class="hint">You still have supplies for ${cupsAvail()} cups tomorrow. That helps!</div>`:''}
    <div class="goalsbox"><b>Goals</b>${T.goals.map(g=>`<div class="${g.done?'done':''}"><i></i>${esc(g.t)}<em>${g.done?'+$1':''}</em></div>`).join('')}</div>
    ${(T.newStickers||[]).length?`<div class="newst">${T.newStickers.map(id=>{const st=STICKERS.find(x=>x[0]===id);return `<span><i>${st[2]}</i>${esc(st[1])}</span>`;}).join('')}</div>`:''}
    ${notes.length?`<ul class="notes">${notes.join('')}</ul>`:''}
    <div class="jarline">${IC.jar}<span>Money jar: <b>${money(S.cash)}</b></span>${starsHTML(S.stars)}</div>
    <button class="open" id="rNext" data-focus>Next</button></div>`,{cls:'card report-card'});
  confettiIf(T.profit>0);if(T.best){confetti(160);sfx('win');}
  say(`You sold ${T.sold} cups and earned ${money(T.earned)}${extra?', plus '+money(extra)+' in tips and bonuses':''}. You spent ${money(T.spent)}. ${T.profit>=0?'Your profit is '+money(T.profit)+'!':'You lost '+money(-T.profit)+' today.'}`);
  C.querySelector('#rNext').onclick=()=>{sfx('tap');afterReport();};hud();}
function confettiIf(b){if(b){confetti(90);sfx('good');}}
function afterReport(){const steps=[];
  if(!S.lessons.profit)steps.push(()=>lesson('profit',next));
  if(S.today.melted&&!S.lessons.melt)steps.push(()=>lesson('melt',next));
  if(S.pendingLesson&&!S.lessons[S.pendingLesson])steps.push(()=>{const k=S.pendingLesson;S.pendingLesson=null;lesson(k,next);});
  if(S.today.pricey>=3&&!S.lessons.price)steps.push(()=>lesson('price',next));
  if(S.today.signs&&!S.lessons.ads)steps.push(()=>lesson('ads',next));
  if(S.today.tips&&!S.lessons.tips)steps.push(()=>lesson('tips',next));
  if(S.today.rival&&!S.lessons.compete)steps.push(()=>lesson('compete',next));
  if(S.today.product==='cocoa'&&!S.lessons.seasons)steps.push(()=>lesson('seasons',next));
  if(S.today.inflation&&!S.lessons.inflation)steps.push(()=>lesson('inflation',next));
  if(S.today.event==='storm'&&!S.lessons.risk)steps.push(()=>lesson('risk',next));
  steps.push(()=>quiz(next));steps.push(()=>runOver()?finalSummary():store(true));
  function next(){const f=steps.shift();f&&f();}next();}

/* ---------- lessons ---------- */
function lesson(k,then){const L=LESSONS[k];S.lessons[k]=S.day;save();const icon={earn:'coin',cost:'sugar',profit:'jar',weather:'sunny',price:'coin',melt:'ice',soldout:'cup',save:'truck',invest:'sign',ads:'sign',inflation:'lemon',risk:'rainy',tips:'coin',compete:'sign',recipe:'lemon',place:'sign',interest:'jar',loan:'coin',seasons:'cocoa'}[k];
  const C=openModal(`<div class="lesson"><div class="eyebrow">Lemon Lesson</div><div class="li">${IC[icon]}</div><h2>${L.t}</h2><p>${L.b}</p>
    <div class="mact"><button class="ghost big" id="lHear">${IC.speak} Hear again</button><button class="open" id="lOk" data-focus>Got it!</button></div></div>`,{cls:'card'});
  say(L.b);C.querySelector('#lHear').onclick=()=>say(L.b,1);C.querySelector('#lOk').onclick=()=>{sfx('tap');closeModal();if(then)then();else if(S.phase==='morning')renderPrep();};}

/* ---------- quiz: one quick check a day ---------- */
function quiz(then){const d={ri,pick};S.quizIdx=(S.quizIdx||0);const q=QUIZ[S.quizIdx%QUIZ.length](d);S.quizIdx++;const opts=q.a.map((t,i)=>({t,ok:i===0})).sort(()=>Math.random()-.5);
  const C=openModal(`<div class="quiz"><div class="eyebrow">Quick check</div><h2>${esc(q.q)}</h2><div class="opts">${opts.map((o,i)=>`<button class="opt" data-i="${i}" ${TEST&&o.ok?'data-ok="1"':''}>${esc(o.t)}</button>`).join('')}</div>
    <button class="ghost big" id="qHear">${IC.speak} Hear it</button><div class="qfb" id="qfb"></div></div>`,{cls:'card'});
  say(q.q);C.querySelector('#qHear').onclick=()=>say(q.q+' '+opts.map(o=>o.t).join(', or '),1);
  C.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.i];C.querySelectorAll('.opt').forEach(x=>x.disabled=true);
    const tp=S.quiz.topic[q.topic]||(S.quiz.topic[q.topic]={r:0,t:0});tp.t++;S.quiz.total++;
    if(o.ok){tp.r++;S.quiz.right++;b.classList.add('right');sfx('good');confetti(50);say(pick(['Yes! Great job!','That is right!','You got it!']));}
    else{b.classList.add('wrong');C.querySelector(`.opt[data-i="${opts.findIndex(x=>x.ok)}"]`).classList.add('right');sfx('no');say('Good try! The answer is '+q.a[0]+'.');}
    save();const f=C.querySelector('#qfb');f.innerHTML=`<button class="open" id="qNext">Next</button>`;f.querySelector('#qNext').onclick=()=>{sfx('tap');then();};});}

/* ---------- the stand store ---------- */
function store(fromReport){const can=c=>S.cash>=c;
  const C=openModal(`<div class="store"><div class="eyebrow">Stand Store</div><h2>Grow your stand</h2>
    <div class="goal ${S.truck?'done':''}"><div class="gi">${IC.truck}</div><div class="gl"><b>${GOAL.name}</b><span>${S.truck?'You did it!':'Save up to turn your stand into a food truck!'}</span><div class="gbar"><i style="width:${S.truck?100:clamp(S.cash/S.goalCost*100,0,100)}%"></i></div></div>
      ${S.truck?'':`<button class="buy" data-goal ${can(S.goalCost)?'':'disabled'}><span>${can(S.goalCost)?'Buy!':money(S.goalCost-S.cash)+' to go'}</span><small>${money(S.goalCost)}</small></button>`}</div>
    <div class="ups">${UPGRADES.map(u=>{const own=!!S.up[u.id];return `<div class="up ${own?'own':''}"><div class="ui">${IC[UPICON[u.id]]}</div><b>${u.name}</b><span>${u.what}</span>
      ${own?'<div class="owned">Yours!</div>':`<button class="buy" data-up="${u.id}" ${can(u.cost)?'':'disabled'}><span>Buy</span><small>${money(u.cost)}</small></button>`}</div>`;}).join('')}</div>
    ${bankHTML()}
    <div class="paints"><span>${IC.paint} Paint:</span>${PAINTS.map(p=>`<button class="sw ${S.paint===p.id?'on':''}" data-paint="${p.id}" style="--c:${p.col}" aria-label="${p.name} ${p.cost?money(p.cost):'free'}"><i></i><small>${p.cost&&!(S.paints||{})[p.id]?money(p.cost):''}</small></button>`).join('')}</div>
    <div class="jarline">${IC.jar}<span>Money jar: <b>${money(S.cash)}</b></span></div>
    <button class="open" id="sDone" data-focus>${fromReport?'Start day '+(S.day+1):'Back'}</button></div>`,{cls:'card wide'});
  if(!S.lessons.save&&S.day>=2){S.lessons.save=S.day;say(LESSONS.save.b);}
  C.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const u=UPGRADES.find(x=>x.id===b.dataset.up);if(!can(u.cost))return;S.cash-=u.cost;S.up[u.id]=1;sfx('win');confetti(80);refreshStand();save();hud();
    const first=!S.lessons.invest;say(u.say+(first?' '+LESSONS.invest.b:''));if(first)S.lessons.invest=S.day;store(fromReport);});
  C.querySelectorAll('[data-paint]').forEach(b=>b.onclick=()=>{const p=PAINTS.find(x=>x.id===b.dataset.paint);S.paints=S.paints||{wood:1};if(!S.paints[p.id]){if(!can(p.cost)){say('You need '+money(p.cost)+' for that paint.');return;}S.cash-=p.cost;S.paints[p.id]=1;}S.paint=p.id;sfx('buy');refreshStand();save();hud();store(fromReport);});
  const g=C.querySelector('[data-goal]');if(g)g.onclick=()=>{if(!can(S.goalCost))return;S.cash-=S.goalCost;S.truck=true;save();closeModal();winTruck(fromReport);};
  bindBank(C,()=>store(fromReport));
  C.querySelector('#sDone').onclick=()=>{sfx('tap');closeModal();if(fromReport)nextDay();};}
function winTruck(fromReport){refreshStand();hud();sfx('win');confetti(260);rigPlay(W.ade,'Spin',true);CAM.shot='truck';CAM.t=0;
  setTimeout(()=>{const C=openModal(`<div class="lesson"><div class="li">${IC.truck}</div><h2>You saved up for the Bot-Ade Truck!</h2><p>You earned money, kept your costs low and saved your profit. That is how real businesses grow. Keep selling and beat your best day!</p>
    <div class="mact"><button class="open" id="wOk" data-focus>Keep selling!</button></div></div>`,{cls:'card'});say('You did it! You saved up for the Bot-Ade Truck! That is how real businesses grow.');
    C.querySelector('#wOk').onclick=()=>{closeModal();CAM.shot=null;if(fromReport)nextDay();};},1400);}

/* ---------- teacher report ---------- */
function teacherReport(){const t=S.totals,q=S.quiz;const best=S.hist.reduce((b,h)=>h.profit>(b?b.profit:-1e9)?h:b,null);
  const topics=Object.entries(q.topic).map(([k,v])=>`${(LESSONS[k]||{t:k}).t}: ${v.r}/${v.t}`).join(' · ')||'none yet';
  const learned=Object.keys(S.lessons).map(k=>(LESSONS[k]||{t:k}).t).join(', ')||'none yet';
  const txt=`Bot-Ade report${S.name?' for '+S.name:''}
Days played: ${t.days}
Cups sold: ${t.sold}
Money earned: ${money(t.earned)}  ·  Money spent: ${money(t.spent)}  ·  Total profit: ${money(t.earned-t.spent)}
Best day: ${best?'Day '+best.day+' ('+WEATHER[best.weather].name+', '+money(best.price)+' a cup) profit '+money(best.profit):'none yet'}
Quick checks correct: ${q.right} of ${q.total}
By topic: ${topics}
Lemon Lessons seen: ${learned}
Goal (Bot-Ade Truck): ${S.truck?'reached':money(S.cash)+' saved of '+money(S.goalCost)}`;
  const C=openModal(`<div class="teacher"><div class="eyebrow">For teachers and parents</div><h2>Progress report</h2>
    <div class="tgrid"><div><b>${t.days}</b><span>days</span></div><div><b>${t.sold}</b><span>cups sold</span></div><div><b>${money(t.earned-t.spent)}</b><span>total profit</span></div><div><b>${q.right}/${q.total}</b><span>checks right</span></div></div>
    <pre id="tTxt">${esc(txt)}</pre>
    <p class="small">Practices: earning income, costs, profit (earned − spent), supply and demand, pricing, spoilage, saving for a goal and investing in a business. Includes multiplication and subtraction with money for grades 3–4.</p>
    <div class="mact"><button class="ghost big" id="tCopy">Copy report</button><button class="ghost big" id="tName">Add name</button><button class="open" id="tOk">Back</button></div></div>`,{cls:'card wide'});
  C.querySelector('#tCopy').onclick=async()=>{try{await navigator.clipboard.writeText(txt);C.querySelector('#tCopy').textContent='Copied!';}catch(e){C.querySelector('#tCopy').textContent='Select the text to copy';}};
  C.querySelector('#tName').onclick=()=>{const box=C.querySelector('#tName');box.outerHTML='<input id="tIn" maxlength="24" placeholder="Student name" aria-label="Student name"><button class="ghost big" id="tSave">Save</button>';C.querySelector('#tIn').value=S.name||'';C.querySelector('#tIn').focus();C.querySelector('#tSave').onclick=()=>{S.name=C.querySelector('#tIn').value.trim();save();teacherReport();};};
  C.querySelector('#tOk').onclick=()=>{closeModal();if(S.phase==='morning')renderPrep();};}

/* ---------- modal basics ---------- */
function openModal(html,o={}){const M=$('#modal'),C=$('#card');C.className=o.cls||'card';C.innerHTML=html;M.hidden=false;C.scrollTop=0;const f=C.querySelector('[data-focus]');f&&setTimeout(()=>f.focus({preventScroll:true}),60);return C;}
function closeModal(){$('#modal').hidden=true;$('#card').innerHTML='';}
function modalOpen(){return !$('#modal').hidden;}

/* ---------- title ---------- */
function showTitle(){const sv=load();const C=openModal(`<div class="title">
    <div class="logo"><span class="lm">${IC.lemon}</span><h1>Bot-<em>Ade</em></h1></div>
    <p>Run your own lemonade stand in Bot City! Buy supplies, pick a price, watch the weather and save up for the Bot-Ade Truck.</p>
    <div class="mact col">${sv?`<button class="open" id="tCont" data-focus>Keep playing · Day ${sv.day}</button><button class="ghost big" id="tNew">New stand</button>`:`<button class="open" id="tNew" data-focus>Play!</button>`}</div>
    <label class="switch small"><input type="checkbox" id="tClassic" ${CLASSIC?'checked':''}><i></i><span><b>Classic 1973 Mode</b></span></label>
    <div class="tfoot"><span>A MoneyBot game · Grades 3–4 · Inspired by the classic Lemonade Stand</span></div></div>`,{cls:'card title-card'});
  say("Hi! I'm Ade. Let's run a lemonade stand!");
  const go=st=>{initAudio();S=st;closeModal();UI.demo=false;W.custs.slice().forEach(removeCustomer);startDay();hud();showMorning();CAM.mode='play';};
  const n=C.querySelector('#tNew');n.onclick=()=>{if(sv&&!n.dataset.sure){n.dataset.sure=1;n.textContent='Start over? Tap again';return;}modeSelect((m,chef)=>go(newState('',m,chef)));};
  C.querySelector('#tClassic').onchange=ev=>{setClassic(ev.target.checked);sfx('tap');};
  const c=C.querySelector('#tCont');if(c)c.onclick=()=>go(sv);}
