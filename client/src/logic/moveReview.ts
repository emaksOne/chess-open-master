/**
 * Training move review: which played move the board shows. Reviewing never
 * touches the drill itself. A view is `LIVE` (follow the latest move) or an
 * earlier move; it remembers how many moves were played when it was taken, so
 * a new move (computer reply, restart) returns it to live without extra calls.
 */
export type ReviewView = null | { readonly index: number; readonly count: number };

export const LIVE = null;

/** The played move shown on the board, or null before any move is played. */
export function shownIndex(view: ReviewView, count: number): number | null {
  if (count === 0) return null;
  return normalise(view, count)?.index ?? count - 1;
}

/** The view showing played move `index` of `count`; the latest move is `LIVE`. */
export function jumpTo(index: number, count: number): ReviewView {
  return index >= count - 1 ? LIVE : { index: Math.max(0, index), count };
}

export function canStepBack(view: ReviewView, count: number): boolean {
  const shown = shownIndex(view, count);
  return shown !== null && shown > 0;
}

export function stepBack(view: ReviewView, count: number): ReviewView {
  const shown = shownIndex(view, count);
  return shown === null ? LIVE : jumpTo(shown - 1, count);
}

export function canStepForward(view: ReviewView, count: number): boolean {
  return normalise(view, count) !== LIVE;
}

export function stepForward(view: ReviewView, count: number): ReviewView {
  const v = normalise(view, count);
  return v === LIVE ? LIVE : jumpTo(v.index + 1, count);
}

/** A view taken before the move list changed counts as live. */
function normalise(view: ReviewView, count: number): ReviewView {
  return view === LIVE || view.count !== count ? LIVE : jumpTo(view.index, count);
}
