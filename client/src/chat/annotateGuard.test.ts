import { describe, expect, it } from 'vitest';
import { shouldDrawAnnotation } from './annotateGuard';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

describe('shouldDrawAnnotation', () => {
  const sent = { conversationKey: 'italian:plays', fen: START };

  it('draws when the board still shows the position the message was sent from', () => {
    expect(shouldDrawAnnotation(sent, { conversationKey: 'italian:plays', fen: START })).toBe(true);
  });

  it('drops the drawing once the board has moved to another position', () => {
    expect(shouldDrawAnnotation(sent, { conversationKey: 'italian:plays', fen: AFTER_E4 })).toBe(false);
  });

  it('drops the drawing when the user switched to another conversation', () => {
    expect(shouldDrawAnnotation(sent, { conversationKey: 'vienna:plays', fen: START })).toBe(false);
  });
});
