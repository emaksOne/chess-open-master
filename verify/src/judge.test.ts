import { describe, expect, it } from 'vitest';
import { checkmatedScore, DEFAULT_CONFIG, judgeGoal, judgeLabel } from './judge';

const cp = (v: number) => ({ type: 'cp', value: v }) as const;

describe('judgeLabel: good moves', () => {
  it('passes a good White move that keeps the eval', () => {
    // White to move at +30; after the move +20 (White POV).
    const r = judgeLabel({ label: 'good', mover: 'white', before: cp(30), after: cp(20), siblings: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(true);
  });

  it('fails a good Black move that drops 2 pawns for Black', () => {
    // White POV: before +20, after +220 → Black lost 200cp.
    const r = judgeLabel({ label: 'good', mover: 'black', before: cp(20), after: cp(220), siblings: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/loses 2\.00/);
  });
});

describe('judgeLabel: punish and decisive positions', () => {
  it('passes a punish move that plays a slower mate (still decisive)', () => {
    const r = judgeLabel(
      { label: 'punish', mover: 'white', before: { type: 'mate', value: 2 }, after: cp(900), siblings: [] },
      DEFAULT_CONFIG,
    );
    expect(r.ok).toBe(true);
  });

  it('fails a punish move that throws away the advantage', () => {
    const r = judgeLabel({ label: 'punish', mover: 'black', before: cp(-400), after: cp(0), siblings: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(false);
  });
});

describe('judgeLabel: mistakes', () => {
  it('passes a mistake clearly worse than the main-line sibling', () => {
    // Black to move. Main line keeps +30; the mistake gives White +250.
    const r = judgeLabel(
      {
        label: 'mistake',
        mover: 'black',
        before: cp(30),
        after: cp(250),
        siblings: [{ san: 'd5', label: 'good', after: cp(30) }],
      },
      DEFAULT_CONFIG,
    );
    expect(r.ok).toBe(true);
  });

  it('fails a mistake that is about as good as the main line', () => {
    const r = judgeLabel(
      {
        label: 'mistake',
        mover: 'black',
        before: cp(30),
        after: cp(60),
        siblings: [{ san: 'd5', label: 'good', after: cp(40) }],
      },
      DEFAULT_CONFIG,
    );
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/not clearly worse than d5/);
  });

  it('compares against the engine best move when the mistake has no good sibling', () => {
    const notWorse = judgeLabel({ label: 'mistake', mover: 'white', before: cp(30), after: cp(0), siblings: [] }, DEFAULT_CONFIG);
    expect(notWorse.ok).toBe(false);
    expect(notWorse.message).toMatch(/engine best/);
    const worse = judgeLabel({ label: 'mistake', mover: 'white', before: cp(30), after: cp(-200), siblings: [] }, DEFAULT_CONFIG);
    expect(worse.ok).toBe(true);
  });

  it('ignores mistake siblings when choosing the reference', () => {
    const r = judgeLabel(
      {
        label: 'mistake',
        mover: 'white',
        before: cp(30),
        after: cp(-200),
        siblings: [{ san: 'Qh5', label: 'mistake', after: cp(-250) }],
      },
      DEFAULT_CONFIG,
    );
    expect(r.ok).toBe(true);
  });
});

describe('judgeLabel: neutral', () => {
  it('does not judge neutral moves', () => {
    const r = judgeLabel({ label: 'neutral', mover: 'white', before: cp(30), after: cp(-900), siblings: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(true);
  });
});

// Fool's mate: Black has just played 2…Qh4#.
const FOOLS_MATE = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
// White is missing the queen (Black has won it outright).
const WHITE_NO_QUEEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1';
// Black's queen hangs on d4 to Nf3 — material is still level at the leaf.
const QUEEN_HANGS = 'rnb1kbnr/pppppppp/8/8/3q4/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 1';
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const goal = (kind: Parameters<typeof judgeGoal>[0]['goal']['kind']) => ({ kind, summary: 'x' });

describe('judgeGoal: mate', () => {
  it('passes when the user delivered checkmate', () => {
    const r = judgeGoal({ goal: goal('mate'), user: 'black', fen: FOOLS_MATE, eval: checkmatedScore('white'), pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(true);
  });

  it('fails when the leaf is not checkmate, even with a forced mate on the board', () => {
    const r = judgeGoal({ goal: goal('mate'), user: 'white', fen: START, eval: { type: 'mate', value: 2 }, pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/not checkmate/);
  });

  it('fails when the user is the one mated', () => {
    const r = judgeGoal({ goal: goal('mate'), user: 'white', fen: FOOLS_MATE, eval: checkmatedScore('white'), pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/user is mated/);
  });
});

describe('judgeGoal: material', () => {
  it('passes win-queen when the user is a queen up at the leaf', () => {
    const r = judgeGoal({ goal: goal('win-queen'), user: 'black', fen: WHITE_NO_QUEEN, eval: cp(-850), pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(true);
  });

  it('counts material after the engine continuation (leaf mid-exchange)', () => {
    const r = judgeGoal(
      { goal: goal('win-queen'), user: 'white', fen: QUEEN_HANGS, eval: cp(150), pv: ['f3d4', 'e7e6', 'e2e4'] },
      DEFAULT_CONFIG,
    );
    expect(r.ok).toBe(true);
    expect(r.message).toMatch(/\+9/);
  });

  it('fails win-rook when there is no swing and the eval is modest', () => {
    const r = judgeGoal({ goal: goal('win-rook'), user: 'white', fen: START, eval: cp(40), pv: ['e2e4', 'e7e5'] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/material \+0/);
  });

  it('falls back to the eval when the win lies beyond the continuation', () => {
    const r = judgeGoal({ goal: goal('win-material'), user: 'black', fen: START, eval: cp(-350), pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(true);
    expect(r.message).toMatch(/eval/);
  });

  it('accepts a forced mate for the user as a material goal', () => {
    const r = judgeGoal({ goal: goal('win-queen'), user: 'white', fen: START, eval: { type: 'mate', value: 3 }, pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(true);
  });
});

describe('judgeGoal: better-position', () => {
  it('passes when the eval favours the user by the threshold', () => {
    expect(judgeGoal({ goal: goal('better-position'), user: 'black', fen: START, eval: cp(-80), pv: [] }, DEFAULT_CONFIG).ok).toBe(true);
  });

  it('fails when the eval favours the opponent or is level', () => {
    const r = judgeGoal({ goal: goal('better-position'), user: 'black', fen: START, eval: cp(20), pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/-0\.20/);
  });
});

describe('judgeGoal: good-position', () => {
  it('passes when the position is roughly level for the user', () => {
    expect(judgeGoal({ goal: goal('good-position'), user: 'black', fen: START, eval: cp(25), pv: [] }, DEFAULT_CONFIG).ok).toBe(true);
  });

  it('fails when the user is clearly worse', () => {
    const r = judgeGoal({ goal: goal('good-position'), user: 'black', fen: START, eval: cp(60), pv: [] }, DEFAULT_CONFIG);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/good-position goal/);
  });
});
