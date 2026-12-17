// ============================================================
//  SCROLL : Lenis (défilement fluide) + GSAP ScrollTrigger
// ============================================================

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/** Défilement fluide, branché sur l'horloge de GSAP. */
export function initSmoothScroll(reduced) {
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    if (import.meta.env.DEV) window.__lenis = lenis; // tests en développement
  }

  // Liens internes (index, « Commencer en 2022 ») : défilement doux
  // puis focus sur la section, pour la navigation au clavier.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    // Un panneau du scroll horizontal n'a pas de place verticale à lui :
    // on vise le moment où il glisse à l'écran.
    const track = target.closest('.h-track');
    const y = track?._scrollFor && !document.documentElement.classList.contains('no-pin') ? track._scrollFor(target) : null;
    if (lenis) lenis.scrollTo(y ?? target, { offset: 0 });
    else if (y !== null) window.scrollTo(0, y);
    else target.scrollIntoView();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.replaceState(null, '', link.getAttribute('href'));
  });

  return lenis;
}

/** Met en avant l'entrée de l'index qui correspond à la section visible. */
export function initIndex() {
  const all = [...document.querySelectorAll('[data-index]')];
  const links = new Map(all.map((a) => [a.dataset.index, a]));
  const targets = all.map((a) => document.getElementById(a.dataset.index)).filter(Boolean);
  let current = null;
  let queued = false;

  // L'entrée active est la plus précise qui contient le milieu de
  // l'écran : un chapitre plutôt que sa section. Recalculé à chaque
  // scroll (une fois par image), ce qui reste juste même quand un
  // panneau s'ouvre et décale la page.
  function update() {
    queued = false;
    // Le milieu de l'écran, en hauteur et en largeur : les panneaux du
    // scroll horizontal sont tous à la même hauteur, seul celui qui
    // passe au centre compte.
    const mid = window.innerHeight / 2;
    const midX = window.innerWidth / 2;
    const hits = targets.filter((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= mid && r.bottom > mid && r.left <= midX && r.right > midX;
    });
    const active = hits.find((s) => links.get(s.id)?.dataset.parent) || hits[0];
    if (!active || active.id === current) return;
    current = active.id;
    const link = links.get(current);
    all.forEach((a) => {
      a.removeAttribute('aria-current');
      a.classList.remove('is-parent');
    });
    link?.setAttribute('aria-current', 'true');
    // Le groupe reste marqué quand on est dans un de ses chapitres.
    if (link?.dataset.parent) links.get(link.dataset.parent)?.classList.add('is-parent');
  }
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  document.addEventListener('transitionend', queue);
  update();
}

/** Arrivée du texte de l'accueil, sans attendre le nuage. */
export function playTextIntro(reduced) {
  if (reduced) return;
  gsap.from('.hero [data-reveal]', {
    autoAlpha: 0,
    y: 18,
    duration: 1,
    ease: 'expo.out',
    stagger: 0.12,
    delay: 0.15,
  });
}

/** Arrivée du nuage : les points viennent de loin et se posent. */
export function playCloudIntro(cloud, reduced) {
  if (reduced) return;
  gsap.to(cloud.uniforms.uIntro, { value: 1, duration: 2.6, ease: 'power2.out' });
}

/**
 * Transitions du nuage. Séquence : portrait, poussière, un chiffre par
 * expérience (300+ devient 1600 puis 1 300 € sans repasser par la
 * poussière), poussière, puis chaque étape de « Où je vais ».
 * `exp` vient de initExperiences : scroll horizontal ou panneaux empilés.
 */
export function initChapters(reduced, exp) {
  const steps = [...document.querySelectorAll('.chapter-step')];

  // Position courante dans la séquence. Le nuage est chargé après le
  // texte : il reprend cette position dès qu'il est prêt (attach).
  let cloud = null;
  const seq = { s: 0 };
  const apply = () => cloud?.seek(seq.s);

  // Une seule source de vérité : la position vaut la somme des
  // avancements de chaque déclencheur (0 à 1 chacun, dans l'ordre).
  // Séquence : portrait, poussière, forme 1, poussière, forme 2…
  //  - le portrait s'éparpille dès qu'on commence à descendre ;
  //  - chaque forme se dessine quand sa zone entre dans l'écran,
  //    puis repart en poussière dès que la zone commence à sortir.
  const triggers = [];
  const add = (cfg) => triggers.push(ScrollTrigger.create({ ...cfg, onUpdate: update, onRefresh: update }));
  add({ trigger: '.hero', start: 'top top', end: () => `+=${window.innerHeight * 0.4}` });
  // Expériences : le premier chiffre se forme quand la section arrive,
  // les suivants se transforment quand leur panneau entre.
  const { panels, usePin, hTween } = exp;
  if (usePin) {
    add({ trigger: '.h-pin', start: 'top 85%', end: 'top top' });
    panels.slice(1).forEach((p) => add({ trigger: p, containerAnimation: hTween, start: 'left 75%', end: 'left 25%' }));
    add({ trigger: '.experiences', start: 'bottom 90%', end: 'bottom 40%' });
  } else {
    // Chaque chiffre se forme pendant que sa zone monte dans l'écran,
    // la suit, puis se disperse quand elle repart vers le haut.
    panels.forEach((p) => {
      const zone = p.querySelector('.panel-number-zone');
      add({ trigger: zone, start: 'top 95%', end: 'top 45%' });
      add({ trigger: zone, start: 'top 12%', end: 'bottom top' });
    });
  }
  steps.forEach((el) => {
    add({ trigger: el, start: 'top 95%', end: 'top 30%' });
    add({ trigger: el, start: 'bottom 75%', end: 'bottom 25%' });
  });
  function update() {
    const target = triggers.reduce((sum, t) => sum + t.progress, 0);
    if (reduced) {
      // Pas d'animation : on passe d'un visuel fixe à l'autre.
      seq.s = Math.round(target);
      apply();
      return;
    }
    // Lissage, comme un « scrub » de 0,8 s.
    gsap.to(seq, { s: target, duration: 0.8, ease: 'power3.out', overwrite: true, onUpdate: apply });
  }

  steps.forEach((el) => {
    if (reduced) return;
    const caption = el.querySelector('.step-caption');
    if (caption) {
      gsap.from(caption.children, {
        autoAlpha: 0,
        y: 24,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 15%', end: 'top -10%', scrub: true },
      });
    }
  });

  // L'accueil s'efface en douceur quand on le quitte.
  if (!reduced) {
    gsap.to('.hero-text', {
      autoAlpha: 0,
      y: -40,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true },
    });
  }

  return {
    /** Branche le nuage une fois chargé, à la position courante. */
    attach(c) {
      cloud = c;
      apply();
    },
  };
}

