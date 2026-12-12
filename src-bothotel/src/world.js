/* =====================================================================
   BOTHOTEL · world. A bright hotel on a Bot City street, seen like a
   dollhouse: lobby + desk up front, a corridor of guest rooms you can
   look into, a pool courtyard, and a north wing of suites, spa and a
   ballroom. Rusty's Budget Inn is next door, stealing travelers.
   ===================================================================== */
const W={g:null,slots:[],spots:[],people:[],guests:{},staff:{},swim:[],rusty:null};
const HALL={x0:-20,x1:20,z0:-21,z1:15};
const WING={x0:-20,x1:20,z0:-40,z1:-21,doors:[-.5],dw:3.4};
const inWingDoor=x=>WING.doors.some(d=>Math.abs(x-d)<WING.dw/2);
const DESK=V(8,0,9.5),DOOR=V(0,0,HALL.z1),RUSTY_DOOR=V(30,0,15.6);
const GOLD='#F59E0B';
function hallCenter(){return V(0,0,-3);}
function hallBounds(){return HALL;}
function walkClamp(p){p.x=clamp(p.x,-19.2,19.2);p.z=clamp(p.z,WING.z0+.8,26);
  if(p.z>HALL.z1-.7&&p.z<HALL.z1+.7&&Math.abs(p.x)>2.8)p.z=p.z>HALL.z1?HALL.z1+.7:HALL.z1-.7;
  if(p.z>HALL.z0-.7&&p.z<HALL.z0+.7&&!inWingDoor(p.x))p.z=p.z>HALL.z0?HALL.z0+.7:HALL.z0-.7;}
function solid(x0,z0,x1,z1){COLL.push({x0,z0,x1,z1});}
const fnt=(px,w)=>`${w||700} ${px}px 'Barlow Condensed','Arial Narrow',sans-serif`;
function neonSign(text,col,w,h){const c=document.createElement('canvas');c.width=1024;c.height=200;const g=c.getContext('2d');g.font="800 140px 'Barlow Condensed',sans-serif";g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=30;g.fillStyle='#FFF7ED';g.fillText(text,512,104);g.fillText(text,512,104);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));}
const glowM=c=>mat(c,{emissive:c,emissiveIntensity:1.4});

