/* =====================================================================
   MONEYVERSE CORE · the sim every tycoon shares. A game is just CFG.
   Loop: pick a JOB → tap to WORK it → FINISH it (a money choice) → paid.
   Built stations earn on their own; rooms unlock; crew work for you.
   ===================================================================== */
let S=null;
const LIVE={on:false},CUT={on:false},WD=CFG.words;
const LESS=LESSONS;
function newState(name,styleId,col){
  S={v:1,game:CFG.id,name,col:col||CFG.accent,style:styleId||CFG.styles[0].id,cash:CFG.startCash,rep:60,hype:10,
     day:1,min:0,speed:1,seq:1,rooms:[1,0,0,0],pads:{},staff:{},prod:[],offers:[],assets:[],notes:[],jar:0,jarPct:0,taxPaid:0,
     monthM:{rev:0,costs:0},dayM:{rev:0},totals:{rev:0,costs:0,jobs:0,lump:0,passive:0},hist:[],feed:[],lessons:{},learned:{},lq:[],
     flags:{},rivals:{},rank:0,coach:0,coachT:0,combo:0,lastTap:0,nextEvent:6};
  (CFG.freePads||[]).forEach(i=>S.pads[i]=1);
  Object.keys(STAFF).forEach(k=>S.staff[k]=0);
  RIVALS.forEach(r=>S.rivals[r[0]]=r[2]);
  newOffers();return S;}
const style=()=>CFG.styles.find(s=>s.id===S.style)||CFG.styles[0];
const sty=k=>(style().mod||{})[k]||1;

/* ---------- what you have built ---------- */
const padTier=i=>S.pads[i]||0;
const builtOf=t=>PADS.map((p,i)=>({p,i,tier:padTier(i)})).filter(o=>o.p.t===t&&o.tier>0);
const ofKind=k=>Object.keys(ST).filter(t=>ST[t].k===k);
const kindVals=k=>ofKind(k).flatMap(t=>builtOf(t).map(o=>ST[t].vals[o.tier-1]));
const prodK=k=>kindVals(k).reduce((m,v)=>m*v,1);
const sumK=k=>kindVals(k).reduce((m,v)=>m+v,0);
const desks=()=>builtOf(CFG.deskType);
const deskVal=d=>ST[CFG.deskType].vals[d.tier-1];
const boostOf=k=>Object.keys(STAFF).reduce((m,s)=>m*(STAFF[s].k===k&&S.staff[s]?(STAFF[s].amt||1.15):1),1);
const repMult=()=>.7+S.rep/150;
const payMult=()=>prodK('pay')*repMult()*sty('pay')*boostOf('pay');
const clickPower=()=>(desks()[0]?deskVal(desks()[0]):1)*sty('work')*(1+S.combo*.06);
const workerCount=()=>Math.min(S.staff[CFG.workerKey]||0,desks().length);
const workerRate=()=>{let r=0;const d=desks();for(let i=0;i<workerCount();i++)r+=CFG.workerPerDay*deskVal(d[(i+1)%d.length]);return r*prodK('speed')*boostOf('speed');};
const autoRate=()=>sumK('auto');
const jobCap=()=>Math.min(5,S.rooms.filter(Boolean).length+Math.round(sumK('cap')));
const passiveDay=()=>sumK('earn')*(.6+S.rep/125)*sty('earn')*boostOf('earn')+S.assets.reduce((a,x)=>a+x.amt,0);
const payDay=()=>Object.keys(STAFF).reduce((a,k)=>a+STAFF[k].pay*S.staff[k],0)/7;
const rentDay=()=>ROOMS2.reduce((a,r,i)=>a+(S.rooms[i]?r.rent:0),0)/7;
const opsDay=()=>CFG.opsBase+Object.values(S.pads).reduce((a,b)=>a+b,0)*CFG.opsPerLevel;
const costDay=()=>payDay()+rentDay()+opsDay();
const earnDay=()=>passiveDay();
const rankIdx=()=>{let r=0;RANKS.forEach((k,i)=>{if(S.totals.rev>=k.at)r=i;});return r;};
function board(){const rows=RIVALS.map(r=>({n:r[0],i:r[1],v:S.rivals[r[0]],me:false}));
  rows.push({n:S.name,i:'⭐',v:S.totals.rev,me:true});rows.sort((a,b)=>b.v-a.v);rows.forEach((r,i)=>r.place=i+1);return rows;}
