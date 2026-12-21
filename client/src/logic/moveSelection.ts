/**
 * Click-to-move and drag rules — pure TS, no React, no board library (spec 010).
 *
 * Given the position, the user's colour, the current selection and what the
 * pointer did, decides the next selection and whether a move should be
 * submitted. A press on a piece can be both a drag (start + drop on the same
 * square) and a click: the drop settles the press, and the click that follows
 * straight after is the same press, so it changes nothing.
 */
import { Chess, type Square } from 'chess.js';
import type { Colour } from './openings';

export type Target = { square: Square; capture: boolean };
export type Selection = { square: Square; targets: Target[] };
export type Move = { from: Square; to: Square };

/** Whether the board takes the user's moves in this position. */
export type Turn = {
  fen: string;
  userColour: Colour;
  /** False when the board takes no moves (e.g. the computer is replying). */
  inputAllowed: boolean;
};

/** A press that a drop resolved on its own square, and when. */
export type SettledPress = { square: Square; at: number };

/** How long after a settling drop the browser's click still belongs to that press. */
export const CLICK_AFTER_DROP_MS = 500;

export type ClickInput = Turn & {
  selection: Selection | null;
  clicked: Square;
  /** The last press a drop settled, if any. */
  settled?: SettledPress | null;
  /** Time of the click, in the same clock as `settled.at`. */
  now?: number;
};

export type ClickResult = {
  selection: Selection | null;
  move?: Move;
};

export function clickSquare(input: ClickInput): ClickResult {
  const { fen, userColour, selection, clicked, settled, now } = input;
  if (!canMove(input)) return { selection: null };
  if (settled && settled.square === clicked && now !== undefined && now - settled.at < CLICK_AFTER_DROP_MS) {
    return { selection };
  }
  if (selection?.targets.some((t) => t.square === clicked)) {
    return { selection: null, move: { from: selection.square, to: clicked } };
  }
  if (!isOwnPiece(fen, userColour, clicked) || selection?.square === clicked) return { selection: null };
  return { selection: select(fen, clicked) };
}

/** A press that started a drag: the square, and whether its piece was already selected. */
export type Press = { square: Square; wasSelected: boolean };

/** Drag start: selects the pressed piece (showing its targets) when the user may move it. */
export function startDrag(input: Turn & { selection: Selection | null; square: Square }): {
  selection: Selection | null;
  press: Press | null;
} {
  const { fen, userColour, selection, square } = input;
  if (!canMove(input) || !isOwnPiece(fen, userColour, square)) return { selection: null, press: null };
  return { selection: select(fen, square), press: { square, wasSelected: selection?.square === square } };
}

/**
 * Drop: on another square submits the move; off the board clears the selection;
 * back on its own square settles the press like a click (an already-selected
 * piece is deselected, a newly pressed one stays selected).
 */
export function endDrag(input: Turn & {
  press: Press | null;
  selection: Selection | null;
  target: Square | null;
  now: number;
}): { selection: Selection | null; move?: Move; settled?: SettledPress } {
  const { press, selection, target, now } = input;
  if (!press || !target || !canMove(input)) return { selection: null };
  if (target !== press.square) return { selection: null, move: { from: press.square, to: target } };
  return { selection: press.wasSelected ? null : selection, settled: { square: target, at: now } };
}

/** True when the board takes moves and the side to move is the user's. */
export function canMove({ fen, userColour, inputAllowed }: Turn): boolean {
  return inputAllowed && new Chess(fen).turn() === userColour[0];
}

/** True when `square` holds one of the user's pieces. */
export function isOwnPiece(fen: string, userColour: Colour, square: Square): boolean {
  return new Chess(fen).get(square)?.color === userColour[0];
}

/** react-chessboard's piece code (e.g. `wN`) for the piece on `square`; '' when empty. */
export function pieceTypeAt(fen: string, square: Square): string {
  const p = new Chess(fen).get(square);
  return p ? `${p.color}${p.type.toUpperCase()}` : '';
}

/** Legal destinations of the piece on `square`, one per square (promotions collapse). */
export function targetsFrom(fen: string, square: Square): Target[] {
  const chess = new Chess(fen);
  const targets: Target[] = [];
  for (const m of chess.moves({ square, verbose: true })) {
    if (targets.some((t) => t.square === m.to)) continue;
    targets.push({ square: m.to, capture: m.captured !== undefined });
  }
  return targets;
}

function select(fen: string, square: Square): Selection {
  return { square, targets: targetsFrom(fen, square) };
}
