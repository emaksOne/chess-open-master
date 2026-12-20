import { describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import type { CoachTurn } from './coach.js';

const context = { opening: 'italian', role: 'plays', tab: 'learning', fen: 'startpos', moveHistory: [] };

function fakeCoach() {
  const turns: CoachTurn[] = [];
  let next = 0;
  const runTurn = async (turn: CoachTurn) => {
    turns.push(turn);
    turn.emit({ type: 'text', delta: 'Play ' });
    turn.emit({ type: 'annotate', arrows: [{ from: 'e2', to: 'e4', color: 'green' }], highlights: [] });
    return turn.sessionId ?? `session-${++next}`;
  };
  return { turns, runTurn };
}

async function chat(app: ReturnType<typeof buildApp>, conversationKey: string) {
  return app.inject({
    method: 'POST',
    url: '/api/chat',
    payload: { conversationKey, model: 'haiku', message: 'Best move?', context },
  });
}

describe('chat routes', () => {
  it('streams the turn as SSE events ending in done', async () => {
    const app = buildApp({ chat: fakeCoach(), logger: false });
    const res = await chat(app, 'italian:plays');

    expect(res.headers['content-type']).toBe('text/event-stream');
    expect(res.body).toBe(
      'data: {"type":"text","delta":"Play "}\n\n' +
        'data: {"type":"annotate","arrows":[{"from":"e2","to":"e4","color":"green"}],"highlights":[]}\n\n' +
        'data: {"type":"done"}\n\n',
    );
  });

  it('keeps one conversation per key and drops it on clear', async () => {
    const coach = fakeCoach();
    const app = buildApp({ chat: coach, logger: false });

    await chat(app, 'italian:plays');
    await chat(app, 'italian:plays');
    await chat(app, 'vienna:faces');
    await app.inject({ method: 'POST', url: '/api/chat/clear', payload: { conversationKey: 'italian:plays' } });
    await chat(app, 'italian:plays');

    expect(coach.turns.map((t) => t.sessionId)).toEqual([undefined, 'session-1', undefined, undefined]);
  });

  it('reports a failed turn as an error event', async () => {
    const app = buildApp({
      logger: false,
      chat: {
        runTurn: async () => {
          throw new Error('not logged in');
        },
      },
    });
    const res = await chat(app, 'italian:plays');
    expect(res.body).toBe('data: {"type":"error","message":"not logged in"}\n\n');
  });

  it('rejects a malformed request', async () => {
    const app = buildApp({ chat: fakeCoach(), logger: false });
    const res = await app.inject({ method: 'POST', url: '/api/chat', payload: { message: 'hi' } });
    expect(res.statusCode).toBe(400);
  });
});
