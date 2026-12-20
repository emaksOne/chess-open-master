/**
 * Drill session — one Training run over one Line. Pure TS, immutable:
 * every operation returns a new session (safe to keep in React state).
 *
 * The user plays their colour's moves; the computer plays the other side
 * following the Line. Book acceptance: the line's own move, or any sibling
 * labelled good / alternative / punish. After an off-line accepted move the
 * drill continues along that node's main continuation (first children).
 */
import { Chess, type Square } from 'chess.js';
import type { Annotation } from './annotations';
import type { Rng } from './rng';
import { childrenAt, findLine, listLines, type Goal, type Label, type Line, type RepertoireTree } from './tree';
import { pickLine, type TreeStats } from './weighting';

export type DrillMove = string | { from: Square; to: Square; promotion?: string };

/** A move made on the board during the drill (by the user or the computer). */
export type PlayedMove = {
  san: string;
  label: Label;
  explanation: string;
  annotation: Annotation;
  /** Position after the move. */
  fen: string;
  moveHistory: string[];
};

export type DrillSession = {
  readonly tree: RepertoireTree;
  /**
   * The Line being drilled (stats and "Open in Learning" use it): the picked one, or — once an
   * accepted move leaves it — the drillable line actually followed.
   */
  readonly line: Line;
  /** Node path actually played (a prefix of `line.path` unless no drillable line passes through it). */
  readonly path: number[];
  readonly fen: string;
  readonly moveHistory: string[];
  /** Moves the computer played before the user's first move (user is Black). */
  readonly openingMoves: PlayedMove[];
  /** Rejected moves in the whole drill. */
  readonly mistakes: number;
  /** Rejected moves at the current position. */
  readonly failures: number;
  readonly finished: boolean;
};

export type HintLevel = 0 | 1 | 2;

export type SubmitResult =
  | { kind: 'accepted'; session: DrillSession; move: PlayedMove; reply?: PlayedMove }
  | {
      kind: 'goalReached';
      session: DrillSession;
      move: PlayedMove;
      reply?: PlayedMove;
      goal?: Goal;
      summary: string;
      mistakes: number;
    }
  | {
      kind: 'rejected';
      session: DrillSession;
      reason: string;
      hintLevel: HintLevel;
      /** From-square of the expected move, once hintLevel ≥ 1. */
      hintSquare?: Square;
    }
  /** Not a legal chess move: snapped back without counting as a mistake. */
  | { kind: 'illegal'; session: DrillSession };

export const GENERIC_REJECTION = 'Not the move for this line — try again.';

const ACCEPTED_LABELS: readonly Label[] = ['good', 'alternative', 'punish'];

function userTurn(tree: RepertoireTree, fen: string): boolean {
  return (new Chess(fen).turn() === 'w') === (tree.colour === 'white');
}

/** Lines worth drilling: those where the user never plays a mistake. */
export function drillableLines(tree: RepertoireTree): Line[] {
  return listLines(tree).filter((line) => {
    let nodes = tree.root;
    return line.path.every((i, ply) => {
      const node = nodes[i];
      nodes = node.children;
      const usersMove = (ply % 2 === 0) === (tree.colour === 'white');
      return !(usersMove && node.label === 'mistake');
    });
  });
}

function isPrefix(prefix: readonly number[], path: readonly number[]): boolean {
  return prefix.length <= path.length && prefix.every((v, i) => path[i] === v);
}

/**
 * The Line the drill is following at `path`: the current one while still on it, else the
 * first drillable line through `path` — tree order puts the main continuation first.
 */
function followedLine(tree: RepertoireTree, line: Line, path: number[]): Line {
  if (isPrefix(path, line.path)) return line;
  return drillableLines(tree).find((l) => isPrefix(path, l.path)) ?? line;
}

/** The child index the drill expects next from `path`: on the line while following it, else main continuation. */
function expectedIndex(session: Pick<DrillSession, 'line' | 'path'>): number {
  const { line, path } = session;
  const onLine = path.every((v, i) => line.path[i] === v);
  return onLine && line.path.length > path.length ? line.path[path.length] : 0;
}

