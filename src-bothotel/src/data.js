/* =====================================================================
   BOTGYM · data: settings, helpers, equipment, plans, staff, ranks,
   lessons, events, careers. Everything a kid reads.
   ===================================================================== */
const SETTINGS_KEY='bothotel-settings',SET_DEF={master:.9,sfx:.9,music:.45,gfx:-1,sens:1,cb:false,motion:true,tips:true};
const SET=(()=>{try{return Object.assign({},SET_DEF,JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'));}catch(e){return Object.assign({},SET_DEF);}})();
function saveSet(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(SET));}catch(e){}}
const VERSION='1.0.0',GAME='BotHotel';
const rand=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const money=(n,d)=>{const s=n<0?'-':'';n=Math.abs(n);return s+'$'+(d===0||n>=100000?Math.round(n).toLocaleString('en-US'):n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}));};
const money0=n=>money(n,0);

/* =====================================================================
   BOTHOTEL · data. Rooms are perishable: a night you don't sell is gone.
   ===================================================================== */
const NIGHTS_PER_WEEK=7,DAY_LEN=50,START_CASH=7000,RENT=80;
const DOW=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
/* travel demand by weekday: business midweek, leisure on weekends */
const DOW_BIZ=[1.25,1.35,1.35,1.2,.8,.35,.5],DOW_LEI=[.55,.5,.55,.75,1.35,1.6,1.05];

/* ---------- guest rooms (one slot = one room you can see into) ---------- */
/* worth = what an average guest thinks a night is worth at tier 1 · clean = housekeeping minutes · sleeps */
const ROOMT={
  single:{name:'Single Room',icon:'🛏️',worth:62,cost:1200,up:[1600,3200],clean:22,sleeps:1,line:'One bed, one desk. Business travelers and backpackers.'},
  double:{name:'Double Room',icon:'🛌',worth:88,cost:1800,up:[2400,4600],clean:28,sleeps:2,line:'Two beds. The workhorse of every hotel.'},
  family:{name:'Family Room',icon:'👨‍👩‍👧',worth:118,cost:3200,up:[4200,7800],clean:36,sleeps:4,line:'Bunks for the kids. Families book for the pool and breakfast.'},
  suite:{name:'Suite',icon:'🛋️',worth:210,cost:12000,up:[16000,26000],clean:48,sleeps:2,line:'A bedroom, a lounge and a view. Couples and VIPs.'},
  pent:{name:'Penthouse',icon:'👑',worth:520,cost:45000,up:[60000],clean:70,sleeps:4,line:'The top floor. One booking can pay a week of wages.'}};
const ROOM_ORDER=['single','double','family','suite','pent'];

/* ---------- amenities + back-of-house ---------- */
const AMEN={
  desk:{name:'Front Desk',icon:'🛎️',cost:0,up:[1500,4200],role:'clerk',line:'Every guest checks in here. A better desk checks people in faster.'},
  lounge:{name:'Lobby Lounge',icon:'🛋️',cost:900,up:[1600,3400],line:'Comfy chairs while guests wait. First impressions matter.'},
  bfast:{name:'Breakfast Bar',icon:'🥐',cost:2400,up:[3600],role:'chef',line:'Free breakfast raises what every room is worth. It uses food every morning.'},
  laundry:{name:'Laundry Room',icon:'🧺',cost:2000,up:[3200],role:'house',line:'Clean sheets on site. Housekeeping turns rooms faster and linens last longer.'},
  shop:{name:'Gift Shop',icon:'🎁',cost:3000,up:[4500],line:'Snacks, toothbrushes, souvenirs. Extra money from guests you already have.'},
  pool:{name:'Courtyard Pool',icon:'🏊',cost:9000,up:[14000],line:'Families pick the hotel with the pool. Costs money to heat every day.'},
  spa:{name:'Spa',icon:'💆',cost:16000,up:[22000],line:'Couples and VIPs pay more for a hotel with a spa, and locals buy treatments.'},
  ball:{name:'Ballroom',icon:'💃',cost:40000,up:[55000],role:'events',line:'Weddings and conferences rent it out, and book rooms by the dozen.'}};
const ST_ALL=Object.assign({},ROOMT,AMEN);
const isRoom=t=>!!ROOMT[t];

