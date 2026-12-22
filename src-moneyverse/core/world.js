/* =====================================================================
   MONEYVERSE CORE · world. One bright place you see whole (BotGym style):
   four areas that unlock, glowing spots you build on, a crew that works,
   customers outside as you grow. Props come from each game's CFG recipes.
   ===================================================================== */
const W={g:null,picks:[],padG:[],crew:[],fans:[],lamps:[],wall:null};
let BRAND=CFG.accent;
const fnt=(px,w)=>`${w||800} ${px}px 'Barlow Condensed','Arial Narrow',sans-serif`;
function solid(){}function walkClamp(){}
function hallCenter(){return W.center();}function hallBounds(){return {x0:-12,x1:12,z0:-11,z1:11};}
W.center=()=>{if(!S)return V(0,0,0);const own=ROOMS2.filter((r,i)=>S.rooms[i]);
  const xs=own.map(r=>r.x),zs=own.map(r=>r.z);return V((Math.min(...xs)+Math.max(...xs))/2,0,(Math.min(...zs)+Math.max(...zs))/2+1);};
function frameCam(){if(!S)return;const n=S.rooms.filter(Boolean).length;camS.dist=[16,22,27,31][n-1];camS.pitch=[.72,.76,.8,.84][n-1];}
function canvasMesh(w,h,px,draw,opts){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);
  draw(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial(Object.assign({map:t,transparent:true,toneMapped:false},opts||{})));
  m.userData.cv=c;m.userData.tex=t;return m;}
function neon(text,col,w){return canvasMesh(w,w*.2,1024,(g,W2,H)=>{g.font=fnt(150);g.textAlign='center';g.textBaseline='middle';
  g.shadowColor=col;g.shadowBlur=36;g.fillStyle='#FFF7F9';for(let i=0;i<3;i++)g.fillText(text,W2/2,H/2+6);});}
function tagSign(text,sub,col){return canvasMesh(2.6,.9,520,(g,w,h)=>{g.fillStyle='rgba(10,14,22,.92)';
  g.beginPath();g.roundRect(4,4,w-8,h-8,26);g.fill();g.strokeStyle=col;g.lineWidth=7;g.stroke();
  g.textAlign='center';g.fillStyle='#fff';g.font=fnt(64);g.fillText(text,w/2,h*.46);
  if(sub){g.fillStyle=col;g.font=fnt(50);g.fillText(sub,w/2,h*.86);}});}
function glowM(c,i){const m=mat(c,{emissive:c,emissiveIntensity:i||1.4});m.userData.base=i||1.4;W.lamps.push(m);return m;}
const colOf=c=>c==='A'?BRAND:c;