function buildWorld(){const g=new THREE.Group();scene.add(g);W.g=g;scene.background=new THREE.Color('#9CC3E6');scene.fog=new THREE.Fog('#B7D3EC',70,220);const H=HALL;
  /* street, sidewalk, road */
  const side=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#BDB6AA';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,55,50,.25)';c.lineWidth=3;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.stroke();c.beginPath();c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke();}},[24,3]);
  const sw=new THREE.Mesh(new THREE.PlaneGeometry(120,12),new THREE.MeshStandardMaterial({map:side,roughness:.85}));sw.rotation.x=-Math.PI/2;sw.position.set(0,0,21);sw.receiveShadow=true;g.add(sw);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(200,12),mat('#2B2F36',{roughness:.9}));road.rotation.x=-Math.PI/2;road.position.set(0,-.01,33);g.add(road);for(let x=-90;x<90;x+=8)bx(g,4,.02,.25,x,0,33,mat('#F8FAFC'),false);
  const far=new THREE.Mesh(new THREE.PlaneGeometry(400,400),mat('#7A8B6E'));far.rotation.x=-Math.PI/2;far.position.y=-.05;g.add(far);
  /* front drive: a little porte-cochère with a red carpet and a taxi */
  const carpet=new THREE.Mesh(new THREE.PlaneGeometry(3.4,6),mat('#9F1239',{roughness:.9}));carpet.rotation.x=-Math.PI/2;carpet.position.set(0,.02,18.2);g.add(carpet);
  [-2.4,2.4].forEach(x=>{cy(g,.16,4.4,x,0,19.8,mat('#E5E7EB',{metalness:.3}));[17.3,19.8].forEach(z=>{cy(g,.2,.8,x+(x<0?-.9:.9),0,z,mat('#8C5A2B'));sp(g,.55,x+(x<0?-.9:.9),1.2,z,mat('#2F7D3A',{roughness:.9}));});});
  bx(g,6.4,.3,4.6,0,4.4,18.2,mat('#111827'));const awn=signMesh([{t:'WELCOME',size:56,color:'#FDE68A',weight:800}],3.6,.5,{bg:'#111827',w:560,h:84});awn.position.set(0,4.2,20.52);g.add(awn);
  const taxi=new THREE.Group();taxi.position.set(-9,0,27.5);g.add(taxi);bx(taxi,4.2,.9,1.9,0,.35,0,mat('#FACC15',{roughness:.35}));bx(taxi,2.4,.75,1.8,-.2,1.25,0,mat('#FACC15',{roughness:.35}));bx(taxi,2.3,.6,1.82,-.2,1.3,0,mat('#1E293B',{roughness:.1,metalness:.4}));
  [[-1.4,.95],[1.4,.95],[-1.4,-.95],[1.4,-.95]].forEach(([x,z])=>{const wl=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.3,16),mat('#111827'));wl.rotation.x=Math.PI/2;wl.position.set(x,.42,z);taxi.add(wl);});
  const ts=signMesh([{t:'TAXI',size:48,color:'#111',weight:800}],.8,.24,{bg:'#FDE68A',w:240,h:72});ts.position.set(-.2,1.75,0);ts.rotation.y=Math.PI/2;taxi.add(ts);
  /* neighbors: Rusty's Budget Inn steals price shoppers */
  [[-32,'BOT DINER','#DC2626','#D9C2A7'],[-52,'BOT BANK','#16A34A','#C9D3DC'],[52,'BOTU','#7C3AED','#E5D3B3']].forEach(([x,n,c,wall])=>{bx(g,18,12,34,x,0,-2,mat(wall,{roughness:.8}),false);const s=signMesh([{t:n,size:56,color:'#fff',weight:800}],5,.8,{bg:c,w:640,h:104});s.position.set(x,6,15.05);g.add(s);solid(x-9,-19,x+9,15);});
  buildRusty(g);
  /* hall shell */
  const wallT=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#F3EADB';c.fillRect(0,0,w,h);c.fillStyle='rgba(180,140,90,.12)';for(let x=0;x<w;x+=32)c.fillRect(x,0,14,h);},[1,1]);
  const wm=(w,h)=>{const t=wallT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/4,h/4);return new THREE.MeshStandardMaterial({map:t,roughness:.85});};const wallH=7;
  [[-10.6,18.8],[10.6,18.8]].forEach(([cx,ww])=>{const m=new THREE.Mesh(BOX,wm(ww,wallH));m.scale.set(ww,wallH,.5);m.position.set(cx,wallH/2,H.z0);g.add(m);});
  WING.doors.forEach(d=>{const lh=wallH-3.2;const m=new THREE.Mesh(BOX,wm(WING.dw,lh));m.scale.set(WING.dw,lh,.5);m.position.set(d,3.2+lh/2,H.z0);g.add(m);
    const s=signMesh([{t:'SUITES · SPA · BALLROOM',size:40,color:'#fff',weight:800}],3.6,.42,{bg:GOLD,w:640,h:76});s.position.set(d,3.5,H.z0+.3);g.add(s);});
  buildWing(g,wm,wallH);
  [H.x0,H.x1].forEach(x=>{const m=new THREE.Mesh(BOX,wm(36,wallH));m.scale.set(.5,wallH,36);m.position.set(x,wallH/2,(H.z0+H.z1)/2);g.add(m);});
  [[0,H.z0+.27,0,40],[H.x0+.27,-3,Math.PI/2,36],[H.x1-.27,-3,-Math.PI/2,36]].forEach(([x,z,ry,w])=>{const s=new THREE.Mesh(new THREE.PlaneGeometry(w,.18),mat(GOLD,{emissive:GOLD,emissiveIntensity:.35}));s.position.set(x,3.1,z);s.rotation.y=ry;g.add(s);});
  /* floors: marble lobby, patterned carpet corridor */
  const marble=canvasTex(512,512,(c,w,h)=>{c.fillStyle='#EDE7DD';c.fillRect(0,0,w,h);const n=4,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){c.fillStyle=(i+j)%2?'#E7DFD2':'#F4EFE7';c.fillRect(i*s,j*s,s,s);}
    c.strokeStyle='rgba(120,110,95,.25)';for(let i=0;i<40;i++){c.lineWidth=rand(.5,1.5);c.beginPath();let x=Math.random()*w,y=Math.random()*h;c.moveTo(x,y);for(let k=0;k<5;k++){x+=rand(-40,40);y+=rand(-40,40);c.lineTo(x,y);}c.stroke();}
    c.strokeStyle='rgba(160,120,60,.5)';c.lineWidth=3;for(let i=0;i<=n;i++){c.beginPath();c.moveTo(i*s,0);c.lineTo(i*s,h);c.stroke();c.beginPath();c.moveTo(0,i*s);c.lineTo(w,i*s);c.stroke();}},[5,2.5]);
  const lob=new THREE.Mesh(new THREE.PlaneGeometry(40,19),new THREE.MeshStandardMaterial({map:marble,roughness:.25,metalness:.05}));lob.rotation.x=-Math.PI/2;lob.position.set(0,.005,5.5);lob.receiveShadow=true;g.add(lob);
  const carpetT=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#7F1D1D';c.fillRect(0,0,w,h);c.strokeStyle='rgba(245,158,11,.45)';c.lineWidth=3;for(let i=-w;i<w*2;i+=32){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.stroke();c.beginPath();c.moveTo(i+h,0);c.lineTo(i,h);c.stroke();}},[14,6]);
  const cor=new THREE.Mesh(new THREE.PlaneGeometry(40,17),new THREE.MeshStandardMaterial({map:carpetT,roughness:.95}));cor.rotation.x=-Math.PI/2;cor.position.set(0,.004,-12.5);cor.receiveShadow=true;g.add(cor);
  /* the grand staircase + elevator column (decor) */
  bx(g,2.4,6.6,2.4,17.6,0,-11.4,mat('#1F2937',{metalness:.4,roughness:.3}),false);const el=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.6),mat('#D4AF37',{metalness:.9,roughness:.25}));el.position.set(16.38,1.3,-11.4);el.rotation.y=-Math.PI/2;g.add(el);
  const eln=signMesh([{t:'▲▼',size:56,color:'#FDE68A',weight:800}],.6,.3,{bg:'#0B0F14',w:200,h:100});eln.position.set(16.37,3,-11.4);eln.rotation.y=-Math.PI/2;g.add(eln);solid(16.3,-12.7,18.9,-10.1);
  /* front: glass + gold neon */
  W.front=new THREE.Group();g.add(W.front);const glass=new THREE.MeshStandardMaterial({color:'#BFE3FF',transparent:true,opacity:.24,roughness:.05,metalness:.3});
  [[-11.5,17],[11.5,17]].forEach(([x,w])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,6),glass);p.position.set(x,3,H.z1);W.front.add(p);bx(W.front,w,.4,.5,x,0,H.z1,mat('#111827'));});
  bx(W.front,40,1.6,.5,0,6,H.z1,mat('#111827'));for(let x=-17;x<=17;x+=5.7)bx(W.front,.25,6,.55,x,0,H.z1,mat('#111827'));
  const neon=neonSign((S&&S.name||'BOTHOTEL').toUpperCase(),GOLD,12,2.2);neon.position.set(0,7.3,H.z1+.3);W.front.add(neon);W.neon=neon;
  const stars=signMesh([{t:'★★★',size:80,color:'#FDE68A',weight:800}],2.4,.6,{bg:'#0B0F14',w:400,h:100});stars.position.set(0,5.9,H.z1+.32);W.front.add(stars);W.starSign=stars;
  solid(-20,H.z1-.3,-2.8,H.z1+.3);solid(2.8,H.z1-.3,20,H.z1+.3);
  /* lobby decor: chandeliers, plants, luggage cart, art */
  [[-6,6],[6,6],[0,0]].forEach(([x,z])=>{const ch=new THREE.Group();ch.position.set(x,6.2,z);g.add(ch);cy(ch,.03,.6,0,0,0,mat('#D4AF37',{metalness:.9}));
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;sp(ch,.12,Math.cos(a)*.7,-.2,Math.sin(a)*.7,glowM('#FFF1CF'));}const ring=new THREE.Mesh(TOR,mat('#D4AF37',{metalness:.9,roughness:.2}));ring.scale.set(.72,.72,.6);ring.rotation.x=Math.PI/2;ring.position.y=-.2;ch.add(ring);});
  [[-18.6,13.6],[18.6,13.6],[-18.6,6],[18.6,6]].forEach(([x,z])=>{cy(g,.45,.8,x,0,z,mat('#F5F0E6'));sp(g,.8,x,1.6,z,mat('#2F7D3A',{roughness:.9}));});
  const cart=new THREE.Group();cart.position.set(4,0,12.8);g.add(cart);bx(cart,1.2,.08,.7,0,.35,0,mat('#D4AF37',{metalness:.85,roughness:.2}));[-.55,.55].forEach(x=>{cy(cart,.03,1.8,x,.35,0,mat('#D4AF37',{metalness:.85}));});
  const arch=new THREE.Mesh(new THREE.TorusGeometry(.55,.03,8,16,Math.PI),mat('#D4AF37',{metalness:.85}));arch.position.set(0,2.15,0);cart.add(arch);[['#2563EB',-.3,.45],['#DC2626',.25,.45],['#111827',0,.95]].forEach(([c,x,y])=>bx(cart,.42,.5,.3,x,y,0,mat(c,{roughness:.6})));
  const art=signMesh([{t:'EVERY NIGHT COUNTS',size:64,color:GOLD,weight:800},{t:'An empty room tonight earns $0 forever',size:30,color:'#F8FAFC',weight:700}],7,1.4,{bg:'#0B0F14',w:900,h:190});art.position.set(-9.5,4.9,H.z0+.32);g.add(art);
  /* corridor signs + lights */
  for(let x=-16;x<=15;x+=5)[-15,-7.5].forEach(z=>{});
  for(let z=H.z0+2;z<H.z1-1;z+=5)[-12,-2,8,16].forEach(x=>{const b=new THREE.Mesh(BOX,mat('#FFF7ED',{emissive:'#FFF7ED',emissiveIntensity:.7}));b.scale.set(2.2,.08,.22);b.position.set(x,6.6,z);g.add(b);});
  const rs=signMesh([{t:'GUEST ROOMS →',size:48,color:'#fff',weight:800}],2.6,.4,{bg:'#7F1D1D',w:480,h:72});rs.position.set(-.5,.02,-3.2);rs.rotation.x=-Math.PI/2;g.add(rs);
  W.spots.push({x:DESK.x,z:DESK.z+2,r:2.4,k:'rates',label:'Room rates + marketing'},{x:-17.8,z:-1,r:2,k:'team',label:'Hire staff'},{x:16.6,z:9,r:2,k:'supplies',label:'Supplies closet'});
  const tb=signMesh([{t:'STAFF ROOM',size:44,color:'#111',weight:800}],2.6,.5,{bg:'#FDE68A',w:420,h:80});tb.position.set(-19.7,3,-1);tb.rotation.y=Math.PI/2;g.add(tb);
  /* supplies closet: shelves of towels + toiletries */
  const cl=new THREE.Group();cl.position.set(18.6,0,9);cl.rotation.y=-Math.PI/2;g.add(cl);bx(cl,3,2.6,.7,0,0,0,mat('#E5E7EB'));for(let r=0;r<3;r++){bx(cl,2.8,.05,.6,0,.5+r*.75,.05,mat('#9CA3AF',{metalness:.6}));for(let i=0;i<6;i++)bx(cl,.38,.28,.4,-1.15+i*.46,.56+r*.75,.1,mat(r===0?'#F8FAFC':r===1?'#BAE6FD':'#FDE68A'));}
  const cs=signMesh([{t:'SUPPLIES',size:48,color:'#fff',weight:800}],2,.4,{bg:'#0369A1',w:420,h:84});cs.position.set(0,2.9,.36);cl.add(cs);W.closet=cl;
  SLOTS.forEach(sl=>{const G=new THREE.Group();G.position.set(sl.x,0,sl.z);G.rotation.y=sl.ry;g.add(G);W.slots[sl.i]={G};});refreshSlots();}

