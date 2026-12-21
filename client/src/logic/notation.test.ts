import { describe, expect, it } from 'vitest';
import {
  describeMove,
  mentionColour,
  resolveMention,
  moveNumber,
  movePrefix,
  sideOf,
  tokenizeText,
  type PieceMention,
} from './notation';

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
      { kind: 'text', text: ' loses the ' },
      { kind: 'piece', piece: 'N', square: null, text: 'knight', owner: null },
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
      { kind: 'text', text: ' the ' },
      { kind: 'piece', piece: 'N', square: null, text: 'knight', owner: null },
      { kind: 'text', text: ' is safe' },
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
    'Control the d6-square.',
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
    expect(tokenizeText('Big lead and a weak d4-pawn after 6.Nxe4')).toContainEqual(
      expect.objectContaining({ kind: 'piece', piece: 'P', square: 'd4' }),
    );
    expect(moves('1.e4 e5 Nf3')).toEqual(['1.e4', 'e5']);
  });
});

describe('tokenizeText: piece-on-square mentions', () => {
  it('reads "<square>-<piece>" as a piece on that square, keeping the wording', () => {
    expect(tokenizeText('Black hits the e4-pawn.')).toEqual([
      { kind: 'text', text: 'Black hits the ' },
      { kind: 'piece', piece: 'P', square: 'e4', text: 'e4-pawn', owner: null },
      { kind: 'text', text: '.' },
    ]);
  });

  it('reads "<piece> on <square>", any case and plural, as a piece on that square', () => {
    const mentions = (text: string) =>
      tokenizeText(text).flatMap((s) => (s.kind === 'piece' ? [[s.text, s.piece, s.square]] : []));
    expect(mentions('The Knight on e4 is strong; Bishops on c4.')).toEqual([
      ['Knight on e4', 'N', 'e4'],
      ['Bishops on c4', 'B', 'c4'],
    ]);
    expect(mentions('Pressure on the F6-Knight and the h8-rooks')).toEqual([['h8-rooks', 'R', 'h8']]);
    expect(mentions('A Knight on E4')).toEqual([]);
  });

  it.each([
    'Control the d6-square.',
    'Strike at d4/e5 first.',
    'A pawn sits on E4 now.',
    'A queen on the b-file and a rook on b9.',
    'Pawnstorm on g4, kingside knightmare-e4.',
  ])('finds no piece mention in: %s', (text) => {
    expect(tokenizeText(text).some((s) => s.kind === 'piece')).toBe(false);
  });

  it('marks a mention after "your" (an adjective may sit between) as the student\'s piece', () => {
    const owners = (text: string) => tokenizeText(text).flatMap((s) => (s.kind === 'piece' ? [s.owner] : []));
    expect(owners('Black hits your e4-pawn')).toEqual(['student']);
    expect(owners('Your weak knight on c3 and the d5-pawn')).toEqual(['student', null]);
    expect(owners('yours, not their f3-knight')).toEqual([null]);
  });

  it('keeps moves and mentions apart in one sentence', () => {
    expect(tokenizeText('After 3.f4 the knight on f6 eyes your e4-pawn')).toEqual([
      { kind: 'text', text: 'After ' },
      { kind: 'move', move: { prefix: '3.', side: 'white', piece: 'P', san: 'f4' } },
      { kind: 'text', text: ' the ' },
      { kind: 'piece', piece: 'N', square: 'f6', text: 'knight on f6', owner: null },
      { kind: 'text', text: ' eyes your ' },
      { kind: 'piece', piece: 'P', square: 'e4', text: 'e4-pawn', owner: 'student' },
    ]);
  });
});

describe('tokenizeText: bare piece words', () => {
  const mentions = (text: string) =>
    tokenizeText(text).flatMap((s) => (s.kind === 'piece' ? [[s.text, s.piece, s.square, s.owner]] : []));

  it('reads "the <piece>" as a piece mention without a square', () => {
    expect(tokenizeText('Develop the knight with tempo.')).toEqual([
      { kind: 'text', text: 'Develop the ' },
      { kind: 'piece', piece: 'N', square: null, text: 'knight', owner: null },
      { kind: 'text', text: ' with tempo.' },
    ]);
  });

  it('reads "your <piece>" as the student\'s piece, any case', () => {
    expect(mentions('Your Bishop and the QUEEN')).toEqual([
      ['Bishop', 'B', null, 'student'],
      ['QUEEN', 'Q', null, null],
    ]);
  });

  it('prefers a square when the text gives one', () => {
    expect(mentions('the f1-bishop and the bishop on c4')).toEqual([
      ['f1-bishop', 'B', 'f1', null],
      ['bishop on c4', 'B', 'c4', null],
    ]);
  });

  it.each([
    'Take the centre.',
    'It is a knight\'s tour.',
    'Develop the knights first.',
    'Guard the king\'s pawn.',
    'Castle on the kingside or the queenside.',
    'A knight and a bishop.',
    'Knight takes.',
    'Use the queen-side pawns.',
  ])('finds no piece mention in: %s', (text) => {
    expect(mentions(text)).toEqual([]);
  });
});

