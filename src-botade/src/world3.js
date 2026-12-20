/* =====================================================================
   BOT-ADE 3.0 · world extras: outfits, sipping, lemon squeezing,
   Rusty's stand, the four places, the four seasons, sticker toasts.
   ===================================================================== */
const RIVAL_X=-6.9, RIVAL_Z=5.6;

/* ---------- outfits: customer type + season + weather ---------- */
function acc(r,build,body){const s=(r.h||1.4)/1.4/r.root.scale.x,g=new THREE.Group();build(g);g.scale.setScalar(s);r.root.add(g);
  const hd=r.bones.Head;if(hd&&!body){r.root.updateMatrixWorld(true);hd.attach(g);}return g;}
function dressUp(r,type){const ty=CTYPES[type]||CTYPES.regular,winter=S&&S.season==='winter',hot=S&&S.weather==='hot';
  const H=1.42;
  if(ty.acc==='cap')acc(r,g=>{const c=pick(['#EF4444','#3B82F6','#22C55E','#F59E0B']);const d=sp(g,.33,0,H,0,mat(c),12);d.scale.set(1,.5,1);const b=bx(g,.36,.04,.32,0,H-.02,.3,mat(c));});
  if(ty.acc==='band')acc(r,g=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.34,.05,6,18),mat('#F472B6'));t.rotation.x=Math.PI/2;t.position.y=H-.12;g.add(t);});
  if(ty.acc==='glasses')acc(r,g=>{[-.12,.12].forEach(x=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.08,.015,6,14),mat('#1F2937',{metalness:.5}));t.position.set(x,H-.35,.34);g.add(t);});const hat=cy(g,.32,.32,.05,0,H,0,mat('#6B7280'),14);cy(g,.2,.22,.18,0,H+.1,0,mat('#6B7280'),14);});
  if(ty.acc==='beret')acc(r,g=>{const b=sp(g,.34,.05,H+.02,0,mat('#7F1D1D'),14);b.scale.set(1.1,.35,1.1);const m=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,6,14),mat('#FACC15',{metalness:.7}));m.position.set(.13,H-.36,.35);g.add(m);});
  if(winter&&type!=='critic')acc(r,g=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.3,.09,8,18),mat(pick(['#DC2626','#2563EB','#16A34A','#9333EA'])));t.rotation.x=Math.PI/2;t.position.y=.62;g.add(t);
    if(!ty.acc){const b=sp(g,.34,0,H,0,mat(pick(['#F97316','#E11D48','#0EA5E9'])),12);b.scale.set(1,.65,1);sp(g,.1,0,H+.25,0,mat('#FFFFFF'),8);}});
  if(hot&&!ty.acc&&Math.random()<.6)acc(r,g=>{[-.13,.13].forEach(x=>{const l=bx(g,.2,.11,.03,x,H-.36,.35,mat('#111827',{roughness:.1,metalness:.6}),false);});});
  if(type==='kid'&&Math.random()<.7)acc(r,g=>{bx(g,.42,.5,.22,0,.85,-.36,mat(pick(['#F59E0B','#8B5CF6','#06B6D4'])));},true);}
function sipTick(c,dt){if(!c.cup)return;c.sipT-=dt;const u=c.cup.userData;if(c.sipT<0){c.sipT=rand(1.6,3);c.sipA=.7;}
  if(c.sipA>0){c.sipA-=dt;const k=Math.sin(clamp(1-c.sipA/.7,0,1)*Math.PI);c.cup.position.set(u.base.x-k*.2*u.s,u.base.y+k*.55*u.s,u.base.z+k*.1*u.s);c.cup.rotation.x=-k*.8;}}
function squeezeFx(){const p=W.ade.root.position;burst(p.x+.35,p.y+1.25,p.z+.55,{n:6,color:PROD().liquid,up:1.2,spread:.5,size:.07,life:.4});
  if(S&&S.product==='cocoa')burst(-1.2,2.4,1.05,{n:4,color:'#FFFFFF',up:.6,g:-1,spread:.2,size:.18,life:1.2});}

