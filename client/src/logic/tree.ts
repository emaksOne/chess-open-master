/**
 * Repertoire tree types and queries — pure TS, no React or network.
 *
 * A node is addressed by a `NodePath`: the child index taken at each ply from
 * the tree root (`[]` = start position, `[0]` = first root move, ...).
 * Index 0 is always the main continuation.
 */
import { Chess } from 'chess.js';
import type { Annotation } from './annotations';
import type { Colour, OpeningId, Role } from './openings';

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
  /** The user's colour for this (Opening, Role). */
  colour: Colour;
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
  if (!line) throw new Error(`Unknown line "${lineId}" in ${tree.opening}:${tree.role}`);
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
  const game = new Chess();
  const moveHistory: string[] = [];
  let nodes = tree.root;
  let node: TreeNode | null = null;
  for (const [ply, i] of path.entries()) {
    node = nodes[i];
    if (!node) throw new Error(`Invalid path [${path.join(',')}]: no child ${i} at ply ${ply}`);
    try {
      moveHistory.push(game.move(node.san).san);
    } catch {
      throw new Error(
        `Illegal move ${formatMove(ply, node.san)} in ${tree.opening}:${tree.role} after [${moveHistory.join(' ')}]`,
      );
    }
    nodes = node.children;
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
  const number = Math.floor(ply / 2) + 1;
  return ply % 2 === 0 ? `${number}.${san}` : `${number}…${san}`;
}
