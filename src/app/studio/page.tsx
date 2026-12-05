import Link from 'next/link';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpenCheck, Carrot, CircleAlert, ExternalLink, FileClock, QrCode, ScrollText } from 'lucide-react';
import { DishGrid, type DishCardData } from '@/components/dish-grid';
import { CountUp } from '@/components/motion';
import { PageHeader } from '@/components/page-header';
import { allergenLabel } from '@/domain/allergens';
import { suggestedPrice } from '@/domain/costing';
import { dec } from '@/domain/decimal';
import { formatMoney, formatUnitPrice } from '@/domain/money';
import { dishPhoto, dishTone } from '@/lib/dish-photos';
import { relativeDays } from '@/lib/format';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog, summarise, type Catalog } from '@/server/services/catalog';
import { menuStatuses, recentPriceChanges } from '@/server/services/overview';

/** Every recipe that uses an ingredient, directly or through any depth of preps. */
function usersOf(catalog: Catalog, ingredientName: string) {
  const ingredient = catalog.ingredients.find((i) => i.name === ingredientName);
  const users = new Set(catalog.recipes.filter((r) => r.lines.some((l) => l.ingredientId === ingredient?.id)).map((r) => r.id));
  for (let grew = true; grew;) {
    grew = false;
    for (const r of catalog.recipes) {
      if (!users.has(r.id) && r.lines.some((l) => l.prepId && users.has(l.prepId))) { users.add(r.id); grew = true; }
    }
  }
  return users;
}

