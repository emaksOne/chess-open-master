/**
 * Rendering layer for notation: draws moves as [number][piece icon][SAN] using
 * the same piece set as the board (react-chessboard's default pieces, whose
 * white pieces are outlined so they read on light backgrounds).
 */
import { Children, type ReactNode } from 'react';
import { defaultPieces } from 'react-chessboard';
import {
  describeMove,
  mentionColour,
  tokenizeText,
  type MentionContext,
  type MoveParts,
  type Piece,
} from '../logic/notation';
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

type RichTextProps = {
  text: string;
  /** The position (and line) the text belongs to: gives piece mentions their colour. */
  context?: MentionContext;
};

/**
 * Free text (explanations, line names, goals) with its numbered moves drawn as
 * moves and its piece-on-square mentions ("e4-pawn") given a piece icon. A
 * mention whose colour `context` cannot tell stays plain text.
 */
export function RichText({ text, context = {} }: RichTextProps) {
  return (
    <>
      {tokenizeText(text).map((segment, i) => {
        if (segment.kind === 'move') return <MoveText key={i} move={segment.move} />;
        if (segment.kind === 'text') return segment.text;
        const side = mentionColour(segment, context);
        if (!side) return segment.text;
        return (
          <span key={i} className="notation-piece">
            <PieceIcon side={side} piece={segment.piece} />
            {segment.text}
          </span>
        );
      })}
    </>
  );
}

/** `children` with every plain string drawn as `RichText`; elements (e.g. `<code>`) are left as they are. */
export function RichChildren({ children, context }: { children?: ReactNode; context?: MentionContext }) {
  return (
    <>
      {Children.map(children, (child) => (typeof child === 'string' ? <RichText text={child} context={context} /> : child))}
    </>
  );
}
