import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { DomainError, MESSAGES } from '@/domain/errors';
import { sessionCookie } from './auth/session';
import { actorFromToken } from './services/auth';

export const currentActor = cache(async () => actorFromToken((await cookies()).get(sessionCookie)?.value));

export async function requireActor() {
  const actor = await currentActor();
  if (!actor) redirect('/start?signin=1');
  return actor;
}

export function ipAddress(h: Headers) {
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
}

export async function requestIp() {
  return ipAddress(await headers());
}

export function errorState(error: unknown) {
  if (error instanceof DomainError) return { message: MESSAGES[error.code], fields: error.fields };
  console.error(error);
  return { message: 'Something went wrong on our side. Your changes were not saved.' };
}
