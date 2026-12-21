/**
 * Repertoire tree types and queries — pure TS, no React or network.
 *
 * A node is addressed by a `NodePath`: the child index taken at each ply from
 * the tree root (`[]` = start position, `[0]` = first root move, ...).
 * Index 0 is always the main continuation.
 */
import { Chess } from 'chess.js';
import type { Annotation } from './annotations';
import { moveNumber, movePrefix, sideOf } from './notation';
import { selectionKey, type OpeningId, type Role } from './openings';

export type Label = 'good' | 'alternative' | 'mistake' | 'punish' | 'neutral';
export type GoalKind = 'mate' | 'win-queen' | 'win-rook' | 'win-material' | 'better-position' | 'good-position';
export type Goal = { kind: GoalKind; summary: string };

export type TreeNode = {
  san: string;
  label: Label;
  /** Why this piece moves; the idea and the threat. */
  explanation: string;
  annotation?: Annotation;
  /** First child = main continuation. */
  children: TreeNode[];
  /** On leaves: what the line was building toward. */
  goal?: Goal;
  /** On the first node of a named branch. */
  lineName?: string;
};

export type RepertoireTree = {
  opening: OpeningId;
  role: Role;
  /** Shown at the start position. */
  intro?: string;
  /** Name of the all-first-children line. Defaults to "Main line". */
  mainLineName?: string;
  root: TreeNode[];
};

export type NodePath = readonly number[];

export type Line = {
  /** Stable within a tree: slug of the name (deduplicated with -2, -3...). */
  id: string;
  name: string;
  /** Child indices from the root to the leaf. */
  path: number[];
  /** SAN moves from the start position to the leaf. */
  moves: string[];
  goal?: Goal;
};

function slug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Every root-to-leaf Line, in tree order (main line first). */
export function listLines(tree: RepertoireTree): Line[] {
  const lines: Line[] = [];
  const used = new Map<string, number>();
  const mainName = tree.mainLineName ?? 'Main line';

  const walk = (nodes: TreeNode[], path: number[], moves: string[], name: string) => {
    nodes.forEach((node, i) => {
      const nextPath = [...path, i];
      const nextMoves = [...moves, node.san];
      const nextName = node.lineName ?? name;
      if (node.children.length > 0) {
        walk(node.children, nextPath, nextMoves, nextName);
        return;
      }
      const base = slug(nextName) || 'line';
      const count = (used.get(base) ?? 0) + 1;
      used.set(base, count);
      lines.push({
        id: count === 1 ? base : `${base}-${count}`,
        name: count === 1 ? nextName : `${nextName} (${count})`,
        path: nextPath,
        moves: nextMoves,
        goal: node.goal,
      });
    });
  };
  walk(tree.root, [], [], mainName);
  return lines;
}

/** The Line with this id. Throws if the tree has no such line. */
export function findLine(tree: RepertoireTree, lineId: string): Line {
  const line = listLines(tree).find((l) => l.id === lineId);
  if (!line) throw new Error(`Unknown line "${lineId}" in ${selectionKey(tree.opening, tree.role)}`);
  return line;
}

/** What the board and explanation area show at a node. */
export type ResolvedPosition = {
  path: number[];
  fen: string;
  /** SAN moves from the start position to this node. */
  moveHistory: string[];
  /** `null` at the start position. */
  node: TreeNode | null;
  explanation: string;
  label?: Label;
  annotation: Annotation;
  goal?: Goal;
};

/** The node at `path`, or `null` for the start position. Throws if the path leaves the tree. */
export function nodeAt(tree: RepertoireTree, path: NodePath): TreeNode | null {
  let nodes = tree.root;
  let node: TreeNode | null = null;
  for (const [ply, i] of path.entries()) {
    node = nodes[i];
    if (!node) throw new Error(`Invalid path [${path.join(',')}]: no child ${i} at ply ${ply}`);
    nodes = node.children;
  }
  return node;
}

/** The nodes reachable in one move from `path` (main continuation first). */
export function childrenAt(tree: RepertoireTree, path: NodePath): TreeNode[] {
  return nodeAt(tree, path)?.children ?? tree.root;
}

