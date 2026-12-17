// ============================================================
//  MAISON 3D (panneau AKALI)
//  Une maison de briques du Nord, sur un petit terrain. Le scroll
//  la construit (avancement 0 à 0,5), puis la rénove (0,5 à 1) :
//  panneaux solaires, pompe à chaleur, fenêtres qui s'allument.
//  L'avancement est écrit par experiences.js dans `host.__p`.
// ============================================================

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const backOut = (t) => {
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

// --- Textures peintes au canvas (aucun fichier image) -------------
function canvasTexture(w, h, paint, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Briques rouge-brun à joints clairs, une rangée sur deux décalée.
function brickTextures() {
  const rows = 8;
  const cols = 4;
  const paint = (bump) => (ctx, w, h) => {
    const bh = h / rows;
    const bw = w / cols;
    ctx.fillStyle = bump ? '#000' : '#b8ab9b';
    ctx.fillRect(0, 0, w, h);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? bw / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        const x = c * bw + off;
        const tone = rnd();
        if (bump) ctx.fillStyle = `rgb(${200 + tone * 55},${200 + tone * 55},${200 + tone * 55})`;
        else {
          const l = 30 + tone * 12;
          ctx.fillStyle = `hsl(${10 + tone * 8}, ${46 + tone * 10}%, ${l}%)`;
        }
        ctx.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
      }
    }
    if (!bump) {
      // Grain léger, pour que la brique ne paraisse pas lisse.
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = `rgba(${rnd() > 0.5 ? '255,230,210' : '30,10,5'},${0.05 + rnd() * 0.06})`;
        ctx.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
      }
    }
  };
  return { map: canvasTexture(256, 256, paint(false)), bump: canvasTexture(256, 256, paint(true), false) };
}
// Ardoises sombres en rangées décalées.
function slateTextures() {
  const paint = (bump) => (ctx, w, h) => {
    const rows = 10;
    const cols = 6;
    const rh = h / rows;
    const cw = w / cols;
    ctx.fillStyle = bump ? '#000' : '#26232f';
    ctx.fillRect(0, 0, w, h);
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? cw / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        const t = rnd();
        if (bump) {
          const g = ctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
          g.addColorStop(0, '#555');
          g.addColorStop(1, '#fff');
          ctx.fillStyle = g;
        } else ctx.fillStyle = `hsl(${245 + t * 15}, ${8 + t * 6}%, ${22 + t * 9}%)`;
        ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 2);
      }
    }
  };
  return { map: canvasTexture(256, 256, paint(false)), bump: canvasTexture(256, 256, paint(true), false) };
}
// Cellules d'un panneau solaire.
function solarTexture() {
  return canvasTexture(128, 192, (ctx, w, h) => {
    ctx.fillStyle = '#0d1630';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(150,175,255,0.35)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += w / 4) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += h / 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  });
}