function buildWorld(){
  const g=new THREE.Group();scene.add(g);W.g=g;W.picks=[];W.padG=[];W.lamps=[];W.crew=[];W.fans=[];
  BRAND=(S&&S.col)||CFG.accent;const out=CFG.outdoor;
  const SCN=typeof SCENE!=='undefined'&&SCENE.world?SCENE.world(g):null;
  if(!SCN){
  const lot=new THREE.Mesh(new THREE.PlaneGeometry(110,80),mat(CFG.ground||'#525B66',{roughness:.95}));lot.rotation.x=-Math.PI/2;lot.position.y=-.02;lot.receiveShadow=true;g.add(lot);
  [[-34,0],[34,0]].forEach(([x,z])=>{const gr=new THREE.Mesh(new THREE.PlaneGeometry(26,70),mat(CFG.verge||'#5FAE57',{roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.set(x,-.01,z);g.add(gr);});
  const walk=new THREE.Mesh(new THREE.PlaneGeometry(44,5),mat(CFG.walk||'#A3ABB5',{roughness:.9}));walk.rotation.x=-Math.PI/2;walk.position.set(0,0,13.5);g.add(walk);
  for(let k=0;k<10;k++){const x=pick([-1,1])*rand(15,30),z=rand(-14,16);cy(g,.18,1.2,x,0,z,mat('#6B4A2E'));const t=new THREE.Mesh(new THREE.ConeGeometry(1.2,2.6,8),mat('#3F8F46'));t.position.set(x,2.4,z);t.castShadow=true;g.add(t);}
  ROOMS2.forEach((R,i)=>buildRoom(g,R,i));
  if(!out){const wallM=mat(CFG.wallCol||'#E5E7EB',{roughness:.9}),sideM=mat('#CBD5E1',{roughness:.9});
    bx(g,22.6,3.6,.3,0,0,-10.15,wallM,false);bx(g,.3,1.6,20.6,-11.15,0,0,sideM,false);bx(g,.3,1.6,20.6,11.15,0,0,sideM,false);
    bx(g,22.9,.18,.5,0,3.6,-10.15,mat(BRAND),false);bx(g,22.6,.5,.3,0,0,10.15,mat('#9CA3AF'),false);
    for(let x=-11;x<=11;x+=2.75)bx(g,.12,2.2,.12,x,.5,10.15,mat('#64748B'),false);}
  else{/* a fence and a big billboard instead of walls */
    const fm=mat('#8B6B47');for(let x=-11;x<=11;x+=1.1){cy(g,.06,.9,x,0,-10.2,fm);cy(g,.06,.9,x,0,10.2,fm);}
    for(let z=-10;z<=10;z+=1.1){cy(g,.06,.9,-11.2,0,z,fm);cy(g,.06,.9,11.2,0,z,fm);}
    bx(g,22.4,.08,.08,0,.75,-10.2,fm,false);bx(g,22.4,.08,.08,0,.75,10.2,fm,false);bx(g,.08,.08,20.4,-11.2,.75,0,fm,false);bx(g,.08,.08,20.4,11.2,.75,0,fm,false);
    [-2.6,2.6].forEach(x=>cy(g,.12,3.4,x,0,-10.6,mat('#374151')));bx(g,6,2.8,.2,0,3.0,-10.7,mat('#111827'),false);}
  }else ROOMS2.forEach((R,i)=>buildRoom(g,R,i));
  const nm=neon((S&&S.name||CFG.title).toUpperCase(),BRAND,12);nm.position.set(0,out?6.3:4.6,out?-10.55:-10.0);g.add(nm);
  const sw=canvasMesh(out?5.6:4.4,out?2.6:2.2,640,()=>{});sw.position.set(0,out?3.0+1.4:2.2,out?-10.58:-9.98);g.add(sw);W.wall=sw;kitPickable(sw,'wall');
  if(SCN&&SCN.place)SCN.place(nm,sw);drawWall();
  if(!out)bx(g,4.7,2.5,.12,0,1.05,-10.04,mat('#0B0F15'),false);
  (CFG.decor||(()=>{}))(g);
  buildPads();buildCrew();buildFans();frameCam();KIT.lampMats=W.lamps;}
function buildRoom(g,R,i){
  const own=S?S.rooms[i]:i===0,G=new THREE.Group();G.position.set(R.x,0,R.z);g.add(G);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(10.6,9.6),mat(own?R.floor:'#3B4048',{roughness:.85}));
  fl.rotation.x=-Math.PI/2;fl.position.y=.01;fl.receiveShadow=true;G.add(fl);
  const dv=mat(own?R.wall:'#4B5563',{roughness:.9}),hh=CFG.outdoor?.5:1.1;
  if(R.x<0)bx(G,.2,hh,3.4,5.3,0,-3.1,dv,false),bx(G,.2,hh,3.4,5.3,0,3.1,dv,false);
  if(R.z>0)bx(G,3.6,hh,.2,-3.3,0,-4.8,dv,false),bx(G,3.6,hh,.2,3.3,0,-4.8,dv,false);
  const roomDone=typeof SCENE!=='undefined'&&SCENE.room&&SCENE.room(G,R,i,own,fl);
  if(own&&R.decor&&!roomDone)R.decor(G);
  if(!own){const sh=new THREE.Mesh(new THREE.PlaneGeometry(10.6,9.6),new THREE.MeshBasicMaterial({color:CFG.lockTint||'#0B0F15',transparent:true,opacity:CFG.lockAlpha||.55}));
    sh.rotation.x=-Math.PI/2;sh.position.y=.03;G.add(sh);
    const s=tagSign('🔒 '+R.n.toUpperCase(),CFG.lockWord+' · '+mny(R.cost),'#FACC15');s.scale.set(1.5,1.5,1.5);s.position.set(0,2.2,0);
    s.userData.bob=1;G.add(s);kitPickable(fl,'room:'+i);kitPickable(s,'room:'+i);}}
function buildPads(){
  PADS.forEach((p,i)=>{const G=new THREE.Group();G.position.set(p.x,0,p.z);W.g.add(G);W.padG[i]=G;
    if(!S||!S.rooms[p.r])return;const tier=padTier(i);
    if(!tier){const st=ST[p.t],c=st.cost[0];
      const pad=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({color:'#FACC15',transparent:true,opacity:.22}));
      pad.rotation.x=-Math.PI/2;pad.position.y=.04;G.add(pad);
      const ring=new THREE.Mesh(new THREE.RingGeometry(1.0,1.12,40),new THREE.MeshBasicMaterial({color:'#FACC15',transparent:true,opacity:.8}));
      ring.rotation.x=-Math.PI/2;ring.position.y=.05;G.add(ring);G.userData.ring=ring;
      const s=tagSign(st.i+' '+st.n.toUpperCase(),c?mny(c):'FREE','#FACC15');s.scale.set(.62,.62,.62);s.position.set(0,1.25,0);s.userData.bob=1;G.add(s);}
    else buildProp(p.t,tier,G);
    kitPickable(G,'pad:'+i);});}
function recipe(G,list){(list||[]).forEach(s=>{const k=s[0];
  if(k==='b')bx(G,s[1],s[2],s[3],s[4],s[5],s[6],mat(colOf(s[7]),s[8]||{}));
  else if(k==='c')cy(G,s[1],s[2],s[3],s[4],s[5],mat(colOf(s[6]),s[7]||{}));
  else if(k==='s')sp(G,s[1],s[2],s[3],s[4],mat(colOf(s[5])));
  else if(k==='cn'){const m=new THREE.Mesh(new THREE.ConeGeometry(s[1],s[2],10),mat(colOf(s[6])));m.position.set(s[3],s[4]+s[2]/2,s[5]);m.castShadow=true;G.add(m);}
  else if(k==='rf'){const m=new THREE.Mesh(new THREE.ConeGeometry(s[1],s[2],4),mat(colOf(s[6])));m.rotation.y=Math.PI/4;m.position.set(s[3],s[4]+s[2]/2,s[5]);m.castShadow=true;G.add(m);}
  else if(k==='g'){const m=new THREE.Mesh(new THREE.PlaneGeometry(s[1],s[2]),glowM(colOf(s[6]),s[7]||1.2));m.position.set(s[3],s[4],s[5]);if(s[8])m.rotation.x=s[8];G.add(m);}
  else if(k==='gs')sp(G,s[1],s[2],s[3],s[4],glowM(colOf(s[5]),s[6]||1.6));
  else if(k==='n'){const t=tagSign(s[1],'',colOf(s[5]));t.scale.setScalar(s[6]||.5);t.position.set(s[2],s[3],s[4]);G.add(t);}
  else if(k==='spin'){const r=new THREE.Group();r.position.set(s[1],s[2],s[3]);r.userData.spin=s[4]||1;G.add(r);recipe(r,s[5]);}});}
function buildProp(t,tier,G){const st=ST[t];
  if(typeof SCENE!=='undefined'&&SCENE.prop&&SCENE.prop(t,tier,G))return;
  recipe(G,st.prop);if(tier>=2)recipe(G,st.prop2);if(tier>=3)recipe(G,st.prop3);if(tier>=4)recipe(G,st.prop4);
  G.scale.setScalar(1+.05*(tier-1));}
function seatOf(t,n){const b=builtOf(t)[n];if(!b)return null;return V(b.p.x,0,b.p.z+.95);}
function buildCrew(){
  if(!S||!GLTF.crowd)return;
  const add=(pos,ry,anim,i)=>{if(!pos)return;const r=makeRig(GLTF.crowd,MB.crew[i%MB.crew.length],1.5);
    r.root.position.copy(pos);r.root.rotation.y=ry;W.g.add(r.root);if(anim)rigPlay(r,anim);W.crew.push(Object.assign(r,{anim}));};
  const n=workerCount();for(let k=0;k<n;k++)add(seatOf(CFG.deskType,(k+1)%Math.max(1,desks().length))||seatOf(CFG.deskType,k),Math.PI,null,k);
  let j=5;Object.keys(STAFF).forEach(k=>{if(k===CFG.workerKey||!S.staff[k])return;const c=W.center();add(V(c.x-3+j%4*2,0,c.z+3.4),Math.PI*.9,'Think',j++);});}
function buildFans(){
  if(!S||!GLTF.crowd)return;
  const n=clamp(Math.floor(S.totals.jobs*.8+S.rep/12-3),0,18);
  for(let k=0;k<n;k++){const r=makeRig(GLTF.crowd,MB.crew[k%MB.crew.length],1.3);
    r.root.position.set(rand(-9,9),0,rand(11.6,15));r.root.rotation.y=Math.PI+rand(-.4,.4);W.g.add(r.root);W.fans.push(Object.assign(r,{t:rand(1,5)}));}}
function placeMe(){if(!P.rig)return;const s=seatOf(CFG.deskType,0)||V(-3,0,3);P.rig.root.position.copy(s);P.pos.copy(s);P.rig.root.rotation.y=Math.PI;}
function drawWall(){
  const m=W.wall;if(!m)return;const c=m.userData.cv,g=c.getContext('2d'),w=c.width,h=c.height;
  g.fillStyle='#0B0F15';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=BRAND;g.font=fnt(h*.13);g.fillText(CFG.wallTitle,w/2,h*.16);
  g.fillStyle='#fff';g.font=fnt(h*.4);g.fillText(S?mny(S.totals.rev):'$0',w/2,h*.5);
  g.fillStyle='#4ADE80';g.font=fnt(h*.11);g.fillText(S?`${mny(passiveDay())}/DAY · #${myPlace()} · ${'★'.repeat(clamp(Math.round(S.rep/20),1,5))}`:'',w/2,h*.84);
  m.userData.tex.needsUpdate=true;}
function cleanPolish(){if(typeof SCENE!=='undefined'&&SCENE.look){SCENE.look();return;}(PX.rays||[]).forEach(r=>r.parent&&r.parent.remove(r));PX.rays=[];
  if(PX.dust)PX.dust.visible=false;if(PX.sky)PX.sky.visible=false;scene.environment=null;scene.background=new THREE.Color(CFG.sky||'#9CC3E6');
  scene.fog=new THREE.Fog(CFG.sky||'#9CC3E6',70,200);}
W.refresh=()=>{if(!W.g)return;scene.remove(W.g);if(PX.ring)scene.remove(PX.ring);if(PX.sky)scene.remove(PX.sky);buildWorld();buildPolish();cleanPolish();placeMe();};
W.workPos=()=>seatOf(CFG.deskType,0)||V();
W.wallPos=()=>V(0,3,-9.6);
W.tapFX=()=>{if(typeof SCENE!=='undefined'&&SCENE.tap&&SCENE.tap())return;const p=W.workPos();burst(p.x,1.3,p.z-.3,{n:3,add:true,color:BRAND,spread:.5,up:1.5,g:4,life:.4,size:.04});
  if(P.rig&&Math.random()<.25)rigPlay(P.rig,pick(['Nod','Clap']),true);};
let wallT=0,popT=0;
function tickWorld(dt,t){
  W.g&&W.g.traverse(o=>{if(o.userData.bob)o.position.y=(o.userData.by??(o.userData.by=o.position.y))+Math.sin(t*2+o.id)*.08;
    if(o.userData.spin)o.rotation.y+=dt*o.userData.spin;});
  W.padG.forEach(G=>{if(G&&G.userData.ring)G.userData.ring.material.opacity=.45+Math.sin(t*4)*.35;});
  W.crew.forEach(c=>{c.mixer.update(dt);if(!c.anim&&Math.random()<dt*.15)rigPlay(c,pick(['Nod','Think']),true);});
  W.fans.forEach(f=>{f.mixer.update(dt);f.t-=dt;if(f.t<=0){f.t=rand(2,6);rigPlay(f,pick(['Cheer','Wave','Clap','Jump']),true);}});
  if(P.rig)P.rig.mixer.update(dt);
  if(typeof SCENE!=='undefined'&&SCENE.tick)SCENE.tick(dt,t);
  wallT-=dt;if(wallT<=0){wallT=.6;drawWall();}
  popT-=dt;if(S&&!S.demo&&popT<=0){popT=1.4;if(S.pendCash>=1){const n=S.pendCash;S.pendCash=0;kitFloatEl('#stats .stat.cash','+'+mny(n),'#4ADE80');}}}
