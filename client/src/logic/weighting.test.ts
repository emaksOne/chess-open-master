import { describe, expect, it } from 'vitest';
import { drillableLines, startDrill } from './drill';
import { DRILL_WHITE } from './fixtures';
import { seededRng } from './rng';
import { NEUTRAL_WEIGHT, lineWeight, pickLine, type LineStats, type TreeStats } from './weighting';

const stats = (attempts: number, cleanCompletions: number, cleanStreak = 0): LineStats => ({
  attempts,
  cleanCompletions,
  mistakes: attempts - cleanCompletions,
  cleanStreak,
});

function countPicks(treeStats: TreeStats, draws = 2000): Record<string, number> {
  const rng = seededRng(42);
  const counts: Record<string, number> = {};
  for (let i = 0; i < draws; i++) {
    const id = startDrill({ tree: DRILL_WHITE, stats: treeStats, rng }).line.id;
    counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

describe('Line weighting', () => {
  it('gives unseen lines a neutral weight', () => {
    expect(lineWeight(undefined)).toBe(NEUTRAL_WEIGHT);
  });

  it('is monotonic in error rate', () => {
    const weights = [0, 1, 2, 3, 4].map((clean) => lineWeight(stats(4, clean)));
    for (let i = 1; i < weights.length; i++) expect(weights[i]).toBeLessThan(weights[i - 1]);
  });

  it('shrinks with consecutive clean completions', () => {
    expect(lineWeight(stats(4, 2, 2))).toBeLessThan(lineWeight(stats(4, 2, 1)));
    expect(lineWeight(stats(4, 2, 1))).toBeLessThan(lineWeight(stats(4, 2, 0)));
  });

  it('weights a struggling line above an unseen one, and a mastered line below it', () => {
    expect(lineWeight(stats(3, 0))).toBeGreaterThan(NEUTRAL_WEIGHT);
    expect(lineWeight(stats(3, 3, 3))).toBeLessThan(NEUTRAL_WEIGHT);
  });

  it('selects weak lines more often than strong ones (seeded rng)', () => {
    const counts = countPicks({ 'main-line': stats(5, 5, 5), damiano: stats(5, 0) });
    expect(counts['damiano']).toBeGreaterThan(counts['main-line'] * 3);
    expect(Object.keys(counts).sort()).toEqual(['bishop-first', 'damiano', 'main-line', 'queen-s-pawn']);
  });

  it('picks deterministically for a given seed', () => {
    const lines = drillableLines(DRILL_WHITE);
    const a = [1, 2, 3].map(() => pickLine(lines, {}, seededRng(7)).id);
    expect(new Set(a).size).toBe(1);
  });

  it('lets an explicit lineId override weighting', () => {
    const rng = seededRng(3);
    for (let i = 0; i < 20; i++) {
      expect(startDrill({ tree: DRILL_WHITE, stats: { damiano: stats(9, 0) }, rng, lineId: 'main-line' }).line.id).toBe(
        'main-line',
      );
    }
  });
});
