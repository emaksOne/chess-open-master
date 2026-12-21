import { describe, expect, it } from 'vitest';
import type { Square } from 'chess.js';
import {
  clickSquare,
  endDrag,
  isOwnPiece,
  pieceTypeAt,
  startDrag,
  targetsFrom,
  type ClickInput,
  type Selection,
} from './moveSelection';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** 1.e4 d5 — White can take on d5. */
const CAPTURE_FEN = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2';
/** Both sides may castle either way. */
const CASTLING_FEN = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
/** White pawn on a7 can promote on a8 or by taking on b8. */
const PROMOTION_FEN = '1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1';

function click(clicked: ClickInput['clicked'], overrides: Partial<ClickInput> = {}) {
  return clickSquare({ fen: START_FEN, userColour: 'white', selection: null, inputAllowed: true, clicked, ...overrides });
}

describe('Move selection', () => {
  it("clicking one of the user's pieces selects it and lists its legal targets", () => {
    const result = click('g1');
    expect(result.move).toBeUndefined();
    expect(result.selection?.square).toBe('g1');
    expect(result.selection?.targets).toEqual(
      expect.arrayContaining([
        { square: 'f3', capture: false },
        { square: 'h3', capture: false },
      ]),
    );
    expect(result.selection?.targets).toHaveLength(2);
  });

  it('clicking a target submits that move and clears the selection', () => {
    const selected = click('g1').selection;
    const result = click('f3', { selection: selected });
    expect(result.move).toEqual({ from: 'g1', to: 'f3' });
    expect(result.selection).toBeNull();
  });

  it('clicking another of the user\'s pieces moves the selection there', () => {
    const result = click('b1', { selection: click('g1').selection });
    expect(result.move).toBeUndefined();
    expect(result.selection?.square).toBe('b1');
    expect(result.selection?.targets.map((t) => t.square).sort()).toEqual(['a3', 'c3']);
  });

  it.each([
    ['the selected piece again', 'g1'],
    ['an empty square without a dot', 'e5'],
    ["an opponent's piece out of reach", 'g8'],
  ] as const)('clicking %s clears the selection', (_, square) => {
    const result = click(square, { selection: click('g1').selection });
    expect(result).toEqual({ selection: null });
  });

  it("never selects the opponent's pieces", () => {
    expect(click('b8')).toEqual({ selection: null });
  });

  it('selects nothing while the board takes no moves', () => {
    expect(click('g1', { inputAllowed: false })).toEqual({ selection: null });
  });

  it("selects nothing when it is not the user's turn", () => {
    expect(click('g8', { userColour: 'black' })).toEqual({ selection: null });
    expect(click('g1', { userColour: 'black' })).toEqual({ selection: null });
  });

  it('flags capture targets', () => {
    const targets = click('e4', { fen: CAPTURE_FEN }).selection?.targets;
    expect(targets).toEqual(expect.arrayContaining([{ square: 'd5', capture: true }, { square: 'e5', capture: false }]));
    expect(click('d5', { fen: CAPTURE_FEN, selection: click('e4', { fen: CAPTURE_FEN }).selection }).move).toEqual({
      from: 'e4',
      to: 'd5',
    });
  });

  it('offers castling as a king move to its destination square', () => {
    const selection = click('e1', { fen: CASTLING_FEN }).selection;
    expect(selection?.targets.map((t) => t.square).sort()).toEqual(['c1', 'd1', 'f1', 'g1']);
    expect(click('g1', { fen: CASTLING_FEN, selection }).move).toEqual({ from: 'e1', to: 'g1' });
  });

  it('gives promotion squares once each and submits a plain from/to move', () => {
    const selection = click('a7', { fen: PROMOTION_FEN }).selection;
    expect(selection?.targets).toEqual([
      { square: 'a8', capture: false },
      { square: 'b8', capture: true },
    ]);
    expect(click('a8', { fen: PROMOTION_FEN, selection }).move).toEqual({ from: 'a7', to: 'a8' });
  });
});