const myPlace=()=>board().find(r=>r.me).place;
const stars=()=>'★'.repeat(clamp(Math.round(S.rep/20),1,5));

/* ---------- jobs ---------- */
function newOffers(){
  const lv=rankIdx()+1,pool=CFG.jobs.filter(j=>(j.lvl||0)<=lv),used={};S.offers=[];
  for(let i=0;i<3;i++){let j=pick(pool),g=0;while(used[j.n]&&g++<12)j=pick(pool);used[j.n]=1;
    if(i===0&&S.totals.jobs<1)j=CFG.jobs[0];
    S.offers.push({id:S.seq++,n:j.n,i:j.i,d:j.d,cost:Math.round(j.cost*rand(.9,1.1)),pts:Math.round(j.pts*rand(.9,1.1)),
      pay:Math.round(j.pay*rand(.9,1.15)),risk:j.risk||0});}}
function startJob(id){
  const o=S.offers.find(x=>x.id===id);if(!o)return {err:'That one is gone.'};
  if(S.prod.length>=jobCap())return {err:`You can only run ${jobCap()} at once. Finish one first, or unlock more space.`};
  if(S.cash<o.cost)return {err:`Starting that costs ${mny(o.cost)} and you have ${mny(S.cash)}.`};
  spend(o.cost);S.prod.push(Object.assign({done:0},o));newOffers();save();return {ok:1};}
const current=()=>S.prod.find(v=>v.done<v.pts);
function addWork(v,w){if(v.done>=v.pts)return;v.done=Math.min(v.pts,v.done+w);
  if(v.done>=v.pts){sfx('good');toast(`<b>${esc(v.n)}</b> is ready · tap ${WD.done}`,'good');}}
function finishJob(id,oi){
  const v=S.prod.find(x=>x.id===id);if(!v||v.done<v.pts)return null;
  const o=CFG.finish.opts[oi];let pay=v.pay*payMult()*(o.pay||1),bad=Math.random()<(o.risk||0)+(v.risk||0)*.5;
  if(bad){pay*=.55;S.rep=clamp(S.rep-4,0,100);}else S.rep=clamp(S.rep+(o.rep||0)+.6,0,100);
  let res={pay,bad,o,v,lump:0,per:0};
  if(o.days===-1){res.per=pay*(o.rate||.05);S.assets.push({n:v.n,i:v.i,amt:res.per,left:-1});}
  else if(o.days>0){res.per=pay/o.days;S.assets.push({n:v.n,i:v.i,amt:res.per,left:o.days});}
  else{res.lump=pay;earn(pay,'lump');}
  S.prod=S.prod.filter(x=>x!==v);S.totals.jobs++;S.hype=clamp(S.hype+5,0,100);
  feed(`${v.i} ${v.n} · ${o.n}`);trig('job');if(o.days)trig('asset');if(bad)trig('risk');
  save();return res;}

/* ---------- money ---------- */
function spend(c){S.cash-=c;S.totals.costs+=c;S.monthM.costs+=c;}
function earn(c,k){S.cash+=c*(1-S.jarPct);S.jar+=c*S.jarPct;S.totals.rev+=c;S.monthM.rev+=c;S.dayM.rev+=c;if(k)S.totals[k]=(S.totals[k]||0)+c;}
function buildPad(i){
  const p=PADS[i],st=ST[p.t],tier=padTier(i),c=st.cost[tier];
  if(!S.rooms[p.r])return {err:`Unlock ${ROOMS2[p.r].n} first.`};
  if(c==null)return {err:'Already maxed out.'};
  if(S.cash<c)return {err:`That costs ${mny(c)}. You have ${mny(S.cash)}.`};
  spend(c);S.pads[i]=tier+1;feed(`${st.i} ${tier?'Upgraded to':'Built'} ${st.names[tier]}`);
  trig('build');trig('build:'+p.t);save();return {ok:1,name:st.names[tier]};}
function buyRoom(r){
  const R=ROOMS2[r];if(S.rooms[r])return {err:'Already yours.'};
  if(r>0&&!S.rooms[r-1])return {err:`Unlock ${ROOMS2[r-1].n} first.`};
  if(S.cash<R.cost)return {err:`Moving in costs ${mny(R.cost)}.`};
  spend(R.cost);S.rooms[r]=1;feed(`🔑 Unlocked ${R.n}`);trig('room');save();return {ok:1,R};}
