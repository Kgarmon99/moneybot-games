/* =====================================================================
   BOT-ADE · game: state, the day cycle, customers, the money math.
   3.0 adds: tap-to-serve + tips, customer types + the critic, Rusty's,
   Chef Mode recipes, locations, seasons (winter Bot-Cocoa), daily goals,
   stickers, and the Bot Bank (savings + loans).
   ===================================================================== */
let S=null;
const SAVE_KEY='botade.v1';
function newState(name,mode,chef){const M=MODES.find(m=>m.id===mode)||MODES[3];return fill({v:1,name:name||'',mode:M.id,daysTotal:M.days,chef:!!chef});}
function fill(s){const d={infl:{lemon:1,sugar:1,cup:1,ice:1},best:-1e9,event:null,eventDay:0,lastEvent:'',day:1,cash:START_CASH,inv:{lemon:0,sugar:0,cup:0,ice:0},price:100,stars:3,up:{},paint:'wood',truck:false,goalCost:GOAL.cost,
  weather:'sunny',phase:'morning',bag:[],seen:{},lessons:{},quiz:{right:0,total:0,topic:{}},today:null,hist:[],totals:{sold:0,earned:0,spent:0,days:0,missed:0,tips:0,goals:0,perfect:0,lifeProfit:0},
  recipe:{l:1,s:1,i:1},place:'home',stickers:{},bank:{save:0,owe:0,due:0,interest:0},season:'summer',product:'lemon',streak:0,started:Date.now()};
  for(const k in d)if(s[k]===undefined)s[k]=d[k];for(const k in d.totals)if(s.totals[k]===undefined)s.totals[k]=0;return s;}
function save(){if(PARAMS.has('nosave')||!S)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return s&&s.v===1?fill(s):null;}catch(e){return null;}}
const PROD=()=>PRODUCTS[S?S.product:'lemon'];
function supName(k){return PROD().sup[k];}
function supPrice(k){const ev=S.event&&S.event.cost&&S.event.cost[k]||1;return Math.round(SUPPLIES[k].price*S.infl[k]*ev/5)*5;}
function recipe(){return S.chef?S.recipe:{l:1,s:1,i:1};}
function useOf(k){const r=recipe();return k==='lemon'?r.l:k==='sugar'?r.s:k==='ice'?r.i:1;}
function cupCost(){return SUP_ORDER.reduce((a,k)=>a+supPrice(k)/SUPPLIES[k].pack*useOf(k),0);}
function cupsAvail(){return Math.min(...SUP_ORDER.filter(k=>useOf(k)>0).map(k=>Math.floor(S.inv[k]/useOf(k))));}
function runOver(){return S.daysTotal>0&&S.day>=S.daysTotal;}
function rivalOn(){return S.day>=RIVAL.from&&S.place==='home';}
function placeOpen(id){const P=PLACES[id];return id==='home'||(id==='park'?S.day>=2:S.totals.lifeProfit>=P.unlock);}
function gameDay(){return S.day%3===0;}
function pickEvent(){if(S.day<3||Math.random()>.42)return null;let id;for(let i=0;i<6;i++){id=pick(EVENT_BAG);if(id!==S.lastEvent)break;}
  if(S.product==='cocoa'&&(id==='heat'||id==='storm'))id='parade';S.lastEvent=id;const e=Object.assign({id},EVENTS[id]);if(e.storm)e.stormHappens=Math.random()<e.storm;
  if(S.product==='cocoa'&&e.weather)e.weather='cold';return e;}
function weatherFor(day){if(S.season==='summer'&&day<=WEATHER_START.length)return WEATHER_START[day-1];if(!S.bag.length||S.bagSeason!==S.season){S.bag=[...SEASONS[S.season].bag].sort(()=>Math.random()-.5);S.bagSeason=S.season;}return S.bag.pop();}
function weatherTemp(){return WEATHER[S.weather].temp+(SEASONS[S.season].dT||0);}