function playNode(tree: RepertoireTree, path: number[], index: number, fen: string, history: string[]): PlayedMove {
  const node = childrenAt(tree, path)[index];
  const game = new Chess(fen);
  const san = game.move(node.san).san;
  return {
    san,
    label: node.label,
    explanation: node.explanation,
    annotation: node.annotation ?? {},
    fen: game.fen(),
    moveHistory: [...history, san],
  };
}

/** Plays computer moves from the session's position until it is the user's turn or the line ends. */
function advanceComputer(session: DrillSession): { session: DrillSession; played: PlayedMove[] } {
  const played: PlayedMove[] = [];
  let s = session;
  while (childrenAt(s.tree, s.path).length > 0 && !userTurn(s.tree, s.fen)) {
    const index = expectedIndex(s);
    const move = playNode(s.tree, s.path, index, s.fen, s.moveHistory);
    played.push(move);
    s = { ...s, path: [...s.path, index], fen: move.fen, moveHistory: move.moveHistory };
  }
  return { session: s, played };
}

export function startDrill(opts: {
  tree: RepertoireTree;
  stats: TreeStats;
  rng: Rng;
  lineId?: string;
}): DrillSession {
  const { tree, stats, rng, lineId } = opts;
  const line = lineId ? findLine(tree, lineId) : pickLine(drillableLines(tree), stats, rng);
  const initial: DrillSession = {
    tree,
    line,
    path: [],
    fen: new Chess().fen(),
    moveHistory: [],
    openingMoves: [],
    mistakes: 0,
    failures: 0,
    finished: false,
  };
  const { session, played } = advanceComputer(initial);
  return { ...session, openingMoves: played };
}

function sanOf(fen: string, move: DrillMove): string | null {
  const game = new Chess(fen);
  try {
    return typeof move === 'string'
      ? game.move(move).san
      : game.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' }).san;
  } catch {
    return null;
  }
}

export function submitMove(session: DrillSession, move: DrillMove): SubmitResult {
  if (session.finished) throw new Error('Drill is finished');
  const san = sanOf(session.fen, move);
  if (san === null) return { kind: 'illegal', session };

  const children = childrenAt(session.tree, session.path);
  const expected = expectedIndex(session);
  const matched = children.findIndex((c) => sanOf(session.fen, c.san) === san);
  const accepted = matched === expected || (matched >= 0 && ACCEPTED_LABELS.includes(children[matched].label));

  if (!accepted) {
    const failures = session.failures + 1;
    const hintLevel: HintLevel = failures >= 3 ? 2 : failures >= 2 ? 1 : 0;
    const next = { ...session, failures, mistakes: session.mistakes + 1 };
    const known = matched >= 0 && children[matched].label === 'mistake' ? children[matched].explanation : null;
    return {
      kind: 'rejected',
      session: next,
      reason: known ?? GENERIC_REJECTION,
      hintLevel,
      hintSquare: hintLevel >= 1 ? revealMove(session).from : undefined,
    };
  }

  const played = playNode(session.tree, session.path, matched, session.fen, session.moveHistory);
  const path = [...session.path, matched];
  const afterUser: DrillSession = {
    ...session,
    line: followedLine(session.tree, session.line, path),
    path,
    fen: played.fen,
    moveHistory: played.moveHistory,
    failures: 0,
  };
  const { session: afterReply, played: replies } = advanceComputer(afterUser);
  const reply = replies[0];

  if (childrenAt(afterReply.tree, afterReply.path).length === 0) {
    const finished = { ...afterReply, finished: true };
    const leaf = childrenAt(session.tree, afterReply.path.slice(0, -1))[afterReply.path[afterReply.path.length - 1]];
    const goal = leaf.goal ?? session.line.goal;
    return {
      kind: 'goalReached',
      session: finished,
      move: played,
      reply,
      goal,
      summary: goal?.summary ?? 'End of the line.',
      mistakes: finished.mistakes,
    };
  }
  return { kind: 'accepted', session: afterReply, move: played, reply };
}

/** The move the drill expects now ("Show move"). */
export function revealMove(session: DrillSession): { san: string; from: Square; to: Square } {
  const node = childrenAt(session.tree, session.path)[expectedIndex(session)];
  if (!node) throw new Error('Nothing to reveal: the drill is at the end of its line');
  const m = new Chess(session.fen).move(node.san);
  return { san: m.san, from: m.from, to: m.to };
}
