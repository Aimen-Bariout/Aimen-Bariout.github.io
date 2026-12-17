// ============================================================
//  POINT D'ENTRÉE
// ============================================================

import '@fontsource-variable/archivo/standard.css';
import 'lenis/dist/lenis.css';
import './style.css';

import { content } from './content.js';
import { renderSite } from './render.js';
import { textShape, imageShape, silhouetteShape, loadPortrait } from './particles/shapes.js';
import { initSmoothScroll, initIndex, playTextIntro, playCloudIntro, initChapters } from './scroll.js';
import { initAmbiance } from './ambiance.js';
import { initReveal } from './reveal.js';
import { initEffects } from './effects.js';
import { initExperiences } from './experiences.js';

// Animations réduites demandées par l'appareil. En développement,
// `?reduced` dans l'adresse permet de tester ce mode.
const reduced =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  (import.meta.env.DEV && new URLSearchParams(location.search).has('reduced'));

// Nombre de particules selon l'appareil : beaucoup moins sur mobile.
function particleCount() {
  if (window.innerWidth < 768) return 6000;
  if ((navigator.hardwareConcurrency || 4) <= 4) return 9000;
  return 15000;
}

// Colonne d'un panneau en pixels, comme dans le CSS (.panel) : l'index
// à gauche (14rem), les marges, deux colonnes séparées d'un espace.
function column(side) {
  const vw = window.innerWidth;
  const rem = 16;
  const gutter = Math.min(Math.max(1.25 * rem, vw * 0.04), 4 * rem);
  const gap = Math.min(Math.max(2 * rem, vw * 0.04), 5 * rem);
  const left = gutter + 14 * rem;
  const right = vw - gutter;
  const w = (right - left - gap) / 2;
  const center = side === 'left' ? left + w / 2 : right - w / 2;
  return { x: center / vw - 0.5, w: (w / vw) * 0.92 };
}

// Boîte de chaque forme dans l'écran, en fraction de la vue
// (x, y depuis le centre, y vers le haut ; h hauteur max ; w largeur max).
// Règle de lisibilité : une forme ne passe jamais sous le texte.
//  - Ordinateur : dans la colonne visuelle, opposée au texte.
//  - Mobile : dans le tiers haut de l'écran, le texte arrive dessous.
function layout(shape, aspect) {
  // Forme accrochée à une zone de la page : elle prend sa taille, et
  // le nuage la déplace avec la zone (voir anchorOffset dans cloud.js).
  if (shape.anchor) {
    const r = shape.anchor.getBoundingClientRect();
    return { x: 0, y: 0, w: (r.width / window.innerWidth) * 0.92, h: (r.height / window.innerHeight) * 0.85 };
  }
  const mobile = aspect < 1 || window.innerWidth < 900;
  const vh = window.innerHeight;
  switch (shape.kind) {
    case 'portrait':
      if (mobile) return { x: 0, y: 0.21, h: 0.46, w: 0.8 };
      // Calé à droite ; plus petit sur les écrans moins larges pour
      // ne pas passer derrière le texte.
      return aspect > 1.5 ? { x: 0.2, y: -0.04, h: 0.82, w: 0.5 } : { x: 0.26, y: -0.04, h: 0.82, w: 0.4 };
    case 'text': {
      if (mobile) {
        // Zone du chiffre : sous la marge haute du panneau (4,5rem), 30 % de haut.
        const top = vh * 0.1 + 72;
        return { x: 0, y: 0.5 - (top + vh * 0.15) / vh, h: 0.22, w: 0.86 };
      }
      const col = column(shape.slot);
      if (shape.step) return { x: col.x, y: 0.06, h: 0.36, w: col.w };
      // Zone du chiffre : sous la marge haute du panneau (6rem), 34 % de haut.
      const center = 96 + vh * 0.17;
      return { x: col.x, y: 0.5 - center / vh, h: 0.26, w: col.w };
    }
    default:
      return { x: 0, y: 0, h: 0.5 };
  }
}

