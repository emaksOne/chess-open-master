import { describe, expect, it } from 'vitest';
import { describeMove, moveNumber, movePrefix, sideOf, tokenizeText } from './notation';

describe('describeMove', () => {
  it('numbers a white piece move and takes the piece from the SAN letter', () => {
    expect(describeMove(2, 'Nf3')).toEqual({ prefix: '2.', side: 'white', piece: 'N', san: 'Nf3' });
  });

  it('gives a black move the "N…" prefix and the black side', () => {
    expect(describeMove(7, 'Ne4')).toEqual({ prefix: '4…', side: 'black', piece: 'N', san: 'Ne4' });
  });

  it('treats moves without a piece letter as pawn moves, captures and promotions included', () => {
    expect(describeMove(0, 'e4').piece).toBe('P');
    expect(describeMove(5, 'exf4')).toEqual({ prefix: '3…', side: 'black', piece: 'P', san: 'exf4' });
    expect(describeMove(40, 'exd8=Q+').piece).toBe('P');
  });

  it('shows castling either way as a king move', () => {
    expect(describeMove(8, 'O-O')).toMatchObject({ side: 'white', piece: 'K', san: 'O-O' });
    expect(describeMove(13, 'O-O-O')).toMatchObject({ side: 'black', piece: 'K', san: 'O-O-O' });
  });

  it('keeps check, mate and evaluation suffixes on the SAN', () => {
    expect(describeMove(5, 'Qh4+')).toMatchObject({ piece: 'Q', san: 'Qh4+' });
    expect(describeMove(10, 'Nd6#')).toMatchObject({ piece: 'N', san: 'Nd6#' });
    expect(describeMove(9, 'Ngf6??')).toMatchObject({ prefix: '5…', piece: 'N', san: 'Ngf6??' });
  });

  it('drops the prefix when the caller shows the move without a number', () => {
    expect(describeMove(1, 'e5', { numbered: false })).toEqual({ prefix: null, side: 'black', piece: 'P', san: 'e5' });
  });
});

describe('tokenizeText', () => {
  it('turns a numbered white move into a move segment and keeps the rest as text', () => {
    expect(tokenizeText('Play 2.Nf3 next.')).toEqual([
      { kind: 'text', text: 'Play ' },
      { kind: 'move', move: { prefix: '2.', side: 'white', piece: 'N', san: 'Nf3' } },
      { kind: 'text', text: ' next.' },
    ]);
  });

  it('reads "N…SAN" and "N...SAN" as numbered black moves, suffixes attached', () => {
    expect(tokenizeText('Trap: 4…Ne4? loses the knight')).toEqual([
      { kind: 'text', text: 'Trap: ' },
      { kind: 'move', move: { prefix: '4…', side: 'black', piece: 'N', san: 'Ne4?' } },
      { kind: 'text', text: ' loses the knight' },
    ]);
    expect(tokenizeText('4...Ne4?')).toEqual([
      { kind: 'move', move: { prefix: '4…', side: 'black', piece: 'N', san: 'Ne4?' } },
    ]);
  });

  it('reads an unnumbered "…SAN" as a black move shown without a number', () => {
    expect(tokenizeText('…Qh4+')).toEqual([
      { kind: 'move', move: { prefix: '…', side: 'black', piece: 'Q', san: 'Qh4+' } },
    ]);
  });

  it('splits a run of numbered moves into separate moves', () => {
    expect(tokenizeText('3…exf4 4.e5')).toEqual([
      { kind: 'move', move: { prefix: '3…', side: 'black', piece: 'P', san: 'exf4' } },
      { kind: 'text', text: ' ' },
      { kind: 'move', move: { prefix: '4.', side: 'white', piece: 'P', san: 'e5' } },
    ]);
  });

  it('reads a bare SAN right after a numbered white move as Black\'s reply', () => {
    expect(tokenizeText('After 4.fxe5 Nxe4 the knight is safe')).toEqual([
      { kind: 'text', text: 'After ' },
      { kind: 'move', move: { prefix: '4.', side: 'white', piece: 'P', san: 'fxe5' } },
      { kind: 'text', text: ' ' },
      { kind: 'move', move: { prefix: null, side: 'black', piece: 'N', san: 'Nxe4' } },
      { kind: 'text', text: ' the knight is safe' },
    ]);
  });

  it('gives "…SAN" the number of the white move it follows', () => {
    expect(tokenizeText('2.Nf3 …Nc6')).toEqual([
      { kind: 'move', move: { prefix: '2.', side: 'white', piece: 'N', san: 'Nf3' } },
      { kind: 'text', text: ' ' },
      { kind: 'move', move: { prefix: '2…', side: 'black', piece: 'N', san: 'Nc6' } },
    ]);
  });

  it.each([
    'Develop with Be7 and castle.',
    'Pressure on the f6-knight.',
    'Strike at d4/e5 first.',
    'A plain sentence with no moves.',
  ])('leaves text without numbered moves as plain text: %s', (text) => {
    expect(tokenizeText(text)).toEqual([{ kind: 'text', text }]);
  });

  it('does not read words after a white move, or SAN after a black move, as moves', () => {
    const moves = (text: string) =>
      tokenizeText(text).flatMap((s) => (s.kind === 'move' ? [`${s.move.prefix ?? ''}${s.move.san}`] : []));
    expect(moves('After 4.h3 Black retreats')).toEqual(['4.h3']);
    expect(moves('Trap: 5…Ngf6?? Nd6#')).toEqual(['5…Ngf6??']);
    expect(moves('Big lead and a weak d4-pawn after 6.Nxe4')).toEqual(['6.Nxe4']);
    expect(moves('1.e4 e5 Nf3')).toEqual(['1.e4', 'e5']);
  });
});

describe('move numbering', () => {
  it('gives the move number and side of a 0-based ply', () => {
    expect([0, 1, 2, 7].map((ply) => [moveNumber(ply), sideOf(ply)])).toEqual([
      [1, 'white'],
      [1, 'black'],
      [2, 'white'],
      [4, 'black'],
    ]);
  });

  it('writes the prefix with a dot for White and an ellipsis for Black', () => {
    expect(movePrefix(2, 'white')).toBe('2.');
    expect(movePrefix(4, 'black')).toBe('4…');
    expect(movePrefix('', 'black')).toBe('…');
  });
});
