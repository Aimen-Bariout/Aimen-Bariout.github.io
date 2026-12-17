// ============================================================
//  FORMES DES PARTICULES
//  Chaque forme est dessinée sur un canvas 2D caché, puis on tire
//  au hasard N points là où il y a de la matière. Le résultat est
//  un tableau de positions normalisées : la forme tient dans une
//  boîte de hauteur 1, centrée sur l'origine.
// ============================================================

const SAMPLE_WIDTH = 640; // résolution du canvas d'échantillonnage

/**
 * Tire `count` points dans un canvas, avec une probabilité
 * proportionnelle au poids de chaque pixel.
 * @param {HTMLCanvasElement} canvas
 * @param {number} count
 * @param {(r:number,g:number,b:number,a:number)=>number} weightOf poids 0..1 d'un pixel
 * @param {number} depth amplitude du relief (z) tiré du poids
 * @param {(i:number)=>number} [zOf] relief propre à chaque pixel, à la place du poids
 */
function sampleCanvas(canvas, count, weightOf, depth = 0.08, zOf = null) {
  const { width: w, height: h } = canvas;
  const data = canvas.getContext('2d').getImageData(0, 0, w, h).data;

  // Liste cumulée des poids pour un tirage pondéré rapide.
  const idx = [];
  const cumul = [];
  let total = 0;
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const wgt = weightOf(data[o], data[o + 1], data[o + 2], data[o + 3]);
    if (wgt > 0.02) {
      total += wgt;
      idx.push(i);
      cumul.push(total);
    }
  }

  const out = new Float32Array(count * 3);
  if (!idx.length) return out;

  const scale = 1 / h; // hauteur normalisée à 1
  for (let n = 0; n < count; n++) {
    // Recherche dichotomique dans les poids cumulés.
    const r = Math.random() * total;
    let lo = 0;
    let hi = cumul.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumul[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const i = idx[lo];
    const px = (i % w) + Math.random();
    const py = Math.floor(i / w) + Math.random();
    const o = i * 4;
    const wgt = weightOf(data[o], data[o + 1], data[o + 2], data[o + 3]);

    out[n * 3] = (px - w / 2) * scale;
    out[n * 3 + 1] = -(py - h / 2) * scale;
    out[n * 3 + 2] = zOf ? zOf(i) : (wgt - 0.5) * depth + (Math.random() - 0.5) * 0.01;
  }
  return out;
}

const luma = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/** Texte ou chiffre dessiné en Archivo très gras et étiré. */
export function textShape(text, count) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const fontSize = 260;
  const font = `900 ${fontSize}px "Archivo Variable", "Archivo", sans-serif`;

  ctx.font = font;
  if ('fontStretch' in ctx) ctx.fontStretch = 'ultra-expanded';
  const width = Math.ceil(ctx.measureText(text).width) + 40;

  canvas.width = Math.max(width, 200);
  canvas.height = Math.round(fontSize * 1.05);
  // Redimensionner le canvas remet le contexte à zéro.
  ctx.font = font;
  if ('fontStretch' in ctx) ctx.fontStretch = 'ultra-expanded';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + fontSize * 0.04);

  return { points: sampleCanvas(canvas, count, (r, g, b, a) => a / 255, 0.06), aspect: canvas.width / canvas.height };
}

/**
 * Portrait à partir d'une photo détourée sur fond blanc.
 * Les points se concentrent dans les zones claires (la peau, la
 * chemise) et sur les contours (yeux, sourcils, bouche, boucles), si
 * bien que les zones sombres (pupilles, cheveux) se lisent en creux.
 * Le relief vient d'une version très floue de la silhouette : le
 * centre du visage avance, les bords reculent, et la lumière ajoute
 * le modelé (nez, pommettes).
 */
