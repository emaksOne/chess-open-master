/**
 * Maps the two annotation layers (tree, assistant) and the click-to-move
 * selection onto react-chessboard props.
 * Assistant drawings are semi-transparent and outlined so they read differently
 * from the tree's own arrows/highlights. Selection marks are background images,
 * so they sit on top of a highlight's background colour instead of replacing it.
 */
import type { CSSProperties } from 'react';
import type { Arrow } from 'react-chessboard';
import type { Annotation, AnnotationColour } from '../logic/annotations';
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

  return { arrows, squareStyles };
}
