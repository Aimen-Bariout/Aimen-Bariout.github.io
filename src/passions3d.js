// ============================================================
//  PASSIONS EN 3D
//  Un petit objet par passion, repris de l'ancien site et passé
//  aux couleurs du nouveau : pion d'échecs, piano à queue, ballon,
//  caméra. L'objet tourne doucement ; on peut le faire pivoter en
//  le glissant. Chaque scène s'arrête quand elle sort de l'écran.
// ============================================================

import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Matières : laque prune, métal violet, ivoire, ébène.
const mat = {
  lacquer: () => new THREE.MeshPhysicalMaterial({ color: 0x1a1230, metalness: 0.1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }),
  // Laque du piano plus claire : elle doit se détacher du fond sombre.
  plum: () => new THREE.MeshPhysicalMaterial({ color: 0x4a3590, metalness: 0.15, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 }),
  metal: () => new THREE.MeshStandardMaterial({ color: 0xb9a4ff, metalness: 1, roughness: 0.22 }),
  metalSoft: () => new THREE.MeshStandardMaterial({ color: 0x9d86f0, metalness: 0.9, roughness: 0.35 }),
  rose: () => new THREE.MeshStandardMaterial({ color: 0xff4fb8, metalness: 0.6, roughness: 0.3 }),
  ivory: () => new THREE.MeshStandardMaterial({ color: 0xf3eefb, roughness: 0.35 }),
  ebony: () => new THREE.MeshStandardMaterial({ color: 0x0d0914, roughness: 0.3, metalness: 0.2 }),
};

// Environnement studio peint au canvas : donne de vrais reflets sans
// fichier HDR. Une texture par rendu (elle appartient à son contexte).
function studioEnvironment(renderer) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#f1ecfb');
  sky.addColorStop(0.45, '#8f7cc4');
  sky.addColorStop(0.55, '#33284d');
  sky.addColorStop(1, '#0d0914');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);
  const box = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  box(120, 55, 95, 'rgba(255,255,255,1)');
  box(380, 70, 75, 'rgba(255,120,200,0.9)');
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return env;
}

// --- Pion d'échecs : profil de révolution ----------------------
function buildPawn() {
  const profile = [
    [0, 0], [0.46, 0], [0.46, 0.045], [0.44, 0.075], [0.36, 0.105], [0.33, 0.135],
    [0.3, 0.165], [0.245, 0.215], [0.185, 0.35], [0.155, 0.52], [0.148, 0.68], [0.152, 0.8],
    [0.225, 0.855], [0.255, 0.895], [0.245, 0.935], [0.175, 0.975], [0.152, 1.02], [0.15, 1.09],
    [0.215, 1.145], [0.295, 1.245], [0.315, 1.35], [0.285, 1.46], [0.205, 1.545], [0.105, 1.6], [0, 1.615],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), mat.metal());
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.017, 12, 48), mat.rose());
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.9;
  const inner = new THREE.Group();
  inner.add(body, collar);
  inner.position.y = -0.82;
  const group = new THREE.Group();
  group.add(inner);
  return { group, distance: 3.5, height: 0.08 };
}

