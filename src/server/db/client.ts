import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { env } from '@/lib/env';
import * as schema from './schema';

const globalDb = globalThis as typeof globalThis & { menumintPool?: Pool };

function pool() {
  const url = new URL(env.DATABASE_URL);
  const hosted = !['localhost', '127.0.0.1'].includes(url.hostname);
  if (hosted && url.searchParams.get('sslmode') === 'require') url.searchParams.set('sslmode', 'verify-full');
  return new Pool({ connectionString: url.href, max: hosted ? 5 : 10, connectionTimeoutMillis: 15_000, idleTimeoutMillis: 30_000 });
}

export const pgPool = globalDb.menumintPool ?? pool();
if (env.NODE_ENV !== 'production') globalDb.menumintPool = pgPool;

export const db: NodePgDatabase<typeof schema> = drizzle(pgPool, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