describe('mentionColour', () => {
  // Vienna after 1.e4 e5 2.Nc3 Nf6.
  const VIENNA_2_NF6 = 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3';
  // Vienna Gambit after 1.e4 e5 2.Nc3 Nf6 3.f4 exf4: Black's pawn on f4.
  const GAMBIT_EXF4 = 'rnbqkb1r/pppp1ppp/5n2/8/4Pp2/2N5/PPPP2PP/R1BQKBNR w KQkq - 0 4';
  const mention = (text: string) => tokenizeText(text).find((s): s is PieceMention => s.kind === 'piece')!;

  it('takes the colour of the piece standing on the square in the position', () => {
    expect(mentionColour(mention('hits your e4-pawn'), { fen: VIENNA_2_NF6, student: 'black' })).toBe('white');
    expect(mentionColour(mention('the knight on f6'), { fen: VIENNA_2_NF6 })).toBe('black');
  });

  it('falls back to the student\'s colour for "your" when the square holds no such piece', () => {
    expect(mentionColour(mention('your f4-pawn'), { fen: VIENNA_2_NF6, student: 'white', finalFen: GAMBIT_EXF4 })).toBe(
      'white',
    );
  });

  it('otherwise falls back to the piece on that square in the line\'s final position', () => {
    expect(mentionColour(mention('the f4-pawn will fall'), { fen: VIENNA_2_NF6, finalFen: GAMBIT_EXF4 })).toBe('black');
  });

  it('gives no colour when nothing says whose piece it is', () => {
    expect(mentionColour(mention('the f4-pawn will fall'), { fen: VIENNA_2_NF6 })).toBeNull();
    expect(mentionColour(mention('the f4-pawn will fall'), {})).toBeNull();
    // A knight on f6 is not a pawn on f6.
    expect(mentionColour(mention('the f6-pawn'), { fen: VIENNA_2_NF6, finalFen: VIENNA_2_NF6 })).toBeNull();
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

describe('resolveMention', () => {
  const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
  const AFTER_NF3 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const mention = (text: string) => tokenizeText(text).find((s): s is PieceMention => s.kind === 'piece')!;

  it('finds the only piece of that type of the side that just moved', () => {
    expect(resolveMention(mention('open lines for the queen'), { fen: AFTER_E4, student: 'black' })).toEqual({
      side: 'white',
      square: 'd1',
    });
  });

  it('takes "your" piece from the student\'s side', () => {
    expect(resolveMention(mention('your queen'), { fen: AFTER_E4, student: 'black' })).toEqual({
      side: 'black',
      square: 'd8',
    });
  });

  it('with two such pieces, takes the one the last move moved', () => {
    const context = { fen: AFTER_NF3, lastMove: { from: 'g1', to: 'f3' } };
    expect(resolveMention(mention('Develop the knight'), context)).toEqual({ side: 'white', square: 'f3' });
  });

  it('after castling, takes the rook that castled', () => {
    // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O
    const CASTLED = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4';
    const context = { fen: CASTLED, lastMove: { from: 'e1', to: 'g1', san: 'O-O' } };
    expect(resolveMention(mention('the rook'), context)).toEqual({ side: 'white', square: 'f1' });
  });

  it('cannot resolve a bare word that names several pieces the last move did not move', () => {
    expect(resolveMention(mention('Develop the knight'), { fen: AFTER_NF3 })).toBeNull();
    expect(resolveMention(mention('the bishop'), { fen: AFTER_NF3, lastMove: { from: 'g1', to: 'f3' } })).toBeNull();
    expect(resolveMention(mention('the queen'), {})).toBeNull();
  });

  it('reads a bare word at the start position as the student\'s piece', () => {
    expect(resolveMention(mention('the queen'), { fen: START, student: 'black' })).toEqual({ side: 'black', square: 'd8' });
  });

  it('gives a mention with a square its square and colour', () => {
    expect(resolveMention(mention('the e4-pawn'), { fen: AFTER_E4 })).toEqual({ side: 'white', square: 'e4' });
    expect(resolveMention(mention('the e5-pawn'), { fen: AFTER_E4 })).toBeNull();
  });
});
