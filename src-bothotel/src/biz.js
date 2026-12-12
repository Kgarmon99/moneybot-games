/* =====================================================================
   BOTHOTEL · business sim. Travelers pick you or Rusty's across the
   street, wait at the desk, take a clean room at the rate you set,
   stay a few nights, check out, and review you. Rooms are perishable.
   ===================================================================== */
let S=null;
function newState(name){const s={v:1,name,cash:START_CASH,rating:3.6,reviews:[],hype:10,day:1,clock:0,speed:1,
  st:{0:{t:'desk',tier:1},6:{t:'single',tier:1},7:{t:'single',tier:1},8:{t:'double',tier:1}},rooms:{},
  rates:{single:59,double:89,family:119,suite:219,pent:520},ota:false,autoOrder:false,
  sup:{toil:[{q:30,exp:999}],linen:12,food:[]},dirtyLinen:0,orders:[],staff:[{id:9000,name:'Rosa',role:'house',skill:.5,wage:70,hue:3,slot:null}],queue:[],
  hist:[],weeks:[],totals:{rev:0,costs:0,guests:0,roomRev:0,extra:0,nights:0,walk:0,otaFee:0},today:null,
  rusty:{war:0,share:.5},fx:{surge:1,demand:1,days:0,group:0},missions:{},lessons:{},flags:{},sid:1,pid:1,ads:0};
  Object.keys(s.st).forEach(k=>{if(isRoom(s.st[k].t))s.rooms[k]={state:'clean'};});s.today=newToday();return s;}
function newToday(){return {rev:0,costs:0,roomRev:0,extra:0,guests:0,sold:0,walk:{price:0,full:0,wait:0,rusty:0},checkouts:0,otaFee:0,segs:{},stock:0,waste:0,food:0,toil:0};}
const rankIdx=()=>{let r=0;const n=roomCount();RANKS.forEach((k,i)=>{if(n>=k.rooms&&S.totals.rev>=k.rev)r=i;});return r;};
const stationsOf=t=>Object.keys(S.st).filter(k=>S.st[k].t===t).map(k=>({slot:+k,...S.st[k]}));
const staffOf=r=>S.staff.filter(w=>w.role===r);
const staffAt=slot=>S.staff.find(w=>w.slot===slot);
const tierMul=t=>[0,1,1.5,2.1,2.8][t]||1;
const has=t=>stationsOf(t).length>0;
const tierOf=t=>stationsOf(t).reduce((m,s)=>Math.max(m,s.tier),0);
const roomSlots=()=>Object.keys(S.st).filter(k=>isRoom(S.st[k].t)).map(Number);
const roomCount=()=>roomSlots().length;
const roomsOfType=t=>roomSlots().filter(k=>S.st[k].t===t);
const roomState=k=>(S.rooms[k]||{state:'clean'}).state;
const cleanOfType=t=>roomsOfType(t).filter(k=>roomState(k)==='clean');
const occCount=()=>roomSlots().filter(k=>roomState(k)==='occ').length;
const dirtyCount=()=>roomSlots().filter(k=>roomState(k)==='dirty').length;
const stock=id=>id==='linen'?S.sup.linen:S.sup[id].reduce((a,b)=>a+b.q,0);
const incoming=id=>S.orders.reduce((a,o)=>a+(o.lines[id]||0),0);
const isWeekend=()=>{const d=(S.day-1)%7;return d===4||d===5;};
const dowIdx=()=>(S.day-1)%7;

/* ---------- what a night is worth ---------- */
function amenityBoost(seg){const L=SEGS[seg].likes;let b=0;Object.keys(L).forEach(a=>{if(has(a))b+=L[a]*(1+.35*(tierOf(a)-1));});return b;}
function tidy(){/* how clean the place feels: housekeeping keeping up */const d=dirtyCount(),n=Math.max(1,roomCount());return clamp(1-d/n*.6+(has('laundry')?.08:0),.4,1.08);}
function roomWorth(t,seg,tier){const R=ROOMT[t],tr=tier||Math.max(1,...roomsOfType(t).map(k=>S.st[k].tier),1);
  return R.worth*(1+.22*(tr-1))*(.62+S.rating*.1)*(1+amenityBoost(seg||'biz')+(has('bfast')?.09*(1+.4*(tierOf('bfast')-1)):0)+(has('lounge')?.03*tierOf('lounge'):0))*(SEGS[seg||'biz'].wtp);}