// --- Piano à queue ---------------------------------------------
function buildPiano() {
  const s = new THREE.Shape();
  s.moveTo(-0.98, 0);
  s.lineTo(-0.98, 2.16);
  s.quadraticCurveTo(-0.98, 2.62, -0.56, 2.66);
  s.quadraticCurveTo(0.18, 2.68, 0.64, 2.18);
  s.quadraticCurveTo(1, 1.76, 1, 1.14);
  s.quadraticCurveTo(1, 0.46, 0.94, 0.14);
  s.quadraticCurveTo(0.92, 0, 0.78, 0);
  s.lineTo(-0.98, 0);

  const inner = new THREE.Group();
  const TOP = 0.42;
  const DECK = TOP + 0.025;
  const extrude = (depth, bevel) =>
    new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 48 });
  inner.add(new THREE.Mesh(extrude(TOP, 0.025), mat.plum()));

  // Liseré violet le long de l'arête.
  const rim = s.getPoints(160).map((p) => new THREE.Vector3(p.x, p.y, DECK));
  if (rim[0].distanceTo(rim[rim.length - 1]) < 1e-4) rim.pop();
  inner.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true, 'catmullrom', 0.02), 240, 0.015, 8, true), mat.metal()));

  // Couvercle ouvert sur sa béquille.
  const pivot = new THREE.Group();
  pivot.position.set(-0.98, 0, DECK + 0.035);
  const lid = new THREE.Mesh(extrude(0.05, 0.01), mat.plum());
  lid.position.set(0.98, 0, 0);
  pivot.add(lid);
  pivot.rotation.y = -0.95; // grand ouvert : on voit le cadre et les cordes
  inner.add(pivot);
  // Béquille : elle touche le couvercle ouvert (à 0,65 de la charnière,
  // le couvercle est à x = -0,6 et 0,53 au-dessus de la table).
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.53, 10), mat.metalSoft());
  stick.rotation.x = Math.PI / 2;
  stick.position.set(-0.6, 1.55, DECK + 0.3);
  inner.add(stick);

  // Intérieur visible sous le couvercle : cadre métallique et cordes.
  const plateShape = new THREE.Shape(s.getPoints(120).map((q) => new THREE.Vector2(q.x * 0.9 + 0.01, q.y * 0.86 + 0.32)));
  const plate = new THREE.Mesh(
    new THREE.ExtrudeGeometry(plateShape, { depth: 0.012, bevelEnabled: false, curveSegments: 48 }),
    new THREE.MeshStandardMaterial({ color: 0xc9b98a, metalness: 0.85, roughness: 0.35 }),
  );
  plate.position.z = DECK;
  inner.add(plate);
  // Cordes : de l'avant du cadre vers la courbe du fond, en éventail.
  const strings = [];
  const back = plateShape.getPoints(200).filter((q) => q.y > 1.2);
  const n = 34;
  for (let k = 0; k < n; k++) {
    const x = -0.84 + (k / (n - 1)) * 1.62;
    const end = back.reduce((a, q) => (Math.abs(q.x - x) < Math.abs(a.x - x) ? q : a), back[0]);
    strings.push(new THREE.Vector3(x, 0.62, DECK + 0.02), new THREE.Vector3(x * 0.96, end.y - 0.06, DECK + 0.02));
  }
  inner.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(strings),
      new THREE.LineBasicMaterial({ color: 0xeee6ff, transparent: true, opacity: 0.7 }),
    ),
  );

  // Pupitre incliné, avec une partition.
  const desk = new THREE.Group();
  desk.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.02, 0.3), mat.plum()));
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.005, 0.26), mat.ivory());
  sheet.position.set(0, 0.013, 0.01);
  desk.add(sheet);
  desk.position.set(0.01, 0.58, DECK + 0.18);
  desk.rotation.x = 1.15;
  inner.add(desk);

  // Clavier complet : 52 touches blanches, les noires selon le vrai
  // motif (de La à Do), joues, barre de devant et cylindre.
  const keys = new THREE.Group();
  const N = 52;
  const gap = 0.003;
  const total = 1.74;
  const kw = (total - (N - 1) * gap) / N;
  const KX = 0.01; // centre du clavier
  const whiteGeo = new RoundedBoxGeometry(kw, 0.03, 0.34, 2, 0.004);
  const blackGeo = new RoundedBoxGeometry(kw * 0.58, 0.04, 0.2, 2, 0.005);
  const blackAfter = [true, false, true, true, false, true, true]; // La Si Do Ré Mi Fa Sol
  for (let k = 0; k < N; k++) {
    const x = -total / 2 + k * (kw + gap) + kw / 2;
    const w = new THREE.Mesh(whiteGeo, mat.ivory());
    w.position.set(x, 0, 0);
    keys.add(w);
    if (k < N - 1 && blackAfter[k % 7]) {
      const bk = new THREE.Mesh(blackGeo, mat.ebony());
      bk.position.set(x + (kw + gap) / 2, 0.03, -0.07);
      keys.add(bk);
    }
  }
  keys.position.set(KX, 0.2, DECK + 0.01);
  // Le haut des touches vers le haut, les noires vers le fond du piano.
  keys.rotation.x = Math.PI / 2;
  inner.add(keys);
  // Barre de devant, sous les touches.
  const slip = new THREE.Mesh(new THREE.BoxGeometry(total + 0.02, 0.025, 0.06), mat.plum());
  slip.position.set(KX, 0.015, DECK - 0.01);
  inner.add(slip);
  // Joues arrondies de part et d'autre.
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.4, 0.11, 3, 0.02), mat.plum());
    cheek.position.set(KX + side * (total / 2 + 0.045), 0.2, DECK + 0.035);
    inner.add(cheek);
  });
  // Cylindre (couvre-clavier relevé) et son liseré.
  const fall = new THREE.Mesh(new RoundedBoxGeometry(total + 0.02, 0.07, 0.12, 3, 0.02), mat.plum());
  fall.position.set(KX, 0.43, DECK + 0.06);
  inner.add(fall);
  const fallLine = new THREE.Mesh(new THREE.BoxGeometry(total * 0.9, 0.004, 0.004), mat.metal());
  fallLine.position.set(KX, 0.395, DECK + 0.1);
  inner.add(fallLine);
  // Charnières dorées du couvercle.
  [0.5, 1.3, 2.05].forEach((y) => {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 12), mat.metal());
    h.position.set(-0.985, y, DECK + 0.03);
    inner.add(h);
  });

  // Pieds tournés, avec bague et roulette dorées.
  const legProfile = [
    [0, 0], [0.042, 0], [0.05, 0.03], [0.058, 0.07], [0.05, 0.1], [0.054, 0.26], [0.062, 0.36],
    [0.075, 0.42], [0.09, 0.45], [0.082, 0.48], [0.092, 0.52], [0.092, 0.56], [0, 0.56],
  ].map(([r, h]) => new THREE.Vector2(r, h));
  const legGeo = new THREE.LatheGeometry(legProfile, 28);
  legGeo.rotateX(Math.PI / 2);
  legGeo.translate(0, 0, -0.56);
  const brass = new THREE.MeshStandardMaterial({ color: 0xd8bf7a, metalness: 1, roughness: 0.28 });
  [[-0.78, 0.28], [0.66, 0.3], [-0.45, 2.3]].forEach(([x, y]) => {
    const leg = new THREE.Mesh(legGeo, mat.plum());
    leg.position.set(x, y, 0);
    inner.add(leg);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.035, 18), brass);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(x, y, -0.545);
    inner.add(cuff);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 18), brass);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, -0.6);
    inner.add(wheel);
  });

  // Banc du pianiste, avec son coussin capitonné.
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.3, 0.05, 3, 0.015), mat.plum());
  const cushion = new THREE.Mesh(
    new RoundedBoxGeometry(0.74, 0.27, 0.05, 4, 0.022),
    new THREE.MeshStandardMaterial({ color: 0x2a1f45, roughness: 0.85 }),
  );
  cushion.position.z = 0.045;
  bench.add(seat, cushion);
  [[-0.34, -0.11], [0.34, -0.11], [-0.34, 0.11], [0.34, 0.11]].forEach(([x, y]) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.42, 12), mat.plum());
    l.rotation.x = Math.PI / 2;
    l.position.set(x, y, -0.23);
    bench.add(l);
  });
  bench.position.set(KX, -0.42, -0.17);
  inner.add(bench);
  // Lyre et trois pédales, sous le clavier.
  const lyre = new THREE.Group();
  [-0.09, 0.09].forEach((x) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 10), mat.plum());
    bar.rotation.x = Math.PI / 2;
    bar.position.set(x, 0, -0.22);
    lyre.add(bar);
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.06), mat.plum());
  box.position.set(0, 0, -0.46);
  lyre.add(box);
  [-0.1, 0, 0.1].forEach((x) => {
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.014), new THREE.MeshStandardMaterial({ color: 0xc9b98a, metalness: 0.9, roughness: 0.3 }));
    pedal.position.set(x, -0.09, -0.47);
    lyre.add(pedal);
  });
  lyre.position.set(0.01, 0.5, 0);
  inner.add(lyre);

  inner.rotation.x = -Math.PI / 2;
  inner.updateMatrixWorld(true);
  inner.position.sub(new THREE.Box3().setFromObject(inner).getCenter(new THREE.Vector3()));
  inner.updateMatrixWorld(true);
  const radius = new THREE.Box3().setFromObject(inner).getBoundingSphere(new THREE.Sphere()).radius;
  const d = (radius * 0.88) / Math.sin((16 * Math.PI) / 180);
  const group = new THREE.Group();
  group.add(inner);
  // De trois quarts, vu d'en haut : le clavier et l'intérieur ouvert. Il
  // oscille autour de cet angle au lieu de tourner sur lui-même (de dos,
  // le couvercle cache tout).
  return { group, distance: d * 0.72, height: d * 0.56, swing: { center: -0.75, amp: 0.45 } };
}

