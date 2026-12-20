import { describe, expect, it } from 'vitest';
import { annotateEvent, toSse } from './events.js';

describe('annotateEvent', () => {
  it('maps annotate_board tool input to an annotate event', () => {
    expect(
      annotateEvent({
        arrows: [{ from: 'e2', to: 'e4', color: 'green' }],
        highlights: [{ square: 'f7', color: 'red' }],
      }),
    ).toEqual({
      type: 'annotate',
      arrows: [{ from: 'e2', to: 'e4', color: 'green' }],
      highlights: [{ square: 'f7', color: 'red' }],
    });
  });

  it('fills missing arrows/highlights with empty lists', () => {
    expect(annotateEvent({ highlights: [{ square: 'd5', color: 'blue' }] })).toEqual({
      type: 'annotate',
      arrows: [],
      highlights: [{ square: 'd5', color: 'blue' }],
    });
  });
});

describe('toSse', () => {
  it('frames an event as one SSE data message', () => {
    expect(toSse({ type: 'text', delta: 'Hi\nthere' })).toBe('data: {"type":"text","delta":"Hi\\nthere"}\n\n');
  });
});