function avgWorth(t){let w=0,n=0;SEG_ORDER.forEach(s=>{if(SEGS[s].wants.includes(t)){w+=roomWorth(t,s)*SEGS[s].share;n+=SEGS[s].share;}});return n?w/n:roomWorth(t,'biz');}
function rateNow(t){let r=S.rates[t]*S.fx.surge;if(isWeekend()&&staffOf('sales').length)r*=1.08;return r;}
function rustyRate(t){const base={single:44,double:64,family:84}[t];if(!base)return null;return base*(isWeekend()?1.12:1)*(S.rusty.war>0?.78:1)*(1+Math.min(.25,S.day*.004));}

/* ---------- demand ---------- */
function travelersToday(){const d=dowIdx(),biz=DOW_BIZ[d],lei=DOW_LEI[d];
  return 13*(1+S.hype/60)*(1+S.ads)*(1+rankIdx()*.32)*((biz*.45+lei*.55))*(S.fx.days>0?S.fx.demand:1)*(S.ota?1.35:1)*(.75+S.rating/16);}
function segPick(){const d=dowIdx(),w=SEG_ORDER.map(k=>{const s=SEGS[k];return s.share*(s.biz?DOW_BIZ[d]*s.biz+(1-s.biz)*DOW_LEI[d]:DOW_LEI[d])*(k==='vip'&&!has('suite')&&!has('pent')?.1:1);});
  let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return SEG_ORDER[i];}return 'biz';}
/* a traveler compares you with Rusty before walking in */
function bestOffer(seg){const s=SEGS[seg];let best=null;s.wants.forEach((t,pref)=>{if(!has(t))return;const free=cleanOfType(t).length,rate=rateNow(t),w=roomWorth(t,seg),sur=(w-rate)/Math.max(1,rate)-pref*.08;
  if(!best||sur>best.sur)best={t,rate,w,sur,free};});return best;}
function choosesUs(seg){const s=SEGS[seg],o=bestOffer(seg);if(!o)return {us:false,why:'none'};
  const rt=s.rusty?rustyRate(o.t==='suite'||o.t==='pent'?'double':o.t):null;
  if(rt){const rustySur=((ROOMT[o.t].worth*.62*s.wtp*(.62+3.0*.1))-rt)/rt*s.rusty;if(rustySur>o.sur+.05)return {us:false,why:'rusty'};}
  return {us:true,o};}
function newParty(){const seg=segPick(),s=SEGS[seg];return {id:S.pid++,seg,nights:ri(s.nights[0],s.nights[1]),size:s.party,arrive:S.clock,waited:0};}
/* party reached our door. Returns 'in' (joins desk line) or a reason they left. */
function arrive(p){const c=choosesUs(p.seg);if(!c.us){if(c.why==='rusty')S.today.walk.rusty++;return c.why;}S.queue.push(p);return 'in';}
function deskRate(){/* guests checked in per second of game time */const d=tierOf('desk')||1;return (.2+.08*(d-1))*(1+staffOf('clerk').length*.7)*(nearDesk()?1.5:1);}
function patience(){return 14*(has('lounge')?1+.25*tierOf('lounge'):1);}
let deskAcc=0;
function deskStep(dt){if(!S.queue.length){deskAcc=0;return;}S.queue.forEach(p=>p.waited+=dt);
  const gone=S.queue.filter(p=>p.waited>patience());gone.forEach(p=>{S.today.walk.wait++;S.totals.walk++;hook('leave',p,'wait');});S.queue=S.queue.filter(p=>p.waited<=patience());
  deskAcc+=dt*deskRate();while(deskAcc>=1&&S.queue.length){deskAcc-=1;const p=S.queue.shift();const r=checkIn(p);hook('served',p,r);}}
