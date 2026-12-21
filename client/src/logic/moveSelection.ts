/**
 * Click-to-move rules — pure TS, no React, no board library (spec 010).
 *
 * Given the position, the user's colour, the current selection and a clicked
 * square, decides the next selection and whether a move should be submitted.
 * Also gives a square's legal targets for the dots shown while dragging.
 */
import { Chess, type Square } from 'chess.js';
import type { Colour } from './openings';

export type Target = { square: Square; capture: boolean };
export type Selection = { square: Square; targets: Target[] };

export type ClickInput = {
  fen: string;
  userColour: Colour;
  selection: Selection | null;
  /** False when the board takes no moves (no drop handler registered). */
  inputAllowed: boolean;
  clicked: Square;
};

export type ClickResult = {
  selection: Selection | null;
  move?: { from: Square; to: Square };
};

export function clickSquare(input: ClickInput): ClickResult {
  const { fen, selection, clicked } = input;
  if (!canMove(input)) return { selection: null };
  if (selection?.targets.some((t) => t.square === clicked)) {
    return { selection: null, move: { from: selection.square, to: clicked } };
  }
  const piece = new Chess(fen).get(clicked);
  const own = piece !== undefined && piece.color === input.userColour[0];
  if (!own || selection?.square === clicked) return { selection: null };
  return { selection: { square: clicked, targets: targetsFrom(fen, clicked) } };
}

/** True when the board takes moves and the side to move is the user's. */
export function canMove({ fen, userColour, inputAllowed }: Pick<ClickInput, 'fen' | 'userColour' | 'inputAllowed'>): boolean {
  return inputAllowed && new Chess(fen).turn() === userColour[0];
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
