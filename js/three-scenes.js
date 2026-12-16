// ============================================================
//  Couches 3D du portfolio (Three.js, build minifié)
//   1. Hero   : nappe de points qui ondule et réagit au curseur
//   2. Objets : piano à queue, pion d'échecs, caméra — rotatifs
//  Les objets partagent un éclairage studio (environnement
//  procédural) pour obtenir de vrais reflets sur le laqué et l'or.
//  Chaque scène se met en pause dès qu'elle sort de l'écran.
// ============================================================

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const GOLD = 0xC9A227;
const NAVY = 0x0B1F3A;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;

function makeRenderer(canvasHost, opts = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: opts.antialias !== false,
      alpha: true,
      powerPreference: 'low-power',
    });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvasHost.appendChild(renderer.domElement);
  return renderer;
}

function whileVisible(el, tick) {
  let visible = true;
  let raf;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((e) => { visible = e.isIntersecting; });
    }, { threshold: 0.01 }).observe(el);
  }
  const loop = (t) => {
    raf = requestAnimationFrame(loop);
    if (visible) tick(t);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

// ------------------------------------------------------------
//  Environnement studio procédural
//  Une équirectangulaire peinte au canvas : ciel clair, sol sombre
//  et deux softbox. Passée au PMREM, elle donne des reflets crédibles
//  sans charger le moindre fichier HDR.
// ------------------------------------------------------------
// Une texture PMREM appartient au contexte WebGL qui l'a produite : chaque
// canvas a le sien, donc on en génère une par renderer (et pas une globale,
// sinon les objets des autres canvas perdent leurs reflets et blanchissent).
const envByRenderer = new WeakMap();
function studioEnvironment(renderer) {
  if (envByRenderer.has(renderer)) return envByRenderer.get(renderer);
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0.00, '#e8eef7');
  sky.addColorStop(0.42, '#96a6bd');
  sky.addColorStop(0.52, '#3d4757');
  sky.addColorStop(1.00, '#11151c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);

  // Softbox principale (froide) et secondaire (chaude)
  const box1 = ctx.createRadialGradient(120, 55, 5, 120, 55, 95);
  box1.addColorStop(0, 'rgba(255,255,255,1)');
  box1.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = box1;
  ctx.fillRect(10, 0, 230, 150);

  const box2 = ctx.createRadialGradient(370, 70, 5, 370, 70, 70);
  box2.addColorStop(0, 'rgba(255,238,205,0.95)');
  box2.addColorStop(1, 'rgba(255,238,205,0)');
  ctx.fillStyle = box2;
  ctx.fillRect(290, 0, 170, 150);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  envByRenderer.set(renderer, env);
  return env;
}

// ------------------------------------------------------------
//  1. Nappe de points du hero
// ------------------------------------------------------------
export function mountHeroField(host) {
  if (!host) return;
  const renderer = makeRenderer(host, { antialias: false, maxDpr: 1.5 });
  if (!renderer) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 3.1, 9);
  camera.lookAt(0, 0, 0);

  const COLS = 58, ROWS = 31, SPACING = 0.4;
  const count = COLS * ROWS;
  const positions = new Float32Array(count * 3);
  const base = new Float32Array(count * 2);
  let i = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = (c - COLS / 2) * SPACING;
      const z = (r - ROWS / 2) * SPACING;
      positions[i * 3] = x; positions[i * 3 + 1] = 0; positions[i * 3 + 2] = z;
      base[i * 2] = x; base[i * 2 + 1] = z;
      i++;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    color: 0x9db8e8, size: 0.028, sizeAttenuation: true,
    transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  points.rotation.x = -0.12;
  scene.add(points);

  const accentCount = 90;
  const accentPos = new Float32Array(accentCount * 3);
  for (let a = 0; a < accentCount; a++) {
    accentPos[a * 3] = (Math.random() - 0.5) * COLS * SPACING;
    accentPos[a * 3 + 1] = Math.random() * 0.5;
    accentPos[a * 3 + 2] = (Math.random() - 0.5) * ROWS * SPACING;
  }
  const accentGeo = new THREE.BufferGeometry();
  accentGeo.setAttribute('position', new THREE.BufferAttribute(accentPos, 3));
  const accents = new THREE.Points(accentGeo, new THREE.PointsMaterial({
    color: GOLD, size: 0.05, sizeAttenuation: true,
    transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  accents.rotation.x = -0.12;
  scene.add(accents);

  let pointerX = 0, pointerZ = 0, targetX = 0, targetZ = 0;
  if (FINE_POINTER) {
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetX = nx * (COLS * SPACING) * 0.42;
      targetZ = ny * (ROWS * SPACING) * 0.42;
    }, { passive: true });
  }

  const resize = () => {
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const pos = geometry.attributes.position;
  const start = performance.now();
  const RADIUS2 = 26;
  const FRAME_MS = 1000 / 32;
  let lastFrame = 0;

  whileVisible(host, (now) => {
    if (now - lastFrame < FRAME_MS) return;
    lastFrame = now;
    const t = REDUCED ? 0 : (now - start) * 0.00042;
    pointerX += (targetX - pointerX) * 0.075;
    pointerZ += (targetZ - pointerZ) * 0.075;

    const arr = pos.array;
    for (let k = 0; k < count; k++) {
      const x = base[k * 2], z = base[k * 2 + 1];
      let y = Math.sin(x * 0.42 + t * 1.6) * 0.19 + Math.cos(z * 0.34 - t * 1.15) * 0.15;
      const dx = x - pointerX, dz = z - pointerZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < RADIUS2) { const f = 1 - d2 / RADIUS2; y -= f * f * 0.6; }
      arr[k * 3 + 1] = y;
    }
    pos.needsUpdate = true;
    if (!REDUCED) {
      points.rotation.y = Math.sin(t * 0.22) * 0.045;
      accents.rotation.y = points.rotation.y;
    }
    renderer.render(scene, camera);
  });
}

// ------------------------------------------------------------
//  Matériaux communs
// ------------------------------------------------------------
const mat = {
  lacquer: () => new THREE.MeshPhysicalMaterial({
    color: 0x0d1725, metalness: 0.25, roughness: 0.08,
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.15,
  }),
  gold: () => new THREE.MeshStandardMaterial({
    color: GOLD, metalness: 0.95, roughness: 0.17, envMapIntensity: 1.3,
  }),
  goldSoft: () => new THREE.MeshStandardMaterial({
    color: 0xd9b64a, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.1,
  }),
  ivory: () => new THREE.MeshStandardMaterial({
    color: 0xf7f4ec, metalness: 0.05, roughness: 0.42,
  }),
  ebony: () => new THREE.MeshStandardMaterial({
    color: 0x0a0d12, metalness: 0.2, roughness: 0.3,
  }),
  navy: () => new THREE.MeshStandardMaterial({
    color: NAVY, metalness: 0.45, roughness: 0.28, envMapIntensity: 1.1,
  }),
};

// ------------------------------------------------------------
//  Piano à queue
//  Caisse galbée, couvercle relevé sur sa béquille, clavier
//  touche par touche, pieds coniques et roulettes dorées.
// ------------------------------------------------------------
// Silhouette vue de dessus : éclisse droite à gauche (la « colonne
// vertébrale » du piano), éclisse courbe à droite, arrondi de queue au fond.
// X = largeur, Y = du clavier vers la queue.
function grandPianoOutline() {
  const s = new THREE.Shape();
  s.moveTo(-0.98, 0);
  s.lineTo(-0.98, 2.16);
  s.quadraticCurveTo(-0.98, 2.62, -0.56, 2.66);
  s.quadraticCurveTo(0.18, 2.68, 0.64, 2.18);
  s.quadraticCurveTo(1.00, 1.76, 1.00, 1.14);
  s.quadraticCurveTo(1.00, 0.46, 0.94, 0.14);
  s.quadraticCurveTo(0.92, 0, 0.78, 0);
  s.lineTo(-0.98, 0);
  return s;
}

function buildPiano() {
  const shape = grandPianoOutline();
  const inner = new THREE.Group();
  const TOP = 0.42;            // épaisseur de la caisse
  const BEVEL = 0.025;
  const DECK = TOP + BEVEL;    // hauteur réelle de la table, biseau compris

  // --- Caisse ---
  const caseGeo = new THREE.ExtrudeGeometry(shape, {
    depth: TOP, bevelEnabled: true, bevelThickness: BEVEL,
    bevelSize: BEVEL, bevelSegments: 3, curveSegments: 48,
  });
  inner.add(new THREE.Mesh(caseGeo, mat.lacquer()));

  // Liseré doré : un tube qui suit vraiment l'arête, et non une plaque
  // pleine — c'est elle qui recouvrait tout le dessus du piano.
  const rimPts = shape.getPoints(160).map((p) => new THREE.Vector3(p.x, p.y, DECK));
  if (rimPts.length > 1) {
    const first = rimPts[0], last = rimPts[rimPts.length - 1];
    if (first.distanceTo(last) < 1e-4) rimPts.pop();   // sinon le tube se pince
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimPts, true, 'catmullrom', 0.02);
  inner.add(new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 240, 0.015, 8, true), mat.gold()));

  // --- Couvercle, charnière sur l'éclisse droite (x = -0.98) ---
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-0.98, 0, DECK + 0.035);
  const lidGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05, bevelEnabled: true, bevelThickness: 0.01,
    bevelSize: 0.01, bevelSegments: 2, curveSegments: 48,
  });
  const lid = new THREE.Mesh(lidGeo, mat.lacquer());
  lid.position.set(0.98, 0, 0);
  lidPivot.add(lid);
  lidPivot.rotation.y = -1.02;   // grand ouvert (~58°)
  inner.add(lidPivot);

  // Béquille qui soutient le couvercle
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 1.15, 10), mat.goldSoft());
  stick.rotation.x = Math.PI / 2;
  stick.position.set(-0.22, 1.55, DECK + 0.56);
  inner.add(stick);

  // --- Clavier : touches modélisées une à une ---
  const keyboard = new THREE.Group();
  const WHITE_KEYS = 17;
  const kw = 0.088, gap = 0.006;
  const totalW = WHITE_KEYS * kw + (WHITE_KEYS - 1) * gap;
  const whiteGeo = new THREE.BoxGeometry(kw, 0.03, 0.34);
  const blackGeo = new THREE.BoxGeometry(kw * 0.55, 0.038, 0.21);
  const blackAfter = [true, true, false, true, true, true, false];
  for (let k = 0; k < WHITE_KEYS; k++) {
    const x = -totalW / 2 + k * (kw + gap) + kw / 2;
    const w = new THREE.Mesh(whiteGeo, mat.ivory());
    w.position.set(x, 0, 0);
    keyboard.add(w);
    if (k < WHITE_KEYS - 1 && blackAfter[k % 7]) {
      const b = new THREE.Mesh(blackGeo, mat.ebony());
      b.position.set(x + (kw + gap) / 2, 0.026, -0.062);
      keyboard.add(b);
    }
  }
  // Joues de part et d'autre des touches, puis lutrin derrière
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.36), mat.lacquer());
    cheek.position.set(side * (totalW / 2 + 0.045), 0.008, 0);
    keyboard.add(cheek);
  });
  const desk = new THREE.Mesh(new THREE.BoxGeometry(totalW * 0.76, 0.26, 0.02), mat.lacquer());
  desk.position.set(0, 0.13, -0.20);
  desk.rotation.x = -0.24;
  keyboard.add(desk);

  // Le clavier se pose SUR la table, à l'avant : auparavant il était noyé
  // dans l'épaisseur de la caisse, donc invisible.
  keyboard.position.set(-0.10, 0.21, DECK + 0.016);
  keyboard.rotation.x = -Math.PI / 2;
  inner.add(keyboard);

  // --- Pieds et roulettes, sous la caisse ---
  const legSpots = [[-0.76, 0.30], [0.62, 0.28], [-0.42, 2.28]];
  legSpots.forEach(([lx, ly]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.082, 0.56, 14), mat.lacquer());
    leg.rotation.x = Math.PI / 2;
    leg.position.set(lx, ly, -0.30);
    inner.add(leg);
    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), mat.goldSoft());
    caster.rotation.x = Math.PI / 2;
    caster.position.set(lx, ly, -0.60);
    inner.add(caster);
  });

  // Mise en scène : le piano est posé à plat, c'est la caméra qui plonge.
  // L'ancien montage le regardait presque par la tranche — il se lisait
  // comme un coin sombre plutôt que comme un piano.
  inner.rotation.x = -Math.PI / 2;
  inner.rotation.z = 0.04;

  // Recentrage et cadrage calculés sur la boîte englobante réelle.
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  inner.position.sub(box.getCenter(new THREE.Vector3()));

  inner.updateMatrixWorld(true);
  const radius = new THREE.Box3().setFromObject(inner)
    .getBoundingSphere(new THREE.Sphere()).radius;
  const HALF_FOV = (32 / 2) * Math.PI / 180;
  const dist = (radius * 0.88) / Math.sin(HALF_FOV);

  const group = new THREE.Group();
  group.add(inner);
  // Élévation d'environ 30° : assez pour lire la table et le clavier.
  return { group, cameraDistance: dist * 0.87, cameraY: dist * 0.50 };
}