function checkIn(p){const s=SEGS[p.seg];let pick2=null;
  for(const t of s.wants){if(!has(t))continue;const free=cleanOfType(t);if(!free.length)continue;const rate=rateNow(t),w=roomWorth(t,p.seg);if(rate<=w){pick2={t,k:free[0],rate};break;}}
  if(!pick2){const any=s.wants.some(t=>has(t)&&cleanOfType(t).length);const why=any?'price':s.wants.some(t=>has(t)&&roomsOfType(t).some(k=>roomState(k)==='dirty'))?'dirty':'full';S.today.walk[why==='dirty'?'full':why]++;S.totals.walk++;if(why==='dirty')S.flags.dirtyLoss=(S.flags.dirtyLoss||0)+1;return {no:why};}
  let rate=pick2.rate;if(S.fx.groupDisc&&S.fx.group>0){rate*=S.fx.groupDisc;S.fx.group--;}
  const gross=rate*p.nights,viaOta=S.ota&&Math.random()<.45,fee=viaOta?gross*.15:0;
  earn(gross-fee,'room');S.today.otaFee+=fee;S.totals.otaFee+=fee;S.today.guests++;S.totals.guests++;S.today.segs[p.seg]=(S.today.segs[p.seg]||0)+1;
  S.rooms[pick2.k]={state:'occ',g:{seg:p.seg,left:p.nights,rate,size:p.size,waited:p.waited,id:p.id,stock:0}};mission('first');
  if(roomSlots().every(k=>roomState(k)==='occ'))mission('full');
  return {room:pick2.k,t:pick2.t,rate,nights:p.nights,fee};}
function earn(v,kind){S.cash+=v;S.today.rev+=v;S.totals.rev+=v;if(kind==='room'){S.today.roomRev+=v;S.totals.roomRev+=v;}else{S.today.extra+=v;S.totals.extra+=v;}}
function spend(v){S.cash-=v;S.today.costs+=v;S.totals.costs+=v;}

/* ---------- housekeeping ---------- */
const cleanSpeed=()=>staffOf('house').length*(has('laundry')?1.45:1)*(1+.15*((tierOf('laundry')||1)-1));
let houseAcc=0;
function houseStep(dt){const sp=cleanSpeed();if(!sp)return;houseAcc+=dt*sp/(DAY_LEN/9);while(houseAcc>=1){houseAcc-=1;const k=roomSlots().find(k=>roomState(k)==='dirty');if(k==null){houseAcc=0;break;}cleanRoom(k,'staff');}}
function cleanRoom(k,who){if(roomState(k)!=='dirty')return {err:'Already clean.'};if(S.sup.linen<=0){if(!S.flags.linenTold){S.flags.linenTold=1;hook('linenOut');}return {err:'No clean linen sets. Order more in Supplies.'};}
  S.sup.linen--;S.dirtyLinen++;S.rooms[k]={state:'clean'};if(who==='you'){S.flags.cleaned=(S.flags.cleaned||0)+1;mission('clean');}save();return {ok:1};}

