/* =====================================================================
   BOT-ADE · classic: the bits that made the 1970s Lemonade Stand great,
   rebuilt for Bot City. The Lemonsville Daily, surprise events, ad signs,
   challenge modes with a final rank, high scores, and Classic 1973 Mode
   (green-screen pixels and a printout-style daily report).
   ===================================================================== */
let CLASSIC=false;try{CLASSIC=localStorage.getItem('botade.classic')==='1';}catch(e){}
function setClassic(on){CLASSIC=on;try{localStorage.setItem('botade.classic',on?'1':'0');}catch(e){}applyClassic();}
function applyClassic(){document.body.classList.toggle('classic',CLASSIC);
  if(finalPass){finalPass.uniforms.retro.value=CLASSIC?1:0;$('#gl').classList.remove('crt');}else $('#gl').classList.toggle('crt',CLASSIC);
  $('#scan').hidden=!CLASSIC;}

/* ---------- the morning paper ---------- */
function newspaper(then){const w=WEATHER[S.weather],e=S.event,T=S.today;
  const head=e?e.head:T.switched?(S.product==='cocoa'?'WINTER IS HERE: COCOA SEASON!':'SPRING IS BACK: LEMONADE SEASON!'):T.interest?'BOT BANK PAYS INTEREST':(T.inflation?'PRICES GO UP ACROSS TOWN':{hot:'SCORCHER EXPECTED TODAY',sunny:'SUNNY SKIES FOR '+TOWN.toUpperCase(),cloudy:'CLOUDY AND COOL TODAY',rainy:'RAIN, RAIN, GO AWAY',snowy:'SNOW DAY IN '+TOWN.toUpperCase(),cold:'BUNDLE UP: COLD AND CLEAR',chilly:'A CHILLY DAY AHEAD',mild:'A MILD WINTER DAY'}[S.weather]||'GOOD MORNING, '+TOWN.toUpperCase());
  const body=e?e.body:T.switched?'Bots want '+PROD().drink+' now. Your old supplies were sold back for '+money(T.switched)+'.':T.interest?'Savers earned '+money(T.interest)+' in interest this week. Money in the bank grows!':(T.inflation?'Supplies all cost a little more this week. That is called inflation.':w.say);
  const prices=SUP_ORDER.map(k=>`<div><span>${PROD().sup[k]} ×10</span><b class="${supPrice(k)>SUPPLIES[k].price*S.infl[k]+1?'up':supPrice(k)<SUPPLIES[k].price*S.infl[k]-1?'down':''}">${money(supPrice(k))}</b></div>`).join('');
  const C=openModal(`<div class="paper"><div class="mast"><span>Day ${S.day}${S.daysTotal?' of '+S.daysTotal:''}</span><h1>The ${TOWN} Daily</h1><span>5¢</span></div>
    <h2 class="hl">${esc(head)}</h2><p class="pb">${esc(body)}</p>
    <div class="pcols"><div class="pw"><div class="pwi">${IC[S.weather]||IC.cloudy}</div><b>${w.name}</b><span>${weatherTemp()}°F${e&&e.storm?' · storm possible':''}</span></div><div class="pp"><b>Today's prices</b>${prices}<div><span>Signs</span><b>${money(SIGN_COST)} each</b></div></div></div>
    <button class="open" id="npOk" data-focus>Get the stand ready</button></div>`,{cls:'card paper-card'});
  say(head.charAt(0)+head.slice(1).toLowerCase()+'. '+body);sfx('open');
  C.querySelector('#npOk').onclick=()=>{sfx('tap');closeModal();then&&then();};}

/* ---------- pick a game length ---------- */
function modeSelect(then){const C=openModal(`<div class="menu"><div class="eyebrow">New stand</div><h2>How long will you run it?</h2>
    <div class="modes">${MODES.map(m=>`<button class="mode" data-m="${m.id}"><b>${m.name}</b><span>${m.say}</span>${bestScore(m.id)!=null?`<small>Best: ${money(bestScore(m.id))}</small>`:''}</button>`).join('')}</div>
    <label class="switch"><input type="checkbox" id="msChef"><i></i><span><b>Chef Mode</b><small>Make your own recipe: more lemons, less sugar, how much ice. For grade 4 and up.</small></span></label>
    <label class="switch"><input type="checkbox" id="msClassic" ${CLASSIC?'checked':''}><i></i><span><b>Classic 1973 Mode</b><small>Green-screen look, like the original game in school computer labs</small></span></label></div>`,{cls:'card'});
  say('How long will you run your stand? Pick a challenge, or free play.');
  C.querySelector('#msClassic').onchange=ev=>setClassic(ev.target.checked);
  C.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{sfx('tap');then(b.dataset.m,C.querySelector('#msChef').checked);});}

/* ---------- high scores (this device) ---------- */
function scores(){try{return JSON.parse(localStorage.getItem('botade.scores')||'{}');}catch(e){return {};}}
function bestScore(m){const s=scores()[m];return s&&s.length?s[0].p:null;}
function addScore(m,p){const all=scores();const l=all[m]||[];l.push({p,n:S.name||'',d:Date.now()});l.sort((a,b)=>b.p-a.p);all[m]=l.slice(0,5);try{localStorage.setItem('botade.scores',JSON.stringify(all));}catch(e){}return all[m];}
function rankFor(avg){let r=RANKS[0];RANKS.forEach(x=>{if(avg>=x.min)r=x;});return r;}

