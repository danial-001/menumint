'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DomainError, type FormState } from '@/domain/errors';
import { env } from '@/lib/env';
import { sessionCookie, sessionTtl } from '@/server/auth/session';
import { errorState, requestIp, requireActor } from '@/server/current';
import { signIn, signUp } from '@/server/services/auth';
import { deleteCafe, saveSettings } from '@/server/services/cafe';
import { deleteIngredient, saveIngredient } from '@/server/services/ingredients';
import { createMenu, deleteMenu, publishMenu, saveMenu } from '@/server/services/menus';
import { deleteRecipe, saveRecipe } from '@/server/services/recipes';

const str = (form: FormData, key: string) => String(form.get(key) ?? '');

function json(form: FormData, key = 'payload') {
  const raw = form.get(key);
  if (typeof raw !== 'string' || raw.length > 100_000) throw new DomainError('INVALID_INPUT');
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new DomainError('INVALID_INPUT');
  }
}

export async function authenticate(mode: 'signin' | 'signup', _state: FormState, form: FormData): Promise<FormState> {
  try {
    const token = mode === 'signup'
      ? await signUp({ name: str(form, 'name'), cafe: str(form, 'cafe'), email: str(form, 'email'), password: str(form, 'password'), example: form.get('example') === 'on' })
      : await signIn({ email: str(form, 'email'), password: str(form, 'password') }, await requestIp());
    (await cookies()).set(sessionCookie, token, { httpOnly: true, sameSite: 'lax', secure: env.APP_URL.startsWith('https:'), path: '/', maxAge: sessionTtl });
  } catch (error) {
    return errorState(error);
  }
  redirect('/studio');
}

export async function signOut() {
  (await cookies()).delete(sessionCookie);
  redirect('/');
}

export async function saveIngredientAction(id: string | null, _state: FormState, form: FormData): Promise<FormState> {
  const actor = await requireActor();
  try {
    const { ingredient, affected } = await saveIngredient(actor, id, {
      name: str(form, 'name'), category: str(form, 'category'), packSize: str(form, 'packSize'), packUnit: str(form, 'packUnit'),
      packPrice: str(form, 'packPrice'), density: str(form, 'density'), allergens: form.getAll('allergens').map(String),
    });
    revalidatePath('/studio', 'layout');
    const impact = affected ? ` ${affected} ${affected === 1 ? 'recipe' : 'recipes'} changed cost.` : '';
    return { ok: true, message: `Saved ${ingredient.name}.${impact}` };
  } catch (error) {
    return errorState(error);
  }
}

export async function deleteIngredientAction(id: string): Promise<FormState> {
  const actor = await requireActor();
  try {
    await deleteIngredient(actor, id);
  } catch (error) {
    if (error instanceof DomainError && error.code === 'IN_USE') return { message: 'Recipes use this ingredient. Remove it from them first.' };
    return errorState(error);
  }
  revalidatePath('/studio', 'layout');
  redirect('/studio/ingredients');
}

export async function saveRecipeAction(id: string | null, _state: FormState, form: FormData): Promise<FormState> {
  const actor = await requireActor();
  let saved: { id: string };
  try {
    saved = await saveRecipe(actor, id, json(form));
  } catch (error) {
    return errorState(error);
  }
  revalidatePath('/studio', 'layout');
  if (!id) redirect(`/studio/recipes/${saved.id}?saved=1`);
  return { ok: true, message: 'Saved. The live menu changes only when you publish.' };
}

export async function deleteRecipeAction(id: string): Promise<FormState> {
  const actor = await requireActor();
  try {
    await deleteRecipe(actor, id);
  } catch (error) {
    if (error instanceof DomainError && error.code === 'IN_USE') return { message: 'This is used on a menu or by another recipe. Remove it there first.' };
    return errorState(error);
  }
  revalidatePath('/studio', 'layout');
  redirect('/studio/recipes');
}

export async function createMenuAction(_state: FormState, form: FormData): Promise<FormState> {
  const actor = await requireActor();
  let id: string;
  try {
    id = await createMenu(actor, { title: str(form, 'title'), subtitle: '', slug: str(form, 'slug'), sections: [{ title: 'Coffee', dishes: [] }] }, { suggestedSlug: form.get('slugEdited') !== '1' });
  } catch (error) {
    return errorState(error);
  }
  revalidatePath('/studio', 'layout');
  redirect(`/studio/menus/${id}`);
}

export async function saveMenuAction(id: string, _state: FormState, form: FormData): Promise<FormState> {
  const actor = await requireActor();
  try {
    await saveMenu(actor, id, json(form));
  } catch (error) {
    return errorState(error);
  }
  revalidatePath('/studio', 'layout');
  return { ok: true, message: 'Draft saved. Guests still see the live version until you publish.' };
}

export async function deleteMenuAction(id: string): Promise<FormState> {
  const actor = await requireActor();
  try {
    await deleteMenu(actor, id);
  } catch (error) {
    return errorState(error);
  }
  revalidatePath('/studio', 'layout');
  redirect('/studio/menus');
}

export async function publishMenuAction(id: string): Promise<FormState> {
  const actor = await requireActor();
  let version: { versionNo: number; slug: string };
  try {
    version = await publishMenu(actor, id);
  } catch (error) {
    return errorState(error);
  }
  revalidatePath(`/m/${version.slug}`);
  revalidatePath('/studio', 'layout');
  redirect(`/studio/menus/${id}?published=${version.versionNo}`);
}

export async function saveSettingsAction(_state: FormState, form: FormData): Promise<FormState> {
  const actor = await requireActor();
  try {
    await saveSettings(actor, { name: str(form, 'name'), currency: str(form, 'currency'), healthyFrom: str(form, 'healthyFrom'), thinFrom: str(form, 'thinFrom') });
  } catch (error) {
    return errorState(error);
  }
  revalidatePath('/studio', 'layout');
  return { ok: true, message: 'Settings saved. Publish your menus to show a new name or currency to guests.' };
}

export async function deleteCafeAction(_state: FormState, form: FormData): Promise<FormState> {
  const actor = await requireActor();
  try {
    await deleteCafe(actor, str(form, 'confirm'));
  } catch (error) {
    return errorState(error);
  }
  (await cookies()).delete(sessionCookie);
  redirect('/start?deleted=1');
}