/* ---------- the clock ---------- */
function simStep(dt){if(!S)return;S.clock+=dt;deskStep(dt);houseStep(dt);S.hype=Math.max(0,S.hype-dt*.03);S.ads=Math.max(0,S.ads-dt/DAY_LEN*.15);if(S.clock>=DAY_LEN){S.clock=0;nightAudit();}}
/* end of the night: guests sleep, supplies get used, checkouts get reviewed */
function nightAudit(){kitDayEnd();const T=S.today,built=roomSlots(),avail=built.length,occ=built.filter(k=>roomState(k)==='occ');
  /* supplies */
  const bf=has('bfast');let foodNeed=0;occ.forEach(k=>{const g=S.rooms[k].g;if(!take('toil',1)){g.stock++;T.stock++;}T.toil++;if(bf){foodNeed+=g.size;}});
  if(bf){const got=takeN('food',foodNeed);T.food+=got;if(got<foodNeed){T.stock++;occ.forEach(k=>{if(Math.random()<(foodNeed-got)/Math.max(1,foodNeed))S.rooms[k].g.stock++;});}}
  /* extras: gift shop + spa */
  let ex=0;occ.forEach(k=>{const g=S.rooms[k].g;if(has('shop'))ex+=g.size*rand(1.5,4)*(1+.4*(tierOf('shop')-1));if(has('spa')&&(g.seg==='couple'||g.seg==='vip'))ex+=rand(30,70)*(1+.4*(tierOf('spa')-1));});
  if(has('spa'))ex+=rand(40,110)*tierOf('spa');if(has('ball')){ex+=staffOf('events').length?rand(250,700)*tierOf('ball'):rand(60,160);}if(ex)earn(ex,'extra');
  /* stats for tonight (before checkouts) */
  const sold=occ.length,roomRevNight=occ.reduce((a,k)=>a+S.rooms[k].g.rate,0);S.totals.nights+=sold;
  const night={day:S.day,dow:DOW[dowIdx()],avail,sold,occ:avail?sold/avail:0,adr:sold?roomRevNight/sold:0,revpar:avail?roomRevNight/avail:0,rev:T.rev,guests:T.guests,walk:Object.values(T.walk).reduce((a,b)=>a+b,0),walkWhy:{...T.walk},rating:S.rating};
  /* wear + spoilage + rusty */
  occ.forEach(k=>{const s=S.st[k];const was=s.wear||0;s.wear=Math.min(100,was+rand(3,7)/(1+.25*(s.tier-1))*(staffOf('maint').length?.5:1));if(was<100&&s.wear>=100)hook('break',k);});
  S.sup.food.forEach(b=>b.exp--);const sp=S.sup.food.filter(b=>b.exp<=0).reduce((a,b)=>a+b.q,0);if(sp){T.waste+=sp;S.sup.food=S.sup.food.filter(b=>b.exp>0);}
  /* laundry: dirty sets come back clean, a few wear out */
  const back=S.dirtyLinen,lost=Math.round(back*(has('laundry')?.03:.08));S.sup.linen+=back-lost;S.dirtyLinen=0;
  const outLaundry=has('laundry')?0:back*2.2;
  /* costs */
  const wages=S.staff.reduce((a,w)=>a+w.wage,0),util=avail*4+sold*6+(has('pool')?45*tierOf('pool'):0)+(has('spa')?60:0)+(has('ball')?90:0)+outLaundry;
  const cost=wages+RENT+util;spend(cost);
  /* checkouts happen in the morning: reviews */
  const outs=[];occ.forEach(k=>{const g=S.rooms[k].g;g.left--;if(g.left<=0){outs.push(review(k,g));S.rooms[k]={state:'dirty'};T.checkouts++;}});
  /* rival */
  const ours=T.guests,theirs=Math.round(T.walk.rusty+travelersToday()*.42*(S.rusty.war>0?1.3:1));S.rusty.share=ours/Math.max(1,ours+theirs);if(S.rusty.war>0)S.rusty.war--;
  night.share=S.rusty.share;night.cost=cost;night.net=T.rev-cost;night.reviews=outs;night.waste=T.waste;night.stock=T.stock;night.otaFee=T.otaFee;
  S.hist.push(night);if(S.hist.length>60)S.hist.shift();
  if(S.fx.days>0){S.fx.days--;if(!S.fx.days){S.fx.surge=1;S.fx.demand=1;}}
  if(S.autoOrder)autoReorder();receiveOrders(S.day+1);
  if(S.rating>=4)mission('four');if(S.totals.rev-S.totals.costs>=15000)mission('profit');
  const wk=S.hist.slice(-7);if(wk.length===7&&wk.every(h=>h.share>.5))mission('rusty');
  S.today=newToday();const weekEnd=S.day%7===0;S.day++;save();hook('night',night);if(weekEnd)endWeek();else if(Math.random()<.22)hook('event',pick(EVENTS));}
