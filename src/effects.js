// ============================================================
//  MICRO-DÉTAILS COMMUNS À TOUT LE SITE
//  - fenêtres (cas complet, version 30 secondes, preuve agrandie) ;
//  - curseur halo, boutons magnétiques, inclinaison, halo des cartes
//    (souris seulement, jamais en animations réduites) ;
//  - titres révélés mot par mot, lettres qui se décodent ;
//  - chiffres qui comptent ; copie de l'email ;
//  - barre de progression du parcours, collée à l'index.
// ============================================================

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/ /g, ' ');

// --- Fenêtres ----------------------------------------------------
function initDialogs(lenis, reduced) {
  const open = (dlg, opener) => {
    if (!dlg || dlg.open) return;
    dlg.setAttribute('data-lenis-prevent', '');
    dlg.showModal();
    lenis?.stop();
    dlg.scrollTop = 0;
    if (!reduced) gsap.from(dlg, { autoAlpha: 0, y: 30, scale: 0.98, duration: 0.5, ease: 'expo.out', clearProps: 'all' });
    dlg._opener = opener;
  };
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) open(document.getElementById(opener.dataset.open), opener);
    const closer = e.target.closest('[data-close]');
    if (closer) closer.closest('dialog')?.close();
  });
  document.querySelectorAll('dialog').forEach((dlg) => {
    // Clic sur le fond assombri : la fenêtre se ferme.
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) lenis?.start();
      dlg._opener?.focus({ preventScroll: true });
    });
  });

  // Compétence « Analyse de marché » : elle ouvre la slide du diagnostic OpenAI.
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-proof-project]')) document.querySelector('.project-media')?.click();
  });

  // Preuves en fichier (public/preuves/) : la compétence devient un
  // bouton seulement si le fichier existe. Une image s'ouvre en grand,
  // un PDF dans un nouvel onglet.
  document.querySelectorAll('[data-proof-file]').forEach(async (el) => {
    const url = el.dataset.proofFile;
    try {
      const r = await fetch(url, { method: 'HEAD' });
      const type = r.headers.get('content-type') || '';
      if (!r.ok || type.includes('text/html')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skill has-proof';
      btn.innerHTML = `${el.innerHTML}<span class="skill-hint" aria-hidden="true">Voir la preuve</span>`;
      if (type.includes('pdf')) btn.addEventListener('click', () => window.open(url, '_blank', 'noopener'));
      else {
        // Les preuves d'un même groupe se parcourent avec les flèches.
        btn.dataset.lightbox = '';
        btn.dataset.src = url;
        btn.dataset.caption = el.dataset.label;
        btn.dataset.group = el.closest('[data-group]')?.dataset.group || '';
        // Badge : le lien officiel de vérification, sous l'image agrandie.
        if (el.dataset.href) {
          btn.dataset.href = el.dataset.href;
          btn.dataset.says = 'Badge de fin de cours Claude Academy, délivré le 16 décembre 2026.';
        }
      }
      el.replaceWith(btn);
    } catch {
      /* fichier absent : la compétence reste du texte */
    }
  });

  // Une preuve, lue depuis un élément (vignette, bouton ou image).
  const itemOf = (el) => {
    const im = el.querySelector('img');
    return {
      src: el.dataset.src || (im && (im.currentSrc || im.src)),
      alt: el.dataset.alt || (im && im.alt) || `Preuve : ${el.dataset.caption || ''}`,
      says: el.dataset.says || '',
      caption: el.dataset.caption || '',
      href: el.dataset.href || '',
    };
  };

  // Galeries des cas : la grande image change avec les flèches, les
  // vignettes, le clavier ou un glissement, sans rien fermer.
  document.querySelectorAll('[data-viewer]').forEach((fig) => {
    const thumbs = [...fig.querySelectorAll('.proof-thumb')];
    const frame = fig.querySelector('.proof-frame');
    const main = frame.querySelector('img');
    const items = thumbs.length ? thumbs.map(itemOf) : [itemOf(frame)];
    const says = fig.querySelector('.proof-says');
    const cap = fig.querySelector('.proof-caption');
    const count = fig.querySelector('.proof-count');
    let current = 0;
    const select = (i, animate = true) => {
      current = (i + items.length) % items.length;
      const it = items[current];
      main.src = it.src;
      main.alt = it.alt;
      says.textContent = it.says;
      cap.textContent = it.caption;
      if (count) count.textContent = `${current + 1} / ${items.length}`;
      thumbs.forEach((t, k) => t.setAttribute('aria-current', String(k === current)));
      if (animate && !reduced) gsap.fromTo(main, { autoAlpha: 0.2, scale: 0.985 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'expo.out' });
    };
    fig._viewer = { items, select, get current() { return current; } };
    fig.querySelectorAll('.proof-nav').forEach((b) => b.addEventListener('click', () => select(current + Number(b.dataset.step))));
    thumbs.forEach((t, k) => t.addEventListener('click', () => select(k)));
    fig.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') select(current + 1);
      else if (e.key === 'ArrowLeft') select(current - 1);
    });
    let x0 = null;
    frame.addEventListener('pointerdown', (e) => (x0 = e.clientX));
    frame.addEventListener('pointerup', (e) => {
      if (x0 !== null && Math.abs(e.clientX - x0) > 40 && items.length > 1) {
        frame._swiped = true;
        select(current + (e.clientX < x0 ? 1 : -1));
      }
      x0 = null;
    });
  });

  // Preuve agrandie, avec flèches quand il y en a plusieurs. Dans un
  // cas, elle reste synchronisée avec la galerie.
  const box = document.getElementById('lightbox');
  const img = box.querySelector('img');
  const lbSays = box.querySelector('.lightbox-says');
  const lbCap = box.querySelector('.proof-caption');
  const lbCount = box.querySelector('.lightbox-count');
  const lbLink = box.querySelector('.lightbox-link');
  const zoom = initZoom(box.querySelector('[data-pan]'), img);
  box.addEventListener('close', () => zoom.reset());
  box.querySelectorAll('[data-zoom-step]').forEach((b) =>
    b.addEventListener('click', () => zoom.step(Number(b.dataset.zoomStep))),
  );
  let list = [];
  let idx = 0;
  let viewer = null;
  const show = (i) => {
    idx = (i + list.length) % list.length;
    const it = list[idx];
    img.src = it.src;
    img.alt = it.alt;
    lbSays.textContent = it.says;
    lbCap.textContent = it.caption;
    lbCount.textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : '';
    lbLink.hidden = !it.href;
    if (it.href) lbLink.href = it.href;
    box.classList.toggle('is-multi', list.length > 1);
    viewer?.select(idx, false);
    zoom.reset();
  };
  const openList = (items, index, opener, v = null) => {
    list = items;
    viewer = v;
    show(index);
    open(box, opener);
  };
  box.querySelectorAll('.lightbox-nav').forEach((b) => b.addEventListener('click', () => show(idx + Number(b.dataset.step))));
  box.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') return zoom.step(1);
    if (e.key === '-') return zoom.step(-1);
    if (list.length < 2) return;
    if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'ArrowLeft') show(idx - 1);
  });
  document.addEventListener('proofs:open', (e) => openList(e.detail.items, e.detail.index, e.detail.opener));
  document.addEventListener('click', (e) => {
    const zoom = e.target.closest('[data-zoom]');
    if (zoom) {
      if (zoom._swiped) return void (zoom._swiped = false);
      const v = zoom.closest('[data-viewer]')._viewer;
      return openList(v.items, v.current, zoom, v);
    }
    const thumb = e.target.closest('[data-lightbox]');
    if (!thumb) return;
    const group = thumb.dataset.group;
    const els = group ? [...document.querySelectorAll(`[data-lightbox][data-group="${group}"]`)] : [thumb];
    openList(els.map(itemOf), els.indexOf(thumb), thumb);
  });
}

