// ============================================================
//  AMBIANCE
//  Fond vivant derrière le nuage (piste D validée) :
//  - l'accueil : horizon rose et grille néon en perspective ;
//  - ensuite : des halos violets et roses propres à chaque section,
//    et un léger grain sur tout le site.
//  Chaque section porte `data-ambiance`. L'opacité de chaque couche
//  suit la distance entre le milieu de l'écran et sa section : les
//  ambiances glissent l'une dans l'autre, sans coupure.
// ============================================================

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LAYERS = ['presentation', 'experiences', 'construit', 'formation', 'passions', 'ensuite', 'contact'];

// Grain : une petite tuile de bruit, répétée sur tout l'écran.
function grainTile() {
  const size = 160;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 200 + Math.random() * 55;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.random() * 22;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

export function initAmbiance(reduced) {
  const root = document.createElement('div');
  root.className = 'ambiance';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="amb amb-accueil">
      <div class="amb-glow"></div>
      <div class="amb-floor"><div class="amb-grid"></div></div>
      <div class="amb-scan"></div>
    </div>
    ${LAYERS.map((id) => `<div class="amb amb-${id}"></div>`).join('')}
    <div class="amb-grain"></div>`;
  document.body.prepend(root);
  root.querySelector('.amb-grain').style.backgroundImage = `url(${grainTile()})`;

  const layers = new Map([...root.querySelectorAll('.amb')].map((el) => [el.className.match(/amb-(\w+)/)[1], el]));
  const sections = [...document.querySelectorAll('[data-ambiance]')];
  let queued = false;

  function update() {
    queued = false;
    const vh = window.innerHeight;
    const mid = vh / 2;
    const fade = vh * 0.55; // longueur du fondu entre deux ambiances
    const level = new Map();
    sections.forEach((s) => {
      const r = s.getBoundingClientRect();
      // 0 quand le milieu de l'écran est dans la section, puis la
      // distance au bord le plus proche.
      const d = mid < r.top ? r.top - mid : mid > r.bottom ? mid - r.bottom : 0;
      const o = Math.max(0, 1 - d / fade);
      const id = s.dataset.ambiance;
      level.set(id, Math.max(level.get(id) || 0, o));
    });
    layers.forEach((el, id) => {
      el.style.opacity = (level.get(id) || 0).toFixed(3);
    });
  }
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  ScrollTrigger.addEventListener('refresh', queue);
  update();

  // L'horizon de l'accueil remonte avec la page, comme un décor.
  if (!reduced) {
    gsap.to('.amb-accueil', {
      yPercent: -45,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  }
}
