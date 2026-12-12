(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const frame = $('gameFrame');
  const params = new URLSearchParams(location.search);
  const gameId = params.get('game');
  const previewMode = params.get('preview') === '1';
  const launchpadCandidates = new Set(['fraud-or-nah', 'botstocks', 'botmarket', 'the-come-up', 'botu', 'botbank', 'botfactory', 'botpark', 'botstudio', 'botmotors', 'bot-diner', 'bot-tycoon', 'botsports', 'botsports-football', 'botsports-baseball', 'botsports-soccer', 'botfashion', 'botgym', 'bot-shot-pro', 'bottube', 'bothotel', 'botfarms', 'botconstruction', 'botestates', 'botlabs']);
  let game = null;
  let muted = false;
  let paused = false;
  const catalogBase = new URL('../moneybot-official/', location.href);

  function progress() {
    try { return { xp:0,lvl:1,games:{},...JSON.parse(localStorage.getItem('mb_progress_v2') || '{}')}; }
    catch { return { xp:0,lvl:1,games:{} }; }
  }
  function saveProgress(p) { localStorage.setItem('mb_progress_v2', JSON.stringify(p)); }
  function renderProgress() {
    const p = progress(); const req = p.lvl * 100;
    $('levelValue').textContent = p.lvl;
    $('gamesExplored').textContent = Object.keys(p.games || {}).length;
    $('xpFill').style.width = `${Math.min(100,(p.xp/req)*100)}%`;
  }
  function awardLaunch() {
    const p = progress();
    if (!p.games) p.games = {};
    if (!p.games[game.title]) { p.games[game.title] = { plays:0,first:Date.now() }; p.xp += 20; }
    p.games[game.title].plays = (p.games[game.title].plays || 0) + 1;
    p.games[game.title].last = Date.now();
    while (p.xp >= p.lvl * 100) { p.xp -= p.lvl * 100; p.lvl += 1; }
    saveProgress(p); renderProgress();
  }
  function favorites() { try{return JSON.parse(localStorage.getItem('mb_favorites_v1')||'[]')}catch{return[]} }
  function renderFavorite() { const on=favorites().includes(gameId); $('favoriteButton').setAttribute('aria-pressed',String(on)); $('favoriteButton').firstChild.nodeValue=on?'★':'☆'; }
  function toast(text) { const el=$('toast'); el.textContent=text; el.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove('show'),2200); }
  function send(type, detail={}) { if (frame.contentWindow) frame.contentWindow.postMessage({source:'moneybot-player',type,detail}, location.origin); }
  function loadGame() {
    $('preflight').hidden = true; $('loading').classList.add('active');
    frame.src = new URL(game.url, catalogBase).href;
    awardLaunch();
  }
  frame.addEventListener('load', () => { frame.classList.add('ready'); $('loading').classList.remove('active'); frame.focus(); send('moneybot:player-ready',{muted}); });
  $('launchButton').addEventListener('click', loadGame);
  $('restartButton').addEventListener('click', () => { if(!game)return; send('moneybot:restart'); setTimeout(()=>{frame.src=frame.src},80); toast('Run restarted'); });
  $('pauseButton').addEventListener('click', togglePause);
  $('resumeButton').addEventListener('click', togglePause);
  function togglePause() { paused=!paused; $('pauseLayer').hidden=!paused; $('pauseButton').setAttribute('aria-pressed',String(paused)); send(paused?'moneybot:pause':'moneybot:resume'); if(!paused) frame.focus(); }
  $('muteButton').addEventListener('click', () => { muted=!muted; $('muteButton').setAttribute('aria-pressed',String(muted)); $('muteButton').firstChild.nodeValue=muted?'Muted':'Sound'; send('moneybot:mute',{muted}); toast(muted?'Sound muted':'Sound on'); });
  $('favoriteButton').addEventListener('click', () => { const f=favorites(),i=f.indexOf(gameId); if(i>=0)f.splice(i,1);else f.unshift(gameId);localStorage.setItem('mb_favorites_v1',JSON.stringify(f));renderFavorite();toast(i>=0?'Removed from favorites':'Added to favorites'); });
  $('fullscreenButton').addEventListener('click', async () => { try { if(!document.fullscreenElement) await $('player').requestFullscreen(); else await document.exitFullscreen(); } catch { toast('Full screen is unavailable here'); } });
  $('shareButton').addEventListener('click', async () => { const data={title:`${game.title} — MoneyBot Games`,text:`I played ${game.title}, an original MoneyBot money game.`,url:location.href}; try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(location.href);toast('Game link copied');}}catch{} });
  window.addEventListener('keydown', e => { if(e.key==='Escape'&&!$('preflight').hidden){location.href='../moneybot-official/';return} if(e.key==='Escape')togglePause(); });
  window.addEventListener('message', e => { if(e.origin!==location.origin||e.source!==frame.contentWindow)return; const d=e.data||{}; if(d.type==='moneybot:run-complete'){toast(d.detail?.message||'Run complete — progress saved');} });

  fetch('../moneybot-official/data/games.manifest.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('manifest');return r.json()}).then(m=>{
    game=m.games.find(g=>g.id===gameId&&((g.visibility==='public'&&['elite','labs','candidate'].includes(g.releaseTier))||((previewMode||launchpadCandidates.has(g.id))&&['candidate','labs'].includes(g.releaseTier)))); if(!game)throw Error('game');
    if (game.releaseTier !== 'elite') {
      $('playerTier').textContent = game.releaseTier === 'candidate' ? 'Flagship candidate · final review' : 'Studio Labs · experimental build';
      $('learningObjective').insertAdjacentHTML('afterend','<p class="preview-warning">This build is not Elite-reviewed. Expect rough edges and changing mechanics.</p>');
    }
    document.title=`${game.title} — MoneyBot Player`; $('gameTitle').textContent=game.title; $('gameMeta').textContent=`${game.topic.replaceAll('-',' ')} · ${game.playtimeMinutes} min · ${game.difficulty}`; $('preflightTitle').textContent=game.title; $('learningObjective').textContent=game.learningObjective; $('missionTopic').textContent=game.topic.replaceAll('-',' '); $('missionTime').textContent=`${game.playtimeMinutes} min`; $('missionDifficulty').textContent=game.difficulty; $('launchButton').disabled=false; renderFavorite(); renderProgress();
  }).catch(()=>{ $('preflightTitle').textContent='Game unavailable'; $('learningObjective').textContent='This build is not in the public flagship catalog yet.'; $('launchButton').textContent='Back to arcade'; $('launchButton').disabled=false; $('launchButton').onclick=()=>location.href='../moneybot-official/'; });
})();