/* ---------- Rusty's stand down the block ---------- */
let RUSTY=null;
function buildRival(){const g=RUSTY=new THREE.Group();g.position.set(RIVAL_X,0,RIVAL_Z);g.rotation.y=.4;W.g.add(g);
  const wood=mat('#8C6B4F',{roughness:.9});bx(g,2.8,1.1,1.1,0,.6,0,wood);bx(g,3,.1,1.3,0,1.2,0,mat('#A1887F'));
  [[-1.3,-.45],[1.3,-.45],[-1.3,.45],[1.3,.45]].forEach(([x,z])=>bx(g,.1,2.6,.1,x,1.3,z,wood));
  const aw=new THREE.Mesh(new THREE.BoxGeometry(3.2,.08,1.6),new THREE.MeshStandardMaterial({map:stripeTex('#B91C1C','#9CA3AF',8),roughness:.9}));aw.position.set(0,2.62,.1);aw.rotation.x=.3;g.add(aw);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.7),new THREE.MeshStandardMaterial({map:signTex([{t:"Rusty's",y:.55,s:96,c:'#9A3412'}],{w:512,h:150,bg:'#E7D7C1',bd:'#7C2D12'}),roughness:.9}));sign.position.set(0,.65,.56);g.add(sign);
  RUSTY.priceTex=canvasTex(256,160,()=>{});const pb=new THREE.Mesh(new THREE.PlaneGeometry(.9,.56),new THREE.MeshStandardMaterial({map:RUSTY.priceTex,roughness:.9}));pb.position.set(1.9,.9,.6);pb.rotation.y=-.3;g.add(pb);cy(g,.04,.04,.9,1.9,.45,.58,wood,6);
  W.rusty=makeRig(GLTF.crowd,mat('#9A3412',{roughness:.5}),1.4,'p');W.rusty.root.position.set(RIVAL_X-.33,0,RIVAL_Z-.78);W.rusty.root.rotation.y=.4;W.g.add(W.rusty.root);
  g.visible=false;W.rusty.root.visible=false;}
function refreshRival(){if(!RUSTY||!S)return;const on=rivalOn();RUSTY.visible=on;W.rusty.root.visible=on;if(!on)return;
  const c=RUSTY.priceTex.image,x=c.getContext('2d');x.fillStyle='#2B2B2B';x.fillRect(0,0,256,160);x.fillStyle='#FDBA74';x.font='700 34px Fredoka,sans-serif';x.textAlign='center';x.fillText('ONLY',128,48);x.fillStyle='#FFFFFF';x.font='700 66px Fredoka,sans-serif';x.fillText(money(S.rivalPrice),128,118);RUSTY.priceTex.needsUpdate=true;}

