import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

const url = process.argv[2] ?? process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: url, max: 1 });
const started = performance.now();
await migrate(drizzle(pool), { migrationsFolder: 'drizzle' });
console.log(`Migrations applied in ${((performance.now() - started) / 1000).toFixed(1)} s`);
await pool.end();