export function imageShape(img, count) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const ratio = img.naturalHeight / img.naturalWidth;
  canvas.width = SAMPLE_WIDTH;
  canvas.height = Math.round(SAMPLE_WIDTH * ratio);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const W = canvas.width;
  const H = canvas.height;
  const d = ctx.getImageData(0, 0, W, H).data;
  const L = new Float32Array(W * H);
  const M = new Float32Array(W * H); // 1 sur la personne, 0 sur le fond
  for (let i = 0; i < W * H; i++) {
    const o = i * 4;
    L[i] = luma(d[o], d[o + 1], d[o + 2]);
    const white = d[o] > 250 && d[o + 1] > 250 && d[o + 2] > 250;
    M[i] = white ? 0 : 1;
  }

  // Relief : la silhouette floutée (deux passes de flou en boîte).
  const blur = (src, r) => {
    // Moyenne glissante par sommes cumulées, ligne puis colonne.
    const pass = (from, to, n, len, at) => {
      const pre = new Float32Array(len + 1);
      for (let k = 0; k < n; k++) {
        for (let j = 0; j < len; j++) pre[j + 1] = pre[j] + from[at(k, j)];
        for (let j = 0; j < len; j++) {
          const lo = Math.max(0, j - r);
          const hi = Math.min(len, j + r + 1);
          to[at(k, j)] = (pre[hi] - pre[lo]) / (hi - lo);
        }
      }
    };
    const tmp = new Float32Array(W * H);
    const dst = new Float32Array(W * H);
    pass(src, tmp, H, W, (y, x) => y * W + x);
    pass(tmp, dst, W, H, (x, y) => y * W + x);
    return dst;
  };
  const Z = blur(blur(M, 40), 40);
  // Contraste local : ce qui est plus sombre que son voisinage (yeux,
  // sourcils, moustache, bouche) se vide de points.
  const Lb = blur(L, 7);
  const rim = blur(M, 2);

  // Repères du visage sur portrait.png (fractions de la largeur et de
  // la hauteur de l'image) : centres des yeux, bout du nez, bouche, menton.
  const P = (fx, fy) => [fx * W, fy * H];
  const eyes = [P(158 / 372, 154 / 421), P(223 / 372, 158 / 421)];
  const nose = P(187 / 372, 187 / 421);
  const bridge = P(190 / 372, 150 / 421);
  const mouth = P(189 / 372, 217 / 421);
  const chin = P(188 / 372, 262 / 421);
  const cheeks = [P(146 / 372, 196 / 421), P(232 / 372, 199 / 421)];
  const u = W / 372; // un pixel de la photo, dans le canvas
  // Yeux redessinés, à peine plus ouverts que sur la photo. Comme les
  // points dessinent la lumière, ce qui est sombre reste vide : la ligne
  // des cils, le pli de la paupière, l'iris et la pupille. Le blanc de
  // l'œil est à demi rempli, avec un reflet net sur l'iris.
  const eyeAt = (x, y) => {
    for (const [ex, ey] of eyes) {
      const dx = (x - ex) / (13 * u);
      const dy = (y - ey) / (5.4 * u);
      const r = Math.hypot(dx, dy);
      // Pli de la paupière : un arc vide au-dessus de l'œil.
      const cr = Math.hypot((x - ex) / (14.5 * u), (y - (ey - 2.5 * u)) / (9.5 * u));
      if (dy < -0.6 && cr > 0.93 && cr < 1.06 && Math.abs(dx) < 0.95) return 0.04;
      if (r > 1.28) continue;
      if (r > 1) return dy < 0 ? 0 : 0.18; // cils en haut, bord plus doux en bas
      if (Math.hypot(x - (ex - 1.6 * u), y - (ey - 1.6 * u)) < 1.3 * u) return 1; // reflet
      const ir = Math.hypot(x - ex, y - (ey + 0.6 * u)) / (5 * u);
      if (ir < 0.5) return 0; // pupille
      if (ir < 1) return 0.08; // iris
      return 0.42; // blanc de l'œil
    }
    return -1;
  };
  const bump = (x, y, [cx, cy], sx, sy, amp) => amp * Math.exp(-(((x - cx) / (sx * u)) ** 2 + ((y - cy) / (sy * u)) ** 2) / 2);
  // Relief sculpté, en fraction de la hauteur : le nez avance (arête
  // puis pointe), les orbites se creusent, lèvres, pommettes et menton
  // ressortent un peu.
  const sculpt = (x, y) => {
    let z = bump(x, y, nose, 9, 13, 0.07) + bump(x, y, bridge, 6, 16, 0.035) + bump(x, y, mouth, 24, 9, 0.025);
    z += bump(x, y, chin, 20, 14, 0.025);
    for (const c of cheeks) z += bump(x, y, c, 18, 16, 0.02);
    for (const e of eyes) z -= bump(x, y, e, 15, 10, 0.035);
    return z;
  };

  const out = ctx.createImageData(W, H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const o = i * 4;
      if (!M[i]) continue;
      const gx = L[i + 1] - L[i - 1];
      const gy = L[i + W] - L[i - W];
      const edge = Math.min(1, Math.hypot(gx, gy) * 3.2);
      const local = L[i] - Lb[i];
      const outline = Math.min(1, Math.abs(M[i] - rim[i]) * 3);
      // Peau et chemise : densité selon la lumière, creusée par les
      // traits ; cheveux et veste : quelques points pour la texture.
      const skin = Math.max(0, Math.min(1, 1.15 * L[i] + 2.4 * local - 0.12)) ** 2.2;
      const eye = eyeAt(x, y);
      const v = eye >= 0 ? eye : Math.min(1, 0.02 + skin + 0.12 * edge * (1 - L[i]) + 0.7 * outline);
      const g = Math.round(v * 255);
      out.data[o] = out.data[o + 1] = out.data[o + 2] = g;
      out.data[o + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);

  const zOf = (i) =>
    (Z[i] - 0.5) * 0.3 + sculpt(i % W, Math.floor(i / W)) + (L[i] - 0.5) * 0.03 + (Math.random() - 0.5) * 0.006;
  const points = sampleCanvas(canvas, count, (r) => r / 255, 0, zOf);
  // Sur la photo, la tête penche un peu : on la redresse en alignant
  // les deux yeux à l'horizontale.
  const roll = Math.atan2(eyes[1][1] - eyes[0][1], eyes[1][0] - eyes[0][0]);
  const c = Math.cos(roll);
  const sn = Math.sin(roll);
  for (let n = 0; n < count; n++) {
    const x = points[n * 3];
    const y = points[n * 3 + 1];
    points[n * 3] = x * c - y * sn;
    points[n * 3 + 1] = x * sn + y * c;
  }
  return { points, aspect: W / H };
}