/* ---------- places: swap the backdrop ---------- */
const PLACESETS={};let CURPLACE='home';
function buildPlaces(){const g=W.g;
  // City Park: playground, fountain, extra trees, picnic tables
  const pk=PLACESETS.park=new THREE.Group();g.add(pk);
  [[-20,-10],[-14,-14],[-6,-11],[12,-12],[19,-9],[26,-13],[-27,-12]].forEach(([x,z])=>tree(pk,x,z));
  const sl=new THREE.Group();sl.position.set(-14,0,-4);pk.add(sl);bx(sl,1.2,2.6,1.2,0,1.3,0,mat('#EF4444'));const ramp=bx(sl,1,.12,4,0,1.2,2.2,mat('#FACC15',{roughness:.3}));ramp.rotation.x=.55;for(let i=0;i<5;i++)bx(sl,.9,.08,.12,0,.4+i*.5,-.7,mat('#3B82F6'));
  const sw=new THREE.Group();sw.position.set(14,0,-4);pk.add(sw);[-2,2].forEach(x=>{const a=bx(sw,.14,3.4,.14,x,1.6,-.6,mat('#3B82F6'));a.rotation.x=.2;const b=bx(sw,.14,3.4,.14,x,1.6,.6,mat('#3B82F6'));b.rotation.x=-.2;});bx(sw,4.2,.14,.14,0,3.2,0,mat('#3B82F6'));
  [-1,1].forEach(x=>{bx(sw,.04,2.2,.04,x-.25,2.1,0,mat('#9CA3AF'),false);bx(sw,.04,2.2,.04,x+.25,2.1,0,mat('#9CA3AF'),false);bx(sw,.7,.08,.35,x,1,0,mat('#F97316'));});
  const ft=new THREE.Group();ft.position.set(0,0,-8);pk.add(ft);cy(ft,2.2,2.4,.6,0,.3,0,mat('#CBD5E1'),24);cy(ft,1.9,1.9,.5,0,.4,0,new THREE.MeshStandardMaterial({color:'#38BDF8',roughness:.1,metalness:.3}),24);cy(ft,.3,.45,1.6,0,1,0,mat('#CBD5E1'),12);cy(ft,.8,.6,.25,0,1.85,0,mat('#CBD5E1'),16);
  PLACESETS.park.fountain=ft;
  [[-6,-2],[6,-2]].forEach(([x,z])=>{const t=new THREE.Group();t.position.set(x,0,z);pk.add(t);bx(t,2.2,.12,1,0,.85,0,mat('#B45309'));[-.8,.8].forEach(px=>bx(t,.12,.85,.9,px,.42,0,mat('#92400E')));bx(t,2.2,.08,.35,0,.5,.8,mat('#B45309'));bx(t,2.2,.08,.35,0,.5,-.8,mat('#B45309'));});
  // Sunny Beach: sand, ocean, palms, umbrellas, lifeguard tower
  const bc=PLACESETS.beach=new THREE.Group();g.add(bc);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(260,120),new THREE.MeshStandardMaterial({color:'#0EA5E9',roughness:.15,metalness:.35}));sea.rotation.x=-Math.PI/2;sea.position.set(0,.05,-70);bc.add(sea);PLACESETS.beach.sea=sea;
  for(let i=0;i<6;i++){const f=bx(bc,rand(10,24),.04,.5,rand(-40,40),.08,-12-i*2.5,mat('#F0F9FF',{roughness:.4}),false);f.userData.v=rand(.3,.8);}
  [[-16,-3],[-8,-6],[10,-5],[18,-2],[26,-6],[-25,-5]].forEach(([x,z])=>{const p=new THREE.Group();p.position.set(x,0,z);bc.add(p);for(let k=0;k<6;k++){const s=cy(p,.22-k*.02,.25-k*.02,.9,Math.sin(k*.35)*k*.18,.45+k*.85,0,mat('#A16207'),8);s.rotation.z=-.12*k;}
    for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.ConeGeometry(.35,2.6,4),mat('#16A34A',{roughness:.7}));l.position.set(1.0,5.2,0);l.rotation.set(0,k*1.05,1.9);const pivot=new THREE.Group();pivot.position.set(1,5.3,0);pivot.rotation.y=k*1.05;l.position.set(1.2,-.3,0);l.rotation.set(0,0,-1.25);pivot.add(l);p.add(pivot);}});
  [[-5,0,'#F472B6'],[7,-.5,'#60A5FA'],[-12,1,'#FACC15'],[14,1.5,'#34D399']].forEach(([x,z,c])=>{const u=new THREE.Group();u.position.set(x,0,z);bc.add(u);cy(u,.05,.05,2.6,0,1.3,0,mat('#E5E7EB'),6);const cn=new THREE.Mesh(new THREE.ConeGeometry(1.5,.6,12,1,true),new THREE.MeshStandardMaterial({map:stripeTex(c,'#FFFFFF',12),side:THREE.DoubleSide}));cn.position.y=2.6;u.add(cn);bx(u,1,.04,2,.9,.06,.6,mat(c,{roughness:.9}),false);});
  const lt=new THREE.Group();lt.position.set(22,0,-9);bc.add(lt);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>bx(lt,.18,3.4,.18,x,1.7,z,mat('#F8FAFC')));bx(lt,2.6,1.4,2.6,0,4,0,mat('#EF4444'));const lr=new THREE.Mesh(new THREE.ConeGeometry(2,1,4),mat('#F8FAFC'));lr.position.y=5.2;lr.rotation.y=Math.PI/4;lt.add(lr);
  PLACESETS.sand=new THREE.MeshStandardMaterial({map:noiseTex('#EED9A8',['#E2C98E','#F5E6C0','#D9BE85','#FFF1D0'],7000,[40,20]),roughness:1});
  // Ballpark: bleachers, crowd, scoreboard, light towers
  const bp=PLACESETS.ball=new THREE.Group();g.add(bp);
  for(let r=0;r<8;r++){bx(bp,70,1,2.2,0,.5+r*1,-16-r*2.2,mat('#94A3B8',{roughness:.8}),false);bx(bp,70,.25,.5,0,1.1+r*1,-15.2-r*2.2,mat(r%2?'#2563EB':'#3B82F6',{roughness:.5}),false);}
  bx(bp,72,10,.8,0,5,-34,mat('#14532D'));
  const crowd=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshStandardMaterial({roughness:.6}),LOW?300:900);const M=new THREE.Matrix4(),c=new THREE.Color();
  for(let i=0;i<crowd.count;i++){const r=ri(0,7);M.makeTranslation(rand(-33,33),1.45+r,-16-r*2.2);crowd.setMatrixAt(i,M);crowd.setColorAt(i,c.set(pick(['#F97316','#3B82F6','#22C55E','#A855F7','#EF4444','#FACC15','#F8FAFC','#EC4899'])));}
  bp.add(crowd);PLACESETS.ball.crowd=crowd;
  const sbT=canvasTex(512,256,(x,w,h)=>{x.fillStyle='#0B1220';x.fillRect(0,0,w,h);x.fillStyle='#FDE68A';x.font='700 44px Fredoka,sans-serif';x.textAlign='center';x.fillText('BOT CITY BOLTS',w/2,58);x.fillStyle='#FFFFFF';x.font='700 90px Fredoka,sans-serif';x.fillText('3 – 2',w/2,170);x.font='500 30px Fredoka,sans-serif';x.fillStyle='#86EFAC';x.fillText('7th inning · grab a Bot-Ade!',w/2,226);});
  const sb=new THREE.Mesh(new THREE.PlaneGeometry(16,8),new THREE.MeshBasicMaterial({map:sbT,toneMapped:false}));sb.position.set(0,16,-33.5);bp.add(sb);bx(bp,16.8,8.8,.5,0,16,-33.8,mat('#111827'));[-6,6].forEach(x=>bx(bp,.6,12,.6,x,6,-33.8,mat('#374151')));
  [[-30,-20],[30,-20]].forEach(([x,z])=>{bx(bp,.5,22,.5,x,11,z,mat('#9CA3AF',{metalness:.5}));const panel=bx(bp,5,2.5,.4,x,22,z,new THREE.MeshStandardMaterial({color:'#FFFDF0',emissive:'#FFF7D6',emissiveIntensity:1.4}));LOOK.bulbs.push(panel);});
  for(let i=0;i<8;i++){const b=new THREE.Mesh(new THREE.PlaneGeometry(4,1.6),new THREE.MeshStandardMaterial({color:pick(['#EF4444','#FACC15','#22C55E','#3B82F6']),side:THREE.DoubleSide}));b.position.set(-31+i*9,9.8,-33.3);bp.add(b);}
  Object.values(PLACESETS).forEach(o=>{if(o.isGroup)o.visible=false;});}
