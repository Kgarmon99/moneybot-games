/* =====================================================================
   MONEYVERSE KIT · the chrome every MoneyBot tycoon shares.
   BotStudio's controls (work on screen as cards, one big action button,
   a side sheet instead of pop-ups, a ring around the next thing to tap)
   inside BotGym's look (a bright building you see whole, build pads on
   the floor you fill one by one). A game supplies G; the kit does the rest.
   ===================================================================== */
const KITUI={sheet:null,sheetKey:null,cards:{},coachSel:null,lastAct:''};

/* ---------- one-time setup ---------- */
function kitUI(){
  $('#dock').innerHTML=G.tools.map(t=>`<button class="tool" data-k="${t.k}"><span class="ti">${t.icon}</span><b>${t.label}</b></button>`).join('');
  $('#dock').innerHTML=iconize($('#dock').innerHTML);
  $$('#dock .tool').forEach(b=>b.onclick=()=>{initAudio();sfx('tick');
    if(KITUI.sheetKey===b.dataset.k){kitCloseSheet();return;}G.openTool(b.dataset.k);});
  $('#actBtn').onclick=()=>{initAudio();G.doAction&&G.doAction(false);};
  $('#sheetX').onclick=kitCloseSheet;
  $('#goalChip').onclick=()=>G.openTool('goals');
  addEventListener('resize',()=>KITUI.coachSel&&kitPlaceCoach());}

/* ---------- tapping things in the 3D building ---------- */
function tapWalk(cx,cy){
  if(!S||S.demo||titleOn()||modalOpen())return;
  const n=new THREE.Vector2(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);
  ray.setFromCamera(n,camera);
  const hits=ray.intersectObjects(W.picks||[],true);
  for(const h of hits){let o=h.object;
    while(o&&!(o.userData&&o.userData.pick))o=o.parent;
    if(o){sfx('tick');G.pick(o.userData.pick,o);return;}}}
function kitPickable(obj,key){obj.userData.pick=key;(W.picks=W.picks||[]).push(obj);return obj;}

/* ---------- the camera looks at the whole building, like a dollhouse ---------- */
function updateCamera(dt,t){
  if(camS.mode==='cine'){camera.position.lerp(camS.cinePos,1-Math.exp(-1.6*dt));
    camS.look.lerp(camS.cineLook,1-Math.exp(-2.2*dt));camera.lookAt(camS.look);return;}
  const c=G.center?G.center():V(0,0,0),d=camS.dist;
  const cp=Math.cos(camS.pitch),sp2=Math.sin(camS.pitch);
  const want=V(c.x+Math.sin(camS.yaw)*cp*d,sp2*d+1,c.z+Math.cos(camS.yaw)*cp*d);
  camera.position.lerp(want,1-Math.exp(-4*dt));
  camS.look.lerp(V(c.x,.6,c.z),1-Math.exp(-5*dt));
  if(camS.shake>0){camS.shake-=dt;camera.position.x+=rand(-.08,.08)*camS.shake*4;}
  camera.lookAt(camS.look);}

/* ---------- HUD + goal chip ---------- */
function kitRenderHUD(){
  const st=G.hud();
  const el=$('#stats');
  if(el.children.length!==st.length)el.innerHTML=st.map(()=>`<div class="stat glass"><label></label><span></span></div>`).join('');
  st.forEach((s,i)=>{const c=el.children[i];c.className='stat glass '+(s.cls||'');
    c.firstChild.textContent=s.label;c.lastChild.textContent=s.value;c.title=s.title||'';});
  const g=G.goal();
  $('#goalTxt').innerHTML=g.text;$('#goalBar').style.width=clamp(g.pct,0,1)*100+'%';
  $('#goalSub').textContent=g.sub||'';}