function take(id,n){const L=S.sup[id];let need=n;while(need>0&&L.length){const b=L[0],k=Math.min(need,b.q);b.q-=k;need-=k;if(b.q<=0)L.shift();}return need<=0;}
function takeN(id,n){let got=0;const L=S.sup[id];while(got<n&&L.length){const b=L[0],k=Math.min(n-got,b.q);b.q-=k;got+=k;if(b.q<=0)L.shift();}return got;}
function review(k,g){const t=S.st[k].t,w=roomWorth(t,g.seg),val=(w-g.rate)/Math.max(1,g.rate);let sc=3.5+clamp(val*1.6,-1.4,.9)+amenityBoost(g.seg)*1.2+(tidy()-.9)*2;let why='none';
  if(g.waited>patience()*.6){sc-=.6;why='wait';}if(g.stock){sc-=1.1*Math.min(2,g.stock);why='stock';}if((S.st[k].wear||0)>=100){sc-=.9;why='broken';}if(val<-.15)why=why==='none'?'price':why;
  sc=clamp(sc+rand(-.35,.35),1,5);S.rating=clamp(S.rating*.88+sc*.12,1,5);
  const r={stars:Math.round(sc),seg:g.seg,text:sc>=4?pick(REVIEW_GOOD):REVIEW_BAD[why],day:S.day};S.reviews.unshift(r);if(S.reviews.length>30)S.reviews.length=30;return r;}
function endWeek(){const wk=S.hist.slice(-7),sum=k=>wk.reduce((a,h)=>a+h[k],0);
  const w={week:S.weeks.length+1,occ:sum('sold')/Math.max(1,sum('avail')),adr:sum('sold')?wk.reduce((a,h)=>a+h.adr*h.sold,0)/sum('sold'):0,revpar:sum('revpar')/7,rev:sum('rev'),cost:sum('cost'),net:sum('net'),guests:sum('guests'),walk:sum('walk'),share:sum('share')/7,rating:S.rating,days:wk};
  S.weeks.push(w);save();hook('week',w);}

/* ---------- supplies ---------- */
function orderCost(lines,v){return Object.keys(lines).reduce((a,id)=>a+lines[id]*SUPPLY[id].cost*VENDORS[v].mult,0);}
function placeOrder(lines,v){const c=orderCost(lines,v);if(c<=0)return {err:'Add something to the order.'};if(S.cash<c)return {err:`That order costs ${money0(c)}.`};spend(c);S.orders.push({arrive:S.day+VENDORS[v].lead,lines,v});mission('order');save();return {ok:1,c};}
function receiveOrders(day){const got=S.orders.filter(o=>o.arrive<=day);S.orders=S.orders.filter(o=>o.arrive>day);got.forEach(o=>{Object.keys(o.lines).forEach(id=>{const q=o.lines[id];if(id==='linen')S.sup.linen+=q;else S.sup[id].push({q,exp:SUPPLY[id].life});});});if(got.length)hook('delivery',got);}
function usePerNight(){const n=Math.max(1,S.hist.slice(-3).reduce((a,h)=>a+h.sold,0)/Math.max(1,Math.min(3,S.hist.length))||roomCount()*.6);return {toil:n,food:has('bfast')?n*2.2:0,linen:n*.6};}
function autoReorder(){const u=usePerNight(),lines={};['toil','food'].forEach(id=>{if(id==='food'&&!has('bfast'))return;const want=Math.ceil(u[id]*2.5)-stock(id)-incoming(id);if(want>0)lines[id]=want;});
  const lw=Math.ceil(roomCount()*1.4)-S.sup.linen-incoming('linen');if(lw>0)lines.linen=lw;if(Object.keys(lines).length){const r=placeOrder(lines,'quick');if(r.err)S.flags.autoFail=1;}}

/* ---------- prices + marketing ---------- */
function setRates(r,ota){Object.assign(S.rates,r);if(ota!=null)S.ota=ota;mission('price');save();}
function runAds(kind){const c={flyers:350,social:900,billboard:2200}[kind];if(S.cash<c)return {err:`Costs ${money0(c)}.`};spend(c);S.ads+={flyers:.35,social:.9,billboard:1.5}[kind];save();return {ok:1,c};}

/* ---------- build + staff ---------- */
function buyStation(slot){const sl=SLOTS[slot],def=STATIONS[sl.t];if(S.st[slot])return {err:'Already built.'};if(rankIdx()<sl.lvl)return {err:`Unlocks at ${RANKS[sl.lvl].name}.`};
  if(S.cash<def.cost)return {err:`Costs ${money0(def.cost)}.`};spend(def.cost);S.st[slot]={t:sl.t,tier:1};if(isRoom(sl.t)){S.rooms[slot]={state:'clean'};S.sup.linen+=2;}if(sl.t==='bfast')mission('bfast');save();return {ok:1};}
