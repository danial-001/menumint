import Link from 'next/link';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { MarginBand } from '@/components/margin-band';
import { EmptyState, PageHeader } from '@/components/page-header';
import { formatPercent } from '@/domain/costing';
import { dec } from '@/domain/decimal';
import { formatMoney, formatUnitPrice } from '@/domain/money';
import { relativeDays } from '@/lib/format';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog, summarise } from '@/server/services/catalog';
import { menuStatuses, recentPriceChanges } from '@/server/services/overview';

export default async function Overview() {
  const actor = await requireActor();
  const [catalog, menus, prices] = await Promise.all([loadCatalog(db, actor.cafeId), menuStatuses(actor), recentPriceChanges(actor)]);
  const dishes = summarise(catalog, actor).filter((s) => s.recipe.kind === 'dish');
  const priced = dishes.filter((d) => d.margin);
  const counts = { healthy: 0, thin: 0, low: 0 };
  for (const d of priced) counts[d.band!]++;
  const average = priced.length ? priced.reduce((sum, d) => sum.plus(d.margin!), dec(0)).div(priced.length) : null;
  const attention = [...priced].filter((d) => d.band !== 'healthy').sort((a, b) => a.margin!.cmp(b.margin!)).slice(0, 6);
  const pending = menus.filter((m) => m.pending > 0);
  const live = menus.filter((m) => m.liveVersion).length;

  if (!catalog.ingredients.length) {
    return (
      <>
        <PageHeader title={actor.cafeName} description="Three steps to a published menu: ingredients, recipes, then a menu." />
        <EmptyState title="Start with your ingredients" text="Add what you buy and what you pay. Recipes use them to work out costs and allergens." action={<Link href="/studio/ingredients?new=1" className="btn btn-primary">Add your first ingredient<ArrowRight size={16} aria-hidden /></Link>} />
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Overview" title={actor.cafeName} description="What needs a decision next: unpublished changes, thin margins and recent price moves." />

      {pending.map((m) => (
        <Link key={m.id} href={`/studio/menus/${m.id}/publish`} className="notice notice-attention mb-3 flex items-center justify-between gap-4 !p-4 transition-colors hover:bg-[#F9E6C2]">
          <span className="flex items-start gap-3">
            <TriangleAlert size={20} className="mt-0.5 shrink-0" aria-hidden />
            <span><strong className="font-semibold">{m.title}</strong> has {m.pending} unpublished {m.pending === 1 ? 'change' : 'changes'}{m.attention ? `, ${m.attention} about allergens` : ''}. Guests still see {m.liveVersion ? `version ${m.liveVersion}` : 'nothing yet'}.</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold">Review<ArrowRight size={16} aria-hidden /></span>
        </Link>
      ))}

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ['Dishes', String(dishes.length), `${catalog.recipes.length - dishes.length} preps`],
          ['Average margin', formatPercent(average), `${priced.length} priced dishes`],
          ['Ingredients', String(catalog.ingredients.length), 'with purchase prices'],
          ['Live menus', `${live} of ${menus.length}`, pending.length ? `${pending.length} with changes` : 'all up to date'],
        ].map(([k, v, s]) => (
          <div key={k} className="card p-5">
            <dt className="text-[14px] text-mocha">{k}</dt>
            <dd className="mt-1 text-[30px] font-semibold leading-tight tracking-tight">{v}</dd>
            <dd className="text-[13px] text-mocha">{s}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="card min-w-0 p-6" aria-labelledby="margins-h">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="margins-h" className="display text-[22px]">Margins</h2>
            <p className="text-[14px] text-mocha">Healthy from {Number(actor.healthyFrom)}% · thin from {Number(actor.thinFrom)}% · <Link className="underline" href="/studio/settings">change</Link></p>
          </div>
          {priced.length > 0 && (
            <>
              <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-oat-200" role="img" aria-label={`${counts.healthy} healthy, ${counts.thin} thin, ${counts.low} low`}>
                <span className="bg-mint-500" style={{ width: `${(counts.healthy / priced.length) * 100}%` }} />
                <span className="bg-[#E0A93B]" style={{ width: `${(counts.thin / priced.length) * 100}%` }} />
                <span className="bg-tomato-700" style={{ width: `${(counts.low / priced.length) * 100}%` }} />
              </div>
              <ul className="mt-3 flex flex-wrap gap-2" aria-hidden>
                <li><MarginBand band="healthy" value={String(counts.healthy)} /></li>
                <li><MarginBand band="thin" value={String(counts.thin)} /></li>
                <li><MarginBand band="low" value={String(counts.low)} /></li>
              </ul>
            </>
          )}
          <h3 className="mt-6 text-[15px] font-semibold">Dishes to look at</h3>
          {attention.length ? (
            <div className="mt-2 overflow-x-auto">
              <table className="table">
                <thead><tr><th scope="col">Dish</th><th scope="col" className="num">Cost</th><th scope="col" className="num">Price</th><th scope="col" className="num">Margin</th></tr></thead>
                <tbody>
                  {attention.map((d) => (
                    <tr key={d.recipe.id}>
                      <td><Link className="font-medium hover:underline" href={`/studio/recipes/${d.recipe.id}`}>{d.recipe.name}</Link></td>
                      <td className="num">{formatMoney(d.cost, actor.currency)}</td>
                      <td className="num">{formatMoney(d.recipe.sellPrice!, actor.currency)}</td>
                      <td className="num"><MarginBand band={d.band} value={formatPercent(d.margin)} showWord={false} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="mt-2 text-[15px] text-mocha">Every priced dish has a healthy margin.</p>}
        </section>

        <section className="card min-w-0 p-6" aria-labelledby="prices-h">
          <h2 id="prices-h" className="display text-[22px]">Recent price changes</h2>
          {prices.length ? (
            <ul className="mt-3 divide-y divide-oat-200">
              {prices.map((p, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-[13px] text-mocha">{relativeDays(p.changedAt)}</p>
                  </div>
                  <p className="text-right text-[14px]">
                    <span className="text-mocha line-through decoration-oat-400">{formatUnitPrice(dec(p.oldPrice).div(p.oldPackSize), p.baseUnit, actor.currency)}</span>
                    <br /><span className="font-semibold">{formatUnitPrice(dec(p.newPrice).div(p.newPackSize), p.baseUnit, actor.currency)}</span>
                  </p>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-[15px] text-mocha">When you change what you pay for an ingredient, it shows here with the recipes it affects.</p>}
        </section>
      </div>
    </>
  );
}
