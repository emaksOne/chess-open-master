/**
 * Maps the two annotation layers (tree, assistant) onto react-chessboard props.
 * Assistant drawings are semi-transparent and outlined so they read differently
 * from the tree's own arrows/highlights.
 */
import type { CSSProperties } from 'react';
import type { Arrow } from 'react-chessboard';
import type { Annotation, AnnotationColour } from '../logic/annotations';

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

export type BoardDecorations = {
  arrows: Arrow[];
  squareStyles: Record<string, CSSProperties>;
};

export function toBoardDecorations(tree: Annotation, assistant: Annotation): BoardDecorations {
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

  return { arrows, squareStyles };
}