function buildRusty(g){const x=31;const R=new THREE.Group();g.add(R);W.rusty=R;
  bx(R,16,9,30,x,0,0,mat('#8B7355',{roughness:.95}),false);bx(R,16.2,.6,30.2,x,9,0,mat('#5C4A33'),false);
  for(let r=0;r<3;r++)for(let c=0;c<5;c++){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.3),mat(Math.random()<.4?'#FDE68A':'#1E293B',{emissive:Math.random()<.4?'#FDE68A':'#000',emissiveIntensity:.4}));w.position.set(x-6+c*3,2.5+r*2.2,15.03);R.add(w);}
  const s=signMesh([{t:"RUSTY'S BUDGET INN",size:52,color:'#FDE68A',weight:800},{t:'CHEAP ROOMS · NO FRILLS',size:28,color:'#fff',weight:700}],6,1.4,{bg:'#7C2D12',w:760,h:180});s.position.set(x,7.3,15.1);R.add(s);
  const pr=signMesh([{t:'FROM $44',size:72,color:'#111',weight:800}],2.6,.9,{bg:'#FDE047',w:420,h:140});pr.position.set(x+5.2,4.6,15.12);R.add(pr);W.rustyPrice=pr;
  bx(R,2.2,3,.2,x-.5,0,15.05,mat('#3F2E1E'));solid(x-8,-15,x+8,15);}

function buildWing(g,wm,wallH){const W0=WING,cz=(W0.z0+W0.z1)/2,dz=W0.z1-W0.z0,wx=W0.x1-W0.x0;
  const tile=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#E8E1D4';c.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#DDD3C3':'#EFE8DC';c.fillRect(i*64,j*64,62,62);}},[6,6]);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(wx,dz),new THREE.MeshStandardMaterial({map:tile,roughness:.35}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.006,cz);fl.receiveShadow=true;g.add(fl);
  const bk=new THREE.Mesh(BOX,wm(wx,wallH));bk.scale.set(wx,wallH,.5);bk.position.set(0,wallH/2,W0.z0);g.add(bk);
  [W0.x0,W0.x1].forEach(x=>{const m=new THREE.Mesh(BOX,wm(dz,wallH));m.scale.set(.5,wallH,dz);m.position.set(x,wallH/2,cz);g.add(m);});
  [[-11.5,'SUITES','#A855F7'],[9.5,'SPA + BALLROOM','#F59E0B']].forEach(([x,t,c])=>{const s=signMesh([{t,size:62,color:'#fff',weight:800}],6,.9,{bg:'#0B0F14',w:720,h:112});s.position.set(x,5,W0.z0+.3);g.add(s);});
  for(let z=W0.z0+4;z<W0.z1-1;z+=5)[-13,-2,9,17].forEach(x=>{const b=new THREE.Mesh(BOX,mat('#FFF7ED',{emissive:'#FFF7ED',emissiveIntensity:.8}));b.scale.set(3,.12,.3);b.position.set(x,6,z);g.add(b);});
  solid(W0.x0-.3,W0.z0-.3,W0.x0+.3,W0.z1);solid(W0.x1-.3,W0.z0-.3,W0.x1+.3,W0.z1);solid(W0.x0,W0.z0-.3,W0.x1,W0.z0+.3);}

/* ---------------- guest room shell (shared) ---------------- */
const ROOM_SZ={single:4.6,double:4.6,family:4.6,suite:6.4,pent:8};
function roomShell(G,t,tier,sz){const h=1.35,wallM=mat(tier>2?'#E9D5B4':tier>1?'#EDE2CF':'#E5E7EB',{roughness:.85}),trim=mat(tier>2?'#D4AF37':'#6B4423',{roughness:.5,metalness:tier>2?.8:0});
  const carpet=canvasTex(128,128,(c,w,h2)=>{c.fillStyle=t==='pent'?'#3B2F5E':t==='suite'?'#4C1D95':tier>1?'#1E3A8A':'#475569';c.fillRect(0,0,w,h2);for(let i=0;i<600;i++){c.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;c.fillRect(Math.random()*w,Math.random()*h2,2,2);}});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(sz-.2,sz-.2),new THREE.MeshStandardMaterial({map:carpet,roughness:.95}));f.rotation.x=-Math.PI/2;f.position.y=.012;f.receiveShadow=true;G.add(f);
  bx(G,sz,h,.16,0,0,-sz/2,wallM);[-1,1].forEach(s=>bx(G,.16,h,sz,s*sz/2,0,0,wallM));
  /* front wall with a door gap toward the corridor */
  const gap=1.1,seg=(sz-gap)/2;bx(G,seg,h,.16,-sz/2+seg/2,0,sz/2,wallM);bx(G,seg,h,.16,sz/2-seg/2,0,sz/2,wallM);
  [[-sz/2,0,0,sz],[sz/2,0,0,sz]].forEach(([x])=>{});bx(G,sz+.1,.08,.22,0,h,-sz/2,trim);[-1,1].forEach(s=>bx(G,.22,.08,sz+.1,s*sz/2,h,0,trim));
  const door=new THREE.Group();door.position.set(gap/2,0,sz/2);G.add(door);const dm=bx(door,gap-.06,2.05,.06,-gap/2,0,0,mat(tier>2?'#4A2E18':'#8C5A2B',{roughness:.6}));door.rotation.y=-1.1;G.userData.door=door;
  [-1,1].forEach(s=>bx(G,.1,2.2,.22,s*gap/2,0,sz/2,trim));bx(G,gap+.2,.12,.22,0,2.15,sz/2,trim);}
function bed(G,x,z,w,l,col,tier,king){const fr=mat(tier>2?'#3F2A17':'#8C5A2B',{roughness:.55});bx(G,w,.32,l,x,0,z,fr);
  const mat2=bx(G,w-.08,.24,l-.12,x,.32,z+.03,mat('#F8FAFC',{roughness:.7}));const bl=bx(G,w-.04,.08,l*.62,x,.56,z+l*.17,mat(col,{roughness:.8}));
  const pil=[];for(let i=0;i<(king?3:w>1.2?2:1);i++){const n=king?3:w>1.2?2:1;pil.push(bx(G,(w-.3)/n-.06,.14,.34,x-(w-.3)/2+(i+.5)*(w-.3)/n,.56,z-l/2+.32,mat('#FFFFFF')));}
  bx(G,w,king?1.3:.9,.12,x,0,z-l/2-.02,fr);if(tier>2)bx(G,w+.1,.08,.16,x,king?1.3:.9,z-l/2-.02,mat('#D4AF37',{metalness:.85,roughness:.2}));
  /* the messy version for dirty rooms */
  const mess=new THREE.Group();G.add(mess);mess.visible=false;for(let i=0;i<4;i++){const c=bx(mess,rand(.3,.6),rand(.1,.22),rand(.3,.6),x+rand(-w/3,w/3),.56,z+rand(-l/4,l/3),mat(i%2?col:'#F1F5F9',{roughness:.9}));c.rotation.y=rand(0,3);c.rotation.z=rand(-.3,.3);}
  bx(mess,.5,.05,.35,x+w/2+.35,.01,z+rand(-.4,.4),mat('#F8FAFC'));
  (G.userData.neat=G.userData.neat||[]).push(bl,...pil);(G.userData.mess=G.userData.mess||[]).push(mess);}
