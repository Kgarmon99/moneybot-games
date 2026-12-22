/* =====================================================================
   BOTFARMS · the living farm. Models are made in Blender
   (games/farms/blender/farm_assets.py -> assets.glb); this file places
   them, grows the crops you plant, moves the animals and sets the light.
   Hooks: SCENE.load / world / room / prop / look / tick / tap (core/world.js).
   ===================================================================== */
if (THREE.ColorManagement) { THREE.ColorManagement.legacyMode = false; THREE.ColorManagement.enabled = true; }

const SCENE = (() => {
  const FM = {};                 // asset name -> glTF node
  const WIND = { value: 0 };     // shared shader clock
  const windMats = new Map();
  let F = null;                  // per-build state (rebuilt with the world)

  const LOWQ = () => Q.t < 1, MIDQ = () => Q.t < 2;

  /* ---------- loading ---------- */
  async function load() {
    if (!window.MB_GAME_GLB) return;
    const gl = await parseGLB(window.MB_GAME_GLB);
    gl.scene.updateMatrixWorld(true);
    gl.scene.children.forEach((n) => { FM[n.name] = n; });
    gl.scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.transparent || m.opacity < 1) { m.transparent = true; m.depthWrite = false; m.opacity = Math.min(m.opacity, .45); }
      if (/lamp/.test(m.name)) { m.emissiveIntensity = 1.6; m.userData.base = 1.6; }
      m.envMapIntensity = .5;
      if (/roofGrey/.test(m.name)) { m.metalness = 0; m.color.set('#4A4440'); m.roughness = .9; }
    });
    window.MB_GAME_GLB = null; // free the base64 copy
  }

  /* ---------- models ---------- */
  function model(name, o = {}) {
    const src = FM[name];
    if (!src) return null;
    const G = new THREE.Group();
    const c = src.clone(true);
    G.add(c);
    const cast = o.cast !== false && Q.t > 0;
    G.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } });
    if (o.s) G.scale.setScalar(o.s);
    if (o.x !== undefined) G.position.set(o.x, o.y || 0, o.z || 0);
    if (o.ry) G.rotation.y = o.ry;
    return G;
  }

  /* wind sway for leaves and crops: height-weighted, per-instance phase (positions are quantized -1..1). */
  function windMat(m, amp) {
    const key = m.uuid + amp;
    if (windMats.has(key)) return windMats.get(key);
    const w = m.clone();
    w.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 ph = instanceMatrix[3].xz;
        #else
          vec2 ph = modelMatrix[3].xz;
        #endif
        float hh = clamp(position.y * .5 + .5, 0., 1.);
        float sw = sin(uWind * 1.7 + ph.x * .6 + ph.y * .45) + .4 * sin(uWind * 3.1 + ph.y);
        transformed.x += sw * hh * hh * ${amp.toFixed(3)};
        transformed.z += cos(uWind * 1.3 + ph.x * .5) * hh * hh * ${(amp * .55).toFixed(3)};`);
    };
    w.customProgramCacheKey = () => 'wind' + amp;
    windMats.set(key, w);
    return w;
  }

  /* one InstancedMesh per primitive of an asset: [{x,z,y,ry,s,sy}] */
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
  function inst(name, list, o = {}) {
    const src = FM[name];
    const G = new THREE.Group();
    if (!src || !list.length) return G;
    src.updateMatrixWorld(true);
    src.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const mat = o.wind && /leaf|lettuce|corn|wheat|pumpkin|berry|straw|carrot/i.test(mesh.material.name + name)
        ? windMat(mesh.material, o.wind) : mesh.material;
      const im = new THREE.InstancedMesh(mesh.geometry, mat, list.length);
      list.forEach((p, i) => {
        _e.set(0, p.ry || 0, 0); _q.setFromEuler(_e);
        _s.set(p.s || 1, (p.s || 1) * (p.sy || 1), p.s || 1);
        _m.compose(_v.set(p.x, p.y || 0, p.z), _q, _s).multiply(mesh.matrixWorld);
        im.setMatrixAt(i, _m);
      });
      im.castShadow = !!o.cast && Q.t > 0;
      im.receiveShadow = true;
      im.frustumCulled = false;
      G.add(im);
    });
    return G;
  }

  /* ---------- textures ---------- */
  let TEX = null;
  function textures() {
    if (TEX) return TEX;
    const noise = (base, dots, n, rep, px = 256) => canvasTex(px, px, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = .35 + Math.random() * .5;
        const r = Math.random() * 2.2 + .6; g.fillRect(Math.random() * w, Math.random() * h, r, r * (1 + Math.random() * 2)); }
      g.globalAlpha = 1;
    }, rep);
    TEX = {
      grass: noise('#5E9A3C', ['#4F8A33', '#6CA845', '#78B44E', '#4A8030', '#86BC58'], 5200, [60, 60]),
      yard: noise('#6E9E45', ['#8A6B44', '#5F9138', '#9A7E55', '#527F30', '#7DB04E'], 4600, [3, 3]),
      soil: canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#7A4E2C'; g.fillRect(0, 0, w, h);
        for (let r = 0; r < 8; r++) { const y = r * h / 8;
          const gr = g.createLinearGradient(0, y, 0, y + h / 8);
          gr.addColorStop(0, '#5C3A1F'); gr.addColorStop(.5, '#8B5E36'); gr.addColorStop(1, '#5C3A1F');
          g.fillStyle = gr; g.fillRect(0, y, w, h / 8); }
        for (let i = 0; i < 1800; i++) { g.fillStyle = ['#4A2E18', '#9A6B40', '#6B4426'][i % 3]; g.globalAlpha = .5; g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); }
        g.globalAlpha = 1;
      }, [1, 1]),
      road: canvasTex(512, 64, (g, w, h) => {
        g.fillStyle = '#B48B5A'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1600; i++) { g.fillStyle = ['#9C7647', '#C9A36F', '#A9824F', '#8E6A3E'][i % 4]; g.globalAlpha = .6; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
        g.globalAlpha = .25; g.fillStyle = '#6E5233'; g.fillRect(0, h * .28, w, h * .1); g.fillRect(0, h * .62, w, h * .1);
        g.globalAlpha = 1;
      }, [14, 1]),
    };
    return TEX;
  }

  /* ---------- the world around the plot ---------- */
  const FIELDS = [[-18.6, -2.2], [18.6, -2.2], [-18.6, 7.6], [18.6, 7.6], [-28.5, 2.8]];

  function world(g) {
    const T = textures();
    F = { g, animals: [], fields: [], blades: null, cruiser: null, birds: null, pondW: null };
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.MeshStandardMaterial({ map: T.grass, roughness: 1, envMapIntensity: .35 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -.03; ground.receiveShadow = true; g.add(ground);

    // dirt road in front + the farm lane up to the barn
    const road = new THREE.Mesh(new THREE.PlaneGeometry(140, 4.2), new THREE.MeshStandardMaterial({ map: T.road, roughness: 1 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, -.01, 14.4); road.receiveShadow = true; g.add(road);
    const laneT = T.road.clone(); laneT.needsUpdate = true; laneT.repeat.set(1, 1);
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.6), new THREE.MeshStandardMaterial({ map: laneT, roughness: 1 }));
    lane.rotation.x = -Math.PI / 2; lane.position.set(0, -.005, 11.4); g.add(lane);

    // fence around the plot, with a gate gap at the front
    const fence = [];
    for (let x = -10.8; x <= 10.81; x += 1.2) { fence.push({ x, z: -10.7 }); if (Math.abs(x) > 1.4) fence.push({ x, z: 10.6 }); }
    for (let z = -10.1; z <= 10.1; z += 1.2) { fence.push({ x: -11.5, z, ry: Math.PI / 2 }); fence.push({ x: 11.5, z, ry: Math.PI / 2 }); }
    g.add(inst('fence_seg', fence, { cast: true }));
    [-1.9, 1.9].forEach((x) => { const p = model('sign_post', { x, z: 10.9, s: .55 }); if (p) g.add(p); });

    // the big barn holds the farm's name and the earnings board
    const barn = model('big_barn', { x: 0, z: -17.2, s: 1.45 }); if (barn) g.add(barn);
    const silo = model('silo_2', { x: 6.4, z: -17.8, s: 1.5 }); if (silo) g.add(silo);
    const silo2 = model('silo_1', { x: -6.2, z: -17.2, s: 1.4 }); if (silo2) g.add(silo2);
    const house = model('farmhouse', { x: -19.5, z: -15, s: 1.25, ry: .38 }); if (house) g.add(house);
    const mill = model('windmill', { x: 20.5, z: -15.5, s: 1.3 }); if (mill) g.add(mill);
    if (FM.windmill_blades) {
      const piv = new THREE.Group(); piv.position.set(20.5, 5.95, -14.55); g.add(piv);
      const b = model('windmill_blades', { s: 1.3 }); piv.add(b); F.blades = piv;
    }
    // hay, crates and a scarecrow by the barn; mailbox and lamps on the road
    g.add(inst('hay_round', [{ x: -4.2, z: -12.8, ry: .3 }, { x: -5.4, z: -13.4, ry: -.4 }, { x: 4.8, z: -13, ry: 1.2 }], { cast: true }));
    g.add(inst('hay_square', [{ x: -9, z: -13.6, ry: .1 }, { x: -9, z: -13.6, y: .45, ry: -.15 }, { x: 9.4, z: -13.2, ry: .5 }], { cast: true }));
    const sc = model('scarecrow', { x: -21.5, z: 2.6, ry: .4 }); if (sc) g.add(sc);
    const sc2 = model('scarecrow', { x: 21.8, z: 2.4, ry: -.5 }); if (sc2) g.add(sc2);
    const mb = model('mailbox', { x: 2.6, z: 12.1, ry: Math.PI }); if (mb) g.add(mb);
    g.add(inst('lamp_post', [{ x: -7, z: 12.3 }, { x: 7, z: 12.3, ry: Math.PI }, { x: -21, z: 12.3 }, { x: 21, z: 12.3, ry: Math.PI }], { cast: true }));
    if (!LOWQ()) g.add(inst('fence_white', Array.from({ length: 71 }, (_, i) => ({ x: -42 + i * 1.2, z: 16.9 })).filter((p) => Math.abs(p.x) > 3), {}));

    // pasture with grazing cows (left) and a pig pen by the house
    const past = [];
    for (let x = -40; x <= -24; x += 1.2) { past.push({ x, z: -12.5 }); past.push({ x, z: -4.6 }); }
    for (let z = -11.9; z <= -5.2; z += 1.2) { past.push({ x: -40.4, z, ry: Math.PI / 2 }); past.push({ x: -23.6, z, ry: Math.PI / 2 }); }
    g.add(inst('fence_seg', past, {}));
    const tr = model('trough', { x: -27, z: -6.2 }); if (tr) g.add(tr);
    for (let k = 0; k < (LOWQ() ? 2 : 4); k++) animal('cow', g, { x: -32, z: -8.6 }, 6.5, 3, .9, .6);
    for (let k = 0; k < 2; k++) animal('pig', g, { x: -13.6, z: -13.6 }, 1.4, 1.2, .8, .5);
    const pen = [];
    for (let x = -15.6; x <= -11.6; x += 1.2) { pen.push({ x, z: -15.2 }); pen.push({ x, z: -12 }); }
    g.add(inst('fence_seg', pen, {}));

    // pond with rocks
    const pond = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), new THREE.MeshStandardMaterial({ color: '#3FA7DB', roughness: .08, metalness: .25, transparent: true, opacity: .92 }));
    pond.rotation.x = -Math.PI / 2; pond.position.set(29, .02, -10); pond.scale.set(1.3, 1, 1); g.add(pond); F.pondW = pond;
    const rim = new THREE.Mesh(new THREE.RingGeometry(3.55, 4.1, 40), new THREE.MeshStandardMaterial({ color: '#9C8B6A', roughness: 1 }));
    rim.rotation.x = -Math.PI / 2; rim.position.set(29, .015, -10); rim.scale.set(1.3, 1, 1); g.add(rim);
    g.add(inst('rock', [{ x: 25, z: -12.2, s: 1.2 }, { x: 33.4, z: -8.2, ry: 2 }, { x: 31, z: -13.4, s: .8 }, { x: -13, z: 11.9, s: .7 }, { x: 13.2, z: 12, s: .8, ry: 1 }]));

    // trees: a grove behind the barn, groves on the sides, a far tree line
    const rnd = (a, b) => a + Math.random() * (b - a);
    const trees = { tree_a: [], tree_b: [], pine: [], apple_tree: [] };
    const add = (k, x, z, s) => trees[k].push({ x, z, s, ry: rnd(0, 6.28) });
    const nFar = LOWQ() ? 26 : MIDQ() ? 46 : 70;
    for (let i = 0; i < nFar; i++) { const x = rnd(-70, 70), z = rnd(-46, -26); add(pick(['tree_a', 'tree_b', 'pine', 'pine']), x, z, rnd(1.1, 1.9)); }
    for (let i = 0; i < (LOWQ() ? 8 : 16); i++) add(pick(['tree_a', 'tree_b', 'pine']), rnd(-48, -38) * (i % 2 ? 1 : -1), rnd(-20, 20), rnd(1, 1.6));
    [[-11.5, -21], [-14, -19.5], [12.4, -20.8], [15.6, -19.8], [-24, 13.4], [24.5, 13.6], [-34.6, 11], [35, 6]].forEach(([x, z], i) => add(i < 4 ? 'tree_a' : 'tree_b', x, z, 1.25));
    [[-16.8, -9], [16.9, -9.2], [-26, -18], [26.5, -19.5]].forEach(([x, z]) => add('apple_tree', x, z, 1));
    Object.entries(trees).forEach(([k, l]) => g.add(inst(k, l, { cast: true, wind: LOWQ() ? 0 : .05 })));
    g.add(inst('bush', Array.from({ length: LOWQ() ? 10 : 22 }, () => ({ x: rnd(-34, 34), z: pick([rnd(-25, -21), rnd(18, 26)]), s: rnd(.8, 1.4), ry: rnd(0, 6) })), { wind: LOWQ() ? 0 : .03 }));
    const fl = [];
    for (let x = -10.6; x <= 10.6; x += .8) if (Math.abs(x) > 1.6) fl.push({ x, z: 11.2, ry: x * 3, s: .9 });
    for (let i = 0; i < 26; i++) fl.push({ x: rnd(-36, 36), z: rnd(17.6, 24), ry: rnd(0, 6), s: rnd(.8, 1.3) });
    g.add(inst('flowers', fl, { wind: .06 }));

    // rolling hills on the horizon
    const hm = new THREE.MeshStandardMaterial({ color: '#7DBB55', roughness: 1, flatShading: true });
    const hm2 = new THREE.MeshStandardMaterial({ color: '#69A748', roughness: 1, flatShading: true });
    [[-80, -95, 46, 13], [-25, -110, 58, 15], [40, -100, 50, 12], [100, -95, 52, 14], [-130, -80, 44, 10], [140, -70, 40, 9]].forEach(([x, z, r, h], i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), i % 2 ? hm : hm2);
      m.scale.set(r, h, r * .6); m.position.set(x, -2, z); g.add(m);
    });

    // crop fields outside the fence: what you plant grows here
    FIELDS.forEach(([x, z], i) => {
      const G = new THREE.Group(); G.position.set(x, 0, z); g.add(G);
      const bed = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 7.4), new THREE.MeshStandardMaterial({ map: T.soil, roughness: 1 }));
      bed.rotation.x = -Math.PI / 2; bed.position.y = .005; bed.receiveShadow = true; G.add(bed);
      const edge = [];
      for (let k = -3.3; k <= 3.31; k += 1.1) { edge.push({ x: k, z: -3.9 }); }
      G.add(inst('fence_white', edge, {}));
      G.visible = i < 2 || !LOWQ();
      F.fields.push({ G, key: '', crops: null, pct: -1, ready: false, wig: 0 });
    });

    // a tractor that drives down the road now and then
    const cr = model('tractor_2', { s: .95 }); if (cr) { cr.position.set(-60, 0, 15.3); cr.rotation.y = Math.PI / 2; g.add(cr); F.cruiser = { o: cr, t: 0 }; }

    // birds drifting overhead
    if (!LOWQ()) {
      const bG = new THREE.Group(); g.add(bG);
      const wingM = new THREE.MeshBasicMaterial({ color: '#2C3440', side: THREE.DoubleSide });
      for (let i = 0; i < 7; i++) {
        const b = new THREE.Group();
        [-1, 1].forEach((sd) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(.5, .16), wingM); w.position.x = sd * .25; w.userData.sd = sd; b.add(w); });
        b.userData = { r: 22 + i * 3, a: i * .9, y: 13 + (i % 3) * 2, sp: .05 + i * .006 };
        bG.add(b);
      }
      F.birds = bG;
    }
    return { place };
  }

  /* the farm's name over the barn, the earnings board on its front */
  function place(nm, sw) {
    nm.scale.setScalar(.78); nm.position.set(0, 9.1, -14.4);
    sw.scale.setScalar(.95); sw.position.set(0, 4.95, -13.78);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.8), new THREE.MeshStandardMaterial({ color: '#6E4A28', roughness: .9 }));
    fr.position.set(0, 4.95, -13.8); F.g.add(fr);
  }

  /* ---------- rooms: a tidy yard you own, grass for sale ---------- */
  let yardM = null, saleM = null;
  function room(G, R, i, own, fl) {
    const T = textures();
    yardM = yardM || new THREE.MeshStandardMaterial({ map: T.yard, roughness: 1, envMapIntensity: .35 });
    saleM = saleM || new THREE.MeshStandardMaterial({ map: T.grass, roughness: 1, color: '#cfdcbf', envMapIntensity: .35 });
    G.children.filter((c) => c !== fl).forEach((c) => G.remove(c));
    fl.material = own ? yardM : saleM;
    fl.position.y = .012;
    // low white fence along the inner edges between yards
    const segs = [];
    if (R.x < 0) for (let z = -4.2; z <= 4.21; z += 1.2) if (Math.abs(z) > 1.2) segs.push({ x: 5.3, z, ry: Math.PI / 2 });
    if (R.z > 0) for (let x = -4.8; x <= 4.81; x += 1.2) if (Math.abs(x) > 1.2) segs.push({ x, z: -4.8 });
    if (segs.length) G.add(inst('fence_white', segs, {}));
    if (own) {
      const fx = [[-4.6, -4.2], [4.6, 4.0], [-4.6, 4.1]].map(([x, z]) => ({ x, z, ry: x + z, s: .8 }));
      G.add(inst('flowers', fx, { wind: .06 }));
    }
    return true;
  }

  /* ---------- stations: Blender models + the animals that live there ---------- */
  const SIZE = { cow_3: .82, orchard_3: .9, coop_4: .82, tractor_4: .92, stand_3: .9, green_2: .86, solar_2: .82, silo_3: .9 };
  function prop(t, tier, G) {
    const key = `${t}_${tier}`;
    if (!FM[key]) return false;
    const m = model(key);
    G.add(m);
    m.scale.setScalar((SIZE[key] || 1) * 1.18);
    // a soft dirt patch under every building
    const pad = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), new THREE.MeshStandardMaterial({ color: '#9B7B52', roughness: 1, transparent: true, opacity: .55 }));
    pad.rotation.x = -Math.PI / 2; pad.position.y = .02; G.add(pad);
    const home = { x: G.position.x, z: G.position.z + 1.35 };
    if (t === 'coop') for (let k = 0; k < [2, 3, 5, 6][tier - 1]; k++) animal('chicken', F.g, home, 1.2, .55, 1.0, .9);
    if (t === 'cow') for (let k = 0; k < tier; k++) animal('cow', F.g, home, 1.3, .5, .78, .5);
    if (t === 'orchard' && tier >= 2) for (let k = 0; k < 2; k++) animal('chicken', F.g, home, 1.0, .5, 1.0, .9);
    return true;
  }

  /* animals wander around a home spot: walk, stop, graze, waddle */
  function animal(name, g, home, rx, rz, s, speed) {
    if (!F || !FM[name]) return;
    const o = model(name, { s: s * (0.9 + Math.random() * .2), cast: name !== 'chicken' || Q.t >= 2 });
    const a = { o, home, rx, rz, speed, tx: 0, tz: 0, wait: Math.random() * 2, kind: name, ph: Math.random() * 6 };
    o.position.set(home.x + (Math.random() * 2 - 1) * rx, 0, home.z + (Math.random() * 2 - 1) * rz);
    o.rotation.y = Math.random() * 6.28;
    a.tx = o.position.x; a.tz = o.position.z;
    g.add(o); F.animals.push(a);
  }
  function tickAnimals(dt, t) {
    F.animals.forEach((a) => {
      const p = a.o.position;
      if (a.wait > 0) {
        a.wait -= dt;
        const graze = a.kind !== 'pig' ? Math.max(0, Math.sin(t * 2 + a.ph)) : 0;
        a.o.children[0].rotation.z = a.kind === 'chicken' ? -graze * .5 : -graze * .12; // peck / graze
        if (a.wait <= 0) { a.tx = a.home.x + (Math.random() * 2 - 1) * a.rx; a.tz = a.home.z + (Math.random() * 2 - 1) * a.rz; }
        return;
      }
      const dx = a.tx - p.x, dz = a.tz - p.z, d = Math.hypot(dx, dz);
      if (d < .05) { a.wait = 1 + Math.random() * (a.kind === 'chicken' ? 2 : 5); a.o.children[0].position.y = 0; return; }
      const step = Math.min(d, a.speed * dt);
      p.x += dx / d * step; p.z += dz / d * step;
      const want = Math.atan2(-dz, dx); // models face +X
      let dr = want - a.o.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      a.o.rotation.y += dr * Math.min(1, dt * 6);
      const hop = a.kind === 'chicken' ? Math.abs(Math.sin(t * 16 + a.ph)) * .05 : Math.abs(Math.sin(t * 7 + a.ph)) * .025;
      a.o.children[0].position.y = hop;
      a.o.children[0].rotation.z = 0;
      a.o.children[0].rotation.x = Math.sin(t * (a.kind === 'chicken' ? 16 : 7) + a.ph) * .06;
    });
  }

  /* ---------- crops: what you plant grows in the fields ---------- */
  const CROP = [[/lettuce|grocery/i, 'crop_lettuce'], [/pumpkin/i, 'crop_pumpkin'], [/corn/i, 'crop_corn'], [/straw/i, 'crop_strawberry'],
    [/wheat|export|grain/i, 'crop_wheat'], [/apple/i, 'apple_tree'], [/carrot/i, 'crop_carrot']];
  const cropFor = (n) => (CROP.find(([r]) => r.test(n)) || [0, 'crop_lettuce'])[1];
  function cropLayout(key, s) {
    const out = [];
    const tree = key === 'apple_tree', tall = key === 'crop_corn' || key === 'crop_wheat';
    const lo = Q.t < 1, rows = tree ? 3 : (lo ? 5 : 7), cols = tree ? 3 : (tall ? (lo ? 6 : 9) : (lo ? 6 : 8));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = -3.2 + (c + .5) * (6.4 / cols) + (Math.random() - .5) * .08;
      const z = -3.2 + (r + .5) * (6.4 / rows) + (Math.random() - .5) * .08;
      out.push({ x, z, ry: Math.random() * 6.28, s: s * (tree ? .55 : 1) * (.9 + Math.random() * .2) });
    }
    return out;
  }
  function tickFields(dt, t) {
    const live = (S && !S.demo ? S.prod : S ? S.prod : []) || [];
    F.fields.forEach((f, i) => {
      const v = live[i];
      let key = '', pct = 0, ready = false;
      if (v) { pct = clamp(v.done / v.pts, 0, 1); ready = v.done >= v.pts; key = cropFor(v.n); }
      if (S && S.demo && i < 3 && !v) { key = ['crop_corn', 'crop_pumpkin', 'crop_wheat'][i]; pct = 1; }
      const stage = !key ? 'none' : pct < .18 ? 'sprout' : key;
      const sc = stage === 'sprout' ? 1 : .35 + .65 * Math.min(1, pct / .9);
      const q = Math.round(sc * 10) / 10;
      if (stage !== f.key || q !== f.pct) {
        if (f.crops) { f.G.remove(f.crops); f.crops.traverse((m) => m.isInstancedMesh && m.dispose && m.dispose()); }
        f.crops = stage === 'none' ? null : inst(stage === 'sprout' ? 'crop_sprout' : key, cropLayout(stage === 'sprout' ? 'crop_sprout' : key, stage === 'sprout' ? 1.3 : q), { wind: LOWQ() ? 0 : .07, cast: key === 'crop_corn' || key === 'apple_tree' });
        if (f.crops) f.G.add(f.crops);
        if (f.key && stage !== f.key && stage !== 'none' && stage !== 'sprout') burst(f.G.position.x, .8, f.G.position.z, { n: 18, color: '#8BCB4A', spread: 3, up: 2.5, g: 5, life: .7, size: .07 });
        f.key = stage; f.pct = q;
      }
      if (f.crops) {
        f.wig = Math.max(0, f.wig - dt * 2.5);
        const glow = ready ? 1 + Math.sin(t * 5) * .04 : 1;
        f.crops.scale.set(1, glow + f.wig * .12 * Math.sin(t * 30), 1);
      }
      if (ready && !f.ready) burst(f.G.position.x, 1.2, f.G.position.z, { n: 28, add: true, color: '#FACC15', spread: 3.2, up: 3, g: 3, life: 1, size: .09 });
      f.ready = ready;
    });
  }

  function tap() {
    if (!F || !S) return false;
    const v = typeof current === 'function' ? current() : null;
    const i = v ? S.prod.indexOf(v) : -1;
    const f = F.fields[i];
    if (!f) return false;
    f.wig = 1;
    burst(f.G.position.x + (Math.random() - .5) * 5, .4, f.G.position.z + (Math.random() - .5) * 5, { n: 5, color: '#B08A5A', spread: .9, up: 1.2, g: 3, life: .6, size: .1 });
    if (Math.random() < .5) burst(f.G.position.x + (Math.random() - .5) * 5, .9, f.G.position.z + (Math.random() - .5) * 5, { n: 4, add: true, color: '#8BE3FF', spread: .5, up: 1.6, g: 6, life: .5, size: .05 });
    if (P.rig && Math.random() < .25) rigPlay(P.rig, pick(['Nod', 'Clap']), true);
    return true;
  }

  /* ---------- light and sky ---------- */
  let envDone = false;
  function look() {
    (PX.rays || []).forEach((r) => r.parent && r.parent.remove(r)); PX.rays = [];
    if (PX.sky) PX.sky.visible = true;
    if (PX.dust) PX.dust.visible = Q.t >= 2;
    scene.fog = new THREE.Fog('#CFE4F2', 70, 230);
    hemi.color.set('#DCEBFF'); hemi.groundColor.set('#5C7F3A');
    sun.position.set(-32, 46, 26);
    if (Q.t >= 1 && !envDone) {
      envDone = true;
      const e = new THREE.Scene();
      const sph = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide,
        vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 p;void main(){vec3 sky=mix(vec3(.75,.86,.98),vec3(.36,.6,.92),smoothstep(0.,.8,p.y));vec3 gr=vec3(.36,.5,.24);vec3 c=p.y>0.?sky:mix(gr,vec3(.62,.72,.55),smoothstep(-.4,0.,p.y));c+=vec3(1.,.9,.7)*pow(max(dot(p,normalize(vec3(-.6,.7,.4))),0.),12.)*1.5;gl_FragColor=vec4(c,1.);}' }));
      e.add(sph);
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, .02).texture; pm.dispose();
    }
    if (finalPass) { finalPass.uniforms.exposure.value = .78; finalPass.uniforms.vig.value = .75; }
    renderer.toneMappingExposure = .9;
  }

  /* ---------- per frame ---------- */
  function tick(dt, t) {
    if (!F) return;
    WIND.value = t;
    if (F.blades) F.blades.rotation.z -= dt * .9;
    tickAnimals(dt, t);
    tickFields(dt, t);
    if (F.pondW) F.pondW.material.color.setHSL(.55, .62, .55 + Math.sin(t * .8) * .02);
    if (F.cruiser) {
      const c = F.cruiser; c.t += dt;
      const x = -60 + ((c.t * 3.2) % 140);
      c.o.position.x = x; c.o.position.y = Math.abs(Math.sin(t * 9)) * .02;
      if (Math.random() < dt * 6) burst(x - 1.2, .3, 15.3 + (Math.random() - .5) * .6, { n: 1, color: '#C9A36F', spread: .3, up: .6, g: 1, life: .9, size: .16 });
    }
    if (F.birds) F.birds.children.forEach((b) => {
      const u = b.userData; u.a += dt * u.sp;
      b.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t * .7 + u.r) * .6, -18 + Math.sin(u.a) * u.r * .5);
      b.rotation.y = -u.a;
      b.children.forEach((w) => { w.rotation.z = w.userData.sd * Math.sin(t * 9 + u.r) * .6; });
    });
  }

  return { load, world, room, prop, look, tick, tap, model, inst };
})();