function hire(k){
  const s=STAFF[k];
  if(k===CFG.workerKey&&S.staff[k]>=desks().length)return {err:`Every ${ST[CFG.deskType].n} is taken. Build another first.`};
  if(k!==CFG.workerKey&&S.staff[k])return {err:`You already have a ${s.n}.`};
  if(S.cash<s.pay*2)return {err:`Hire only when you can cover two weeks of pay: ${mny(s.pay*2)}.`};
  S.staff[k]++;feed(`${s.i} Hired a ${s.n}`);trig('hire');save();return {ok:1};}
function letGo(k){if(!S.staff[k])return 0;const sev=STAFF[k].pay*2;S.staff[k]--;spend(sev);save();return sev;}

/* ---------- notes ---------- */
function note(o){if(S.notes.some(n=>n.key===o.key))return;o.id=o.id||'n'+(S.seq++);S.notes.push(o);if(S.notes.length>5)S.notes.shift();}
function dropNote(id){S.notes=S.notes.filter(n=>n.id!==id);nextLesson();save();}
function trig(t){LESS.forEach(l=>{if(l.trig===t)offerLesson(l.id);});}
function offerLesson(id){if(S.lessons[id]||S.learned[id])return;S.lessons[id]=1;S.lq.push(id);nextLesson();}
function nextLesson(){if(!S.lq.length||S.notes.some(n=>n.kind==='lesson'))return;note({key:'L'+S.lq[0],kind:'lesson',lid:S.lq.shift()});}
function applyFx(e){if(e.cash){e.cash>0?earn(e.cash):spend(-e.cash);}if(e.rep)S.rep=clamp(S.rep+e.rep,0,100);
  if(e.cashPct)e.cashPct>0?earn(Math.max(0,S.cash)*e.cashPct):spend(Math.max(0,S.cash)*-e.cashPct);save();}

/* ---------- the clock ---------- */
function step(dm){
  const f=dm/DAY_MIN;S.min+=dm;
  const v=current();if(v)addWork(v,(workerRate()+autoRate())*f);
  const inc=passiveDay()*f;if(inc>0){earn(inc,'passive');S.pendCash=(S.pendCash||0)+inc;}
  if(S.min>=DAY_MIN)endDay();}
function endDay(){
  S.min=0;spend(costDay());
  S.assets.forEach(a=>{if(a.left>0)a.left--;});S.assets=S.assets.filter(a=>a.left!==0);
  S.rep=clamp(S.rep+(60-S.rep)*.02,0,100);S.hype=clamp(S.hype*.94,0,100);
  RIVALS.forEach(r=>{S.rivals[r[0]]=Math.round(S.rivals[r[0]]*(r[3]+rand(-.002,.004)));});
  trig('day:'+S.day);if(S.cash<0)trig('broke');if(S.rep<40)trig('lowrep');
  if(S.day>=S.nextEvent&&S.totals.jobs>1){note({key:'E'+S.day,kind:'event',ev:ri(0,EVENTS.length-1)});S.nextEvent=S.day+ri(6,10);}
  const r=rankIdx();if(r>S.rank){S.rank=r;note({key:'R'+r,kind:'rank',r});trig('rank:'+r);sfx('big');confetti(160);newOffers();}
  kitDayEnd();S.day++;S.dayM={rev:0};
  if((S.day-1)%DAYS_PER_MONTH===0)monthEnd();
  mvPlug();save();}
function monthEnd(){
  const profit=Math.max(0,S.monthM.rev-S.monthM.costs),bill=Math.round(profit*TAX_RATE);
  const fromJar=Math.min(S.jar,bill);S.jar-=fromJar;let rest=bill-fromJar,pen=0;
  if(rest>0){if(S.cash>=rest)S.cash-=rest;else{pen=Math.round(rest*.12);S.cash-=rest+pen;}}
  S.taxPaid+=bill+pen;S.totals.costs+=bill+pen;
  const m={month:Math.floor((S.day-1)/DAYS_PER_MONTH),rev:S.monthM.rev,costs:S.monthM.costs,bill,fromJar,pen};
  S.hist.push(m);if(S.hist.length>24)S.hist.shift();S.monthM={rev:0,costs:0};
  note({key:'T'+m.month,kind:'tax',m});trig('tax');}
