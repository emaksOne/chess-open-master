/**
 * Line weighting — how likely each Line is to be drilled next. Pure TS.
 *
 * weight = (0.25 + 2 × errorRate) × 0.6^min(cleanStreak, 5), floored at 0.02
 *   errorRate   = share of attempts that were not clean (≥1 mistake)
 *   cleanStreak = consecutive clean completions, most recent first
 * Unseen lines get NEUTRAL_WEIGHT (= weight of a 37.5% error rate, no streak).
 */
import type { Rng } from './rng';
import type { Line } from './tree';

export type LineStats = {
  attempts: number;
  /** Attempts finished without a mistake. */
  cleanCompletions: number;
  /** Total rejected moves over all attempts. */
  mistakes: number;
  /** Consecutive clean completions, ending with the latest attempt. */
  cleanStreak: number;
};

/** Stats per line id, for one tree. */
export type TreeStats = Record<string, LineStats>;

export const NEUTRAL_WEIGHT = 1;
const STREAK_DECAY = 0.6;
const MAX_STREAK = 5;
const MIN_WEIGHT = 0.02;

export function lineWeight(stats: LineStats | undefined): number {
  if (!stats || stats.attempts === 0) return NEUTRAL_WEIGHT;
  const errorRate = 1 - stats.cleanCompletions / stats.attempts;
  const weight = (0.25 + 2 * errorRate) * STREAK_DECAY ** Math.min(stats.cleanStreak, MAX_STREAK);
  return Math.max(MIN_WEIGHT, weight);
}

/** Weighted random choice of a Line. */
export function pickLine(lines: Line[], stats: TreeStats, rng: Rng): Line {
  if (lines.length === 0) throw new Error('No lines to drill');
  const weights = lines.map((l) => lineWeight(stats[l.id]));
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (const [i, w] of weights.entries()) {
    r -= w;
    if (r < 0) return lines[i];
  }
  return lines[lines.length - 1];
}
