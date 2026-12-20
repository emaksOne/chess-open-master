/**
 * Learning navigator — an immutable cursor over a Repertoire tree. Pure TS.
 *
 * Every operation returns a new navigator (safe to keep in React state).
 * The navigator remembers a `trail`: the path most recently walked or the
 * line it was opened on. Stepping forward without choosing a branch follows
 * the trail while the cursor is on it, otherwise the main continuation.
 */
import {
  childrenAt,
  findLine,
  listLines,
  resolvePath,
  type Label,
  type NodePath,
  type RepertoireTree,
  type ResolvedPosition,
} from './tree';

export type Branch = {
  /** Child index to pass to `next(branchIndex)`. */
  index: number;
  san: string;
  label: Label;
  lineName?: string;
};

export type LearningNavigator = {
  readonly tree: RepertoireTree;
  /** Current node path (`[]` = start position). */
  readonly path: number[];
  /** Path `next()` / `toEnd()` follow while the cursor is a prefix of it. */
  readonly trail: number[];
  readonly position: ResolvedPosition;
  /** Moves available from the current position (main continuation first). */
  readonly branches: Branch[];
  /** The branch `next()` takes with no argument; `null` at a leaf. */
  readonly defaultBranch: number | null;
  /** The Line the cursor is on: the trail, continued by main moves to a leaf. */
  readonly lineId: string;
  readonly canPrev: boolean;
  readonly canNext: boolean;
  next(branchIndex?: number): LearningNavigator;
  prev(): LearningNavigator;
  toStart(): LearningNavigator;
  toEnd(): LearningNavigator;
  jumpTo(path: NodePath): LearningNavigator;
  /** Back to the start position, with the line as the trail ("Open in Learning"). */
  jumpToLine(lineId: string): LearningNavigator;
};

function isPrefix(prefix: readonly number[], of: readonly number[]): boolean {
  return prefix.length <= of.length && prefix.every((v, i) => of[i] === v);
}

export function createNavigator(tree: RepertoireTree, opts: { lineId?: string } = {}): LearningNavigator {
  return build(tree, [], opts.lineId ? findLine(tree, opts.lineId).path : []);
}

/** The trail extended by main continuations down to a leaf. */
function leafOf(tree: RepertoireTree, trail: number[]): number[] {
  const path = [...trail];
  while (childrenAt(tree, path).length > 0) path.push(0);
  return path;
}

function build(tree: RepertoireTree, path: number[], trail: number[]): LearningNavigator {
  const position = resolvePath(tree, path);
  const branches: Branch[] = childrenAt(tree, path).map((n, index) => ({
    index,
    san: n.san,
    label: n.label,
    lineName: n.lineName,
  }));
  const defaultBranch =
    branches.length === 0 ? null : isPrefix(path, trail) && trail.length > path.length ? trail[path.length] : 0;

  const leaf = leafOf(tree, isPrefix(path, trail) ? trail : path);
  const lineId = listLines(tree).find((l) => isPrefix(l.path, leaf) && isPrefix(leaf, l.path))?.id ?? '';

  const nav: LearningNavigator = {
    tree,
    lineId,
    path,
    trail,
    position,
    branches,
    defaultBranch,
    canPrev: path.length > 0,
    canNext: branches.length > 0,
    next(branchIndex) {
      const i = branchIndex ?? defaultBranch;
      if (i === null || !branches[i]) return nav;
      const nextPath = [...path, i];
      return build(tree, nextPath, isPrefix(nextPath, trail) ? trail : nextPath);
    },
    prev() {
      return path.length === 0 ? nav : build(tree, path.slice(0, -1), trail);
    },
    toStart() {
      return build(tree, [], trail);
    },
    toEnd() {
      let cur: LearningNavigator = nav;
      while (cur.canNext) cur = cur.next();
      return cur;
    },
    jumpTo(target) {
      const p = [...target];
      return build(tree, p, isPrefix(p, trail) ? trail : p);
    },
    jumpToLine(id) {
      return build(tree, [], findLine(tree, id).path);
    },
  };
  return nav;
}
