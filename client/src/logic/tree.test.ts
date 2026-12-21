import { describe, expect, it } from 'vitest';
import { FIXTURE, NESTED } from './fixtures';
import { findLine, formatMove, lineHasTrap, lineView, listLines, resolvePath, samePath } from './tree';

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

/** Compact row: [number, white san (or null), black san (or null)]. */
const rowSans = (rows: ReturnType<typeof lineView>['rows']) =>
  rows.map((r) => [r.number, r.white?.san ?? null, r.black?.san ?? null]);

describe('lineView', () => {
  it('shows the main line from move 1 with no parent line and nothing shared', () => {
    const view = lineView(FIXTURE, 'main-line', []);
    expect(rowSans(view.rows)).toEqual([
      [1, 'e4', 'e5'],
      [2, 'Nf3', 'Nc6'],
      [3, 'Bc4', null],
    ]);
    expect(view.parent).toBeNull();
    expect(view.splitPly).toBeNull();
    expect(view.rows.flatMap((r) => [r.white, r.black]).some((c) => c?.shared)).toBe(false);
  });

  it('names the main line as the parent of a first-level branch and greys the moves before the split', () => {
    const view = lineView(FIXTURE, 'philidor', []);
    expect(view.parent).toEqual({ id: 'main-line', name: 'Main line' });
    expect(view.splitPly).toBe(3);
    const cells = view.rows.flatMap((r) => [r.white, r.black]).filter((c) => c !== undefined);
    expect(cells.map((c) => [c.san, c.shared])).toEqual([
      ['e4', true],
      ['e5', true],
      ['Nf3', true],
      ['d6', false],
      ['d4', false],
    ]);
  });

  it('starts a new row with an empty white cell when the line splits on a black move', () => {
    const view = lineView(FIXTURE, 'sicilian', []);
    expect(view.splitPly).toBe(1);
    expect(rowSans(view.rows)).toEqual([
      [1, 'e4', null],
      [1, null, 'c5'],
      [2, 'Nf3', null],
    ]);
    expect(view.splitRow).toBe(1);
  });

  it('names the intermediate line as the parent of a branch of a branch', () => {
    const view = lineView(NESTED, 'classical', []);
    expect(view.parent).toEqual({ id: 'bishop', name: 'Bishop' });
    expect(view.splitPly).toBe(3);
    expect(rowSans(view.rows)).toEqual([
      [1, 'e4', 'e5'],
      [2, 'Bc4', null],
      [2, null, 'Bc5'],
    ]);
  });

  it('keeps a white split move on its own row under the marker', () => {
    const view = lineView(NESTED, 'bishop', []);
    expect(view.parent).toEqual({ id: 'main-line', name: 'Main line' });
    expect(view.splitPly).toBe(2);
    expect(rowSans(view.rows)).toEqual([
      [1, 'e4', 'e5'],
      [2, 'Bc4', 'Nf6'],
    ]);
    expect(view.splitRow).toBe(1);
  });

  it('flags exactly the cell at the current path', () => {
    const cells = (path: number[]) =>
      lineView(FIXTURE, 'damiano', path)
        .rows.flatMap((r) => [r.white, r.black])
        .filter((c) => c?.current)
        .map((c) => [c!.san, c!.path]);
    expect(cells([0, 0, 0, 2])).toEqual([['f6', [0, 0, 0, 2]]]);
    expect(cells([])).toEqual([]);
    expect(cells([0, 0, 0, 1])).toEqual([]);
  });

  it('flags a trap when the line has a mistake or punishing move', () => {
    expect(lineView(FIXTURE, 'damiano', []).hasTrap).toBe(true);
    expect(lineView(FIXTURE, 'philidor', []).hasTrap).toBe(false);
    expect(lineView(FIXTURE, 'main-line', []).hasTrap).toBe(false);
  });
});

describe('lineHasTrap', () => {
  it('flags a line with a mistake or punishing move, without building its table', () => {
    expect(lineHasTrap(FIXTURE, findLine(FIXTURE, 'damiano').path)).toBe(true);
    expect(lineHasTrap(FIXTURE, findLine(FIXTURE, 'philidor').path)).toBe(false);
    expect(lineHasTrap(FIXTURE, findLine(FIXTURE, 'main-line').path)).toBe(false);
  });
});

describe('samePath', () => {
  it('is true only for paths with the same indices', () => {
    expect(samePath([0, 2], [0, 2])).toBe(true);
    expect(samePath([], [])).toBe(true);
    expect(samePath([0, 2], [0, 2, 0])).toBe(false);
    expect(samePath([0, 2], [0, 1])).toBe(false);
  });
});
