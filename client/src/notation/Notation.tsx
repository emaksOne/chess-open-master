/**
 * Rendering layer for notation: draws moves as [number][piece icon][SAN] using
 * the same piece set as the board (react-chessboard's default pieces, whose
 * white pieces are outlined so they read on light backgrounds).
 */
import { defaultPieces } from 'react-chessboard';
import { describeMove, tokenizeText, type MoveParts, type Piece } from '../logic/notation';
import type { Colour } from '../logic/openings';
import type { Label } from '../logic/tree';

const PIECE_NAMES: Record<Piece, string> = {
  K: 'king',
  Q: 'queen',
  R: 'rook',
  B: 'bishop',
  N: 'knight',
  P: 'pawn',
};

/** A text-sized icon of a piece in its colour. */
export function PieceIcon({ side, piece }: { side: Colour; piece: Piece }) {
  const render = defaultPieces[`${side === 'white' ? 'w' : 'b'}${piece}`];
  return (
    <span className="piece-icon" role="img" aria-label={`${side} ${PIECE_NAMES[piece]}`}>
      {render?.()}
    </span>
  );
}

type MoveTextProps = {
  /** Move parts from `describeMove` / `tokenizeText`. */
  move: MoveParts;
  /** Good/mistake/punish colour, applied to the SAN text. */
  label?: Label;
};

/** One move as [number][icon][SAN]; the `label-*` colour class sits on the SAN. */
export function MoveText({ move, label }: MoveTextProps) {
  return (
    <span className="notation-move">
      {move.prefix && <span className="move-number">{move.prefix}</span>}
      <PieceIcon side={move.side} piece={move.piece} />
      <span className={label ? `san label-${label}` : 'san'}>{move.san}</span>
    </span>
  );
}

/** Shorthand for `<MoveText move={describeMove(ply, san, { numbered })} />`. */
export function PlyMove({ ply, san, label, numbered = true }: { ply: number; san: string; label?: Label; numbered?: boolean }) {
  return <MoveText move={describeMove(ply, san, { numbered })} label={label} />;
}

/** Free text (explanations, line names, goals) with its numbered moves drawn as moves. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {tokenizeText(text).map((segment, i) =>
        segment.kind === 'move' ? <MoveText key={i} move={segment.move} /> : segment.text,
      )}
    </>
  );
}