// Coordonnées de texture prises dans l'espace : une même texture
// répétée garde des briques de la même taille sur toutes les faces.
function worldUV(geo, su, sv = su) {
  const p = geo.getAttribute('position');
  const n = geo.getAttribute('normal');
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    let u;
    let v;
    if (ax >= ay && ax >= az) {
      u = p.getZ(i);
      v = p.getY(i);
    } else if (az >= ay) {
      u = p.getX(i);
      v = p.getY(i);
    } else {
      u = p.getX(i);
      v = p.getZ(i);
    }
    uv[i * 2] = u / su;
    uv[i * 2 + 1] = v / sv;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

// --- La maison ------------------------------------------------------
function buildHouse() {
  const L = 3.2; // longueur (façade)
  const D = 2.2; // profondeur
  const H = 2.0; // hauteur des murs
  const R = 1.0; // hauteur du toit
  const front = D / 2;
  const root = new THREE.Group();
  const parts = []; // { obj, from, to, kind }
  const add = (obj, from, to, kind = 'drop', parent = root) => {
    parent.add(obj);
    obj.userData.base = obj.position.clone();
    obj.userData.baseScale = obj.scale.clone();
    parts.push({ obj, from, to, kind });
    return obj;
  };
  const shadow = (m) => {
    m.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return m;
  };

  const bricks = brickTextures();
  const slate = slateTextures();
  const M = {
    brick: new THREE.MeshStandardMaterial({ map: bricks.map, bumpMap: bricks.bump, bumpScale: 1.2, roughness: 0.92 }),
    slate: new THREE.MeshStandardMaterial({ map: slate.map, bumpMap: slate.bump, bumpScale: 1.5, roughness: 0.7, metalness: 0.05 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xddd6c8, roughness: 0.85 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0x4d4852, roughness: 0.9 }),
    frame: new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.45 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x1c2442,
      roughness: 0.06,
      metalness: 0.1,
      envMapIntensity: 1.6,
      emissive: new THREE.Color(0xffb35c),
      emissiveIntensity: 0,
    }),
    door: new THREE.MeshPhysicalMaterial({ color: 0x4a3592, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd8b56a, metalness: 1, roughness: 0.3 }),
    zinc: new THREE.MeshStandardMaterial({ color: 0x8d93a0, metalness: 0.8, roughness: 0.35 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x5d8a4c, roughness: 0.95 }),
    earth: new THREE.MeshStandardMaterial({ color: 0x4a3a2f, roughness: 1 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x3f7a45, roughness: 0.85, flatShading: true }),
    leafLight: new THREE.MeshStandardMaterial({ color: 0x5c9a52, roughness: 0.85, flatShading: true }),
    bark: new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.95 }),
    path: new THREE.MeshStandardMaterial({ color: 0xbdb5a8, roughness: 0.9 }),
    solar: new THREE.MeshPhysicalMaterial({ map: solarTexture(), roughness: 0.15, metalness: 0.3, clearcoat: 1 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xc9ccd4, metalness: 0.9, roughness: 0.3 }),
    unit: new THREE.MeshStandardMaterial({ color: 0xeeeef2, roughness: 0.5 }),
    fan: new THREE.MeshStandardMaterial({ color: 0x2a2a33, roughness: 0.6 }),
  };

  // Terrain : un disque d'herbe sur un socle de terre, une allée.
  const ground = new THREE.Group();
  const lawn = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.05, 0.12, 72), M.grass);
  lawn.position.y = -0.06;
  lawn.receiveShadow = true;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 2.8, 0.45, 72), M.earth);
  soil.position.y = -0.345;
  ground.add(lawn, soil);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.04, 18), M.path);
    s.position.set((i % 2 ? 0.08 : -0.08), 0.01, front + 0.45 + i * 0.42);
    s.scale.set(1, 1, 0.75);
    s.receiveShadow = true;
    ground.add(s);
  }
  add(ground, 0, 0.08, 'grow');

  // Corps de la maison : profil à pignons extrudé sur la longueur.
  const profile = new THREE.Shape();
  profile.moveTo(-D / 2, 0);
  profile.lineTo(D / 2, 0);
  profile.lineTo(D / 2, H);
  profile.lineTo(0, H + R);
  profile.lineTo(-D / 2, H);
  profile.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(profile, { depth: L, bevelEnabled: false });
  bodyGeo.rotateY(Math.PI / 2);
  bodyGeo.translate(-L / 2, 0, 0);
  worldUV(bodyGeo, 0.56, 0.28);
  const body = new THREE.Mesh(bodyGeo, M.brick);
  add(shadow(body), 0.06, 0.2, 'rise');

  // Soubassement et bandeau d'étage en pierre.
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(L + 0.06, 0.2, D + 0.06), M.plinth);
  plinth.position.y = 0.1;
  add(shadow(plinth), 0.06, 0.16, 'rise');
  const band = new THREE.Mesh(new THREE.BoxGeometry(L + 0.04, 0.05, D + 0.04), M.stone);
  band.position.y = 1.2;
  add(shadow(band), 0.16, 0.24, 'pop');

  // Toit : deux pans d'ardoise débordants, faîtage, gouttières.
  const angle = Math.atan2(R, D / 2);
  const slope = Math.hypot(R, D / 2);
  const over = 0.3;
  const t = 0.09;
  const roof = new THREE.Group();
  let frontPan = null;
  [1, -1].forEach((side) => {
    const len = slope + over;
    const geo = new THREE.BoxGeometry(L + 0.36, t, len);
    const pan = new THREE.Mesh(geo, M.slate);
    // Milieu du pan, décalé vers l'extérieur du débord et posé sur le mur.
    const midZ = side * (D / 4 + (over / 2) * Math.cos(angle)) + side * (t / 2) * Math.sin(angle);
    const midY = H + R / 2 - (over / 2) * Math.sin(angle) + (t / 2) * Math.cos(angle);
    pan.position.set(0, midY, midZ);
    pan.rotation.x = side * angle;
    worldUV(geo, 0.5, 0.25);
    roof.add(pan);
    if (side === 1) frontPan = pan;
    // Gouttière et bord de pan.
    const gutter = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, L + 0.36, 14, 1, false, 0, Math.PI), M.zinc);
    gutter.rotation.z = Math.PI / 2;
    gutter.rotation.x = Math.PI;
    const ez = side * (D / 2 + over * Math.cos(angle));
    const ey = H - over * Math.sin(angle);
    gutter.position.set(0, ey + 0.02, ez + side * 0.04);
    roof.add(gutter);
  });
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, L + 0.4, 16), M.plinth);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = H + R + 0.07;
  roof.add(ridge);
  // Descente d'eau pluviale à l'angle avant droit.
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, H - 0.1, 10), M.zinc);
  pipe.position.set(L / 2 + 0.08, (H - 0.1) / 2, front + 0.08);
  roof.add(pipe);
  add(shadow(roof), 0.2, 0.32, 'drop');

  // Cheminée en brique, avec son chapeau de pierre.
  const chim = new THREE.Group();
  const stackGeo = worldUV(new THREE.BoxGeometry(0.34, 0.9, 0.34), 0.56, 0.28);
  const stack = new THREE.Mesh(stackGeo, M.brick);
  stack.position.y = 0.45;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.44), M.stone);
  cap.position.y = 0.93;
  const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12), M.plinth);
  flue.position.set(0.06, 1.03, 0.04);
  chim.add(stack, cap, flue);
  chim.position.set(-0.95, H + R * 0.55, -0.35);
  add(shadow(chim), 0.28, 0.36, 'drop');

  // Fenêtres : cadre blanc, croisillons, appui et linteau de pierre.
  const windows = new THREE.Group();
  const glassPanes = [];
  const makeWindow = (w, h) => {
    const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.glass.clone());
    glass.position.z = 0.012;
    glassPanes.push(glass);
    g.add(glass);
    const fw = 0.05;
    const bar = (bw, bh, x, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.05), M.frame);
      m.position.set(x, y, 0.03);
      g.add(m);
    };
    bar(w + fw * 2, fw, 0, h / 2 + fw / 2);
    bar(w + fw * 2, fw, 0, -h / 2 - fw / 2);
    bar(fw, h, -w / 2 - fw / 2, 0);
    bar(fw, h, w / 2 + fw / 2, 0);
    bar(0.025, h, 0, 0);
    bar(w, 0.025, 0, h * 0.12);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.05, 0.12), M.stone);
    sill.position.set(0, -h / 2 - fw - 0.025, 0.05);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.08, 0.05), M.stone);
    lintel.position.set(0, h / 2 + fw + 0.04, 0.025);
    g.add(sill, lintel);
    return g;
  };
  const place = (g, x, y, z, ry = 0) => {
    g.position.set(x, y, z);
    g.rotation.y = ry;
    windows.add(g);
  };
  place(makeWindow(0.52, 0.66), -0.95, 0.72, front);
  place(makeWindow(0.52, 0.66), 0.95, 0.72, front);
  place(makeWindow(0.46, 0.52), -0.95, 1.6, front);
  place(makeWindow(0.36, 0.52), 0, 1.6, front);
  place(makeWindow(0.46, 0.52), 0.95, 1.6, front);
  place(makeWindow(0.46, 0.6), L / 2, 0.75, 0.3, Math.PI / 2);
  place(makeWindow(0.36, 0.42), L / 2, 2.25, 0, Math.PI / 2);
  place(makeWindow(0.52, 0.66), -0.6, 0.72, -front, Math.PI);
  [...windows.children].forEach((w, i) => add(shadow(w), 0.32 + i * 0.012, 0.42 + i * 0.012, 'pop', root));

  // Porte d'entrée, imposte vitrée, marquise, marches.
  const door = new THREE.Group();
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.92, 0.05), M.door);
  leaf.position.set(0, 0.66, 0.025);
  const panels = [0.42, 0.86].map((y) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.02), M.door);
    p.position.set(0, y, 0.06);
    return p;
  });
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), M.brass);
  handle.position.set(0.17, 0.62, 0.07);
  const fan = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.16), M.glass.clone());
  fan.position.set(0, 1.22, 0.015);
  glassPanes.push(fan);
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.06), M.frame);
  frameTop.position.set(0, 1.32, 0.03);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.36), M.zinc);
  canopy.position.set(0, 1.42, 0.18);
  canopy.rotation.x = 0.12;
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.3), M.stone);
  step1.position.set(0, 0.05, 0.15);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.16), M.stone);
  step2.position.set(0, 0.15, 0.08);
  door.add(leaf, ...panels, handle, fan, frameTop, canopy, step1, step2);
  door.position.set(0, 0, front);
  add(shadow(door), 0.36, 0.46, 'pop');

  // Jardin : un arbre, une haie, deux massifs.
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.1, 10), M.bark);
  trunk.position.y = 0.55;
  tree.add(trunk);
  [
    [0, 1.35, 0, 0.55, M.leaf],
    [0.28, 1.15, 0.1, 0.4, M.leafLight],
    [-0.25, 1.2, -0.05, 0.42, M.leaf],
    [0.05, 1.7, 0.05, 0.38, M.leafLight],
  ].forEach(([x, y, z, r, m]) => {
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m);
    f.position.set(x, y, z);
    tree.add(f);
  });
  tree.position.set(-2.15, 0, 0.9);
  add(shadow(tree), 0.1, 0.24, 'grow');
  const hedge = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), i % 2 ? M.leaf : M.leafLight);
    b.position.set(-1.6 + i * 0.5, 0.16, -1.75);
    b.scale.set(1.3, 0.85, 1);
    hedge.add(b);
  }
  [-1, 1].forEach((s) => {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), M.leafLight);
    bush.position.set(s * 0.6, 0.14, front + 0.3);
    bush.scale.set(1.2, 0.8, 1);
    hedge.add(bush);
  });
  add(shadow(hedge), 0.12, 0.26, 'grow');

  // --- Rénovation ---------------------------------------------------
  // Panneaux solaires sur le pan avant, posés un à un.
  const solarRoot = new THREE.Group();
  // Repère du pan avant : y local = normale au toit, z local = la pente.
  solarRoot.position.copy(frontPan.position);
  solarRoot.rotation.x = angle;
  root.add(solarRoot);
  let k = 0;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const panel = new THREE.Group();
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.025, 0.58), [M.alu, M.alu, M.solar, M.alu, M.alu, M.alu]);
      panel.add(cell);
      panel.position.set(0.2 + c * 0.44, t / 2 + 0.03, -0.36 + r * 0.62);
      add(shadow(panel), 0.56 + k * 0.03, 0.64 + k * 0.03, 'slide', solarRoot);
      k++;
    }
  }
  // Pompe à chaleur contre le pignon droit.
  const pac = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.6), M.unit);
  box.position.y = 0.26;
  const grill = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 28), M.fan);
  grill.rotation.z = Math.PI / 2;
  grill.position.set(0.145, 0.28, 0.06);
  const feet = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.64), M.zinc);
  feet.position.y = 0.025;
  pac.add(box, grill, feet);
  pac.position.set(L / 2 + 0.28, 0, -0.45);
  add(shadow(pac), 0.78, 0.88, 'pop');

  return { root, parts, glassPanes };
}