function nightstand(G,x,z,tier){bx(G,.5,.5,.42,x,0,z,mat(tier>2?'#3F2A17':'#8C5A2B',{roughness:.6}));cy(G,.06,.32,x,.5,z,mat('#D4AF37',{metalness:.8}));const sh=new THREE.Mesh(new THREE.ConeGeometry(.2,.24,12,1,true),mat('#FFF7ED',{emissive:'#FFE7B0',emissiveIntensity:.9,side:THREE.DoubleSide}));sh.position.set(x,.92,z);G.add(sh);(G.userData.lamps=G.userData.lamps||[]).push(sh);}
function tv(G,x,y,z,w,ry){const f=bx(G,w,w*.58,.06,x,y,z,mat('#0B0F14',{roughness:.3}));f.rotation.y=ry||0;const sc=new THREE.Mesh(new THREE.PlaneGeometry(w*.9,w*.5),mat('#1E3A8A',{emissive:'#2563EB',emissiveIntensity:.35}));sc.position.set(x+Math.sin(ry||0)*.04,y+w*.29,z+Math.cos(ry||0)*.04);sc.rotation.y=ry||0;G.add(sc);(G.userData.tv=G.userData.tv||[]).push(sc);}
function plant(G,x,z,s){cy(G,.18*s,.42*s,x,0,z,mat('#B45309',{roughness:.8}));sp(G,.36*s,x,.72*s,z,mat('#2F7D3A',{roughness:.9}));}
function rug(G,x,z,w,l,c){const r=new THREE.Mesh(new THREE.PlaneGeometry(w,l),mat(c,{roughness:.95}));r.rotation.x=-Math.PI/2;r.position.set(x,.02,z);G.add(r);}
function artFrame(G,x,y,z,w,c){bx(G,w+.1,w*.7+.1,.04,x,y,z,mat('#D4AF37',{metalness:.8,roughness:.25}));const p=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.7),mat(c,{roughness:.6}));p.position.set(x,y+w*.35+.05,z+.03);G.add(p);}

