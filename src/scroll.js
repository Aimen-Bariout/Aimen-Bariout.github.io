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
  }

  // Liens internes (index, « Commencer en 2022 ») : défilement doux
  // puis focus sur la section, pour la navigation au clavier.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: 0 });
    else target.scrollIntoView();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.replaceState(null, '', link.getAttribute('href'));
  });

  return lenis;
}

/** Met en avant l'entrée de l'index qui correspond à la section visible. */
export function initIndex() {
  const links = new Map([...document.querySelectorAll('[data-index]')].map((a) => [a.dataset.index, a]));
  const sections = [...document.querySelectorAll('main > section[id]')];
  let current = null;
  let queued = false;

  // La section active est celle qui contient le milieu de l'écran.
  // Recalculé à chaque scroll (une fois par image), ce qui reste juste
  // même quand un panneau s'ouvre et décale la page.
  function update() {
    queued = false;
    const mid = window.innerHeight / 2;
    const active = sections.find((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= mid && r.bottom > mid;
    });
    if (!active || active.id === current) return;
    current = active.id;
    links.forEach((a) => a.removeAttribute('aria-current'));
    links.get(current)?.setAttribute('aria-current', 'true');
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
 * Transitions des chapitres. Chaque `.chapter-step[data-step=k]` fait
 * passer le nuage de la forme k-1 à la forme k pendant qu'il entre
 * dans l'écran ; la légende arrive une fois la forme dessinée.
 */
export function initChapters(reduced) {
  const steps = [...document.querySelectorAll('.chapter-step')];

  // Position courante dans la séquence. Le nuage est chargé après le
  // texte : il reprend cette position dès qu'il est prêt (attach).
  let cloud = null;
  const seq = { s: 0 };
  const apply = () => cloud?.seek(seq.s);

  // Une seule source de vérité : la position vaut la somme des
  // avancements de chaque zone (0 à 1 chacune, dans l'ordre). Ainsi un
  // saut en arrière ou en avant donne toujours la bonne forme.
  const triggers = [];
  steps.forEach((el) =>
    triggers.push(
      ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'top top', onUpdate: update, onRefresh: update }),
    ),
  );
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
        scrollTrigger: { trigger: el, start: 'top 15%', end: 'top -25%', scrub: true },
      });
    }
  });

  // L'accueil s'efface au début du premier chapitre.
  if (!reduced) {
    gsap.to('.hero-text', {
      autoAlpha: 0,
      y: -40,
      ease: 'none',
      scrollTrigger: { trigger: steps[0], start: 'top bottom', end: 'top 45%', scrub: true },
    });
  }

  return {
    /** Branche le nuage une fois chargé, à la position courante. */
    attach(c) {
      cloud = c;
      apply();
      watchVisibility(c);
    },
  };
}

// Le nuage n'est visible que dans l'accueil et les zones de transition ;
// ailleurs, des fonds pleins le recouvrent. On coupe alors le rendu.
function watchVisibility(cloud) {
  const zones = document.querySelectorAll('.hero, .chapter-step');
  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      cloud.setActive(visible.size > 0);
    },
    { rootMargin: '10% 0px' },
  );
  zones.forEach((z) => observer.observe(z));
}

/**
 * Blocs du socle : un clic ouvre le détail du bloc sous la rangée.
 * Un seul détail ouvert à la fois ; un second clic le referme.
 */
export function initSocle() {
  const buttons = [...document.querySelectorAll('.blocks .block')];
  const panelOf = (b) => document.getElementById(b.getAttribute('aria-controls'));

  function show(target) {
    buttons.forEach((b) => {
      const open = b === target;
      b.setAttribute('aria-expanded', String(open));
      panelOf(b).hidden = !open;
    });
    ScrollTrigger.refresh();
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      show(btn.getAttribute('aria-expanded') === 'true' ? null : btn);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') show(null);
    });
  });
}

/** Panneaux « Étude de cas » : ouverture et fermeture dans la page. */
export function initCases() {
  document.querySelectorAll('.case-toggle').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const open = btn.querySelector('[data-label-open]');
    const close = btn.querySelector('[data-label-close]');

    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.classList.toggle('is-open', !expanded);
      panel.inert = expanded; // fermé : hors de la navigation clavier
      open.hidden = !expanded;
      close.hidden = expanded;
    });

    // La hauteur de la page change : on recalcule les déclencheurs.
    panel.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh();
    });
  });

  // Échap referme le panneau ouvert dans lequel on se trouve.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const panel = document.activeElement?.closest('.case.is-open');
    if (!panel) return;
    const btn = document.querySelector(`[aria-controls="${panel.id}"]`);
    btn.click();
    btn.focus();
  });
}