/* ---- taste: only matters in Chef Mode ---- */
function taste(){const r=recipe();if(!S.chef)return {mult:1,msg:''};let mult=1,msg='Just right!';
  if(r.l>r.s){mult*=.7;msg=S.product==='cocoa'?'Too bitter!':'Too sour!';}else if(r.s>r.l){mult*=.8;msg='Too sweet!';}else if(r.l===2){mult*=1.15;msg=S.product==='cocoa'?'So chocolatey!':'Extra fresh!';}
  if(S.product==='cocoa'){if(r.i===0){mult*=.6;msg='Needs milk!';}else if(r.i===2&&mult>=1){mult*=1.08;msg='Extra creamy!';}}
  else{const want={hot:[2,2],sunny:[1,2],cloudy:[1,1],rainy:[0,1]}[S.weather]||[1,1];if(r.i<want[0]){mult*=.85;msg='Needs more ice!';}else if(r.i>want[1]){mult*=.9;msg='Too cold!';}}
  return {mult,msg};}

/* ---- morning ---- */
function startDay(){S.phase='morning';LOOK.fT=.04;setTOD(.04);
  let inflated=false,switched=0,interest=0,loanPaid=0;
  if(!S.weatherSet){const ns=seasonFor(S.day),np=SEASONS[ns].product;
    if(np!==S.product){switched=Math.round(SUP_ORDER.reduce((a,k)=>a+S.inv[k]*supPrice(k)/SUPPLIES[k].pack*.5,0));S.cash+=switched;SUP_ORDER.forEach(k=>S.inv[k]=0);S.product=np;}
    S.season=ns;S.weather=weatherFor(S.day);S.weatherSet=true;
    S.event=S.eventDay===S.day?S.event:pickEvent();S.eventDay=S.day;if(S.event&&S.event.weather)S.weather=S.event.weather;
    if(S.day>1&&(S.day-1)%7===0){S.infl.lemon+=.25;S.infl.cup+=.2;S.infl.sugar+=.2;S.infl.ice+=.1;inflated=true;
      if(S.bank.save>0){interest=Math.max(1,Math.round(S.bank.save*.1));S.bank.save+=interest;S.bank.interest+=interest;}}
    if(S.bank.owe>0&&S.day>=S.bank.due){loanPaid=Math.min(S.cash,S.bank.owe);S.cash-=loanPaid;S.bank.owe-=loanPaid;if(S.bank.owe<=0){S.bank.owe=0;sticker('debtfree');}}
    if(!placeOpen(S.place))S.place='home';
    S.rivalPrice=Math.max(25,Math.round(WEATHER[S.weather].pay*rand(.72,1.02)/25)*25);}
  applyWeather(S.weather);applySeason(S.season);setPlace(S.place);
  S.today={spent:0,earned:0,sold:0,missed:0,pricey:0,ripoff:0,slow:0,walked:0,melted:0,boughtPacks:{},signs:0,crewSold:0,busSold:0,tips:0,perfect:0,spills:0,rival:0,critic:null,bonus:0,fee:0,
    inflation:inflated,switched,interest,loanPaid,event:S.event&&S.event.id,place:S.place,goals:makeGoals(),season:S.season,product:S.product};
  if(interest)sticker('interest');refreshSigns();refreshStand();refreshRival();save();}
function buyPack(k){const s=SUPPLIES[k],p=supPrice(k);if(S.cash<p){sfx('no');return false;}S.cash-=p;S.inv[k]+=s.pack;S.today.spent+=p;S.today.boughtPacks[k]=(S.today.boughtPacks[k]||0)+1;sfx('buy');refreshStand();return true;}
function sellBackPack(k){const s=SUPPLIES[k],p=supPrice(k);const n=S.today.boughtPacks[k]||0;if(!n||S.inv[k]<s.pack)return false;S.cash+=p;S.inv[k]-=s.pack;S.today.spent-=p;S.today.boughtPacks[k]=n-1;sfx('tap');refreshStand();return true;}
function buySign(d){const T=S.today;if(d>0){if(T.signs>=5||S.cash<SIGN_COST){sfx('no');return false;}T.signs++;S.cash-=SIGN_COST;T.spent+=SIGN_COST;sfx('buy');}else{if(!T.signs)return false;T.signs--;S.cash+=SIGN_COST;T.spent-=SIGN_COST;sfx('tap');}refreshSigns();return true;}
function choosePlace(id){if(!placeOpen(id)||S.phase!=='morning')return false;S.place=id;S.today.place=id;setPlace(id);refreshRival();sfx('tap');return true;}

