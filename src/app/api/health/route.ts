import { sql } from 'drizzle-orm';
import { env } from '@/lib/env';
import { db } from '@/server/db/client';

export const dynamic = 'force-dynamic';

export async function GET() {
  let database = 'reachable';
  try {
    await db.execute(sql`select 1`);
  } catch {
    database = 'unreachable';
  }
  return Response.json({ status: database === 'reachable' ? 'ok' : 'degraded', version: env.APP_VERSION, database }, {
    status: database === 'reachable' ? 200 : 503, headers: { 'Cache-Control': 'no-store' },
  });
}
