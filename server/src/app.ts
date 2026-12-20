import Fastify, { type FastifyInstance } from 'fastify';
import { registerChatRoutes, type ChatRoutesOptions } from './chat/routes.js';

/** Builds the HTTP app. Feature routes register here. */
export function buildApp(options: { chat?: ChatRoutesOptions; logger?: boolean } = {}): FastifyInstance {
  const app = Fastify({ logger: options.logger ?? true });

  app.get('/api/health', async () => ({ ok: true }));
  registerChatRoutes(app, options.chat);

  return app;
}
