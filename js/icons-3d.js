// Real, rotatable 3D models (piano + chess pawn) for the "Centres d'intérêt" section.
// Progressive enhancement: each container starts with a flat SVG fallback (in the HTML).
// This module only removes that fallback once a WebGL canvas has actually mounted.

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const GOLD = 0xC9A227;
const NAVY = 0x0B1F3A;
const NAVY_LIGHT = 0x1c3a63;
const CREAM = 0xFFFBF0;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function buildPawn() {
  const pts = [
    [0.42, 0.00], [0.42, 0.04], [0.30, 0.10], [0.20, 0.16],
    [0.17, 0.55], [0.17, 0.85], [0.24, 0.90], [0.26, 0.95],
    [0.19, 1.00], [0.16, 1.08], [0.16, 1.16], [0.27, 1.24],
    [0.32, 1.34], [0.27, 1.46], [0.12, 1.56], [0.00, 1.60],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const geometry = new THREE.LatheGeometry(pts, 48);
  const material = new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.55,
    roughness: 0.32,
  });
  const mesh = new THREE.Mesh(geometry, material);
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
  const whiteKeyCount = 24;
  const keyW = canvas.width / whiteKeyCount;
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < whiteKeyCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * keyW, 0);
    ctx.lineTo(i * keyW, canvas.height);
    ctx.stroke();
  }
  ctx.fillStyle = '#1a1a1a';
  const blackPattern = [1, 1, 0, 1, 1, 1, 0]; // per-octave: has-black-key-after
  const blackW = keyW * 0.58;
  const blackH = canvas.height * 0.62;
  let idx = 0;
  for (let i = 0; i < whiteKeyCount - 1; i++) {
    if (blackPattern[idx % blackPattern.length] === 1) {
      const cx = (i + 1) * keyW;
      ctx.fillRect(cx - blackW / 2, 0, blackW, blackH);
    }
    idx++;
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
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 24,
  });
  const bodyMat = new THREE.MeshStandardMaterial({ color: NAVY, metalness: 0.35, roughness: 0.3 });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);

  const trimGeo = new THREE.EdgesGeometry(bodyGeo, 35);
  const trimMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.35 });
  const trim = new THREE.LineSegments(trimGeo, trimMat);
  bodyMesh.add(trim);

  const keysTexture = buildKeyboardTexture();
  const keyboardGeo = new THREE.BoxGeometry(1.78, 0.04, 0.42);
  const keyboardMat = new THREE.MeshStandardMaterial({ map: keysTexture, roughness: 0.6 });
  const keyboard = new THREE.Mesh(keyboardGeo, keyboardMat);
  keyboard.position.set(-0.2, 0.35, 0.32 + 0.021);

  const group = new THREE.Group();
  group.add(bodyMesh, keyboard);
  group.rotation.x = -Math.PI / 2.6;
  group.rotation.z = 0.05;
  group.position.set(0.15, -0.25, 0);

  const wrapper = new THREE.Group();
  wrapper.add(group);
  return { group: wrapper, cameraDistance: 4.6, cameraY: 0.4 };
}

function mountModel(container, builder) {
  if (!container) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    return; // leave the SVG fallback in place
  }

  const fallback = container.querySelector('.icon-3d-fallback');
  const size = container.clientWidth || 120;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(size, size);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  if (fallback) fallback.remove();

  const scene = new THREE.Scene();
  const { group, cameraDistance, cameraY } = builder();
  scene.add(group);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, cameraY, cameraDistance);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xfff2d6, 1.1);
  key.position.set(2.5, 3, 3);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x8fb4ff, 0.5);
  fill.position.set(-3, -1, 2);
  scene.add(fill);

  let dragging = false;
  let lastX = 0, lastY = 0;
  let velX = 0.004, velY = 0;
  let idleResumeTimer = null;
  let idleActive = !prefersReducedMotion;

  const onPointerDown = (e) => {
    dragging = true;
    idleActive = false;
    lastX = e.clientX; lastY = e.clientY;
    container.setPointerCapture(e.pointerId);
    container.style.cursor = 'grabbing';
    if (idleResumeTimer) clearTimeout(idleResumeTimer);
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    group.rotation.y += dx * 0.012;
    group.rotation.x = Math.max(-0.6, Math.min(0.6, group.rotation.x + dy * 0.008));
    velX = dx * 0.0015;
  };
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    container.style.cursor = 'grab';
    if (!prefersReducedMotion) {
      idleResumeTimer = setTimeout(() => { idleActive = true; }, 1800);
    }
  };

  container.style.cursor = 'grab';
  container.style.touchAction = 'none';
  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);
  container.addEventListener('pointerleave', endDrag);

  let visible = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { visible = entry.isIntersecting; });
    }, { threshold: 0.05 });
    io.observe(container);
  }

  let rafId;
  const renderLoop = () => {
    rafId = requestAnimationFrame(renderLoop);
    if (!visible) return;
    if (idleActive && !dragging) {
      group.rotation.y += velX;
      velX += (0.0035 - velX) * 0.02;
    } else if (!dragging) {
      velX *= 0.92;
      group.rotation.y += velX;
    }
    renderer.render(scene, camera);
  };
  renderLoop();

  window.addEventListener('resize', () => {
    const s = container.clientWidth || 120;
    renderer.setSize(s, s);
  });
}

function init() {
  mountModel(document.getElementById('piano3d'), buildPiano);
  mountModel(document.getElementById('chess3d'), buildPawn);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
