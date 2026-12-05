import { z } from 'zod';

const postgres = z.url().refine((v) => /^postgres(?:ql)?:\/\//.test(v), 'Use a postgres:// URL');
const optional = (v: unknown) => (v === '' ? undefined : v);

export const envSchema = z.object({
  DATABASE_URL: postgres,
  JWT_SECRET: z.string().min(32),
  APP_URL: z.url().refine((v) => new URL(v).origin === v, 'Use an origin without a trailing slash'),
  APP_VERSION: z.preprocess(optional, z.string().default('development')),
  DEMO_MENU_SLUG: z.preprocess(optional, z.string().regex(/^[a-z0-9-]{3,60}$/).optional()),
  RESET_SECRET: z.preprocess(optional, z.string().min(32).optional()),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

export function readEnv(source: NodeJS.ProcessEnv) {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((i) => i.path.join('.')))];
    throw new Error(`Invalid MenuMint environment: ${names.join(', ')}`);
  }
  return parsed.data;
}

export const env = readEnv(process.env);