function buildProp(t,G,tier){const steel=mat('#9CA3AF',{metalness:.85,roughness:.3}),dark=mat('#111827',{roughness:.4});const u=G.userData;
  if(ROOMT[t]){const sz=ROOM_SZ[t];roomShell(G,t,tier,sz);const h=sz/2;
    if(t==='single'){bed(G,-.9,-.95,1.2,2.1,tier>1?'#2563EB':'#64748B',tier);nightstand(G,.15,-1.75,tier);bx(G,1.1,.75,.55,1.4,0,-1.9,mat('#8C5A2B'));cy(G,.2,.45,1.4,0,-1.2,dark);
      if(tier>1){tv(G,1.4,1.05,-2.2,.8);rug(G,.2,.6,2.4,1.4,'#94A3B8');}if(tier>2){artFrame(G,-.9,.95,-2.2,.9,'#F59E0B');plant(G,1.7,1.5,.9);bx(G,.5,.6,.4,-1.8,0,1.4,mat('#F8FAFC'));}}
    else if(t==='double'){bed(G,-1.15,-.95,1.25,2.1,tier>1?'#7C3AED':'#64748B',tier);bed(G,1.15,-.95,1.25,2.1,tier>1?'#7C3AED':'#64748B',tier);nightstand(G,0,-1.75,tier);
      if(tier>1){tv(G,0,1.05,1.9,1,Math.PI);bx(G,1.6,.55,.45,0,0,1.95,mat('#8C5A2B'));rug(G,0,.7,3,1,'#CBD5E1');}if(tier>2){artFrame(G,-1.15,.95,-2.2,.9,'#22C55E');artFrame(G,1.15,.95,-2.2,.9,'#38BDF8');plant(G,-1.9,1.6,.9);}}
    else if(t==='family'){bed(G,-1,-1,1.6,2.1,tier>1?'#F97316':'#64748B',tier);const bk=mat('#8C5A2B');[-.55,.55].forEach(dx=>{cy(G,.05,1.9,1.55+dx*.0+dx,0,-1.95,bk);});
      bx(G,1,.22,2,1.6,.3,-1,bk);bx(G,1,.2,2,1.6,1.2,-1,bk);bx(G,.92,.12,1.4,1.6,.52,-.8,mat('#38BDF8'));bx(G,.92,.12,1.4,1.6,1.4,-.8,mat('#22C55E'));[[1.1,-2],[2.1,-2],[1.1,0],[2.1,0]].forEach(([x,z])=>cy(G,.05,1.6,x,0,z,bk));
      nightstand(G,-2,-1.9,tier);[['#FACC15',.1,1.3],['#EC4899',.5,1.6]].forEach(([c,x,z])=>sp(G,.18,x,.18,z,mat(c)));if(tier>1){tv(G,0,1.05,1.9,1,Math.PI);rug(G,0,.9,2.6,1.4,'#FDE68A');}if(tier>2){bx(G,.9,.5,.5,-1.6,0,1.6,mat('#F472B6'));artFrame(G,-1,.95,-2.2,1,'#F97316');}}
    else if(t==='suite'){bed(G,-1.4,-1.6,1.9,2.2,tier>1?'#6D28D9':'#4C1D95',tier,true);nightstand(G,-2.7,-2.4,tier);nightstand(G,-.1,-2.4,tier);
      const sofa=mat(tier>1?'#0F766E':'#334155',{roughness:.7});bx(G,2.2,.42,.8,1.6,0,.9,sofa);bx(G,2.2,.55,.22,1.6,.42,1.2,sofa);bx(G,1.2,.35,.6,1.6,0,-.1,mat('#3F2A17'));cy(G,.08,.2,1.6,.35,-.1,mat('#F8FAFC'));
      rug(G,1.6,.4,3,2.2,'#E9D5B4');tv(G,1.6,1.1,-3,1.3);plant(G,2.8,2.6,1.1);plant(G,-2.8,2.6,1.1);artFrame(G,-1.4,.95,-3.1,1.2,'#A855F7');
      if(tier>1){bx(G,.9,1,.5,2.8,0,-2.6,mat('#0B0F14'));const mb=new THREE.Mesh(new THREE.PlaneGeometry(.7,.4),glowM('#FDE68A'));mb.position.set(2.8,.7,-2.34);G.add(mb);}
      if(tier>2){const tub=cy(G,.75,.5,-1.9,0,1.9,mat('#F8FAFC'));const wt=new THREE.Mesh(new THREE.CircleGeometry(.62,24),mat('#38BDF8',{emissive:'#0EA5E9',emissiveIntensity:.5,transparent:true,opacity:.85}));wt.rotation.x=-Math.PI/2;wt.position.set(-1.9,.48,1.9);G.add(wt);}}
    else if(t==='pent'){bed(G,-2.2,-2.4,2.2,2.4,'#D4AF37',tier,true);[-3.3,-1.1].forEach(x=>cy(G,.05,2.4,x,0,-3.6,mat('#D4AF37',{metalness:.9})));bx(G,2.3,.06,2.6,-2.2,2.4,-2.4,mat('#F8FAFC',{transparent:true,opacity:.55}));
      nightstand(G,-3.7,-3.5,tier);nightstand(G,-.7,-3.5,tier);const sofa=mat('#111827',{roughness:.5});bx(G,3,.45,.9,1.8,0,1.4,sofa);bx(G,.9,.45,2.2,3.4,0,.3,sofa);bx(G,1.4,.32,.8,1.6,0,.2,mat('#D4AF37',{metalness:.8,roughness:.2}));
      rug(G,1.8,.6,4,3,'#F8FAFC');tv(G,1.8,1.3,-3.9,1.8);const tub=cy(G,1.1,.55,-2.3,0,2.3,mat('#E5E7EB'));const wt=new THREE.Mesh(new THREE.CircleGeometry(.95,28),mat('#22D3EE',{emissive:'#06B6D4',emissiveIntensity:.6,transparent:true,opacity:.85}));wt.rotation.x=-Math.PI/2;wt.position.set(-2.3,.53,2.3);G.add(wt);u.water2=wt;
      /* grand piano */bx(G,1.2,.9,1.6,3.2,0,-2.6,mat('#0B0F14',{roughness:.15,metalness:.3}));bx(G,1.2,.06,.4,3.2,.9,-1.9,mat('#F8FAFC'));
      [[-3.6,3.6],[3.6,3.6]].forEach(([x,z])=>plant(G,x,z,1.3));const crown=signMesh([{t:'PENTHOUSE',size:52,color:'#111',weight:800}],2.4,.45,{bg:'#FACC15',w:520,h:96});crown.position.set(0,1.75,h+.12);G.add(crown);}
    /* room number plate + status light over the door */
    const num=signMesh([{t:'ROOM '+(100+G.parent?0:0),size:30,color:'#fff',weight:800}],.6,.2,{bg:'#0B0F14',w:220,h:72});num.visible=false;
    const st=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),mat('#22C55E',{emissive:'#22C55E',emissiveIntensity:1.6}));st.position.set(-.8,2.05,h+.14);G.add(st);u.statusLight=st;}
  else if(t==='desk'){const cnt=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,1.1,32,1,false,Math.PI*.15,Math.PI*.7),mat('#3F2A17',{roughness:.35}));cnt.position.y=.55;cnt.rotation.y=Math.PI;G.add(cnt);
    const top=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.7,.08,32,1,false,Math.PI*.15,Math.PI*.7),mat('#F5F0E6',{roughness:.15}));top.position.y=1.12;top.rotation.y=Math.PI;G.add(top);
    const lg=signMesh([{t:'RECEPTION',size:56,color:'#111',weight:800}],2.2,.45,{bg:GOLD,w:440,h:90});lg.position.set(0,.6,2.62);G.add(lg);
    const bell=new THREE.Mesh(new THREE.SphereGeometry(.12,14,8,0,Math.PI*2,0,Math.PI/2),mat('#D4AF37',{metalness:.9,roughness:.2}));bell.position.set(-.8,1.16,1.55);G.add(bell);
    bx(G,.6,.42,.06,.5,1.4,1.4,dark);const sc=new THREE.Mesh(new THREE.PlaneGeometry(.5,.32),glowM('#38BDF8'));sc.position.set(.5,1.42,1.44);G.add(sc);
    /* key wall behind the desk */bx(G,3.6,2.4,.2,0,0,-1.6,mat('#3F2A17',{roughness:.5}));for(let r=0;r<4;r++)for(let c=0;c<8;c++){bx(G,.32,.32,.06,-1.4+c*.4,.7+r*.42,-1.48,mat('#6B4423'));if(Math.random()<.7)sp(G,.04,-1.4+c*.4,.65+r*.42,-1.42,mat('#D4AF37',{metalness:.9}));}
    if(tier>1){const s=signMesh([{t:(S&&S.name||'BOTHOTEL').toUpperCase(),size:64,color:GOLD,weight:800}],3.4,.7,{bg:'#0B0F14',w:640,h:132});s.position.set(0,2.9,-1.45);G.add(s);bx(G,.7,.42,.06,-.1,1.4,1.4,dark);const sc2=new THREE.Mesh(new THREE.PlaneGeometry(.58,.32),glowM('#4ADE80'));sc2.position.set(-.1,1.42,1.44);G.add(sc2);}
    if(tier>2){plant(G,-2.4,1.6,1.4);plant(G,2.4,1.6,1.4);const badge=signMesh([{t:'★ CONCIERGE ★',size:40,color:'#FACC15',weight:800}],2,.34,{bg:'#0B0F14',w:440,h:80});badge.position.set(0,2.35,2.55);G.add(badge);}}
  else if(t==='lounge'){const sofa=mat(tier>1?'#0F766E':'#7C2D12',{roughness:.7});rug(G,0,0,6,3.4,tier>2?'#E9D5B4':'#CBD5E1');
    [[-1.9,0,Math.PI/2],[1.9,0,-Math.PI/2]].forEach(([x,z,ry])=>{const s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry;G.add(s);bx(s,2.2,.42,.8,0,0,0,sofa);bx(s,2.2,.55,.2,0,.42,-.32,sofa);[-1,1].forEach(k=>bx(s,.2,.3,.8,k*1.1,.42,0,sofa));});
    bx(G,1.4,.36,.8,0,0,0,mat('#3F2A17',{roughness:.3}));cy(G,.12,.25,0,.36,0,mat('#F8FAFC'));sp(G,.1,0,.68,0,mat('#EC4899'));plant(G,-3.1,-1.4,1);plant(G,3.1,-1.4,1);
    if(tier>1){[[-1,1.4],[1,1.4]].forEach(([x,z])=>{bx(G,.7,.45,.7,x,0,z,sofa);bx(G,.7,.5,.18,x,.45,z+.28,sofa);});cy(G,.04,1.4,3.1,0,1,steel);const l=new THREE.Mesh(new THREE.ConeGeometry(.3,.35,14,1,true),mat('#FFF7ED',{emissive:'#FFE7B0',emissiveIntensity:1,side:THREE.DoubleSide}));l.position.set(3.1,1.5,1);G.add(l);}
    if(tier>2){const fp=bx(G,2.4,1.4,.4,0,0,-1.7,mat('#1F2937'));const fire=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.5),mat('#FB923C',{emissive:'#F97316',emissiveIntensity:2}));fire.position.set(0,.45,-1.48);G.add(fire);u.fire=fire;}}
  else if(t==='bfast'){bx(G,5,1,1.1,0,0,0,mat('#3F2A17',{roughness:.3}));bx(G,5.2,.08,1.3,0,1,0,mat('#F5F0E6',{roughness:.2}));
    [-1.8,-.6,.6,1.8].forEach((x,i)=>{bx(G,.9,.08,.6,x,1.08,-.1,mat('#9CA3AF',{metalness:.8}));const f=['#FACC15','#F97316','#DC2626','#22C55E'][i];for(let k=0;k<5;k++)sp(G,.09,x+rand(-.3,.3),1.18,-.1+rand(-.18,.18),mat(f));});
    bx(G,.6,.7,.5,2.2,1.08,.25,mat('#1F2937',{metalness:.5}));cy(G,.08,.3,-2.2,1.08,.3,mat('#F97316',{transparent:true,opacity:.7}));cy(G,.08,.3,-2,1.08,.3,mat('#FACC15',{transparent:true,opacity:.7}));
    for(let k=0;k<(tier>1?3:2);k++){const x=-2+k*2,z=2.2;cy(G,.6,.72,x,0,z,mat('#F8FAFC'));[[-.85,0],[.85,0]].forEach(([dx])=>{cy(G,.24,.45,x+dx,0,z,mat('#7C2D12'));});}
    const menu=signMesh([{t:'BREAKFAST 6–10',size:56,color:'#fff',weight:800},{t:tier>1?'Eggs · Waffles · Fruit · Coffee':'Coffee · Cereal · Muffins',size:32,color:'#FDE68A',weight:700}],3.6,1,{bg:'#7C2D12',w:640,h:180});menu.position.set(0,2.7,-.7);G.add(menu);
    if(tier>1){const wf=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.1,16),mat('#D97706'));wf.position.set(-.6,1.6,-.4);G.add(wf);bx(G,1.4,1.7,.6,-3,0,0,mat('#E5E7EB',{metalness:.4}));const d=new THREE.Mesh(new THREE.PlaneGeometry(1,1.2),mat('#BAE6FD',{transparent:true,opacity:.5}));d.position.set(-3,1,.31);G.add(d);}}
  else if(t==='laundry'){for(let i=0;i<(tier>1?4:3);i++){const x=-2+i*1.3;bx(G,1.1,1.1,.9,x,0,0,mat('#F3F4F6',{roughness:.4}));const dr=new THREE.Mesh(new THREE.CircleGeometry(.32,24),mat('#93C5FD',{emissive:'#38BDF8',emissiveIntensity:.5,transparent:true,opacity:.8}));dr.position.set(x,.58,.46);G.add(dr);(u.drums=u.drums||[]).push(dr);
      bx(G,.9,.08,.05,x,1.0,.46,mat('#1F2937'));}
    bx(G,2.4,.85,.8,0,0,1.8,mat('#E5E7EB'));for(let i=0;i<5;i++)bx(G,.4,.08*(i%3+1),.35,-.9+i*.45,.85,1.8,mat(i%2?'#F8FAFC':'#BAE6FD'));
    const lc=new THREE.Group();lc.position.set(2.2,0,1.6);G.add(lc);bx(lc,.8,.7,1.2,0,.15,0,mat('#E5E7EB',{transparent:true,opacity:.85}));bx(lc,.7,.25,1.1,0,.85,0,mat('#F8FAFC'));
    const s=signMesh([{t:'LAUNDRY',size:52,color:'#fff',weight:800}],2.4,.45,{bg:'#0369A1',w:480,h:90});s.position.set(0,2,-.48);G.add(s);}
  else if(t==='shop'){bx(G,3.6,1,.8,0,0,0,mat('#111827',{roughness:.4}));bx(G,3.8,.08,.95,0,1,0,mat('#F5F0E6',{roughness:.2}));bx(G,.4,.3,.3,1.3,1.08,0,mat('#1F2937',{metalness:.5}));
    bx(G,3.6,2.4,.45,0,0,-1.6,mat('#0B0F14'));const G2=['#F59E0B','#22C55E','#38BDF8','#F472B6','#FACC15','#A78BFA'];for(let s2=0;s2<3;s2++){bx(G,3.3,.06,.4,0,.55+s2*.62,-1.58,mat('#2A3340'));for(let i=0;i<6;i++)bx(G,.38,.22,.28,-1.4+i*.56,.62+s2*.62,-1.58,mat(G2[(i+s2)%6]));}
    const rack=new THREE.Group();rack.position.set(2.3,0,1.2);G.add(rack);cy(rack,.05,1.6,0,0,0,steel);for(let i=0;i<6;i++){const p=bx(rack,.3,.2,.02,Math.cos(i)*.15,.6+i*.15,Math.sin(i)*.15,mat(G2[i]));p.rotation.y=i;}
    const s=signMesh([{t:'GIFT SHOP',size:52,color:'#111',weight:800}],2.6,.48,{bg:GOLD,w:520,h:96});s.position.set(0,2.65,-1.36);G.add(s);}
  else if(t==='pool'){W.swim=W.swim.filter(s=>s.m.parent);const pw=8.4,pd=4.2;bx(G,pw+1.4,.3,pd+1.4,0,0,0,mat('#E0F2FE',{roughness:.3}));
    const wt=canvasTex(256,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#0EA5E9');gr.addColorStop(1,'#22D3EE');c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;c.beginPath();c.arc(Math.random()*w,Math.random()*h,rand(6,18),0,Math.PI*.6);c.stroke();}});wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
    const water=new THREE.Mesh(new THREE.PlaneGeometry(pw,pd),new THREE.MeshStandardMaterial({map:wt,roughness:.1,emissive:'#0EA5E9',emissiveIntensity:tier>1?.4:.25,transparent:true,opacity:.92}));water.rotation.x=-Math.PI/2;water.position.y=.32;G.add(water);u.water=wt;
    for(let k=0;k<3;k++){const s=sp(G,.2,rand(-3,3),.36,-pd/2+(k+.5)*pd/3,mat(['#FACC15','#F472B6','#22C55E'][k]));W.swim.push({m:s,sp:rand(.6,1.2),d:Math.random()<.5?1:-1,pw});}
    [-3,-1,1,3].forEach(x=>{const l=new THREE.Group();l.position.set(x,0,pd/2+1.3);G.add(l);bx(l,.6,.25,1.5,0,0,0,mat('#F8FAFC'));const bk=bx(l,.6,.6,.12,0,.25,-.68,mat('#F8FAFC'));bk.rotation.x=-.5;bx(l,.55,.04,1.2,0,.26,.1,mat(['#38BDF8','#F472B6','#FACC15','#22C55E'][(x+3)/2|0]));});
    [-4.6,4.6].forEach(x=>{cy(G,.04,2.2,x,0,pd/2+1.3,steel);const um=new THREE.Mesh(new THREE.ConeGeometry(1.2,.5,10),mat(GOLD,{roughness:.6}));um.position.set(x,2.3,pd/2+1.3);G.add(um);});
    if(tier>1){const hot=cy(G,1,.45,pw/2+.2,.05,-pd/2,mat('#0EA5E9',{emissive:'#22D3EE',emissiveIntensity:.5,transparent:true,opacity:.85}));cy(G,1.15,.12,pw/2+.2,0,-pd/2,mat('#E0F2FE'));const sl=bx(G,.4,2.2,.4,-pw/2-.2,0,-pd/2,mat('#F472B6'));const ch=new THREE.Mesh(new THREE.TorusGeometry(.8,.18,8,16,Math.PI),mat('#38BDF8'));ch.position.set(-pw/2+.5,1.4,-pd/2);ch.rotation.z=Math.PI/2;G.add(ch);}
    const hs=signMesh([{t:'POOL',size:52,color:'#fff',weight:800}],1.8,.42,{bg:'#0369A1',w:420,h:96});hs.position.set(0,1.4,-pd/2-.65);G.add(hs);}
  else if(t==='spa'){const tile=mat('#F5F0E6',{roughness:.4});bx(G,6,.1,4.6,0,0,0,tile);rug(G,-1.5,0,2.4,3.6,'#D1FAE5');
    for(let i=0;i<2;i++){const x=-2.2+i*1.5;bx(G,.75,.75,1.9,x,0,-.4,mat('#F8FAFC'));bx(G,.7,.08,1.85,x,.75,-.4,mat('#99F6E4'));bx(G,.5,.14,.3,x,.83,-1.2,mat('#FFFFFF'));}
    const hot=cy(G,1.1,.55,1.6,0,.2,mat('#E7E5E4'));const wt=new THREE.Mesh(new THREE.CircleGeometry(.95,24),mat('#5EEAD4',{emissive:'#14B8A6',emissiveIntensity:.6,transparent:true,opacity:.85}));wt.rotation.x=-Math.PI/2;wt.position.set(1.6,.53,.2);G.add(wt);
    for(let i=0;i<6;i++){const b=cy(G,.05,rand(1.4,2.2),2.7+(i%2)*.2,0,-1.9+i*.2,mat('#4D7C0F'));}plant(G,-2.6,1.8,1.1);for(let i=0;i<3;i++){const c=cy(G,.06,.12,1+i*.3,.05,1.8,glowM('#FDE68A'));}
    const s=signMesh([{t:'SPA',size:60,color:'#fff',weight:800}],1.8,.48,{bg:'#0F766E',w:420,h:110});s.position.set(0,2.4,-2.3);G.add(s);
    if(tier>1){const sa=bx(G,1.6,2.2,1.4,-2.2,0,1.6,mat('#8C5A2B',{roughness:.7}));const sn=signMesh([{t:'SAUNA',size:44,color:'#FFE9C7',weight:800}],1.2,.3,{bg:'#5C3A1A',w:360,h:90});sn.position.set(-2.2,2.4,2.32);G.add(sn);}}
  else if(t==='ball'){const fw=10,fd=6.4;const wood=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#B98652';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){c.fillStyle=`rgba(80,40,10,${Math.random()*.25})`;c.fillRect(0,y,w,2);}},[3,2]);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(fw,fd),new THREE.MeshStandardMaterial({map:wood,roughness:.3}));fl.rotation.x=-Math.PI/2;fl.position.y=.015;G.add(fl);
    bx(G,4,.5,1.6,0,0,-fd/2+.8,mat('#111827'));const curt=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.8),mat('#7F1D1D',{roughness:.9}));curt.position.set(0,1.9,-fd/2+.02);G.add(curt);
    for(let k=0;k<6;k++){const x=-3.6+(k%3)*3.6,z=-.2+Math.floor(k/3)*2.4;if(Math.abs(x)<.1&&z<0)continue;cy(G,.7,.74,x,0,z,mat('#F8FAFC'));cy(G,.08,.3,x,.74,z,glowM('#FDE68A'));for(let s2=0;s2<6;s2++){const a=s2/6*Math.PI*2;cy(G,.16,.48,x+Math.cos(a)*1,0,z+Math.sin(a)*1,mat(GOLD,{metalness:.6}));}}
    [[-2.5,0],[2.5,0]].forEach(([x,z])=>{const ch=new THREE.Group();ch.position.set(x,4.2,z);G.add(ch);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;sp(ch,.1,Math.cos(a)*.8,0,Math.sin(a)*.8,glowM('#FFF1CF'));}cy(ch,.02,1,0,0,0,mat('#D4AF37',{metalness:.9}));});
    const s=signMesh([{t:'GRAND BALLROOM',size:52,color:'#111',weight:800}],3.6,.5,{bg:GOLD,w:640,h:90});s.position.set(0,3.6,-fd/2+.05);G.add(s);
    if(tier>1){const db=new THREE.Mesh(new THREE.SphereGeometry(.35,16,12),mat('#E5E7EB',{metalness:1,roughness:.1}));db.position.set(0,4.4,1.2);G.add(db);u.disco=db;}}
  G.traverse(o=>{if(o.isMesh){o.castShadow=Q.t>0;o.receiveShadow=true;}});}
