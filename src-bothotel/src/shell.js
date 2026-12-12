let bootTipT=0;
function bootProg(p){const f=$('#loadfill');if(f)f.style.width=p+'%';const b=$('#bootPct');if(b)b.textContent=Math.round(p)+'%';const m=BOOT_MSG.filter(x=>x[0]<=p).pop(),el=$('#bootMsg');if(el)el.textContent=m[1];}
function bootTips(){const el=$('#bootTip');if(!el)return;let i=Math.floor(Math.random()*BOOT_TIPS.length);const f=()=>{el.style.opacity=0;setTimeout(()=>{el.textContent=BOOT_TIPS[i++%BOOT_TIPS.length];el.style.opacity=1;},260);};f();bootTipT=setInterval(f,3800);}
function bootDone(){clearInterval(bootTipT);bootProg(100);const b=$('#boot');if(!b)return;setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),800);},Math.max(250,(PARAMS.has('test')?0:1600)-performance.now()));}
