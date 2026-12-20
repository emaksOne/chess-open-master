/**
 * Per-line training stats, persisted in a key-value storage (localStorage in
 * the app, an in-memory object in tests). The drill logic only sees plain
 * `TreeStats` data via `forTree`.
 */
import { selectionKey, type OpeningId, type Role } from './openings';
import type { LineStats, TreeStats } from './weighting';

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

export type StatsStore = {
  forTree(opening: OpeningId, role: Role): TreeStats;
  /** Records one finished drill of a line with its mistake count. Returns the tree's updated stats. */
  record(opening: OpeningId, role: Role, lineId: string, mistakes: number): TreeStats;
};

const STORAGE_KEY = 'chess-trainer:stats:v1';

type AllStats = Record<string, TreeStats>;

export function createStatsStore(storage: KeyValueStorage): StatsStore {
  const load = (): AllStats => {
    try {
      const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
      return parsed && typeof parsed === 'object' ? (parsed as AllStats) : {};
    } catch {
      return {};
    }
  };

  return {
    forTree(opening, role) {
      return load()[selectionKey(opening, role)] ?? {};
    },
    record(opening, role, lineId, mistakes) {
      const all = load();
      const key = selectionKey(opening, role);
      const prev: LineStats = all[key]?.[lineId] ?? { attempts: 0, cleanCompletions: 0, mistakes: 0, cleanStreak: 0 };
      const clean = mistakes === 0;
      const tree = {
        ...all[key],
        [lineId]: {
          attempts: prev.attempts + 1,
          cleanCompletions: prev.cleanCompletions + (clean ? 1 : 0),
          mistakes: prev.mistakes + mistakes,
          cleanStreak: clean ? prev.cleanStreak + 1 : 0,
        },
      };
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...all, [key]: tree }));
      return tree;
    },
  };
}