/* ---------- the work rail: what you are doing, always on screen ---------- */
function kitRenderRail(){
  const list=G.rail(),R=$('#rail'),seen={};
  list.forEach((c,i)=>{seen[c.id]=1;
    let el=KITUI.cards[c.id];
    if(!el){el=document.createElement('div');el.className='card glass in';
      el.innerHTML=`<div class="ch"><i class="ci"></i><div class="ct"><b></b><small></small></div></div>
        <div class="cbar"><i></i></div><div class="cb"></div>`;
      el.onclick=e=>{if(e.target.closest('button'))return;const cc=el._c;if(cc&&cc.tap){sfx('tick');cc.tap();}};
      KITUI.cards[c.id]=el;R.appendChild(el);}
    el._c=c;
    el.classList.toggle('done',!!c.done);el.classList.toggle('note',!!c.note);el.classList.toggle('warn',!!c.warn);
    el.style.setProperty('--cc',c.color||'var(--acc)');
    const ic=el.querySelector('.ci');if(ic.dataset.v!==c.icon){ic.dataset.v=c.icon;ic.innerHTML=iconize(c.icon);}
    el.querySelector('.ct b').innerHTML=c.title;el.querySelector('.ct small').innerHTML=c.sub||'';
    const bar=el.querySelector('.cbar');bar.hidden=c.pct==null;
    if(c.pct!=null)bar.firstChild.style.width=clamp(c.pct,0,1)*100+'%';
    const sig=(c.btns||[]).map(b=>b.label+(b.pri?1:0)).join('|');
    const cb=el.querySelector('.cb');
    if(cb.dataset.sig!==sig){cb.dataset.sig=sig;
      cb.innerHTML=(c.btns||[]).map((b,j)=>`<button class="btn sm ${b.pri?'pri':''}" data-j="${j}">${b.label}</button>`).join('');
      cb.querySelectorAll('button').forEach(b=>b.onclick=()=>{initAudio();const cc=el._c;
        const f=cc&&cc.btns&&cc.btns[+b.dataset.j];if(f&&f.fn){sfx('tick');f.fn();}});}
    if(R.children[i]!==el)R.insertBefore(el,R.children[i]||null);});
  Object.keys(KITUI.cards).forEach(id=>{if(!seen[id]){const el=KITUI.cards[id];
    el.classList.add('out');setTimeout(()=>el.remove(),260);delete KITUI.cards[id];}});}

/* ---------- the one big button ---------- */
function kitRenderAction(){
  const a=G.action();const b=$('#actBtn');
  b.disabled=!a.enabled;
  const sig=a.label+'|'+(a.sub||'');
  if(KITUI.lastAct!==sig){KITUI.lastAct=sig;
    b.innerHTML=`<b>${a.label}</b><small>${a.sub||''}</small>`;}
  b.style.setProperty('--ab',a.color||'var(--acc)');
  b.classList.toggle('hot',!!a.hot);}