const SOLID={desk:[2.6,1.2],lounge:[0,0],bfast:[2.6,.7],laundry:[2.6,.6],shop:[1.9,1.1],pool:[4.6,2.6],spa:[0,0],ball:[0,0]};
function ghostFor(sl){const def=STATIONS[sl.t],G=new THREE.Group(),lock=S&&rankIdx()<sl.lvl,sz=ROOMT[sl.t]?[ROOM_SZ[sl.t],ROOM_SZ[sl.t]]:sl.t==='pool'?[10,5.6]:sl.t==='ball'?[10,6.4]:sl.t==='spa'?[6,4.6]:[5,2.6];
  const base=new THREE.Mesh(new THREE.PlaneGeometry(sz[0],sz[1]),new THREE.MeshBasicMaterial({color:lock?'#64748B':GOLD,transparent:true,opacity:.14,depthWrite:false}));base.rotation.x=-Math.PI/2;base.position.y=.02;G.add(base);
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sz[0],.01,sz[1])),new THREE.LineBasicMaterial({color:lock?'#94A3B8':GOLD}));edge.position.y=.03;G.add(edge);
  const s=signMesh([{t:(lock?'🔒 ':'+ ')+def.name.toUpperCase(),size:40,color:lock?'#CBD5E1':'#FDE68A',weight:800},{t:lock?RANKS[sl.lvl].name:money0(def.cost),size:36,color:'#fff',weight:700}],2.2,.7,{bg:'rgba(5,8,11,.82)',w:440,h:140});s.position.y=1.3;s.rotation.y=-sl.ry;G.add(s);G.userData.sign=s;return G;}
