import { describe, expect, it } from 'vitest';
import { boardReducer, initialBoardState, START_FEN } from './boardState';

describe('board state', () => {
  it('starts at the initial position with no history or drawings', () => {
    expect(initialBoardState).toEqual({
      fen: START_FEN,
      moveHistory: [],
      treeAnnotation: {},
      assistantAnnotation: {},
      selection: null,
    });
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
    expect(moved.assistantAnnotation).toEqual({});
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
});