// Zoom de la preuve agrandie : un clic (ou un tap) zoome à l'endroit
// visé et un second revient à l'image entière ; la molette et le
// pincement règlent le zoom ; on glisse pour se déplacer dans l'image.
function initZoom(pan, img) {
  const MAX = 4;
  let s = 1;
  let x = 0;
  let y = 0;
  const apply = (animate) => {
    const w = pan.clientWidth;
    const h = pan.clientHeight;
    x = Math.min(0, Math.max(w - w * s, x));
    y = Math.min(0, Math.max(h - h * s, y));
    pan.classList.toggle('is-zoomed', s > 1.01);
    gsap.to(img, { x, y, scale: s, duration: animate ? 0.35 : 0, ease: 'power3.out', overwrite: true });
  };
  // Zoom vers un point (px, py) exprimé dans le cadre de l'image.
  const zoomAt = (ns, px, py, animate = true) => {
    ns = Math.min(MAX, Math.max(1, ns));
    x = px - ((px - x) * ns) / s;
    y = py - ((py - y) * ns) / s;
    s = ns;
    apply(animate);
  };
  const local = (e) => {
    const r = pan.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const center = () => [pan.clientWidth / 2, pan.clientHeight / 2];

  const pts = new Map();
  let moved = false;
  let pinch = null;
  let last = null;
  pan.addEventListener('pointerdown', (e) => {
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    moved = false;
    last = [e.clientX, e.clientY];
    try {
      pan.setPointerCapture(e.pointerId);
    } catch {
      /* pointeur déjà relâché */
    }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s };
    }
  });
  pan.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()];
      const r = pan.getBoundingClientRect();
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      moved = true;
      zoomAt(pinch.s * (d / pinch.d), (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, false);
      return;
    }
    const dx = e.clientX - last[0];
    const dy = e.clientY - last[1];
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    last = [e.clientX, e.clientY];
    if (s > 1) {
      x += dx;
      y += dy;
      apply(false);
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1) last = [...pts.values()][0];
    if (pts.size === 0 && !moved && e.type === 'pointerup') {
      const [px, py] = local(e);
      s > 1.01 ? zoomAt(1, px, py) : zoomAt(2.5, px, py);
    }
  };
  pan.addEventListener('pointerup', up);
  pan.addEventListener('pointercancel', up);
  pan.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const [px, py] = local(e);
      zoomAt(s * Math.exp(-e.deltaY * 0.0022), px, py, false);
    },
    { passive: false },
  );
  return {
    reset() {
      s = 1;
      x = 0;
      y = 0;
      apply(false);
    },
    step(dir) {
      zoomAt(dir > 0 ? s * 1.6 : s / 1.6, ...center());
    },
  };
}

