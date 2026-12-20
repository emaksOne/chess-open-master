import { describe, expect, it } from 'vitest';
import { boardReducer, initialBoardState, START_FEN } from './boardState';

describe('board state', () => {
  it('starts at the initial position with no history or drawings', () => {
    expect(initialBoardState).toEqual({
      fen: START_FEN,
      moveHistory: [],
      treeAnnotation: {},
      assistantAnnotation: {},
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
});
