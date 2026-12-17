// ============================================================
//  POINT D'ENTRÉE
// ============================================================

import '@fontsource-variable/archivo/standard.css';
import 'lenis/dist/lenis.css';
import './style.css';

import { content } from './content.js';
import { renderSite } from './render.js';
import {
  textShape,
  imageShape,
  silhouetteShape,
  networkShape,
  fieldShape,
  socleShape,
  loadPortrait,
} from './particles/shapes.js';
import {
  initSmoothScroll,
  initIndex,
  playTextIntro,
  playCloudIntro,
  initChapters,
  initCases,
  initSocle,
} from './scroll.js';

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

// Boîte de chaque forme dans l'écran, en fraction de la vue
// (x, y depuis le centre ; h hauteur max ; w largeur max).
function layout(shape, aspect) {
  const portraitScreen = aspect < 1; // mobile, tablette en portrait
  switch (shape.kind) {
    case 'portrait':
      if (portraitScreen) return { x: 0, y: 0.21, h: 0.46, w: 0.8 };
      // Calé à droite ; plus petit sur les écrans moins larges pour
      // ne pas passer derrière le texte.
      return aspect > 1.5 ? { x: 0.2, y: -0.04, h: 0.82, w: 0.5 } : { x: 0.26, y: -0.04, h: 0.82, w: 0.4 };
    case 'field':
      return portraitScreen ? { x: 0, y: 0.12, h: 0.5, w: 1 } : { x: 0.06, y: 0.06, h: 0.6, w: 0.8 };
    case 'network':
      return portraitScreen ? { x: 0, y: 0.15, h: 0.45, w: 0.92 } : { x: 0.06, y: 0.06, h: 0.72, w: 0.72 };
    case 'socle':
      // En 2 × 2 sur écran vertical, comme les blocs de la page.
      return portraitScreen
        ? { x: 0, y: 0.12, h: 0.36, w: 0.9, variant: 'grid' }
        : { x: 0.06, y: 0.02, h: 0.3, w: 0.74 };
    default: // texte et chiffres
      return portraitScreen ? { x: 0, y: 0.14, h: 0.28, w: 0.86 } : { x: 0.06, y: 0.1, h: 0.4, w: 0.66 };
  }
}

// Forme du nuage pour une étape de chapitre.
function buildStep(step, count) {
  if (step.shape === 'field') return { ...fieldShape(count), kind: 'field', color: step.color };
  if (step.shape === 'network') return { ...networkShape(count), kind: 'network', color: step.color };
  if (step.shape === 'socle') {
    const row = socleShape(count);
    return { ...row, variants: { grid: socleShape(count, { cols: 2 }) }, kind: 'socle', color: step.color };
  }
  return { ...textShape(step.shape, count), kind: 'text', color: step.color };
}

async function init() {
  // 1. Le texte d'abord : la page est lisible sans attendre Three.js.
  renderSite(document.getElementById('app'), content);
  initSmoothScroll(reduced);
  initIndex();
  initCases();
  initSocle();
  playTextIntro(reduced);
  const chapters = initChapters(reduced);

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

  // Séquence complète : portrait, une forme par étape de chapitre, socle.
  const sequence = [
    { ...portrait, kind: 'portrait', color: 'violet' },
    ...content.chapters.flatMap((c) => c.steps.map((s) => buildStep(s, count))),
    buildStep(content.socle.step, count),
  ];
  cloud.setSequence(sequence, layout);
  chapters.attach(cloud);
  cloud.start();
  playCloudIntro(cloud, reduced);
  if (import.meta.env.DEV) window.__cloud = cloud; // inspection en développement
}

init();
