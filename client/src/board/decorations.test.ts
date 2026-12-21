import { describe, expect, it } from 'vitest';
import type { Selection } from '../logic/moveSelection';
import { toBoardDecorations } from './decorations';

const KNIGHT_ON_E4: Selection = {
  square: 'e4',
  targets: [
    { square: 'f6', capture: false },
    { square: 'd6', capture: true },
  ],
};

describe('toBoardDecorations', () => {
  it('draws tree and assistant arrows for the same move in visibly different styles', () => {
    const { arrows } = toBoardDecorations(
      { arrows: [{ from: 'g1', to: 'f3', color: 'green' }] },
      { arrows: [{ from: 'g1', to: 'f3', color: 'green' }] },
    );
    expect(arrows).toHaveLength(2);
    expect(arrows[0]).toMatchObject({ startSquare: 'g1', endSquare: 'f3' });
    expect(arrows[1]).toMatchObject({ startSquare: 'g1', endSquare: 'f3' });
    expect(arrows[0].color).not.toBe(arrows[1].color);
  });

  it('turns highlights into square styles keyed by square', () => {
    const { squareStyles } = toBoardDecorations(
      { highlights: [{ square: 'e4', color: 'red' }] },
      { highlights: [{ square: 'd5', color: 'blue' }] },
    );
    expect(Object.keys(squareStyles).sort()).toEqual(['d5', 'e4']);
  });

  it('draws nothing for empty annotations', () => {
    expect(toBoardDecorations({}, {})).toEqual({ arrows: [], squareStyles: {} });
  });

  it('marks the selected square, its empty targets and its captures in three different ways', () => {
    const { squareStyles, arrows } = toBoardDecorations({}, {}, KNIGHT_ON_E4);
    expect(Object.keys(squareStyles).sort()).toEqual(['d6', 'e4', 'f6']);
    expect(arrows).toEqual([]);
    expect(squareStyles.e4).not.toEqual(squareStyles.f6);
    expect(squareStyles.e4).not.toEqual(squareStyles.d6);
    expect(squareStyles.f6).not.toEqual(squareStyles.d6);
  });

  it('adds selection marks on top of tree and assistant highlights without dropping them', () => {
    const tree = { highlights: [{ square: 'e4' as const, color: 'blue' as const }] };
    const assistant = { highlights: [{ square: 'f6' as const, color: 'red' as const }] };
    const without = toBoardDecorations(tree, assistant);
    const withSelection = toBoardDecorations(tree, assistant, KNIGHT_ON_E4);
    expect(withSelection.squareStyles.e4).toMatchObject(without.squareStyles.e4);
    expect(withSelection.squareStyles.f6).toMatchObject(without.squareStyles.f6);
    expect(withSelection.squareStyles.e4).not.toEqual(without.squareStyles.e4);
    expect(withSelection.squareStyles.f6).not.toEqual(without.squareStyles.f6);
  });

  it('adds nothing without a selection', () => {
    const tree = { highlights: [{ square: 'e4' as const, color: 'blue' as const }] };
    expect(toBoardDecorations(tree, {}, null)).toEqual(toBoardDecorations(tree, {}));
  });

  it('draws the hover hint on top of the other layers, its arrow kinds in different colours', () => {
    const tree = { arrows: [{ from: 'g1' as const, to: 'f3' as const, color: 'green' as const }], highlights: [{ square: 'f3' as const, color: 'blue' as const }] };
    const without = toBoardDecorations(tree, {});
    const { arrows, squareStyles } = toBoardDecorations(tree, {}, null, {
      highlights: ['f3'],
      arrows: [
        { from: 'g1', to: 'f3', kind: 'move' },
        { from: 'f3', to: 'e5', kind: 'attack' },
        { from: 'c6', to: 'e5', kind: 'attacker' },
      ],
    });
    expect(arrows.slice(0, 1)).toEqual(without.arrows);
    expect(arrows.slice(1).map((a) => [a.startSquare, a.endSquare])).toEqual([
      ['g1', 'f3'],
      ['f3', 'e5'],
      ['c6', 'e5'],
    ]);
    expect(new Set(arrows.slice(1).map((a) => a.color)).size).toBe(3);
    expect(squareStyles.f3).toMatchObject(without.squareStyles.f3);
    expect(squareStyles.f3).not.toEqual(without.squareStyles.f3);
  });
});
