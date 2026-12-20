import type { Square } from 'chess.js';

export type { Square };

export type AnnotationColour = 'green' | 'red' | 'blue';

/** Arrows/highlights drawn on the board. Sources are the tree and the assistant. */
export type Annotation = {
  arrows?: { from: Square; to: Square; color: AnnotationColour }[];
  highlights?: { square: Square; color: AnnotationColour }[];
};
