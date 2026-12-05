import { hash, verify } from '@node-rs/argon2';
import { eq, sql } from 'drizzle-orm';
import { DomainError } from '@/domain/errors';
import { loginInput, parse, signupInput } from '@/domain/validation';
import { env } from '@/lib/env';
import { signSession, validateSession } from '@/server/auth/session';
import { db } from '@/server/db/client';
import { pgCode } from '@/server/db/errors';
import { cafes, loginAttempts, users } from '@/server/db/schema';
import { seedExampleCafe } from './example';

const hashOptions = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };
let dummyHash: Promise<string> | undefined;
const WINDOW_MS = 15 * 60_000;
const MAX_FAILURES = 5;

export async function signUp(input: unknown) {
  const data = parse(signupInput, input);
  const passwordHash = await hash(data.password, hashOptions);
  try {
    const userId = await db.transaction(async (tx) => {
      const [user] = await tx.insert(users).values({ email: data.email, name: data.name, passwordHash }).returning({ id: users.id });
      const [cafe] = await tx.insert(cafes).values({ ownerId: user.id, name: data.cafe }).returning({ id: cafes.id });
      if (data.example) await seedExampleCafe(tx, cafe.id, user.id);
      return user.id;
    });
    return signSession(userId, env.JWT_SECRET);
  } catch (error) {
    if (pgCode(error) === '23505' && String((error as { cause?: { constraint?: string } }).cause?.constraint ?? error).includes('users_email')) {
      throw new DomainError('DUPLICATE_EMAIL');
    }
    if (pgCode(error) === '23505') throw new DomainError('DUPLICATE_EMAIL');
    throw error;
  }
}

export async function signIn(input: unknown, ip: string, now = new Date()) {
  const { email, password } = parse(loginInput, input);
  const key = `login:${email}:${ip}`;
  const [attempt] = await db.select().from(loginAttempts).where(eq(loginAttempts.key, key));
  const fresh = !attempt || now.getTime() - attempt.windowStart.getTime() > WINDOW_MS;
  if (!fresh && attempt.failures >= MAX_FAILURES) throw new DomainError('THROTTLED');
  const [user] = await db.select({ id: users.id, passwordHash: users.passwordHash }).from(users).where(sql`lower(${users.email}) = ${email}`);
  const toCheck = user?.passwordHash ?? (await (dummyHash ??= hash('MenuMint sign-in comparison', hashOptions)));
  if (!(await verify(toCheck, password)) || !user) {
    await db.insert(loginAttempts).values({ key, failures: 1, windowStart: now }).onConflictDoUpdate({
      target: loginAttempts.key,
      set: fresh ? { failures: 1, windowStart: now } : { failures: sql`${loginAttempts.failures} + 1` },
    });
    throw new DomainError('INVALID_LOGIN');
  }
  await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
  return signSession(user.id, env.JWT_SECRET, now);
}

export interface Actor {
  userId: string;
  name: string;
  email: string;
  cafeId: string;
  cafeName: string;
  currency: 'USD' | 'GBP' | 'EUR' | 'PKR';
  healthyFrom: string;
  thinFrom: string;
}

export async function actorFromToken(token: string | undefined): Promise<Actor | null> {
  if (!token) return null;
  const userId = await validateSession(token, env.JWT_SECRET);
  if (!userId) return null;
  const [row] = await db
    .select({
      userId: users.id, name: users.name, email: users.email, cafeId: cafes.id, cafeName: cafes.name,
      currency: cafes.currency, healthyFrom: cafes.healthyFrom, thinFrom: cafes.thinFrom,
    })
    .from(users).innerJoin(cafes, eq(cafes.ownerId, users.id)).where(eq(users.id, userId));
  return row ?? null;
}
