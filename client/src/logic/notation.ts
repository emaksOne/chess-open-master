/**
 * Notation: splits moves and free text into the parts the UI draws as
 * [number][piece icon][SAN]. Pure, no React.
 */
import type { Colour } from './openings';

/** The moving piece, as its SAN letter (pawn = 'P'). */
export type Piece = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';

export type MoveParts = {
  /** Move-number prefix ("2.", "4…", "…"), or null when none is shown. */
  prefix: string | null;
  side: Colour;
  piece: Piece;
  /** The SAN, unchanged (suffixes like +, #, ?, ! included). */
  san: string;
};

/**
 * Parts of the move `san` played at 0-based `ply`. Pass `numbered: false` for a
 * move shown without its number (e.g. Black's reply in the same row).
 */
export function describeMove(ply: number, san: string, { numbered = true }: { numbered?: boolean } = {}): MoveParts {
  const side = sideOf(ply);
  return moveParts(numbered ? movePrefix(moveNumber(ply), side) : null, side, san);
}

/** The move number of a 0-based ply (plies 0 and 1 are move 1). */
export function moveNumber(ply: number): number {
  return Math.floor(ply / 2) + 1;
}

/** The side that plays a 0-based ply. */
export function sideOf(ply: number): Colour {
  return ply % 2 === 0 ? 'white' : 'black';
}

/** "2." for White, "4…" for Black; an empty number gives a bare "…". */
export function movePrefix(number: number | string, side: Colour): string {
  return side === 'white' ? `${number}.` : `${number}…`;
}

function moveParts(prefix: string | null, side: Colour, san: string): MoveParts {
  return { prefix, side, piece: pieceOf(san), san };
}

function pieceOf(san: string): Piece {
  if (san.startsWith('O-O')) return 'K';
  return /^[KQRBN]/.test(san) ? (san[0] as Piece) : 'P';
}

/**
 * A piece named on a board square in free text ("the e4-pawn"). `text` is the
 * wording as written; `owner` is set when the text says whose piece it is.
 */
export type PieceMention = {
  kind: 'piece';
  piece: Piece;
  /** `null` for a bare piece word ("the knight"): `resolveMention` finds the square. */
  square: string | null;
  text: string;
  owner: 'student' | null;
};

export type TextSegment = { kind: 'text'; text: string } | { kind: 'move'; move: MoveParts } | PieceMention;

const PIECE_WORDS: Record<string, Piece> = {
  king: 'K',
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
  pawn: 'P',
};
/** A piece word in any case ("Knight", "PAWNS"); squares stay lower case. */
const PIECE_WORD = `(${Object.keys(PIECE_WORDS)
  .map((word) => [...word].map((c) => `[${c}${c.toUpperCase()}]`).join(''))
  .join('|')})[sS]?`;
/**
 * `e4-pawn(s)` (groups: square, piece word) or `knight(s) on e4` (groups: piece
 * word, square).
 */
const MENTION = new RegExp(
  String.raw`(?<![\w\-/])([a-h][1-8])-${PIECE_WORD}(?![\w\-])|(?<![\w\-])${PIECE_WORD}\s+on\s+([a-h][1-8])(?![\w\-/])`,
  'g',
);
/**
 * A bare, singular piece word right after "the" or "your" ("the knight", "Your
 * Queen"); not "the knights", "the king's", "the kingside" or "the queen-side".
 * Groups: determiner, piece word.
 */
const BARE = new RegExp(String.raw`\b(the|your)\s+(${Object.keys(PIECE_WORDS).join('|')})(?![\w\-'’])`, 'gi');
/** "your" right before a mention, with at most one word between ("your weak e4-pawn"). */
const YOUR = /\byour\s+(?:[\w-]+\s+)?$/i;