// --- Pointeur : halo, aimant, inclinaison, halo des cartes -------
function initPointer(reduced) {
  if (reduced || !fine()) return;
  const cursor = document.querySelector('.cursor');
  const x = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
  const y = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    cursor.classList.add('is-on');
    x(e.clientX);
    y(e.clientY);
    cursor.classList.toggle('is-link', !!e.target.closest('a, button, [data-model]'));
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));

  // Boutons magnétiques : ils se décalent un peu vers le pointeur.
  document.querySelectorAll('.magnetic').forEach((el) => {
    const mx = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const my = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.25);
      my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)', overwrite: true });
    });
  });

  // Preuves et projet : légère inclinaison 3D au survol.
  document.querySelectorAll('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', `${(px * 8).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-py * 8).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });

  // Cartes : halo qui suit le pointeur.
  document.querySelectorAll('.tile').forEach((tile) => {
    tile.addEventListener('pointermove', (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
      tile.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

// --- Textes : titres mot par mot, lettres qui se décodent ---------
function initText(reduced) {
  if (reduced) return;
  document.fonts.ready.then(() => {
    document.querySelectorAll('[data-split]').forEach((el) => {
      const split = SplitText.create(el, { type: 'words', mask: 'words' });
      gsap.from(split.words, {
        yPercent: 110,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.07,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });
  });

  gsap.utils.toArray('[data-rise]').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 24,
      duration: 0.9,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  // Le nom de l'accueil se décode lettre par lettre.
  document.querySelectorAll('.hero [data-scramble]').forEach((el, i) => {
    gsap.to(el, {
      duration: 1.4,
      delay: 0.2 + i * 0.25,
      scrambleText: { text: el.textContent, chars: 'ABCDEFGHIJKLMNOPRSTUVXYZ', speed: 0.5, revealDelay: 0.3 },
    });
  });
  // Les grandes dates se décodent quand on les atteint.
  document.querySelectorAll('[data-scramble-on-view]').forEach((el) => {
    gsap.to(el, {
      duration: 1.2,
      scrambleText: { text: el.textContent, chars: '0123456789', speed: 0.6 },
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
}

/** Fait compter un nombre de 0 à sa valeur, une fois. */
export function countUp(el, opts = {}) {
  const to = Number(el.dataset.count ?? el.dataset.to);
  const suffix = el.dataset.suffix || '';
  const obj = { v: 0 };
  el.textContent = `0${suffix}`;
  return gsap.to(obj, {
    v: to,
    duration: 1.6,
    ease: 'power2.out',
    onUpdate: () => (el.textContent = `${fmt(obj.v)}${suffix}`),
    ...opts,
  });
}

// Chiffres hors des panneaux (ceux des panneaux suivent le scroll horizontal).
function initCounters(reduced) {
  if (reduced) return;
  document.querySelectorAll('.count').forEach((el) => {
    if (el.closest('.panel')) return;
    countUp(el, { scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
}

// --- Copier l'email ---------------------------------------------
function initCopy() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = btn.dataset.done;
      } catch {
        btn.textContent = btn.dataset.copy;
      }
      setTimeout(() => (btn.textContent = label), 2200);
    });
  });
}

// --- Progression du parcours ------------------------------------
function initProgress() {
  const nav = document.querySelector('.index');
  ScrollTrigger.create({
    trigger: document.documentElement,
    start: 0,
    end: 'max',
    onUpdate: (st) => nav.style.setProperty('--p', st.progress.toFixed(4)),
    onRefresh: (st) => nav.style.setProperty('--p', st.progress.toFixed(4)),
  });
}

export function initEffects({ reduced, lenis }) {
  document.documentElement.classList.toggle('is-reduced', !!reduced);
  initDialogs(lenis, reduced);
  initPointer(reduced);
  initText(reduced);
  initCounters(reduced);
  initCopy();
  initProgress();
}
