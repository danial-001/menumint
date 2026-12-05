'use client';

import { useHydrated } from '@/lib/use-hydrated';
import { useActionState, useState } from 'react';
import { createMenuAction } from '@/app/actions';
import type { FormState } from '@/domain/errors';
import { slugify } from '@/domain/validation';
import { Field, FormMessage, SubmitButton } from './form';

export function NewMenuForm({ cafeSlug }: { cafeSlug: string }) {
  const hydrated = useHydrated();
  const [state, action] = useActionState<FormState, FormData>(createMenuAction, {});
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [touched, setTouched] = useState(false);
  const f = state.fields ?? {};
  return (
    <form data-hydrated={hydrated} action={action} className="card grid items-start gap-4 p-5 sm:grid-cols-[1fr_1fr_auto]" noValidate>
      <Field label="New menu" name="nm-title" error={f.title}>
        <input id="nm-title" name="title" className="input" placeholder="e.g. Spring 2027" value={title} onChange={(e) => { setTitle(e.target.value); if (!touched) setSlug(`${cafeSlug}-${slugify(e.target.value)}`.slice(0, 60)); }} aria-invalid={!!f.title} />
      </Field>
      <Field label="Web address" name="nm-slug" error={f.slug} hint="We’ll add a short code if another restaurant uses it.">
        <input id="nm-slug" name="slug" className="input font-mono" value={slug} onChange={(e) => { setTouched(true); setSlug(e.target.value.toLowerCase()); }} aria-invalid={!!f.slug} />
      </Field>
      <input type="hidden" name="slugEdited" value={touched ? '1' : '0'} />
      <div className="sm:pt-[26px]"><SubmitButton pending="Creating…">Create menu</SubmitButton></div>
      <div className="sm:col-span-3"><FormMessage state={state} /></div>
    </form>
  );
}