// --- Ballon : icosaèdre tronqué (12 pentagones, 20 hexagones) --
// Une sphère très fine dont chaque point prend la couleur de la pièce
// la plus proche. Les coutures sont creusées et chaque pièce est
// légèrement bombée, comme un vrai ballon cousu.
function buildBall() {
  // Centres des pièces : pentagones aux sommets de l'icosaèdre,
  // hexagones au centre de ses faces.
  const ico = new THREE.IcosahedronGeometry(1, 0);
  const pos = ico.getAttribute('position');
  const pents = [];
  const hexes = [];
  for (let i = 0; i < pos.count; i += 3) {
    const tri = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(pos, i + k).normalize());
    tri.forEach((v) => {
      if (!pents.some((u) => u.distanceTo(v) < 1e-3)) pents.push(v);
    });
    hexes.push(tri[0].clone().add(tri[1]).add(tri[2]).normalize());
  }
  // Angle du centre d'une pièce à son bord : 16,5° pour un pentagone,
  // 20,9° pour un hexagone. On compare des distances ramenées à ce bord.
  const PENT = 20.9 / 16.47;
  const centers = [...pents.map((v) => ({ v, k: PENT, pent: true })), ...hexes.map((v) => ({ v, k: 1, pent: false }))];

  // Sphère fine, sommets fusionnés (sans uv ni normales, qui empêchent
  // la fusion) pour des normales lisses.
  const raw = new THREE.IcosahedronGeometry(1, 48);
  raw.deleteAttribute('normal');
  raw.deleteAttribute('uv');
  const geo = mergeVertices(raw);
  const p = geo.getAttribute('position');
  const colors = new Float32Array(p.count * 3);
  const dark = new THREE.Color(0x1d1438);
  const light = new THREE.Color(0xf4f0fb);
  const seam = new THREE.Color(0x3a3152);
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let d1 = Infinity;
    let d2 = Infinity;
    let best = null;
    for (const ctr of centers) {
      const d = v.angleTo(ctr.v) * ctr.k;
      if (d < d1) {
        d2 = d1;
        d1 = d;
        best = ctr;
      } else if (d < d2) d2 = d;
    }
    // 0 sur la couture, 1 au cœur de la pièce.
    const edge = Math.min(1, (d2 - d1) / 0.05);
    const puff = Math.sin(Math.min(1, (d2 - d1) / 0.35) * Math.PI * 0.5);
    const r = 1 - 0.028 * (1 - edge) + 0.012 * puff;
    v.multiplyScalar(r);
    p.setXYZ(i, v.x, v.y, v.z);
    c.copy(best.pent ? dark : light).lerp(seam, (1 - edge) * 0.85);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const ball = new THREE.Mesh(
    geo,
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  );
  const group = new THREE.Group();
  group.add(ball);
  group.rotation.x = 0.4;
  return { group, distance: 5, height: 0.2 };
}