/**
 * Silhouette provisoire (tête et épaules) en attendant la vraie photo.
 * Un dégradé radial donne un peu de relief au visage.
 */
export function silhouetteShape(count) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const w = (canvas.width = 520);
  const h = (canvas.height = 640);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);

  const light = (x, y, r) => {
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#555');
    return g;
  };

  // Épaules et buste
  ctx.fillStyle = light(w / 2, h * 0.86, w * 0.55);
  ctx.beginPath();
  ctx.moveTo(w * 0.04, h);
  ctx.bezierCurveTo(w * 0.06, h * 0.74, w * 0.3, h * 0.68, w * 0.4, h * 0.66);
  ctx.lineTo(w * 0.6, h * 0.66);
  ctx.bezierCurveTo(w * 0.7, h * 0.68, w * 0.94, h * 0.74, w * 0.96, h);
  ctx.closePath();
  ctx.fill();

  // Cou
  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(w * 0.41, h * 0.5, w * 0.18, h * 0.18);

  // Tête
  ctx.fillStyle = light(w * 0.47, h * 0.3, w * 0.26);
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.33, w * 0.19, h * 0.21, 0, 0, Math.PI * 2);
  ctx.fill();

  return { points: sampleCanvas(canvas, count, (r, g, b) => luma(r, g, b), 0.14), aspect: w / h };
}

