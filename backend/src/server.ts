import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

async function main() {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL database.');
  } catch (err) {
    console.warn('Warning: Could not connect to PostgreSQL on startup:', (err as Error).message);
  }

  app.listen(env.port, () => {
    console.log(`KaamConnect API server listening on http://localhost:${env.port}`);
  });
}

main();
