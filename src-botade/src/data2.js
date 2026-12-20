/* =====================================================================
   BOT-ADE 3.0 · data: customer types, places, seasons (winter = Bot-Cocoa),
   stickers and daily goals.
   ===================================================================== */
/* winter weather sells hot cocoa: cold days are the busy days */
Object.assign(WEATHER, {
  snowy: {name:'Snowy',          temp:27, thirst:.9,  traffic:.75, pay:160, sky:'#B8C4D0', sun:.6,  say:'Snow day! Bots want something warm. Hot cocoa time!'},
  cold:  {name:'Cold and clear', temp:34, thirst:.82, traffic:1.0, pay:140, sky:'#9FC6E8', sun:1.2, say:'Brr, it is cold! Lots of bots will want hot cocoa.'},
  chilly:{name:'Chilly',         temp:44, thirst:.62, traffic:1.05,pay:115, sky:'#A9BCCB', sun:.9,  say:'A chilly day. Some bots will want cocoa.'},
  mild:  {name:'Mild',           temp:55, thirst:.38, traffic:1.1, pay:85,  sky:'#8CC4EC', sun:1.4, say:'A warm winter day. Fewer bots want a hot drink.'},
});
const SEASONS = {
  summer:{name:'Summer', bag:['hot','hot','sunny','sunny','sunny','cloudy','cloudy','rainy'], dT:0,   product:'lemon'},
  fall:  {name:'Fall',   bag:['sunny','sunny','sunny','cloudy','cloudy','rainy','rainy','hot'], dT:-12, product:'lemon'},
  winter:{name:'Winter', bag:['snowy','cold','cold','chilly','chilly','mild'],                  dT:0,   product:'cocoa'},
  spring:{name:'Spring', bag:['sunny','sunny','cloudy','rainy','rainy','hot','sunny'],          dT:-6,  product:'lemon'},
};
const SEASON_ORDER = ['summer','fall','winter','spring'];
const seasonFor = day => SEASON_ORDER[Math.floor((day-1)/7)%4];
const PRODUCTS = {
  lemon:{name:'Bot-Ade', drink:'lemonade', sup:{lemon:'Lemons',sugar:'Sugar',cup:'Cups',ice:'Ice'}, icon:{lemon:'lemon',sugar:'sugar',cup:'cup',ice:'ice'}, liquid:'#FDE047',
    say:{lemon:'10 lemons for 2 dollars.',sugar:'A bag of sugar makes 10 cups. 1 dollar.',cup:'10 cups for 1 dollar.',ice:'A bag of ice is 10 scoops. 1 dollar. Ice melts overnight!'}, spoil:'Leftover ice melts tonight.', spoiled:'scoop|scoops of ice melted overnight'},
  cocoa:{name:'Bot-Cocoa', drink:'hot cocoa', sup:{lemon:'Cocoa',sugar:'Marshmallows',cup:'Cups',ice:'Milk'}, icon:{lemon:'cocoa',sugar:'marsh',cup:'cup',ice:'milk'}, liquid:'#7C3F1D',
    say:{lemon:'10 scoops of cocoa for 2 dollars.',sugar:'A bag of marshmallows tops 10 cups. 1 dollar.',cup:'10 cups for 1 dollar.',ice:'Milk for 10 cups. 1 dollar. Milk spoils overnight!'}, spoil:'Leftover milk spoils tonight.', spoiled:'cup|cups of milk spoiled overnight'},
};
/* who walks by */
const CTYPES = {
  regular:{name:'Shopper', pay:1,    patience:14, tip:.12, size:[1.15,1.45], speed:[2.1,2.9]},
  kid:    {name:'Kid',     pay:.72,  patience:9,  tip:0,   size:[.85,1.0],   speed:[2.6,3.2], acc:'cap'},
  jogger: {name:'Jogger',  pay:1.12, patience:7,  tip:.08, size:[1.2,1.4],   speed:[3.6,4.2], acc:'band', wantsIce:true},
  grand:  {name:'Grandbot',pay:1.15, patience:24, tip:.55, size:[1.1,1.3],   speed:[1.4,1.8], acc:'glasses'},
  critic: {name:'Food critic', pay:1.3, patience:20, tip:0, size:[1.3,1.4],  speed:[1.8,2.0], acc:'beret'},
};
/* where you sell */
const PLACES = {
  home:   {name:'Home Street', fee:0,   unlock:0,    traffic:1,   pay:1,   mix:{regular:5,kid:3,jogger:2,grand:2}, what:'Your neighborhood. No fee.'},
  park:   {name:'City Park',   fee:300, unlock:1,    traffic:1.4, pay:1,   mix:{kid:5,jogger:3,grand:3,regular:2}, what:'Kids, joggers and grandbots. $3 spot fee.', rain:.55},
  beach:  {name:'Sunny Beach', fee:600, unlock:2500, traffic:1.25,pay:1.05,mix:{regular:3,jogger:4,kid:3},         what:'Packed on hot days, empty in the rain. $6 spot fee.', wx:{hot:1.8,sunny:1.35,cloudy:.55,rainy:.15,snowy:.1,cold:.3,chilly:.4,mild:.8}},
  ball:   {name:'Ballpark',    fee:900, unlock:6000, traffic:1,   pay:1.22,mix:{regular:6,kid:2,grand:1},          what:'Huge crowds on game days (every 3rd day). $9 spot fee.', game:true},
};
const PLACE_ORDER = ['home','park','beach','ball'];
const RIVAL = {name:"Rusty's", from:4};
/* stickers: earn them by playing well */
const STICKERS = [
  ['first','First Sale','🍋','Sell your first cup'],['perfect','Perfect Pour','🎯','Get a perfect pour'],['pourpro','Pour Pro','🏅','10 perfect pours in one day'],
  ['c100','100 Cups','💯','Sell 100 cups in all'],['c500','500 Cups','🏆','Sell 500 cups in all'],['five','Five Stars','⭐','Reach 5 stars'],
  ['rain','Rain or Shine','☔','Make a profit on a rainy day'],['heat','Heat Wave Hustle','🔥','Sell 20 cups in a heat wave'],['storm','Storm Survivor','⛈️','Make a profit on a storm day'],
  ['crew','Lunch Rush','👷','Sell to the whole street crew'],['bus','Field Trip Fave','🚌','Sell 8 cups to a field trip'],['critic',"Critic's Choice",'🎩','Make the food critic happy'],
  ['rusty','Beat Rusty','🥇','Win more bots than Rusty'],['park','Park Pal','🌳','Sell at the park'],['beach','Beach Boss','🏖️','Sell 20 cups at the beach'],
  ['ball','Ballpark Hero','⚾','Sell 30 cups on a game day'],['chef',"Chef's Kiss",'👩‍🍳','A perfect recipe day in Chef Mode'],['cocoa','Cocoa King','☕','Sell hot cocoa in winter'],
  ['saver','Super Saver','🐷','Save $20 in the Bot Bank'],['interest','Money Grows','🌱','Earn interest on savings'],['debtfree','Debt Free','✅','Pay back a loan'],
  ['big','Big Day','💰','Make $20 profit in one day'],['streak','Hot Streak','📈','5 days in a row with a profit'],['tips','Tip Jar','🫙','Earn $5 in tips'],
  ['goals','Goal Getter','🎯','Finish 10 daily goals'],['truck','Truck Owner','🚚','Buy the Bot-Ade Truck'],
];
/* daily goals: two each morning */
const GOALS = {
  sell:   d=>({t:`Sell ${d.n} cups`, n:d.n, k:'sell'}),
  profit: d=>({t:`Make ${fm(d.n)} profit`, n:d.n, k:'profit'}),
  perfect:d=>({t:`Get ${d.n} perfect pours`, n:d.n, k:'perfect'}),
  nosell: d=>({t:"Don't sell out", n:0, k:'nosell'}),
  tips:   d=>({t:`Earn ${fm(d.n)} in tips`, n:d.n, k:'tips'}),
  rusty:  d=>({t:'Win more bots than Rusty', n:0, k:'rusty'}),
  critic: d=>({t:'Make the food critic happy', n:0, k:'critic'}),
};
Object.assign(LESSONS, {
  tips:    {t:'Tips', b:'A tip is extra money a happy customer gives you for great service. Pour carefully and serve fast!'},
  compete: {t:'Competition', b:'When another stand sells the same thing, customers compare. A lower price or better taste wins them over.'},
  recipe:  {t:'Quality', b:'A better recipe costs more to make, but customers will pay more for it. Balance taste and cost.'},
  place:   {t:'Location', b:'Busy places bring more customers, but they cost a fee. Pick a spot where you will earn more than the fee.'},
  interest:{t:'Interest', b:'When you save money in a bank, the bank pays you a little extra. That extra is called interest.'},
  loan:    {t:'Borrowing', b:'A loan lets you use money now, but you pay back more later. That extra is interest you pay.'},
  seasons: {t:'Seasons change things', b:'In winter, bots want warm drinks instead of cold ones. Good businesses change what they sell.'},
});
QUIZ.push(
  d => ({topic:'tips', q:'What is a tip?', a:['Extra money for great service','A kind of lemon','The price of a cup']}),
  d => ({topic:'compete', q:"Rusty's sells lemonade for less than you. What could you do?", a:['Lower your price or make it taste better','Close forever','Buy more ice']}),
  d => ({topic:'interest', q:'You save $20. The bank pays 10% interest. How much interest do you get?', a:['$2','$20','$10']}),
  d => ({topic:'place', q:'The beach costs $6 to sell there. When is it worth it?', a:['When you will earn more than $6 extra','Never','Only when it rains']}),
);