function kitPulseAction(){const b=$('#actBtn');b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse');}

/* ---------- the side sheet: details without covering the game ---------- */
function kitSheet(key,eyebrow,title,html,bind){
  KITUI.sheetKey=key;
  $('#sheetEye').textContent=eyebrow||'';$('#sheetTitle').innerHTML=iconize(title||'');
  const B=$('#sheetBody');B.innerHTML=iconize(html);B.scrollTop=0;
  $('#sheet').hidden=false;document.body.classList.add('sheeting');
  $$('#dock .tool').forEach(t=>t.classList.toggle('on',t.dataset.k===key));
  bind&&bind(B);return B;}
function kitRefreshSheet(){if(KITUI.sheetKey&&G.openTool){const s=$('#sheetBody').scrollTop;
  G.openTool(KITUI.sheetKey);$('#sheetBody').scrollTop=s;}}
function kitCloseSheet(){KITUI.sheetKey=null;$('#sheet').hidden=true;document.body.classList.remove('sheeting');
  $$('#dock .tool').forEach(t=>t.classList.remove('on'));}

/* ---------- coach marks: a ring around the exact thing to tap next ---------- */
function kitCoach(sel,text){
  if(!sel){KITUI.coachSel=null;$('#coach').hidden=true;return;}
  if(KITUI.coachSel!==sel||$('#coachTip').dataset.t!==text){
    KITUI.coachSel=sel;$('#coachTip').dataset.t=text;$('#coachTip').innerHTML=iconize(text);}
  $('#coach').hidden=false;kitPlaceCoach();}
function kitPlaceCoach(){
  const sel=KITUI.coachSel;if(!sel)return;
  const el=document.querySelector(sel),C=$('#coach');
  if(!el||el.offsetParent===null||modalOpen()){C.style.visibility='hidden';return;}
  C.style.visibility='visible';
  const r=el.getBoundingClientRect(),ring=$('#coachRing'),tip=$('#coachTip');
  ring.style.cssText=`left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px`;
  const above=r.top>innerHeight*.55;
  tip.style.left=clamp(r.left+r.width/2-150,10,innerWidth-310)+'px';
  tip.style.top=(above?r.top-16-tip.offsetHeight:r.bottom+16)+'px';
  tip.classList.toggle('above',above);}
/* a ring on something in the 3D world */
function kitCoach3D(pos,text){
  const q=project(pos.x,pos.y,pos.z),C=$('#coach');
  if(!q.on){C.style.visibility='hidden';return;}
  KITUI.coachSel='__3d';$('#coach').hidden=false;C.style.visibility='visible';
  if($('#coachTip').dataset.t!==text){$('#coachTip').dataset.t=text;$('#coachTip').innerHTML=iconize(text);}
  const ring=$('#coachRing'),tip=$('#coachTip');
  ring.style.cssText=`left:${q.x-46}px;top:${q.y-46}px;width:92px;height:92px;border-radius:50%`;
  tip.style.left=clamp(q.x-150,10,innerWidth-310)+'px';tip.style.top=(q.y+58)+'px';tip.classList.remove('above');}

/* ---------- numbers that float up out of the building ---------- */
function kitFloat(x,y,z,text,color,big){
  const q=project(x,y,z);if(!q.on)return;
  const e=document.createElement('div');e.className='flt'+(big?' big':'');e.textContent=text;
  e.style.left=q.x+'px';e.style.top=q.y+'px';e.style.color=color||'#4ADE80';
  $('#floaters').appendChild(e);setTimeout(()=>e.remove(),1400);}
function kitFloatEl(sel,text,color){
  const el=document.querySelector(sel);if(!el)return;const r=el.getBoundingClientRect();
  const e=document.createElement('div');e.className='flt';e.textContent=text;
  e.style.left=(r.left+r.width/2)+'px';e.style.top=r.top+'px';e.style.color=color||'#4ADE80';
  $('#floaters').appendChild(e);setTimeout(()=>e.remove(),1400);}

/* ---------- a lesson, offered at the moment it happens ---------- */
function kitLessonHTML(l,done){
  return `<p class="lb">${esc(l.b)}</p><div class="lq"><b>${esc(l.q)}</b>
    ${l.a.map((a,j)=>`<button class="qa" data-a="${j}">${esc(a)}</button>`).join('')}</div>`;}
function kitBindLesson(B,l,onRight){
  B.querySelectorAll('.qa').forEach(b=>b.onclick=()=>{
    const ok=+b.dataset.a===l.c;b.classList.add(ok?'ok':'no');
    if(!ok){sfx('bad');b.disabled=true;return;}
    sfx('good');B.querySelectorAll('.qa').forEach(x=>x.disabled=true);onRight&&onRight();});}

/* ---------- per frame ---------- */
function kitFrame(){kitRenderHUD();kitRenderRail();kitRenderAction();
  const c=G.coach&&G.coach();
  if(!c)kitCoach(null);else if(c.pos)kitCoach3D(c.pos,c.text);else kitCoach(c.sel,c.text);}
