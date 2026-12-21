import { describe, expect, it } from 'vitest';
import { hintPosition, hoverHint } from './hoverHints';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const after1e4 = { fen: AFTER_E4, previousFen: START, lastMove: { from: 'e2', to: 'e4', san: 'e4' } };

describe('hoverHint: a piece', () => {
  it('highlights the f1-bishop after 1.e4 and draws the diagonal the move opened', () => {
    expect(hoverHint({ kind: 'piece', square: 'f1' }, after1e4)).toEqual({
      highlights: ['f1'],
      arrows: [{ from: 'f1', to: 'a6', kind: 'line' }],
    });
  });
});

const AFTER_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const AFTER_NF3 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';
const after2Nf3 = { fen: AFTER_NF3, previousFen: AFTER_E5, lastMove: { from: 'g1', to: 'f3', san: 'Nf3' } };

describe('hoverHint: a piece (more)', () => {
  it('draws the d1→h5 diagonal for the queen after 1.e4', () => {
    expect(hoverHint({ kind: 'piece', square: 'd1' }, after1e4)).toEqual({
      highlights: ['d1'],
      arrows: [{ from: 'd1', to: 'h5', kind: 'line' }],
    });
  });

  it('draws an arrow to every enemy piece the piece attacks: the f3-knight hits e5', () => {
    expect(hoverHint({ kind: 'piece', square: 'f3' }, after2Nf3)).toEqual({
      highlights: ['f3'],
      arrows: [{ from: 'f3', to: 'e5', kind: 'attack' }],
    });
  });

  it('draws an arrow from every enemy piece attacking it: the e5-pawn is hit from f3', () => {
    expect(hoverHint({ kind: 'piece', square: 'e5' }, after2Nf3)).toEqual({
      highlights: ['e5'],
      arrows: [{ from: 'f3', to: 'e5', kind: 'attacker' }],
    });
  });

  it('gives no hint for an empty square', () => {
    expect(hoverHint({ kind: 'piece', square: 'e3' }, after2Nf3)).toBeNull();
  });

  it('gives no hint when the square holds another piece than the text names', () => {
    expect(hoverHint({ kind: 'piece', square: 'f3', piece: 'P' }, after2Nf3)).toBeNull();
    expect(hoverHint({ kind: 'piece', square: 'f3', piece: 'N' }, after2Nf3)?.highlights).toEqual(['f3']);
  });
});

describe('hoverHint: a move', () => {
  it('treats the move that led to the position as its piece on the destination, plus a from→to arrow', () => {
    expect(hoverHint({ kind: 'move', san: 'Nf3', number: 2, side: 'white' }, after2Nf3)).toEqual({
      highlights: ['f3'],
      arrows: [
        { from: 'g1', to: 'f3', kind: 'move' },
        { from: 'f3', to: 'e5', kind: 'attack' },
      ],
    });
  });

  it('shows a legal move in the position (suffixes ignored) and the enemy pieces it would attack', () => {
    expect(hoverHint({ kind: 'move', san: 'Qf6?!', number: 2, side: 'black' }, after2Nf3)).toEqual({
      highlights: ['d8'],
      arrows: [
        { from: 'd8', to: 'f6', kind: 'move' },
        { from: 'f6', to: 'f3', kind: 'attack' },
      ],
    });
  });

  it('gives no hint for a move from another position', () => {
    expect(hoverHint({ kind: 'move', san: 'd4', number: 1, side: 'white' }, after2Nf3)).toBeNull();
    expect(hoverHint({ kind: 'move', san: 'Bc4', number: 3, side: 'white' }, after2Nf3)).toBeNull();
    // The right SAN with the wrong number is another move.
    expect(hoverHint({ kind: 'move', san: 'Nf3', number: 5, side: 'white' }, after2Nf3)).toBeNull();
    // A legal SAN, but numbered for a later move.
    expect(hoverHint({ kind: 'move', san: 'Nc6', number: 7, side: 'black' }, after2Nf3)).toBeNull();
  });
});

describe('hintPosition', () => {
  it('replays the moves from the start to give the position, the one before it and the last move', () => {
    expect(hintPosition(['e4', 'e5', 'Nf3'])).toEqual(after2Nf3);
    expect(hintPosition([])).toEqual({ fen: START });
  });
});