const SAN = String.raw`(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h](?:x[a-h])?[1-8](?:=[QRBN])?)[+#]?(?:!!|\?\?|!\?|\?!|!|\?)?`;
/**
 * A candidate move: `N.SAN` (white), `N…SAN` / `N...SAN` / `…SAN` (black), or a
 * bare SAN. Groups: number, separator, SAN.
 */
const MOVE = new RegExp(String.raw`(?<![\w.…\-/])(\d+)?(\.\.\.|…|\.)?(${SAN})(?![\w\-/])`, 'g');

/**
 * Splits free text into plain text and moves. Only numbered moves, whose colour
 * is certain, become moves: `2.Nf3`, `4…Ne4`, `4...Ne4`, `…Qh4+`. A bare SAN
 * right after a numbered white move (`4.fxe5 Nxe4`) is Black's reply, and a
 * `…SAN` there takes that move's number. Everything else (`Be7`, `f6-knight`,
 * `d4/e5`) stays plain text.
 */
export function tokenizeText(text: string): TextSegment[] {
  const out: TextSegment[] = [];
  let last = 0;
  // The numbered white move that a following black move pairs with, if any.
  let pairedWith: { number: string; end: number } | null = null;
  for (const m of text.matchAll(MOVE)) {
    const [whole, number, separator, san] = m;
    // The number of the white move this one directly follows (only whitespace between), if any.
    const pairedNumber =
      pairedWith !== null && /^\s+$/.test(text.slice(pairedWith.end, m.index)) ? pairedWith.number : null;
    let move: MoveParts | null = null;
    if (number !== undefined && separator === '.') {
      move = moveParts(movePrefix(number, 'white'), 'white', san);
    } else if (number !== undefined && separator !== undefined) {
      move = moveParts(movePrefix(number, 'black'), 'black', san);
    } else if (number === undefined && separator === '…') {
      move = moveParts(movePrefix(pairedNumber ?? '', 'black'), 'black', san);
    } else if (number === undefined && separator === undefined && pairedNumber !== null) {
      move = moveParts(null, 'black', san);
    }
    if (!move) continue;
    out.push(...splitMentions(text, last, m.index));
    out.push({ kind: 'move', move });
    last = m.index + whole.length;
    pairedWith = number !== undefined && move.side === 'white' ? { number, end: last } : null;
  }
  out.push(...splitMentions(text, last, text.length));
  return out;
}

/** Text and piece mentions in `text[from, to)`. */
function splitMentions(text: string, from: number, to: number): TextSegment[] {
  const out: TextSegment[] = [];
  const part = text.slice(from, to);
  let last = 0;
  for (const m of part.matchAll(MENTION)) {
    const [whole, square1, word1, word2, square2] = m;
    const square = square1 ?? square2;
    const word = word1 ?? word2;
    if (m.index > last) out.push(...splitBare(part.slice(last, m.index)));
    const owner = YOUR.test(text.slice(0, from + m.index)) ? 'student' : null;
    out.push({ kind: 'piece', piece: PIECE_WORDS[word.toLowerCase()], square, text: whole, owner });
    last = m.index + whole.length;
  }
  if (last < part.length) out.push(...splitBare(part.slice(last)));
  return out;
}

