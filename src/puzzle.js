// ============================================================
//  PROBLÈME D'ÉCHECS (carte « Échecs » des passions)
//  La carte s'agrandit vers la droite. Chaque coup est jugé par
//  chess.js : un coup raté est joué, la défense noire répond, puis
//  l'explication s'affiche. « Voir la solution » rejoue Db3 en
//  montrant la diagonale, le clouage et le roi maté.
// ============================================================

import { gsap } from 'gsap';
import { parse, targets, judge, play, pieceName } from './chess.js';

const FILES = 'abcdefgh';
const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };

export function initPuzzle(texts, reduced) {
  const card = document.querySelector('.has-puzzle');
  if (!card) return;
  const grid = card.closest('.passions-grid');
  const puzzle = card.querySelector('.puzzle');
  const boardEl = card.querySelector('.board');
  const msg = card.querySelector('.puzzle-msg');
  const explain = card.querySelector('.puzzle-explain');
  const openBtn = card.querySelector('.puzzle-open');
  const retryBtn = card.querySelector('.puzzle-retry');
  const solveBtn = card.querySelector('.puzzle-solve');
  const closeBtn = card.querySelector('.puzzle-close');
  const dur = (s) => (reduced ? 0 : s);

  let board;
  let selected = null;
  let locked = false; // pendant une animation, ou une fois le problème fini

  // --- Dessin ---------------------------------------------------
  const cell = (sq) => boardEl.querySelector(`[data-sq="${sq}"]`);
  const label = (sq) => {
    const p = board.get(sq);
    return `Case ${sq}${p ? `, ${pieceName(p)}` : ''}`;
  };
  const pieceHTML = (p) => `<span class="piece piece-${p.c}">${GLYPH[p.t]}︎</span>`;
  function draw() {
    let html = '';
    for (let r = 8; r >= 1; r--) {
      for (let f = 0; f < 8; f++) {
        const sq = FILES[f] + r;
        const p = board.get(sq);
        const dark = (f + r) % 2 === 0;
        const coords = `${f === 0 ? `<span class="coord coord-r">${r}</span>` : ''}${r === 1 ? `<span class="coord coord-f">${FILES[f]}</span>` : ''}`;
        html += `<button type="button" class="sq${dark ? ' dark' : ''}${p ? ' has-piece' : ''}" data-sq="${sq}" aria-label="${label(sq)}">${coords}${p ? pieceHTML(p) : ''}</button>`;
      }
    }
    boardEl.innerHTML = html;
  }
  const clearMarks = (...names) =>
    boardEl.querySelectorAll('.sq').forEach((el) => el.classList.remove(...(names.length ? names : ['is-selected', 'is-move', 'is-line', 'is-pin', 'is-mated', 'is-wrong'])));

  function say(text, tone) {
    msg.textContent = text;
    msg.classList.toggle('is-ok', tone === 'ok');
    msg.classList.toggle('is-wrong', tone === 'wrong');
    if (!reduced && text) gsap.fromTo(msg, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' });
  }
  // Petite secousse de l'échiquier et case en rouge : le coup est raté.
  function wrongAt(...sqs) {
    sqs.forEach((sq) => {
      const el = cell(sq);
      if (!el) return;
      el.classList.remove('is-wrong');
      void el.offsetWidth; // relance l'animation CSS
      el.classList.add('is-wrong');
    });
    if (!reduced) gsap.fromTo(boardEl, { x: 0 }, { x: 0, keyframes: { x: [-9, 8, -6, 4, -2, 0] }, duration: 0.5, ease: 'power1.out' });
  }

  // Déplace la pièce à l'écran (glissement de case en case), puis
  // met à jour la position.
  function animateMove(from, to, instant = false) {
    return new Promise((resolve) => {
      const a = cell(from).getBoundingClientRect();
      const b = cell(to).getBoundingClientRect();
      const piece = cell(from).querySelector('.piece');
      const finish = () => {
        board = play(board, from, to);
        draw();
        resolve();
      };
      if (reduced || instant || !piece) return finish();
      gsap.set(piece, { zIndex: 3 });
      gsap.to(piece, { x: b.left - a.left, y: b.top - a.top, duration: 0.42, ease: 'power3.inOut', onComplete: finish });
    });
  }

  // --- Sélection --------------------------------------------------
  function select(sq) {
    clearMarks('is-selected', 'is-move');
    boardEl.querySelectorAll('[aria-pressed]').forEach((el) => el.removeAttribute('aria-pressed'));
    selected = sq;
    if (!sq) return;
    cell(sq).classList.add('is-selected');
    cell(sq).setAttribute('aria-pressed', 'true');
    targets(board, sq).forEach((t) => cell(t).classList.add('is-move'));
  }
  const isWhite = (sq) => board.get(sq)?.c === 'w';

  // --- Jouer un coup -------------------------------------------------
  async function attempt(from, to, dropped = false) {
    select(null);
    const verdict = judge(board, from, to);
    if (!verdict.legal) {
      wrongAt(to, ...(verdict.attacker ? [verdict.attacker] : []));
      say(verdict.text, 'wrong');
      return;
    }
    locked = true;
    await animateMove(from, to, dropped);
    if (verdict.mate) {
      const isSolution = from === texts.solution.from && to === texts.solution.to;
      if (isSolution) return showSolved(texts.success);
      boardEl.classList.add('is-solved');
      say(texts.otherMate, 'ok');
      retryBtn.hidden = false;
      return;
    }
    // Coup raté : la défense noire répond, puis on explique.
    await new Promise((r) => setTimeout(r, dur(0.35) * 1000));
    await animateMove(verdict.reply.from, verdict.reply.to);
    wrongAt(verdict.reply.to);
    say(verdict.text, 'wrong');
    retryBtn.hidden = false;
    retryBtn.focus({ preventScroll: true });
  }

  // Le mat expliqué sur l'échiquier : la diagonale de la dame, la tour
  // clouée et le roi sans case de fuite.
  function showSolved(text) {
    locked = true;
    boardEl.classList.add('is-solved');
    say(text, 'ok');
    explain.hidden = false;
    solveBtn.hidden = true;
    retryBtn.hidden = false;
    const line = ['c4', 'd5', 'e6', 'f7'];
    const steps = [
      () => line.forEach((sq) => cell(sq).classList.add('is-line')),
      () => ['a8', 'b8'].forEach((sq) => cell(sq).classList.add('is-pin')),
      () => cell('g8').classList.add('is-mated'),
    ];
    steps.forEach((fn, i) => setTimeout(fn, dur(0.45) * 1000 * i));
    if (!reduced) gsap.from(explain.children, { autoAlpha: 0, y: 10, duration: 0.5, stagger: 0.45, ease: 'power2.out' });
  }

  async function solve() {
    reset();
    locked = true;
    await animateMove(texts.solution.from, texts.solution.to);
    showSolved(texts.solved);
  }

  function reset() {
    board = parse(texts.position);
    selected = null;
    locked = false;
    draw();
    boardEl.classList.remove('is-solved');
    say('', null);
    explain.hidden = true;
    retryBtn.hidden = true;
    solveBtn.hidden = false;
  }

  // --- Choix à la souris, au doigt ou au clavier -----------------------
  function choose(sq) {
    if (!sq || locked) return;
    if (isWhite(sq)) return select(sq === selected ? null : sq);
    if (!selected) {
      wrongAt(sq);
      say('Choisissez d’abord une pièce blanche.', 'wrong');
      return;
    }
    attempt(selected, sq);
  }
  let dragFrom = null;
  let dragPiece = null;
  let start = null;
  boardEl.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.sq');
    if (!el || locked) return;
    const sq = el.dataset.sq;
    if (!isWhite(sq)) return;
    e.preventDefault();
    dragFrom = sq;
    dragPiece = el.querySelector('.piece');
    start = { x: e.clientX, y: e.clientY };
    if (sq !== selected) select(sq);
    boardEl.setPointerCapture(e.pointerId);
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!dragFrom || !dragPiece) return;
    gsap.set(dragPiece, { x: e.clientX - start.x, y: e.clientY - start.y, zIndex: 3, scale: 1.12 });
  });
  boardEl.addEventListener('pointerup', (e) => {
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.sq');
    if (dragFrom) {
      const from = dragFrom;
      const moved = start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6;
      if (dragPiece) gsap.set(dragPiece, { x: 0, y: 0, scale: 1, zIndex: 1 });
      dragFrom = null;
      dragPiece = null;
      if (moved && over && over.dataset.sq !== from) attempt(from, over.dataset.sq, true);
      return;
    }
    choose(over?.dataset.sq);
  });
  boardEl.addEventListener('pointercancel', () => {
    if (dragPiece) gsap.set(dragPiece, { x: 0, y: 0, scale: 1 });
    dragFrom = null;
    dragPiece = null;
  });
  // Clavier : Entrée ou Espace sur une case (un clic sans pointeur).
  boardEl.addEventListener('click', (e) => {
    if (e.detail === 0) choose(e.target.closest('.sq')?.dataset.sq);
  });

  // --- Ouvrir, fermer ----------------------------------------------
  // La carte s'élargit vers la droite (transition de la grille), les
  // trois autres se resserrent ; les objets 3D suivent leur taille.
  function open() {
    reset();
    card.classList.add('is-playing');
    grid?.classList.add('is-chess');
    puzzle.hidden = false;
    openBtn.hidden = true;
    if (!reduced) gsap.from(puzzle, { autoAlpha: 0, duration: 0.6, delay: 0.15, ease: 'power2.out' });
    cell('b7').focus({ preventScroll: true });
    const top = card.getBoundingClientRect().top;
    if (top < 60 || top > window.innerHeight * 0.4) window.__lenis?.scrollTo(card, { offset: -90 });
  }
  function close() {
    card.classList.remove('is-playing');
    grid?.classList.remove('is-chess');
    puzzle.hidden = true;
    openBtn.hidden = false;
    openBtn.focus({ preventScroll: true });
  }
  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  retryBtn.addEventListener('click', () => {
    reset();
    cell('b7').focus({ preventScroll: true });
  });
  solveBtn.addEventListener('click', solve);
}