function feed(t){S.feed.unshift({d:S.day,t});if(S.feed.length>40)S.feed.length=40;}
const saveKey=CFG.id+'-save1';
function save(){if(!S||S.demo||PARAMS.has('nosave'))return;try{localStorage.setItem(saveKey,JSON.stringify(S));}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(saveKey)||'null');return s&&s.v===1?s:null;}catch(e){return null;}}
/* the BotLife plug: every game reports into one shared MoneyVerse profile */
function mvPlug(){try{const k='moneyverse-profile',p=JSON.parse(localStorage.getItem(k)||'{"games":{}}');
  p.games[CFG.id]={name:S.name,title:CFG.title,cash:Math.round(S.cash),earned:Math.round(S.totals.rev),rank:RANKS[rankIdx()].n,day:S.day,at:Date.now()};
  localStorage.setItem(k,JSON.stringify(p));}catch(e){}}

/* =====================================================================
   G · what the kit asks the game
   ===================================================================== */
const G={
  tools:[{k:'jobs',icon:WD.toolIcon,label:WD.jobs},{k:'build',icon:'🔨',label:'Build'},{k:'team',icon:'🧑',label:'Team'},
         {k:'money',icon:'💰',label:'Money'},{k:'goals',icon:'🎯',label:'Goals'}],
  center:()=>W.center?W.center():V(0,0,0),
  hud(){return [{label:'Cash',value:mny(S.cash),cls:'cash'},{label:WD.rep,value:stars(),cls:'acc'},
    {label:WD.earn,value:mny(earnDay())+'/day'},{label:CFG.boardName,value:'#'+myPlace()}];},
  goal(){const r=rankIdx(),n=RANKS[r+1];
    if(!n)return {text:'Top of the '+CFG.title.replace(' Tycoon',''),pct:1,sub:'You made it.'};
    return {text:`Become ${esc(n.n)}: earn ${mny(n.at)}`,pct:S.totals.rev/n.at,sub:`${mny(S.totals.rev)} earned so far`};},
  rail(){const out=[];
    S.prod.forEach(v=>{const d=v.done>=v.pts;
      out.push({id:'v'+v.id,icon:v.i,color:CFG.accent,title:esc(v.n),
        sub:d?WD.readySub:`${Math.round(v.done/v.pts*100)}% ${WD.progress}`,pct:v.done/v.pts,done:d,
        btns:d?[{label:WD.done,pri:1,fn:()=>openFinish(v.id)}]:null,tap:()=>d?openFinish(v.id):G.doAction(false,v)});});
    if(S.prod.length<jobCap())out.push({id:'new',icon:'➕',color:'#FACC15',title:WD.newCard,
      sub:S.prod.length?`Room for ${jobCap()-S.prod.length} more`:WD.newCardSub,tap:()=>openNew()});
    S.notes.forEach(n=>out.push(noteCard(n)));return out;},
  action(){const v=current();
    if(v)return {label:WD.work,sub:`+${clickPower().toFixed(1)} per tap${S.combo>2?' · combo ×'+(1+S.combo*.06).toFixed(1):''}`,enabled:true,hot:S.combo>8};
    if(S.prod.find(x=>x.done>=x.pts))return {label:WD.done,sub:WD.doneSub,enabled:true,hot:true,color:'#22C55E'};
    if(S.prod.length<jobCap())return {label:WD.newVerb,sub:WD.newSub,enabled:true,color:'#FACC15'};
    return {label:'WAIT',sub:'All slots busy',enabled:false};},
  doAction(auto,target){const v=target||current();
    if(v&&v.done<v.pts){const now=performance.now();S.combo=now-S.lastTap<450?Math.min(20,S.combo+1):Math.max(0,S.combo-3);S.lastTap=now;
      const w=clickPower();addWork(v,w);sfx('tick');kitPulseAction();
      const p=W.workPos();kitFloat(p.x+rand(-.4,.4),2.2,p.z,'+'+w.toFixed(1),S.combo>8?'#FACC15':'#4ADE80');W.tapFX();return;}
    const r=S.prod.find(x=>x.done>=x.pts);if(r){openFinish(r.id);return;}
    if(S.prod.length<jobCap())openNew();},
  openTool(k){const f={jobs:sheetJobs,build:sheetBuild,team:sheetTeam,money:sheetMoney,goals:sheetGoals,new:openNew}[k];if(f)f();},
  pick(key){const [a,b]=key.split(':');
    if(a==='pad')sheetPad(+b);else if(a==='room')sheetRoom(+b);else if(a==='wall')sheetJobs();},
  coach(){const c=S.coach,sk=KITUI.sheetKey||'';
    if(c>=7)return null;
    if(c<=1){if(S.prod.length){S.coach=2;return null;}
      if(sk!=='new')return {sel:'#rail .card:last-child',text:WD.coach0};
      return {sel:'#sheetBody .row',text:WD.coach1};}
    if(c===2){const v=S.prod[0];if(!v){S.coach=0;return null;}if(v.done>=v.pts){S.coach=3;return null;}
      return {sel:'#actBtn',text:WD.coach2};}
    if(c<=4){if(S.totals.jobs){S.coach=5;S.coachT=performance.now();return null;}
      if(sk.startsWith('fin'))return {sel:'.pick2 button',text:WD.coach4};
      return {sel:'#actBtn',text:`Done! <b>Tap ${WD.done}</b>.`};}
    if(c===5){if(performance.now()-S.coachT>7000){S.coach=6;return null;}return {sel:'#stats .stat.cash',text:WD.coach5};}
    if(c===6){if(Object.values(S.pads).reduce((a,b)=>a+b,0)>(CFG.freePads||[]).length){S.coach=7;return null;}
      const i=PADS.findIndex((p,i)=>S.rooms[p.r]&&!padTier(i)&&ST[p.t].cost[0]<=S.cash);if(i<0)return null;
      const p=PADS[i];return {pos:V(p.x,1.2,p.z),text:`Tap the glowing spot to build: <b>${ST[p.t].n}</b>`};}
    return null;},
  tick(sdt){if(S.speed&&!modalOpen())step(sdt*(DAY_MIN/40)*S.speed);}};

