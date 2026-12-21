/**
 * Notation: splits moves and free text into the parts the UI draws as
 * [number][piece icon][SAN]. Pure, no React.
 */
import { Chess, type Square } from 'chess.js';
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
 * A piece named in free text: on a square ("the e4-pawn"), by its file ("the
 * f-pawn") or by its name alone ("the knight"). `text` is the wording as
 * written; `owner` is set when the text says whose piece it is ("your", "White’s").
 */
export type PieceMention = {
  kind: 'piece';
  piece: Piece;
  /** `null` when the text names no square: `resolveMention` finds it. */
  square: string | null;
  /** For a pawn named by its file ("f-pawn"): the file. */
  file?: string;
  text: string;
  owner: 'student' | Colour | null;
};

/** A square ("e4", "the d6-square"). */
export type SquareMention = { kind: 'square'; square: string; text: string };
/** A line between two squares ("the c4–f7 diagonal", "b4-b5"). */
export type LineMention = { kind: 'line'; from: string; to: string; text: string };
/** A file ("the f-file"). */
export type FileMention = { kind: 'file'; file: string; text: string };
/** A group of squares ("the centre", "the kingside"). */
export type AreaMention = { kind: 'area'; squares: string[]; text: string };
/** A move written without a number ("Nf3", "cxd4"): whose it is depends on the position. */
export type SanMention = { kind: 'san'; san: string; text: string };

export type TextSegment =
  | { kind: 'text'; text: string }
  | { kind: 'move'; move: MoveParts }
  | PieceMention
  | SquareMention
  | LineMention
  | FileMention
  | AreaMention
  | SanMention;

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
const SQUARE = '[a-h][1-8]';
/**
 * `e4-pawn(s)` (groups: square, piece word) or `knight(s) on e4` (groups: piece
 * word, square).
 */
const MENTION = new RegExp(
  String.raw`(?<![\w\-/])(${SQUARE})-${PIECE_WORD}(?![\w\-])|(?<![\w\-])${PIECE_WORD}\s+on\s+(${SQUARE})(?![\w\-/])`,
  'g',
);
/** Two squares joined by a dash, optionally followed by "diagonal". Groups: from, to. */
const LINE = new RegExp(String.raw`(?<![\w\-/])(${SQUARE})\s?[–—-]\s?(${SQUARE})(?![\w\-/])(?:\s+diagonal\b)?`, 'g');
/** `f-pawn`, `king('s) pawn`, `queen('s) pawn`. Groups: file, king/queen. */
const FILE_PAWN = /(?<![\w\-])(?:([a-h])-pawn|(king|queen)(?:['’]s)? pawn)(?![\w\-'’])/gi;
/** `f-file`. Group: file. */
const FILE = /(?<![\w\-])([a-h])-file(?![\w\-])/g;
/**
 * A bare, singular piece word after "the", "your", "White's" or "Black's", maybe
 * with "white"/"black" or "king('s)"/"queen('s)" between ("the knight", "the
 * black king", "Your Queen", "the king knight");
 * not "the knights", "the king's", "the kingside", "the queen-side" or "the
 * pawn chain" (nor structure, centre, break, storm, majority, islands).
 * Groups: determiner, colour adjective, piece word.
 */
const BARE = new RegExp(
  String.raw`\b(the|your|white['’]s|black['’]s)\s+(?:(white|black)\s+)?(?:(?:king|queen)(?:['’]s)?\s+(?=(?:knight|bishop|rook)\b))?(${Object.keys(PIECE_WORDS).join('|')})(?![\w\-'’])(?!\s+(?:chain|structure|centre|center|break|storm|majority|islands?)\b)`,
  'gi',
);
const CENTRE = /\bcent(?:re|er)\b/gi;
const CENTRE_SQUARES = ['d4', 'e4', 'd5', 'e5'];
/** "the kingside", "your queenside", "Black’s kingside": the noun, not "kingside knight". Groups: king/queen. */
const WING = new RegExp(
  String.raw`(?<=\b(?:the|your|white['’]s|black['’]s)\s+)(king|queen)side\b(?!\s+(?:${Object.keys(PIECE_WORDS).join('|')})s?\b)`,
  'gi',
);
const squaresOf = (files: string) => [...files].flatMap((file) => [1, 2, 3, 4, 5, 6, 7, 8].map((rank) => `${file}${rank}`));
const WING_SQUARES = { king: squaresOf('efgh'), queen: squaresOf('abcd') };
/** A lone square, optionally "-square(s)". Group: square. */
const LONE_SQUARE = new RegExp(String.raw`(?<![\w\-])(${SQUARE})(?:-squares?)?(?![\w\-])`, 'g');

/** Whose piece the words right before a mention say it is: "your (weak) …", "White’s …". */
function ownerBefore(before: string): PieceMention['owner'] {
  const m = /\b(your|white['’]s|black['’]s)\s+(?:[\w-]+\s+)?$/i.exec(before);
  if (!m) return null;
  const word = m[1].toLowerCase();
  return word === 'your' ? 'student' : word.startsWith('white') ? 'white' : 'black';
}

const SAN = String.raw`(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h](?:x[a-h])?[1-8](?:=[QRBN])?)[+#]?(?:!!|\?\?|!\?|\?!|!|\?)?`;
/**
 * A candidate move: `N.SAN` (white), `N…SAN` / `N...SAN` / `…SAN` (black), or a
 * bare SAN. Groups: number, separator, SAN.
 */
const MOVE = new RegExp(String.raw`(?<![\w.…\-/])(\d+)?(\.\.\.|…|\.)?(${SAN})(?![\w\-/])`, 'g');

/**
 * Splits free text into plain text, moves and the board references in it.
 * Numbered moves, whose colour is certain, become moves: `2.Nf3`, `4…Ne4`,
 * `4...Ne4`, `…Qh4+`. A bare SAN right after a numbered white move
 * (`4.fxe5 Nxe4`) is Black's reply, and a `…SAN` there takes that move's
 * number. Any other bare piece move or capture (`Be7`, `cxd4`) is a `san`
 * mention, whose colour only the position can tell. In the rest of the text:
 * lines (`c4–f7`), pieces (`e4-pawn`, `knight on e4`, `f-pawn`, `the knight`),
 * files (`f-file`), the centre and lone squares (`e4`, `d6-square`, so also a
 * bare pawn push like "Prepare d4").
 */
export function tokenizeText(text: string): TextSegment[] {
  const out: TextSegment[] = [];
  let last = 0;
  // The numbered white move that a following black move pairs with, if any.
  let pairedWith: { number: string; end: number } | null = null;
  for (const m of text.matchAll(MOVE)) {
    const [whole, number, separator, san] = m;
    // The number of the white move this one directly follows (only whitespace between), if any.
    const pairedNumber: string | null =
      pairedWith !== null && /^\s+$/.test(text.slice(pairedWith.end, m.index)) ? pairedWith.number : null;
    let segment: TextSegment | null = null;
    if (number !== undefined && separator === '.') {
      segment = { kind: 'move', move: moveParts(movePrefix(number, 'white'), 'white', san) };
    } else if (number !== undefined && separator !== undefined) {
      segment = { kind: 'move', move: moveParts(movePrefix(number, 'black'), 'black', san) };
    } else if (number === undefined && separator === '…') {
      segment = { kind: 'move', move: moveParts(movePrefix(pairedNumber ?? '', 'black'), 'black', san) };
    } else if (number === undefined && separator === undefined && pairedNumber !== null) {
      segment = { kind: 'move', move: moveParts(null, 'black', san) };
    } else if (number === undefined && separator === undefined && !/^[a-h][1-8][+#?!]*$/.test(san)) {
      segment = { kind: 'san', san, text: san };
    }
    if (!segment) continue;
    out.push(...splitReferences(text.slice(last, m.index)));
    out.push(segment);
    last = m.index + whole.length;
    pairedWith = number !== undefined && segment.kind === 'move' && segment.move.side === 'white' ? { number, end: last } : null;
  }
  out.push(...splitReferences(text.slice(last)));
  return out;
}

/** A mention is the end of its match: what comes before it (e.g. "the" in "the knight") stays text. */
type Pass = { pattern: RegExp; segment: (m: RegExpExecArray, before: string) => Exclude<TextSegment, { kind: 'text' | 'move' }> };

/** Board references in text without moves, found by these passes in order; each later pass only sees what is left. */
const PASSES: Pass[] = [
  { pattern: LINE, segment: ([text, from, to]) => ({ kind: 'line', from, to, text }) },
  {
    pattern: MENTION,
    segment: ([text, square1, word1, word2, square2], before) => ({
      kind: 'piece',
      piece: PIECE_WORDS[(word1 ?? word2).toLowerCase()],
      square: square1 ?? square2,
      text,
      owner: ownerBefore(before),
    }),
  },
  {
    pattern: FILE_PAWN,
    segment: ([text, file, royal], before) => ({
      kind: 'piece',
      piece: 'P',
      square: null,
      file: file ? file.toLowerCase() : royal.toLowerCase() === 'king' ? 'e' : 'd',
      text,
      owner: ownerBefore(before),
    }),
  },
  { pattern: FILE, segment: ([text, file]) => ({ kind: 'file', file, text }) },
  {
    pattern: BARE,
    segment: ([whole, determiner, adjective, word]) => {
      // The piece word, with its colour or king/queen word if any ("black king", "king knight").
      const named = whole.slice(determiner.length).trimStart();
      const owner = adjective ? (adjective.toLowerCase() as Colour) : ownerBefore(`${determiner} `);
      return { kind: 'piece', piece: PIECE_WORDS[word.toLowerCase()], square: null, text: named, owner };
    },
  },
  { pattern: CENTRE, segment: ([text]) => ({ kind: 'area', squares: CENTRE_SQUARES, text }) },
  {
    pattern: WING,
    segment: ([text, wing]) => ({ kind: 'area', squares: WING_SQUARES[wing.toLowerCase() as 'king' | 'queen'], text }),
  },
  { pattern: LONE_SQUARE, segment: ([text, square]) => ({ kind: 'square', square, text }) },
];

/** Plain text and the board references in `text`. */
function splitReferences(text: string): TextSegment[] {
  let segments: TextSegment[] = text ? [{ kind: 'text', text }] : [];
  for (const pass of PASSES) segments = segments.flatMap((s) => (s.kind === 'text' ? applyPass(s.text, pass) : [s]));
  return segments;
}

function applyPass(text: string, { pattern, segment }: Pass): TextSegment[] {
  const out: TextSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    const found = segment(m as RegExpExecArray, text.slice(0, m.index));
    const start = m.index + m[0].length - found.text.length;
    if (start > last) out.push({ kind: 'text', text: text.slice(last, start) });
    out.push(found);
    last = start + found.text.length;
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
  /** The move that led to `fen` (and the piece it took): tells which piece a bare word ("the knight") means. */
  lastMove?: { from: string; to: string; san?: string; captured?: Piece };
};

/**
 * The colour of a mentioned piece. For a piece on a square, by the first rule
 * that applies:
 * 1. the piece of that type on that square in `fen`, or the one the last move
 *    moved away from it or captured on it;
 * 2. the colour the text gives: the student's for "your", or "White’s"/"Black’s";
 * 3. the piece of that type on that square in `finalFen` (e.g. "the f4-pawn
 *    will fall", said before f4 is played);
 * 4. otherwise `null`: the mention is shown without an icon.
 * Any other mention: the side `resolveMention` finds.
 */
export function mentionColour(mention: PieceMention, context: MentionContext): Colour | null {
  return resolveMention(mention, context)?.side ?? null;
}

/**
 * The colour of a piece mentioned on `square`, by the rules of `mentionColour`;
 * a piece the last move took off that square counts as standing on it in `fen`
 * (the "b8-knight" just played to c6, the "d5-pawn" just captured).
 */
function squareMentionColour(mention: PieceMention, square: string, context: MentionContext): Colour | null {
  const { fen, finalFen, student, lastMove } = context;
  const colourOn = (position: string | undefined) => {
    const found = position ? pieceAt(position, square) : null;
    return found && found.piece === mention.piece ? found.side : null;
  };
  const owner = mention.owner === 'student' ? student : (mention.owner ?? undefined);
  return colourOn(fen) ?? (fen ? takenFrom(mention, square, fen, lastMove) : null) ?? owner ?? colourOn(finalFen);
}

/** The colour of the `mention` piece the last move moved away from, or captured on, `square`. */
function takenFrom(mention: PieceMention, square: string, fen: string, lastMove: MentionContext['lastMove']): Colour | null {
  if (!lastMove) return null;
  const moved = pieceAt(fen, lastMove.to);
  if (lastMove.from === square && moved?.piece === mention.piece) return moved.side;
  if (lastMove.to === square && lastMove.captured === mention.piece && moved) return moved.side === 'white' ? 'black' : 'white';
  return null;
}

/**
 * The side and square of a mentioned piece, or `null` when the text does not
 * say which piece it is. A mention with a square keeps it and takes its colour
 * from `mentionColour`. A bare word ("the knight") or a file pawn ("the
 * f-pawn") is resolved in `fen`, the side being whose the text says ("your",
 * "White’s", "the black …"), else the side that made the last move (the
 * student's at the start). By the first rule that applies:
 * 1. the piece the last move took, on the capture square ("Take the queen"):
 *    `captured`. When the capturing piece is of the same type ("The pawn gains
 *    space" after fxe5), only if the text says it is the taken side's ("White
 *    takes your bishop");
 * 2. a king the text gives no owner: the king in check, if one is;
 * 3. the side's only such piece (on that file, for a file pawn);
 * 4. the piece the last move moved, if it is of that type (after castling,
 *    the rook as well as the king; for a file pawn, a pawn that left that file);
 * 5. if the side is the one to move: its only such piece the last move
 *    attacks ("Black attacks your knight");
 * 6. if the text gave no owner: rules 3–5 for the side to move ("the knight
 *    retreats and attacks the bishop");
 * 7. else `null`.
 */
export function resolveMention(
  mention: PieceMention,
  context: MentionContext,
): { side: Colour; square: string; captured?: true } | null {
  if (mention.square !== null) {
    const side = squareMentionColour(mention, mention.square, context);
    return side ? { side, square: mention.square } : null;
  }
  const { fen, student, lastMove } = context;
  if (!fen) return null;
  const [, turn, , , , fullmove] = fen.split(' ');
  const atStart = turn === 'w' && fullmove === '1';
  const toMove: Colour = turn === 'w' ? 'white' : 'black';
  const mover: Colour = toMove === 'white' ? 'black' : 'white';
  const side: Colour | undefined =
    mention.owner === 'white' || mention.owner === 'black'
      ? mention.owner
      : mention.owner === 'student' || atStart
        ? student
        : mover;
  if (!side) return null;
  const moved = lastMove ? pieceAt(fen, lastMove.to) : null;
  if (lastMove && moved && lastMove.captured === mention.piece) {
    // Pawn takes pawn: "the pawn" is the one that moved, unless the text says it is the taken side's.
    const sameType = moved.piece === mention.piece;
    const taken = sameType ? mention.owner !== null && side === toMove : mention.owner === null || side === toMove;
    if (taken) return { side: toMove, square: lastMove.to, captured: true };
  }
  if (mention.piece === 'K' && mention.owner === null && !atStart && new Chess(fen).inCheck()) {
    const king = ALL_SQUARES.find((s) => pieceAt(fen, s)?.piece === 'K' && pieceAt(fen, s)?.side === toMove);
    if (king) return { side: toMove, square: king };
  }
  const isOurs = (square: string) => {
    const found = pieceAt(fen, square);
    return found !== null && found.side === side && found.piece === mention.piece;
  };
  const squares = ALL_SQUARES.filter((square) => isOurs(square) && (!mention.file || square[0] === mention.file));
  if (squares.length === 1) return { side, square: squares[0] };
  const fromFile = !mention.file || lastMove?.from[0] === mention.file;
  const movedSquares = lastMove && fromFile ? [lastMove.to, ...castledRook(lastMove)] : [];
  const square = movedSquares.find(isOurs);
  if (square) return { side, square };
  if (lastMove && side === toMove && !atStart) {
    const chess = new Chess(fen);
    const hit = squares.filter((s) => chess.attackers(s as Square, mover === 'white' ? 'w' : 'b').includes(lastMove.to as Square));
    if (hit.length === 1) return { side, square: hit[0] };
  }
  if (mention.owner === null && !atStart && lastMove) {
    // The text did not say whose piece: try the side that did not just move.
    return resolveMention({ ...mention, owner: toMove }, { ...context, lastMove: { ...lastMove, captured: undefined } });
  }
  return null;
}

/** The square the rook lands on when `move` is castling ("O-O" → f-file, "O-O-O" → d-file). */
function castledRook({ to, san }: { to: string; san?: string }): string[] {
  if (san?.startsWith('O-O-O')) return [`d${to[1]}`];
  if (san?.startsWith('O-O')) return [`f${to[1]}`];
  return [];
}

const ALL_SQUARES = squaresOf('abcdefgh');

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
