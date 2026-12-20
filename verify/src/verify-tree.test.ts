import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import type { RepertoireTree, TreeNode } from '../../client/src/logic/tree';
import { DEFAULT_CONFIG, type Score } from './judge';
import { verifyTree, type Evaluator } from './verify-tree';

const m = (san: string, label: TreeNode['label'], children: TreeNode[] = [], extra: Partial<TreeNode> = {}): TreeNode => ({
  san,
  label,
  explanation: '',
  children,
  ...extra,
});

/** Fake engine: evals keyed by the SAN sequence that reaches the position; default level. */
function fakeEngine(evals: Record<string, number> = {}): Evaluator & { calls: number } {
  const byFen = new Map<string, Score>();
  for (const [moves, cp] of Object.entries(evals)) {
    const g = new Chess();
    for (const san of moves.split(' ').filter(Boolean)) g.move(san);
    byFen.set(g.fen(), { type: 'cp', value: cp });
  }
  const engine = {
    calls: 0,
    async evaluate(fen: string) {
      engine.calls++;
      return { score: byFen.get(fen) ?? { type: 'cp', value: 0 }, pv: [] };
    },
  };
  return engine;
}

const tree = (root: TreeNode[], colour: 'white' | 'black' = 'white'): RepertoireTree => ({
  opening: 'italian',
  role: colour === 'white' ? 'plays' : 'faces',
  colour,
  root,
});

const better = { kind: 'better-position', summary: 'x' } as const;

describe('verifyTree', () => {
  it('passes a sound tree', async () => {
    const t = tree([m('e4', 'good', [m('e5', 'good', [m('Nf3', 'good', [], { goal: better })])])]);
    const report = await verifyTree(t, fakeEngine({ 'e4 e5 Nf3': 80 }), DEFAULT_CONFIG);
    expect(report.ok).toBe(true);
    expect(report.lines).toHaveLength(1);
    expect(report.lines[0].ok).toBe(true);
  });

  it('flags an illegal move and does not evaluate below it', async () => {
    const t = tree([m('e4', 'good', [m('e5', 'good', [m('Ke3', 'good', [m('Nc6', 'good', [], { goal: better })])])])]);
    const report = await verifyTree(t, fakeEngine(), DEFAULT_CONFIG);
    expect(report.ok).toBe(false);
    const failures = report.lines[0].failures;
    expect(failures).toHaveLength(1);
    expect(failures[0].move).toBe('2.Ke3');
    expect(failures[0].message).toMatch(/illegal/i);
  });

  it('flags a wrong goal on the leaf', async () => {
    const t = tree([m('e4', 'good', [m('e5', 'good', [m('Qh5', 'good', [], { goal: { kind: 'mate', summary: 'x' } })])])]);
    const report = await verifyTree(t, fakeEngine(), DEFAULT_CONFIG);
    expect(report.ok).toBe(false);
    expect(report.lines[0].failures[0].message).toMatch(/not checkmate/);
  });

  it('flags a leaf without a goal', async () => {
    const report = await verifyTree(tree([m('e4', 'good')]), fakeEngine(), DEFAULT_CONFIG);
    expect(report.lines[0].failures[0].message).toMatch(/no goal/);
  });

  it('judges labels from the mover’s point of view with evals before and after the move', async () => {
    // Black's "good" 1…f6 drops to +2.50 for White; "mistake" 1…g5 is no worse than 1…e5.
    const t = tree([
      m('e4', 'good', [
        m('e5', 'good', [m('Nf3', 'good', [], { goal: better })]),
        m('f6', 'good', [m('d4', 'good', [], { goal: better })], { lineName: 'f6' }),
        m('g5', 'mistake', [m('d4', 'punish', [], { goal: better })], { lineName: 'g5' }),
      ]),
    ]);
    const engine = fakeEngine({ e4: 30, 'e4 e5': 30, 'e4 e5 Nf3': 60, 'e4 f6': 250, 'e4 f6 d4': 250, 'e4 g5': 40, 'e4 g5 d4': 60 });
    const report = await verifyTree(t, engine, DEFAULT_CONFIG);
    const byName = Object.fromEntries(report.lines.map((l) => [l.name, l]));
    expect(byName['Main line'].ok).toBe(true);
    expect(byName.f6.failures.map((f) => f.move)).toEqual(['1…f6']);
    expect(byName.g5.failures.map((f) => f.move)).toEqual(['1…g5']);
    expect(byName.g5.failures[0].message).toMatch(/not clearly worse than e5/);
  });

  it('flags a tree whose colour does not match (Opening, Role)', async () => {
    const t = { ...tree([m('e4', 'good', [], { goal: better })]), colour: 'black' as const };
    const report = await verifyTree(t, fakeEngine({ e4: 100 }), DEFAULT_CONFIG);
    expect(report.ok).toBe(false);
    expect(report.treeFailures[0]).toMatch(/colour/);
  });
});
