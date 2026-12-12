/* =====================================================================
   MONEYBOT TYCOON KIT · Bot Bank loans + credit score, and daily
   challenges. Games define KIT.loans (sizes), KIT.loanDay (interest
   per day), KIT.quests [{id,text,stat:()=>n,target,reward}] and call
   kitDayEnd() once per game day / game. Uses S.kit for its state.
   ===================================================================== */
(function(){const st=document.createElement('style');st.textContent=`
#quest{position:fixed;left:12px;top:92px;z-index:6;width:270px;padding:10px 12px;border-radius:6px}#quest em{display:block;font:700 11px var(--display);letter-spacing:1.6px;color:var(--mb,#39E75F);font-style:normal}#quest b{display:block;font:800 16px var(--display);color:#fff;margin:2px 0 6px}#quest small{color:#9CA3AF;font:700 12px var(--display)}#quest .bar2{height:7px}#quest.done{border-color:#39E75F!important;box-shadow:0 0 18px rgba(57,231,95,.35)!important}
body.titling #quest{display:none}@media (max-width:900px){#quest{top:auto;bottom:96px;width:210px}}
.credit{display:flex;align-items:center;gap:12px}.credit .gauge{width:120px;height:62px;position:relative}.credit .gauge canvas{width:120px;height:62px}`;document.head.appendChild(st);
  const q=document.createElement('div');q.id='quest';q.className='glass';q.hidden=true;document.body.appendChild(q);})();
function kitInit(){S.kit=S.kit||{loan:0,paid:0,interest:0,credit:680,missed:0,quest:null,qDone:0};if(!S.kit.quest)newQuest();}
function newQuest(){const list=KIT.quests.filter(q=>!q.when||q.when());const q=pick(list);S.kit.quest={id:q.id,base:q.stat(),done:false};}
const questDef=()=>S&&S.kit&&S.kit.quest&&KIT.quests.find(q=>q.id===S.kit.quest.id);
function tickQuest(){const el=$('#quest');if(!S||S.demo||!S.kit){el.hidden=true;return;}const Q2=S.kit.quest,d=questDef();if(!d){el.hidden=true;return;}el.hidden=false;
  const prog=Math.max(0,d.stat()-Q2.base),pc=Math.min(1,prog/d.target);el.className='glass'+(Q2.done?' done':'');
  el.innerHTML=iconize(`<em>${Q2.done?'✅ CHALLENGE DONE':'TODAY\'S CHALLENGE'}</em><b>${d.text}</b><div class="bar2"><i style="width:${pc*100}%;background:${Q2.done?'#39E75F':'#FACC15'}"></i></div><small>${KIT.fmt?KIT.fmt(Math.min(prog,d.target),d):Math.floor(Math.min(prog,d.target))} / ${KIT.fmt?KIT.fmt(d.target,d):d.target} · reward ${d.reward.cash?KIT.money(d.reward.cash):''}${d.reward.label?' '+d.reward.label:''}</small>`);
  if(!Q2.done&&pc>=1){Q2.done=true;S.kit.qDone++;if(d.reward.cash){S.cash+=d.reward.cash;}if(d.reward.fx)d.reward.fx();sfx('win');confetti(140);toast(`<b>Challenge complete!</b> · ${esc(d.text)}`,'good');save();}}