function setPlace(id){if(!PLACESETS.park)return;CURPLACE=id;const home=id==='home',beach=id==='beach';
  W.home.forEach(h=>h.visible=home);W.fence.visible=home;PLACESETS.park.visible=id==='park';PLACESETS.beach.visible=beach;PLACESETS.ball.visible=id==='ball';
  if(PLACESETS.ball.crowd)PLACESETS.ball.crowd.visible=id==='ball'&&S&&gameDay();
  LOOK.hills.forEach(h=>h.visible=!beach);if(LOOK.skyline)LOOK.skyline.visible=!beach;
  if(W.lawn)W.lawn.material=beach?PLACESETS.sand:(LOOK.groundMat||W.lawn.material);if(LOOK.tufts)LOOK.tufts.visible=!beach&&!(S&&S.season==='winter');if(LOOK.flowers)LOOK.flowers.visible=!beach&&S&&(S.season==='summer'||S.season==='spring');
  W.trees.forEach(t=>{if(t.parent===W.g)t.visible=!beach;});refreshRival();}

/* ---------- seasons ---------- */
const SEAFX={pts:null,N:500,kind:''};
function buildSeasonFX(){const g=new THREE.BufferGeometry(),pos=new Float32Array(SEAFX.N*3),col=new Float32Array(SEAFX.N*3),sz=new Float32Array(SEAFX.N);
  for(let i=0;i<SEAFX.N;i++){pos.set([rand(-26,26),rand(0,18),rand(-14,18)],i*3);}g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('size',new THREE.BufferAttribute(sz,1));
  SEAFX.pts=new THREE.Points(g,FX.mesh.material.clone());SEAFX.pts.frustumCulled=false;SEAFX.pts.visible=false;scene.add(SEAFX.pts);SEAFX.ph=Array.from({length:SEAFX.N},()=>rand(0,6.28));}
