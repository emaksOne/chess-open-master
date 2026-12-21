/**
 * Hover hints: what to show on the board when the student hovers a piece or a
 * move named in the text. Pure, built on chess.js.
 */
import { Chess, type Color, type Square } from 'chess.js';

type Side = 'white' | 'black';

/**
 * A piece on a square (of the type the text names, when given: 'N', 'P', …), a
 * square, or a move in SAN (with the number and side the text gave it, if any).
 */
export type HintTarget =
  | { kind: 'piece'; square: string; piece?: string }
  | { kind: 'square'; square: string }
  | { kind: 'line'; from: string; to: string }
  | { kind: 'file'; file: string }
  | { kind: 'area'; squares: string[] }
  | { kind: 'move'; san: string; number?: number; side?: Side };

/** The move that led to a position; `captured`: the type of the piece it took ('P', 'N', …), if any. */
export type LastMove = { from: string; to: string; san: string; captured?: string };

/** The position the text describes, and how it was reached. */
export type HintPosition = {
  fen: string;
  /** The position before `lastMove`; absent at the start position. */
  previousFen?: string;
  lastMove?: LastMove;
  /** The student's colour: whose side a square's controllers are on when it is empty. */
  student?: Side;
};

/**
 * `line`: a line the piece gained; `attack`: an enemy piece it attacks;
 * `attacker`: an enemy piece that attacks it (or the square); `guard`: a
 * friendly piece that guards it (or the square); `move`: a move.
 */
export type HintArrowKind = 'line' | 'attack' | 'attacker' | 'guard' | 'move';
export type HintArrow = { from: Square; to: Square; kind: HintArrowKind };
export type HoverHint = { highlights: Square[]; arrows: HintArrow[] };