// ------------------------------------------------------------
//  Pion d'échecs
//  Profil de révolution affiné + socle, en laiton poli.
// ------------------------------------------------------------
function buildPawn() {
  const profile = [
    [0.00, 0.000], [0.46, 0.000], [0.46, 0.045],
    [0.44, 0.075], [0.36, 0.105], [0.33, 0.135],
    [0.30, 0.165], [0.245, 0.215],
    [0.185, 0.35], [0.155, 0.52], [0.148, 0.68],
    [0.152, 0.80],
    [0.225, 0.855], [0.255, 0.895], [0.245, 0.935],
    [0.175, 0.975], [0.152, 1.02],
    [0.150, 1.09],
    [0.215, 1.145], [0.295, 1.245], [0.315, 1.35],
    [0.285, 1.46], [0.205, 1.545], [0.105, 1.60],
    [0.00, 1.615],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), mat.gold());
  body.geometry.computeVertexNormals();

  // Fine bague sombre, pour casser le tout-or et poser la pièce
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.017, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0x2a2418, metalness: 0.7, roughness: 0.35 })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.9;

  const inner = new THREE.Group();
  inner.add(body, collar);
  inner.position.y = -0.82;

  const group = new THREE.Group();
  group.add(inner);
  return { group, cameraDistance: 3.5, cameraY: 0.08 };
}

