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
 */
function sampleCanvas(canvas, count, weightOf, depth = 0.08) {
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
    out[n * 3 + 2] = (wgt - 0.5) * depth + (Math.random() - 0.5) * 0.01;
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
 * Portrait à partir d'une photo sur fond uni.
 * Le fond est estimé dans les coins : plus un pixel s'en éloigne,
 * plus il attire de points. Marche sur fond clair comme sur fond sombre.
 */
export function imageShape(img, count) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const ratio = img.naturalHeight / img.naturalWidth;
  canvas.width = SAMPLE_WIDTH;
  canvas.height = Math.round(SAMPLE_WIDTH * ratio);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const corner = (x, y) => {
    const o = (y * canvas.width + x) * 4;
    return luma(d[o], d[o + 1], d[o + 2]);
  };
  const bg = (corner(2, 2) + corner(canvas.width - 3, 2)) / 2;
  const weight = (r, g, b) => Math.min(1, Math.abs(luma(r, g, b) - bg) * 1.6);

  return { points: sampleCanvas(canvas, count, weight, 0.12), aspect: canvas.width / canvas.height };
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

/** Charge /portrait.jpg s'il existe, sinon renvoie null. */
export function loadPortrait(src = '/portrait.jpg') {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