// Applique l'avancement p (0 à 1) à chaque partie.
function apply(parts, glassPanes, p) {
  parts.forEach(({ obj, from, to, kind }) => {
    const t = clamp01((p - from) / (to - from));
    const base = obj.userData.base;
    const s = obj.userData.baseScale;
    obj.visible = t > 0.001;
    if (kind === 'rise') obj.scale.set(s.x, s.y * Math.max(0.001, easeOut(t)), s.z);
    else if (kind === 'grow') obj.scale.copy(s).multiplyScalar(Math.max(0.001, backOut(t)));
    else if (kind === 'pop') obj.scale.copy(s).multiplyScalar(Math.max(0.001, backOut(t)));
    else if (kind === 'drop') obj.position.set(base.x, base.y + (1 - easeOut(t)) * 2.2, base.z);
    else if (kind === 'slide') {
      obj.position.set(base.x, base.y + (1 - easeOut(t)) * 0.9, base.z - (1 - easeOut(t)) * 1.2);
      obj.scale.copy(s).multiplyScalar(Math.max(0.001, easeOut(t)));
    }
  });
  // Les fenêtres s'allument à mesure que la maison passe vers A.
  const glow = clamp01((p - 0.6) / 0.35);
  glassPanes.forEach((g, i) => {
    g.material.emissiveIntensity = glow * (0.55 + (i % 3) * 0.12);
  });
}