// ------------------------------------------------------------
//  Caméra de cinéma
// ------------------------------------------------------------
function buildCamera() {
  const inner = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.9), mat.navy());
  inner.add(body);
  inner.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(body.geometry),
    new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.45 })
  ));

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.75, 32), mat.ebony());
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(1.05, 0, 0);
  inner.add(barrel);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 14, 36), mat.gold());
  ring.rotation.y = Math.PI / 2;
  ring.position.set(1.4, 0, 0);
  inner.add(ring);

  const lens = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: 0x0b1a2a, metalness: 0.4, roughness: 0.05, clearcoat: 1 })
  );
  lens.rotation.z = -Math.PI / 2;
  lens.position.set(1.42, 0, 0);
  inner.add(lens);

  [-0.38, 0.38].forEach((x, i) => {
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 32), mat.gold());
    reel.rotation.x = Math.PI / 2;
    reel.position.set(x, 0.62 + i * 0.02, 0);
    inner.add(reel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.17, 16), mat.ebony());
    hub.rotation.x = Math.PI / 2;
    hub.position.copy(reel.position);
    inner.add(hub);
  });

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.16), mat.ebony());
  handle.position.set(-0.15, -0.62, 0);
  inner.add(handle);

  inner.position.set(-0.15, -0.05, 0);
  const group = new THREE.Group();
  group.add(inner);
  return { group, cameraDistance: 5.4, cameraY: 0.25 };
}

