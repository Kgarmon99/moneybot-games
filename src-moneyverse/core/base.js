const SETTINGS_KEY=CFG.id+'-settings',SET_DEF={master:.9,sfx:.9,music:.45,gfx:-1,sens:1,cb:false,motion:true,tips:true};
const SET=(()=>{try{return Object.assign({},SET_DEF,JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'));}catch(e){return Object.assign({},SET_DEF);}})();
function saveSet(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(SET));}catch(e){}}
const VERSION='1.0.0',GAME=CFG.title;
const rand=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const money=(n,d)=>{const s=n<0?'-':'';n=Math.abs(n);return s+'$'+(d===0||n>=100000?Math.round(n).toLocaleString('en-US'):n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}));};
const money0=n=>money(n,0);
/* big money shown as $1.2M / $450K */
const mny=n=>{const a=Math.abs(n),s=n<0?'-':'';return a>=1e9?s+'$'+(a/1e9).toFixed(a>=1e10?1:2).replace(/\.0+$/,'')+'B':a>=1e6?s+'$'+(a/1e6).toFixed(a>=1e7?1:2)+'M':a>=1e3?s+'$'+(a/1e3).toFixed(a>=1e5?0:1)+'K':s+'$'+Math.round(a);};
/* big counts shown as 1.2M / 450K — subs, views */
const num=n=>{const a=Math.abs(n);return a>=1e9?(a/1e9).toFixed(a>=1e10?1:2).replace(/\.0+$/,'')+'B':a>=1e6?(a/1e6).toFixed(a>=1e7?1:2).replace(/\.00$/,'')+'M':a>=1e4?Math.round(a/1e3)+'K':a>=1e3?(a/1e3).toFixed(1)+'K':String(Math.round(a));};
const pct=n=>(n*100).toFixed(1)+'%';
const TAX_RATE=.25,DAYS_PER_MONTH=28,DAY_MIN=540;
const BOOT_TIPS=CFG.bootTips,BOOT_MSG=CFG.bootMsg;
/* the standard 15 build spots across the four rooms (2×2 grid) */
const SLOT_XY=[[0,-8.2,2.2],[0,-3.0,2.0],[0,-8.0,6.8],[0,-3.0,6.6],[1,2.8,2.2],[1,8.2,2.2],[1,2.8,6.6],[1,8.2,6.6],
  [2,-8.2,-3.0],[2,-3.0,-3.0],[2,-8.2,-7.8],[2,-3.0,-7.8],[3,2.8,-3.0],[3,8.2,-3.0],[3,5.5,-7.8]];
const ROOM_XY=[[-5.5,4.5],[5.5,4.5],[-5.5,-5.5],[5.5,-5.5]];
const ROOMS2=CFG.rooms.map((r,i)=>Object.assign({x:ROOM_XY[i][0],z:ROOM_XY[i][1]},r));
const PADS=CFG.slots.map((t,i)=>({r:SLOT_XY[i][0],x:SLOT_XY[i][1],z:SLOT_XY[i][2],t}));
const ST=CFG.st,STAFF=CFG.staff,LESSONS=CFG.lessons,EVENTS=CFG.events,RANKS=CFG.ranks,RIVALS=CFG.rivals;
const KIT={indoor:false,dayFrac:()=>0,lampMats:[],accent:CFG.accent,loans:[2500,15e3,80e3],loanDay:.005,dayWord:'day',money:n=>mny(n),
  fmt:(v,d)=>d.cash?mny(v):num(v),quests:[]};
