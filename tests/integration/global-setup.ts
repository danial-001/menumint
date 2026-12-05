import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import { Client } from 'pg';

export default async function setup() {
  const url = process.env.TEST_DATABASE_URL!;
  const client = new Client({ connectionString: url });
  await client.connect();
  await client.query('DROP SCHEMA IF EXISTS public CASCADE; DROP SCHEMA IF EXISTS drizzle CASCADE; CREATE SCHEMA public;');
  await client.end();
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/migrate.ts', url], { stdio: 'inherit' });
}
