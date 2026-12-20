import { describe, expect, it } from 'vitest';
import { FIXTURE } from './fixtures';
import { formatMove, listLines, resolvePath } from './tree';

describe('listLines', () => {
  it('lists every root-to-leaf line, main line first, named after its branch', () => {
    const lines = listLines(FIXTURE);
    expect(lines.map((l) => [l.id, l.name, l.moves])).toEqual([
      ['main-line', 'Main line', ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']],
      ['philidor', 'Philidor', ['e4', 'e5', 'Nf3', 'd6', 'd4']],
      ['damiano', 'Damiano', ['e4', 'e5', 'Nf3', 'f6', 'Nxe5']],
      ['sicilian', 'Sicilian', ['e4', 'c5', 'Nf3']],
    ]);
  });

  it('gives each line the path of child indices to its leaf and its goal', () => {
    const damiano = listLines(FIXTURE)[2];
    expect(damiano.path).toEqual([0, 0, 0, 2, 0]);
    expect(damiano.goal).toEqual({ kind: 'win-material', summary: 'Pawn up' });
  });
});

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_NF3 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';

describe('resolvePath', () => {
  it('resolves the empty path to the start position with the tree intro', () => {
    const pos = resolvePath(FIXTURE, []);
    expect(pos.fen).toBe(START);
    expect(pos.moveHistory).toEqual([]);
    expect(pos.node).toBeNull();
    expect(pos.explanation).toBe('Fixture intro');
    expect(pos.annotation).toEqual({});
  });

  it('resolves a node to its FEN, move history, explanation, label and annotation', () => {
    const pos = resolvePath(FIXTURE, [0, 0, 0]);
    expect(pos.fen).toBe(AFTER_NF3);
    expect(pos.moveHistory).toEqual(['e4', 'e5', 'Nf3']);
    expect(pos.explanation).toBe('Explains Nf3');
    expect(pos.label).toBe('good');
    expect(pos.annotation).toEqual({ arrows: [{ from: 'g1', to: 'f3', color: 'green' }] });
    expect(pos.goal).toBeUndefined();
  });

  it('exposes the goal at a leaf', () => {
    const pos = resolvePath(FIXTURE, [0, 0, 0, 2, 0]);
    expect(pos.label).toBe('punish');
    expect(pos.goal).toEqual({ kind: 'win-material', summary: 'Pawn up' });
  });

  it('throws on a path that leaves the tree', () => {
    expect(() => resolvePath(FIXTURE, [0, 5])).toThrow(/path/i);
  });

  it('throws, naming the move, when a tree contains an illegal move', () => {
    const bad = { ...FIXTURE, root: [{ san: 'e5', label: 'good' as const, explanation: '', children: [] }] };
    expect(() => resolvePath(bad, [0])).toThrow(/e5/);
  });
});

describe('formatMove', () => {
  it('numbers white moves with a dot and black moves with an ellipsis', () => {
    expect(formatMove(0, 'e4')).toBe('1.e4');
    expect(formatMove(1, 'e5')).toBe('1…e5');
    expect(formatMove(4, 'Bc4')).toBe('3.Bc4');
  });
});
