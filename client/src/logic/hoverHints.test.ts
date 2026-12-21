import { describe, expect, it } from 'vitest';
import { hintPosition, hoverHint, moveHints } from './hoverHints';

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

describe('hoverHint: a square', () => {
  // Vienna, 1.e4 e5 2.Nc3 (Black to move): "the knight guards e4 … free to advance to f4".
  const vienna = { ...hintPosition(['e4', 'e5', 'Nc3']), student: 'white' as const };

  it('shows who guards an occupied square: the c3-knight guards e4', () => {
    expect(hoverHint({ kind: 'square', square: 'e4' }, vienna)).toEqual({
      highlights: ['e4'],
      arrows: [{ from: 'c3', to: 'e4', kind: 'guard' }],
    });
  });

  it('shows an empty square with the pawn that can advance to it and who controls it', () => {
    expect(hoverHint({ kind: 'square', square: 'f4' }, vienna)).toEqual({
      highlights: ['f4'],
      arrows: [
        { from: 'f2', to: 'f4', kind: 'move' },
        { from: 'e5', to: 'f4', kind: 'attacker' },
      ],
    });
  });

  it('shows the attackers of an occupied square in the occupant\'s enemy colour', () => {
    const position = hintPosition(['e4', 'e5', 'Nc3', 'Nf6']);
    expect(hoverHint({ kind: 'square', square: 'e4' }, position)).toEqual({
      highlights: ['e4'],
      arrows: [
        { from: 'c3', to: 'e4', kind: 'guard' },
        { from: 'f6', to: 'e4', kind: 'attacker' },
      ],
    });
  });
});

