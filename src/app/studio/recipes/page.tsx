import Image from 'next/image';
import { dishPhoto } from '@/lib/dish-photos';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AllergenList } from '@/components/allergen-chip';
import { MarginBand } from '@/components/margin-band';
import { EmptyState, PageHeader } from '@/components/page-header';
import { formatPercent } from '@/domain/costing';
import { formatMoney } from '@/domain/money';
import { formatQuantity } from '@/domain/units';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog, summarise } from '@/server/services/catalog';

type Props = { searchParams: Promise<{ kind?: string; band?: string }> };

function Thumb({ name }: { name: string }) {
  const src = dishPhoto(name);
  return src
    ? <span className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-oat-200"><Image src={src} alt="" fill sizes="40px" className="object-cover" /></span>
    : <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-oat-200 bg-cream text-[14px] font-semibold text-mocha" aria-hidden>{name.charAt(0)}</span>;
}

export default async function RecipesPage({ searchParams }: Props) {
  const actor = await requireActor();
  const params = await searchParams;
  const kind = params.kind === 'prep' ? 'prep' : 'dish';
  const all = summarise(await loadCatalog(db, actor.cafeId), actor);
  const ofKind = all.filter((s) => s.recipe.kind === kind);
  const rows = ofKind.filter((s) => !params.band || s.band === params.band);
  const dishes = all.filter((s) => s.recipe.kind === 'dish').length;
  const tab = (value: 'dish' | 'prep', label: string, n: number) => (
    <Link href={`/studio/recipes${value === 'prep' ? '?kind=prep' : ''}`} aria-current={kind === value ? 'page' : undefined}
      className={`inline-flex min-h-[40px] items-center gap-2 border-b-2 px-1 font-semibold ${kind === value ? 'border-mint-700 text-espresso' : 'border-transparent text-mocha hover:text-espresso'}`}>
      {label}<span className="rounded-full bg-oat-200/70 px-2 text-[12px]">{n}</span>
    </Link>
  );
  return (
    <>
      <PageHeader eyebrow="Kitchen" title="Dishes" description="Everything you sell, with what it costs you and what you keep. Preps (sauces, batters, bakes) are made in batches and used inside dishes."
        actions={<>
          <Link href="/studio/recipes/new?kind=prep" className="btn btn-secondary"><Plus size={18} aria-hidden />New prep</Link>
          <Link href="/studio/recipes/new" className="btn btn-primary"><Plus size={18} aria-hidden />New dish</Link>
        </>} />
      <nav aria-label="Recipe type" className="mb-4 flex gap-6 border-b border-oat-200">{tab('dish', 'Dishes', dishes)}{tab('prep', 'Preps', all.length - dishes)}</nav>
      {kind === 'dish' && ofKind.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[14px]" role="group" aria-label="Filter by profit">
          <span className="text-mocha">Profit:</span>
          {[['', 'All'], ['healthy', 'Good'], ['thin', 'Watch'], ['low', 'Too low']].map(([v, label]) => (
            <Link key={v} href={`/studio/recipes${v ? `?band=${v}` : ''}`} aria-current={(params.band ?? '') === v ? 'true' : undefined}
              className={`rounded-full border px-3 py-1 font-medium ${(params.band ?? '') === v ? 'border-espresso bg-espresso text-white' : 'border-oat-200 bg-paper hover:border-oat-400'}`}>{label}</Link>
          ))}
        </div>
      )}
      {ofKind.length === 0 ? (
        <EmptyState title={kind === 'dish' ? 'No dishes yet' : 'No preps yet'} text={kind === 'dish' ? 'Create a dish from your ingredients. Its cost, profit and allergens are worked out as you type.' : 'A prep is something you make in a batch, like a burger sauce or a brownie tray. Dishes can use it like an ingredient.'}
          action={<Link href={`/studio/recipes/new${kind === 'prep' ? '?kind=prep' : ''}`} className="btn btn-primary"><Plus size={18} aria-hidden />{kind === 'dish' ? 'New dish' : 'New prep'}</Link>} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <caption className="sr-only">{kind === 'dish' ? 'Dishes with cost, price, profit and allergens' : 'Preps with batch cost and allergens'}</caption>
            <thead>
              {kind === 'dish'
                ? <tr><th scope="col">Dish</th><th scope="col" className="num">Cost</th><th scope="col" className="num">Price</th><th scope="col" className="num">Profit</th><th scope="col">Allergens</th></tr>
                : <tr><th scope="col">Prep</th><th scope="col" className="num">Makes</th><th scope="col" className="num">Batch cost</th><th scope="col">Allergens</th></tr>}
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.recipe.id}>
                  <td><div className="flex items-center gap-3">{kind === 'dish' && <Thumb name={s.recipe.name} />}<div className="min-w-0"><Link className="font-medium hover:underline" href={`/studio/recipes/${s.recipe.id}`}>{s.recipe.name}</Link>{s.recipe.description && <p className="max-w-[340px] truncate text-[13px] text-mocha">{s.recipe.description}</p>}</div></div></td>
                  {kind === 'dish' ? (
                    <>
                      <td className="num">{s.errors.length ? <span className="text-tomato-800">Check lines</span> : formatMoney(s.cost, actor.currency)}</td>
                      <td className="num">{formatMoney(s.recipe.sellPrice!, actor.currency)}</td>
                      <td className="num"><MarginBand band={s.band} value={formatPercent(s.margin)} showWord={false} /></td>
                    </>
                  ) : (
                    <>
                      <td className="num font-mono text-[14px]">{formatQuantity(s.recipe.yieldQuantity!, s.recipe.yieldUnit!)}</td>
                      <td className="num">{formatMoney(s.cost, actor.currency)}</td>
                    </>
                  )}
                  <td className="min-w-[200px]"><AllergenList contains={s.allergens} mayContain={s.recipe.mayContain} size="sm" emptyText="None" /></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={5} className="py-10 text-center text-mocha">No dishes in this profit band.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