// Petit générateur pseudo-aléatoire à graine : le réseau garde le
// même dessin à chaque visite.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tirage gaussien simple (Box-Muller).
function gauss() {
  const u = 1 - Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
}

/**
 * Réseau de comptes : des nœuds reliés à leurs voisins les plus proches.
 * Environ un tiers des points forme les nœuds, le reste dessine les liens.
 */
export function networkShape(count, { nodes = 26, aspect = 1.7 } = {}) {
  const rand = seeded(2030);
  const pts = [];
  for (let i = 0; i < nodes; i++) {
    pts.push({
      x: (rand() - 0.5) * aspect * 0.92,
      y: (rand() - 0.5) * 0.92,
      z: (rand() - 0.5) * 0.25,
      size: 0.012 + rand() * 0.02,
    });
  }

  // Chaque nœud est relié à ses 2 ou 3 voisins les plus proches.
  const edges = [];
  const seen = new Set();
  pts.forEach((p, i) => {
    const near = pts
      .map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2 + Math.floor(rand() * 2));
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([p, pts[j]]);
      }
    }
  });

  const out = new Float32Array(count * 3);
  const nodeShare = Math.floor(count * 0.35);
  for (let n = 0; n < count; n++) {
    let x;
    let y;
    let z;
    if (n < nodeShare) {
      const p = pts[n % pts.length];
      x = p.x + gauss() * p.size;
      y = p.y + gauss() * p.size;
      z = p.z + gauss() * p.size;
    } else {
      const [a, b] = edges[n % edges.length];
      const t = Math.random();
      x = a.x + (b.x - a.x) * t + gauss() * 0.002;
      y = a.y + (b.y - a.y) * t + gauss() * 0.002;
      z = a.z + (b.z - a.z) * t;
    }
    out[n * 3] = x;
    out[n * 3 + 1] = y;
    out[n * 3 + 2] = z;
  }
  return { points: out, aspect };
}

/**
 * Socle : quatre blocs de même taille, côte à côte. Une partie des
 * points souligne les contours pour que chaque bloc se lise net.
 */
export function socleShape(count, { blocks = 4, cols = 4, blockAspect = 1.5, gap = 0.14 } = {}) {
  const rows = Math.ceil(blocks / cols);
  // Dimensions en unités « hauteur d'un bloc », ramenées ensuite à 1.
  const width = cols * blockAspect + (cols - 1) * gap;
  const height = rows + (rows - 1) * gap;
  const out = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    const b = n % blocks; // répartition égale : aucun bloc plus dense
    const col = b % cols;
    const row = Math.floor(b / cols);
    const left = -width / 2 + col * (blockAspect + gap);
    const top = height / 2 - row * (1 + gap);
    let u = Math.random();
    let v = Math.random();
    if (Math.random() < 0.3) {
      // Sur un bord du bloc.
      if (Math.random() < 0.5) u = Math.random() < 0.5 ? 0 : 1;
      else v = Math.random() < 0.5 ? 0 : 1;
    }
    out[n * 3] = (left + u * blockAspect) / height;
    out[n * 3 + 1] = (top - v) / height;
    out[n * 3 + 2] = (Math.random() - 0.5) * 0.08;
  }
  return { points: out, aspect: width / height };
}

/** Champ de points en attente : un nuage diffus, sans forme. */
export function fieldShape(count, { aspect = 2.2 } = {}) {
  const out = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    // Disque aplati, plus dense au centre.
    const r = Math.sqrt(Math.random()) * 0.5;
    const th = Math.random() * Math.PI * 2;
    out[n * 3] = Math.cos(th) * r * aspect;
    out[n * 3 + 1] = Math.sin(th) * r * 0.8;
    out[n * 3 + 2] = gauss() * 0.08;
  }
  return { points: out, aspect };
}

/** Charge le portrait (photo du CV détourée) s'il existe, sinon renvoie null. */
export function loadPortrait(src = 'portrait.png') {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