const DIRECTIONS: Record<'B' | 'R', [number, number][]> = {
  B: [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  R: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
};

/** The hint for `target` in `position`, or `null` when there is nothing to show. */
export function hoverHint(target: HintTarget, position: HintPosition): HoverHint | null {
  if (target.kind === 'piece') {
    const found = new Chess(position.fen).get(target.square as Square);
    if (target.piece && found?.type !== target.piece.toLowerCase()) return null;
    return pieceHint(target.square as Square, position);
  }
  switch (target.kind) {
    case 'square':
      return squareHint(target.square as Square, position);
    case 'line':
      return { highlights: [], arrows: [{ from: target.from as Square, to: target.to as Square, kind: 'line' }] };
    case 'file': {
      const [near, far] = position.student === 'black' ? [8, 1] : [1, 8];
      const from = `${target.file}${near}` as Square;
      return { highlights: [], arrows: [{ from, to: `${target.file}${far}` as Square, kind: 'line' }] };
    }
    case 'area':
      return { highlights: target.squares as Square[], arrows: [] };
    case 'move':
      return moveHint(target, position);
  }
}

/**
 * A square: who guards and who attacks it, from the side of the piece on it
 * (of the student when it is empty, else of the side that just moved); on an
 * empty square, also the pawns that can advance to it.
 */
function squareHint(square: Square, { fen, student }: HintPosition): HoverHint {
  const chess = new Chess(fen);
  const occupant = chess.get(square);
  const ours: Color = occupant?.color ?? (student ? (student === 'white' ? 'w' : 'b') : enemy(chess.turn()));
  const controllers = (color: Color, kind: HintArrowKind) =>
    chess.attackers(square, color).map((from): HintArrow => ({ from, to: square, kind }));
  return {
    highlights: [square],
    arrows: unique([
      ...(occupant ? [] : pawnPushesTo(chess, square)),
      ...controllers(ours, 'guard'),
      ...controllers(enemy(ours), 'attacker'),
    ]),
  };
}

/** Arrows from every pawn (of either side) that can advance to the empty `square` in one move. */
function pawnPushesTo(chess: Chess, square: Square): HintArrow[] {
  const file = square[0];
  const rank = Number(square[1]);
  const arrows: HintArrow[] = [];
  for (const [color, step, startRank] of [
    ['w', 1, 2],
    ['b', -1, 7],
  ] as const) {
    const pawnOn = (r: number) => {
      const p = r >= 1 && r <= 8 ? chess.get(`${file}${r}` as Square) : undefined;
      return p?.type === 'p' && p.color === color;
    };
    const behind = rank - step;
    if (pawnOn(behind)) arrows.push({ from: `${file}${behind}` as Square, to: square, kind: 'move' });
    else if (rank - 2 * step === startRank && !chess.get(`${file}${behind}` as Square) && pawnOn(startRank)) {
      arrows.push({ from: `${file}${startRank}` as Square, to: square, kind: 'move' });
    }
  }
  return arrows;
}

/** A move named in a text: its SAN, and the number and side the text gave it, if any. */
export type MoveRef = { san: string; number?: number; side?: Side };

function moveHint({ san, number, side }: Extract<HintTarget, { kind: 'move' }>, position: HintPosition): HoverHint | null {
  return moveHints([{ san, number, side }], position)[0];
}

/**
 * Hints for the moves of one text, read in order as the text tells them. Each
 * move is, by the first that fits:
 * 1. the move that led to the position: its piece on its new square;
 * 2. the next move of the line the text is telling ("If 6.Nxe4, then 6…Nd4"),
 *    unnumbered also after a reply the text skipped ("…and …dxe4 follows");
 * 3. a move in the position ("6.Nxd5?? loses a piece");
 * 4. numbered: an alternative to the move just played, from the position
 *    before it ("unlike 2.Nf3");
 * 5. unnumbered: a move of the side not to move, a threat or a plan ("Next
 *    Nf3", "Black follows with …Nd7, …e6");
 * 6. none of these: no hint, and the line breaks off.
 * Cases 2–5 show the move's arrow and the enemy pieces it would attack from its
 * new square. A move the text writes with "+" or "#" must give check.
 */
export function moveHints(moves: readonly MoveRef[], position: HintPosition): (HoverHint | null)[] {
  const { fen, previousFen, lastMove } = position;
  let line: string | null = null;
  return moves.map((ref) => {
    if (lastMove && previousFen !== undefined && sameMove(ref, lastMove.san) && numberedAs(previousFen, ref.number, ref.side)) {
      line = fen;
      const piece = pieceHint(lastMove.to as Square, position);
      if (!piece) return null;
      const move: HintArrow = { from: lastMove.from as Square, to: lastMove.to as Square, kind: 'move' };
      return { highlights: piece.highlights, arrows: unique([move, ...piece.arrows]) };
    }
    const unnumbered = ref.number === undefined;
    const starts = [
      line,
      // The line goes on after a reply the text skipped ("…Nd4! … and …dxe4 follows").
      unnumbered && line ? withTurnPassed(line) : null,
      fen,
      unnumbered ? null : previousFen,
      unnumbered ? withTurnPassed(fen) : null,
    ];
    for (const start of starts) {
      const played = start ? tryMove(start, ref) : null;
      if (!played) continue;
      line = played.after.fen();
      const { move } = played;
      return {
        highlights: [move.from],
        arrows: unique([{ from: move.from, to: move.to, kind: 'move' }, ...attacksFrom(played.after, move.to, move.color)]),
      };
    }
    line = null;
    return null;
  });
}

/** `ref` played in `fen`, if its number, side, legality and check marks all fit. */
function tryMove(fen: string, ref: MoveRef) {
  if (!numberedAs(fen, ref.number, ref.side)) return null;
  const after = new Chess(fen);
  try {
    const move = after.move(bareSan(ref.san));
    return sameMove(ref, move.san) ? { move, after } : null;
  } catch {
    return null;
  }
}

/** Whether the text's `ref` names the move whose SAN (with its check mark) is `san`. */
function sameMove(ref: MoveRef, san: string): boolean {
  if (bareSan(ref.san) !== bareSan(san)) return false;
  const mark = /[+#]/.exec(ref.san.replace(/[?!]+$/, '').slice(-1))?.[0];
  // Any check mark in the text needs a check; a "#" that is only check still names the move.
  return mark === undefined || /[+#]$/.test(san);
}

/** `fen` with the other side to move (no en passant), or `null` if that is no legal position. */
function withTurnPassed(fen: string): string | null {
  const fields = fen.split(' ');
  fields[1] = fields[1] === 'w' ? 'b' : 'w';
  fields[3] = '-';
  const passed = fields.join(' ');
  try {
    const chess = new Chess(passed);
    // The side that just "passed" must not be left in check.
    return chess.isAttacked(chess.findPiece({ type: 'k', color: enemy(chess.turn()) })[0], chess.turn()) ? null : passed;
  } catch {
    return null;
  }
}

/** SAN without check marks and evaluation suffixes ("Nxd5??" → "Nxd5"). */
function bareSan(san: string): string {
  return san.replace(/[+#?!]+$/, '');
}

/** Whether the move to play in `fen` has the move number and side the text gave (when it gave them). */
function numberedAs(fen: string, number?: number, side?: 'white' | 'black'): boolean {
  const [, turn, , , , fullmove] = fen.split(' ');
  if (side && (side === 'white' ? 'w' : 'b') !== turn) return false;
  return number === undefined || Number(fullmove) === number;
}

function pieceHint(square: Square, { fen, previousFen }: HintPosition): HoverHint | null {
  const chess = new Chess(fen);
  const piece = chess.get(square);
  if (!piece) return null;
  const arrows: HintArrow[] = [
    ...openedLines(square, piece.type, piece.color, fen, previousFen),
    ...(piece.type === 'p' ? pawnAdvance(chess, square, piece.color) : []),
    ...attacksFrom(chess, square, piece.color),
    ...guardsFrom(chess, square, piece.color),
    ...chess.attackers(square, enemy(piece.color)).map((from): HintArrow => ({ from, to: square, kind: 'attacker' })),
  ];
  return { highlights: [square], arrows: unique(arrows) };
}

/** Arrows from `square` to every enemy piece that the `color` piece on it attacks. */
function attacksFrom(chess: Chess, square: Square, color: Color): HintArrow[] {
  return chess
    .board()
    .flat()
    .filter((p) => p !== null && p.color !== color && chess.attackers(p.square, color).includes(square))
    .map((p): HintArrow => ({ from: square, to: p!.square, kind: 'attack' }));
}

/**
 * Arrows from `square` to every friendly piece the `color` piece on it guards,
 * leaving out the king and pieces on their side's two back ranks (at home
 * almost everything guards everything, which says nothing).
 */
function guardsFrom(chess: Chess, square: Square, color: Color): HintArrow[] {
  const home = color === 'w' ? ['1', '2'] : ['7', '8'];
  return chess
    .board()
    .flat()
    .filter(
      (p) =>
        p !== null &&
        p.color === color &&
        p.type !== 'k' &&
        p.square !== square &&
        !home.includes(p.square[1]) &&
        chess.attackers(p.square, color).includes(square),
    )
    .map((p): HintArrow => ({ from: square, to: p!.square, kind: 'guard' }));
}

/** An arrow to the furthest square the pawn on `square` can advance to in one move, if any. */
function pawnAdvance(chess: Chess, square: Square, color: Color): HintArrow[] {
  const step = color === 'w' ? 1 : -1;
  const startRank = color === 'w' ? 2 : 7;
  const rank = Number(square[1]);
  const at = (r: number) => `${square[0]}${r}` as Square;
  const free = (r: number) => r >= 1 && r <= 8 && !chess.get(at(r));
  if (!free(rank + step)) return [];
  const to = rank === startRank && free(rank + 2 * step) ? rank + 2 * step : rank + step;
  return [{ from: square, to: at(to), kind: 'move' }];
}

function enemy(color: Color): Color {
  return color === 'w' ? 'b' : 'w';
}

/** Drops arrows that repeat an earlier one's squares (the first kind wins). */
function unique(arrows: HintArrow[]): HintArrow[] {
  const seen = new Set<string>();
  return arrows.filter((a) => {
    const key = `${a.from}-${a.to}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** One arrow per ray of a line piece that reaches further in `fen` than it did in `previousFen`. */
function openedLines(square: Square, type: string, color: Color, fen: string, previousFen?: string): HintArrow[] {
  const dirs = type === 'b' ? DIRECTIONS.B : type === 'r' ? DIRECTIONS.R : type === 'q' ? [...DIRECTIONS.B, ...DIRECTIONS.R] : [];
  if (dirs.length === 0 || !previousFen) return [];
  const before = new Chess(previousFen);
  const was = before.get(square);
  if (!was || was.type !== type || was.color !== color) return [];
  const now = new Chess(fen);
  const arrows: HintArrow[] = [];
  for (const dir of dirs) {
    const rayNow = ray(now, square, dir);
    const rayBefore = ray(before, square, dir);
    if (rayNow.length > rayBefore.length) arrows.push({ from: square, to: rayNow[rayNow.length - 1], kind: 'line' });
  }
  return arrows;
}

/** Squares from `square` (exclusive) in direction `dir`, up to and including the first piece. */
function ray(chess: Chess, square: Square, [df, dr]: [number, number]): Square[] {
  const out: Square[] = [];
  let file = square.charCodeAt(0) - 97 + df;
  let rank = Number(square[1]) + dr;
  while (file >= 0 && file < 8 && rank >= 1 && rank <= 8) {
    const sq = `${String.fromCharCode(97 + file)}${rank}` as Square;
    out.push(sq);
    if (chess.get(sq)) break;
    file += df;
    rank += dr;
  }
  return out;
}

/** The position after `moveHistory` (SAN, from the start position), the one before it and the last move. */
export function hintPosition(moveHistory: readonly string[]): HintPosition {
  const chess = new Chess();
  let previousFen: string | undefined;
  let lastMove: LastMove | undefined;
  for (const san of moveHistory) {
    previousFen = chess.fen();
    const { from, to, san: played, captured } = chess.move(san);
    lastMove = captured ? { from, to, san: played, captured: captured.toUpperCase() } : { from, to, san: played };
  }
  return lastMove ? { fen: chess.fen(), previousFen, lastMove } : { fen: chess.fen() };
}