/* ---- daily goals + stickers ---- */
function makeGoals(){const d=S.day,pool=[];pool.push({k:'sell',n:Math.round(8+d*1.2+(S.place==='ball'&&gameDay()?10:0))});pool.push({k:'profit',n:Math.round((300+d*45)/50)*50});
  pool.push({k:'perfect',n:ri(3,6)});pool.push({k:'nosell'});pool.push({k:'tips',n:pick([50,75,100])});if(rivalOn())pool.push({k:'rusty'});
  const g=[];if(S.criticToday)g.push(GOALS.critic({}));while(g.length<2){const p=pool.splice(ri(0,pool.length-1),1)[0];g.push(GOALS[p.k](p));}return g.map(x=>Object.assign(x,{done:false}));}
function goalMet(g,T){if(g.k==='sell')return T.sold>=g.n;if(g.k==='profit')return T.earned+T.tips-T.spent>=g.n;if(g.k==='perfect')return T.perfect>=g.n;if(g.k==='nosell')return T.sold>=5&&T.missed===0;
  if(g.k==='tips')return T.tips>=g.n;if(g.k==='rusty')return T.sold>T.rival;if(g.k==='critic')return T.critic==='happy';return false;}
function sticker(id){if(!S||S.stickers[id])return;S.stickers[id]=S.day;const st=STICKERS.find(x=>x[0]===id);if(!st)return;
  if(S.phase==='open'||S.phase==='morning'){toastSticker(st);}else (S.today&&(S.today.newStickers=S.today.newStickers||[]).push(id));}

/* ---- the Bot Bank ---- */
function deposit(c){c=Math.min(c,S.cash);if(c<=0)return;S.cash-=c;S.bank.save+=c;sfx('coin');if(S.bank.save>=2000)sticker('saver');}
function withdraw(c){c=Math.min(c,S.bank.save);if(c<=0)return;S.bank.save-=c;S.cash+=c;sfx('coin');}
function borrow(){if(S.bank.owe>0)return false;S.cash+=2000;S.bank.owe=2200;S.bank.due=S.day+7;sfx('coin');return true;}
function repay(){const p=Math.min(S.cash,S.bank.owe);if(p<=0)return;S.cash-=p;S.bank.owe-=p;sfx('coin');if(S.bank.owe<=0){S.bank.owe=0;sticker('debtfree');}}