function upgradeStation(slot){const s=S.st[slot],def=STATIONS[s.t],c=def.up[s.tier-1];if(c==null)return {err:'Max level.'};if(S.cash<c)return {err:`Costs ${money0(c)}.`};spend(c);s.tier++;s.wear=0;save();return {ok:1};}
function candidates(){if(S.cands&&S.cands.day===S.day)return S.cands.list;const open=Object.keys(ROLES).filter(r=>!ROLE_NEEDS[r]||has(ROLE_NEEDS[r]));const list=open.flatMap(r=>[0,1].map(()=>{const R=ROLES[r],sk=+rand(.2,1).toFixed(2);return {id:S.sid++,name:pick(NAMES),role:r,skill:sk,wage:Math.round(R.wage[0]+(R.wage[1]-R.wage[0])*sk*rand(.8,1.1)),hue:ri(0,7)};}));S.cands={day:S.day,list};return list;}
function hire(id){const c=S.cands.list.find(x=>x.id===id);if(!c)return;const need=ROLE_NEEDS[c.role];if(need&&!has(need))return {err:`Build the ${STATIONS[need].name} first.`};
  const w=Object.assign({},c,{slot:null});S.staff.push(w);S.cands.list=S.cands.list.filter(x=>x!==c);autoAssign();mission('hire');save();hook('hire',w);return w;}
function letGo(id){S.staff=S.staff.filter(w=>w.id!==id);autoAssign();save();}
function autoAssign(){const want={clerk:['desk'],chef:['bfast'],events:['ball']};const taken=new Set();S.staff.forEach(w=>w.slot=null);
  S.staff.forEach(w=>{for(const t of (want[w.role]||[])){const s=stationsOf(t).find(x=>!taken.has(x.slot)||t==='desk');if(s){w.slot=s.slot;taken.add(s.slot);break;}}});}
function applyEffects(e){if(e.cash)e.cash>0?earn(e.cash,'extra'):spend(-e.cash);if(e.hype)S.hype=clamp(S.hype+e.hype,0,100);if(e.rating)S.rating=clamp(S.rating+e.rating*5,1,5);
  if(e.surge){S.fx.surge=e.surge;S.fx.days=e.days;S.fx.demand=1.6;}if(e.demand){S.fx.demand=e.demand;S.fx.days=e.days;}if(e.ota)S.ota=true;
  if(e.group){S.fx.group=e.group;S.fx.groupDisc=e.disc;S.hype+=8;}if(e.rustyWar)S.rusty.war=7;
  if(e.ooo){const k=roomSlots().find(k=>roomState(k)!=='occ');if(k!=null){S.st[k].wear=100;}}
  if(e.inspect){const good=tidy()>.85&&stock('toil')>roomCount();S.rating=clamp(S.rating+(good?.35:-.3),1,5);S.flags.inspect=good?1:-1;}save();}
function mission(k){if(!S||S.demo||S.missions[k])return;S.missions[k]=Date.now();save();const m=MISSIONS.find(x=>x[0]===k);if(m)hook('mission',m);}
const HOOKS={};function hook(n,...a){const f=HOOKS[n];return f?f(...a):undefined;}
const saveKey='bothotel-save';
function save(){if(!S||S.demo||PARAMS.has('nosave'))return;try{localStorage.setItem(saveKey,JSON.stringify(S));}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(saveKey)||'null');return s&&s.v===1?s:null;}catch(e){return null;}}
/* wear + repairs */
const brokenCount=()=>Object.values(S.st).filter(s=>(s.wear||0)>=100).length;
const repairCost=k=>Math.round(Math.max(120,(STATIONS[S.st[k].t].cost||600)*.12*(S.st[k].wear/100+.2)));
function repair(k){const s=S.st[k];if(!s||!(s.wear>0))return {err:'Nothing to fix.'};const c=repairCost(k);if(S.cash<c)return {err:`Repair costs ${money0(c)}.`};spend(c);s.wear=0;S.flags.fixed=(S.flags.fixed||0)+1;save();return {ok:1,c};}
function nearDesk(){return typeof P!=='undefined'&&P.pos&&Math.hypot(P.pos.x-8,P.pos.z-11.5)<3.2;}
