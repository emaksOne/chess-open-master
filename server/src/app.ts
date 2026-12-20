import Fastify, { type FastifyInstance } from 'fastify';

/** Builds the HTTP app. Feature routes (e.g. chat, ticket 005) register here. */
export function buildApp(): FastifyInstance {
  const app = Fastify({ logger: true });

  app.get('/api/health', async () => ({ ok: true }));

  return app;
}