/* where everything goes · lvl = rank needed to build */
const SLOTS=[
  ['desk',8,9.5,0,0],['lounge',-1,10,0,0],['bfast',-14,10,0,1],['laundry',17.6,-1.2,-Math.PI/2,1],['shop',12.5,2.6,0,2],['pool',-10,1.6,0,2],
  ['single',-15.5,-15,0,0],['single',-10.5,-15,0,0],['double',-5.5,-15,0,0],['double',4.5,-15,0,1],['double',9.5,-15,0,1],['family',14.5,-15,0,2],
  ['single',-15.5,-7.5,Math.PI,1],['double',-10.5,-7.5,Math.PI,1],['family',-5.5,-7.5,Math.PI,2],['double',4.5,-7.5,Math.PI,2],['family',9.5,-7.5,Math.PI,3],['family',14.5,-7.5,Math.PI,3],
  ['suite',-15,-27,0,3],['suite',-8,-27,0,4],['pent',-11.5,-35,0,5],['spa',8,-27,0,4],['ball',11,-35.5,0,5]
].map(([t,x,z,ry,lvl],i)=>({i,t,x,z,ry,lvl}));

/* ---------- who books ---------- */
/* wtp = willingness to pay (× room worth) · wants = room types in order · likes = amenities that raise what they'll pay */
const SEGS={
  pack:{name:'Backpacker',icon:'🎒',wtp:.72,nights:[1,2],wants:['single','double'],likes:{lounge:.06,shop:.04},biz:0,share:.22,party:1,rusty:1.5,col:'#22C55E'},
  biz:{name:'Business traveler',icon:'💼',wtp:1.12,nights:[1,3],wants:['single','double','suite'],likes:{bfast:.08,laundry:.05,lounge:.05},biz:1,share:.30,party:1,rusty:.6,col:'#3B82F6'},
  family:{name:'Family',icon:'👨‍👩‍👧',wtp:.95,nights:[2,4],wants:['family','double'],likes:{pool:.18,bfast:.12,shop:.05},biz:0,share:.26,party:3,rusty:1.1,col:'#F97316'},
  couple:{name:'Couple',icon:'💑',wtp:1.18,nights:[2,3],wants:['suite','double'],likes:{spa:.18,pool:.07,bfast:.06,lounge:.05},biz:0,share:.17,party:2,rusty:.7,col:'#EC4899'},
  vip:{name:'VIP',icon:'🕶️',wtp:1.7,nights:[2,4],wants:['pent','suite'],likes:{spa:.15,pool:.08,ball:.06},biz:.5,share:.05,party:2,rusty:0,col:'#FACC15'}};
const SEG_ORDER=['pack','biz','family','couple','vip'];

/* ---------- supplies: what a night uses ---------- */
const SUPPLY={
  toil:{name:'Toiletries',icon:'🧴',unit:'kit',cost:3.2,use:'per room-night',life:999,line:'Soap, shampoo, toothpaste. Guests notice when they run out.'},
  linen:{name:'Linen sets',icon:'🛏️',unit:'set',cost:14,use:'worn out over time',life:999,line:'Sheets and towels. Every checkout sends a set to the wash; some wear out.'},
  food:{name:'Breakfast food',icon:'🍳',unit:'plate',cost:4.5,use:'per guest each morning',life:3,line:'Eggs, fruit, pastries. Spoils in 3 days.'}};
const VENDORS={quick:{name:'QuickTruck Supply',icon:'🚚',mult:1,lead:1,line:'Next-morning delivery. Reliable.'},bulk:{name:'Bulk Co-op',icon:'📦',mult:.84,lead:2,line:'16% cheaper. Takes 2 days.'}};

const ROLES={
  clerk:{name:'Desk Clerk',icon:'🧑‍💼',wage:[70,115],line:'Checks guests in. Shorter lines, fewer walk-outs.'},
  house:{name:'Housekeeper',icon:'🧹',wage:[60,95],line:'Cleans rooms after checkout. Dirty rooms can\'t be sold.'},
  chef:{name:'Breakfast Chef',icon:'👩‍🍳',wage:[80,130],line:'Runs breakfast. Guests rate it higher and less food goes to waste.'},
  maint:{name:'Maintenance Tech',icon:'🔧',wage:[85,135],line:'Fixes worn rooms before they break.'},
  sales:{name:'Revenue Manager',icon:'📈',wage:[150,240],line:'Reads demand and nudges your prices up on busy nights (+8% revenue on weekends).'},
  events:{name:'Events Planner',icon:'💃',wage:[160,260],line:'Books weddings and conferences into the ballroom.'}};
const ROLE_NEEDS={chef:'bfast',events:'ball'};
const NAMES=['Ava','Kai','Zuri','Leo','Mia','Jay','Nova','Eli','Rae','Omar','Ivy','Theo','Luz','Max','Sky','Ari','Nia','Cruz','Jade','Remy','Tess','Dev','Gia','Bo'];
const RANKS=[{name:'Roadside Motel',rooms:0,rev:0},{name:'Cozy Inn',rooms:4,rev:6000},{name:'City Hotel',rooms:8,rev:30000},{name:'Resort',rooms:12,rev:100000},{name:'Luxury Resort',rooms:15,rev:260000},{name:'Hotel Chain',rooms:18,rev:650000}];

