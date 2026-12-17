// ============================================================
//  MISE EN SCÈNE DES SECTIONS CALMES
//  - Qui je suis : un ticket de caisse qui s'imprime au fil du texte ;
//  - Ce qui m'a construit : le tracé du parcours se dessine sur la
//    carte, chaque carte entre par le côté et allume son lieu ;
//  - pile de visuels qu'on feuillette (glisser ou bouton) ;
//  - Formation : les quatre blocs tombent et s'empilent ;
//  - Passions : les cartes arrivent, problème d'échecs en un coup.
// ============================================================

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Draggable } from 'gsap/Draggable';
import { initPuzzle } from './puzzle.js';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, Draggable);

// Ticket de caisse de « Qui je suis » :
// - chaque étape s'imprime quand on lit son paragraphe, et se rétracte
//   si l'on remonte (sur téléphone, tout s'imprime à la suite) ;
// - il flotte et se balance doucement ;
// - on le fait pivoter en le glissant, il revient en souplesse.
function initReceipt(reduced) {
  const receipt = document.querySelector('[data-receipt]');
  if (!receipt) return;
  const steps = [...receipt.querySelectorAll('.receipt-step')];
  const paras = [...document.querySelectorAll('[data-para]')];
  const hint = document.querySelector('.receipt-hint');
  if (reduced) {
    hint?.remove();
    return;
  }

  // Impression : la bande s'allonge, puis le texte apparaît comme tapé.
  const printed = steps.map(() => false);
  const jolt = { z: 0 };
  const print = (i, delay = 0) => {
    if (printed[i]) return;
    printed[i] = true;
    const step = steps[i];
    gsap.to(step, { height: 'auto', autoAlpha: 1, duration: 0.7, delay, ease: 'power2.out', overwrite: true });
    step.querySelectorAll('.receipt-k, .receipt-v, .receipt-quote').forEach((el, k) => {
      gsap.from(el, { autoAlpha: 0, x: -4, duration: 0.25, delay: delay + 0.15 + k * 0.06, ease: 'steps(3)' });
    });
    gsap.fromTo(jolt, { z: 1.6 }, { z: 0, duration: 0.9, delay, ease: 'elastic.out(1, 0.3)' });
  };
  const retract = (i) => {
    if (!printed[i]) return;
    printed[i] = false;
    gsap.to(steps[i], { height: 0, autoAlpha: 0, duration: 0.45, ease: 'power2.in', overwrite: true });
  };
  gsap.set(steps, { height: 0, autoAlpha: 0 });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (orientation: landscape)', () => {
    paras.forEach((p, i) => {
      if (!steps[i]) return;
      ScrollTrigger.create({
        trigger: p,
        start: 'top 72%',
        onEnter: () => print(i),
        onLeaveBack: () => retract(i),
      });
    });
  });
  mm.add('(max-width: 899px), (orientation: portrait)', () => {
    ScrollTrigger.create({
      trigger: receipt,
      start: 'top 80%',
      once: true,
      onEnter: () => steps.forEach((_, i) => print(i, i * 0.55)),
    });
  });

  // Pivot : la position voulue (glisser, survol) et un balancement
  // permanent par-dessus. Calculé seulement quand le ticket est visible.
  const aim = { rx: 0, ry: 0 };
  let dragging = false;
  let start = null;
  const tick = () => {
    const t = gsap.ticker.time;
    const ry = aim.ry + Math.sin(t * 0.7) * 5;
    const rx = aim.rx + Math.sin(t * 0.9 + 1) * 2.5;
    const rz = Math.sin(t * 0.5) * 1.1 + jolt.z;
    receipt.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    receipt.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    receipt.style.setProperty('--rz', `${rz.toFixed(2)}deg`);
    receipt.style.setProperty('--shine', `${(50 - ry * 1.4).toFixed(1)}%`);
  };
  ScrollTrigger.create({
    trigger: '.presentation',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (st) => (st.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
  });

  const clamp = gsap.utils.clamp;
  receipt.addEventListener('pointerdown', (e) => {
    dragging = true;
    start = { x: e.clientX, y: e.clientY, ry: aim.ry, rx: aim.rx };
    gsap.killTweensOf(aim);
    receipt.setPointerCapture(e.pointerId);
    receipt.classList.add('is-dragging');
    hint?.classList.add('is-gone');
  });
  receipt.addEventListener('pointermove', (e) => {
    if (dragging) {
      aim.ry = clamp(-65, 65, start.ry + (e.clientX - start.x) * 0.4);
      aim.rx = clamp(-28, 28, start.rx - (e.clientY - start.y) * 0.2);
      return;
    }
    if (e.pointerType !== 'mouse') return;
    // Survol : le ticket se tourne un peu vers le pointeur.
    const r = receipt.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(aim, { ry: px * 18, rx: -py * 8, duration: 0.8, ease: 'power3.out', overwrite: true });
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    receipt.classList.remove('is-dragging');
    gsap.to(aim, { ry: 0, rx: 0, duration: 1.8, ease: 'elastic.out(1, 0.28)', overwrite: true });
  };
  receipt.addEventListener('pointerup', release);
  receipt.addEventListener('pointercancel', release);
  receipt.addEventListener('pointerleave', () => {
    if (!dragging) gsap.to(aim, { ry: 0, rx: 0, duration: 1.2, ease: 'power3.out', overwrite: true });
  });
}

// Ligne des lieux : le trait se remplit au scroll et allume les villes ;
// la carte regardée (survolée, ou au centre de l'écran) fait briller
// sa ville.
function initLine(reduced) {
  const line = document.querySelector('.metro-line');
  if (!line) return;
  const stops = [...line.querySelectorAll('.metro-stop')];
  const cards = [...document.querySelectorAll('.built-cards .tile')];
  const light = (p) => {
    line.style.setProperty('--line', p.toFixed(3));
    stops.forEach((s, i) => s.classList.toggle('is-lit', p >= i / (stops.length - 1) - 0.02));
  };
  const hot = (card) => {
    cards.forEach((c) => c.classList.toggle('is-hot', c === card));
    stops.forEach((s) => s.classList.toggle('is-hot', !!card && s.dataset.stop === card.dataset.stop));
  };
  cards.forEach((card) => {
    card.addEventListener('pointerenter', () => hot(card));
    card.addEventListener('pointerleave', () => hot(null));
    card.addEventListener('focusin', () => hot(card));
  });
  if (reduced) return light(1);
  light(0);
  // Ordinateur : la ligne reste collée à côté des cartes et finit de se
  // remplir avant la fin des cartes. Mobile : elle est au-dessus des
  // cartes et se remplit pendant qu'elle traverse l'écran.
  const stacked = window.matchMedia('(max-width: 899px), (orientation: portrait)').matches;
  ScrollTrigger.create({
    trigger: stacked ? line : '.built-body',
    start: stacked ? 'top 80%' : 'top 60%',
    end: stacked ? 'bottom 55%' : 'bottom 85%',
    onUpdate: (st) => light(st.progress),
    onRefresh: (st) => light(st.progress),
  });
  // Au doigt, pas de survol : la carte au centre de l'écran fait briller sa ville.
  if (!window.matchMedia('(hover: hover)').matches) {
    cards.forEach((card) =>
      ScrollTrigger.create({
        trigger: card,
        start: 'top 55%',
        end: 'bottom 45%',
        onToggle: (st) => st.isActive && hot(card),
      }),
    );
  }
  gsap.from(cards, {
    autoAlpha: 0,
    y: 40,
    duration: 0.9,
    ease: 'expo.out',
    stagger: 0.12,
    scrollTrigger: { trigger: '.built-cards', start: 'top 80%', once: true },
  });
}

// Pile : la carte du dessus part à l'arrière, glissée ou au bouton.
function initPile(reduced) {
  document.querySelectorAll('[data-pile]').forEach((pile) => {
    let order = [...pile.querySelectorAll('.pile-card')];
    let drags = [];
    const paint = (animate) => {
      const top = order[order.length - 1];
      drags.forEach((d) => (d.target === top ? d.enable() : d.disable()));
      order.forEach((card, i) => {
        const depth = order.length - 1 - i; // 0 = dessus
        card.style.zIndex = String(10 - depth);
        const props = { x: 0, y: depth * 10, rotation: depth ? (depth % 2 ? 4 : -4) : -1.5, scale: 1 - depth * 0.04 };
        if (animate && !reduced) gsap.to(card, { ...props, duration: 0.5, ease: 'expo.out' });
        else gsap.set(card, props);
        card.setAttribute('aria-hidden', depth ? 'true' : 'false');
      });
    };
    // L'ordre du HTML met le premier visuel dessus.
    order.reverse();
    const next = () => {
      order = [order[order.length - 1], ...order.slice(0, -1)];
      paint(true);
    };
    paint(false);
    pile.querySelector('.pile-next').addEventListener('click', next);
    // Agrandir : la carte du dessus en grand, puis les suivantes avec
    // les flèches (effects.js écoute « proofs:open »).
    const zoom = (opener) => {
      const cards = [...order].reverse();
      const items = cards.map((c) => ({ src: c.dataset.src, alt: c.dataset.alt, caption: c.dataset.caption, says: '' }));
      document.dispatchEvent(new CustomEvent('proofs:open', { detail: { items, index: 0, opener } }));
    };
    const zoomBtn = pile.querySelector('.pile-zoom');
    zoomBtn.addEventListener('click', () => zoom(zoomBtn));
    if (reduced) return;
    drags = order.map(
      (card) =>
        Draggable.create(card, {
          type: 'x',
          onClick() {
            zoom(zoomBtn);
          },
          onDragEnd() {
            if (Math.abs(this.x) > 80) next();
            else gsap.to(card, { x: 0, duration: 0.4, ease: 'expo.out' });
          },
        })[0],
    );
    paint(false);
  });
}

// Socle : les blocs tombent un par un, le Bac d'abord, avec un rebond.
function initStack(reduced) {
  const blocks = gsap.utils.toArray('.stack-block');
  if (reduced || !blocks.length) return;
  gsap.from(blocks, {
    y: -260,
    autoAlpha: 0,
    duration: 0.9,
    ease: 'bounce.out',
    stagger: 0.32,
    scrollTrigger: { trigger: '.stack', start: 'top 70%', once: true },
  });
  gsap.from('.band > div, .project', {
    autoAlpha: 0,
    y: 30,
    duration: 0.9,
    ease: 'expo.out',
    stagger: 0.1,
    scrollTrigger: { trigger: '.band', start: 'top 88%', once: true },
  });
  gsap.from('.skill-group', {
    autoAlpha: 0,
    y: 24,
    duration: 0.8,
    ease: 'expo.out',
    stagger: 0.12,
    scrollTrigger: { trigger: '.skills-board', start: 'top 85%', once: true },
  });
}

function initPassions(reduced) {
  const cards = gsap.utils.toArray('.passion');
  if (reduced || !cards.length) return;
  gsap.set(cards, { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch(cards, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12, overwrite: true }),
  });
}

export function initReveal(reduced, content) {
  if (import.meta.env.DEV) window.__ST = ScrollTrigger; // inspection en développement
  initReceipt(reduced);
  initLine(reduced);
  initPile(reduced);
  initStack(reduced);
  initPassions(reduced);
  initPuzzle(content.puzzle, reduced);
}