/* ---- demand: who walks by and what they will pay ---- */
function dayPlan(){const w=WEATHER[S.weather],u=S.up,P=PLACES[S.place],ev=S.event||{},tq=taste();
  let traffic=w.traffic*P.traffic*(1+(S.stars-3)*.12)*(u.sign?1.22:1)*(u.speaker?1.12:1)*(1+SIGN_BOOST(S.today.signs||0))*(ev.traffic||1);
  if(P.wx)traffic*=P.wx[S.weather]||1;if(P.rain&&(S.weather==='rainy'||S.weather==='snowy'))traffic*=P.rain;if(P.game)traffic*=gameDay()?2.4:.45;
  if(u.umbrella&&S.weather==='rainy')traffic*=1.25;
  const n=Math.min(60,Math.round(15*traffic));let thirst=w.thirst*(ev.thirst||1);if(u.umbrella){if(S.weather==='rainy')thirst*=1.55;if(S.weather==='hot')thirst*=1.08;}
  const notice=u.sign?.94:.82,mix=Object.entries(P.mix),tot=mix.reduce((a,[,v])=>a+v,0);const out=[];
  const pickType=()=>{let r=Math.random()*tot;for(const [k,v] of mix){if((r-=v)<0)return k;}return 'regular';};
  const pay=(type,base)=>Math.round(base*CTYPES[type].pay*rand(.7,1.35)*(1+(S.stars-3)*.07)*(u.fancy?1.2:1)*P.pay*tq.mult);
  for(let i=0;i<n;i++){const type=pickType();out.push({at:(i+rand(.1,.9))/n*(DAY_SECS-6),interested:Math.random()<Math.min(.97,thirst*notice*(type==='jogger'&&S.weather==='hot'?1.1:1)),pay:pay(type,w.pay),type});}
  if(ev.stormHappens)out.forEach(p=>{if(p.at>DAY_SECS*.45)p.interested=Math.random()<.15;});
  for(let i=0;i<(ev.crew||0);i++)out.push({at:DAY_SECS*.5+i*.35,interested:true,pay:Math.round(165*rand(.92,1.08)*tq.mult),crew:true,type:'regular'});
  for(let i=0;i<(ev.bus||0);i++)out.push({at:DAY_SECS*.32+i*.3,interested:Math.random()<.9,pay:Math.round(Math.max(w.pay,120)*rand(.95,1.3)*tq.mult),bus:true,type:'kid'});
  if(S.criticToday)out.push({at:DAY_SECS*.4,interested:true,pay:pay('critic',w.pay),type:'critic',critic:true});
  if(rivalOn())out.forEach(p=>{if(p.crew||p.bus||p.critic)return;const share=clamp(.35+(S.price-S.rivalPrice)/100*.9-(S.stars-3)*.12-(tq.mult-1)*.8,.05,.82);p.rival=Math.random()<share;});
  return out.sort((a,b)=>a.at-b.at);}

/* ---- the open stand ---- */
const RUN={plan:[],next:0,T:0,queue:[],serveT:0,speed:1,ending:false,pour:{hold:false,fill:0}};
function openStand(){const fee=PLACES[S.place].fee;if(fee){S.cash-=fee;S.today.spent+=fee;S.today.fee=fee;}
  S.phase='open';RUN.plan=dayPlan();RUN.next=0;RUN.T=0;RUN.queue=[];RUN.serveT=0;RUN.ending=false;RUN.startCash=S.cash;RUN.stormed=false;RUN.crewSaid=false;RUN.busSaid=false;RUN.criticSaid=false;RUN.pour={hold:false,fill:0};
  W.custs.slice().forEach(removeCustomer);rigPlay(W.ade,'Cheer',true);sfx('open');SND.music=true;cine('open');}
function tickOpen(dt){RUN.T+=dt;LOOK.fT=clamp(RUN.T/DAY_SECS,0,1)*.97;
  while(RUN.next<RUN.plan.length&&RUN.plan[RUN.next].at<=RUN.T){const p=RUN.plan[RUN.next++];spawnCustomer({plan:p,type:p.type,dir:p.crew||p.bus?1:Math.random()<.65?1:-1,crew:p.crew,bus:p.bus});S.today.walked++;
    if(p.crew&&!RUN.crewSaid){RUN.crewSaid=true;say('Lunch time! Here comes the street crew!');cine('queue');}if(p.bus&&!RUN.busSaid){RUN.busSaid=true;say('The field trip bus is here! Lots of thirsty bots!');cine('queue');}
    if(p.critic&&!RUN.criticSaid){RUN.criticSaid=true;say('Look! The food critic is here. Serve a great cup!');}}
  if(S.event&&S.event.stormHappens&&!RUN.stormed&&RUN.T>=DAY_SECS*.45){RUN.stormed=true;S.today.stormed=true;applyWeather('rainy');sfx('no');say('Uh oh! Here comes the storm. Most bots are running home.');W.custs.forEach(c=>{if(c.state==='walk')c.speed*=1.8;});}
  // serving: hold to pour, or the stand serves on its own (slower, no tips)
  const front=RUN.queue[0],P=RUN.pour;
  if(front&&front.state==='atCounter'){RUN.serveT+=dt;if(P.hold){P.fill+=dt/1.05;if(P.fill>1.15)releasePour();}
    else if(RUN.serveT>=(S.up.helper?1.5:2.7)){serve(front,null);}}
  else{P.fill=0;P.hold=false;}
  W.custs.forEach(c=>stepCustomer(c,dt));
  if(RUN.T>=DAY_SECS&&!RUN.ending){RUN.ending=true;}
  if(RUN.ending&&(W.custs.every(c=>c.state==='leave'||c.state==='rival'||c.state==='walk'&&c.done)||RUN.T>DAY_SECS+14))endDay();}
