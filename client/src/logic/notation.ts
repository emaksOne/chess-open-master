/**
 * Notation: splits moves and free text into the parts the UI draws as
 * [number][piece icon][SAN]. Pure, no React.
 */

export type Side = 'white' | 'black';
/** The moving piece, as its SAN letter (pawn = 'P'). */
export type Piece = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';

export type MoveParts = {
  /** Move-number prefix ("2.", "4…", "…"), or null when none is shown. */
  prefix: string | null;
  side: Side;
  piece: Piece;
  /** The SAN, unchanged (suffixes like +, #, ?, ! included). */
  san: string;
};

/**
 * Parts of the move `san` played at 0-based `ply`. Pass `numbered: false` for a
 * move shown without its number (e.g. Black's reply in the same row).
 */
export function describeMove(ply: number, san: string, { numbered = true }: { numbered?: boolean } = {}): MoveParts {
  const number = Math.floor(ply / 2) + 1;
  const side: Side = ply % 2 === 0 ? 'white' : 'black';
  const prefix = numbered ? (side === 'white' ? `${number}.` : `${number}…`) : null;
  return { prefix, side, piece: pieceOf(san), san };
}

function pieceOf(san: string): Piece {
  if (san.startsWith('O-O')) return 'K';
  return /^[KQRBN]/.test(san) ? (san[0] as Piece) : 'P';
}

export type TextSegment = { kind: 'text'; text: string } | { kind: 'move'; move: MoveParts };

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
    const pairs: boolean = pairedWith !== null && /^\s+$/.test(text.slice(pairedWith.end, m.index));
    let move: MoveParts | null = null;
    if (number !== undefined && separator === '.') {
      move = { prefix: `${number}.`, side: 'white', piece: pieceOf(san), san };
    } else if (number !== undefined && separator !== undefined) {
      move = { prefix: `${number}…`, side: 'black', piece: pieceOf(san), san };
    } else if (number === undefined && separator === '…') {
      move = { prefix: `${pairs ? pairedWith!.number : ''}…`, side: 'black', piece: pieceOf(san), san };
    } else if (number === undefined && separator === undefined && pairs) {
      move = { prefix: null, side: 'black', piece: pieceOf(san), san };
    }
    if (!move) continue;
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    out.push({ kind: 'move', move });
    last = m.index + whole.length;
    pairedWith = move.side === 'white' ? { number, end: last } : null;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}