const MISSIONS=[
  ['price','Set your room rates','Open Rates at the front desk.'],
  ['first','Check in your first guest','Travelers walk up to the front desk.'],
  ['clean','Clean a room yourself','Walk into a dirty room and press E.'],
  ['order','Order supplies','Toiletries run out fast. Open Supplies.'],
  ['hire','Hire a housekeeper','Dirty rooms can\'t be sold.'],
  ['full','Sell out every room in one night','100% occupancy.'],
  ['bfast','Open the breakfast bar','Raises what every room is worth.'],
  ['four','Reach a 4-star rating','Clean rooms, fair prices, short lines.'],
  ['rusty','Beat Rusty\'s Budget Inn for a week','Win more travelers than the rival.'],
  ['profit','Earn $15,000 total profit','Night after night.']];

const LESSONS=[
  {id:'perish',t:'A hotel room is perishable',b:'A room you don\'t sell tonight earns $0, and you can never sell tonight again. Hotels would rather sell a room cheap than leave it empty, but not so cheap they lose money on it.',q:'An empty room tonight is worth…',a:['Full price tomorrow','$0, forever','Half price next week'],c:1},
  {id:'occ',t:'Occupancy rate',b:'Occupancy is the share of rooms sold. 8 of 10 rooms booked = 80% occupancy. Most hotels aim for 70 to 85%.',q:'12 rooms, 9 sold. Occupancy is…',a:['9%','75%','12%'],c:1},
  {id:'adr',t:'ADR: average daily rate',b:'ADR is the average price you got per room you sold. Total room revenue ÷ rooms sold. A high ADR with empty rooms can still lose money.',q:'You sold 4 rooms for $400 total. ADR is…',a:['$100','$400','$4'],c:0},
  {id:'revpar',t:'RevPAR: the number hotels live by',b:'Revenue per available room = room revenue ÷ all rooms, sold or not. It combines price AND occupancy into one number, so you can\'t cheat it by just raising prices.',q:'$800 room revenue, 10 rooms. RevPAR is…',a:['$80','$800','$8'],c:0},
  {id:'segments',t:'Different guests, different prices',b:'Business travelers pay more and book midweek. Families want pools and breakfast. Backpackers chase the lowest price. Knowing who books helps you set the right rate.',q:'Who usually pays the most for a room?',a:['Backpackers','Business travelers and VIPs','Everybody pays the same'],c:1},
  {id:'dynamic',t:'Dynamic pricing',b:'Airlines and hotels change prices with demand: higher on busy weekends and during festivals, lower on slow nights. Same room, different price, depending on the night.',q:'A big concert is in town Saturday. A smart hotel…',a:['Lowers prices','Raises prices a bit','Closes'],c:1},
  {id:'reviews',t:'Reviews are money',b:'Most travelers check star ratings before they book. Each star lets a hotel charge noticeably more. One dirty room can cost you many future bookings.',q:'Why do hotels care so much about reviews?',a:['Better ratings let them charge more and fill more rooms','Reviews are just for fun','They are required by law'],c:0},
  {id:'variable',t:'Fixed vs. variable costs',b:'Rent and wages cost the same whether rooms are full or empty (fixed). Toiletries, laundry and breakfast food only cost money when guests stay (variable).',q:'Which is a variable cost?',a:['Monthly rent','Shampoo for each guest','The front desk clerk\'s salary'],c:1},
  {id:'commission',t:'Booking sites take a cut',b:'Online travel sites bring lots of guests, but take about 15% of every booking. That is a customer acquisition cost. Direct bookings keep all the money.',q:'A $100 room booked through a site with a 15% fee earns you…',a:['$100','$85','$15'],c:1},
  {id:'groups',t:'Group sales',b:'A wedding or conference books many rooms at once at a discount. Lower price per room, but guaranteed occupancy on nights that might have been empty.',q:'Why give a group a discount?',a:['They fill many rooms you might not have sold','Groups are bad customers','To lose money'],c:0},
  {id:'stockout',t:'Running out costs more than the item',b:'A $3 toiletry kit sounds cheap. Running out makes guests write bad reviews, which costs far more than the kit. Keep a little safety stock.',q:'Running out of shampoo mostly costs you…',a:['$3','Reviews and future bookings','Nothing'],c:1}];
