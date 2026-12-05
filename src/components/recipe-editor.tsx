'use client';

import { useHydrated } from '@/lib/use-hydrated';
import { useActionState, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown, CircleAlert, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { deleteRecipeAction, saveRecipeAction } from '@/app/actions';
import { ALLERGENS, allergenLabel, deriveAllergens, wouldCycle, type AllergenGraph } from '@/domain/allergens';
import { formatPercent, lineCost, marginBand, marginPercent, suggestedPrice, type CostBook, type CostRecipe } from '@/domain/costing';
import { dishPhoto } from '@/lib/dish-photos';
import { dec } from '@/domain/decimal';
import type { FormState } from '@/domain/errors';
import { formatMoney, formatUnitPrice, type Currency } from '@/domain/money';
import { baseOf, UNITS, unitLabel, unitsFor, type Unit } from '@/domain/units';
import { AllergenIcon, AllergenList } from './allergen-chip';
import { Field, FormMessage, SubmitButton } from './form';
import { MarginBand } from './margin-band';
import { DishRow } from './menu-view';
import { LiveValue } from './motion';

const SHARE_COLORS = ['#10B981', '#F59E0B', '#6366F1', '#EC4899', '#14B8A6', '#F97316', '#8B5CF6', '#71717A'];

function MarginRing({ value, band, label }: { value: number; band: ReturnType<typeof marginBand>; label: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const color = band === 'low' ? '#DC2626' : band === 'thin' ? '#F59E0B' : '#10B981';
  return (
    <div className="relative grid size-[88px] shrink-0 place-items-center">
      <svg viewBox="0 0 84 84" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="42" cy="42" r={r} fill="none" stroke="#F4F4F5" strokeWidth="8" />
        <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)} style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(.2,.7,.2,1), stroke 300ms' }} />
      </svg>
      <div className="text-center">
        <p className="text-[10px] font-medium text-mocha">Profit</p>
        <p className="text-[16px] font-semibold"><LiveValue text={label} /></p>
      </div>
    </div>
  );
}

import type { EditorIngredient, EditorRecipe } from '@/lib/editor-data';
type Line = { key: string; ingredientId: string | null; prepId: string | null; quantity: string; unit: Unit };

let seq = 0;
const key = () => `l${++seq}`;

