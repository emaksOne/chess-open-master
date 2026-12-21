import { describe, expect, it } from 'vitest';
import { boardReducer, initialBoardState, START_FEN } from './boardState';

describe('board state', () => {
  it('starts at the initial position with no history or drawings', () => {
    expect(initialBoardState.fen).toBe(START_FEN);
    expect(initialBoardState.moveHistory).toEqual([]);
    expect(initialBoardState.treeAnnotation.arrows ?? []).toEqual([]);
    expect(initialBoardState.assistantAnnotation.arrows ?? []).toEqual([]);
    expect(initialBoardState.selection).toBeNull();
  });

  it('a new position clears the assistant drawing', () => {
    const drawn = boardReducer(initialBoardState, {
      type: 'setAssistantAnnotation',
      annotation: { arrows: [{ from: 'e2', to: 'e4', color: 'green' }] },
    });
    const moved = boardReducer(drawn, {
      type: 'setPosition',
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
      moveHistory: ['e4'],
    });
    expect(moved.assistantAnnotation.arrows ?? []).toEqual([]);
    expect(moved.moveHistory).toEqual(['e4']);
  });

  it('a new position clears the click-to-move selection', () => {
    const selected = boardReducer(initialBoardState, {
      type: 'setSelection',
      selection: { square: 'g1', targets: [{ square: 'f3', capture: false }] },
    });
    expect(selected.selection?.square).toBe('g1');
    const moved = boardReducer(selected, {
      type: 'setPosition',
      fen: 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1',
      moveHistory: ['Nf3'],
    });
    expect(moved.selection).toBeNull();
  });

  it('keeps a hover hint apart from the tree and assistant drawings', () => {
    const hint = { highlights: ['f1' as const], arrows: [{ from: 'f1' as const, to: 'a6' as const, kind: 'line' as const }] };
    const drawn = boardReducer(initialBoardState, {
      type: 'setAssistantAnnotation',
      annotation: { arrows: [{ from: 'e2', to: 'e4', color: 'green' }] },
    });
    const hovered = boardReducer(drawn, { type: 'setHoverHint', hint });
    expect(hovered.hoverHint).toEqual(hint);
    expect(hovered.assistantAnnotation).toEqual(drawn.assistantAnnotation);
    const cleared = boardReducer(hovered, { type: 'clearHoverHint' });
    expect(cleared.hoverHint).toBeNull();
    expect(cleared.assistantAnnotation).toEqual(drawn.assistantAnnotation);
  });

  it('a new position or a reset clears the hover hint', () => {
    const hovered = boardReducer(initialBoardState, { type: 'setHoverHint', hint: { highlights: ['d1'], arrows: [] } });
    expect(boardReducer(hovered, { type: 'setPosition', fen: START_FEN, moveHistory: [] }).hoverHint).toBeNull();
    expect(boardReducer(hovered, { type: 'reset' }).hoverHint).toBeNull();
  });
});