export default async function Overview({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const actor = await requireActor();
  const [{ show }, catalog, menus, prices] = await Promise.all([searchParams, loadCatalog(db, actor.cafeId), menuStatuses(actor), recentPriceChanges(actor)]);
  const target = Number(actor.healthyFrom);
  const summaries = summarise(catalog, actor);
  const dishes = summaries.filter((s) => s.recipe.kind === 'dish');
  const priced = dishes.filter((d) => d.margin);
  const below = priced.filter((d) => d.band !== 'healthy');
  const average = priced.length ? priced.reduce((sum, d) => sum.plus(d.margin!), dec(0)).div(priced.length) : null;
  const pending = menus.filter((m) => m.pending > 0);
  const live = menus.filter((m) => m.liveVersion).length;

  // The newest rise that pushed dishes under target is the story to tell first.
  const rise = prices.find((p) => dec(p.newPrice).div(p.newPackSize).gt(dec(p.oldPrice).div(p.oldPackSize)));
  const hit = rise ? below.filter((d) => usersOf(catalog, rise.name).has(d.recipe.id)) : [];
  const risePct = rise ? dec(rise.newPrice).div(rise.newPackSize).minus(dec(rise.oldPrice).div(rise.oldPackSize)).div(dec(rise.oldPrice).div(rise.oldPackSize)).times(100) : null;

  const cards: DishCardData[] = [...dishes].sort((a, b) => (a.margin && b.margin ? a.margin.cmp(b.margin) : a.margin ? -1 : 1)).map((d) => {
    const fix = d.band && d.band !== 'healthy' ? suggestedPrice(d.cost, target) : null;
    return {
      id: d.recipe.id, name: d.recipe.name, description: d.recipe.description,
      price: d.recipe.sellPrice ? formatMoney(d.recipe.sellPrice, actor.currency) : 'No price',
      cost: formatMoney(d.cost, actor.currency), keep: d.recipe.sellPrice ? formatMoney(dec(d.recipe.sellPrice).minus(d.cost), actor.currency) : '—',
      margin: d.margin ? Number(d.margin.toFixed(1)) : null, band: d.band, allergens: d.allergens.map(allergenLabel),
      suggested: fix ? formatMoney(fix, actor.currency) : null, photo: dishPhoto(d.recipe.name), tone: dishTone(d.recipe.name), hasErrors: d.errors.length > 0,
    };
  });

  if (!dishes.length) {
    const steps = [
      { done: catalog.ingredients.length > 0, title: 'Add what you buy', text: 'Each ingredient once, with the pack price you pay and its allergens.', href: '/studio/ingredients?new=1', cta: 'Add your first ingredient', Icon: Carrot },
      { done: false, title: 'Build a dish', text: 'Pick ingredients and quantities. Cost, profit and allergens appear as you type.', href: '/studio/recipes/new', cta: 'Create a dish', Icon: BookOpenCheck },
      { done: menus.some((m) => m.liveVersion), title: 'Publish your QR menu', text: 'Group dishes into sections, review, publish, print the QR code.', href: '/studio/menus', cta: 'Make a menu', Icon: QrCode },
    ];
    const next = steps.findIndex((s) => !s.done);
    return (
      <>
        <PageHeader eyebrow="Overview" title={actor.cafeName} description="Three steps from an empty kitchen to a menu guests can scan." />
        <section className="card overflow-hidden" aria-labelledby="start-h">
          <div className="border-b border-oat-200 bg-cream px-6 py-5">
            <h2 id="start-h" className="text-[17px] font-semibold">{catalog.ingredients.length ? 'Now build your first dish' : 'Start with your ingredients'}</h2>
            <p className="mt-0.5 text-[14px] text-mocha">Add what you buy and what you pay. Dishes use them to work out costs and allergens.</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-oat-200"><span className="grow-x block h-full rounded-full bg-mint-500" style={{ width: `${(steps.filter((s) => s.done).length / 3) * 100}%` }} /></div>
          </div>
          <ol className="divide-y divide-oat-200">
            {steps.map(({ done, title, text, href, cta, Icon }, i) => (
              <li key={title} className="rise-in flex flex-wrap items-center gap-4 px-6 py-5" style={{ '--d': `${i * 80}ms` } as React.CSSProperties}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${done ? 'bg-mint-50 text-mint-900' : i === next ? 'bg-espresso text-white' : 'bg-cream text-mocha'}`}><Icon size={17} aria-hidden /></span>
                <div className="min-w-0 flex-1"><p className="font-semibold">{i + 1}. {title}{done && <span className="sr-only"> (done)</span>}</p><p className="text-[14px] text-mocha">{text}</p></div>
                {i === next && <Link href={href} className="btn btn-primary">{cta}<ArrowRight size={16} aria-hidden /></Link>}
              </li>
            ))}
          </ol>
        </section>
      </>
    );
  }

  const tiles = [
    { k: 'Dishes', v: dishes.length, d: 0, suffix: '', s: `${catalog.ingredients.length} ingredients`, tone: '' },
    { k: 'Average profit margin', v: average ? Number(average.toFixed(1)) : 0, d: 1, suffix: '%', s: `Target ${target}%`, tone: '' },
    { k: 'Below target', v: below.length, d: 0, suffix: '', s: below.length ? 'Need a price check' : 'All on target', tone: below.length ? 'text-tomato-800' : 'text-mint-900' },
    { k: 'Live menus', v: live, d: 0, suffix: ` of ${menus.length}`, s: pending.length ? `${pending.length} with unpublished changes` : 'All up to date', tone: '' },
  ];

  return (
    <>
      <PageHeader eyebrow="Overview" title={actor.cafeName} description="What every dish earns, and what needs your attention today." />

      {(hit.length > 0 || pending.length > 0) && (
        <section aria-labelledby="attention-h" className="mb-6">
          <h2 id="attention-h" className="sr-only">Needs your attention</h2>
          <ul className="grid gap-3 lg:grid-cols-2">
            {rise && hit.length > 0 && (
              <li className="rise-in">
                <Link href="/studio?show=below#dishes" scroll={false} className="group card card-hover flex h-full items-start gap-4 border-tomato-700/25 p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tomato-50 text-tomato-800"><CircleAlert size={20} aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{rise.name} went up {risePct!.toFixed(0)}% <span className="font-normal text-mocha">· {relativeDays(rise.changedAt)}</span></span>
                    <span className="mt-0.5 block text-[14px] text-mocha">{hit.length} {hit.length === 1 ? 'dish now earns' : 'dishes now earn'} below your {target}% target: {hit.slice(0, 3).map((d) => d.recipe.name).join(', ')}{hit.length > 3 ? ` and ${hit.length - 3} more` : ''}. Each card below suggests a fair new price.</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium">See the fixes<ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
                  </span>
                </Link>
              </li>
            )}
            {pending.map((m) => (
              <li key={m.id} className="rise-in" style={{ '--d': '80ms' } as React.CSSProperties}>
                <Link href={`/studio/menus/${m.id}/publish`} className="group card card-hover flex h-full items-start gap-4 border-saffron-400/40 p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-saffron-50 text-saffron-800"><FileClock size={20} aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{m.title} has {m.pending} unpublished {m.pending === 1 ? 'change' : 'changes'}{m.attention ? `, ${m.attention} about allergens` : ''}.</span>
                    <span className="mt-0.5 block text-[14px] text-mocha">Guests still see {m.liveVersion ? `version ${m.liveVersion}` : 'nothing yet'}. Check what changes for them, then publish.</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium">Review<ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="grid grid-cols-2 overflow-hidden rounded-[var(--radius-card)] border border-oat-200 bg-oat-200 shadow-[var(--shadow-card)] [gap:1px] lg:grid-cols-4">
        {tiles.map(({ k, v, d, suffix, s, tone }) => (
          <div key={k} className="bg-paper px-5 py-4">
            <dt className="text-[13px] text-mocha">{k}</dt>
            <dd className={`mt-1 text-[28px] font-semibold leading-none tracking-tight ${tone}`}><CountUp value={v} decimals={d} suffix={suffix} /></dd>
            <dd className="mt-1.5 text-[12.5px] text-mocha">{s}</dd>
          </div>
        ))}
      </dl>

      <section id="dishes" className="mt-10 scroll-mt-6" aria-labelledby="dishes-h">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="dishes-h" className="text-[18px] font-semibold tracking-tight">Your dishes</h2>
            <p className="text-[14px] text-mocha">Lowest profit first. Open a dish to change its price or recipe.</p>
          </div>
          <Link href="/studio/recipes/new" className="btn btn-secondary btn-sm">New dish</Link>
        </div>
        <DishGrid dishes={cards} target={target} initial={show === 'below' || show === 'healthy' ? show : 'all'} />
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card min-w-0 p-5" aria-labelledby="prices-h">
          <h2 id="prices-h" className="text-[16px] font-semibold">Recent price changes</h2>
          {prices.length ? (
            <ul className="mt-3 grid gap-2">
              {prices.map((p, i) => {
                const before = dec(p.oldPrice).div(p.oldPackSize);
                const after = dec(p.newPrice).div(p.newPackSize);
                const change = before.isZero() ? null : after.minus(before).div(before).times(100);
                const up = change && change.gt(0);
                return (
                  <li key={i} className="flex items-center justify-between gap-3 rounded-lg border border-oat-200 px-3.5 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className={`grid size-8 place-items-center rounded-lg ${up ? 'bg-tomato-50 text-tomato-800' : 'bg-mint-50 text-mint-900'}`}>{up ? <ArrowUpRight size={16} aria-hidden /> : <ArrowDownRight size={16} aria-hidden />}</span>
                      <div>
                        <p className="text-[14px] font-medium">{p.name}</p>
                        <p className="text-[12.5px] text-mocha">{relativeDays(p.changedAt)}{change ? ` · ${up ? '+' : ''}${change.toFixed(0)}%` : ''}</p>
                      </div>
                    </div>
                    <p className="text-right font-mono text-[13px]">
                      <span className="text-mocha line-through decoration-oat-400">{formatUnitPrice(before, p.baseUnit, actor.currency)}</span>
                      <br /><span className="font-semibold">{formatUnitPrice(after, p.baseUnit, actor.currency)}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : <p className="mt-2 text-[14px] text-mocha">When you change what you pay for an ingredient, it shows here with the dishes it affects.</p>}
        </section>

        <section className="card min-w-0 p-5" aria-labelledby="menus-h">
          <div className="flex items-center justify-between"><h2 id="menus-h" className="text-[16px] font-semibold">Your menus</h2><Link href="/studio/menus" className="text-[13px] font-medium text-mocha hover:text-espresso">All menus</Link></div>
          <ul className="mt-3 grid gap-2">
            {menus.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 rounded-lg border border-oat-200 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-cream text-mocha"><ScrollText size={16} aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium">{m.title}</p>
                    <p className="flex items-center gap-1.5 text-[12.5px] text-mocha">
                      {m.liveVersion ? <><span className="pulse-dot size-1.5 rounded-full bg-mint-500 text-mint-500" aria-hidden />Version {m.liveVersion} live</> : 'Not published yet'}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {m.liveVersion && <a href={`/m/${m.slug}`} className="btn btn-ghost btn-icon !size-8 !min-h-8 text-mocha" aria-label={`Open the guest menu for ${m.title}`}><ExternalLink size={15} aria-hidden /></a>}
                  <Link href={`/studio/menus/${m.id}/qr`} className="btn btn-ghost btn-icon !size-8 !min-h-8 text-mocha" aria-label={`QR code for ${m.title}`}><QrCode size={15} aria-hidden /></Link>
                </div>
              </li>
            ))}
            {!menus.length && <li className="text-[14px] text-mocha">No menus yet. <Link href="/studio/menus" className="font-medium text-espresso underline">Create one</Link></li>}
          </ul>
        </section>
      </div>
    </>
  );
}
