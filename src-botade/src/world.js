/* =====================================================================
   BOT-ADE · world: a sunny Bot City street, the stand (every upgrade is
   visible), weather, and robot customers who walk by and decide.
   ===================================================================== */
const W = {home:[],trees:[],foliage:[],snowCaps:[],blossoms:[],fence:null,lawn:null, stand:null, standMat:null, items:{}, up:{}, truck:null, ade:null, helper:null, custs:[], clouds:[], rain:null, puddles:[], t:0};
const LANE_Z = 6.4, STAND_X = 0, COUNTER_Z = 2.35;
const QUEUE = i => V(STAND_X - .2 - i*1.25, 0, COUNTER_Z + .25 + i*.18);

function signTex(lines, o={}){
  const w=o.w||512,h=o.h||256;
  return canvasTex(w,h,(g)=>{g.fillStyle=o.bg||'#FFF7D1';g.fillRect(0,0,w,h);
    if(o.border!==false){g.strokeStyle=o.bd||'#7C4A1E';g.lineWidth=w*.03;g.strokeRect(w*.03,w*.03,w-w*.06,h-w*.06);}
    lines.forEach((l,i)=>{g.fillStyle=l.c||'#1F2937';g.font=`700 ${l.s||h*.3}px Fredoka, Arial Rounded MT Bold, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(l.t,w/2,l.y*h);});
    if(o.lemon){const x=o.lemon[0]*w,y=o.lemon[1]*h,r=h*.17;g.fillStyle='#FACC15';g.beginPath();g.ellipse(x,y,r*1.25,r,0,0,6.283);g.fill();g.fillStyle='#FDE68A';g.beginPath();g.ellipse(x-r*.3,y-r*.3,r*.45,r*.3,0,0,6.283);g.fill();g.fillStyle='#16A34A';g.beginPath();g.ellipse(x+r*.9,y-r*.95,r*.45,r*.22,-.6,0,6.283);g.fill();}});}
function stripeTex(a,b,n=8){return canvasTex(256,64,(g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?b:a;g.fillRect(i*w/n,0,w/n+1,h);}});}

function buildWorld(){
  const g=W.g=new THREE.Group();scene.add(g);
  // ground: lawn, sidewalk, curb, road
  const grass=mat('#4CAF50',{roughness:.95});W.lawn=bx(g,120,.2,60,0,-.1,-14,grass,false);
  bx(g,120,.2,6,0,-.1,22,grass,false);
  const walk=canvasTex(256,64,(c,w,h)=>{c.fillStyle='#E7E1D6';c.fillRect(0,0,w,h);c.strokeStyle='#CFC6B6';c.lineWidth=3;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*w/8,0);c.lineTo(i*w/8,h);c.stroke();}});walk.wrapS=THREE.RepeatWrapping;walk.repeat.set(12,1);
  bx(g,120,.22,4.4,0,-.02,LANE_Z,new THREE.MeshStandardMaterial({map:walk,roughness:.9}),false);
  bx(g,120,.3,.4,0,0,8.75,mat('#BDB6AA'),false);
  bx(g,120,.2,10,0,-.12,14,mat('#3F4650',{roughness:.95}),false);
  for(let x=-56;x<60;x+=6)bx(g,3,.02,.25,x,0,14,mat('#FDE68A',{emissive:'#FDE68A',emissiveIntensity:.2}),false);
  // little front yard path to the stand
  bx(g,5.6,.21,3.6,STAND_X,-.03,2.6,mat('#E7E1D6',{roughness:.9}),false);
  // houses behind
  const houses=[[-22,'#FCA5A5','#B91C1C'],[-11,'#BFDBFE','#1D4ED8'],[11,'#BBF7D0','#15803D'],[22,'#FDE68A','#B45309'],[33,'#DDD6FE','#6D28D9'],[-33,'#FED7AA','#C2410C']];
  houses.forEach(([x,wall,roof])=>house(g,x,-12,wall,roof));
  // fence + trees + bushes
  const fg=W.fence=new THREE.Group();g.add(fg);for(let x=-40;x<=40;x+=1.2){if(Math.abs(x)<4)continue;bx(fg,.18,1.1,.12,x,.55,3.9,mat('#FFFFFF'));}
  bx(fg,36,.12,.08,-22,.95,3.9,mat('#FFFFFF'));bx(fg,36,.12,.08,22,.95,3.9,mat('#FFFFFF'));
  [[-8,-3],[8.5,-4],[-17,-2],[17,-1.5],[-28,-3],[28,-3],[-6,19],[9,19],[-20,19],[22,19]].forEach(([x,z])=>tree(g,x,z));
  [[-4.6,-.6],[4.8,-.4],[-6.4,1.2],[6.6,1.4]].forEach(([x,z])=>sp(g,.8,x,.5,z,mat('#4CAF50',{roughness:.9}),12));
  // clouds
  for(let i=0;i<9;i++){const c=new THREE.Group();const m=mat('#FFFFFF',{roughness:1,emissive:'#FFFFFF',emissiveIntensity:.15});for(let k=0;k<4;k++)sp(c,rand(1.6,2.8),k*2.2-3,rand(-.3,.5),rand(-.6,.6),m,10);c.position.set(rand(-60,60),rand(18,26),rand(-60,-30));c.userData.v=rand(.6,1.4);g.add(c);W.clouds.push(c);}
  // rain (line segments falling)
  const N=900,pos=new Float32Array(N*6);for(let i=0;i<N;i++){const x=rand(-30,30),y=rand(0,22),z=rand(-6,20);pos.set([x,y,z,x+.05,y-.7,z],i*6);}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(pos,3));W.rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:'#DCEBFA',transparent:true,opacity:.55}));W.rain.visible=false;g.add(W.rain);
  for(let i=0;i<6;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(rand(.6,1.3),20),new THREE.MeshStandardMaterial({color:'#93A8BD',roughness:.1,metalness:.2,transparent:true,opacity:.4}));p.rotation.x=-Math.PI/2;p.position.set(rand(-14,14),.13,LANE_Z+rand(-1.5,1.5));p.visible=false;g.add(p);W.puddles.push(p);}
  buildStand();buildTruck();
  W.ade=makeRig(GLTF.hero,MB.hero,1.75,'y');W.ade.root.position.set(STAND_X,0,-.85);g.add(W.ade.root);lemonHat(W.ade);
  W.helper=makeRig(GLTF.crowd,mat('#22C55E',{roughness:.4}),1.45,'g');W.helper.root.position.set(STAND_X+1.5,0,-.75);W.helper.root.rotation.y=-.25;W.helper.root.visible=false;g.add(W.helper.root);
  buildLook();
}
function house(g,x,z,wall,roof){const h=new THREE.Group();h.position.set(x,0,z);g.add(h);W.home.push(h);
  bx(h,8,5,7,0,2.5,0,mat(wall));const r=new THREE.Mesh(new THREE.ConeGeometry(6.3,3.2,4),mat(roof,{roughness:.6}));r.rotation.y=Math.PI/4;r.position.y=6.6;r.scale.set(1,1,.85);r.castShadow=!LOW;h.add(r);
  bx(h,1.5,2.6,.2,0,1.3,3.55,mat('#7C4A1E'));[-2.5,2.5].forEach(wx=>{bx(h,1.5,1.3,.18,wx,2.9,3.55,mat('#E0F2FE',{emissive:'#BAE6FD',emissiveIntensity:.25,roughness:.2}));bx(h,1.7,.15,.25,wx,2.2,3.6,mat('#FFFFFF'));});
  bx(h,.9,1.6,.9,2.2,6.6,-1,mat('#9A3412'));
  const snow=new THREE.Mesh(new THREE.ConeGeometry(6.4,1.2,4),mat('#F8FAFC',{roughness:.9}));snow.rotation.y=Math.PI/4;snow.position.y=7.85;snow.scale.set(1,1,.85);snow.visible=false;h.add(snow);W.snowCaps.push(snow);
  bx(h,4,.12,1.6,0,2.75,4.35,mat('#FFFFFF'));[-1.8,1.8].forEach(px=>cy(h,.1,.1,2.7,px,1.35,5.05,mat('#FFFFFF'),8));bx(h,4.2,.25,1.8,0,.12,4.4,mat('#D6C6A8'));}
function tree(g,x,z){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);W.trees.push(t);cy(t,.22,.32,2.4,0,1.2,0,mat('#8B5A2B'),8);const m=new THREE.MeshStandardMaterial({color:pick(['#3E9B47','#4CAF50','#2F8F3E']),roughness:.9});m.userData.base=m.color.getHex();W.foliage.push(m);
  [[1.7,0,3.3,0],[1.25,.9,2.8,.3],[1.15,-.8,2.9,-.2]].forEach(([r,px,py,pz])=>{sp(t,r,px,py,pz,m,12);const cap=sp(t,r*.86,px,py+r*.6,pz,mat('#F8FAFC',{roughness:.9}),12);cap.scale.y=.52;cap.visible=false;W.snowCaps.push(cap);});
  for(let k=0;k<7;k++){const b=sp(t,.16,rand(-1.4,1.4),rand(2.6,4.5),rand(-1.2,1.4),mat('#F9A8D4',{roughness:.6}),8);b.visible=false;W.blossoms.push(b);}}
function lemonHat(rig){rig.model.updateMatrixWorld(true);const head=rig.bones.Head;if(!head)return;const hp=new THREE.Vector3();head.getWorldPosition(hp);
  const hat=new THREE.Group();const l=sp(hat,.24,0,0,0,mat('#FACC15',{roughness:.4,emissive:'#F59E0B',emissiveIntensity:.08}),16);l.scale.set(1.25,.9,1);sp(hat,.07,.32,0,0,mat('#FDE047'),8);
  const leaf=sp(hat,.1,-.05,.2,0,mat('#16A34A'),8);leaf.scale.set(1.8,.4,.9);hat.position.set(hp.x,hp.y+.42,hp.z);W.g.add(hat);head.attach(hat);}

function buildStand(){const s=W.stand=new THREE.Group();s.position.set(STAND_X,0,0);W.g.add(s);
  W.standMat=new THREE.MeshStandardMaterial({color:'#C98B50',roughness:.75});const trim=mat('#FFFFFF',{roughness:.6});
  bx(s,4.6,1.3,1.5,0,.75,.95,W.standMat);bx(s,4.9,.14,1.8,0,1.47,.95,mat('#F8E7C9',{roughness:.5}));
  const front=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.05),W.frontMat=new THREE.MeshStandardMaterial({map:signTex([{t:'Bot-Ade',y:.42,s:96,c:'#B45309'},{t:'ICE COLD',y:.8,s:46,c:'#0EA5E9'}],{w:512,h:256,lemon:[.085,.42]}),roughness:.7}));front.position.set(0,.78,1.71);s.add(front);W.items.front=front;
  [[-2.15,.3],[2.15,.3],[-2.15,1.6],[2.15,1.6]].forEach(([x,z])=>bx(s,.16,3.6,.16,x,1.8,z,trim));
  const aw=new THREE.Mesh(new THREE.BoxGeometry(5.2,.1,2.4),new THREE.MeshStandardMaterial({map:stripeTex('#FACC15','#FFFFFF',10),roughness:.8}));aw.position.set(0,3.65,1.2);aw.rotation.x=.22;aw.castShadow=!LOW;s.add(aw);
  for(let i=0;i<10;i++){const sc=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.06,12,1,false,0,Math.PI),mat(i%2?'#FFFFFF':'#FACC15'));sc.rotation.x=Math.PI/2;sc.rotation.z=Math.PI/2;sc.position.set(-2.35+i*.52,3.32,2.37);s.add(sc);}
  const top=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.8),W.topMat=new THREE.MeshBasicMaterial({map:signTex([{t:'Bot-Ade',y:.52,s:150,c:'#FFFFFF'}],{w:512,h:160,bg:'#16A34A',bd:'#FACC15'}),toneMapped:false}));top.position.set(0,4.25,2.0);top.rotation.x=-.15;s.add(top);
  // counter props
  const I=W.items;
  const pit=new THREE.Group();pit.position.set(-1.2,1.54,1.05);s.add(pit);I.pit=pit;cy(pit,.28,.24,.8,0,.4,0,new THREE.MeshStandardMaterial({color:'#E0F2FE',transparent:true,opacity:.35,roughness:.05}),18);
  I.juice=cy(pit,.25,.22,.7,0,.36,0,new THREE.MeshStandardMaterial({color:'#FDE047',roughness:.2,emissive:'#FACC15',emissiveIntensity:.15}),18);I.juiceMax=.7;
  for(let k=0;k<3;k++){const sl=cy(pit,.13,.13,.03,rand(-.08,.08),.55+k*.1,rand(-.08,.08),mat('#FEF08A'),12);sl.rotation.z=1.2;}
  I.cups=new THREE.Group();I.cups.position.set(-.3,1.54,1.2);s.add(I.cups);
  I.lemons=new THREE.Group();I.lemons.position.set(.7,1.54,1.05);s.add(I.lemons);
  const bowl=cy(s,.55,.4,.25,.7,1.66,1.05,mat('#FFFFFF',{roughness:.3}),18);
  I.sugar=new THREE.Group();I.sugar.position.set(1.7,1.54,.75);s.add(I.sugar);bx(I.sugar,.5,.65,.32,0,.33,0,mat('#FFFFFF',{roughness:.9}));
  const sl=new THREE.Mesh(new THREE.PlaneGeometry(.42,.25),new THREE.MeshBasicMaterial({map:signTex([{t:'SUGAR',y:.55,s:70,c:'#DB2777'}],{w:256,h:128,bg:'#FFFFFF',border:false})}));sl.position.set(0,.36,.17);I.sugar.add(sl);
  I.ice=new THREE.Group();I.ice.position.set(1.65,1.54,1.35);s.add(I.ice);cy(I.ice,.32,.26,.4,0,.2,0,mat('#38BDF8',{roughness:.3}),16);I.cubes=new THREE.Group();I.cubes.position.y=.38;I.ice.add(I.cubes);
  I.jar=new THREE.Group();I.jar.position.set(-1.95,1.54,1.45);s.add(I.jar);cy(I.jar,.22,.22,.6,0,.3,0,new THREE.MeshStandardMaterial({color:'#E0F2FE',transparent:true,opacity:.3,roughness:.05}),16);
  I.coins=cy(I.jar,.19,.19,.1,0,.06,0,MB.coin,16);
  // ---- upgrades (hidden until bought) ----
  const U=W.up;
  U.sign=new THREE.Group();U.sign.position.set(-4.2,0,4.6);U.sign.rotation.y=.35;W.g.add(U.sign);
  [-1,1].forEach(k=>{const b=bx(U.sign,1.5,1.9,.08,0,1,k*.32,mat('#FFFFFF'));b.rotation.x=k*.17;});
  const sf=new THREE.Mesh(new THREE.PlaneGeometry(1.35,1.6),new THREE.MeshStandardMaterial({map:signTex([{t:'Bot-Ade',y:.25,s:72,c:'#B45309'},{t:'Fresh',y:.55,s:52,c:'#16A34A'},{t:'Ice cold',y:.78,s:46,c:'#0EA5E9'}],{w:256,h:320,lemon:[.5,.42]})}));sf.position.set(0,1.05,.38);sf.rotation.x=-.17;U.sign.add(sf);
  U.speaker=new THREE.Group();U.speaker.position.set(2.95,0,.2);W.g.add(U.speaker);bx(U.speaker,.9,1.4,.7,0,.7,0,mat('#1F2937',{roughness:.4}));
  [.95,.45].forEach((y,i)=>{const c=cy(U.speaker,i?.25:.17,i?.25:.17,.05,0,y,.36,mat('#9CA3AF',{metalness:.4,roughness:.3}),16);c.rotation.x=Math.PI/2;});
  U.notes=new THREE.Group();U.speaker.add(U.notes);
  U.umbrella=new THREE.Group();U.umbrella.position.set(-3.1,0,2.6);W.g.add(U.umbrella);cy(U.umbrella,.06,.06,3.6,0,1.8,0,mat('#E5E7EB',{metalness:.4}),8);
  const can=new THREE.Mesh(new THREE.ConeGeometry(2.4,.9,16,1,true),new THREE.MeshStandardMaterial({map:stripeTex('#F472B6','#FFFFFF',16),side:THREE.DoubleSide,roughness:.8}));can.position.y=3.75;can.castShadow=!LOW;U.umbrella.add(can);
  U.cooler=new THREE.Group();U.cooler.position.set(2.75,0,1.5);W.g.add(U.cooler);bx(U.cooler,1.3,.8,.85,0,.4,0,mat('#2563EB',{roughness:.4}));bx(U.cooler,1.36,.16,.9,0,.86,0,mat('#FFFFFF'));bx(U.cooler,.5,.08,.12,0,.97,0,mat('#1E3A8A'));
  U.fancy=new THREE.Group();s.add(U.fancy);
  Object.values(U).forEach(o=>o.visible=false);
}
function buildTruck(){const t=W.truck=new THREE.Group();t.position.set(STAND_X,0,.4);t.visible=false;W.g.add(t);
  const body=mat('#FACC15',{roughness:.45});bx(t,7.2,1.25,3,0,1.13,0,body);bx(t,7.2,.5,3,0,3.45,0,body);bx(t,7.2,3.2,.2,0,2.1,-1.4,body);bx(t,1.4,2,3,-2.9,2.5,0,body);bx(t,1.6,2,3,2.8,2.5,0,body);bx(t,7.2,.12,3,0,3.7,0,body);bx(t,4.4,2,.1,-.4,2.5,-1.28,mat('#FEF3C7'));bx(t,4.4,.1,2.8,-.4,1.76,0,mat('#E5E7EB'));bx(t,2.2,2.3,2.8,4.6,1.65,0,mat('#FDE047',{roughness:.45}));
  bx(t,1.8,1.1,2.9,4.9,2.4,0,mat('#BAE6FD',{roughness:.1,metalness:.2,emissive:'#7DD3FC',emissiveIntensity:.1}));
  
  const aw=new THREE.Mesh(new THREE.BoxGeometry(4.8,.08,1.3),new THREE.MeshStandardMaterial({map:stripeTex('#16A34A','#FFFFFF',10)}));aw.position.set(-.4,3.4,2.05);aw.rotation.x=.3;t.add(aw);
  const lbl=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.66),new THREE.MeshBasicMaterial({map:signTex([{t:'Bot-Ade Truck',y:.55,s:96,c:'#B45309'}],{w:640,h:120,bg:'#FFFBEB'}),toneMapped:false}));lbl.position.set(-.3,1.3,1.53);t.add(lbl);
  [[-2.85,1.52],[-2.85,-1.52],[3.95,1.52],[3.95,-1.52]].forEach(([x,z])=>{const w=cy(t,.55,.55,.4,x,.55,z,mat('#111827'),18);w.rotation.x=Math.PI/2;cy(t,.25,.25,.42,x,.55,z,mat('#D1D5DB',{metalness:.5}),12).rotation.x=Math.PI/2;});
  const big=sp(t,1,-.4,4.55,0,mat('#FACC15',{emissive:'#F59E0B',emissiveIntensity:.15,roughness:.35}),20);big.scale.set(1.5,1,1);sp(t,.45,-.4,5.4,.1,mat('#16A34A'),10).scale.set(1.6,.4,.8);
  bx(t,4.6,.12,.9,-.4,1.75,1.95,mat('#F8E7C9'));}

/* ---- keep the counter props in step with the inventory ---- */
function refreshStand(){const I=W.items,inv=S.inv;
  const cups=Math.min(inv.cup,30);I.cups.clear();const cm=S.up.fancy?mat('#F472B6',{roughness:.5}):mat('#FFFFFF',{roughness:.5});
  for(let i=0;i<Math.ceil(cups/5);i++){const st=Math.min(5,cups-i*5);for(let k=0;k<st;k++)cy(I.cups,.11,.08,.1,(i%3)*.26-.26,.05+k*.07,Math.floor(i/3)*.24,cm,12);}
  I.lemons.clear();const lm=S.product==='cocoa'?mat('#5B3A1E',{roughness:.6}):mat('#FACC15',{roughness:.45});for(let i=0;i<Math.min(inv.lemon,14);i++){const a=i*2.4,r=i<6?.18:.32,l=sp(I.lemons,.1,Math.cos(a)*r*.9,.2+(i>=6?.12:0),Math.sin(a)*r*.6,lm,10);l.scale.set(1.25,.9,.9);}
  I.sugar.visible=inv.sugar>0;I.sugar.scale.y=clamp(inv.sugar/20,.35,1.2);
  I.cubes.clear();const im=new THREE.MeshStandardMaterial({color:'#F0F9FF',roughness:.1,transparent:true,opacity:.85});for(let i=0;i<Math.min(inv.ice,12);i++)bx(I.cubes,.1,.1,.1,rand(-.16,.16),i*.012,rand(-.16,.16),im,false);
  const c=clamp(S.cash/S.goalCost,0,1);I.coins.scale.y=.4+c*5;I.coins.position.y=.03+c*.25;
  W.standMat.color.set((PAINTS.find(p=>p.id===S.paint)||PAINTS[0]).col);
  ['sign','speaker','umbrella','cooler'].forEach(k=>W.up[k].visible=!!S.up[k]&&!S.truck);W.helper.root.visible=!!S.up.helper;
  W.stand.visible=!S.truck;W.truck.visible=!!S.truck;
  if(S.truck){W.ade.root.position.set(STAND_X-1,1.0,.8);W.helper.root.position.set(STAND_X+.7,1.0,.6);}else{W.ade.root.position.set(STAND_X,0,-.85);W.helper.root.position.set(STAND_X+1.5,0,-.75);}
  setJuice(cupsAvail());}
function setJuice(n){W.items.juice.material.color.set(PROD().liquid);W.items.juice.material.emissive.set(PROD().liquid);const f=clamp(n/20,0,1);W.items.juice.scale.y=Math.max(.02,f);W.items.juice.position.y=.36*f+.02;}

/* ---- weather looks ---- */
function applyWeather(k){LOOK.weather=k;
  W.rain.visible=k==='rainy';SEAFX.kind='?';W.puddles.forEach(p=>p.visible=k==='rainy');
  W.clouds.forEach((c,i)=>{c.visible=k==='rainy'||k==='cloudy'||k==='snowy'||k==='chilly'||i<3;c.children.forEach(m=>m.material=mat(k==='rainy'?'#9CA3AF':'#FFFFFF',{roughness:1,emissive:k==='rainy'?'#6B7280':'#FFFFFF',emissiveIntensity:.15}));c.position.y=k==='rainy'?14:rand(18,26);});
  if(LOOK.sky)setTOD(LOOK.f);}

/* ---- customers ---- */
let CID=0;
function spawnCustomer(o){const col=pick(CUST_COLS),ty=CTYPES[o.type]||CTYPES.regular;const r=makeRig(GLTF.crowd,mat(o.type==='critic'?'#1F2937':col,{roughness:.4}),rand(ty.size[0],ty.size[1]),pick(['g','b','p','y']));
  const dir=o.dir||(Math.random()<.5?1:-1);const z=LANE_Z+rand(-.9,.9);r.root.position.set(-dir*28,0,z);r.root.rotation.y=dir>0?Math.PI/2:-Math.PI/2;W.g.add(r.root);
  if(S&&S.weather==='rainy'&&Math.random()<.7){const u=new THREE.Group();cy(u,.03,.03,1.4,0,1.2,0,mat('#374151'),6);const c=new THREE.Mesh(new THREE.ConeGeometry(.9,.45,10,1,true),mat(pick(['#EF4444','#3B82F6','#F59E0B','#10B981']),{side:THREE.DoubleSide}));c.position.y=1.95;u.add(c);u.scale.setScalar(1/r.root.scale.x);u.position.x=.35/r.root.scale.x;r.root.add(u);}
  if(o.crew)hardHat(r);else dressUp(r,o.type);
  const c=Object.assign({id:++CID,r,dir,z,state:'walk',speed:rand(ty.speed[0],ty.speed[1]),t:0,name:pick(CUST_NAMES)},o);rigPlay(r,r.acts.Walk?'Walk':'Idle');W.custs.push(c);return c;}
function walkTo(c,target,dt){const p=c.r.root.position,dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);if(d<.06)return true;const s=Math.min(d,c.speed*dt);p.x+=dx/d*s;p.z+=dz/d*s;
  const want=Math.atan2(dx,dz);let diff=want-c.r.root.rotation.y;diff=Math.atan2(Math.sin(diff),Math.cos(diff));c.r.root.rotation.y+=diff*Math.min(1,dt*10);
  if(!c.r.acts.Walk)c.r.model.position.y=Math.abs(Math.sin(W.t*9+c.id))*.05/c.r.root.scale.y;return false;}
function faceTo(c,x,z,dt){const p=c.r.root.position;const want=Math.atan2(x-p.x,z-p.z);let diff=want-c.r.root.rotation.y;diff=Math.atan2(Math.sin(diff),Math.cos(diff));c.r.root.rotation.y+=diff*Math.min(1,dt*8);}
function removeCustomer(c){W.g.remove(c.r.root);W.custs.splice(W.custs.indexOf(c),1);}
function giveCup(c,rusty){const g=new THREE.Group();const s=1/c.r.root.scale.x;cy(g,.11,.08,.22,0,0,0,rusty?mat('#A16207'):S.up.fancy?mat('#F472B6'):mat('#FFFFFF'),10);cy(g,.1,.1,.02,0,.11,0,mat(PROD().liquid,{emissive:PROD().liquid,emissiveIntensity:.2}),10);c.cup=g;
  if(S.up.fancy){const st=cy(g,.015,.015,.35,.04,.25,0,mat('#22C55E'),6);st.rotation.z=.25;}g.scale.setScalar(s);g.position.set(.32*s,.95*s,.25*s);g.userData.base=g.position.clone();g.userData.s=s;c.r.root.add(g);c.sipT=rand(.8,2);}
