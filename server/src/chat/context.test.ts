import { describe, expect, it } from 'vitest';
import { buildPrompt } from './context.js';

describe('buildPrompt', () => {
  it('prepends a compact context block to the user message', () => {
    const prompt = buildPrompt('Why not Nf3 here?', {
      opening: 'vienna',
      role: 'plays',
      tab: 'learning',
      fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 2',
      moveHistory: ['e4', 'e5', 'Nc3'],
    });

    expect(prompt).toBe(
      [
        '<context>',
        'Opening: Vienna Gambit',
        'Role: I play it (I am White)',
        'Tab: Learning',
        'FEN: rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 2',
        'Moves: 1. e4 e5 2. Nc3',
        '</context>',
        '',
        'Why not Nf3 here?',
      ].join('\n'),
    );
  });

  it('derives the colour for facing an opening and says when no moves were played', () => {
    const prompt = buildPrompt('What should I expect?', {
      opening: 'caro-kann',
      role: 'faces',
      tab: 'training',
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      moveHistory: [],
    });

    expect(prompt).toContain('Opening: Caro-Kann Defense');
    expect(prompt).toContain('Role: I face it (I am White)');
    expect(prompt).toContain('Tab: Training');
    expect(prompt).toContain('Moves: (start position)');
  });
});
