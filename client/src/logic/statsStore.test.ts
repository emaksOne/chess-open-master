import { describe, expect, it } from 'vitest';
import { createStatsStore, type KeyValueStorage } from './statsStore';

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe('Stats store', () => {
  it('starts empty', () => {
    expect(createStatsStore(memoryStorage()).forTree('italian', 'plays')).toEqual({});
  });

  it('records attempts, clean completions, mistakes and the clean streak per line', () => {
    const store = createStatsStore(memoryStorage());
    store.record('italian', 'plays', 'main-line', 0);
    store.record('italian', 'plays', 'main-line', 0);
    expect(store.forTree('italian', 'plays')['main-line']).toEqual({
      attempts: 2,
      cleanCompletions: 2,
      mistakes: 0,
      cleanStreak: 2,
    });
    store.record('italian', 'plays', 'main-line', 3);
    expect(store.forTree('italian', 'plays')['main-line']).toEqual({
      attempts: 3,
      cleanCompletions: 2,
      mistakes: 3,
      cleanStreak: 0,
    });
  });

  it('keeps trees separate', () => {
    const store = createStatsStore(memoryStorage());
    store.record('italian', 'plays', 'main-line', 1);
    expect(store.forTree('italian', 'faces')).toEqual({});
  });

  it('persists between sessions through the storage', () => {
    const storage = memoryStorage();
    createStatsStore(storage).record('vienna', 'faces', 'x', 1);
    expect(createStatsStore(storage).forTree('vienna', 'faces')['x'].attempts).toBe(1);
  });

  it('ignores corrupt stored data', () => {
    const storage = memoryStorage();
    storage.setItem('chess-trainer:stats:v1', '{not json');
    expect(createStatsStore(storage).forTree('vienna', 'faces')).toEqual({});
  });
});