function seasonFxKind(){if(!S)return '';if(S.season==='winter'&&(S.weather==='snowy'||S.weather==='cold'))return 'snow';if(S.season==='fall')return 'leaves';if(S.season==='spring')return 'petals';return '';}
function tickSeason(dt,t){const k=seasonFxKind();if(k!==SEAFX.kind){SEAFX.kind=k;SEAFX.pts.visible=!!k;const cols={snow:['#FFFFFF'],leaves:['#EA580C','#F59E0B','#DC2626','#CA8A04'],petals:['#F9A8D4','#FBCFE8','#FFFFFF']}[k]||['#FFFFFF'];
    const c=SEAFX.pts.geometry.attributes.color.array,s=SEAFX.pts.geometry.attributes.size.array,cc=new THREE.Color();for(let i=0;i<SEAFX.N;i++){cc.set(pick(cols));c.set([cc.r,cc.g,cc.b],i*3);s[i]=k==='snow'?rand(.08,.16):k==='leaves'?rand(.12,.2):rand(.07,.12);}
    SEAFX.pts.geometry.attributes.color.needsUpdate=SEAFX.pts.geometry.attributes.size.needsUpdate=true;}
  if(!k)return;const a=SEAFX.pts.geometry.attributes.position.array,fall=k==='snow'?1.6:k==='leaves'?1.1:.8,n=k==='leaves'?.35:SEAFX.N;
  for(let i=0;i<SEAFX.N;i++){const j=i*3;if(i>=n){a[j+1]=-5;continue;}a[j+1]-=fall*dt;a[j]+=Math.sin(t*1.3+SEAFX.ph[i])*dt*(k==='snow'?.4:1.1);a[j+2]+=Math.cos(t*.9+SEAFX.ph[i])*dt*.3;if(a[j+1]<0){a[j]=rand(-26,26);a[j+1]=rand(14,18);a[j+2]=rand(-14,18);}}
  SEAFX.pts.geometry.attributes.position.needsUpdate=true;}
function applySeason(se){if(!LOOK.groundMat)return;const fallC=['#EA580C','#F59E0B','#DC2626','#CA8A04','#B45309'];
  W.foliage.forEach(m=>{m.visible=true;if(se==='fall')m.color.set(pick(fallC));else if(se==='winter')m.color.set('#2E6A3E');else m.color.setHex(m.userData.base);});
  W.snowCaps.forEach(s=>s.visible=se==='winter');W.blossoms.forEach(b=>b.visible=se==='spring');
  LOOK.groundMat.color.set(se==='fall'?'#D9C27A':se==='winter'?'#FFFFFF':'#FFFFFF');LOOK.groundMat.map=se==='winter'?LOOK.snowTex:LOOK.grassTex;LOOK.groundMat.needsUpdate=true;
  if(LOOK.tufts){LOOK.tufts.visible=se!=='winter'&&CURPLACE!=='beach';LOOK.tufts.material.color.set(se==='fall'?'#C9A24A':'#FFFFFF');}if(LOOK.flowers)LOOK.flowers.visible=(se==='summer'||se==='spring')&&CURPLACE!=='beach';
  const cocoa=PRODUCTS[SEASONS[se].product]===PRODUCTS.cocoa;if(W.frontMat){W.frontMat.map=cocoa?LOOK.cocoaFront:LOOK.lemonFront;W.frontMat.needsUpdate=true;W.topMat.map=cocoa?LOOK.cocoaTop:LOOK.lemonTop;W.topMat.needsUpdate=true;}
  if(W.scarf)W.scarf.visible=se==='winter';LOOK.menuPrice=-1;}
function prepSeasonArt(){LOOK.lemonFront=W.frontMat.map;LOOK.lemonTop=W.topMat.map;
  LOOK.cocoaFront=signTex([{t:'Bot-Cocoa',y:.42,s:92,c:'#7C2D12'},{t:'HOT & COZY',y:.8,s:44,c:'#DC2626'}],{w:512,h:256,bg:'#FFF7ED',bd:'#7C2D12'});
  LOOK.cocoaTop=signTex([{t:'Bot-Cocoa',y:.55,s:104,c:'#FFFFFF'}],{w:512,h:160,bg:'#7C2D12',bd:'#FDBA74'});
  LOOK.snowTex=noiseTex('#F4F8FC',['#E2E8F0','#FFFFFF','#DBEAFE','#F1F5F9'],4000,[40,20]);
  const head=W.ade.bones.Head;if(head){const hp=new THREE.Vector3();head.getWorldPosition(hp);const sc=new THREE.Mesh(new THREE.TorusGeometry(.33,.09,8,20),mat('#DC2626'));sc.rotation.x=Math.PI/2;sc.position.set(hp.x,hp.y-.45,hp.z);W.g.add(sc);head.attach(sc);sc.visible=false;W.scarf=sc;}}

/* ---------- sticker toast ---------- */
function toastSticker(st){const el=document.createElement('div');el.className='stoast';el.innerHTML=`<span class="se">${st[2]}</span><span><small>Sticker unlocked!</small><b>${esc(st[1])}</b></span>`;$('#toasts').appendChild(el);sfx('good');
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),500);},2800);}
