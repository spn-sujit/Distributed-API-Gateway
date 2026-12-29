import { lookup } from 'node:dns/promises';
import pg from 'pg';

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required in the project-root .env file.');
}

const databaseUrl = new URL(connectionString);
const neonHost = databaseUrl.hostname;
const { address } = await lookup(neonHost, { family: 4 });

// Connect to the IPv4 address, but verify TLS against Neon's hostname.
databaseUrl.hostname = address;
databaseUrl.searchParams.delete('sslmode');

export const pool = new Pool({
  connectionString: databaseUrl.toString(),
  ssl: { servername: neonHost, rejectUnauthorized: true },
});
