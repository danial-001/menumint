import Link from 'next/link';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Carrot, ExternalLink, Percent, QrCode, ScrollText, TriangleAlert } from 'lucide-react';
import { MarginBand } from '@/components/margin-band';
import { CountUp } from '@/components/motion';
import { EmptyState, PageHeader } from '@/components/page-header';
import { formatPercent } from '@/domain/costing';
import { dec } from '@/domain/decimal';
import { formatMoney, formatUnitPrice } from '@/domain/money';
import { relativeDays } from '@/lib/format';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog, summarise } from '@/server/services/catalog';
import { menuStatuses, recentPriceChanges } from '@/server/services/overview';

const BAR = { healthy: 'bg-mint-500', thin: 'bg-saffron-400', low: 'bg-tomato-700' } as const;

export default async function Overview() {
  const actor = await requireActor();
  const [catalog, menus, prices] = await Promise.all([loadCatalog(db, actor.cafeId), menuStatuses(actor), recentPriceChanges(actor)]);
  const dishes = summarise(catalog, actor).filter((s) => s.recipe.kind === 'dish');
  const priced = dishes.filter((d) => d.margin);
  const counts = { healthy: 0, thin: 0, low: 0 };
  for (const d of priced) counts[d.band!]++;
  const average = priced.length ? priced.reduce((sum, d) => sum.plus(d.margin!), dec(0)).div(priced.length) : null;
  const attention = [...priced].filter((d) => d.band !== 'healthy').sort((a, b) => a.margin!.cmp(b.margin!)).slice(0, 6);
  const ranked = [...priced].sort((a, b) => b.margin!.cmp(a.margin!));
  const pending = menus.filter((m) => m.pending > 0);
  const live = menus.filter((m) => m.liveVersion).length;
  const healthyFrom = Number(actor.healthyFrom);

  if (!catalog.ingredients.length) {
    return (
      <>
        <PageHeader title={actor.cafeName} description="Three steps to a published menu: ingredients, recipes, then a menu." />
        <EmptyState title="Start with your ingredients" text="Add what you buy and what you pay. Recipes use them to work out costs and allergens." action={<Link href="/studio/ingredients?new=1" className="btn btn-primary">Add your first ingredient<ArrowRight size={16} aria-hidden /></Link>} />
      </>
    );
  }

  const tiles = [
    { k: 'Dishes', v: dishes.length, d: 0, suffix: '', s: `${catalog.recipes.length - dishes.length} preps`, Icon: BookOpen, tone: '#1F9E78', href: '/studio/recipes' },
    { k: 'Average margin', v: average ? Number(average.toFixed(1)) : 0, d: 1, suffix: '%', s: `${priced.length} priced dishes`, Icon: Percent, tone: '#E0A93B', href: '/studio/recipes' },
    { k: 'Ingredients', v: catalog.ingredients.length, d: 0, suffix: '', s: 'with purchase prices', Icon: Carrot, tone: '#8FD9BD', href: '/studio/ingredients' },
    { k: 'Live menus', v: live, d: 0, suffix: ` of ${menus.length}`, s: pending.length ? `${pending.length} with changes` : 'all up to date', Icon: ScrollText, tone: '#B33A26', href: '/studio/menus' },
  ];

  return (
    <>
      <PageHeader eyebrow="Overview" title={actor.cafeName} description="What needs a decision next: unpublished changes, thin margins and recent price moves." />

      {pending.map((m) => (
        <Link key={m.id} href={`/studio/menus/${m.id}/publish`} className="group mb-3 flex items-center justify-between gap-4 rounded-2xl border border-saffron-400/50 bg-[linear-gradient(90deg,var(--color-saffron-50),#FFF8EA)] p-4 text-saffron-800 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)]">
          <span className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-saffron-400 text-roast-950"><TriangleAlert size={18} aria-hidden /></span>
            <span className="pt-1.5"><strong className="font-semibold">{m.title}</strong> has {m.pending} unpublished {m.pending === 1 ? 'change' : 'changes'}{m.attention ? `, ${m.attention} about allergens` : ''}. Guests still see {m.liveVersion ? `version ${m.liveVersion}` : 'nothing yet'}.</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-saffron-800 px-3.5 py-1.5 text-[14px] font-semibold text-white">Review<ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
        </Link>
      ))}

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ k, v, d, suffix, s, Icon, tone, href }, i) => (
          <div key={k} className="card card-hover stat-tile rise-in p-5" style={{ '--tile': tone, '--d': `${i * 60}ms` } as React.CSSProperties}>
            <dt className="flex items-center justify-between text-[14px] font-medium text-mocha">
              {k}
              <Link href={href} className="-my-1 grid size-8 place-items-center rounded-lg text-mocha transition-colors hover:bg-cream hover:text-espresso" aria-label={`Open ${k.toLowerCase()}`}><Icon size={17} aria-hidden /></Link>
            </dt>
            <dd className="mt-2 text-[34px] font-semibold leading-none tracking-tight"><CountUp value={v} decimals={d} suffix={suffix} /></dd>
            <dd className="mt-2 text-[13px] text-mocha">{s}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <section className="card min-w-0 p-6" aria-labelledby="margins-h">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="margins-h" className="display text-[22px]">Margins</h2>
            <p className="text-[14px] text-mocha">Healthy from {healthyFrom}% · thin from {Number(actor.thinFrom)}% · <Link className="underline" href="/studio/settings">change</Link></p>
          </div>
          {priced.length > 0 && (
            <>
              <div className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`${counts.healthy} healthy, ${counts.thin} thin, ${counts.low} low`}>
                {(['healthy', 'thin', 'low'] as const).map((b, i) => counts[b] > 0 && <span key={b} className={`grow-x h-full first:rounded-l-full last:rounded-r-full ${BAR[b]}`} style={{ width: `${(counts[b] / priced.length) * 100}%`, '--d': `${i * 120}ms` } as React.CSSProperties} />)}
              </div>
              <ul className="mt-3 flex flex-wrap gap-2" aria-hidden>
                <li><MarginBand band="healthy" value={String(counts.healthy)} /></li>
                <li><MarginBand band="thin" value={String(counts.thin)} /></li>
                <li><MarginBand band="low" value={String(counts.low)} /></li>
              </ul>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <figure>
                  <figcaption className="text-[15px] font-semibold">Margin by dish</figcaption>
                  <ul className="mt-3 grid gap-2" aria-label="Margin by dish, highest first">
                    {ranked.map((d, i) => {
                      const m = Number(d.margin!.toFixed(1));
                      return (
                        <li key={d.recipe.id} className="grid grid-cols-[minmax(0,118px)_1fr_46px] items-center gap-2.5 text-[12px]">
                          <Link href={`/studio/recipes/${d.recipe.id}`} className="truncate text-mocha hover:text-espresso hover:underline">{d.recipe.name}</Link>
                          <span className="relative h-2 rounded-full bg-oat-200/70" aria-hidden>
                            <span className={`grow-x absolute inset-y-0 left-0 rounded-full ${BAR[d.band!]}`} style={{ width: `${Math.max(0, Math.min(100, m))}%`, '--d': `${i * 45}ms` } as React.CSSProperties} />
                            <span className="absolute -inset-y-1 w-px bg-espresso/35" style={{ left: `${healthyFrom}%` }} />
                          </span>
                          <span className="text-right font-mono font-semibold">{m.toFixed(1)}%</span>
                        </li>
                      );
                    })}
                  </ul>
                </figure>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold">Dishes to look at</h3>
                  {attention.length ? (
                    <div className="mt-2 overflow-x-auto">
                      <table className="table">
                        <thead><tr><th scope="col" className="!pl-0">Dish</th><th scope="col" className="num">Cost</th><th scope="col" className="num">Price</th><th scope="col" className="num !pr-0">Margin</th></tr></thead>
                        <tbody>
                          {attention.map((d) => (
                            <tr key={d.recipe.id}>
                              <td className="!pl-0"><Link className="font-medium hover:underline" href={`/studio/recipes/${d.recipe.id}`}>{d.recipe.name}</Link></td>
                              <td className="num">{formatMoney(d.cost, actor.currency)}</td>
                              <td className="num">{formatMoney(d.recipe.sellPrice!, actor.currency)}</td>
                              <td className="num !pr-0"><MarginBand band={d.band} value={formatPercent(d.margin)} showWord={false} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="mt-2 text-[15px] text-mocha">Every priced dish has a healthy margin.</p>}
                </div>
              </div>
            </>
          )}
        </section>

        <div className="grid min-w-0 content-start gap-6">
          <section className="card min-w-0 p-6" aria-labelledby="prices-h">
            <h2 id="prices-h" className="display text-[22px]">Recent price changes</h2>
            {prices.length ? (
              <ul className="mt-3 grid gap-2">
                {prices.map((p, i) => {
                  const before = dec(p.oldPrice).div(p.oldPackSize);
                  const after = dec(p.newPrice).div(p.newPackSize);
                  const change = before.isZero() ? null : after.minus(before).div(before).times(100);
                  const up = change && change.gt(0);
                  return (
                    <li key={i} className="flex items-center justify-between gap-3 rounded-xl bg-cream px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={`grid size-8 place-items-center rounded-lg ${up ? 'bg-tomato-50 text-tomato-800' : 'bg-mint-50 text-mint-900'}`}>{up ? <ArrowUpRight size={16} aria-hidden /> : <ArrowDownRight size={16} aria-hidden />}</span>
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-[13px] text-mocha">{relativeDays(p.changedAt)}{change ? ` · ${up ? '+' : ''}${change.toFixed(0)}%` : ''}</p>
                        </div>
                      </div>
                      <p className="text-right text-[14px]">
                        <span className="text-mocha line-through decoration-oat-400">{formatUnitPrice(before, p.baseUnit, actor.currency)}</span>
                        <br /><span className="font-semibold">{formatUnitPrice(after, p.baseUnit, actor.currency)}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="mt-3 text-[15px] text-mocha">When you change what you pay for an ingredient, it shows here with the recipes it affects.</p>}
          </section>

          <section className="roast grain relative isolate overflow-hidden rounded-[var(--radius-card)] p-6" aria-labelledby="menus-h">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_100%_0%,rgba(31,158,120,0.25),transparent_70%)]" aria-hidden />
            <h2 id="menus-h" className="display text-[22px] text-cream">Your menus</h2>
            <ul className="mt-3 grid gap-2">
              {menus.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-roast-700 bg-roast-800/80 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-cream">{m.title}</p>
                    <p className="flex items-center gap-1.5 text-[13px] text-latte">
                      {m.liveVersion ? <><span className="size-1.5 rounded-full bg-foam" aria-hidden />Version {m.liveVersion} live</> : 'Not published yet'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {m.liveVersion && <a href={`/m/${m.slug}`} className="grid size-9 place-items-center rounded-lg text-latte hover:bg-cream/10 hover:text-cream" aria-label={`Open the guest menu for ${m.title}`}><ExternalLink size={16} aria-hidden /></a>}
                    <Link href={`/studio/menus/${m.id}/qr`} className="grid size-9 place-items-center rounded-lg text-latte hover:bg-cream/10 hover:text-cream" aria-label={`QR code for ${m.title}`}><QrCode size={16} aria-hidden /></Link>
                  </div>
                </li>
              ))}
              {!menus.length && <li className="text-[14px] text-latte">No menus yet. <Link href="/studio/menus" className="font-semibold text-foam underline">Create one</Link></li>}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
