import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { AllergenList } from '@/components/allergen-chip';
import { IngredientForm } from '@/components/ingredient-form';
import { EmptyState, PageHeader } from '@/components/page-header';
import { UrlSheet } from '@/components/sheet';
import { dec } from '@/domain/decimal';
import { formatMoney, formatUnitPrice } from '@/domain/money';
import { formatQuantity, fromBase } from '@/domain/units';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog } from '@/server/services/catalog';

type Props = { searchParams: Promise<{ q?: string; category?: string; new?: string; edit?: string; saved?: string }> };

export default async function IngredientsPage({ searchParams }: Props) {
  const actor = await requireActor();
  const params = await searchParams;
  const catalog = await loadCatalog(db, actor.cafeId);
  const usedBy = new Map<string, number>();
  for (const r of catalog.recipes) for (const l of new Set(r.lines.map((x) => x.ingredientId).filter(Boolean))) usedBy.set(l!, (usedBy.get(l!) ?? 0) + 1);
  const categories = [...new Set(catalog.ingredients.map((i) => i.category))].sort();
  const q = params.q?.trim().toLowerCase() ?? '';
  const rows = catalog.ingredients.filter((i) => (!q || i.name.toLowerCase().includes(q)) && (!params.category || i.category === params.category));
  const editing = params.edit ? catalog.ingredients.find((i) => i.id === params.edit) : null;
  const keep = (extra: Record<string, string>) => {
    const s = new URLSearchParams();
    if (params.q) s.set('q', params.q);
    if (params.category) s.set('category', params.category);
    for (const [k, v] of Object.entries(extra)) s.set(k, v);
    const text = s.toString();
    return `/studio/ingredients${text ? `?${text}` : ''}`;
  };

  return (
    <>
      <PageHeader eyebrow="Kitchen" title="Ingredients" description="What you buy and what you pay. Allergens live here, and every recipe inherits them."
        actions={<Link href={keep({ new: '1' })} scroll={false} className="btn btn-primary"><Plus size={18} aria-hidden />Add ingredient</Link>} />

      {params.saved && <p role="status" className="notice notice-success mb-4">{params.saved}</p>}

      {catalog.ingredients.length === 0 ? (
        <EmptyState title="No ingredients yet" text="Add the first thing you buy, like espresso beans or milk, with the pack size and price on your invoice." action={<Link href={keep({ new: '1' })} scroll={false} className="btn btn-primary"><Plus size={18} aria-hidden />Add ingredient</Link>} />
      ) : (
        <div className="card overflow-hidden">
          <form className="flex flex-wrap items-center gap-3 border-b border-oat-200 p-4" role="search">
            <label className="relative min-w-[220px] flex-1">
              <span className="sr-only">Search ingredients</span>
              <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mocha" aria-hidden />
              <input name="q" defaultValue={params.q} placeholder="Search ingredients" className="input !pl-10" />
            </label>
            <label>
              <span className="sr-only">Category</span>
              <select name="category" defaultValue={params.category ?? ''} className="input min-w-[180px]">
                <option value="">All categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <button className="btn btn-secondary">Filter</button>
            {(params.q || params.category) && <Link href="/studio/ingredients" className="btn btn-ghost">Clear</Link>}
          </form>
          <div className="overflow-x-auto">
            <table className="table">
              <caption className="sr-only">Ingredients with pack prices and allergens</caption>
              <thead>
                <tr><th scope="col">Ingredient</th><th scope="col">Category</th><th scope="col" className="num">Pack</th><th scope="col" className="num">Pack price</th><th scope="col" className="num">Unit price</th><th scope="col">Contains</th><th scope="col" className="num">Used in</th></tr>
              </thead>
              <tbody>
                {rows.map((i) => (
                  <tr key={i.id}>
                    <td><Link href={keep({ edit: i.id })} scroll={false} className="font-medium hover:underline">{i.name}</Link></td>
                    <td className="text-mocha">{i.category}</td>
                    <td className="num font-mono text-[14px]">{formatQuantity(fromBase(i.packSize, i.packUnit), i.packUnit)}</td>
                    <td className="num">{formatMoney(i.packPrice, actor.currency)}</td>
                    <td className="num font-mono text-[14px] text-mocha">{formatUnitPrice(dec(i.packPrice).div(i.packSize), i.baseUnit, actor.currency)}</td>
                    <td className="min-w-[180px]"><AllergenList contains={i.allergens} size="sm" emptyText="—" /></td>
                    <td className="num text-mocha">{usedBy.get(i.id) ?? 0}</td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={7} className="py-10 text-center text-mocha">No ingredients match. <Link className="underline" href="/studio/ingredients">Clear the filter</Link></td></tr>}
              </tbody>
            </table>
          </div>
          <p className="border-t border-oat-200 px-4 py-3 text-[13px] text-mocha">{rows.length} of {catalog.ingredients.length} ingredients · demo limit 300</p>
        </div>
      )}

      {(params.new || editing) && (
        <UrlSheet title={editing ? editing.name : 'Add ingredient'} description={editing ? 'Changes apply to every recipe that uses it.' : 'Enter it as it appears on your invoice.'} closeHref={keep({})}>
          <IngredientForm key={editing?.id ?? 'new'} currency={actor.currency} categories={categories}
            ingredient={editing ? { id: editing.id, name: editing.name, category: editing.category, packUnit: editing.packUnit, packSize: editing.packSize, packPrice: editing.packPrice, density: editing.density, allergens: editing.allergens, usedBy: usedBy.get(editing.id) ?? 0 } : null} />
        </UrlSheet>
      )}
    </>
  );
}