const CAREERS=[
  ['Hotel General Manager','Runs the whole hotel: staff, budget, guests, pricing.','Hospitality or business degree + experience'],
  ['Revenue Manager','Sets room prices using demand data. Very math-heavy.','Business, math or hospitality degree'],
  ['Executive Chef','Runs hotel restaurants and banquets.','Culinary school + kitchen experience'],
  ['Event Planner','Organizes weddings, conferences and galas.','Hospitality or communications degree'],
  ['Executive Housekeeper','Leads the team that keeps every room spotless.','Experience + management training'],
  ['Concierge','Helps guests with anything: tables, tickets, tours.','People skills, local knowledge, languages']];
const EVENTS=[
  {t:'Music festival this weekend!',b:'Every hotel in town will fill up. You could raise prices for the weekend, or keep them fair and earn great reviews.',a:[['Raise weekend rates 25%',{surge:1.25,days:3,rating:-.05}],['Keep rates fair',{demand:1.5,days:3,rating:.08}]],lesson:'dynamic'},
  {t:'A pipe burst in a guest room',b:'Water everywhere. Fix it now for $450, or close the room for a few days.',a:[['Fix it now ($450)',{cash:-450}],['Close the room for now',{ooo:1}]],lesson:'perish'},
  {t:'Travel site wants you listed',b:'BookBot.com can send lots of guests, but takes 15% of every booking they send.',a:[['List the hotel',{ota:1}],['Stay direct-only',{}]],lesson:'commission'},
  {t:'A wedding party asks for a deal',b:'They want 4 rooms for 2 nights at 20% off, plus the lobby for photos.',a:[['Book the group',{group:4,disc:.8}],['No discounts',{}]],lesson:'groups'},
  {t:'Hotel inspector visit',b:'The city star rater stops by unannounced. Clean, stocked rooms will impress them.',a:[['Show them around',{inspect:1}]],lesson:'reviews'},
  {t:'Rusty slashed his prices',b:'Rusty\'s Budget Inn just cut every room to rock bottom. Budget travelers are noticing.',a:[['Match on singles for a week',{rustyWar:1}],['Compete on quality',{rating:.05}]],lesson:'segments'},
  {t:'A travel vlogger checked in',b:'They have 200K followers and want a free night in exchange for a video.',a:[['Comp the night',{hype:16,rating:.04}],['Charge full price',{}]],lesson:'reviews'}];
const REVIEW_GOOD=['Spotless room and a super friendly desk!','Best breakfast on the road.','Great value for the price.','The pool made my kids\' whole trip.','Felt like home.','Quiet, clean, comfy. Will be back.','The spa was worth every penny.'];
const REVIEW_BAD={dirty:'The room wasn\'t clean.',wait:'Waited forever at the front desk.',price:'Way too expensive for what it is.',stock:'No shampoo, no towels. Come on.',broken:'The TV and the AC were broken.',none:'Average stay. Nothing special.'};
const BOOT_TIPS=['An empty room tonight is a sale you can never make again.','Occupancy × rate = RevPAR, the number hotels live by.','Reviews let you charge more.','Business travelers book midweek. Families book weekends.','Booking sites take about 15% of each booking.'];
const BOOT_MSG=[[0,'Fluffing the pillows…'],[20,'Folding the towels…'],[40,'Polishing room keys…'],[60,'Heating the pool…'],[80,'Turning on the VACANCY sign…']];

/* ---------- tycoon kit config ---------- */
const KIT={indoor:false,dayFrac:()=>S?S.clock/DAY_LEN:0,lampMats:[],accent:'#F59E0B',loans:[2500,8000,20000],loanDay:.012,dayWord:'night',money:n=>money0(n),fmt:(v,d)=>d.cash?money0(v):Math.floor(v),
  quests:[{id:'guests',text:'Check in 6 guests today',stat:()=>S.totals.guests,target:6,reward:{cash:250}},
    {id:'rev',text:'Bring in $800 today',stat:()=>S.totals.rev,target:800,cash:1,reward:{cash:250}},
    {id:'clean',text:'Clean 2 rooms yourself',stat:()=>S.flags.cleaned||0,target:2,reward:{cash:200}},
    {id:'fix',text:'Repair a worn room',stat:()=>S.flags.fixed||0,target:1,reward:{cash:150},when:()=>Object.values(S.st).some(s=>(s.wear||0)>60)},
    {id:'stars',text:'Get your rating to 4.0+',stat:()=>S.rating>=4?1:0,target:1,reward:{cash:300}}]};
LESSONS.push({id:'debt',t:'Borrowing: debt as a tool',b:'A loan lets you build rooms now and pay later, plus interest. It is smart when the rooms earn more than the interest. Miss payments and your credit score drops, so future loans cost more.',q:'A loan is a good idea when…',a:['What you buy earns more than the interest','You want to spend for fun','You never plan to pay it back'],c:0});
const STATIONS=ST_ALL;