// ------------------------------------------------------------
//  Montage d'un objet interactif
// ------------------------------------------------------------
function mountModel(container, builder) {
  if (!container) return;
  const renderer = makeRenderer(container);
  if (!renderer) return;

  const fallback = container.querySelector('.icon-3d-fallback');
  const size = container.clientWidth || 120;
  renderer.setSize(size, size);
  if (fallback) fallback.remove();

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);

  const { group, cameraDistance, cameraY } = builder();
  scene.add(group);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, cameraY, cameraDistance);
  camera.lookAt(0, 0, 0);

  // L'environnement fait le gros du travail ; ces lampes sculptent les arêtes.
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xfff4e2, 1.5); key.position.set(2.6, 3.2, 3.2);
  const fill = new THREE.DirectionalLight(0x9dc0ff, 0.55); fill.position.set(-3.2, -0.6, 2.2);
  const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(-1.4, 2.2, -3);
  scene.add(key, fill, rim);

  let dragging = false, lastX = 0, lastY = 0, velX = 0.004;
  let idleActive = !REDUCED, idleTimer = null;
  let hovering = false;

  container.style.cursor = 'grab';
  container.style.touchAction = 'none';

  container.addEventListener('pointerenter', () => { hovering = true; });
  container.addEventListener('pointerdown', (e) => {
    dragging = true; idleActive = false;
    lastX = e.clientX; lastY = e.clientY;
    container.setPointerCapture(e.pointerId);
    container.style.cursor = 'grabbing';
    if (idleTimer) clearTimeout(idleTimer);
  });
  container.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    group.rotation.y += dx * 0.012;
    group.rotation.x = Math.max(-0.55, Math.min(0.55, group.rotation.x + dy * 0.008));
    velX = dx * 0.0015;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    container.style.cursor = 'grab';
    if (!REDUCED) idleTimer = setTimeout(() => { idleActive = true; }, 1800);
  };
  ['pointerup', 'pointercancel'].forEach((ev) => container.addEventListener(ev, endDrag));
  container.addEventListener('pointerleave', () => { hovering = false; endDrag(); });

  // Léger effet de lévitation, pour que l'objet ne paraisse pas figé
  const bornY = group.position.y;
  const t0 = performance.now();

  whileVisible(container, (now) => {
    const t = (now - t0) * 0.001;
    if (idleActive && !dragging) {
      group.rotation.y += velX;
      velX += ((hovering ? 0.0075 : 0.0035) - velX) * 0.02;
    } else if (!dragging) {
      velX *= 0.92;
      group.rotation.y += velX;
    }
    if (!REDUCED) group.position.y = bornY + Math.sin(t * 1.1) * 0.035;
    renderer.render(scene, camera);
  });

  window.addEventListener('resize', () => {
    const s = container.clientWidth || 120;
    renderer.setSize(s, s);
  });
}

function init() {
  mountHeroField(document.getElementById('heroField'));
  mountModel(document.getElementById('piano3d'), buildPiano);
  mountModel(document.getElementById('chess3d'), buildPawn);
  mountModel(document.getElementById('video3d'), buildCamera);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
