// ============================================================
//  EXPÉRIENCES COMMERCIALES
//  Sur ordinateur, la section s'épingle et les trois panneaux
//  défilent de gauche à droite. Sur mobile et en animations
//  réduites, ils s'empilent (classe `no-pin` sur <html>).
//  Chaque panneau a son animation, liée au scroll :
//  - AKALI : la maison se dessine, se rénove, l'étiquette passe de G à A ;
//  - EBM : le journal d'appels se remplit, le compteur monte ;
//  - Éloquence : la jauge des lots se remplit.
// ============================================================

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/ /g, ' ');
const PIN_QUERY = '(min-width: 900px) and (orientation: landscape)';

// Compteur lié à une timeline : le texte suit l'avancement.
function counterTo(tl, el, to, at, duration, suffix = '') {
  if (!el) return;
  const o = { v: 0 };
  tl.fromTo(
    o,
    { v: 0 },
    { v: to, duration, ease: 'power1.inOut', onUpdate: () => (el.textContent = `${fmt(o.v)}${suffix}`) },
    at,
  );
}

// Étiquette énergie : la classe k (0 = A, 6 = G) s'allume, la flèche la suit.
function setDpe(panel, k) {
  const bars = [...panel.querySelectorAll('.dpe-bar')];
  const arrow = panel.querySelector('.dpe-arrow');
  const i = Math.max(0, Math.min(6, Math.round(k)));
  bars.forEach((b, j) => b.classList.toggle('is-on', j === i));
  const bar = bars[i];
  if (arrow && bar) arrow.style.top = `${bar.offsetTop + bar.offsetHeight / 2}px`;
}

function houseTimeline(panel, tl) {
  const q = (s) => panel.querySelectorAll(s);
  const count = panel.querySelector('.panel-result .count');
  tl.from(q('.h-wall, .h-roof, .h-chimney'), { drawSVG: 0, duration: 1, stagger: 0.15 }, 0)
    .from(q('.h-win, .h-door'), { drawSVG: 0, duration: 0.6, stagger: 0.1 }, 0.6)
    // Rénovation : isolation des murs, double vitrage, panneaux.
    .from(q('.h-iso'), { drawSVG: 0, duration: 0.4, stagger: 0.06 }, 1.3)
    .from(q('.h-glaze'), { drawSVG: 0, duration: 0.5 }, 1.6)
    .from(q('.h-panels'), { drawSVG: 0, duration: 0.5 }, 1.9);
  // Maison 3D : même avancement, construite puis rénovée.
  const h3 = panel.querySelector('.house3d');
  if (h3) {
    const s = { p: 0 };
    h3.__p = 0;
    tl.fromTo(s, { p: 0 }, { p: 1, duration: 2.4, ease: 'none', onUpdate: () => (h3.__p = s.p) }, 0);
  }
  const dpe = { k: 6 };
  tl.fromTo(dpe, { k: 6 }, { k: 0, duration: 1.2, ease: 'none', onUpdate: () => setDpe(panel, dpe.k) }, 1.2);
  counterTo(tl, count, 300, 1.2, 1.2);
}

function callsTimeline(panel, tl) {
  const rows = panel.querySelectorAll('.call-row');
  tl.from(rows, { autoAlpha: 0, x: -18, duration: 0.3, stagger: 0.22, ease: 'power2.out' }, 0);
  counterTo(tl, panel.querySelector('.calls-count'), 1600, 0, 1.8);
  counterTo(tl, panel.querySelector('.panel-result .count'), 1600, 0, 1.8);
}

function gaugeTimeline(panel, tl) {
  const fill = panel.querySelector('.gauge-fill');
  tl.fromTo(fill, { '--g': 0 }, { '--g': 1, duration: 1.6, ease: 'power2.out' }, 0);
  counterTo(tl, panel.querySelector('.gauge-count'), 1300, 0, 1.6);
  counterTo(tl, panel.querySelector('.panel-result .count'), 1300, 0, 1.6, ' €');
}