describe('targetsFrom (drag-start dots)', () => {
  it('lists the legal targets of the piece on a square', () => {
    expect(targetsFrom(CAPTURE_FEN, 'e4')).toEqual(
      expect.arrayContaining([{ square: 'd5', capture: true }, { square: 'e5', capture: false }]),
    );
    expect(targetsFrom(CAPTURE_FEN, 'e4')).toHaveLength(2);
  });

  it('lists nothing for an empty square', () => {
    expect(targetsFrom(START_FEN, 'e4')).toEqual([]);
  });
});

describe('pieces', () => {
  it("gives react-chessboard's code for the piece on a square", () => {
    expect(pieceTypeAt(START_FEN, 'g1')).toBe('wN');
    expect(pieceTypeAt(START_FEN, 'e8')).toBe('bK');
    expect(pieceTypeAt(START_FEN, 'e4')).toBe('');
  });

  it("tells the user's own pieces apart", () => {
    expect(isOwnPiece(START_FEN, 'white', 'g1')).toBe(true);
    expect(isOwnPiece(START_FEN, 'white', 'g8')).toBe(false);
    expect(isOwnPiece(START_FEN, 'black', 'g8')).toBe(true);
    expect(isOwnPiece(START_FEN, 'white', 'e4')).toBe(false);
  });
});

/**
 * A mouse click on a piece can also start a 1px drag: the board then reports
 * drag start, a drop on the same square, and then the click itself.
 */
describe('Press and release (drag)', () => {
  const turn = { fen: START_FEN, userColour: 'white' as const, inputAllowed: true };
  const T0 = 1_000;

  /** Press on `square`, release on `target`, then the click the browser fires on `square`. */
  function pressReleaseClick(square: Square, target: Square | null, selection: Selection | null) {
    const pressed = startDrag({ ...turn, selection, square });
    const released = endDrag({ ...turn, press: pressed.press, selection: pressed.selection, target, now: T0 });
    const clicked = clickSquare({
      ...turn,
      selection: released.selection,
      clicked: square,
      settled: released.settled,
      now: T0 + 10,
    });
    return { pressed, released, clicked };
  }

  it('pressing an unselected piece selects it and shows its targets', () => {
    const { pressed } = pressReleaseClick('g1', 'g1', null);
    expect(pressed.selection?.square).toBe('g1');
    expect(pressed.selection?.targets.map((t) => t.square).sort()).toEqual(['f3', 'h3']);
  });

  it('a press and release on an unselected piece leaves it selected, click included', () => {
    const { released, clicked } = pressReleaseClick('g1', 'g1', null);
    expect(released.selection?.square).toBe('g1');
    expect(clicked.selection?.square).toBe('g1');
    expect(clicked.move).toBeUndefined();
  });

  it('a press and release on the selected piece clears the selection, click included', () => {
    const selected = click('g1').selection;
    const { released, clicked } = pressReleaseClick('g1', 'g1', selected);
    expect(released.selection).toBeNull();
    expect(clicked.selection).toBeNull();
  });

  it('dragging to a target submits the move', () => {
    const pressed = startDrag({ ...turn, selection: null, square: 'g1' });
    const released = endDrag({ ...turn, press: pressed.press, selection: pressed.selection, target: 'f3', now: T0 });
    expect(released.move).toEqual({ from: 'g1', to: 'f3' });
    expect(released.selection).toBeNull();
  });

  it('dropping off the board clears the selection', () => {
    const pressed = startDrag({ ...turn, selection: null, square: 'g1' });
    expect(endDrag({ ...turn, press: pressed.press, selection: pressed.selection, target: null, now: T0 })).toEqual({
      selection: null,
    });
  });

  it("nothing can be pressed while the board takes no moves or on the opponent's pieces", () => {
    expect(startDrag({ ...turn, inputAllowed: false, selection: null, square: 'g1' })).toEqual({
      selection: null,
      press: null,
    });
    expect(startDrag({ ...turn, selection: null, square: 'g8' })).toEqual({ selection: null, press: null });
  });

  it('a later click on the settled square is a new click', () => {
    const { released } = pressReleaseClick('g1', 'g1', null);
    const later = clickSquare({ ...turn, selection: released.selection, clicked: 'g1', settled: released.settled, now: T0 + 5_000 });
    expect(later.selection).toBeNull();
  });
});
