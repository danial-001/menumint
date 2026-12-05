import { randomUUID } from 'node:crypto';
import { actorFromToken, signUp } from '@/server/services/auth';

export async function newCafe(example = true, name = 'Northside Burger Co.') {
  const token = await signUp({ name: 'Sara Malik', cafe: name, email: `sara.${randomUUID()}@example.com`, password: 'correct horse battery', example });
  const actor = await actorFromToken(token);
  if (!actor) throw new Error('no actor');
  return actor;
}