function noteCard(n){
  if(n.kind==='event'){const e=EVENTS[n.ev];
    return {id:n.id,icon:e.i||'📣',color:'#FACC15',note:1,title:esc(e.t),sub:esc(e.b),
      btns:e.a.map(a=>({label:esc(a[0]),fn:()=>{applyFx(a[1]);dropNote(n.id);if(e.lesson)offerLesson(e.lesson);sfx('good');if(a[2])toast(esc(a[2]),'good');}}))};}
  if(n.kind==='lesson'){const l=LESS.find(x=>x.id===n.lid);
    return {id:n.id,icon:'💡',color:'#39E75F',note:1,title:`Money tip: ${esc(l.t)}`,sub:'Tap to learn it · +$150',tap:()=>sheetLesson(l.id,n.id)};}
  if(n.kind==='tax'){const m=n.m;
    return {id:n.id,icon:'🧾',color:'#FACC15',note:1,title:`Month ${m.month} taxes: ${mny(m.bill+m.pen)}`,
      sub:m.pen?`Nothing was set aside, so you paid a ${mny(m.pen)} late penalty.`:m.bill?`Paid ${mny(m.fromJar)} from your tax jar.`:'No profit, no tax this month.',
      btns:[{label:S.jarPct>=.2?'OK':'Set aside 25%',pri:S.jarPct<.2,fn:()=>{if(S.jarPct<.2){S.jarPct=.25;toast('<b>Tax jar on</b> · 25% of income set aside','good');}dropNote(n.id);}}]};}
  if(n.kind==='rank')return {id:n.id,icon:'🏆',color:'#FACC15',note:1,title:`Level up: ${esc(RANKS[n.r].n)}`,sub:esc(RANKS[n.r].d),btns:[{label:'Nice',pri:1,fn:()=>dropNote(n.id)}]};
  return {id:n.id,icon:'•',title:'…'};}

/* =====================================================================
   SHEETS
   ===================================================================== */
function openNew(){
  if(S.prod.length>=jobCap()){toast(`You can only run ${jobCap()} at once.`,'bad');return;}
  const pm=payMult();
  kitSheet('new',WD.newCard,WD.newTitle,`<p style="margin:0 0 10px;color:#9CA3AF">${WD.newBlurb}</p>
    ${S.offers.map(o=>`<div class="row" data-i="${o.id}" style="cursor:pointer"><div class="ri">${o.i}</div><div class="rt"><b>${esc(o.n)}</b>
      <small>${esc(o.d)}</small><small>Costs <b>${mny(o.cost)}</b> · pays about <b class="gu">${mny(o.pay*pm)}</b> · ${o.pts} work${o.risk?' · <span class="gd">risky</span>':''}</small></div></div>`).join('')}
    <button class="btn sm" id="reroll" style="width:100%">New options · $10</button>`,
    B=>{B.querySelectorAll('[data-i]').forEach(r=>r.onclick=()=>{const x=startJob(+r.dataset.i);
        if(x.err){toast(x.err,'bad');sfx('bad');return;}sfx('big');kitCloseSheet();});
      B.querySelector('#reroll').onclick=()=>{if(S.cash<10){toast('Not enough cash.','bad');return;}spend(10);newOffers();openNew();};});}