function pourDown(){const f=RUN.queue[0];if(S&&S.phase==='open'&&f&&f.state==='atCounter'){RUN.pour.hold=true;RUN.pour.fill=Math.max(RUN.pour.fill,0);initAudio();tone(320,.6,'sine',.02,0,700);}}
function releasePour(){const P=RUN.pour,f=RUN.queue[0];if(!P.hold)return;P.hold=false;if(!f||f.state!=='atCounter'){P.fill=0;return;}
  const d=Math.abs(P.fill-.82),q=P.fill>1.02?'spill':d<.07?'perfect':d<.18?'good':'short';serve(f,q);P.fill=0;}
function decide(c){const p=c.plan;if(!p||!p.interested){c.done=true;c.react='walk';return;}
  if(p.rival&&S.price>=S.rivalPrice-10){c.done=true;S.today.rival++;floatAt(...headPos(c),S.price>S.rivalPrice?"Rusty's is cheaper!":"Let's try Rusty's",'#FDBA74');goRival(c);return;}
  if(cupsAvail()<=RUN.queue.length){c.done=true;S.today.missed++;floatAt(...headPos(c),'Sold out!','#F87171');c.pause=1.1;rigPlay(c.r,'Facepalm',true);if(!S.seen.soldout){S.seen.soldout=1;S.pendingLesson='soldout';}if(p.critic)S.today.critic='sad';return;}
  if(S.price>p.pay){c.done=true;const rip=S.price>p.pay*1.6;S.today.pricey++;if(rip)S.today.ripoff++;floatAt(...headPos(c),rip?'Way too much!':'Too pricey!','#FCA5A5');c.pause=1.1;rigPlay(c.r,'ShakeHead',true);if(p.critic)S.today.critic='sad';return;}
  if(RUN.queue.length>=(c.crew||c.bus?9:5)){c.done=true;S.today.slow++;floatAt(...headPos(c),'Line too long','#FDE68A');c.pause=1.1;rigPlay(c.r,'Shrug',true);return;}
  c.state='toQueue';c.qi=RUN.queue.length;RUN.queue.push(c);c.wait=0;}
