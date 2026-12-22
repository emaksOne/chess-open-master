import { describe, expect, it } from 'vitest';
import { colourFor, selectionKey } from './openings';

describe('colourFor', () => {
  it.each([
    ['vienna', 'plays', 'white'],
    ['vienna', 'faces', 'black'],
    ['caro-kann', 'plays', 'black'],
    ['caro-kann', 'faces', 'white'],
    ['italian', 'plays', 'white'],
    ['italian', 'faces', 'black'],
    ['queens-gambit', 'plays', 'white'],
    ['queens-gambit', 'faces', 'black'],
    ['scotch', 'plays', 'white'],
    ['scotch', 'faces', 'black'],
    ['sicilian', 'plays', 'black'],
    ['sicilian', 'faces', 'white'],
  ] as const)('%s + %s → user is %s', (opening, role, expected) => {
    expect(colourFor(opening, role)).toBe(expected);
  });
});

describe('selectionKey', () => {
  it('identifies an (Opening, Role) as "<opening>:<role>"', () => {
    expect(selectionKey('caro-kann', 'faces')).toBe('caro-kann:faces');
  });
});