/* ---------- end of a challenge: rank, chart, high scores ---------- */
function finalSummary(){const H=S.hist.slice(-S.daysTotal),tot=H.reduce((a,h)=>a+h.profit,0),avg=tot/Math.max(1,H.length),rank=rankFor(avg);
  const list=addScore(S.mode,tot),pos=list.findIndex(x=>x.p===tot&&Date.now()-x.d<5000);const mx=Math.max(1,...H.map(h=>Math.abs(h.profit)));const best=H.reduce((b,h)=>h.profit>b.profit?h:b,H[0]);
  const C=openModal(`<div class="final"><div class="eyebrow">${MODES.find(m=>m.id===S.mode).name} complete</div><h2>You are a <em>${rank.name}</em>!</h2>
    <div class="tgrid"><div><b>${money(tot)}</b><span>total profit</span></div><div><b>${S.totals.sold}</b><span>cups sold</span></div><div><b>${money(best.profit)}</b><span>best day (Day ${best.day})</span></div><div><b>${S.quiz.right}/${S.quiz.total}</b><span>checks right</span></div></div>
    <div class="chart">${H.map(h=>`<div class="cb"><i class="${h.profit<0?'neg':''}" style="height:${Math.abs(h.profit)/mx*100}%"></i><span>${h.day}</span></div>`).join('')}</div>
    <div class="ranks">${RANKS.map(r=>`<span class="${r===rank?'on':''}">${r.name}</span>`).join('')}</div>
    <div class="hs"><b>High scores on this device</b>${list.map((x,i)=>`<div class="${i===pos?'me':''}"><span>${i+1}.</span><span>${esc(x.n||'Bot-Ade player')}</span><b>${money(x.p)}</b></div>`).join('')}</div>
    <div class="mact"><button class="ghost big" id="fKeep">Keep playing</button><button class="open" id="fNew" data-focus>New challenge</button></div></div>`,{cls:'card wide'});
  confetti(200);sfx('win');say(`Challenge complete! You made ${money(tot)} in profit. You are a ${rank.name}!`);
  C.querySelector('#fNew').onclick=()=>{closeModal();showTitle();};
  C.querySelector('#fKeep').onclick=()=>{S.mode='free';S.daysTotal=0;save();store(true);};}

/* ---------- ad signs on the fence + hard hats for the street crew ---------- */
const SIGNS3D=[];
function buildSigns(){const spots=[[6.4,4.05],[9,4.05],[11.6,4.05],[14.2,4.05],[-12.4,4.05]];const cols=['#FACC15','#F472B6','#60A5FA','#34D399','#FB923C'];
  spots.forEach(([x,z],i)=>{const t=signTex([{t:'Bot-Ade',y:.3,s:70,c:'#B45309'},{t:'this way!',y:.62,s:44,c:'#16A34A'},{t:'→',y:.86,s:56,c:'#1F2937'}],{w:256,h:256,bg:'#FFFDF5',bd:cols[i]});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.25),new THREE.MeshStandardMaterial({map:t,roughness:.8}));m.position.set(x,1.25,z+.08);m.rotation.z=rand(-.06,.06);m.visible=false;W.g.add(m);SIGNS3D.push(m);});}
function refreshSigns(){const n=S&&S.today?S.today.signs||0:0;SIGNS3D.forEach((m,i)=>m.visible=i<n);}
function hardHat(r){const s=1/r.root.scale.x;const h=new THREE.Group();const dome=sp(h,.34,0,0,0,mat('#FACC15',{roughness:.35}),12);dome.scale.set(1,.6,1);cy(h,.42,.42,.04,0,-.05,0,mat('#EAB308'),14);
  h.scale.setScalar(s);h.position.set(0,1.42*s,0);r.root.add(h);}

/* ---------- between days: fade, a big DAY banner, fade back ---------- */
function dayTransition(n,mid){const f=$('#fade');f.querySelector('b').textContent='Day '+n;f.querySelector('span').textContent=S.daysTotal?(S.daysTotal-n+1)+' day'+(S.daysTotal-n+1===1?'':'s')+' left':TOWN;
  f.hidden=false;requestAnimationFrame(()=>f.classList.add('on'));setTimeout(()=>{mid();setTimeout(()=>{f.classList.remove('on');setTimeout(()=>f.hidden=true,500);},900);},550);}

/* ---------- Classic 1973 Mode: the printout-style daily report ---------- */
function classicReportHTML(T){const pad=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  return `<div class="crt-report"><pre class="ttl">$$ ${TOWN.toUpperCase()} DAILY FINANCIAL REPORT $$</pre>
    <pre class="sub">DAY ${T.day}${S.daysTotal?' OF '+S.daysTotal:''}  ·  ${WEATHER[T.weather].name.toUpperCase()}${T.stormed?' + STORM':''}</pre>
    <div class="rows">${pad('GLASSES SOLD',T.sold)}${pad('PRICE PER GLASS',money(T.price))}${pad('SIGNS MADE',T.signs||0)}${pad('INCOME',money(T.earned))}${pad('EXPENSES',money(T.spent))}${pad('PROFIT',money(T.profit))}${pad('MONEY IN JAR',money(S.cash))}</div>
    ${T.best?'<pre class="flash">*** NEW BEST DAY! ***</pre>':''}</div>`;}
