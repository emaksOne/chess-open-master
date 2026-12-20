/** POST /api/chat (SSE stream) and POST /api/chat/clear — spec 001 "Chat server & API". */
import type { FastifyInstance } from 'fastify';
import { buildPrompt } from './context.js';
import { runCoachTurn, type CoachTurn } from './coach.js';
import { toSse } from './events.js';
import { chatRequestSchema, clearRequestSchema, type ChatEvent } from './types.js';

export type ChatRoutesOptions = {
  /** Injectable for tests; defaults to the Agent SDK adapter. */
  runTurn?: (turn: CoachTurn) => Promise<string | undefined>;
};

export function registerChatRoutes(app: FastifyInstance, { runTurn = runCoachTurn }: ChatRoutesOptions = {}) {
  /** conversationKey ("<opening>:<role>") → Agent SDK session id. In memory; lost on restart. */
  const sessions = new Map<string, string>();

  app.post('/api/chat', async (request, reply) => {
    const parsed = chatRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.message });
    }
    const { conversationKey, model, message, context } = parsed.data;

    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    const emit = (event: ChatEvent) => {
      if (!res.writableEnded) res.write(toSse(event));
    };

    const abort = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) abort.abort();
    });

    try {
      const sessionId = await runTurn({
        sessionId: sessions.get(conversationKey),
        model,
        prompt: buildPrompt(message, context),
        emit,
        signal: abort.signal,
      });
      if (sessionId) sessions.set(conversationKey, sessionId);
      emit({ type: 'done' });
    } catch (err) {
      request.log.error(err, 'chat turn failed');
      emit({ type: 'error', message: err instanceof Error ? err.message : String(err) });
    } finally {
      res.end();
    }
  });

  app.post('/api/chat/clear', async (request, reply) => {
    const parsed = clearRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.message });
    }
    sessions.delete(parsed.data.conversationKey);
    return { ok: true };
  });
}