/** Text and bare piece words ("the knight") in `text`. */
function splitBare(text: string): TextSegment[] {
  const out: TextSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(BARE)) {
    const [whole, determiner, word] = m;
    const start = m.index + whole.length - word.length;
    if (start > last) out.push({ kind: 'text', text: text.slice(last, start) });
    const owner = determiner.toLowerCase() === 'your' ? 'student' : null;
    out.push({ kind: 'piece', piece: PIECE_WORDS[word.toLowerCase()], square: null, text: word, owner });
    last = start + word.length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

/** What a text belongs to, so its piece mentions can be given a colour. */
export type MentionContext = {
  /** The position the text belongs to (e.g. the node it explains). */
  fen?: string;
  /** The final position of the line the text belongs to. */
  finalFen?: string;
  /** The student's colour: the owner of "your" pieces. */
  student?: Colour;
  /** The move that led to `fen`: tells which piece a bare word ("the knight") means. */
  lastMove?: { from: string; to: string; san?: string };
};

/**
 * The colour of a mentioned piece, by the first rule that applies:
 * 1. the piece of that type on that square in `fen`;
 * 2. the student's colour when the text says "your";
 * 3. the piece of that type on that square in `finalFen` (e.g. "the f4-pawn
 *    will fall", said before f4 is played);
 * 4. otherwise `null`: the mention is shown without an icon.
 */
export function mentionColour(mention: PieceMention, context: MentionContext): Colour | null {
  return resolveMention(mention, context)?.side ?? null;
}

/** The colour of a piece mentioned on `square`, by the rules of `mentionColour`. */
function squareMentionColour(mention: PieceMention, square: string, { fen, finalFen, student }: MentionContext): Colour | null {
  const colourOn = (position: string | undefined) => {
    const found = position ? pieceAt(position, square) : null;
    return found && found.piece === mention.piece ? found.side : null;
  };
  return colourOn(fen) ?? (mention.owner === 'student' ? student : undefined) ?? colourOn(finalFen);
}

/**
 * The side and square of a mentioned piece, or `null` when the text does not
 * say which piece it is. A mention with a square keeps it and takes its colour
 * from `mentionColour`. A bare word ("the knight") is resolved in `fen`:
 * 1. "your" means the student's piece; otherwise the side that made the last
 *    move (the student's at the start position);
 * 2. if that side has exactly one piece of that type, that piece;
 * 3. else the piece the last move moved, if it is of that type (after
 *    castling, the rook as well as the king);
 * 4. else `null`.
 */
export function resolveMention(mention: PieceMention, context: MentionContext): { side: Colour; square: string } | null {
  if (mention.square !== null) {
    const side = squareMentionColour(mention, mention.square, context);
    return side ? { side, square: mention.square } : null;
  }
  const { fen, student, lastMove } = context;
  if (!fen) return null;
  const [, turn, , , , fullmove] = fen.split(' ');
  const atStart = turn === 'w' && fullmove === '1';
  const side: Colour | undefined =
    mention.owner === 'student' || atStart ? student : turn === 'w' ? 'black' : 'white';
  if (!side) return null;
  const isOurs = (square: string) => {
    const found = pieceAt(fen, square);
    return found !== null && found.side === side && found.piece === mention.piece;
  };
  const squares = ALL_SQUARES.filter(isOurs);
  if (squares.length === 1) return { side, square: squares[0] };
  const moved = lastMove ? [lastMove.to, ...castledRook(lastMove)] : [];
  const square = moved.find(isOurs);
  return square ? { side, square } : null;
}

/** The square the rook lands on when `move` is castling ("O-O" → f-file, "O-O-O" → d-file). */
function castledRook({ to, san }: { to: string; san?: string }): string[] {
  if (san?.startsWith('O-O-O')) return [`d${to[1]}`];
  if (san?.startsWith('O-O')) return [`f${to[1]}`];
  return [];
}

const ALL_SQUARES = [...'abcdefgh'].flatMap((file) => [1, 2, 3, 4, 5, 6, 7, 8].map((rank) => `${file}${rank}`));

/** The piece on `square` (e.g. "e4") in a FEN, or `null` when it is empty. */
function pieceAt(fen: string, square: string): { side: Colour; piece: Piece } | null {
  const rank = fen.split(' ')[0].split('/')[8 - Number(square[1])];
  if (!rank) return null;
  let file = 0;
  const target = square.charCodeAt(0) - 'a'.charCodeAt(0);
  for (const ch of rank) {
    if (/\d/.test(ch)) {
      file += Number(ch);
      continue;
    }
    if (file === target) return { side: ch === ch.toUpperCase() ? 'white' : 'black', piece: ch.toUpperCase() as Piece };
    file++;
  }
  return null;
}