// --- Caméra de cinéma ------------------------------------------
// Corps arrondi, objectif à bagues crantées, pare-soleil carré,
// poignée, viseur, écran latéral qui montre une image en montage,
// voyant d'enregistrement et tête de trépied.
function monitorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  // Image en cours de montage : un ciel du soir et une ligne d'horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 112);
  sky.addColorStop(0, '#2a1c5c');
  sky.addColorStop(0.6, '#8e6bff');
  sky.addColorStop(1, '#ff8ac8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 112);
  ctx.fillStyle = '#140d24';
  ctx.beginPath();
  ctx.moveTo(0, 112);
  ctx.lineTo(0, 86);
  ctx.lineTo(60, 70);
  ctx.lineTo(110, 84);
  ctx.lineTo(170, 62);
  ctx.lineTo(256, 88);
  ctx.lineTo(256, 112);
  ctx.fill();
  // Grille des tiers.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  [85, 171].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 112);
    ctx.stroke();
  });
  [37, 75].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  });
  // Timeline : pistes et tête de lecture.
  ctx.fillStyle = '#0d0914';
  ctx.fillRect(0, 112, 256, 48);
  [
    [8, 120, 70, '#8e6bff'],
    [82, 120, 96, '#b9a4ff'],
    [182, 120, 66, '#8e6bff'],
    [8, 138, 120, '#ff4fb8'],
    [134, 138, 114, '#d977b4'],
  ].forEach(([x, y, w, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, 12);
  });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(150, 114, 2, 44);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function knurl(radius, length, count, material) {
  // Bague crantée : des stries régulières autour de l'axe X.
  const rib = new THREE.BoxGeometry(length, 0.03, 0.03);
  const ribs = new THREE.InstancedMesh(rib, material, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);
    m.compose(new THREE.Vector3(0, Math.cos(a) * radius, Math.sin(a) * radius), q, new THREE.Vector3(1, 1, 1));
    ribs.setMatrixAt(i, m);
  }
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(radius - 0.005, radius - 0.005, length, 48), material);
  core.rotation.z = Math.PI / 2;
  g.add(core, ribs);
  return g;
}