const BUILDERS = { house: houseTimeline, calls: callsTimeline, gauge: gaugeTimeline };

export function initExperiences(reduced) {
  const pin = document.querySelector('.h-pin');
  const track = document.querySelector('.h-track');
  const panels = [...document.querySelectorAll('.panel')];
  const dots = [...document.querySelectorAll('.h-dots span')];
  const usePin = !reduced && window.matchMedia(PIN_QUERY).matches;
  document.documentElement.classList.toggle('no-pin', !usePin);

  // Animations réduites : chaque visuel montre directement son état final.
  if (reduced) {
    panels.forEach((p) => p.querySelector('.dpe') && setDpe(p, 0));
    return { usePin, hTween: null, panels };
  }

  // Passer d'ordinateur à mobile change toute la mise en scène :
  // on recharge la page pour repartir proprement.
  window.matchMedia(PIN_QUERY).addEventListener('change', () => location.reload());

  let hTween = null;
  if (usePin) {
    // Largeur réelle de la page, sans la barre de défilement : chaque
    // panneau la prend exactement.
    const setWidth = () => document.documentElement.style.setProperty('--page-w', `${document.documentElement.clientWidth}px`);
    setWidth();
    ScrollTrigger.addEventListener('refreshInit', setWidth);
    const distance = () => track.scrollWidth - document.documentElement.clientWidth;
    // Pause en fin de parcours (une demi-hauteur d'écran) : le dernier
    // panneau finit de glisser avant que la page reprenne. Sans elle, le
    // léger retard du scrub faisait encore bouger le texte au moment où
    // l'épinglage se relâchait.
    const hold = () => window.innerHeight * 0.5;
    // L'épinglage dure le glissement plus la pause ; le glissement, lui,
    // reste linéaire (les déclencheurs des panneaux en dépendent).
    ScrollTrigger.create({
      trigger: pin,
      pin: true,
      start: 'top top',
      end: () => `+=${distance() + hold()}`,
      invalidateOnRefresh: true,
    });
    hTween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => `+=${distance()}`,
        // En prise directe : Lenis lisse déjà le défilement, un second
        // lissage ici faisait glisser le texte après la fin du scroll.
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          const k = Math.round(st.progress * (panels.length - 1));
          dots.forEach((d, i) => d.classList.toggle('is-on', i === k));
        },
      },
    });
    // Liens de l'index vers un panneau (scroll.js) : la position verticale
    // où ce panneau arrive à l'écran, puisque le glissement suit le
    // défilement pixel pour pixel.
    track._scrollFor = (panel) =>
      hTween.scrollTrigger.start + (panel.getBoundingClientRect().left - track.getBoundingClientRect().left);
    dots[0]?.classList.add('is-on');
  }

  panels.forEach((panel, i) => {
    const kind = panel.querySelector('.house') ? 'house' : panel.querySelector('.calls') ? 'calls' : 'gauge';
    // Le premier panneau s'anime pendant que la section arrive ; les
    // suivants pendant qu'ils glissent dans l'écran.
    const st = !usePin
      ? { trigger: panel, start: 'top 75%', end: 'center 45%' }
      : i === 0
        ? // La maison se construit quand elle est à l'écran, et finit sa
          // rénovation pendant le début du glissement horizontal.
          { trigger: pin, start: 'top 55%', end: 'top -45%' }
        : { trigger: panel, containerAnimation: hTween, start: 'left 90%', end: 'left 20%' };
    const tl = gsap.timeline({ scrollTrigger: { ...st, scrub: 0.5 } });
    BUILDERS[kind](panel, tl);
    // Contenu du panneau : il entre par le côté du texte.
    gsap.from(panel.querySelector('.panel-text').children, {
      autoAlpha: 0,
      x: panel.classList.contains('panel-left') ? 40 : -40,
      duration: 0.8,
      stagger: 0.06,
      ease: 'expo.out',
      scrollTrigger: { ...st, end: undefined, once: true },
    });
  });

  return { usePin, hTween, panels };
}
