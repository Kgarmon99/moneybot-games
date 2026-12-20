/* =====================================================================
   BOT-ADE · game: state, the day cycle, customer decisions, the money math.
   ===================================================================== */
let S=null;
const SAVE_KEY='botade.v1';
function newState(name){return {v:1,name:name||'',day:1,cash:START_CASH,inv:{lemon:0,sugar:0,cup:0,ice:0},price:100,stars:3,up:{},paint:'wood',truck:false,goalCost:GOAL.cost,
  weather:'sunny',phase:'morning',bag:[],seen:{},lessons:{},quiz:{right:0,total:0,topic:{}},
  today:null,hist:[],totals:{sold:0,earned:0,spent:0,days:0,missed:0},started:Date.now()};}
function save(){if(PARAMS.has('nosave')||!S)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return s&&s.v===1?s:null;}catch(e){return null;}}
function cupsAvail(){const i=S.inv;return Math.min(i.lemon,i.sugar,i.cup,i.ice);}
function weatherFor(day){if(day<=WEATHER_START.length)return WEATHER_START[day-1];if(!S.bag.length)S.bag=[...WEATHER_BAG].sort(()=>Math.random()-.5);return S.bag.pop();}

/* ---- morning ---- */
function startDay(){S.phase='morning';LOOK.fT=.04;setTOD(.04);if(!S.weatherSet){S.weather=weatherFor(S.day);S.weatherSet=true;}applyWeather(S.weather);
  S.today={spent:0,earned:0,sold:0,missed:0,pricey:0,ripoff:0,slow:0,walked:0,melted:0,boughtPacks:{},stand:{}};refreshStand();save();}
function buyPack(k){const s=SUPPLIES[k];if(S.cash<s.price){sfx('no');return false;}S.cash-=s.price;S.inv[k]+=s.pack;S.today.spent+=s.price;S.today.boughtPacks[k]=(S.today.boughtPacks[k]||0)+1;sfx('buy');refreshStand();return true;}
function sellBackPack(k){const s=SUPPLIES[k];const n=S.today.boughtPacks[k]||0;if(!n||S.inv[k]<s.pack)return false;S.cash+=s.price;S.inv[k]-=s.pack;S.today.spent-=s.price;S.today.boughtPacks[k]=n-1;sfx('tap');refreshStand();return true;}

/* ---- demand: how many bots walk by, and what each one is willing to pay ---- */
function dayPlan(){const w=WEATHER[S.weather],u=S.up;
  let traffic=w.traffic*(1+(S.stars-3)*.12)*(u.sign?1.22:1)*(u.speaker?1.12:1);if(u.umbrella&&S.weather==='rainy')traffic*=1.25;
  const n=Math.round(15*traffic);let thirst=w.thirst;if(u.umbrella){if(S.weather==='rainy')thirst*=1.55;if(S.weather==='hot')thirst*=1.08;}
  const notice=u.sign?.94:.82;const out=[];
  for(let i=0;i<n;i++){const interested=Math.random()<Math.min(.97,thirst*notice);const pay=Math.round(w.pay*rand(.7,1.35)*(1+(S.stars-3)*.07)*(u.fancy?1.2:1));
    out.push({at:(i+rand(.1,.9))/n*(DAY_SECS-6),interested,pay});}
  return out;}

/* ---- the open stand ---- */
const RUN={plan:[],next:0,T:0,queue:[],serveT:0,speed:1,ending:false};
function openStand(){S.phase='open';RUN.plan=dayPlan();RUN.next=0;RUN.T=0;RUN.queue=[];RUN.serveT=0;RUN.ending=false;RUN.startCash=S.cash;
  W.custs.slice().forEach(removeCustomer);rigPlay(W.ade,'Cheer',true);sfx('open');SND.music=true;}
function tickOpen(dt){RUN.T+=dt;LOOK.fT=clamp(RUN.T/DAY_SECS,0,1)*.97;
  while(RUN.next<RUN.plan.length&&RUN.plan[RUN.next].at<=RUN.T){const p=RUN.plan[RUN.next++];spawnCustomer({plan:p,dir:Math.random()<.65?1:-1});S.today.walked++;}
  // serve the front of the queue
  const front=RUN.queue[0];
  if(front&&front.state==='atCounter'){RUN.serveT+=dt;if(RUN.serveT>=(S.up.helper?.75:1.3))serve(front);}
  W.custs.forEach(c=>stepCustomer(c,dt));
  if(RUN.T>=DAY_SECS&&!RUN.ending){RUN.ending=true;}
  if(RUN.ending&&(W.custs.every(c=>c.state==='leave'||c.state==='walk'&&c.done)||RUN.T>DAY_SECS+14))endDay();}
function decide(c){const p=c.plan;if(!p||!p.interested){c.done=true;c.react='walk';return;}
  if(cupsAvail()<=RUN.queue.length){c.done=true;S.today.missed++;floatAt(...headPos(c),'Sold out!','#F87171');c.pause=1.1;rigPlay(c.r,'Facepalm',true);if(!S.seen.soldout){S.seen.soldout=1;S.pendingLesson='soldout';}return;}
  if(S.price>p.pay){c.done=true;const rip=S.price>p.pay*1.6;S.today.pricey++;if(rip)S.today.ripoff++;floatAt(...headPos(c),rip?'Way too much!':'Too pricey!','#FCA5A5');c.pause=1.1;rigPlay(c.r,'ShakeHead',true);return;}
  if(RUN.queue.length>=5){c.done=true;S.today.slow++;floatAt(...headPos(c),'Line too long','#FDE68A');c.pause=1.1;rigPlay(c.r,'Shrug',true);return;}
  c.state='toQueue';c.qi=RUN.queue.length;RUN.queue.push(c);c.wait=0;}
