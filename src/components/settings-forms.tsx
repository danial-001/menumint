'use client';

import { useActionState, useState } from 'react';
import { Minus, Store, Target, TrendingDown, TrendingUp, TriangleAlert } from 'lucide-react';
import { deleteCafeAction, saveSettingsAction } from '@/app/actions';
import type { FormState } from '@/domain/errors';
import { CURRENCIES } from '@/domain/money';
import { Field, FormMessage, SubmitButton } from './form';

function SectionTitle({ Icon, title, text, id }: { Icon: typeof Store; title: string; text: string; id: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-oat-200 bg-cream text-espresso"><Icon size={17} aria-hidden /></span>
      <div><h2 id={id} className="text-[17px] font-semibold leading-tight">{title}</h2><p className="mt-0.5 text-[14px] text-mocha">{text}</p></div>
    </div>
  );
}

/** Shows where 0–100% margins fall for the values being typed, plus a worked example. */
function BandPreview({ healthy, thin }: { healthy: number; thin: number }) {
  const valid = Number.isFinite(healthy) && Number.isFinite(thin) && thin >= 0 && healthy <= 100 && thin < healthy;
  const burger = 67.5;
  const band = !valid ? null : burger >= healthy ? 'healthy' : burger >= thin ? 'thin' : 'low';
  return (
    <div className="rounded-xl border border-oat-200 bg-cream p-4" aria-live="polite">
      <div className="flex h-3 overflow-hidden rounded-full" aria-hidden>
        {valid ? (
          <>
            <span className="h-full bg-tomato-700 transition-[width] duration-500" style={{ width: `${thin}%` }} />
            <span className="h-full bg-saffron-400 transition-[width] duration-500" style={{ width: `${healthy - thin}%` }} />
            <span className="h-full flex-1 bg-mint-500" />
          </>
        ) : <span className="h-full w-full bg-oat-200" />}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[11px] text-mocha" aria-hidden><span>0%</span><span>50%</span><span>100%</span></div>
      <ul className="mt-3 flex flex-wrap gap-2 text-[13px]" aria-hidden>
        <li className="band band-low"><TrendingDown size={14} />Too low below {valid ? thin : '…'}%</li>
        <li className="band band-thin"><Minus size={14} />Watch from {valid ? thin : '…'}%</li>
        <li className="band band-healthy"><TrendingUp size={14} />Good from {valid ? healthy : '…'}%</li>
      </ul>
      <p className="mt-3 text-[14px] text-mocha">
        {valid
          ? <>Example: a burger at <strong className="text-espresso">{burger}%</strong> would be marked <strong className="text-espresso">{band === 'healthy' ? 'Good' : band === 'thin' ? 'Watch' : 'Too low'}</strong>.</>
          : '“Watch from” must be lower than your target.'}
      </p>
    </div>
  );
}

export function SettingsForm({ name, currency, healthyFrom, thinFrom }: { name: string; currency: string; healthyFrom: number; thinFrom: number }) {
  const [state, action] = useActionState<FormState, FormData>(saveSettingsAction, {});
  const [healthy, setHealthy] = useState(String(healthyFrom));
  const [thin, setThin] = useState(String(thinFrom));
  const [cafe, setCafe] = useState(name);
  const f = state.fields ?? {};
  return (
    <form action={action} className="grid gap-6" noValidate>
      <section id="cafe" className="card scroll-mt-24 p-6 sm:p-7" aria-labelledby="cafe-h">
        <SectionTitle Icon={Store} id="cafe-h" title="Restaurant profile" text="Shown at the top of every guest menu." />
        <div className="mt-6 flex items-center gap-4 rounded-xl border border-oat-200 p-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-espresso text-[22px] font-semibold text-white" aria-hidden>{(cafe.trim().charAt(0) || '?').toUpperCase()}</span>
          <div className="min-w-0"><p className="truncate text-[18px] font-semibold">{cafe || 'Your restaurant'}</p><p className="text-[13px] text-mocha">Prices in {currency}</p></div>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_200px]">
          <Field label="Restaurant name" name="s-name" error={f.name}><input id="s-name" name="name" className="input" value={cafe} onChange={(e) => setCafe(e.target.value)} aria-invalid={!!f.name} /></Field>
          <Field label="Currency" name="s-cur" error={f.currency}><select id="s-cur" name="currency" className="input" defaultValue={currency}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        </div>
      </section>

      <section id="margins" className="card scroll-mt-24 p-6 sm:p-7" aria-labelledby="margins-h">
        <SectionTitle Icon={Target} id="margins-h" title="Profit target" text="The margin each dish should reach. Dishes below it get a suggested price." />
        <fieldset className="mt-6 grid gap-5">
          <legend className="sr-only">Margin bands</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Target margin (%)" name="s-h" error={f.healthyFrom}><input id="s-h" name="healthyFrom" inputMode="decimal" className="input input-num" value={healthy} onChange={(e) => setHealthy(e.target.value)} /></Field>
            <Field label="Watch from (%)" name="s-t" error={f.thinFrom} hint="Below this, a dish is marked Too low."><input id="s-t" name="thinFrom" inputMode="decimal" className="input input-num" value={thin} onChange={(e) => setThin(e.target.value)} /></Field>
          </div>
          <BandPreview healthy={Number(healthy)} thin={Number(thin)} />
        </fieldset>
      </section>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-oat-200 bg-paper/90 backdrop-blur px-4 py-3 shadow-[var(--shadow-lift)]">
        <div className="mr-auto max-w-[520px]"><FormMessage state={state} /></div>
        <SubmitButton>Save settings</SubmitButton>
      </div>
    </form>
  );
}

export function DeleteCafeForm({ name }: { name: string }) {
  const [state, action] = useActionState<FormState, FormData>(deleteCafeAction, {});
  const [typed, setTyped] = useState('');
  return (
    <form id="danger" action={action} className="card scroll-mt-24 grid gap-5 border-tomato-700/40 p-6 sm:p-7" noValidate aria-labelledby="danger-h">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tomato-50 text-tomato-800"><TriangleAlert size={17} aria-hidden /></span>
        <div><h2 id="danger-h" className="text-[17px] font-semibold leading-tight text-tomato-800">Delete restaurant</h2>
          <p className="mt-0.5 text-[14px] text-mocha">Deletes your account, ingredients, recipes, menus and every published version. Printed QR codes stop working. This can’t be undone.</p></div>
      </div>
      <Field label={`Type “${name}” to confirm`} name="s-confirm" error={state.fields?.confirm}><input id="s-confirm" name="confirm" className="input max-w-[360px]" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} /></Field>
      <FormMessage state={state.fields ? {} : state} />
      <SubmitButton className="btn btn-danger justify-self-start" pending="Deleting…" disabled={typed.trim() !== name.trim()}>Delete restaurant permanently</SubmitButton>
    </form>
  );
}