function openFinish(id){
  const v=S.prod.find(x=>x.id===id);if(!v)return;const base=v.pay*payMult();
  kitSheet('fin'+id,WD.done,CFG.finish.title,`<p style="margin:0 0 10px;color:#9CA3AF">"${esc(v.n)}" · ${CFG.finish.blurb}</p>
    <div class="pick2">${CFG.finish.opts.map((o,i)=>`<button data-t="${i}"><div class="pv">${o.i}</div><b>${esc(o.n)}</b>
      <small>${o.days===-1?`${mny(base*(o.pay||1)*(o.rate||.05))}/day forever`:o.days>0?`${mny(base*(o.pay||1))} over ${o.days} days`:`${mny(base*(o.pay||1))} now`}${o.risk?' · risky':''}</small><small>${esc(o.d)}</small></button>`).join('')}</div>`,
    B=>B.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const r=finishJob(id,+b.dataset.t);if(!r)return;
      kitCloseSheet();sfx(r.bad?'bad':'win');confetti(r.bad?20:120);
      const w=W.wallPos();kitFloat(w.x,3,w.z,r.lump?'+'+mny(r.lump):'+'+mny(r.per)+'/day',r.bad?'#F87171':'#4ADE80',1);
      if(r.lump)kitFloatEl('#stats .stat.cash','+'+mny(r.lump));
      toast(r.bad?`<b>${esc(CFG.finish.badText)}</b> · paid ${mny(r.pay)}`:`<b>${esc(r.o.n)}</b> · ${r.lump?mny(r.lump):mny(r.per)+'/day'}`,r.bad?'bad':'good');}));}
function sheetJobs(){
  const as=S.assets.slice().sort((a,b)=>b.amt-a.amt);
  kitSheet('jobs',WD.jobs,WD.jobsTitle,`<div class="kv2"><div><em>Finished</em><b>${S.totals.jobs}</b></div><div><em>Earned</em><b>${mny(S.totals.rev)}</b></div>
      <div><em>${WD.rep}</em><b>${stars()} ${Math.round(S.rep)}</b></div><div><em>Running income</em><b class="gu">${mny(passiveDay())}/day</b></div></div>
    <button class="btn pri" id="nv" style="width:100%;margin-bottom:10px" ${S.prod.length>=jobCap()?'disabled':''}>➕ ${WD.newCard}</button>
    ${as.length?`<div class="sh4">${WD.assets}</div>`+as.map(a=>`<div class="row"><div class="ri">${a.i}</div><div class="rt"><b>${esc(a.n)}</b>
      <small class="gu">${mny(a.amt)}/day${a.left>0?` · ${a.left} days left`:''}</small></div></div>`).join(''):''}
    <div class="sh4">Recent</div>${S.feed.slice(0,8).map(f=>`<div class="row"><div class="rt"><small>Day ${f.d} · ${esc(f.t)}</small></div></div>`).join('')||'<p style="color:#9CA3AF">Nothing yet.</p>'}`,
    B=>{B.querySelector('#nv').onclick=()=>openNew();});}
function padRow(i){
  const p=PADS[i],st=ST[p.t],tier=padTier(i),c=st.cost[tier],open=S.rooms[p.r];
  return `<div class="row ${open?'':'lock'} ${c!=null&&open&&S.cash>=c?'hi':''}"><div class="ri">${st.i}</div><div class="rt">
    <b>${tier?esc(st.names[tier-1]):esc(st.n)}</b><small>${open?(c!=null?`${tier?'Upgrade to':'Build'} ${esc(st.names[tier])}`:'Maxed out'):'Locked'} · ${esc(ROOMS2[p.r].n)}</small></div>
    ${open&&c!=null?`<button class="btn sm ${S.cash>=c?'pri':''}" data-b="${i}">${c?mny(c):'Free'}</button>`:''}</div>`;}