// Poussière de fond : points au hasard sur tout l'écran (x, y de -0,5 à
// 0,5) et en profondeur (z de -3 à 0), loin derrière le texte.
function dustShape(count) {
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    points[i * 3] = Math.random() - 0.5;
    points[i * 3 + 1] = Math.random() - 0.5;
    points[i * 3 + 2] = -Math.random() * 3;
  }
  return { points, aspect: 1, kind: 'dust', color: 'violet' };
}

// Chiffre ou mot dessiné par le nuage.
const buildText = (s, count, extra = {}) => ({ ...textShape(s.shape, count), kind: 'text', color: s.color, slot: s.slot, ...extra });

async function init() {
  // 1. Le texte d'abord : la page est lisible sans attendre Three.js.
  const [expShapes, nextShapes] = renderSite(document.getElementById('app'), content);
  initAmbiance(reduced);
  const lenis = initSmoothScroll(reduced);
  initIndex();
  playTextIntro(reduced);
  const exp = initExperiences(reduced);
  const chapters = initChapters(reduced, exp);
  initReveal(reduced, content);
  initEffects({ reduced, lenis });

  // Maison 3D d'AKALI : chargée tout de suite (elle est dans le premier
  // panneau des expériences), le dessin reste si WebGL manque.
  const house = document.querySelector('.house3d');
  if (house) {
    import('./house3d.js')
      .then((m) => m.mountHouse(house, reduced) && house.closest('.house-wrap').classList.add('has-3d'))
      .catch(() => {});
  }

  // Objets 3D des passions : chargés quand la section approche.
  const passions = document.getElementById('passions');
  new IntersectionObserver(
    ([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      import('./passions3d.js').then((m) => m.mountPassions()).catch(() => {});
    },
    { rootMargin: '800px 0px' },
  ).observe(passions);

  // 2. Le nuage ensuite, dans un fichier à part (Three.js est lourd).
  //    C'est un bonus : si WebGL manque, le site reste complet.
  let cloud = null;
  const count = particleCount();
  try {
    const { createCloud } = await import('./particles/cloud.js');
    cloud = createCloud(document.getElementById('nuage'), { count, reduced });
  } catch (err) {
    document.documentElement.classList.add('no-webgl');
    console.warn('WebGL indisponible, site affiché sans particules.', err);
    return;
  }

  // La police doit être chargée avant de dessiner les chiffres.
  await document.fonts.load('900 260px "Archivo Variable"');
  const photo = await loadPortrait();
  const portrait = photo ? imageShape(photo, count) : silhouetteShape(count);

  // Séquence complète : le portrait, puis la poussière ; chaque étape se
  // forme à partir de la poussière et y retourne dès qu'on la dépasse.
  const dust = dustShape(count);
  // Chaque chiffre est accroché à sa zone dans la page : il défile avec
  // le texte. Avec le scroll horizontal, 300+ devient directement 1600
  // puis 1 300 € ; sans lui (mobile), chaque chiffre repart en poussière
  // avant que le suivant se forme.
  const zones = [...document.querySelectorAll('.panel-number-zone')];
  const stepZones = [...document.querySelectorAll('.step-zone')];
  const exps = expShapes.map((s, i) => buildText(s, count, { anchor: zones[i] }));
  const sequence = [
    { ...portrait, kind: 'portrait', color: 'violet', followTop: document.querySelector('.hero') },
    dust,
    ...(exp.usePin ? [...exps, dust] : exps.flatMap((s) => [s, dust])),
    ...nextShapes.flatMap((s, i) => [buildText(s, count, { anchor: stepZones[i] }), dust]),
  ];
  cloud.setSequence(sequence, layout);
  chapters.attach(cloud);
  cloud.start();
  playCloudIntro(cloud, reduced);
  if (import.meta.env.DEV) window.__cloud = cloud; // inspection en développement
}

init();
