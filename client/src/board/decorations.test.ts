import { describe, expect, it } from 'vitest';
import { toBoardDecorations } from './decorations';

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
});