export function RecipeEditor({ recipe, kind: initialKind, ingredients, recipes, currency, thresholds, cafeName, onMenus }: {
  recipe: EditorRecipe | null; kind: 'dish' | 'prep'; ingredients: EditorIngredient[]; recipes: EditorRecipe[]; currency: Currency;
  thresholds: { healthyFrom: string; thinFrom: string }; cafeName: string; onMenus: string[];
}) {
  const id = recipe?.id ?? '00000000-0000-4000-8000-000000000000';
  const hydrated = useHydrated();
  const [state, action] = useActionState<FormState, FormData>(saveRecipeAction.bind(null, recipe?.id ?? null), {});
  const [delState, del] = useActionState<FormState>(deleteRecipeAction.bind(null, recipe?.id ?? ''), {});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [name, setName] = useState(recipe?.name ?? '');
  const [kind, setKind] = useState<'dish' | 'prep'>(recipe?.kind ?? initialKind);
  const [description, setDescription] = useState(recipe?.description ?? '');
  const [sellPrice, setSellPrice] = useState(recipe?.sellPrice ? dec(recipe.sellPrice).toFixed(2) : '');
  const [yieldQuantity, setYieldQuantity] = useState(recipe?.yieldQuantity ? dec(recipe.yieldQuantity).toString() : '');
  const [yieldUnit, setYieldUnit] = useState<Unit>(recipe?.yieldUnit ?? 'g');
  const [mayContain, setMayContain] = useState<string[]>(recipe?.mayContain ?? []);
  const [lines, setLines] = useState<Line[]>(() => (recipe?.lines ?? []).map((l) => ({ key: key(), ingredientId: l.ingredientId ?? null, prepId: l.prepId ?? null, quantity: dec(l.quantity).toString(), unit: l.unit })));
  const fields = state.fields ?? {};

  const ingredientMap = useMemo(() => new Map(ingredients.map((i) => [i.id, i])), [ingredients]);
  const preps = recipes.filter((r) => r.kind === 'prep' && r.id !== id);
  const draft: CostRecipe = { id, name: name || 'This recipe', kind, sellPrice: kind === 'dish' ? sellPrice || null : null, yieldQuantity: kind === 'prep' ? yieldQuantity || null : null, yieldUnit: kind === 'prep' ? yieldUnit : null, lines };
  const book: CostBook = useMemo(() => ({ ingredients: ingredientMap, recipes: new Map(recipes.map((r) => [r.id, r])) }), [ingredientMap, recipes]);
  const local: CostBook = { ...book, recipes: new Map([...book.recipes, [id, draft]]) };
  const graph: AllergenGraph = {
    ingredients: new Map(ingredients.map((i) => [i.id, { name: i.name, allergens: i.allergens }])),
    recipes: new Map([...recipes.map((r) => [r.id, { lines: r.lines }] as const), [id, { lines }]]),
  };
  const costs = lines.map((l) => { try { return lineCost(l, local, [id]); } catch { return { cost: null, error: 'Enter a number.' }; } });
  const total = costs.reduce((s, c) => (c.cost ? s.plus(c.cost) : s), dec(0));
  const hasErrors = costs.some((c) => c.error);
  let margin = null as ReturnType<typeof marginPercent>;
  try { margin = kind === 'dish' && !hasErrors ? marginPercent(sellPrice || null, total) : null; } catch { margin = null; }
  const band = marginBand(margin, thresholds);
  const validPrice = /^\d+(\.\d+)?$/.test(sellPrice) && Number(sellPrice) > 0;
  const fix = kind === 'dish' && band && band !== 'healthy' && !hasErrors ? suggestedPrice(total, thresholds.healthyFrom) : null;
  const photo = dishPhoto(name);
  const allergens = deriveAllergens(id, graph);
  let perUnit: string | null = null;
  try {
    if (kind === 'prep' && yieldQuantity && dec(yieldQuantity).gt(0) && !hasErrors) {
      const base = baseOf(yieldUnit);
      const yieldBase = dec(yieldQuantity).times(yieldUnit === 'kg' || yieldUnit === 'l' ? 1000 : 1);
      perUnit = formatUnitPrice(total.div(yieldBase), base, currency);
    }
  } catch { perUnit = null; }

  const update = (k: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === k ? { ...l, ...patch } : l)));
  const addSource = (value: string) => {
    if (!value) return;
    const [type, sourceId] = value.split(':');
    if (type === 'i') {
      const ing = ingredientMap.get(sourceId)!;
      const unit: Unit = ing.baseUnit === 'pc' ? 'pc' : ing.baseUnit;
      setLines((ls) => [...ls, { key: key(), ingredientId: sourceId, prepId: null, quantity: '', unit }]);
    } else {
      const prep = recipes.find((r) => r.id === sourceId)!;
      setLines((ls) => [...ls, { key: key(), ingredientId: null, prepId: sourceId, quantity: '', unit: baseOf(prep.yieldUnit ?? 'g') }]);
    }
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[data-line]:last-of-type input[data-qty]')?.focus());
  };
  const move = (index: number, delta: number) => setLines((ls) => {
    const next = [...ls];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    return next;
  });

  const payload = JSON.stringify({
    name, kind, description, sellPrice: kind === 'dish' ? sellPrice : '', yieldQuantity: kind === 'prep' ? yieldQuantity : '', yieldUnit: kind === 'prep' ? yieldUnit : '',
    mayContain, lines: lines.map(({ ingredientId, prepId, quantity, unit }) => ({ ingredientId, prepId, quantity, unit })),
  });
  const sourceName = (l: Line) => (l.ingredientId ? ingredientMap.get(l.ingredientId)?.name : recipes.find((r) => r.id === l.prepId)?.name) ?? 'Unknown';
  const unitOptions = (l: Line): Unit[] => {
    if (l.ingredientId) {
      const i = ingredientMap.get(l.ingredientId);
      return i ? unitsFor(i.baseUnit, Boolean(i.density)) : [...UNITS];
    }
    const p = recipes.find((r) => r.id === l.prepId);
    return p?.yieldUnit ? unitsFor(baseOf(p.yieldUnit)) : [...UNITS];
  };

  return (
    <form data-hydrated={hydrated} action={action} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]" noValidate>
      <input type="hidden" name="payload" value={payload} />
      <div className="grid min-w-0 content-start gap-6">
        <section className="card grid gap-5 p-6" aria-labelledby="basics-h">
          <h2 id="basics-h" className="sr-only">Basics</h2>
          <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
            <Field label="Name" name="r-name" error={fields.name}><input id="r-name" className="input" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!fields.name} placeholder={kind === 'dish' ? 'e.g. Banana bread' : 'e.g. House pesto'} /></Field>
            <fieldset className="field">
              <legend className="field-label mb-1.5">Type</legend>
              <div className="flex gap-1 rounded-[10px] bg-cream p-1">
                {(['dish', 'prep'] as const).map((k) => (
                  <label key={k} className={`flex min-h-[34px] items-center rounded-[8px] px-4 text-[14px] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-mint-700 ${kind === k ? 'bg-paper shadow-[var(--shadow-card)]' : 'text-mocha'}`}>
                    <input type="radio" name="kind-choice" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />{k === 'dish' ? 'Dish' : 'Prep'}
                  </label>
                ))}
              </div>
              {fields.kind && <p className="field-error">{fields.kind}</p>}
            </fieldset>
          </div>
          {kind === 'dish' ? (
            <div className="grid items-start gap-5 sm:grid-cols-[1fr_180px]">
              <Field label="Menu description" name="r-desc" error={fields.description} hint="One short line guests will read."><input id="r-desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={240} /></Field>
              <Field label={`Selling price (${currency})`} name="r-price" error={fields.sellPrice}><input id="r-price" inputMode="decimal" className="input input-num" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} aria-invalid={!!fields.sellPrice} /></Field>
            </div>
          ) : (
            <div className="grid grid-cols-[1fr_110px] gap-3 sm:max-w-[360px]">
              <Field label="This batch makes" name="r-yield" error={fields.yieldQuantity}><input id="r-yield" inputMode="decimal" className="input input-num" value={yieldQuantity} onChange={(e) => setYieldQuantity(e.target.value)} aria-invalid={!!fields.yieldQuantity} /></Field>
              <Field label="Unit" name="r-yunit"><select id="r-yunit" className="input" value={yieldUnit} onChange={(e) => setYieldUnit(e.target.value as Unit)}>{UNITS.map((u) => <option key={u} value={u}>{unitLabel(u)}</option>)}</select></Field>
            </div>
          )}
        </section>

        <section className="card p-0" aria-labelledby="lines-h">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-oat-200 px-6 py-4">
            <div>
              <h2 id="lines-h" className="display text-[20px]">Recipe</h2>
              <p className="text-[14px] text-mocha">{kind === 'dish' ? 'Quantities for one serving.' : 'Quantities for the whole batch.'}</p>
            </div>
            <label className="relative">
              <span className="sr-only">Add an ingredient or prep</span>
              <Plus size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mint-700" aria-hidden />
              <select className="input min-w-[260px] !pl-9 font-semibold text-mint-700" value="" onChange={(e) => addSource(e.target.value)} aria-describedby="lines-h">
                <option value="">Add ingredient or prep…</option>
                <optgroup label="Ingredients">{ingredients.map((i) => <option key={i.id} value={`i:${i.id}`}>{i.name}</option>)}</optgroup>
                {preps.length > 0 && <optgroup label="Preps">{preps.map((p) => <option key={p.id} value={`p:${p.id}`} disabled={wouldCycle(id, p.id, graph)}>{p.name}{wouldCycle(id, p.id, graph) ? ' (uses this recipe)' : ''}</option>)}</optgroup>}
              </select>
            </label>
          </div>
          {lines.length === 0 ? (
            <p className="px-6 py-10 text-center text-mocha">Add the first ingredient. Costs and allergens appear on the right as you go.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <caption className="sr-only">Recipe lines with quantities and costs</caption>
                <thead><tr><th scope="col" className="!pl-6">Ingredient</th><th scope="col" className="num">Quantity</th><th scope="col">Unit</th><th scope="col" className="num">Cost</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {lines.map((l, index) => {
                    const c = costs[index];
                    const err = c.error ?? fields[`lines.${index}`];
                    return (
                      <tr key={l.key} data-line className="rise-in align-top">
                        <td className="!pl-6">
                          <span className="font-medium">{sourceName(l)}</span>
                          {l.prepId && <span className="ml-2 rounded-full bg-mint-50 px-2 py-0.5 text-[12px] font-semibold text-mint-900">Prep</span>}
                          {err && <p className="mt-1 flex max-w-[360px] items-start gap-1.5 text-[13px] font-medium text-tomato-800" id={`${l.key}-err`}><CircleAlert size={14} className="mt-0.5 shrink-0" aria-hidden />{err}</p>}
                        </td>
                        <td className="num"><input data-qty aria-label={`Quantity of ${sourceName(l)}`} inputMode="decimal" className="input input-num !min-h-[38px] w-[104px]" value={l.quantity} onChange={(e) => update(l.key, { quantity: e.target.value })} aria-invalid={!!err} aria-describedby={err ? `${l.key}-err` : undefined} /></td>
                        <td><select aria-label={`Unit for ${sourceName(l)}`} className="input !min-h-[38px] w-[84px]" value={l.unit} onChange={(e) => update(l.key, { unit: e.target.value as Unit })}>{unitOptions(l).map((u) => <option key={u} value={u}>{unitLabel(u)}</option>)}</select></td>
                        <td className="num font-medium">{c.cost ? formatMoney(c.cost, currency, c.cost.lt(0.1) && !c.cost.isZero() ? 3 : 2) : '—'}</td>
                        <td className="whitespace-nowrap text-right">
                          <button type="button" className="btn btn-ghost btn-icon" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${sourceName(l)} up`}><ChevronDown size={16} className="rotate-180" aria-hidden /></button>
                          <button type="button" className="btn btn-ghost btn-icon" onClick={() => move(index, 1)} disabled={index === lines.length - 1} aria-label={`Move ${sourceName(l)} down`}><ChevronDown size={16} aria-hidden /></button>
                          <button type="button" className="btn btn-ghost btn-icon text-tomato-800" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} aria-label={`Remove ${sourceName(l)}`}><X size={16} aria-hidden /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot><tr><td className="!pl-6 font-semibold" colSpan={3}>{kind === 'dish' ? 'Cost per serving' : 'Batch cost'}</td><td className="num font-semibold">{formatMoney(total, currency)}</td><td /></tr></tfoot>
              </table>
            </div>
          )}
        </section>

        <details className="card group p-0" open={mayContain.length > 0 || undefined}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-6 py-4 [&::-webkit-details-marker]:hidden">
            <span><span className="font-semibold">May contain</span><span className="ml-2 text-[14px] text-mocha">Cross-contact you want guests to know about{mayContain.length ? ` · ${mayContain.length} set` : ''}</span></span>
            <ChevronDown size={18} className="transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="grid grid-cols-2 gap-2 border-t border-oat-200 p-6 sm:grid-cols-3">
            {ALLERGENS.map((a) => {
              const on = mayContain.includes(a.id);
              return (
                <label key={a.id} className={`flex min-h-[40px] items-center gap-2 rounded-[10px] border px-3 text-[14px] font-medium ${on ? 'border-saffron-800 text-saffron-800' : 'border-oat-200'}`}>
                  <input type="checkbox" checked={on} onChange={() => setMayContain((m) => (on ? m.filter((x) => x !== a.id) : [...m, a.id]))} className="size-4 accent-[#7A4E00]" />
                  <AllergenIcon id={a.id} size={15} />{a.label}
                </label>
              );
            })}
          </div>
        </details>
      </div>

      <aside className="grid content-start gap-4 xl:sticky xl:top-6 xl:self-start" aria-label="Live result">
        <section className="card overflow-hidden" aria-live="polite" aria-atomic="false">
          {kind === 'dish' && photo && (
            <div className="relative aspect-[16/7] overflow-hidden border-b border-oat-200">
              <Image src={photo} alt="" fill sizes="400px" className="object-cover" />
            </div>
          )}
          <div className="p-5">
          <h2 className="text-[13px] font-medium text-mocha">{kind === 'dish' ? 'Per serving' : 'Per batch'}</h2>
          {kind === 'dish' ? (
            <div className="mt-3 flex items-center gap-5">
              <MarginRing value={margin ? Number(margin.toFixed(1)) : 0} band={band} label={formatPercent(margin)} />
              <dl className="grid flex-1 gap-1.5">
                <div className="flex items-baseline justify-between rounded-lg bg-cream px-3 py-1.5"><dt className="text-[12px] text-mocha">Costs you</dt><dd className="font-mono text-[17px] font-semibold"><LiveValue text={hasErrors ? '—' : formatMoney(total, currency)} /></dd></div>
                <div className="flex items-baseline justify-between rounded-lg bg-cream px-3 py-1.5"><dt className="text-[12px] text-mocha">Price</dt><dd className="font-mono text-[17px] font-semibold">{validPrice ? formatMoney(sellPrice, currency) : '—'}</dd></div>
                <div className="flex items-baseline justify-between rounded-lg bg-cream px-3 py-1.5"><dt className="text-[12px] text-mocha">You keep</dt><dd className="font-mono text-[17px] font-semibold"><LiveValue text={!hasErrors && validPrice ? formatMoney(dec(sellPrice).minus(total), currency) : '—'} /></dd></div>
              </dl>
            </div>
          ) : (
            <dl className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-cream p-3"><dt className="text-[12px] text-mocha">Batch cost</dt><dd className="font-mono text-[18px] font-semibold"><LiveValue text={hasErrors ? '—' : formatMoney(total, currency)} /></dd></div>
              <div className="rounded-lg bg-cream p-3"><dt className="text-[12px] text-mocha">Cost per unit</dt><dd className="font-mono text-[15px] font-semibold leading-[27px]"><LiveValue text={perUnit ?? '—'} /></dd></div>
            </dl>
          )}
          {band && <p className="mt-4 flex flex-wrap items-center gap-2 text-[13.5px] text-mocha"><MarginBand band={band} />{band === 'healthy' ? `At or above your ${Number(thresholds.healthyFrom)}% target.` : band === 'thin' ? `Below your ${Number(thresholds.healthyFrom)}% target.` : `Well below target, under ${Number(thresholds.thinFrom)}%.`}</p>}
          {fix && (
            <div className="pop-in mt-3 flex items-center justify-between gap-3 rounded-lg border border-dashed border-oat-400 bg-cream px-3 py-2.5 text-[13px]">
              <span className="flex items-center gap-1.5"><Sparkles size={15} className="shrink-0 text-mint-700" aria-hidden /><span>Charge <strong className="font-mono">{formatMoney(fix, currency)}</strong> to reach {Number(thresholds.healthyFrom)}%</span></span>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setSellPrice(fix.toFixed(2))}>Use {formatMoney(fix, currency)}</button>
            </div>
          )}
          {hasErrors && <p className="mt-3 text-[14px] font-medium text-tomato-800">Fix the highlighted lines to see the cost.</p>}
          {!hasErrors && total.gt(0) && lines.length > 1 && (
            <div className="mt-4 border-t border-oat-200 pt-4">
              <p className="text-[12px] font-medium text-mocha">Where the cost goes</p>
              <div className="mt-2 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                {lines.map((l, i) => costs[i].cost && !costs[i].cost!.isZero() && <span key={l.key} className="h-full transition-[width] duration-500" style={{ width: `${costs[i].cost!.div(total).times(100).toNumber()}%`, background: SHARE_COLORS[i % SHARE_COLORS.length] }} />)}
              </div>
              <ul className="mt-2.5 grid gap-1 text-[12px]">
                {lines.map((l, i) => costs[i].cost && !costs[i].cost!.isZero() && (
                  <li key={l.key} className="flex items-center gap-2 text-mocha"><span className="size-2 shrink-0 rounded-full" style={{ background: SHARE_COLORS[i % SHARE_COLORS.length] }} aria-hidden /><span className="truncate">{sourceName(l)}</span><span className="ml-auto font-mono text-espresso">{costs[i].cost!.div(total).times(100).toFixed(0)}%</span></li>
                ))}
              </ul>
            </div>
          )}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="eyebrow">Allergens · from ingredients</h2>
          <div className="mt-3"><AllergenList contains={allergens.contains} mayContain={mayContain} /></div>
          {allergens.contains.length > 0 && (
            <ul className="relative mt-4 grid gap-2 pl-4 text-[13px] text-mocha">
              <span className="absolute bottom-1.5 left-[3px] top-1.5 w-px bg-oat-200" aria-hidden />
              {allergens.contains.map((a) => <li key={a} className="pop-in relative"><span className="absolute -left-4 top-[6px] size-[7px] rounded-full bg-saffron-400 ring-2 ring-paper" aria-hidden /><span className="font-semibold text-espresso">{allergenLabel(a)}</span> from {allergens.sources.get(a)!.join(', ')}</li>)}
            </ul>
          )}
        </section>

        {kind === 'dish' && (
          <section aria-label="Guest preview" className="dot-grid rounded-[var(--radius-card)] border border-oat-200 bg-cream p-5">
            <p className="text-[13px] font-medium text-mocha">What guests will see</p>
            <div className="mx-auto mt-3 max-w-[300px] rounded-[34px] bg-roast-950 p-2 shadow-[var(--shadow-float)]">
              <div className="overflow-hidden rounded-[27px] bg-paper">
                <div className="border-b border-oat-200 px-4 pb-3 pt-5"><p className="display text-[17px]">{cafeName}</p><p className="text-[11px] text-mocha">After you publish</p></div>
                <div className="px-4"><DishRow currency={currency} dish={{ name: name || 'Dish name', description, price: sellPrice && /^\d+(\.\d+)?$/.test(sellPrice) ? sellPrice : '0', allergens: allergens.contains, mayContain }} /></div>
              </div>
            </div>
            {onMenus.length > 0 && <p className="mt-3 text-center text-[13px] text-mocha">On {onMenus.join(', ')}. Guests see changes after you publish.</p>}
          </section>
        )}
      </aside>

      <div className="sticky bottom-0 z-10 bleed flex flex-wrap items-center justify-between gap-3 border-t border-oat-200 bg-paper/90 py-3 backdrop-blur xl:col-span-2">
        <div className="flex items-center gap-2">
          {recipe && (confirmDelete ? (
            <>
              <button type="submit" formAction={del} className="btn btn-danger btn-sm">Delete {recipe.name}</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(false)}>Keep</button>
            </>
          ) : <button type="button" className="btn btn-ghost btn-sm text-tomato-800" onClick={() => setConfirmDelete(true)}><Trash2 size={16} aria-hidden />Delete</button>)}
          <Link href="/studio/recipes" className="btn btn-ghost btn-sm">Cancel</Link>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="max-w-[520px]"><FormMessage state={delState.message ? delState : state} /></div>
          <SubmitButton>{recipe ? 'Save recipe' : kind === 'dish' ? 'Create dish' : 'Create prep'}</SubmitButton>
        </div>
      </div>
    </form>
  );
}