function refreshSlots(){if(!S)return;SLOTS.forEach(sl=>{const w=W.slots[sl.i],st=S.st[sl.i],key=st?st.t+st.tier:'ghost'+(rankIdx()>=sl.lvl);if(w.key===key)return;w.key=key;
  while(w.G.children.length)w.G.remove(w.G.children[0]);w.G.userData={};
  if(st){buildProp(st.t,w.G,st.tier);const r=SOLID[sl.t];if(r&&!w.solid&&r[0]){const rx=sl.ry?r[1]:r[0],rz=sl.ry?r[0]:r[1];w.solid={x0:sl.x-rx,z0:sl.z-rz,x1:sl.x+rx,z1:sl.z+rz};COLL.push(w.solid);}w.state=null;}else w.G.add(ghostFor(sl));});refreshRooms();}
/* room status: green = clean + ready, blue = guest inside, red = needs cleaning, flashing = broken */
const ST_COL={clean:'#22C55E',occ:'#3B82F6',dirty:'#EF4444'};
function refreshRooms(){if(!S)return;roomSlots().forEach(k=>{const w=W.slots[k];if(!w)return;const u=w.G.userData,st=roomState(k),br=(S.st[k].wear||0)>=100,key=st+br;if(w.state===key)return;w.state=key;
  if(u.statusLight){u.statusLight.material=mat(br?'#F59E0B':ST_COL[st],{emissive:br?'#F59E0B':ST_COL[st],emissiveIntensity:1.6});}
  (u.mess||[]).forEach(m=>m.visible=st==='dirty');(u.neat||[]).forEach(m=>m.visible=st!=='dirty');
  (u.lamps||[]).forEach(l=>l.material.emissiveIntensity=st==='occ'?1.6:.3);(u.tv||[]).forEach(s=>s.material.emissiveIntensity=st==='occ'?1:.15);
  if(u.door)u.door.rotation.y=st==='occ'?0:-1.1;
  if(w.tag){w.G.remove(w.tag);w.tag=null;}const sz=ROOM_SZ[S.st[k].t]/2;
  if(st==='dirty'||br){const s=signMesh([{t:br?'🔧 BROKEN':'🧹 NEEDS CLEANING',size:40,color:'#fff',weight:800}],1.9,.4,{bg:br?'#B45309':'#B91C1C',w:440,h:92});s.position.set(0,2.6,sz-.3);s.rotation.y=0;w.G.add(s);w.tag=s;}
  else if(st==='occ'){const s=signMesh([{t:'DO NOT DISTURB',size:34,color:'#fff',weight:800}],1.3,.3,{bg:'#1E3A8A',w:360,h:84});s.position.set(.75,1.3,sz+.15);w.G.add(s);w.tag=s;}});}

/* ---------------- people ---------------- */
const roomDoor=k=>{const sl=SLOTS[k],h=ROOM_SZ[S.st[k].t]/2,dz=sl.ry?-1:1;return V(sl.x,0,sl.z+dz*(h+.8));};
const roomBed=k=>{const sl=SLOTS[k],dz=sl.ry?-1:1;return V(sl.x+rand(-.6,.6),0,sl.z+dz*rand(-.2,.8));};
const corridorZ=-11.25;
function pathToRoom(k){const d=roomDoor(k),sl=SLOTS[k];if(sl.z<HALL.z0)return [V(-.5,0,0),V(-.5,0,HALL.z0+1),V(-.5,0,HALL.z0-1.5),V(d.x,0,HALL.z0-2.5),d,roomBed(k)];
  return [V(-.5,0,-1.5),V(-.5,0,corridorZ),V(d.x,0,corridorZ),d,roomBed(k)];}
function queueSpot(i){return V(8+(i%2?-.5:.5)*.0,0,12.2+i*1.05);}
function spawnTraveler(){if(!GLTF.crowd||!S)return;if(W.people.length>26)return;const p=newParty();const r=makeRig(GLTF.crowd,MB.crew[ri(0,MB.crew.length-1)],1.32);W.g.add(r.root);
  const fromL=Math.random()<.5,st=V(fromL?-40:40,0,22.5+rand(-1,1));r.root.position.copy(st);
  const bag=new THREE.Mesh(BOX,mat(SEGS[p.seg].col,{roughness:.5}));bag.scale.set(.32,.42,.18);bag.position.set(.3,.35,0);r.root.add(bag);
  const o={r,p:st.clone(),party:p,st:'walk',t:0,path:[V(rand(-1.5,1.5),0,22),V(rand(-1,1),0,17.5)]};W.people.push(o);}
function tickPeople(dt,t){const sp=2.6;
  W.people=W.people.filter(o=>{if(o.path.length){const to=o.path[0],d=to.clone().sub(o.p);d.y=0;const L=d.length();if(L<.25){o.path.shift();}else{d.multiplyScalar(Math.min(L,sp*dt)/L);o.p.add(d);o.r.root.rotation.y=Math.atan2(d.x,d.z);rigPlay(o.r,o.r.acts.Walk?'Walk':'Idle');}}
    else{o.t+=dt;
      if(o.st==='walk'){/* at our door: us or Rusty? */const res=arrive(o.party);
        if(res==='in'){o.st='queue';const i=S.queue.length-1;o.path=[V(0,0,HALL.z1-1),queueSpot(i)];}
        else{o.st='leave';floatAt(o.p.x,2.4,o.p.z,res==='rusty'?"Rusty's is cheaper":'Nothing for me','#FCA5A5',true);rigPlay(o.r,'Shrug',true);o.path=res==='rusty'?[V(8,0,19),V(RUSTY_DOOR.x,0,19),RUSTY_DOOR]:[V(rand(-20,20),0,22.5),V(rand(-40,40),0,22.5)];o.gone=1;}}
      else if(o.st==='queue'){const i=S.queue.findIndex(q=>q.id===o.party.id);if(i>=0){const q=queueSpot(i);if(q.distanceTo(o.p)>.4)o.path=[q];else{o.r.root.rotation.y=Math.PI;if(o.t>2){o.t=0;rigPlay(o.r,o.party.waited>patience()*.6?'ShakeHead':'Idle',o.party.waited>patience()*.6);}}}}
      else if(o.st==='room'){o.r.root.rotation.y=Math.PI;if(o.t>3){o.t=0;rigPlay(o.r,pick(['Idle','Nod','Wave']),true);}if(!S.rooms[o.room]||S.rooms[o.room].state!=='occ'||S.rooms[o.room].g.id!==o.party.id){o.st='leave';o.gone=1;o.path=[roomDoor(o.room),...(SLOTS[o.room].z<HALL.z0?[V(-.5,0,HALL.z0-1.5),V(-.5,0,0)]:[V(roomDoor(o.room).x,0,corridorZ),V(-.5,0,corridorZ)]),V(-.5,0,8),V(0,0,HALL.z1+1),V(rand(-40,40),0,22.5)];}}
      else if(o.gone){W.g.remove(o.r.root);return false;}}
    o.r.root.position.copy(o.p);o.r.mixer.update(dt);return true;});
  tickStaff(dt);}
