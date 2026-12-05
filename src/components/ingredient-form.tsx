'use client';

import { useHydrated } from '@/lib/use-hydrated';
import { useActionState, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { deleteIngredientAction, saveIngredientAction } from '@/app/actions';
import { ALLERGENS } from '@/domain/allergens';
import { dec } from '@/domain/decimal';
import type { FormState } from '@/domain/errors';
import { formatUnitPrice, type Currency } from '@/domain/money';
import { baseOf, fromBase, UNITS, unitLabel, type Unit } from '@/domain/units';
import { AllergenIcon } from './allergen-chip';
import { Field, FormMessage, SubmitButton } from './form';

export interface IngredientValue {
  id: string; name: string; category: string; packUnit: Unit; packSize: string; packPrice: string; density: string | null; allergens: string[]; usedBy: number;
}

export function IngredientForm({ ingredient, categories, currency }: { ingredient: IngredientValue | null; categories: string[]; currency: Currency }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [state, action] = useActionState<FormState, FormData>(saveIngredientAction.bind(null, ingredient?.id ?? null), {});
  const [delState, del] = useActionState<FormState>(deleteIngredientAction.bind(null, ingredient?.id ?? ''), {});
  const [confirm, setConfirm] = useState(false);
  const [unit, setUnit] = useState<Unit>(ingredient?.packUnit ?? 'kg');
  const [size, setSize] = useState(ingredient ? fromBase(ingredient.packSize, ingredient.packUnit).toString() : '1');
  const [price, setPrice] = useState(ingredient ? dec(ingredient.packPrice).toFixed(2) : '');
  const [density, setDensity] = useState(ingredient?.density ? dec(ingredient.density).toString() : '');
  const f = state.fields ?? {};

  useEffect(() => {
    if (state.ok) router.push(`/studio/ingredients?saved=${encodeURIComponent(state.message ?? 'Saved')}`, { scroll: false });
  }, [state, router]);

  const perUnit = useMemo(() => {
    try {
      if (!price || !size || dec(size).lte(0)) return null;
      return formatUnitPrice(dec(price).div(dec(size).times(unit === 'kg' || unit === 'l' ? 1000 : 1)), baseOf(unit), currency);
    } catch {
      return null;
    }
  }, [price, size, unit, currency]);

  return (
    <form data-hydrated={hydrated} action={action} className="grid gap-5" noValidate>
      <Field label="Name" name="name" error={f.name}><input id="name" name="name" className="input" defaultValue={ingredient?.name} required autoFocus aria-invalid={!!f.name} /></Field>
      <Field label="Category" name="category" error={f.category} hint="Used to group the list.">
        <input id="category" name="category" className="input" list="categories" defaultValue={ingredient?.category ?? ''} required aria-invalid={!!f.category} />
        <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      </Field>

      <fieldset className="rounded-[14px] border border-oat-200 bg-paper p-4">
        <legend className="px-1 text-[14px] font-semibold">What you pay</legend>
        <div className="grid grid-cols-[1fr_110px] gap-3">
          <Field label="Pack size" name="packSize" error={f.packSize}><input id="packSize" name="packSize" inputMode="decimal" className="input input-num" value={size} onChange={(e) => setSize(e.target.value)} aria-invalid={!!f.packSize} /></Field>
          <Field label="Unit" name="packUnit" error={f.packUnit}>
            <select id="packUnit" name="packUnit" className="input" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
              {UNITS.map((u) => <option key={u} value={u}>{unitLabel(u)}</option>)}
            </select>
          </Field>
        </div>
        <div className="mt-3">
          <Field label={`Pack price (${currency})`} name="packPrice" error={f.packPrice} hint={perUnit ? `= ${perUnit}` : 'The price on your supplier invoice.'}>
            <input id="packPrice" name="packPrice" inputMode="decimal" className="input input-num" value={price} onChange={(e) => setPrice(e.target.value)} aria-invalid={!!f.packPrice} />
          </Field>
        </div>
        {ingredient && ingredient.usedBy > 0 && <p className="mt-3 text-[13px] text-mocha">Used directly in {ingredient.usedBy} {ingredient.usedBy === 1 ? 'recipe' : 'recipes'}. A new price updates their costs straight away.</p>}
      </fieldset>

      {baseOf(unit) !== 'pc' && (
        <Field label="Density (g per ml)" name="density" error={f.density} hint="Optional. Only needed if recipes measure this by both weight and volume (water and milk ≈ 1.03).">
          <input id="density" name="density" inputMode="decimal" className="input input-num max-w-[160px]" value={density} onChange={(e) => setDensity(e.target.value)} aria-invalid={!!f.density} />
        </Field>
      )}

      <fieldset>
        <legend className="field-label">Contains</legend>
        <p className="field-hint mb-3">Every dish using this ingredient shows these labels. You never tick allergens on a dish.</p>
        <div className="grid grid-cols-2 gap-2">
          {ALLERGENS.map((a) => (
            <label key={a.id} className="flex min-h-[42px] items-center gap-2.5 rounded-[10px] border border-oat-200 bg-paper px-3 text-[14px] font-medium transition-colors has-[:checked]:border-saffron-800 has-[:checked]:bg-saffron-50 has-[:checked]:text-saffron-800">
              <input type="checkbox" name="allergens" value={a.id} defaultChecked={ingredient?.allergens.includes(a.id)} className="size-4 accent-[#7A4E00]" />
              <AllergenIcon id={a.id} size={16} />{a.label}
            </label>
          ))}
        </div>
      </fieldset>

      <FormMessage state={state} />
      <div className="sticky bottom-0 -mx-6 -mb-6 flex items-center justify-between gap-3 border-t border-oat-200 bg-cream px-6 py-4">
        {ingredient ? (
          confirm ? (
            <span className="flex items-center gap-2">
              <button type="submit" formAction={del} className="btn btn-danger btn-sm">Delete {ingredient.name}</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm(false)}>Keep</button>
            </span>
          ) : <button type="button" className="btn btn-ghost btn-sm text-tomato-800" onClick={() => setConfirm(true)}><Trash2 size={16} aria-hidden />Delete</button>
        ) : <span />}
        <SubmitButton>{ingredient ? 'Save changes' : 'Add ingredient'}</SubmitButton>
      </div>
      {delState.message && <p role="alert" className="notice notice-error">{delState.message}</p>}
    </form>
  );
}
