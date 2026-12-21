/**
 * Maps the two annotation layers (tree, assistant), the click-to-move
 * selection and the hover hint onto react-chessboard props.
 * Assistant drawings are semi-transparent and outlined so they read differently
 * from the tree's own arrows/highlights. Selection marks are background images,
 * so they sit on top of a highlight's background colour instead of replacing it.
 * The hover hint is drawn last, on top of everything: a yellow tint on the
 * hovered piece or square, orange arrows for lines and attacks, red for
 * attackers, green for guards and grey for moves.
 */
import type { CSSProperties } from 'react';
import type { Arrow } from 'react-chessboard';
import type { Annotation, AnnotationColour } from '../logic/annotations';
import type { HintArrowKind, HoverHint } from '../logic/hoverHints';
import type { Selection } from '../logic/moveSelection';

const TREE_COLOURS: Record<AnnotationColour, string> = {
  green: 'rgb(21, 128, 61)',
  red: 'rgb(200, 30, 30)',
  blue: 'rgb(37, 99, 235)',
};

const TREE_HIGHLIGHTS: Record<AnnotationColour, string> = {
  green: 'rgba(21, 128, 61, 0.45)',
  red: 'rgba(200, 30, 30, 0.45)',
  blue: 'rgba(37, 99, 235, 0.45)',
};

const ASSISTANT_COLOURS: Record<AnnotationColour, string> = {
  green: 'rgba(34, 197, 94, 0.55)',
  red: 'rgba(239, 68, 68, 0.55)',
  blue: 'rgba(59, 130, 246, 0.55)',
};

const HOVER_COLOURS: Record<HintArrowKind, string> = {
  move: 'rgba(120, 120, 120, 0.5)',
  line: 'rgba(249, 115, 22, 0.85)',
  attack: 'rgba(234, 88, 12, 0.9)',
  attacker: 'rgba(220, 38, 38, 0.9)',
  guard: 'rgba(22, 163, 74, 0.85)',
};
const HOVER_TINT = 'linear-gradient(rgba(250, 204, 21, 0.6), rgba(250, 204, 21, 0.6))';

const SELECTED_TINT = 'linear-gradient(rgba(255, 235, 59, 0.5), rgba(255, 235, 59, 0.5))';
const TARGET_DOT = 'radial-gradient(circle, rgba(20, 30, 20, 0.3) 22%, transparent 24%)';
const CAPTURE_RING = 'radial-gradient(circle, transparent 78%, rgba(20, 30, 20, 0.3) 80%)';

export type BoardDecorations = {
  arrows: Arrow[];
  squareStyles: Record<string, CSSProperties>;
};

export function toBoardDecorations(
  tree: Annotation,
  assistant: Annotation,
  selection: Selection | null = null,
  hover: HoverHint | null = null,
): BoardDecorations {
  const arrows: Arrow[] = [
    ...(tree.arrows ?? []).map((a) => ({
      startSquare: a.from,
      endSquare: a.to,
      color: TREE_COLOURS[a.color],
    })),
    ...(assistant.arrows ?? []).map((a) => ({
      startSquare: a.from,
      endSquare: a.to,
      color: ASSISTANT_COLOURS[a.color],
    })),
  ];

  const squareStyles: Record<string, CSSProperties> = {};
  for (const h of tree.highlights ?? []) {
    squareStyles[h.square] = { backgroundColor: TREE_HIGHLIGHTS[h.color] };
  }
  for (const h of assistant.highlights ?? []) {
    squareStyles[h.square] = {
      ...squareStyles[h.square],
      boxShadow: `inset 0 0 0 4px ${ASSISTANT_COLOURS[h.color]}`,
    };
  }

  if (selection) {
    const mark = (square: string, backgroundImage: string) => {
      squareStyles[square] = { ...squareStyles[square], backgroundImage };
    };
    mark(selection.square, SELECTED_TINT);
    for (const t of selection.targets) mark(t.square, t.capture ? CAPTURE_RING : TARGET_DOT);
  }

  if (hover) {
    for (const a of hover.arrows) arrows.push({ startSquare: a.from, endSquare: a.to, color: HOVER_COLOURS[a.kind] });
    for (const square of hover.highlights) {
      const below = squareStyles[square]?.backgroundImage;
      squareStyles[square] = {
        ...squareStyles[square],
        backgroundImage: typeof below === 'string' ? `${HOVER_TINT}, ${below}` : HOVER_TINT,
      };
    }
  }

  return { arrows, squareStyles };
}
