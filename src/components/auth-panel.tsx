'use client';

import { useHydrated } from '@/lib/use-hydrated';
import { useActionState, useState } from 'react';
import { authenticate } from '@/app/actions';
import type { FormState } from '@/domain/errors';
import { Field, FormMessage, SubmitButton } from './form';

export function AuthPanel({ initial = 'signup' }: { initial?: 'signin' | 'signup' }) {
  const [mode, setMode] = useState(initial);
  const hydrated = useHydrated();
  const [signupState, signup] = useActionState<FormState, FormData>(authenticate.bind(null, 'signup'), {});
  const [signinState, signin] = useActionState<FormState, FormData>(authenticate.bind(null, 'signin'), {});
  const tab = (value: 'signin' | 'signup', label: string) => (
    <button type="button" role="tab" id={`tab-${value}`} aria-selected={mode === value} aria-controls={`panel-${value}`}
      onClick={() => setMode(value)}
      className={`flex-1 rounded-[8px] py-2 text-[15px] font-semibold transition-colors ${mode === value ? 'bg-paper text-espresso shadow-[var(--shadow-card)]' : 'text-mocha hover:text-espresso'}`}>{label}</button>
  );
  const f = signupState.fields ?? {};
  const g = signinState.fields ?? {};
  return (
    <div className="card p-6 shadow-[var(--shadow-card)] sm:p-8" data-hydrated={hydrated}>
      <div role="tablist" aria-label="Account" className="flex gap-1 rounded-[10px] bg-cream p-1">
        {tab('signup', 'Create your café')}
        {tab('signin', 'Sign in')}
      </div>

      <form id="panel-signup" role="tabpanel" aria-labelledby="tab-signup" hidden={mode !== 'signup'} action={signup} className="mt-6 grid gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name" name="su-name" error={f.name}><input id="su-name" name="name" className="input" autoComplete="name" required aria-invalid={!!f.name} /></Field>
          <Field label="Café name" name="su-cafe" error={f.cafe}><input id="su-cafe" name="cafe" className="input" autoComplete="organization" required aria-invalid={!!f.cafe} /></Field>
        </div>
        <Field label="Email" name="su-email" error={f.email}><input id="su-email" name="email" type="email" className="input" autoComplete="email" required aria-invalid={!!f.email} /></Field>
        <Field label="Password" name="su-password" error={f.password} hint="At least 10 characters."><input id="su-password" name="password" type="password" className="input" autoComplete="new-password" required minLength={10} aria-invalid={!!f.password} /></Field>
        <label className="flex items-start gap-3 rounded-[12px] bg-mint-50 p-3.5 text-[14px] text-mint-900">
          <input type="checkbox" name="example" defaultChecked className="mt-0.5 size-4 accent-[#157A5C]" />
          <span><strong className="font-semibold">Start with the Corner Bean example</strong><br />29 ingredients, 15 dishes and a published menu with two unpublished edits to review. Delete it any time.</span>
        </label>
        <FormMessage state={signupState} />
        <SubmitButton className="btn btn-primary w-full !min-h-[46px]" pending="Setting up your café…">Create café</SubmitButton>
      </form>

      <form id="panel-signin" role="tabpanel" aria-labelledby="tab-signin" hidden={mode !== 'signin'} action={signin} className="mt-6 grid gap-4" noValidate>
        <Field label="Email" name="si-email" error={g.email}><input id="si-email" name="email" type="email" className="input" autoComplete="email" required aria-invalid={!!g.email} /></Field>
        <Field label="Password" name="si-password" error={g.password}><input id="si-password" name="password" type="password" className="input" autoComplete="current-password" required aria-invalid={!!g.password} /></Field>
        <FormMessage state={signinState} />
        <SubmitButton className="btn btn-primary w-full !min-h-[46px]" pending="Signing in…">Sign in</SubmitButton>
      </form>
    </div>
  );
}
