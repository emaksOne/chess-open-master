/**
 * Rendering layer for notation: draws moves as [number][piece icon][SAN] using
 * the same piece set as the board (react-chessboard's default pieces, whose
 * white pieces are outlined so they read on light backgrounds).
 */
import { Children, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { defaultPieces } from 'react-chessboard';
import { useHoverHints, type HoverHintApi } from '../board/BoardProvider';
import { hoverHint, type HoverHint } from '../logic/hoverHints';
import {
  describeMove,
  resolveMention,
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
  /**
   * Opt in to hover hints: hovering (or focusing) a piece or move shows it on
   * the board. Only takes effect while `context.fen` is the board position, so
   * pass it only for text about the position on the board right now.
   */
  interactive?: boolean;
};

/**
 * Free text (explanations, line names, goals) with its numbered moves drawn as
 * moves and its piece mentions ("e4-pawn", "the knight") given a piece icon. A
 * mention whose piece `context` cannot tell stays plain text. With
 * `interactive`, pieces and moves that have something to show on the board are
 * marked and show it on hover or focus.
 */
export function RichText({ text, context = {}, interactive = false }: RichTextProps) {
  const hints = useHoverHints();
  const live = interactive && hints !== null && context.fen === hints.hintPosition.fen ? hints : null;
  const position = live?.hintPosition;
  const { fen, finalFen, student } = context;
  const segments = useMemo(() => {
    const mentionContext: MentionContext = { fen, finalFen, student, lastMove: position?.lastMove };
    return tokenizeText(text).map((segment) => {
      if (segment.kind === 'text') return segment;
      if (segment.kind === 'move') {
        const { move } = segment;
        const number = move.prefix ? Number.parseInt(move.prefix, 10) : NaN;
        const hint = position
          ? hoverHint({ kind: 'move', san: move.san, side: move.side, number: Number.isNaN(number) ? undefined : number }, position)
          : null;
        return { ...segment, hint };
      }
      const resolved = resolveMention(segment, mentionContext);
      const hint =
        resolved && position ? hoverHint({ kind: 'piece', square: resolved.square, piece: segment.piece }, position) : null;
      return { ...segment, side: resolved?.side ?? null, hint };
    });
  }, [text, fen, finalFen, student, position]);

  return (
    <>
      {segments.map((segment, i) => {
        if (segment.kind === 'text') return segment.text;
        if (segment.kind === 'move') {
          return (
            <HoverHintSpan key={i} hint={segment.hint} hints={live}>
              <MoveText move={segment.move} />
            </HoverHintSpan>
          );
        }
        if (!segment.side) return segment.text;
        return (
          <HoverHintSpan key={i} hint={segment.hint} hints={live}>
            <span className="notation-piece">
              <PieceIcon side={segment.side} piece={segment.piece} />
              {segment.text}
            </span>
          </HoverHintSpan>
        );
      })}
    </>
  );
}

/** Wraps `children` so hovering or focusing them shows `hint` on the board; without a hint, leaves them as they are. */
function HoverHintSpan({ hint, hints, children }: { hint: HoverHint | null; hints: HoverHintApi | null; children: ReactNode }) {
  const shown = useRef(false);
  const clearRef = useRef(hints?.clearHoverAnnotation);
  clearRef.current = hints?.clearHoverAnnotation;
  // Text that disappears while hovered gets no mouseleave: clear its hint on unmount.
  useEffect(
    () => () => {
      if (shown.current) clearRef.current?.();
    },
    [],
  );
  if (!hint || !hints) return <>{children}</>;
  const show = () => {
    shown.current = true;
    hints.setHoverAnnotation(hint);
  };
  const hide = () => {
    shown.current = false;
    hints.clearHoverAnnotation();
  };
  return (
    <span className="hint-target" tabIndex={0} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
    </span>
  );
}

/** `children` with every plain string drawn as `RichText`; elements (e.g. `<code>`) are left as they are. */
export function RichChildren({
  children,
  context,
  interactive,
}: {
  children?: ReactNode;
  context?: MentionContext;
  interactive?: boolean;
}) {
  return (
    <>
      {Children.map(children, (child) =>
        typeof child === 'string' ? <RichText text={child} context={context} interactive={interactive} /> : child,
      )}
    </>
  );
}
