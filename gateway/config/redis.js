import { createClient } from 'redis';

function getRedisUrl() {
  if (process.env.REDIS_URL) return process.env.REDIS_URL;

  const password = process.env.REDIS_PASSWORD;
  if (!password) {
    throw new Error('Set REDIS_URL or REDIS_PASSWORD in the project-root .env file.');
  }

  const host = process.env.REDIS_HOST ?? '127.0.0.1';
  const port = process.env.REDIS_PORT ?? '6379';
  const url = new URL(`redis://${host}:${port}`);
  url.password = password;
  return url.toString();
}

export const redisClient = createClient({ url: getRedisUrl() });

redisClient.on('error', (error) => {
  const reason = error.code ?? error.name ?? 'unknown error';
  console.error(`Gateway Redis connection error (${reason}).`);
});

export async function connectRedis() {
  await redisClient.connect();

  const response = await redisClient.ping();
  if (response !== 'PONG') {
    throw new Error('Redis did not return PONG.');
  }

  console.log(`Gateway connected to Redis; PING returned ${response}.`);
}

export async function closeRedis() {
  if (redisClient.isOpen) {
    await redisClient.close();
  }
}