HOOKS.served=(p,r)=>{const o=W.people.find(x=>x.party&&x.party.id===p.id);
  if(r.no){if(o){o.st='leave';o.gone=1;floatAt(o.p.x,2.4,o.p.z,r.no==='price'?'Too pricey':r.no==='dirty'?'No clean rooms':'Sold out','#FCA5A5',true);rigPlay(o.r,r.no==='price'?'ShakeHead':'Shrug',true);o.path=[V(0,0,HALL.z1+1),V(rand(-40,40),0,22.5)];}hook('walkout',r.no);return;}
  if(o){o.st='room';o.room=r.room;o.path=pathToRoom(r.room);floatAt(o.p.x,2.6,o.p.z,'+'+money0(r.rate*r.nights-r.fee),'#4ADE80',true);rigPlay(o.r,'Cheer',true);}
  sfx('coin');burst(DESK.x,1.6,DESK.z+1.5,{n:10,add:true,color:GOLD,spread:1.2,up:3,g:6,life:.7,size:.05});hook('checkin',r);refreshRooms();};
HOOKS.leave=p=>{const o=W.people.find(x=>x.party&&x.party.id===p.id);if(o){o.st='leave';o.gone=1;floatAt(o.p.x,2.4,o.p.z,'Line too long!','#FCA5A5',true);rigPlay(o.r,'Facepalm',true);o.path=[V(0,0,HALL.z1+1),V(rand(-40,40),0,22.5)];}};
/* staff */
function tickStaff(dt){S.staff.forEach(w=>{let o=W.staff[w.id];if(!o&&GLTF.crowd){const r=makeRig(GLTF.crowd,mat(['#F59E0B','#38BDF8','#F8FAFC','#22C55E','#A855F7','#EC4899'][Object.keys(ROLES).indexOf(w.role)],{roughness:.4}),1.32);if(w.role==='house'||w.role==='maint')vest(r);W.g.add(r.root);o=W.staff[w.id]={r,t:0,p:V(-17,0,-1)};}if(!o)return;
    let tgt;const sl=w.slot!=null?SLOTS[w.slot]:null;
    if(w.role==='house'){const k=roomSlots().find(k=>roomState(k)==='dirty');tgt=k!=null?roomBed(k):has('laundry')?V(16.4,0,-1.2):V(-17,0,-1);if(k!=null&&!o.k){o.k=k;}o.k=k;}
    else if(w.role==='maint'){const k=roomSlots().find(k=>(S.st[k].wear||0)>50);tgt=k!=null?roomDoor(k):V(-17,0,-2);}
    else if(sl){tgt=sl.t==='desk'?V(sl.x+(w.id%2?-.9:.9),0,sl.z-.8):sl.t==='bfast'?V(sl.x,0,sl.z-.9):V(sl.x,0,sl.z+1);}else tgt=w.role==='sales'?V(-1,0,8):V(-17,0,-1+(w.id%3));
    if(!o.tgt||o.tgt.distanceTo(tgt)>1)o.route=routeTo(o.p,tgt);o.tgt=tgt;const nx=o.route&&o.route[0];const to=nx||tgt;
    const d=to.clone().sub(o.p);d.y=0;const L=d.length();if(L>.3){d.multiplyScalar(Math.min(L,2.4*dt)/L);o.p.add(d);o.r.root.rotation.y=Math.atan2(d.x,d.z);rigPlay(o.r,o.r.acts.Walk?'Walk':'Idle');}
    else{if(nx)o.route.shift();else{o.r.root.rotation.y=sl&&sl.t!=='desk'?0:Math.PI;o.t-=dt;if(o.t<=0){o.t=rand(2.5,5);rigPlay(o.r,w.role==='house'?pick(['Clap','Nod']):pick(['Nod','Wave','Think']),true);}}}
    o.r.root.position.copy(o.p);o.r.mixer.update(dt);});
  Object.keys(W.staff).forEach(id=>{if(!S.staff.find(w=>w.id===+id)){W.g.remove(W.staff[id].r.root);delete W.staff[id];}});}
/* simple routing: lobby ↔ corridor ↔ wing via the central aisle */
function routeTo(a,b){const zone=p=>p.z<HALL.z0?'wing':p.z<-4?'cor':'lobby';const za=zone(a),zb=zone(b);if(za===zb)return [b];
  const pts=[];if(za==='lobby'){pts.push(V(-.5,0,-1.5));}if(za==='wing'){pts.push(V(-.5,0,HALL.z0-1.5));}
  if(zb==='cor'||za==='cor'){pts.push(V(-.5,0,corridorZ));}if(zb==='wing'){pts.push(V(-.5,0,HALL.z0+1),V(-.5,0,HALL.z0-1.5));}if(zb==='lobby'){pts.push(V(-.5,0,-1.5));}
  if(zb==='cor'){pts.push(V(b.x,0,corridorZ));}pts.push(b);return pts;}
function tickWorld(dt,t){W.slots.forEach((w,i)=>{const u=w.G.userData;if(u.water)u.water.offset.x=(t*.02)%1;if(u.drums)u.drums.forEach((d,j)=>d.rotation.z+=dt*(3+j));if(u.fire)u.fire.material.emissiveIntensity=1.6+Math.sin(t*12+i)*.5;if(u.disco)u.disco.rotation.y+=dt;});
  W.swim.forEach(s=>{s.m.position.x+=s.d*s.sp*dt;if(Math.abs(s.m.position.x)>s.pw/2-.5)s.d*=-1;s.m.position.y=.36+Math.sin(t*4+s.sp)*.04;});
  SLOTS.forEach((sl,i)=>{if(S&&S.st[i])return;const g0=W.slots[i].G.children[0];if(!g0||!g0.userData.sign)return;g0.userData.sign.visible=Math.hypot(P.pos.x-sl.x,P.pos.z-sl.z)<8||camS.over||UI.panel==='build';g0.userData.sign.position.y=1.3+Math.sin(t*2+i)*.06;});
  if(W.neon)W.neon.material.opacity=.88+.12*Math.sin(t*6);
  W.front.visible=!(titleOn()||P.pos.z<HALL.z1-.5&&camS.mode==='play'&&!camS.over||RUSH.on);}
let starKey='';function refreshStarSign(){if(!S||!W.starSign)return;const k=Math.round(S.rating*2)/2;if(k+''===starKey)return;starKey=k+'';W.front.remove(W.starSign);const n=Math.round(S.rating);const s=signMesh([{t:'★'.repeat(n)+'☆'.repeat(5-n),size:80,color:'#FDE68A',weight:800}],2.8,.6,{bg:'#0B0F14',w:460,h:100});s.position.set(0,5.9,HALL.z1+.32);W.front.add(s);W.starSign=s;
  if(W.rustyPrice){W.rusty.remove(W.rustyPrice);const p=signMesh([{t:'FROM '+money0(rustyRate('single')),size:72,color:'#111',weight:800}],2.6,.9,{bg:'#FDE047',w:420,h:140});p.position.set(36.2,4.6,15.12);W.rusty.add(p);W.rustyPrice=p;}}
function refreshWear(){if(!S)return;refreshRooms();SLOTS.forEach(sl=>{if(isRoom(sl.t))return;const w=W.slots[sl.i],st=S.st[sl.i];const lvl=st&&st.wear>=100?2:st&&st.wear>60?1:0;if(w.wearLvl===lvl)return;w.wearLvl=lvl;if(w.wearSign){W.g.remove(w.wearSign);w.wearSign=null;}
  if(lvl){const s=signMesh([{t:lvl===2?'BROKEN':'WORN',size:48,color:'#fff',weight:800}],1.3,.42,{bg:lvl===2?'#DC2626':'#CA8A04',w:300,h:96});s.position.set(sl.x,2.8,sl.z);W.g.add(s);w.wearSign=s;}});}