describe('hoverHint: lines, files and areas', () => {
  const italian = { ...hintPosition(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']), student: 'white' as const };

  it('draws a named line from its first square to its last: the c4–f7 diagonal', () => {
    expect(hoverHint({ kind: 'line', from: 'c4', to: 'f7' }, italian)).toEqual({
      highlights: [],
      arrows: [{ from: 'c4', to: 'f7', kind: 'line' }],
    });
  });

  it('draws a file from the student\'s side of the board', () => {
    expect(hoverHint({ kind: 'file', file: 'f' }, italian)).toEqual({
      highlights: [],
      arrows: [{ from: 'f1', to: 'f8', kind: 'line' }],
    });
    expect(hoverHint({ kind: 'file', file: 'e' }, { ...italian, student: 'black' })?.arrows).toEqual([
      { from: 'e8', to: 'e1', kind: 'line' },
    ]);
  });

  it('highlights every square of an area (the centre)', () => {
    expect(hoverHint({ kind: 'area', squares: ['d4', 'e4', 'd5', 'e5'] }, italian)).toEqual({
      highlights: ['d4', 'e4', 'd5', 'e5'],
      arrows: [],
    });
  });
});

describe('hoverHint: what a piece guards and where a pawn can go', () => {
  const vienna = hintPosition(['e4', 'e5', 'Nc3']);

  it('draws a guard arrow to each friendly piece it defends outside its own two back ranks', () => {
    // The c3-knight also defends a2 and d1, but those are home squares: no arrows there.
    expect(hoverHint({ kind: 'piece', square: 'c3' }, vienna)).toEqual({
      highlights: ['c3'],
      arrows: [{ from: 'c3', to: 'e4', kind: 'guard' }],
    });
  });

  it('shows how far a pawn can advance: the f-pawn is free to go to f4', () => {
    expect(hoverHint({ kind: 'piece', square: 'f2' }, vienna)).toEqual({
      highlights: ['f2'],
      arrows: [{ from: 'f2', to: 'f4', kind: 'move' }],
    });
  });

  it('shows a one-square advance for a pawn that has left its start rank', () => {
    expect(hoverHint({ kind: 'piece', square: 'e4' }, hintPosition(['e4', 'c6']))?.arrows).toEqual([
      { from: 'e4', to: 'e5', kind: 'move' },
    ]);
  });
});

describe('moveHints: the moves of one text, in order', () => {
  it('shows an alternative to the move just played from the position before it ("unlike 2.Nf3")', () => {
    const afterNc3 = hintPosition(['e4', 'e5', 'Nc3']);
    expect(moveHints([{ san: 'Nf3', number: 2, side: 'white' }], afterNc3)).toEqual([
      {
        highlights: ['g1'],
        arrows: [
          { from: 'g1', to: 'f3', kind: 'move' },
          { from: 'f3', to: 'e5', kind: 'attack' },
        ],
      },
    ]);
  });

  it('plays a line of moves on from each other ("If 6.Nxe4, then 6…Nd4!")', () => {
    const position = hintPosition(['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'Qe2', 'Nc6']);
    const [take, reply] = moveHints(
      [
        { san: 'Nxe4', number: 6, side: 'white' },
        { san: 'Nd4!', number: 6, side: 'black' },
      ],
      position,
    );
    expect(take?.arrows[0]).toEqual({ from: 'c3', to: 'e4', kind: 'move' });
    // From d4 the knight hits the c2-pawn and the queen, in the position after 6.Nxe4.
    expect(reply).toEqual({
      highlights: ['c6'],
      arrows: [
        { from: 'c6', to: 'd4', kind: 'move' },
        { from: 'd4', to: 'c2', kind: 'attack' },
        { from: 'd4', to: 'e2', kind: 'attack' },
      ],
    });
  });

  it('shows an unnumbered plan move of the side not to move ("Next Nf3")', () => {
    const position = hintPosition(['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'exf4', 'e5', 'Ne4', 'Nxe4', 'd5', 'Nf2']);
    expect(moveHints([{ san: 'Nf3' }], position)).toEqual([
      { highlights: ['g1'], arrows: [{ from: 'g1', to: 'f3', kind: 'move' }] },
    ]);
  });

  it('does not take a move written with "+" for one that gives no check', () => {
    // After 6.e3 in the Elephant line, …Bb4 is legal but only pins: it is not the "Bb4+" of the text.
    const position = hintPosition(['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Nbd7', 'cxd5', 'exd5', 'e3']);
    expect(moveHints([{ san: 'Bb4+' }], position)).toEqual([null]);
    expect(moveHints([{ san: 'Bb4' }], position)[0]?.arrows[0]).toEqual({ from: 'f8', to: 'b4', kind: 'move' });
  });

  it('accepts a "#" the text gives a move that only checks ("threatens Qxf7#")', () => {
    const position = hintPosition(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'Ng5', 'Qxg5', 'Qf3']);
    expect(moveHints([{ san: 'Qxf7#' }], position)[0]?.arrows[0]).toEqual({ from: 'f3', to: 'f7', kind: 'move' });
  });

  it('goes on with an unnumbered move of the same side after a skipped reply ("…Nd4! … and …dxe4 follows")', () => {
    const position = hintPosition(['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'Qe2', 'Nc6']);
    const hints = moveHints(
      [
        { san: 'Nxe4', number: 6, side: 'white' },
        { san: 'Nd4!', number: 6, side: 'black' },
        { san: 'dxe4', side: 'black' },
      ],
      position,
    );
    expect(hints[2]?.arrows[0]).toEqual({ from: 'd5', to: 'e4', kind: 'move' });
  });

  it('reads a run of one side\'s plan moves as a line from the position ("Black follows with …Nd7, …e6, …Ngf6")', () => {
    const position = hintPosition(['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6', 'h4', 'h6', 'h5', 'Bh7']);
    const hints = moveHints([{ san: 'Nd7', side: 'black' }, { san: 'e6', side: 'black' }, { san: 'Ngf6', side: 'black' }], position);
    expect(hints.map((h) => h && `${h.arrows[0].from}${h.arrows[0].to}`)).toEqual(['b8d7', 'e7e6', 'g8f6']);
  });

  it('follows a long line from an alternative move (the Elephant Trap)', () => {
    const position = hintPosition(['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Nbd7', 'cxd5', 'exd5', 'e3']);
    const line = [
      { san: 'Nxd5??', number: 6, side: 'white' as const },
      { san: 'Nxd5!', number: 6, side: 'black' as const },
      { san: 'Bxd8', number: 7, side: 'white' as const },
      { san: 'Bb4+', side: 'black' as const },
      { san: 'Qd2', number: 8, side: 'white' as const },
      { san: 'Bxd2+', side: 'black' as const },
      { san: 'Kxd2', number: 9, side: 'white' as const },
      { san: 'Kxd8', side: 'black' as const },
    ];
    expect(moveHints(line, position).map((h) => h && `${h.arrows[0].from}${h.arrows[0].to}`)).toEqual([
      'c3d5',
      'f6d5',
      'g5d8',
      'f8b4',
      'd1d2',
      'b4d2',
      'e1d2',
      'e8d8',
    ]);
  });
});
