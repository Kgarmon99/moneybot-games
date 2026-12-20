/* =====================================================================
   BOT-ADE · data. A lemonade stand for grades 3–4.
   Every cup uses 1 lemon + 1 scoop of sugar + 1 cup + 1 scoop of ice.
   Money is kept in CENTS everywhere so the math stays exact.
   ===================================================================== */
const START_CASH = 1000;          // $10.00 in the jar
const GOAL = {id:'truck', name:'Bot-Ade Truck', cost:15000};
const DAY_SECS = 42;              // how long the stand is open (sim seconds)

const WEATHER = {
  hot:    {name:'Hot and sunny', temp:92, thirst:.92, traffic:1.30, pay:160, sky:'#4FB0EC', sun:1.65, say:'It is going to be HOT today! Thirsty bots love Bot-Ade on hot days.'},
  sunny:  {name:'Sunny',         temp:76, thirst:.78, traffic:1.10, pay:120, sky:'#7CC7F2', sun:1.6, say:'Sunny skies today. A great day for Bot-Ade!'},
  cloudy: {name:'Cloudy',        temp:64, thirst:.52, traffic:.85,  pay:90,  sky:'#A9BCCB', sun:.9,  say:'Cloudy and cool today. Fewer bots will be thirsty.'},
  rainy:  {name:'Rainy',         temp:55, thirst:.30, traffic:.55,  pay:70,  sky:'#7F8C99', sun:.55, say:'Rain today! Most bots will hurry by. Maybe make fewer cups.'},
};
const WEATHER_START = ['sunny','hot','cloudy','sunny','rainy','hot'];   // first days teach the pattern
const WEATHER_BAG = ['hot','hot','sunny','sunny','sunny','cloudy','cloudy','rainy'];

const SUPPLIES = {
  lemon: {name:'Lemons', pack:10, price:200, unit:'lemon', say:'10 lemons for 2 dollars.'},
  sugar: {name:'Sugar',  pack:10, price:100, unit:'scoop', say:'A bag of sugar makes 10 cups. 1 dollar.'},
  cup:   {name:'Cups',   pack:10, price:100, unit:'cup',   say:'10 cups for 1 dollar.'},
  ice:   {name:'Ice',    pack:10, price:100, unit:'scoop', say:'A bag of ice is 10 scoops. 1 dollar. Ice melts overnight!'},
};
const SUP_ORDER = ['lemon','sugar','cup','ice'];
const CUP_COST = 50;   // 20¢ lemon + 10¢ sugar + 10¢ cup + 10¢ ice

const PRICES = [25,50,75,100,125,150,175,200,250,300];

const UPGRADES = [
  {id:'sign',    name:'Big Sign',       cost:1200, what:'More bots notice your stand.',              say:'A big sign helps more bots find your stand.'},
  {id:'speaker', name:'Music Speaker',  cost:1000, what:'Fun music brings more bots over.',          say:'Music makes your stand a fun place to stop.'},
  {id:'umbrella',name:'Shade Umbrella', cost:1500, what:'Bots still stop when it is rainy or hot.',  say:'Shade helps on rainy days and very hot days.'},
  {id:'cooler',  name:'Ice Cooler',     cost:2000, what:'Your ice stops melting overnight.',         say:'A cooler keeps your ice frozen, so you stop wasting money.'},
  {id:'fancy',   name:'Fancy Cups',     cost:1800, what:'Bots will pay a little more per cup.',      say:'Fancy cups with straws make bots happy to pay more.'},
  {id:'helper',  name:'Helper Bot',     cost:3000, what:'Serve bots faster, so more get a cup.',     say:'A helper bot pours faster, so fewer bots give up waiting.'},
];
const PAINTS = [
  {id:'wood',  name:'Classic', col:'#C98B50', cost:0},
  {id:'sun',   name:'Sunshine',col:'#FACC15', cost:300},
  {id:'mint',  name:'Mint',    col:'#34D399', cost:300},
  {id:'berry', name:'Berry',   col:'#F472B6', cost:300},
  {id:'sky',   name:'Sky',     col:'#60A5FA', cost:300},
];

/* Lemon Lessons: short, spoken, one idea each. */
const LESSONS = {
  earn:   {t:'Earning money', b:'When a bot buys a cup, you earn money. Cups sold times the price is the money you earn.'},
  cost:   {t:'Costs',         b:'Lemons, sugar, cups and ice cost money. That money is your cost. Each cup costs 50 cents to make.'},
  profit: {t:'Profit',        b:'Profit is the money you keep. Money you earned, take away money you spent, equals profit.'},
  weather:{t:'Weather and demand', b:'On hot days more bots want Bot-Ade. On rainy days fewer bots do. Make more cups when it is hot.'},
  price:  {t:'Picking a price', b:'If your price is too high, bots walk away. If it is too low, you sell a lot but keep less. Find the sweet spot!'},
  melt:   {t:'Some things do not keep', b:'Leftover ice melts overnight. Buying too much ice wastes money. Buy what you need.'},
  soldout:{t:'Sold out!',     b:'When you run out of cups, thirsty bots leave sad. Plan enough supplies for the weather.'},
  save:   {t:'Saving for a goal', b:'Saving means keeping some money to buy something bigger later, like a Bot-Ade Truck!'},
  invest: {t:'Growing your business', b:'Spending money on your stand, like a sign, can help you earn more later. That is called investing.'},
};

