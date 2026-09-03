// ============================================================
//  Couches 3D du portfolio (Three.js, build minifié)
//   1. Hero  : nappe de points qui ondule et réagit au curseur
//   2. Icônes : piano + pion d'échecs, rotatifs à la souris/au doigt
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

// Ne fait tourner la boucle que lorsque l'élément est réellement à l'écran.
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

  // Grille de points : dense en largeur, plus courte en profondeur.
  // Densité calibrée pour rester sous ~2000 sommets (coût CPU par frame).
  const COLS = 58, ROWS = 31, SPACING = 0.4;
  const count = COLS * ROWS;
  const positions = new Float32Array(count * 3);
  const base = new Float32Array(count * 2); // x,z d'origine pour l'ondulation
  let i = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = (c - COLS / 2) * SPACING;
      const z = (r - ROWS / 2) * SPACING;
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = z;
      base[i * 2] = x;
      base[i * 2 + 1] = z;
      i++;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x9db8e8,
    size: 0.028,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.rotation.x = -0.12;
  scene.add(points);

  // Quelques points dorés épars, pour accrocher la lumière.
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

  // Le curseur creuse une dépression douce dans la nappe.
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
  const RADIUS2 = 26;        // au-delà, le creux du curseur est négligeable
  const FRAME_MS = 1000 / 32; // l'ondulation est lente : 32 Hz suffisent
  let lastFrame = 0;

  whileVisible(host, (now) => {
    if (now - lastFrame < FRAME_MS) return;
    lastFrame = now;

    const t = REDUCED ? 0 : (now - start) * 0.00042;
    pointerX += (targetX - pointerX) * 0.075;
    pointerZ += (targetZ - pointerZ) * 0.075;

    const arr = pos.array;
    for (let k = 0; k < count; k++) {
      const x = base[k * 2];
      const z = base[k * 2 + 1];
      // Deux vagues croisées : mouvement organique sans être régulier.
      let y = Math.sin(x * 0.42 + t * 1.6) * 0.19 + Math.cos(z * 0.34 - t * 1.15) * 0.15;
      // Creux local sous le curseur — décroissance polynomiale, bien moins
      // chère qu'une exponentielle, et ignorée hors du rayon utile.
      const dx = x - pointerX;
      const dz = z - pointerZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < RADIUS2) {
        const f = 1 - d2 / RADIUS2;
        y -= f * f * 0.6;
      }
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
//  2. Modèles des centres d'intérêt
// ------------------------------------------------------------
function buildPawn() {
  const pts = [
    [0.42, 0.00], [0.42, 0.04], [0.30, 0.10], [0.20, 0.16],
    [0.17, 0.55], [0.17, 0.85], [0.24, 0.90], [0.26, 0.95],
    [0.19, 1.00], [0.16, 1.08], [0.16, 1.16], [0.27, 1.24],
    [0.32, 1.34], [0.27, 1.46], [0.12, 1.56], [0.00, 1.60],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const mesh = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 48),
    new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.55, roughness: 0.32 })
  );
  mesh.position.y = -0.8;
  const group = new THREE.Group();
  group.add(mesh);
  return { group, cameraDistance: 3.4, cameraY: 0.15 };
}

function buildKeyboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f6f3ea';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const whiteKeys = 24;
  const keyW = canvas.width / whiteKeys;
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < whiteKeys; i++) {
    ctx.beginPath(); ctx.moveTo(i * keyW, 0); ctx.lineTo(i * keyW, canvas.height); ctx.stroke();
  }
  ctx.fillStyle = '#1a1a1a';
  const pattern = [1, 1, 0, 1, 1, 1, 0];
  const blackW = keyW * 0.58, blackH = canvas.height * 0.62;
  for (let i = 0; i < whiteKeys - 1; i++) {
    if (pattern[i % pattern.length] === 1) ctx.fillRect((i + 1) * keyW - blackW / 2, 0, blackW, blackH);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildPiano() {
  const shape = new THREE.Shape();
  shape.moveTo(-1.1, 0);
  shape.lineTo(0.7, 0);
  shape.quadraticCurveTo(1.15, 0.1, 1.15, 0.5);
  shape.lineTo(1.15, 1.0);
  shape.quadraticCurveTo(1.15, 1.6, 0.95, 2.0);
  shape.quadraticCurveTo(0.6, 2.5, 0.0, 2.55);
  shape.quadraticCurveTo(-0.5, 2.5, -0.85, 2.15);
  shape.quadraticCurveTo(-1.15, 1.9, -1.15, 1.4);
  shape.lineTo(-1.15, 0.6);
  shape.quadraticCurveTo(-1.15, 0.15, -1.1, 0);

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.32, bevelEnabled: true, bevelThickness: 0.025,
    bevelSize: 0.025, bevelSegments: 2, curveSegments: 24,
  });
  const body = new THREE.Mesh(bodyGeo,
    new THREE.MeshStandardMaterial({ color: NAVY, metalness: 0.35, roughness: 0.3 }));
  body.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(bodyGeo, 35),
    new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.35 })
  ));

  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.04, 0.42),
    new THREE.MeshStandardMaterial({ map: buildKeyboardTexture(), roughness: 0.6 })
  );
  keyboard.position.set(-0.2, 0.35, 0.341);

  const inner = new THREE.Group();
  inner.add(body, keyboard);
  inner.rotation.x = -Math.PI / 2.6;
  inner.rotation.z = 0.05;
  inner.position.set(0.15, -0.25, 0);

  const group = new THREE.Group();
  group.add(inner);
  return { group, cameraDistance: 4.6, cameraY: 0.4 };
}

// Caméra de cinéma stylisée : corps, objectif, deux bobines, poignée.
function buildCamera() {
  const bodyMat = new THREE.MeshStandardMaterial({ color: NAVY, metalness: 0.4, roughness: 0.32 });
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.6, roughness: 0.28 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0a0f18, metalness: 0.5, roughness: 0.45 });

  const inner = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.9), bodyMat);
  inner.add(body);
  // Liseré doré autour du corps
  inner.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(body.geometry),
    new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.45 })
  ));

  // Objectif : deux cylindres emboîtés + bague dorée
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.75, 28), darkMat);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(1.05, 0, 0);
  inner.add(barrel);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 12, 28), goldMat);
  ring.rotation.y = Math.PI / 2;
  ring.position.set(1.4, 0, 0);
  inner.add(ring);

  // Bobines
  [-0.38, 0.38].forEach((x, i) => {
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 26), goldMat);
    reel.rotation.x = Math.PI / 2;
    reel.position.set(x, 0.62 + i * 0.02, 0);
    inner.add(reel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.17, 14), darkMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.copy(reel.position);
    inner.add(hub);
  });

  // Poignée
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.16), darkMat);
  handle.position.set(-0.15, -0.62, 0);
  inner.add(handle);

  inner.position.set(-0.15, -0.05, 0);

  const group = new THREE.Group();
  group.add(inner);
  return { group, cameraDistance: 5.4, cameraY: 0.25 };
}

function mountModel(container, builder) {
  if (!container) return;
  const renderer = makeRenderer(container);
  if (!renderer) return;

  const fallback = container.querySelector('.icon-3d-fallback');
  const size = container.clientWidth || 120;
  renderer.setSize(size, size);
  if (fallback) fallback.remove();

  const scene = new THREE.Scene();
  const { group, cameraDistance, cameraY } = builder();
  scene.add(group);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, cameraY, cameraDistance);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xfff2d6, 1.1); key.position.set(2.5, 3, 3);
  const fill = new THREE.DirectionalLight(0x8fb4ff, 0.5); fill.position.set(-3, -1, 2);
  scene.add(key, fill);

  let dragging = false, lastX = 0, lastY = 0, velX = 0.004;
  let idleActive = !REDUCED, idleTimer = null;

  container.style.cursor = 'grab';
  container.style.touchAction = 'none';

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
    group.rotation.x = Math.max(-0.6, Math.min(0.6, group.rotation.x + dy * 0.008));
    velX = dx * 0.0015;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    container.style.cursor = 'grab';
    if (!REDUCED) idleTimer = setTimeout(() => { idleActive = true; }, 1800);
  };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => container.addEventListener(ev, endDrag));

  whileVisible(container, () => {
    if (idleActive && !dragging) {
      group.rotation.y += velX;
      velX += (0.0035 - velX) * 0.02;
    } else if (!dragging) {
      velX *= 0.92;
      group.rotation.y += velX;
    }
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