/* ---------- Bot Bank ---------- */
const rateFor=()=>clamp(KIT.loanDay*(1+(700-S.kit.credit)/220),KIT.loanDay*.6,KIT.loanDay*2.2);
function borrow(amt){if(S.kit.loan+amt>KIT.loans[KIT.loans.length-1]*1.5)return {err:'Bot Bank says that is too much debt for your business right now.'};S.kit.loan+=amt;S.cash+=amt;save();return {ok:1};}
function repay(amt){amt=Math.min(amt,S.kit.loan,S.cash);if(amt<=0)return {err:'Nothing to repay (or no cash).'};S.kit.loan-=amt;S.cash-=amt;S.kit.paid+=amt;S.kit.credit=Math.min(850,S.kit.credit+Math.round(amt/KIT.loans[0]*3));save();return {ok:1,amt};}
function kitDayEnd(){if(!S.kit)return;const k=S.kit;if(k.loan>0){const int=k.loan*rateFor();k.loan+=int;k.interest+=int;const pay=Math.min(k.loan,Math.max(KIT.loans[0]*.06,k.loan*.08));
    if(S.cash>=pay){S.cash-=pay;k.loan-=pay;k.paid+=pay;k.credit=Math.min(850,k.credit+4);}else{k.missed++;k.credit=Math.max(300,k.credit-35);const fee=KIT.loans[0]*.03;k.loan+=fee;toast(`<b>Missed loan payment!</b> Late fee ${KIT.money(fee)} · credit score down`,'bad');if(!S.flags.lateTold){S.flags.lateTold=1;advise('💡 Missing a payment adds a late fee AND drops your credit score. Lower credit = higher interest next time.',10000);}}}
  if(k.quest&&!k.quest.done)k.quest=null;newQuest();save();}
function drawGauge(cv,score){const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);const cx=w/2,cy=h-6,r=h-14;g.lineWidth=14;[['#EF4444',0,.33],['#F59E0B',.33,.6],['#22C55E',.6,1]].forEach(([c,a,b])=>{g.strokeStyle=c;g.beginPath();g.arc(cx,cy,r,Math.PI+a*Math.PI,Math.PI+b*Math.PI);g.stroke();});
  const k=(score-300)/550,a=Math.PI+k*Math.PI;g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(r-4),cy+Math.sin(a)*(r-4));g.stroke();}
function bankUI(){const k=S.kit,r=rateFor();const C=openModal(`${X}<div class="eyebrow">Bot Bank · business loans</div><h2>🏦 Borrow to grow</h2>
  <div class="cards4"><div><em>You owe</em><b class="${k.loan?'gd':''}">${KIT.money(k.loan)}</b></div><div><em>Interest / day</em><b>${(r*100).toFixed(2)}%</b></div><div><em>Interest paid so far</em><b>${KIT.money(k.interest)}</b></div><div class="credit"><div><em>Credit score</em><b>${k.credit}</b></div><div class="gauge"><canvas id="cg" width="240" height="124"></canvas></div></div></div>
  <p style="color:#C9D1DA">A loan gives you cash <b>now</b> to buy what makes money later. But interest is added every day, and a payment of about 8% is taken automatically at the end of each ${KIT.dayWord}. Miss one and you pay a late fee and your credit score drops, which makes the next loan more expensive.</p>
  <div class="slots">${KIT.loans.map(a=>`<div class="slotc"><div class="ico">💵</div><div><b>Borrow ${KIT.money(a)}</b><p>≈ ${KIT.money(a*r)} interest the first ${KIT.dayWord}</p></div><button class="btn" data-b="${a}">Borrow</button></div>`).join('')}</div>
  ${k.loan?`<div class="mact" style="margin-top:12px"><button class="btn" data-r="${Math.min(k.loan,KIT.loans[0])}">Repay ${KIT.money(Math.min(k.loan,KIT.loans[0]))}</button><button class="btn pri" data-r="${k.loan}">Pay it all off</button></div>`:''}`,{cls:'dark panel wide'});
  bindClose(C);drawGauge($('#cg'),k.credit);C.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const x=borrow(+b.dataset.b);if(x.err){toast(x.err,'bad');return;}sfx('coin');toast(`<b>Loan approved</b> · +${KIT.money(+b.dataset.b)}`,'good');if(!S.lessons.debt)advise('💡 Debt is a tool: it helps when what you buy earns more than the interest costs.',9000);bankUI();});
  C.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const x=repay(+b.dataset.r);if(x.err){toast(x.err,'bad');return;}sfx('good');toast(`<b>Repaid</b> · ${KIT.money(x.amt)}`,'good');bankUI();});}
