/**
 * Hover hints: what to show on the board when the student hovers a piece or a
 * move named in the text. Pure, built on chess.js.
 */
import { Chess, type Color, type Square } from 'chess.js';

/**
 * A piece on a square (of the type the text names, when given: 'N', 'P', …),
 * or a move in SAN (with the number and side the text gave it, if any).
 */
export type HintTarget =
  | { kind: 'piece'; square: string; piece?: string }
  | { kind: 'move'; san: string; number?: number; side?: 'white' | 'black' };

export type LastMove = { from: string; to: string; san: string };

/** The position the text describes, and how it was reached. */
export type HintPosition = {
  fen: string;
  /** The position before `lastMove`; absent at the start position. */
  previousFen?: string;
  lastMove?: LastMove;
};

/**
 * `line`: a line the piece gained; `attack`: an enemy piece it attacks;
 * `attacker`: an enemy piece that attacks it; `move`: the move itself.
 */
export type HintArrowKind = 'line' | 'attack' | 'attacker' | 'move';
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
  return moveHint(target, position);
}

function moveHint(
  { san, number, side }: Extract<HintTarget, { kind: 'move' }>,
  position: HintPosition,
): HoverHint | null {
  const { fen, previousFen, lastMove } = position;
  const wanted = bareSan(san);
  if (lastMove && bareSan(lastMove.san) === wanted && (!previousFen || numberedAs(previousFen, number, side))) {
    const piece = pieceHint(lastMove.to as Square, position);
    if (!piece) return null;
    const move: HintArrow = { from: lastMove.from as Square, to: lastMove.to as Square, kind: 'move' };
    return { highlights: piece.highlights, arrows: unique([move, ...piece.arrows]) };
  }
  if (!numberedAs(fen, number, side)) return null;
  const chess = new Chess(fen);
  let played;
  try {
    played = chess.move(wanted);
  } catch {
    return null;
  }
  return {
    highlights: [played.from],
    arrows: unique([{ from: played.from, to: played.to, kind: 'move' }, ...attacksFrom(chess, played.to, played.color)]),
  };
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
    ...attacksFrom(chess, square, piece.color),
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
    const { from, to, san: played } = chess.move(san);
    lastMove = { from, to, san: played };
  }
  return lastMove ? { fen: chess.fen(), previousFen, lastMove } : { fen: chess.fen() };
}
