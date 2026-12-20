/**
 * Walks one repertoire tree: legality (chess.js), label checks and goal checks.
 * Engine I/O is injected as an `Evaluator`, so this runs with a fake in tests.
 */
import { Chess } from 'chess.js';
import { colourFor, type Colour } from '../../client/src/logic/openings';
import { formatMove, listLines, type RepertoireTree, type TreeNode } from '../../client/src/logic/tree';
import { checkmatedScore, judgeGoal, judgeLabel, type Judgement, type Score, type VerifyConfig } from './judge';

/** Scores are White POV; `pv` is the principal variation in UCI. */
export type Evaluation = { score: Score; pv: string[] };
export type Evaluator = { evaluate(fen: string): Promise<Evaluation> };

export type NodeFailure = {
  path: number[];
  /** e.g. "3.f4" or "3…d5". */
  move: string;
  label: TreeNode['label'];
  message: string;
};

export type LineReport = {
  name: string;
  moves: string[];
  goal?: string;
  ok: boolean;
  /** Failures on this line's nodes (a shared node's failure is listed under the first line through it). */
  failures: NodeFailure[];
  /** Goal check message (pass or fail). */
  goalMessage?: string;
};

export type TreeReport = {
  key: string;
  ok: boolean;
  treeFailures: string[];
  lines: LineReport[];
  positions: number;
};

export async function verifyTree(tree: RepertoireTree, engine: Evaluator, config: VerifyConfig): Promise<TreeReport> {
  const key = `${tree.opening}:${tree.role}`;
  const treeFailures: string[] = [];
  const expected = colourFor(tree.opening, tree.role);
  if (tree.colour !== expected) treeFailures.push(`tree colour is ${tree.colour} but (${key}) means the user plays ${expected}`);
  const user = tree.colour;

  const cache = new Map<string, Promise<Evaluation>>();
  const evaluate = (game: Chess): Promise<Evaluation> => {
    const fen = game.fen();
    let hit = cache.get(fen);
    if (!hit) {
      hit = game.isCheckmate()
        ? Promise.resolve({ score: checkmatedScore(turnColour(game)), pv: [] })
        : game.isGameOver()
          ? Promise.resolve({ score: { type: 'cp', value: 0 } as Score, pv: [] })
          : engine.evaluate(fen);
      cache.set(fen, hit);
    }
    return hit;
  };

  /** Keyed by path joined with ",". */
  const nodeFailures = new Map<string, NodeFailure[]>();
  const goalResults = new Map<string, Judgement>();
  const fail = (path: number[], ply: number, node: TreeNode, message: string) => {
    const k = path.join(',');
    const list = nodeFailures.get(k) ?? [];
    list.push({ path, move: formatMove(ply, node.san), label: node.label, message });
    nodeFailures.set(k, list);
  };

  const walk = async (game: Chess, nodes: TreeNode[], path: number[]): Promise<void> => {
    if (nodes.length === 0) return;
    const ply = path.length;
    const mover = turnColour(game);
    const before = await evaluate(game);

    const children: { node: TreeNode; path: number[]; game: Chess; after: Evaluation }[] = [];
    for (const [i, node] of nodes.entries()) {
      const childPath = [...path, i];
      const next = new Chess(game.fen());
      try {
        next.move(node.san);
      } catch {
        fail(childPath, ply, node, `illegal move ${node.san} in this position (subtree not checked)`);
        continue;
      }
      children.push({ node, path: childPath, game: next, after: await evaluate(next) });
    }

    for (const child of children) {
      const { node } = child;
      const siblings = children
        .filter((c) => c !== child)
        .map((c) => ({ san: c.node.san, label: c.node.label, after: c.after.score }));
      const label = judgeLabel({ label: node.label, mover, before: before.score, after: child.after.score, siblings }, config);
      if (!label.ok) fail(child.path, ply, node, label.message);

      if (node.children.length === 0) {
        if (!node.goal) {
          fail(child.path, ply, node, 'leaf has no goal');
        } else {
          const goal = judgeGoal(
            {
              goal: node.goal,
              user,
              fen: child.game.fen(),
              eval: child.after.score,
              pv: child.after.pv.slice(0, config.continuationPlies),
            },
            config,
          );
          goalResults.set(child.path.join(','), goal);
          if (!goal.ok) fail(child.path, ply, node, goal.message);
        }
      } else {
        await walk(child.game, node.children, child.path);
      }
    }
  };

  await walk(new Chess(), tree.root, []);

  const reported = new Set<string>();
  const lines: LineReport[] = listLines(tree).map((line) => {
    const failures: NodeFailure[] = [];
    for (let d = 1; d <= line.path.length; d++) {
      const k = line.path.slice(0, d).join(',');
      if (reported.has(k)) continue;
      reported.add(k);
      failures.push(...(nodeFailures.get(k) ?? []));
    }
    return {
      name: line.name,
      moves: line.moves,
      goal: line.goal ? `${line.goal.kind}: ${line.goal.summary}` : undefined,
      ok: failures.length === 0,
      failures,
      goalMessage: goalResults.get(line.path.join(','))?.message,
    };
  });

  return {
    key,
    ok: treeFailures.length === 0 && lines.every((l) => l.ok),
    treeFailures,
    lines,
    positions: cache.size,
  };
}

function turnColour(game: Chess): Colour {
  return game.turn() === 'w' ? 'white' : 'black';
}
