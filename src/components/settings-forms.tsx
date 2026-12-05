'use client';

import { useActionState } from 'react';
import { deleteCafeAction, saveSettingsAction } from '@/app/actions';
import type { FormState } from '@/domain/errors';
import { CURRENCIES } from '@/domain/money';
import { Field, FormMessage, SubmitButton } from './form';

export function SettingsForm({ name, currency, healthyFrom, thinFrom }: { name: string; currency: string; healthyFrom: number; thinFrom: number }) {
  const [state, action] = useActionState<FormState, FormData>(saveSettingsAction, {});
  const f = state.fields ?? {};
  return (
    <form action={action} className="card grid gap-5 p-6" noValidate>
      <h2 className="display text-[22px]">Café</h2>
      <div className="grid gap-5 sm:grid-cols-[1fr_200px]">
        <Field label="Café name" name="s-name" error={f.name}><input id="s-name" name="name" className="input" defaultValue={name} aria-invalid={!!f.name} /></Field>
        <Field label="Currency" name="s-cur" error={f.currency}><select id="s-cur" name="currency" className="input" defaultValue={currency}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <fieldset className="grid gap-3">
        <legend className="field-label">Margin bands</legend>
        <p className="field-hint -mt-1">What counts as a healthy or thin margin for your café.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Healthy from (%)" name="s-h" error={f.healthyFrom}><input id="s-h" name="healthyFrom" inputMode="decimal" className="input input-num" defaultValue={healthyFrom} /></Field>
          <Field label="Thin from (%)" name="s-t" error={f.thinFrom} hint="Below this, a dish is marked Low."><input id="s-t" name="thinFrom" inputMode="decimal" className="input input-num" defaultValue={thinFrom} /></Field>
        </div>
      </fieldset>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary justify-self-start">Save settings</SubmitButton>
    </form>
  );
}

export function DeleteCafeForm({ name }: { name: string }) {
  const [state, action] = useActionState<FormState, FormData>(deleteCafeAction, {});
  return (
    <form action={action} className="card grid gap-4 border-tomato-700/30 p-6" noValidate>
      <h2 className="display text-[22px] text-tomato-800">Delete café</h2>
      <p className="text-mocha">Deletes your account, ingredients, recipes, menus and every published version. Printed QR codes stop working. This can’t be undone.</p>
      <Field label={`Type “${name}” to confirm`} name="s-confirm" error={state.fields?.confirm}><input id="s-confirm" name="confirm" className="input max-w-[360px]" autoComplete="off" /></Field>
      <FormMessage state={state.fields ? {} : state} />
      <SubmitButton className="btn btn-danger justify-self-start" pending="Deleting…">Delete café permanently</SubmitButton>
    </form>
  );
}