/* Quiz questions use friendly numbers. q(d) returns {q, a:[correct, wrong, wrong], say}. */
const fm = c => '$' + (c/100).toFixed(2).replace(/\.00$/, '');
const QUIZ = [
  d => { const n = d.ri(3,9), p = d.pick([100,200]); return {topic:'earn', q:`Ade sold ${n} cups for ${fm(p)} each. How much money did Ade earn?`, a:[fm(n*p), fm(n*p+p), fm(Math.max(p,n*p-p))]}; },
  d => { const e = d.ri(6,14)*100, s = d.ri(2,5)*100; return {topic:'profit', q:`You earned ${fm(e)} and spent ${fm(s)}. What is your profit?`, a:[fm(e-s), fm(e+s), fm(s)]}; },
  d => { const n = d.pick([2,4,6,8,10]); return {topic:'cost', q:`Each cup costs 50 cents to make. How much do ${n} cups cost to make?`, a:[fm(n*50), fm(n*100), fm(n*25)]}; },
  d => ({topic:'weather', q:'Which day will you sell the MOST Bot-Ade?', a:['A hot, sunny day', 'A rainy day', 'A cloudy day']}),
  d => ({topic:'price', q:'Your price is way too high. What will happen?', a:['Fewer bots will buy', 'More bots will buy', 'Nothing will change']}),
  d => ({topic:'melt', q:'What happens to leftover ice overnight?', a:['It melts', 'It turns into lemons', 'It doubles']}),
  d => { const g = d.pick([15,20,30]), h = d.ri(4,g-3); return {topic:'save', q:`You want a ${fm(g*100)} umbrella. You have ${fm(h*100)}. How much more do you need to save?`, a:[fm((g-h)*100), fm((g+h)*100), fm(h*100)]}; },
  d => { const n = d.ri(2,6); return {topic:'cost', q:`One cup needs 1 lemon. How many lemons do you need for ${n*5} cups?`, a:[`${n*5}`, `${n*5+5}`, `${n}`]}; },
];

const CUST_COLS = ['#F97316','#3B82F6','#22C55E','#A855F7','#EC4899','#14B8A6','#EAB308','#EF4444','#8B5CF6','#0EA5E9'];
const CUST_NAMES = ['Zip','Bolt','Nova','Pip','Gizmo','Sprocket','Dot','Byte','Echo','Rivet','Pixel','Juno','Tink','Widget','Cog','Lumen'];

/* ---------- classic Lemonade Stand touches ---------- */
const TOWN = 'Lemonsville';
const SIGN_COST = 25;                       // advertising signs, 25¢ each (the classic lever)
const SIGN_BOOST = n => { let b = 0; for (let i = 0; i < n; i++) b += .14 * Math.pow(.8, i); return b; };
const MODES = [
  {id:'7',  days:7,  name:'7-Day Challenge',  say:'One week. How much profit can you make?'},
  {id:'14', days:14, name:'14-Day Challenge', say:'Two weeks. Prices will go up after day 7!'},
  {id:'30', days:30, name:'30-Day Challenge', say:'A whole month. Can you become a Lemonade Legend?'},
  {id:'free',days:0, name:'Free Play',         say:'Play as long as you like and save for the truck.'},
];
/* rank by average profit per day (cents) */
const RANKS = [
  {min:-1e9, name:'Lemon Seed'}, {min:100, name:'Lemon Sprout'}, {min:250, name:'Stand Star'},
  {min:450, name:'Juice Boss'},  {min:700, name:'Lemonade Legend'}];
/* surprise events: one may show up in the morning paper (from day 3) */
const EVENTS = {
  heat:   {head:'HEAT WAVE HITS '+'LEMONSVILLE!', body:'It will be extra hot today. Bots will be very thirsty!', weather:'hot', thirst:1.18},
  parade: {head:'PARADE ON MAIN STREET TODAY!', body:'A parade means lots of bots walking by your stand.', traffic:1.7, weather:'sunny'},
  crew:   {head:'STREET CREW WORKING ON YOUR BLOCK', body:'The street is blocked, so fewer bots walk by. But the work crew gets thirsty at lunch. If your price is fair, they might buy a lot!', traffic:.45, crew:7},
  storm:  {head:'CHANCE OF A STORM THIS AFTERNOON', body:'The morning looks cloudy. A storm might roll in later, or it might not. Do not buy too much!', weather:'cloudy', storm:.55},
  lemons: {head:'LEMON SHORTAGE!', body:'Lemons cost twice as much today. Will you still buy them?', cost:{lemon:2}},
  sugar:  {head:'BIG SUGAR SALE!', body:'Sugar is half price today. A good day to stock up, because sugar does not melt.', cost:{sugar:.5}},
  bus:    {head:'SCHOOL FIELD TRIP COMING THROUGH', body:'A bus full of thirsty bots will stop by today. Have plenty of cups ready!', bus:10, weather:'sunny'},
};
const EVENT_BAG = ['heat','parade','crew','storm','lemons','sugar','bus','parade','crew','bus'];
Object.assign(LESSONS, {
  ads:      {t:'Advertising', b:'Signs tell more bots about your stand. More signs bring more bots, but each extra sign helps a little less. Spend on ads only when it pays off.'},
  inflation:{t:'Prices go up', b:'Over time, things usually cost more. That is called inflation. When your costs go up, you may need to raise your price too.'},
  risk:     {t:'Taking a risk', b:'When you are not sure what will happen, like a storm, buying less keeps you from losing too much money.'},
});
QUIZ.push(
  d => ({topic:'ads', q:'Why do lemonade stands put up signs?', a:['So more people know about them', 'So lemons grow faster', 'To make the ice melt']}),
  d => ({topic:'inflation', q:'Lemons cost $2 last week and $3 this week. What happened?', a:['The price went up', 'The price went down', 'Lemons became free']}),
  d => { const s = d.pick([2,3,4]); return {topic:'ads', q:`Each sign costs 25 cents. How much do ${s} signs cost?`, a:[fm(s*25), fm(s*50), fm(25)]}; },
);
