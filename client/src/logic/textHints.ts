/**
 * Text hints: a text's segments (`tokenizeText`), each with what hovering it
 * shows on the board (`hoverHint` / `moveHints`) and, for a piece, its colour.
 * Pure: the bridge between notation and hover hints that `RichText` draws.
 */
import { hoverHint, moveHints, type HintPosition, type HoverHint, type MoveRef } from './hoverHints';
import { resolveMention, tokenizeText, type MentionContext, type Piece, type PieceMention, type TextSegment } from './notation';
import type { Colour } from './openings';

export type HintedSegment =
  | Extract<TextSegment, { kind: 'text' }>
  | (Exclude<TextSegment, { kind: 'text' | 'piece' }> & { hint: HoverHint | null })
  /** `side`: the piece's colour, or `null` when the text does not tell whose piece it is. */
  | (Extract<TextSegment, { kind: 'piece' }> & { side: Colour | null; hint: HoverHint | null });

/**
 * The segments of `text` with their hints. `context` is the position the text
 * belongs to (it colours the pieces); `position` is the board position, given
 * only when the text describes it: without it there are no hints.
 */
export function hintSegments(text: string, context: MentionContext, position: HintPosition | null): HintedSegment[] {
  const live: HintPosition | null = position && { ...position, student: context.student };
  const segments = tokenizeText(text);
  const moveSegments = segments.filter((s) => s.kind === 'move' || s.kind === 'san');
  const moves = live ? moveHints(moveSegments.map(moveRef), live) : [];
  const lastMove = live?.lastMove;
  const mentionContext: MentionContext = {
    ...context,
    lastMove: lastMove && { ...lastMove, captured: lastMove.captured as Piece | undefined },
  };
  const hintFor = (target: Parameters<typeof hoverHint>[0]) => (live ? hoverHint(target, live) : null);

  return segments.map((segment): HintedSegment => {
    switch (segment.kind) {
      case 'text':
        return segment;
      case 'move':
      case 'san':
        return { ...segment, hint: moves[moveSegments.indexOf(segment)] ?? null };
      case 'piece': {
        const resolved = resolveMention(segment, mentionContext);
        // A piece on a square the text names, whose colour it cannot tell ("a pawn on d4"): still that square.
        const unresolvedSquare = !resolved && segment.square ? hintFor({ kind: 'square', square: segment.square }) : null;
        const hint = resolved && live ? pieceHint(segment, resolved, live) : unresolvedSquare;
        return { ...segment, side: resolved?.side ?? null, hint };
      }
      case 'square':
        return { ...segment, hint: hintFor({ kind: 'square', square: segment.square }) };
      case 'line':
        return { ...segment, hint: hintFor({ kind: 'line', from: segment.from, to: segment.to }) };
      case 'file':
        return { ...segment, hint: hintFor({ kind: 'file', file: segment.file }) };
      case 'area':
        return { ...segment, hint: hintFor({ kind: 'area', squares: segment.squares }) };
    }
  });
}

/**
 * A resolved piece mention's hint: the piece where it stands; the move it just
 * made, if the text names the square it left ("the b8-knight" after …Nc6); or,
 * when it is not there (captured, gone, still to come), its square.
 */
function pieceHint(
  mention: PieceMention,
  { square, captured }: NonNullable<ReturnType<typeof resolveMention>>,
  live: HintPosition,
): HoverHint | null {
  if (!captured) {
    const onSquare = hoverHint({ kind: 'piece', square, piece: mention.piece }, live);
    if (onSquare) return onSquare;
    if (live.lastMove?.from === square) return moveHints([{ san: live.lastMove.san }], live)[0];
  }
  return hoverHint({ kind: 'square', square }, live);
}

/** A move segment as `moveHints` takes it: a numbered move keeps its number and side. */
function moveRef(segment: Extract<TextSegment, { kind: 'move' | 'san' }>): MoveRef {
  if (segment.kind === 'san') return { san: segment.san };
  const { prefix, side, san } = segment.move;
  const number = prefix ? Number.parseInt(prefix, 10) : NaN;
  return { san, side, number: Number.isNaN(number) ? undefined : number };
}