function buildCamera() {
  const inner = new THREE.Group();
  const along = (mesh) => {
    mesh.rotation.z = Math.PI / 2; // cylindre couché le long de X
    return mesh;
  };
  // Corps.
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.9, 0.78, 5, 0.09), mat.plum());
  inner.add(body);
  // Aérations sur le dessus.
  for (let i = 0; i < 5; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.035), mat.ebony());
    v.position.set(-0.1, 0.452, -0.2 + i * 0.1);
    inner.add(v);
  }
  // Monture et objectif.
  const mount = along(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 48), mat.metal()));
  mount.position.x = 0.69;
  const barrel = along(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.72, 48), mat.ebony()));
  barrel.position.x = 1.08;
  inner.add(mount, barrel);
  const focus = knurl(0.315, 0.13, 56, mat.ebony());
  focus.position.x = 0.92;
  const zoom = knurl(0.315, 0.1, 56, mat.ebony());
  zoom.position.x = 1.22;
  inner.add(focus, zoom);
  const mark = along(new THREE.Mesh(new THREE.CylinderGeometry(0.318, 0.318, 0.022, 48), mat.rose()));
  mark.position.x = 1.06;
  inner.add(mark);
  // Molette de mise au point, engrenée sur la bague.
  const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20), mat.metalSoft());
  gear.rotation.z = Math.PI / 2;
  gear.position.set(0.92, -0.42, 0.06);
  inner.add(gear);
  const front = along(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 48), mat.metal()));
  front.position.x = 1.47;
  const glass = along(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.02, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x2a1f5c, metalness: 0.3, roughness: 0.04, clearcoat: 1, iridescence: 0.6 }),
    ),
  );
  glass.position.x = 1.51;
  inner.add(front, glass);
  // Pare-soleil carré, ouvert à l'avant.
  const hoodGeo = new THREE.CylinderGeometry(0.44, 0.35, 0.24, 4, 1, true);
  hoodGeo.rotateY(Math.PI / 4);
  hoodGeo.rotateZ(-Math.PI / 2);
  const hood = new THREE.Mesh(hoodGeo, new THREE.MeshStandardMaterial({ color: 0x0d0914, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }));
  hood.position.x = 1.62;
  inner.add(hood);
  // Poignée.
  [-0.32, 0.32].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 14), mat.metal());
    post.position.set(x, 0.55, 0);
    inner.add(post);
  });
  const grip = along(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.92, 20), mat.ebony()));
  grip.position.set(0, 0.67, 0);
  inner.add(grip);
  // Viseur et œilleton.
  const finder = along(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 24), mat.ebony()));
  finder.position.set(-0.82, 0.28, 0.22);
  const cup = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 12, 28), mat.ebony());
  cup.rotation.y = Math.PI / 2;
  cup.position.set(-1.04, 0.28, 0.22);
  inner.add(finder, cup);
  // Écran latéral entrouvert, avec une image en montage.
  const monitor = new THREE.Group();
  const shell = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.42, 0.04, 3, 0.015), mat.plum());
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.35),
    new THREE.MeshBasicMaterial({ map: monitorTexture(), toneMapped: false }),
  );
  screen.position.z = 0.021;
  monitor.add(shell, screen);
  monitor.position.set(-0.05, 0.05, 0.46);
  monitor.rotation.y = 0.32;
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 12), mat.metal());
  hinge.position.set(-0.36, 0.05, 0.41);
  inner.add(monitor, hinge);
  // Bouton d'enregistrement et voyant.
  const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), mat.rose());
  rec.rotation.z = Math.PI / 2;
  rec.position.set(-0.66, -0.15, 0.2);
  const tally = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 10), new THREE.MeshBasicMaterial({ color: 0xff4fb8 }));
  tally.position.set(0.6, 0.36, 0.3);
  inner.add(rec, tally);
  // Plaque et tête de trépied.
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.46), mat.metalSoft());
  plate.position.y = -0.475;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.2, 32), mat.ebony());
  head.position.y = -0.6;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 12), mat.metal());
  bar.rotation.z = Math.PI / 2 - 0.35;
  bar.position.set(-0.55, -0.72, 0);
  inner.add(plate, head, bar);

  inner.position.set(-0.32, 0.05, 0);
  inner.rotation.y = -0.6; // de trois quarts, objectif et écran vers nous
  const group = new THREE.Group();
  group.add(inner);
  return { group, distance: 6.4, height: 1.1, swing: { center: -0.15, amp: 0.4 } };
}
const BUILDERS = { echecs: buildPawn, piano: buildPiano, football: buildBall, montage: buildCamera };

