import { describe, expect, it } from 'vitest';
import { hintPosition } from './hoverHints';
import { hintSegments } from './textHints';

/** Each non-text segment's wording with the arrows of its hint ("from→to kind"), or `null` without one. */
function hintsOf(segments: ReturnType<typeof hintSegments>) {
  return segments
    .filter((s) => s.kind !== 'text')
    .map((s) => [
      s.kind === 'move' ? `${s.move.prefix ?? ''}${s.move.san}` : s.text,
      s.hint && [...s.hint.highlights, ...s.hint.arrows.map((a) => `${a.from}→${a.to} ${a.kind}`)],
    ]);
}

describe('hintSegments', () => {
  const VIENNA = 'The Vienna: the knight guards e4 and, unlike 2.Nf3, keeps the f-pawn free to advance to f4.';
  const afterNc3 = hintPosition(['e4', 'e5', 'Nc3']);

  it('gives every piece, square and move of a text its hint on the board (Vienna, 2.Nc3)', () => {
    const segments = hintSegments(VIENNA, { fen: afterNc3.fen, student: 'white' }, afterNc3);
    expect(hintsOf(segments)).toEqual([
      ['knight', ['c3', 'c3→e4 guard']],
      ['e4', ['e4', 'c3→e4 guard']],
      ['2.Nf3', ['g1', 'g1→f3 move', 'f3→e5 attack']],
      ['f-pawn', ['f2', 'f2→f4 move']],
      ['f4', ['f4', 'f2→f4 move', 'e5→f4 attacker']],
    ]);
  });

  it('gives no hints without a live position, but still the colour of pieces it can tell', () => {
    const segments = hintSegments(VIENNA, { fen: afterNc3.fen, student: 'white' }, null);
    expect(hintsOf(segments).every(([, hint]) => hint === null)).toBe(true);
    // Without the last move, "the knight" (one of two) cannot be told apart; the f-pawn can.
    expect(segments.flatMap((s) => (s.kind === 'piece' ? [[s.text, s.side]] : []))).toEqual([
      ['knight', null],
      ['f-pawn', 'white'],
    ]);
  });

  it('reads the moves of a text as one line ("If 6.Nxe4, then 6…Nd4!")', () => {
    const position = hintPosition(['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'Qe2', 'Nc6']);
    const segments = hintSegments('If 6.Nxe4, then 6…Nd4! hits the queen.', { fen: position.fen }, position);
    expect(hintsOf(segments).slice(0, 2)).toEqual([
      ['6.Nxe4', ['c3', 'c3→e4 move']],
      ['6…Nd4!', ['c6', 'c6→d4 move', 'd4→c2 attack', 'd4→e2 attack']],
    ]);
  });

  const hintOf = (text: string, moves: string[], student: 'white' | 'black' = 'white') => {
    const position = hintPosition(moves);
    return hintsOf(hintSegments(text, { fen: position.fen, student }, position));
  };

  it('shows a piece named by the square it just left with its move ("developing the b8-knight")', () => {
    expect(hintOf('Black defends e5 by developing the b8-knight.', ['e4', 'e5', 'Nf3', 'Nc6'])).toContainEqual([
      'b8-knight',
      ['c6', 'b8→c6 move', 'c6→e5 guard'],
    ]);
  });

  it('falls back to the square when the named piece is not on it (taken, absent or still to come)', () => {
    const [[, taken]] = hintOf('The queen takes the loose knight on h4.', ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6', 'Nh4', 'Qxh4']).filter(
      ([text]) => text === 'knight on h4',
    );
    expect(taken?.[0]).toBe('h4');
    const [[, future]] = hintOf('The c3-pawn will support a pawn on d4.', ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3']).filter(
      ([text]) => text === 'pawn on d4',
    );
    expect(future).toEqual([
      'd4',
      'd2→d4 move',
      'c3→d4 guard',
      'f3→d4 guard',
      'c6→d4 attacker',
      'c5→d4 attacker',
      'e5→d4 attacker',
    ]);
  });

  it('shows a captured piece on its capture square ("Take the queen with check")', () => {
    const moves = ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Nbd7', 'cxd5', 'exd5', 'Nxd5', 'Nxd5', 'Bxd8', 'Bb4+', 'Qd2', 'Bxd2+'];
    const [[text, hint]] = hintOf('Take the queen with check.', moves, 'black');
    expect(text).toBe('queen');
    expect(hint?.[0]).toBe('d2');
  });
});