export function mountHouse(host, reduced) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return false;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;

  const { root, parts, glassPanes } = buildHouse();
  const stage = new THREE.Group();
  stage.add(root);
  scene.add(stage);

  scene.add(new THREE.HemisphereLight(0xe4dcff, 0x2a2236, 0.9));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.6);
  sun.position.set(4.5, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -4.5;
  sun.shadow.camera.right = 4.5;
  sun.shadow.camera.top = 4.5;
  sun.shadow.camera.bottom = -4.5;
  sun.shadow.camera.far = 20;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x8e6bff, 1.4);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 4.3, 11.4);
  camera.lookAt(0, 0.95, 0);

  const resize = () => {
    const w = host.clientWidth || 300;
    const h = host.clientHeight || w;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // Recule la caméra si le cadre est étroit, pour garder tout le terrain.
    const fit = Math.max(1, 1.1 / camera.aspect);
    camera.position.set(0, 4.3 * fit, 11.4 * fit);
    camera.lookAt(0, 0.95, 0);
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(host);

  let shown = -1;
  let visible = false;
  let raf = 0;
  const t0 = performance.now();
  const frame = (now) => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const p = reduced ? 1 : clamp01(host.__p ?? 0);
    if (p !== shown) {
      apply(parts, glassPanes, p);
      shown = p;
    }
    // Trois quarts gauche au début, la maison pivote avec le scroll.
    const sway = reduced ? 0 : Math.sin((now - t0) * 0.00035) * 0.05;
    stage.rotation.y = -0.72 + p * 0.36 + sway;
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }).observe(host);
  frame(performance.now());
  host.classList.add('is-ready');
  // Inspection en développement : rendu à un avancement donné.
  if (import.meta.env.DEV) {
    window.__house = (p) => {
      apply(parts, glassPanes, p);
      shown = p;
      stage.rotation.y = -0.72 + p * 0.36;
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    };
  }
  return true;
}