// Monte un objet dans son emplacement : rotation lente, glisser pour
// tourner, pause hors de l'écran.
function mount(host) {
  const build = BUILDERS[host.dataset.model];
  if (!build) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  const { group, distance, height, swing } = build();
  if (swing) group.rotation.y = swing.center;
  scene.add(group);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xfff4fb, 1.5);
  key.position.set(2.6, 3.2, 3.2);
  const fill = new THREE.DirectionalLight(0xb9a4ff, 0.6);
  fill.position.set(-3.2, -0.6, 2.2);
  const rim = new THREE.DirectionalLight(0xff4fb8, 0.8);
  rim.position.set(-1.4, 2.2, -3);
  scene.add(key, fill, rim);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, height, distance);
  camera.lookAt(0, 0, 0);

  const resize = () => {
    const w = host.clientWidth || 200;
    const h = host.clientHeight || w;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(host);

  // Glisser pour tourner ; la rotation lente reprend ensuite.
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let vel = 0.004;
  let idle = !REDUCED;
  let timer = 0;
  host.addEventListener('pointerdown', (e) => {
    dragging = true;
    idle = false;
    lastX = e.clientX;
    lastY = e.clientY;
    host.setPointerCapture(e.pointerId);
    clearTimeout(timer);
  });
  host.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    group.rotation.y += dx * 0.012;
    group.rotation.x = Math.max(-0.55, Math.min(0.55, group.rotation.x + dy * 0.008));
    vel = dx * 0.0015;
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (!REDUCED) timer = setTimeout(() => (idle = true), 1800);
  };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => host.addEventListener(ev, end));

  let visible = false;
  let raf = 0;
  const baseY = group.position.y;
  const t0 = performance.now();
  const loop = (now) => {
    raf = visible ? requestAnimationFrame(loop) : 0;
    if (idle && !dragging && swing) {
      // Retour doux vers l'angle choisi, puis lente oscillation.
      const target = swing.center + Math.sin((now - t0) * 0.0004) * swing.amp;
      group.rotation.y += (target - group.rotation.y) * 0.02;
      group.rotation.x *= 0.97;
    } else if (idle && !dragging) {
      vel += (0.005 - vel) * 0.02;
      group.rotation.y += vel;
    } else if (!dragging) {
      vel *= 0.92;
      group.rotation.y += vel;
    }
    if (!REDUCED) group.position.y = baseY + Math.sin((now - t0) * 0.0011) * 0.035;
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(host);
  renderer.render(scene, camera); // première image tout de suite
  host.classList.add('is-ready');
}

export function mountPassions() {
  document.querySelectorAll('[data-model]').forEach(mount);
}