function headPos(c){const p=c.r.root.position;return [p.x,p.y+1.9,p.z];}
function stepCustomer(c,dt){c.t+=dt;c.r.mixer.update(dt);const p=c.r.root.position;
  if(c.state==='walk'){if(c.pause>0){c.pause-=dt;faceTo(c,STAND_X,0,dt);return;}if(c.r.cur==='Idle'&&c.r.acts.Walk)rigPlay(c.r,'Walk');const tx=c.dir*30;if(!c.decided&&((c.dir>0&&p.x>-2.2)||(c.dir<0&&p.x<2.2))){c.decided=true;if(S&&S.phase==='open')decide(c);else c.done=true;}
    if(c.state==='walk'){if(walkTo(c,V(tx,0,c.z),dt))removeCustomer(c);}return;}
  if(c.state==='toQueue'){const q=QUEUE(RUN.queue.indexOf(c));if(walkTo(c,q,dt)){c.state=RUN.queue[0]===c?'atCounter':'waiting';if(c.state==='atCounter')RUN.serveT=0;rigPlay(c.r,'Idle');}c.wait+=dt;return;}
  if(c.state==='waiting'||c.state==='atCounter'){c.wait+=dt;const i=RUN.queue.indexOf(c);const q=QUEUE(i);
    if(p.distanceTo(q)>.08){c.state='toQueue';rigPlay(c.r,c.r.acts.Walk?'Walk':'Idle');}else faceTo(c,STAND_X,0,dt);
    if(i===0&&c.state==='waiting'){c.state='atCounter';RUN.serveT=0;}
    if(c.wait>14&&i>0){RUN.queue.splice(i,1);S.today.slow++;floatAt(...headPos(c),'Too slow!','#FDE68A');rigPlay(c.r,'Shrug',true);leave(c);}return;}
  if(c.state==='leave'){if(c.r.cur==='Idle'&&c.r.acts.Walk)rigPlay(c.r,'Walk');if(Math.abs(p.z-c.z)>.1){walkTo(c,V(p.x+c.dir*1.2,0,c.z),dt);return;}if(walkTo(c,V(c.dir*30,0,c.z),dt))removeCustomer(c);}}
function leave(c){c.state='leave';rigPlay(c.r,c.r.acts.Walk?'Walk':'Idle');}
function serve(c){RUN.queue.shift();RUN.serveT=0;
  if(cupsAvail()<=0){S.today.missed++;floatAt(...headPos(c),'Sold out!','#F87171');rigPlay(c.r,'Facepalm',true);setTimeout(()=>leave(c),700);return;}
  ['lemon','sugar','cup','ice'].forEach(k=>S.inv[k]--);S.cash+=S.price;S.today.earned+=S.price;S.today.sold++;
  sfx('pour');pourFx();coinArc(c.r.root.position.clone().add(V(0,1.3,0)));hearts(c.r.root.position);rigPlay(W.ade,pick(['Nod','Wave','Clap']),true);if(S.up.helper)rigPlay(W.helper,'Nod',true);
  const jp=W.items.jar.getWorldPosition(new THREE.Vector3());burst(jp.x,jp.y+.7,jp.z,{n:8,color:'#FDE047',up:2,size:.14});floatAt(jp.x,jp.y+1.1,jp.z,'+'+money(S.price),'#FDE047',true);
  giveCup(c);rigPlay(c.r,pick(['Cheer','Jump','DanceSide','Clap']),true);floatAt(...headPos(c),pick(['Yum!','So good!','Refreshing!','Thanks!']),'#FFFFFF');
  refreshStand();if(!S.seen.earn){S.seen.earn=1;}
  setTimeout(()=>leave(c),900);}

/* ---- night: ice melts, stars move, the report ---- */
function endDay(){if(S.phase!=='open')return;S.phase='report';LOOK.fT=1;SND.music=false;const T=S.today;
  if(!S.up.cooler&&S.inv.ice>0){T.melted=S.inv.ice;S.inv.ice=0;}
  const happy=T.sold,sad=T.missed+T.ripoff+T.slow*.5+(T.pricey-T.ripoff)*.35,tot=happy+sad;const before=S.stars;
  if(tot>0)S.stars=clamp(Math.round((S.stars+clamp((happy-sad*1.3)/tot*.7,-.7,.6))*2)/2,1,5);T.starsDelta=S.stars-before;
  T.profit=T.earned-T.spent;T.weather=S.weather;T.price=S.price;T.day=S.day;
  S.totals.sold+=T.sold;S.totals.earned+=T.earned;S.totals.spent+=T.spent;S.totals.days++;S.totals.missed+=T.missed;S.hist.push(T);if(S.hist.length>60)S.hist.shift();
  save();showReport();}
function nextDay(){S.day++;S.weatherSet=false;W.custs.slice().forEach(removeCustomer);startDay();showMorning();}
