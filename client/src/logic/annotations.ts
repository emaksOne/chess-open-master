import type { Square } from 'chess.js';

export type { Square };

export const ANNOTATION_COLOURS = ['green', 'red', 'blue'] as const;
export type AnnotationColour = (typeof ANNOTATION_COLOURS)[number];

/** Arrows/highlights drawn on the board. Sources are the tree and the assistant. */
export type Annotation = {
  arrows?: { from: Square; to: Square; color: AnnotationColour }[];
  highlights?: { square: Square; color: AnnotationColour }[];
};
