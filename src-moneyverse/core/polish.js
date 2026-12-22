/* =====================================================================
   MONEYBOT TYCOON KIT · polish layer (shared by BotFashion, BotGym,
   BotSports): gradient sky + day→golden hour→dusk, sunbeams, dust,
   evening lamp glow, player glow ring, cinematic fly-in, level-up orbit.
   Each game sets KIT = {indoor, dayFrac(), lampMats, accent} in data.js.
   ===================================================================== */
const PX={rays:[],dust:null,ring:null,sky:null,k:1,fly:null};
const addM=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false},o||{}));
function buildPolish(){const H=hallBounds(),low=Q.t<1;
  if(!KIT.indoor){const sky=new THREE.Mesh(new THREE.SphereGeometry(500,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
      uniforms:{dusk:{value:0},night:{value:0}},vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float dusk,night;varying vec3 vP;void main(){float y=vP.y;vec3 top=mix(vec3(.23,.49,.85),vec3(.16,.2,.45),dusk),mid=mix(vec3(.62,.79,.94),vec3(.98,.62,.42),dusk),bot=mix(vec3(.96,.86,.72),vec3(1.,.5,.3),dusk);
        vec3 c=y>.1?mix(mid,top,smoothstep(.1,.6,y)):mix(bot,mid,smoothstep(-.05,.1,y));vec3 sd=normalize(vec3(-.6,mix(.35,.05,dusk),.7));float s=max(dot(vP,sd),0.);c+=vec3(1.,.8,.5)*(pow(s,40.)*.9+pow(s,5.)*.18*(1.+dusk));
        c=mix(c,mix(vec3(.03,.05,.12),vec3(.12,.1,.2),smoothstep(-.1,.3,y)),night);gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;scene.add(sky);PX.sky=sky;scene.background=null;}
  /* sunbeams from the side windows */
  const rayT=canvasTex(64,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,240,205,.6)');g.addColorStop(1,'rgba(255,240,205,0)');c.fillStyle=g;c.fillRect(0,0,w,h);const gx=c.createLinearGradient(0,0,w,0);gx.addColorStop(0,'rgba(0,0,0,1)');gx.addColorStop(.5,'rgba(0,0,0,0)');gx.addColorStop(1,'rgba(0,0,0,1)');c.globalCompositeOperation='destination-out';c.fillStyle=gx;c.fillRect(0,0,w,h);});
  if(!KIT.indoor)for(let z=H.z0+5;z<H.z1-3;z+=6.5)[-1,1].forEach(sd=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,13),addM('#FFF1CF',{map:rayT,opacity:.3}));m.position.set(sd*(H.x1-5),4.6,z);m.rotation.set(0,0,-sd*.6);W.g.add(m);PX.rays.push(m);});
  /* arena / interior beams for indoor games */
  if(KIT.indoor)for(let i=0;i<6;i++){const piv=new THREE.Group();piv.position.set(-15+i*6,22,(i%2?-14:14));W.g.add(piv);const cone=new THREE.Mesh(new THREE.ConeGeometry(2.6,24,24,1,true),addM(i%2?KIT.accent:'#FFFFFF',{opacity:.05}));cone.position.y=-12;piv.add(cone);PX.rays.push(piv);}
  /* floating dust */
  if(!low){const N=Q.t>=2?600:300,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=rand(H.x0,H.x1);pos[i*3+1]=rand(.5,KIT.indoor?18:8);pos[i*3+2]=rand(H.z0,H.z1);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const dot=canvasTex(32,32,c=>{const r=c.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,240,210,1)');r.addColorStop(1,'rgba(255,240,210,0)');c.fillStyle=r;c.fillRect(0,0,32,32);});
    PX.dust=new THREE.Points(geo,new THREE.PointsMaterial({size:.12,map:dot,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));W.g.add(PX.dust);}
  PX.ring=new THREE.Mesh(new THREE.RingGeometry(.55,.72,40),addM(KIT.accent,{opacity:.5}));PX.ring.rotation.x=-Math.PI/2;scene.add(PX.ring);}
function tickPolish(dt,t){let dusk=0,night=0;if(!KIT.indoor&&S&&!S.demo){const f=KIT.dayFrac();dusk=clamp((f-.72)/.2,0,1);night=clamp((f-.93)/.07,0,1)*.6;}
  PX.k=lerp(PX.k,dusk,1-Math.exp(-2*dt));const d=PX.k;if(PX.sky){PX.sky.material.uniforms.dusk.value=d;PX.sky.material.uniforms.night.value=night;}
  if(!KIT.indoor&&!(typeof SHOW!=='undefined'&&SHOW.on)){sun.intensity=(CFG.sunI||1.6)-.7*d-.5*night;hemi.intensity=(CFG.hemiI||.5)-.15*d;sun.color.setRGB(1,1-.22*d,1-.4*d);}
  (KIT.lampMats||[]).forEach(m=>m.emissiveIntensity=(m.userData.base||1)*(1+2.2*d));
  PX.rays.forEach((r,i)=>{if(KIT.indoor){r.rotation.z=Math.sin(t*.4+i)*.35;r.rotation.x=Math.cos(t*.3+i*1.7)*.25;r.children[0].material.opacity=W.game?.09:.035;}else r.material.opacity=(.2+.08*Math.sin(t*.6+i))*(1-d*.4)*(1-night);});
  if(PX.dust){PX.dust.rotation.y=Math.sin(t*.03)*.05;PX.dust.position.y=Math.sin(t*.2)*.3;}
  if(PX.ring&&P.rig){PX.ring.visible=P.rig.root.visible&&camS.mode==='play';PX.ring.position.set(P.pos.x,.04,P.pos.z);PX.ring.material.opacity=.35+.15*Math.sin(t*4);PX.ring.scale.setScalar(1+.06*Math.sin(t*4));}
  if(PX.fly)tickFly(dt);}
/* cinematic fly-in: street → overhead → behind the player */
function flyIn(pts,done){if(!SET.motion||PARAMS.has('test')){done&&done();return;}PX.fly={pts,i:0,t:0,done};camS.mode='cine';camS.cineHard=false;camS.cinePos=pts[0][0].clone();camS.cineLook=pts[0][1].clone();camera.position.copy(pts[0][0]);$('#letter')&&$('#letter').classList.add('on');
  const skip=()=>{if(PX.fly){PX.fly.t=1e9;PX.fly.i=PX.fly.pts.length;}};PX.skip=skip;addEventListener('pointerdown',skip,{once:true});addEventListener('keydown',skip,{once:true});}
function tickFly(dt){const F=PX.fly;F.t+=dt;const seg=2.2;const i=Math.floor(F.t/seg);if(i>=F.pts.length-1){PX.fly=null;camS.mode='play';$('#letter')&&$('#letter').classList.remove('on');F.done&&F.done();return;}
  camS.cinePos=F.pts[i+1][0];camS.cineLook=F.pts[i+1][1];}
/* level-up orbit around the player */
function celebrate(title){if(!SET.motion||PARAMS.has('test')){confetti(240);return;}camS.cinePos=camera.position.clone();camS.cineLook=V(P.pos.x,1.4,P.pos.z);camS.mode='cine';camS.cineHard=false;let k=0;const iv=setInterval(()=>{k+=.04;const a=k*2.4;camS.cinePos=V(P.pos.x+Math.sin(a)*7,3.4+k,P.pos.z+Math.cos(a)*7);camS.cineLook=V(P.pos.x,1.4,P.pos.z);if(k>=1.6){clearInterval(iv);camS.mode='play';}},40);
  rigPlay(P.rig,'Cheer',true);confetti(320);for(let i=0;i<5;i++)setTimeout(()=>burst(P.pos.x,2,P.pos.z,{n:30,add:true,color:pick([KIT.accent,'#FACC15','#39E75F','#FFFFFF']),spread:4,up:6,g:6,life:1.4,size:.07}),i*180);}
