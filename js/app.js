// ============================================================
//  Socle d'interaction du portfolio
//  - Lenis : scroll lissé avec inertie
//  - GSAP + ScrollTrigger : révélations, scrub, pinning
//  - Interactions curseur : lumière, éléments magnétiques
//  Tout se dégrade proprement si prefers-reduced-motion est actif.
// ============================================================

import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.mjs';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const hasGsap = Boolean(gsap && ScrollTrigger);

if (hasGsap) gsap.registerPlugin(ScrollTrigger);

// ---------- 1. Scroll lissé ----------
let lenis = null;
if (!REDUCED) {
  lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false, // le scroll natif reste meilleur au doigt
  });

  if (hasGsap) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}

// Navigation par ancres via Lenis (sinon le scroll natif reprend la main)
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    else target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  });
});

// ---------- 2. Menu mobile ----------
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ---------- 3. Révélations au scroll ----------
// Chaque .reveal monte en fondu. Les groupes .stagger décalent leurs enfants.
function setupReveals() {
  const items = gsap.utils.toArray('.reveal');
  items.forEach((el) => {
    gsap.fromTo(el,
      { autoAlpha: 0, y: 34 },
      {
        autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }
    );
  });

  gsap.utils.toArray('.stagger').forEach((group) => {
    const children = group.querySelectorAll(':scope > *');
    gsap.fromTo(children,
      { autoAlpha: 0, y: 30 },
      {
        autoAlpha: 1, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.09,
        scrollTrigger: { trigger: group, start: 'top 85%', once: true },
      }
    );
  });
}

// ---------- 4. Compteurs animés ----------
// <span data-count="300" data-suffix="+">300+</span>
function setupCounters() {
  gsap.utils.toArray('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const obj = { v: 0 };
    gsap.to(obj, {
      v: end, duration: 1.8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = prefix + Math.round(obj.v).toLocaleString('fr-FR') + suffix; },
    });
  });
}

// ---------- 5. Parallaxe de profondeur ----------
// data-depth : négatif = recule (bouge moins), positif = avance.
function setupDepth() {
  gsap.utils.toArray('[data-depth]').forEach((el) => {
    const depth = parseFloat(el.dataset.depth);
    gsap.to(el, {
      yPercent: depth * 12,
      ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

// ---------- 6. Lumière qui suit le curseur ----------
function setupCursorGlow() {
  if (!FINE_POINTER || REDUCED) return;
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;

  let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
  let cx = tx, cy = ty;
  let visible = false;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!visible) { visible = true; glow.style.opacity = '1'; }
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    visible = false; glow.style.opacity = '0';
  });

  const loop = () => {
    cx += (tx - cx) * 0.12;
    cy += (ty - cy) * 0.12;
    glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// ---------- 7. Éléments magnétiques ----------
// Les .magnetic se penchent légèrement vers le curseur quand il approche.
function setupMagnetic() {
  if (!FINE_POINTER || REDUCED) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic || '0.32');
    let raf = null, tx = 0, ty = 0, cx = 0, cy = 0;

    const animate = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      el.style.transform = `translate(${cx}px, ${cy}px)`;
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = requestAnimationFrame(animate);
      else raf = null;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(animate); };

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength;
      kick();
    });
    el.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
  });
}

// ---------- 8. Progression de lecture + section active ----------
function setupNavState() {
  const bar = document.getElementById('progressBar');
  const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const header = document.querySelector('.nav-header');

  if (bar) {
    gsap.to(bar, {
      scaleX: 1, ease: 'none', transformOrigin: 'left center',
      scrollTrigger: { start: 0, end: () => document.body.scrollHeight - window.innerHeight, scrub: 0.3 },
    });
  }

  if (header) {
    ScrollTrigger.create({
      start: 'top -80',
      onUpdate: (self) => header.classList.toggle('is-scrolled', self.scroll() > 80),
    });
  }

  links.forEach((link) => {
    const section = document.querySelector(link.getAttribute('href'));
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: (self) => link.classList.toggle('is-active', self.isActive),
    });
  });
}

// ---------- Démarrage ----------
function init() {
  if (hasGsap && !REDUCED) {
    setupReveals();
    setupCounters();
    setupDepth();
    setupNavState();
  } else {
    // Sans GSAP ou en mouvement réduit : tout est visible, rien ne bouge.
    document.querySelectorAll('.reveal, .stagger > *').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.querySelectorAll('[data-count]').forEach((el) => {
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      el.textContent = prefix + Number(el.dataset.count).toLocaleString('fr-FR') + suffix;
    });
  }
  setupCursorGlow();
  setupMagnetic();
  if (hasGsap) ScrollTrigger.refresh();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

// Les images qui finissent de charger décalent la mise en page : on recalcule.
window.addEventListener('load', () => { if (hasGsap) ScrollTrigger.refresh(); });

export { lenis, REDUCED, FINE_POINTER };