/** Replays `path` with chess.js. Throws (naming the move) on an illegal move. */
export function resolvePath(tree: RepertoireTree, path: NodePath): ResolvedPosition {
  const node = nodeAt(tree, path);
  const game = new Chess();
  const moveHistory: string[] = [];
  for (const ply of path.keys()) {
    const { san } = nodeAt(tree, path.slice(0, ply + 1))!;
    try {
      moveHistory.push(game.move(san).san);
    } catch {
      throw new Error(
        `Illegal move ${formatMove(ply, san)} in ${selectionKey(tree.opening, tree.role)} after [${moveHistory.join(' ')}]`,
      );
    }
  }
  return {
    path: [...path],
    fen: game.fen(),
    moveHistory,
    node,
    explanation: node ? node.explanation : (tree.intro ?? ''),
    label: node?.label,
    annotation: node?.annotation ?? {},
    goal: node?.goal,
  };
}

/** "1.e4" for White's moves, "1…e5" for Black's. `ply` is 0-based from the start position. */
export function formatMove(ply: number, san: string): string {
  return `${movePrefix(moveNumber(ply), sideOf(ply))}${san}`;
}

/** True when both paths address the same node. */
export function samePath(a: NodePath, b: NodePath): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** Some move on the line to `path` is a mistake or its punishment. */
export function lineHasTrap(tree: RepertoireTree, path: NodePath): boolean {
  let nodes = tree.root;
  for (const i of path) {
    const node = nodes[i];
    if (!node) return false;
    if (node.label === 'mistake' || node.label === 'punish') return true;
    nodes = node.children;
  }
  return false;
}

/** One move in a line's table. */
export type LineCell = {
  san: string;
  label: Label;
  path: number[];
  /** Played before the line splits from its parent line. */
  shared: boolean;
  /** The navigator's current node. */
  current: boolean;
};

/** A table row: move number with White's and Black's move (either may be empty). */
export type LineRow = { number: number; white?: LineCell; black?: LineCell };

/** A Line laid out as a move table from move 1. */
export type LineView = {
  rows: LineRow[];
  /** Ply index of the line's first own move; `null` for the main line. */
  splitPly: number | null;
  /** Index of the row the "branches from" marker sits above; `null` for the main line. */
  splitRow: number | null;
  /** The line this one branches from; `null` for the main line. */
  parent: { id: string; name: string } | null;
  /** Some move on the line is a mistake or its punishment. */
  hasTrap: boolean;
};

/** The table view of a Line, marking moves shared with its parent line and the node at `currentPath`. */
export function lineView(tree: RepertoireTree, lineId: string, currentPath: NodePath): LineView {
  const lines = listLines(tree);
  const line = lines.find((l) => l.id === lineId) ?? findLine(tree, lineId);
  // The deepest ply where the line leaves the main continuation.
  let splitPly: number | null = null;
  for (const [ply, i] of line.path.entries()) if (i !== 0) splitPly = ply;
  let parent: LineView['parent'] = null;
  if (splitPly !== null) {
    const parentLeaf = [...line.path.slice(0, splitPly), 0];
    while (childrenAt(tree, parentLeaf).length > 0) parentLeaf.push(0);
    const found = lines.find((l) => samePath(l.path, parentLeaf));
    if (found) parent = { id: found.id, name: found.name };
  }

  const rows: LineRow[] = [];
  let splitRow: number | null = null;
  line.path.forEach((_, ply) => {
    const path = line.path.slice(0, ply + 1);
    const node = nodeAt(tree, path)!;
    const cell: LineCell = {
      san: node.san,
      label: node.label,
      path,
      shared: splitPly !== null && ply < splitPly,
      current: samePath(path, currentPath),
    };
    const number = moveNumber(ply);
    const white = sideOf(ply) === 'white';
    if (ply === splitPly) {
      // The split marker sits above the line's first own move, on a row of its own.
      rows.push(white ? { number, white: cell } : { number, black: cell });
      splitRow = rows.length - 1;
    } else if (white) rows.push({ number, white: cell });
    else rows[rows.length - 1].black = cell;
  });
  return { rows, splitPly, splitRow, parent, hasTrap: lineHasTrap(tree, line.path) };
}