function bindBuild(B,again){
  B.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const r=buildPad(+b.dataset.b);
    if(r.err){toast(r.err,'bad');sfx('bad');return;}sfx('big');confetti(70);W.refresh();
    const p=PADS[+b.dataset.b];kitFloat(p.x,1.6,p.z,r.name,'#FACC15');again();});
  B.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const r=buyRoom(+b.dataset.r);if(r.err){toast(r.err,'bad');sfx('bad');return;}
    sfx('big');confetti(240);W.refresh();toast(`<b>Unlocked</b> · ${esc(r.R.n)}`,'good');again();});}
function sheetBuild(){
  const order=PADS.map((p,i)=>i).sort((a,b)=>{const ca=ST[PADS[a].t].cost[padTier(a)],cb=ST[PADS[b].t].cost[padTier(b)];
    return (S.rooms[PADS[a].r]?0:1)-(S.rooms[PADS[b].r]?0:1)||(ca==null)-(cb==null)||(ca||0)-(cb||0);});
  const nr=S.rooms.indexOf(0);
  kitSheet('build','Build',CFG.buildTitle,`<p style="margin:0 0 10px;color:#9CA3AF">Or tap any glowing spot. Something you build is an investment if it pays itself back.</p>
    ${nr>0?`<div class="row ${S.cash>=ROOMS2[nr].cost?'hi':''}"><div class="ri">🔑</div><div class="rt"><b>Unlock ${esc(ROOMS2[nr].n)}</b>
      <small>${esc(ROOMS2[nr].d)} ${ROOMS2[nr].rent?`Costs ${mny(ROOMS2[nr].rent)}/week to run.`:''}</small></div><button class="btn sm ${S.cash>=ROOMS2[nr].cost?'pri':''}" data-r="${nr}">${mny(ROOMS2[nr].cost)}</button></div>`:''}
    <div class="kv2"><div><em>Pay boost</em><b>×${payMult().toFixed(2)}</b></div><div><em>Earns by itself</em><b class="gu">${mny(passiveDay())}/day</b></div></div>
    ${order.map(padRow).join('')}`,B=>bindBuild(B,sheetBuild));}
function sheetPad(i){const p=PADS[i],st=ST[p.t];if(!S.rooms[p.r]){sheetRoom(p.r);return;}
  kitSheet('pad'+i,ROOMS2[p.r].n,`${st.i} ${st.n}`,`<p class="lb">${esc(st.d)}</p>${padRow(i)}
    <div class="sh4">Every level</div>${st.names.map((n,j)=>`<div class="row ${padTier(i)>j?'hi':''}"><div class="ri">${padTier(i)>j?'✅':'·'}</div>
    <div class="rt"><b>${esc(n)}</b><small>${st.cost[j]?mny(st.cost[j]):'Free'}</small></div></div>`).join('')}`,B=>bindBuild(B,()=>sheetPad(i)));}
function sheetRoom(r){const R=ROOMS2[r];
  kitSheet('room'+r,'Space','🔑 '+esc(R.n),`<p class="lb">${esc(R.d)}</p>
    <div class="kv2"><div><em>Cost</em><b>${mny(R.cost)}</b></div><div><em>Upkeep</em><b>${mny(R.rent)}/wk</b></div></div>
    <div class="say">Upkeep is due every week whether business is good or not.</div>
    ${S.rooms[r]?'<p>It\'s yours.</p>':`<button class="btn pri" data-r="${r}" style="width:100%">Unlock · ${mny(R.cost)}</button>`}`,B=>bindBuild(B,()=>sheetRoom(r)));}
function sheetTeam(){
  kitSheet('team','Team',`Crew · ${mny(payDay()*7)}/week`,`<div class="say">Crew get paid every week, busy or not. Hire when your steady income covers it.</div>
    ${Object.keys(STAFF).map(k=>{const s=STAFF[k],n=S.staff[k];
      return `<div class="row ${n?'hi':''}"><div class="ri">${s.i}</div><div class="rt"><b>${esc(s.n)}${k===CFG.workerKey?` · ${n}/${desks().length} ${esc(ST[CFG.deskType].n)}s`:n?' · hired':''}</b>
      <small>${esc(s.d)} ${mny(s.pay)}/week.</small></div>
      <div style="display:flex;flex-direction:column;gap:4px"><button class="btn sm pri" data-h="${k}">Hire</button>${n?`<button class="btn sm" data-f="${k}">Let go</button>`:''}</div></div>`;}).join('')}`,
    B=>{B.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const r=hire(b.dataset.h);if(r.err){toast(r.err,'bad');sfx('bad');return;}sfx('big');W.refresh();sheetTeam();});
      B.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const s=letGo(b.dataset.f);toast(`Severance paid · ${mny(s)}`,'bad');W.refresh();sheetTeam();});});}