function headPos(c){const p=c.r.root.position;return [p.x,p.y+1.9,p.z];}
function stepCustomer(c,dt){c.t+=dt;c.r.mixer.update(dt);const p=c.r.root.position;sipTick(c,dt);
  if(c.state==='walk'){if(c.pause>0){c.pause-=dt;faceTo(c,STAND_X,0,dt);return;}if(c.r.cur==='Idle'&&c.r.acts.Walk)rigPlay(c.r,'Walk');const tx=c.dir*30;if(!c.decided&&((c.dir>0&&p.x>-2.2)||(c.dir<0&&p.x<2.2))){c.decided=true;if(S&&S.phase==='open')decide(c);else c.done=true;}
    if(c.state==='walk'){if(walkTo(c,V(tx,0,c.z),dt))removeCustomer(c);}return;}
  if(c.state==='rival'){if(c.rStep===0){if(walkTo(c,V(RIVAL_X+1.6,0,RIVAL_Z+2.4),dt)){c.rStep=1;c.rT=1.2;rigPlay(c.r,'Nod',true);rigPlay(W.rusty,'Nod',true);}}
    else if(c.rStep===1){c.rT-=dt;if(c.rT<=0){c.rStep=2;giveCup(c,true);leave(c);}}return;}
  if(c.state==='toQueue'){const q=QUEUE(RUN.queue.indexOf(c));if(walkTo(c,q,dt)){c.state=RUN.queue[0]===c?'atCounter':'waiting';if(c.state==='atCounter')RUN.serveT=0;rigPlay(c.r,'Idle');}c.wait+=dt;return;}
  if(c.state==='waiting'||c.state==='atCounter'){c.wait+=dt;const i=RUN.queue.indexOf(c);const q=QUEUE(i);
    if(p.distanceTo(q)>.08){c.state='toQueue';rigPlay(c.r,c.r.acts.Walk?'Walk':'Idle');}else faceTo(c,STAND_X,0,dt);
    if(i===0&&c.state==='waiting'){c.state='atCounter';RUN.serveT=0;}
    if(c.wait>(CTYPES[c.type]||CTYPES.regular).patience+(c.crew||c.bus?6:0)&&i>0){RUN.queue.splice(i,1);S.today.slow++;floatAt(...headPos(c),'Too slow!','#FDE68A');rigPlay(c.r,'Shrug',true);leave(c);}return;}
  if(c.state==='leave'){if(c.r.cur==='Idle'&&c.r.acts.Walk)rigPlay(c.r,'Walk');if(Math.abs(p.z-c.z)>.1){walkTo(c,V(p.x+c.dir*1.2,0,c.z),dt);return;}if(walkTo(c,V(c.dir*30,0,c.z),dt))removeCustomer(c);}}
function goRival(c){c.state='rival';c.rStep=0;c.dir=-1;rigPlay(c.r,c.r.acts.Walk?'Walk':'Idle');}
function leave(c){c.state='leave';rigPlay(c.r,c.r.acts.Walk?'Walk':'Idle');}
function serve(c,q){RUN.queue.shift();RUN.serveT=0;const T=S.today;
  if(cupsAvail()<=0){T.missed++;floatAt(...headPos(c),'Sold out!','#F87171');rigPlay(c.r,'Facepalm',true);if(c.plan&&c.plan.critic)T.critic='sad';setTimeout(()=>leave(c),700);return;}
  SUP_ORDER.forEach(k=>S.inv[k]-=useOf(k));S.cash+=S.price;T.earned+=S.price;T.sold++;if(c.crew)T.crewSold++;if(c.bus)T.busSold++;
  sticker('first');if(S.totals.sold+T.sold>=100)sticker('c100');if(S.totals.sold+T.sold>=500)sticker('c500');if(S.product==='cocoa')sticker('cocoa');
  // tips for a careful pour
  const ty=CTYPES[c.type]||CTYPES.regular;let tip=0,line=pick(['Yum!','So good!','Refreshing!','Thanks!']);const tq=taste();
  if(q==='perfect'){T.perfect++;tip=Math.round((10+ty.tip*60+rand(0,15))/5)*5;line='Perfect pour!';sticker('perfect');if(T.perfect>=10)sticker('pourpro');burst(...headPos(c),{n:14,color:'#FDE047',up:2.5,size:.13});}
  else if(q==='good'){tip=ty.tip>.3?10:Math.random()<.5?5:0;}
  else if(q==='spill'){T.spills++;line='Oops, spilled!';burst(-.6,1.7,1.6,{n:12,color:PROD().liquid,up:1,spread:1.2,size:.1});}
  else if(q==='short'){line='A little more?';}
  if(S.chef&&tq.msg&&Math.random()<.5)line=tq.msg;if(tip&&S.up.fancy)tip+=5;
  if(tip){S.cash+=tip;T.tips+=tip;floatAt(c.r.root.position.x,2.6,c.r.root.position.z,'+'+money(tip)+' tip','#86EFAC');if(S.totals.tips+T.tips>=500)sticker('tips');}
  if(c.plan&&c.plan.critic){const good=q!=='spill'&&q!=='short'&&tq.mult>=.95&&S.price<=c.plan.pay;T.critic=good?'happy':'meh';line=good?'Delightful!':'Hmm...';if(good){sticker('critic');rigPlay(c.r,'Clap',true);}}
  sfx('pour');pourFx();squeezeFx();coinArc(c.r.root.position.clone().add(V(0,1.3,0)));hearts(c.r.root.position);rigPlay(W.ade,pick(['Nod','Wave','Clap']),true);if(S.up.helper)rigPlay(W.helper,'Nod',true);
  const jp=W.items.jar.getWorldPosition(new THREE.Vector3());burst(jp.x,jp.y+.7,jp.z,{n:8,color:'#FDE047',up:2,size:.14});floatAt(jp.x,jp.y+1.1,jp.z,'+'+money(S.price),'#FDE047',true);
  giveCup(c);if(!(c.plan&&c.plan.critic))rigPlay(c.r,pick(['Cheer','Jump','DanceSide','Clap']),true);floatAt(...headPos(c),line,q==='perfect'?'#FDE047':'#FFFFFF');
  pourResult(q,tip);if(q==='perfect'&&!S.seen.jarcine){S.seen.jarcine=1;cine('jar');}
  refreshStand();setTimeout(()=>leave(c),900);}

