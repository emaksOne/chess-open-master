import { describe, expect, it } from 'vitest';
import { DRILL_BLACK, DRILL_WHITE } from './fixtures';
import { GENERIC_REJECTION, drillableLines, revealMove, startDrill, submitMove, type DrillSession, type SubmitResult } from './drill';
import { seededRng } from './rng';

const rng = seededRng(1);

function play(session: DrillSession, ...moves: string[]): SubmitResult {
  let result: SubmitResult | undefined;
  for (const m of moves) {
    result = submitMove(session, m);
    session = result.session;
  }
  return result!;
}

describe('Drill session', () => {
  it('accepts the line move and plays the computer reply with its explanation', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'main-line' });
    expect(session.moveHistory).toEqual([]);
    const result = submitMove(session, 'e4');
    expect(result.kind).toBe('accepted');
    if (result.kind !== 'accepted') return;
    expect(result.move.san).toBe('e4');
    expect(result.move.explanation).toBe('Explains e4');
    expect(result.reply?.san).toBe('e5');
    expect(result.reply?.explanation).toBe('Explains e5');
    expect(result.session.moveHistory).toEqual(['e4', 'e5']);
  });

  it('accepts a listed alternative and continues along its main continuation', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'main-line' });
    const result = play(session, 'e4', 'Bc4');
    expect(result.kind).toBe('accepted');
    if (result.kind !== 'accepted') return;
    expect(result.move.label).toBe('alternative');
    expect(result.reply?.san).toBe('Nf6');
    const end = submitMove(result.session, 'd3');
    expect(end.kind).toBe('goalReached');
    if (end.kind === 'goalReached') expect(end.summary).toBe('Quiet Italian');
  });

  it("accepts the main move when drilling an alternative's line", () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'bishop-first' });
    const result = play(session, 'e4', 'Nf3');
    expect(result.kind).toBe('accepted');
    if (result.kind === 'accepted') expect(result.reply?.san).toBe('Nc6');
  });

  it("rejects a known mistake with the tree's explanation and leaves the position unchanged", () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'main-line' });
    const result = play(session, 'e4', 'Qh5');
    expect(result).toMatchObject({ kind: 'rejected', reason: 'Too early: the queen gets chased.', hintLevel: 0 });
    expect(result.session.moveHistory).toEqual(['e4', 'e5']);
  });

  it('rejects an unknown legal move with a generic reason', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'main-line' });
    const result = play(session, 'a3');
    expect(result).toMatchObject({ kind: 'rejected', reason: GENERIC_REJECTION, hintLevel: 0 });
    expect(result.session.moveHistory).toEqual([]);
  });

  it('accepts board moves given as from/to squares', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'main-line' });
    expect(submitMove(session, { from: 'e2', to: 'e4' }).kind).toBe('accepted');
  });

  it('snaps back an illegal move without counting a mistake', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'main-line' });
    const result = submitMove(session, { from: 'e2', to: 'e5' });
    expect(result.kind).toBe('illegal');
    expect(result.session.mistakes).toBe(0);
  });

  it('escalates hints: from-square after 2 failures, "Show move" after 3, reset after a correct move', () => {
    let session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'main-line' });
    session = play(session, 'e4').session;
    const first = submitMove(session, 'h3');
    expect(first).toMatchObject({ hintLevel: 0, hintSquare: undefined });
    const second = submitMove(first.session, 'Qh5');
    expect(second).toMatchObject({ hintLevel: 1, hintSquare: 'g1' });
    const third = submitMove(second.session, 'a3');
    expect(third).toMatchObject({ hintLevel: 2, hintSquare: 'g1' });
    const next = play(third.session, 'Nf3', 'a3');
    expect(next).toMatchObject({ kind: 'rejected', hintLevel: 0 });
  });

  it('reveals the expected move', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'damiano' });
    expect(revealMove(session)).toEqual({ san: 'e4', from: 'e2', to: 'e4' });
    const result = play(session, 'e4', 'Nf3');
    expect(result.kind === 'accepted' && result.reply?.san).toBe('f6');
    expect(revealMove(result.session)).toEqual({ san: 'Nxe5', from: 'f3', to: 'e5' });
  });

  it('reaches the goal with the mistake count when the punishing move is played', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'damiano' });
    const result = play(session, 'e4', 'Nf3', 'h3', 'Nxe5');
    expect(result).toMatchObject({
      kind: 'goalReached',
      goal: { kind: 'win-material', summary: 'Pawn up' },
      summary: 'Pawn up',
      mistakes: 1,
    });
    expect(result.session.finished).toBe(true);
    expect(result.session.line.id).toBe('damiano');
  });

  it('switches the drilled line to the one actually followed after an accepted move leaves it', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'damiano' });
    const branched = play(session, 'e4', 'Bc4');
    expect(branched.session.line.id).toBe('bishop-first');
    const end = submitMove(branched.session, 'd3');
    expect(end).toMatchObject({ kind: 'goalReached', summary: 'Quiet Italian' });
    expect(end.session.line.id).toBe('bishop-first');
  });

  it("rejoins the main continuation when the main move is played on an alternative's line", () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'bishop-first' });
    const result = play(session, 'e4', 'Nf3');
    expect(result.session.line.id).toBe('main-line');
    expect(result.kind === 'accepted' && result.reply?.san).toBe('Nc6');
  });

  it('keeps the picked line while the user stays on it', () => {
    const session = startDrill({ tree: DRILL_WHITE, stats: {}, rng, lineId: 'damiano' });
    expect(play(session, 'e4', 'Nf3').session.line.id).toBe('damiano');
  });

  it('lets the computer move first when the user is Black, and ends on the user move', () => {
    const session = startDrill({ tree: DRILL_BLACK, stats: {}, rng, lineId: 'queen-pawn' });
    expect(session.openingMoves.map((m) => m.san)).toEqual(['d4']);
    expect(session.moveHistory).toEqual(['d4']);
    const result = play(session, 'd5', 'e6');
    expect(result).toMatchObject({ kind: 'goalReached', summary: 'Solid', mistakes: 0 });
  });

  it('never drills lines where the user plays a mistake', () => {
    expect(drillableLines(DRILL_WHITE).map((l) => l.id)).toEqual([
      'main-line',
      'damiano',
      'bishop-first',
      'queen-s-pawn',
    ]);
  });
});
