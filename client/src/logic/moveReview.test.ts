import { describe, expect, it } from 'vitest';
import { LIVE, canStepBack, canStepForward, jumpTo, shownIndex, stepBack, stepForward } from './moveReview';

describe('Training move review', () => {
  it('live shows the latest move, and nothing before any move is played', () => {
    expect(shownIndex(LIVE, 2)).toBe(1);
    expect(shownIndex(LIVE, 0)).toBeNull();
  });

  it('steps back from live to the previous move', () => {
    expect(stepBack(LIVE, 2)).toEqual(jumpTo(0, 2));
    expect(shownIndex(stepBack(LIVE, 2), 2)).toBe(0);
  });

  it('cannot step back past the first played move', () => {
    expect(canStepBack(jumpTo(0, 3), 3)).toBe(false);
    expect(stepBack(jumpTo(0, 3), 3)).toEqual(jumpTo(0, 3));
    expect(canStepBack(LIVE, 1)).toBe(false);
    expect(canStepBack(LIVE, 0)).toBe(false);
    expect(canStepBack(LIVE, 2)).toBe(true);
  });

  it('steps forward, and reaching the latest move returns to live', () => {
    expect(stepForward(jumpTo(0, 3), 3)).toEqual({ index: 1, count: 3 });
    expect(stepForward(jumpTo(1, 3), 3)).toBe(LIVE);
    expect(canStepForward(jumpTo(1, 3), 3)).toBe(true);
    expect(canStepForward(LIVE, 3)).toBe(false);
    expect(stepForward(LIVE, 3)).toBe(LIVE);
  });

  it('jumps to a move; jumping to the latest move is live', () => {
    expect(jumpTo(1, 4)).toEqual({ index: 1, count: 4 });
    expect(jumpTo(3, 4)).toBe(LIVE);
    expect(jumpTo(-2, 4)).toEqual({ index: 0, count: 4 });
    expect(jumpTo(0, 1)).toBe(LIVE);
    expect(jumpTo(0, 0)).toBe(LIVE);
  });

  it('snaps back to live when a new move is played', () => {
    const reviewingFirst = stepBack(LIVE, 2);
    expect(shownIndex(reviewingFirst, 2)).toBe(0);
    expect(shownIndex(reviewingFirst, 3)).toBe(2);
    expect(canStepForward(reviewingFirst, 3)).toBe(false);
    expect(stepBack(reviewingFirst, 3)).toEqual(jumpTo(1, 3));
  });

  it('treats a view from a longer move list as live (the drill restarted)', () => {
    const view = jumpTo(3, 6);
    expect(shownIndex(view, 2)).toBe(1);
    expect(shownIndex(view, 0)).toBeNull();
    expect(canStepForward(view, 2)).toBe(false);
  });
});
