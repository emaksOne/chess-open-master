import { buildApp } from './app.js';

const PORT = 3001;
const HOST = 'localhost'; // local-only, single user

const app = buildApp();

try {
  await app.listen({ port: PORT, host: HOST });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