function sheetMoney(){
  const t=S.totals,owed=Math.round(Math.max(0,S.monthM.rev-S.monthM.costs)*TAX_RATE);
  kitSheet('money','Money','The books',`<div class="kv2"><div><em>Earns by itself</em><b class="gu">${mny(passiveDay())}/day</b></div><div><em>Costs</em><b class="gd">${mny(costDay())}/day</b></div>
      <div><em>Tax jar</em><b>${mny(S.jar)}</b></div><div><em>Owed this month</em><b>${mny(owed)}</b></div></div>
    <div class="sh4">Set aside for taxes</div><div class="say">Business owners pay their own taxes. Set it aside as you go, or pay a penalty at month end.</div>
    <div style="display:flex;gap:10px;align-items:center"><input type="range" id="jp" min="0" max="40" value="${Math.round(S.jarPct*100)}" style="flex:1;accent-color:var(--acc)"><b id="jpv" style="font:800 20px var(--display);color:#fff;width:52px">${Math.round(S.jarPct*100)}%</b></div>
    <div class="sh4">Where it comes from</div><div class="kv2"><div><em>${WD.lumpName}</em><b>${mny(t.lump||0)}</b></div><div><em>${WD.passiveName}</em><b>${mny(t.passive||0)}</b></div></div>
    <div class="sh4">Every day</div><div class="kv2"><div><em>Crew</em><b>${mny(payDay())}</b></div><div><em>Upkeep + space</em><b>${mny(rentDay()+opsDay())}</b></div></div>
    <button class="btn" id="bank" style="width:100%">🏦 Bot Bank · loans + credit score</button>`,
    B=>{B.querySelector('#jp').oninput=e=>{S.jarPct=+e.target.value/100;B.querySelector('#jpv').textContent=e.target.value+'%';save();};
      B.querySelector('#bank').onclick=()=>bankUI();});}
function sheetGoals(){
  const rows=board(),me=rows.find(r=>r.me),i=rows.indexOf(me),win=rows.slice(Math.max(0,i-3),i+3),r=rankIdx();
  kitSheet('goals','Goals',RANKS[r].n,`<div class="say">${RANKS[r+1]?`Next: <b>${esc(RANKS[r+1].n)}</b> at ${mny(RANKS[r+1].at)} earned.`:'You are at the top.'}</div>
    <div class="sh4">${esc(CFG.boardName)} · you're #${me.place}</div>
    ${win.map(x=>`<div class="row ${x.me?'hi':''}"><div class="ri">${x.i}</div><div class="rt"><b>#${x.place} ${esc(x.n)}</b><small>${mny(x.v)} earned</small></div></div>`).join('')}
    <div class="sh4">Money lessons · ${Object.keys(S.learned).length}/${LESS.length}</div>
    ${LESS.map(l=>`<div class="row" data-l="${l.id}" style="cursor:pointer"><div class="ri">${S.learned[l.id]?'✅':'💡'}</div><div class="rt"><b>${esc(l.t)}</b></div></div>`).join('')}
    <p style="color:#6B7280;font-size:12px">Every company and person is made up for the game.</p>`,
    B=>B.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>sheetLesson(b.dataset.l)));}
function sheetLesson(id,noteId){const l=LESS.find(x=>x.id===id);
  kitSheet('lesson','Money tip',esc(l.t),kitLessonHTML(l),B=>kitBindLesson(B,l,()=>{
    if(!S.learned[id]){S.learned[id]=1;earn(150);toast(`<b>Learned</b> · ${esc(l.t)} · +$150`,'good');kitFloatEl('#stats .stat.cash','+$150');}
    if(noteId)dropNote(noteId);save();}));}
KIT.quests=[
  {id:'jobs',text:`Finish 2 ${WD.jobs.toLowerCase()} today`,stat:()=>S.totals.jobs,target:2,reward:{cash:150}},
  {id:'build',text:'Build or upgrade something',stat:()=>Object.values(S.pads).reduce((a,b)=>a+b,0),target:1,reward:{cash:150}},
  {id:'earn',text:'Earn $1,000',stat:()=>S.totals.rev,target:1000,cash:1,reward:{cash:200}}];