/* ---- night: spoilage, stars, goals, stickers, the report ---- */
function endDay(){if(S.phase!=='open')return;S.phase='report';LOOK.fT=1;SND.music=false;const T=S.today;RUN.pour.hold=false;
  if(!S.up.cooler&&S.inv.ice>0){T.melted=S.inv.ice;S.inv.ice=0;}
  const happy=T.sold+T.perfect*.3,sad=T.missed+T.ripoff+T.slow*.5+(T.pricey-T.ripoff)*.35+T.spills*.3,tot=happy+sad;const before=S.stars;
  if(tot>0)S.stars=clamp(Math.round((S.stars+clamp((happy-sad*1.3)/tot*.7,-.7,.6))*2)/2,1,5);
  if(T.critic==='happy')S.stars=clamp(S.stars+.5,1,5);if(T.critic==='sad'||T.critic==='meh')S.stars=clamp(S.stars-.5,1,5);T.starsDelta=S.stars-before;if(S.stars>=5)sticker('five');
  T.goals.forEach(g=>{if(!g.done&&goalMet(g,T)){g.done=true;T.bonus+=100;S.cash+=100;S.totals.goals++;}});if(S.totals.goals>=10)sticker('goals');
  T.profit=T.earned+T.tips+T.bonus-T.spent;T.weather=S.weather;T.price=S.price;T.day=S.day;T.best=S.totals.days>=1&&T.profit>S.best&&T.profit>0;if(T.profit>S.best)S.best=T.profit;
  S.streak=T.profit>0?S.streak+1:0;if(S.streak>=5)sticker('streak');if(T.profit>=2000)sticker('big');
  if(T.profit>0&&S.weather==='rainy')sticker('rain');if(T.stormed&&T.profit>0)sticker('storm');if(T.event==='heat'&&T.sold>=20)sticker('heat');
  if(T.event==='crew'&&T.crewSold>=7)sticker('crew');if(T.busSold>=8)sticker('bus');if(rivalOn()&&T.sold>T.rival&&T.rival>0)sticker('rusty');
  if(T.place==='park'&&T.sold>0)sticker('park');if(T.place==='beach'&&T.sold>=20)sticker('beach');if(T.place==='ball'&&gameDay()&&T.sold>=30)sticker('ball');
  if(S.chef&&taste().mult>=1.1&&T.sold>=8)sticker('chef');
  S.totals.sold+=T.sold;S.totals.earned+=T.earned;S.totals.spent+=T.spent;S.totals.days++;S.totals.missed+=T.missed;S.totals.tips+=T.tips;S.totals.perfect+=T.perfect;S.totals.lifeProfit+=Math.max(0,T.profit);
  S.criticToday=false;S.hist.push(T);if(S.hist.length>60)S.hist.shift();save();showReport();}
function nextDay(){dayTransition(S.day+1,()=>{S.day++;S.weatherSet=false;S.criticToday=S.day>=4&&Math.random()<.28;W.custs.slice().forEach(removeCustomer);startDay();showMorning();});}
