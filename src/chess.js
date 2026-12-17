// ============================================================
//  MINI MOTEUR D'ÉCHECS (pour le problème des passions)
//  Coups légaux, échec, mat, et la meilleure défense noire, pour
//  expliquer précisément pourquoi un coup ne marche pas.
//  Pas de roque, de prise en passant ni de promotion : la position
//  du problème n'en a pas besoin.
// ============================================================

const FILES = 'abcdefgh';
const at = (sq) => [FILES.indexOf(sq[0]), Number(sq[1]) - 1];
const name = (f, r) => FILES[f] + (r + 1);
const inside = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;

const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

/** Position : Map 'a1' -> { c: 'w'|'b', t: 'K'|'Q'|'R'|'B'|'N'|'P' }. */
export function parse(position) {
  return new Map(Object.entries(position).map(([sq, p]) => [sq, { c: p[0], t: p[1] }]));
}

// Cases attaquées par la pièce en `from` (pour un pion : ses diagonales).
function attacks(board, from) {
  const p = board.get(from);
  const [f, r] = at(from);
  const out = [];
  const ray = (dirs) =>
    dirs.forEach(([df, dr]) => {
      let x = f + df;
      let y = r + dr;
      while (inside(x, y)) {
        out.push(name(x, y));
        if (board.has(name(x, y))) break;
        x += df;
        y += dr;
      }
    });
  const step = (dirs) => dirs.forEach(([df, dr]) => inside(f + df, r + dr) && out.push(name(f + df, r + dr)));
  if (p.t === 'R') ray(ORTHO);
  if (p.t === 'B') ray(DIAG);
  if (p.t === 'Q') ray([...ORTHO, ...DIAG]);
  if (p.t === 'N') step(KNIGHT);
  if (p.t === 'K') step([...ORTHO, ...DIAG]);
  if (p.t === 'P') step(p.c === 'w' ? [[1, 1], [-1, 1]] : [[1, -1], [-1, -1]]);
  return out;
}

export function attacked(board, sq, by) {
  for (const [from, p] of board) if (p.c === by && attacks(board, from).includes(sq)) return true;
  return false;
}

const kingOf = (board, c) => [...board].find(([, p]) => p.c === c && p.t === 'K')?.[0];
export const inCheck = (board, c) => attacked(board, kingOf(board, c), c === 'w' ? 'b' : 'w');

// Coups possibles d'une pièce, sans vérifier son propre roi.
function pseudo(board, from) {
  const p = board.get(from);
  if (p.t !== 'P') return attacks(board, from).filter((to) => board.get(to)?.c !== p.c);
  const [f, r] = at(from);
  const dir = p.c === 'w' ? 1 : -1;
  const out = [];
  if (inside(f, r + dir) && !board.has(name(f, r + dir))) {
    out.push(name(f, r + dir));
    const start = p.c === 'w' ? 1 : 6;
    if (r === start && !board.has(name(f, r + 2 * dir))) out.push(name(f, r + 2 * dir));
  }
  attacks(board, from).forEach((to) => board.get(to) && board.get(to).c !== p.c && out.push(to));
  return out;
}

export function play(board, from, to) {
  const next = new Map(board);
  next.set(to, next.get(from));
  next.delete(from);
  return next;
}

/** Cases où la pièce en `from` peut légalement aller. */
export function targets(board, from) {
  const c = board.get(from).c;
  return pseudo(board, from).filter((to) => !inCheck(play(board, from, to), c));
}

export function legalMoves(board, c) {
  const out = [];
  for (const [from, p] of board) if (p.c === c) targets(board, from).forEach((to) => out.push({ from, to }));
  return out;
}

// --- Noms en français ------------------------------------------------
const PIECE = { K: 'roi', Q: 'dame', R: 'tour', B: 'fou', N: 'cavalier', P: 'pion' };
const LETTER = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C', P: '' };
const FEM = { Q: true, R: true };
const article = (t) => (FEM[t] ? 'la' : 'le');
/** « la dame noire », « le cavalier blanc »… */
export const pieceName = (p) => `${article(p.t)} ${PIECE[p.t]} ${p.c === 'w' ? (FEM[p.t] ? 'blanche' : 'blanc') : FEM[p.t] ? 'noire' : 'noir'}`;
/** Notation courte : Db3, Txb8, Cf6, c4. */
export const notation = (board, from, to) => {
  const p = board.get(from);
  const take = board.has(to);
  return `${LETTER[p.t]}${take ? (p.t === 'P' ? from[0] : '') + 'x' : ''}${to}`;
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/**
 * Juge le coup blanc `from` → `to` et l'explique. Renvoie
 * { legal, mate, text, reply } ; `reply` est la défense noire à jouer
 * pour montrer pourquoi le coup échoue.
 */
export function judge(board, from, to) {
  const p = board.get(from);
  if (!pseudo(board, from).includes(to)) {
    return { legal: false, text: `${cap(pieceName(p))} ne peut pas aller en ${to}.` };
  }
  const after = play(board, from, to);
  if (inCheck(after, 'w')) {
    const king = kingOf(after, 'w');
    const by = [...after].find(([sq, q]) => q.c === 'b' && attacks(after, sq).includes(king));
    return {
      legal: false,
      attacker: by[0],
      text: `Coup interdit, car il laisserait votre roi en échec, attaqué par ${pieceName(by[1])} en ${by[0]}.`,
    };
  }
  const move = notation(board, from, to);
  const replies = legalMoves(after, 'b');
  const check = inCheck(after, 'b');
  if (check && !replies.length) return { legal: true, mate: true, move };

  if (!check) {
    // Pas d'échec : les noirs respirent. On montre une réponse forte,
    // un échec au roi blanc si possible, sinon une prise.
    const giving = replies.find((m) => inCheck(play(after, m.from, m.to), 'w'));
    const taking = replies.find((m) => after.has(m.to));
    const reply = giving || taking || replies[0];
    const rp = after.get(reply.from);
    const what = after.has(reply.to) ? `prend ${pieceName(after.get(reply.to))} en ${reply.to}` : `va en ${reply.to}`;
    return {
      legal: true,
      mate: false,
      move,
      reply,
      text: `${move} ne met pas le roi noir en échec. Les noirs ont le temps de répondre, ${pieceName(rp)} ${what}${giving ? ' avec échec' : ''}.`,
    };
  }

  // Échec, mais pas mat : la défense la plus parlante d'abord.
  const capture = replies.find((m) => m.to === to);
  const escape = replies.find((m) => after.get(m.from).t === 'K');
  const block = replies[0];
  const reply = capture || escape || block;
  const rp = after.get(reply.from);
  let why;
  if (capture) why = `${pieceName(rp)} prend en ${to}`;
  else if (escape) why = `le roi noir s'échappe en ${reply.to}`;
  else why = `${pieceName(rp)} s'interpose en ${reply.to}`;
  return { legal: true, mate: false, move, reply, text: `${move} fait échec, mais ${why}.` };
}
