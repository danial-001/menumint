'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { ALLERGENS, allergenLabel } from '@/domain/allergens';
import { formatMoney, type Currency } from '@/domain/money';
import type { MenuSnapshot, SnapshotDish } from '@/domain/snapshot';
import { AllergenIcon, AllergenList } from './allergen-chip';
import { Mark } from './brand';

export function DishRow({ dish, currency }: { dish: Pick<SnapshotDish, 'name' | 'description' | 'price' | 'allergens' | 'mayContain'>; currency: Currency }) {
  return (
    <div className="py-4">
      <div className="flex items-baseline gap-3">
        <h3 className="display text-[19px] leading-snug">{dish.name}</h3>
        <span className="min-w-4 flex-1 translate-y-[-4px] border-b-2 border-dotted border-oat-200" aria-hidden />
        <p className="shrink-0 font-mono text-[15px] font-semibold">
          <span className="sr-only">Price: </span>{formatMoney(dish.price, currency)}
        </p>
      </div>
      {dish.description && <p className="mt-0.5 text-[15px] text-mocha">{dish.description}</p>}
      <div className="mt-2.5"><AllergenList contains={dish.allergens} mayContain={dish.mayContain} size="sm" /></div>
    </div>
  );
}

function sectionId(title: string, index: number) {
  return `s-${index}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export function MenuView({ snapshot, versionNo, publishedAt, avoid: initialAvoid, isLive = true, sha, embedded = false }: {
  snapshot: MenuSnapshot; versionNo: number; publishedAt: string; avoid: string[]; isLive?: boolean; sha: string; embedded?: boolean;
}) {
  const [avoid, setAvoid] = useState<string[]>(initialAvoid);
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);
  useEffect(() => {
    if (!hydrated || embedded) return;
    const url = new URL(window.location.href);
    if (avoid.length) url.searchParams.set('avoid', avoid.join(','));
    else url.searchParams.delete('avoid');
    window.history.replaceState(null, '', url);
  }, [avoid, hydrated, embedded]);

  const present = useMemo(() => new Set(snapshot.sections.flatMap((s) => s.dishes.flatMap((d) => [...d.allergens, ...d.mayContain]))), [snapshot]);
  const visible = (dish: SnapshotDish) => !dish.allergens.some((a) => avoid.includes(a)) && !dish.mayContain.some((a) => avoid.includes(a));
  const hiddenCount = snapshot.sections.reduce((n, s) => n + s.dishes.filter((d) => !visible(d)).length, 0);
  const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(publishedAt));
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (embedded) return;
    const nodes = snapshot.sections.map((s, i) => document.getElementById(sectionId(s.title, i))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (top) setActive(nodes.indexOf(top.target as HTMLElement));
    }, { rootMargin: '-20% 0px -65% 0px' });
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [snapshot, embedded]);
  const toggle = (id: string) => setAvoid((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  return (
    <div className={embedded ? 'bg-cream' : 'mx-auto min-h-dvh max-w-[640px] bg-cream sm:my-10 sm:min-h-0 sm:overflow-clip sm:rounded-[30px] sm:shadow-[0_40px_100px_-30px_rgba(0,0,0,0.7),0_0_0_1px_rgba(251,246,238,0.08)]'}>
      <header className="roast grain relative isolate overflow-hidden px-5 pb-7 pt-7 sm:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_100%_0%,rgba(31,158,120,0.32),transparent_70%),radial-gradient(50%_60%_at_0%_100%,rgba(224,169,59,0.16),transparent_70%)]" aria-hidden />
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[13px] text-foam"><Mark size={18} />Menu</p>
          {isLive && !embedded && <p className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/[0.06] px-3 py-1 text-[12px] text-latte"><span className="pulse-dot size-1.5 rounded-full bg-foam text-foam" aria-hidden />Live · v{versionNo}</p>}
        </div>
        <h1 className="display mt-5 text-[38px] leading-[1.02] tracking-[-0.01em]">{snapshot.cafe.name}</h1>
        <p className="mt-3 font-semibold text-foam">{snapshot.menu.title}</p>
        {snapshot.menu.subtitle && <p className="mt-0.5 text-[15px] text-latte">{snapshot.menu.subtitle}</p>}
        {!isLive && <p className="notice notice-attention mt-4">You’re viewing version {versionNo}, an older version of this menu. <a className="font-semibold underline" href={`/m/${snapshot.menu.slug}`}>See the current menu</a></p>}
      </header>

      <div className="sticky top-0 z-10 border-b border-oat-200 bg-cream/95">
        <nav aria-label="Menu sections" className="flex gap-2 overflow-x-auto px-5 py-3 sm:px-8 [scrollbar-width:none]">
          {snapshot.sections.map((s, i) => (
            <a key={s.id} href={`#${sectionId(s.title, i)}`} aria-current={hydrated && active === i ? 'true' : undefined} className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-4 text-[14px] font-semibold transition-colors duration-300 ${hydrated && active === i ? 'border-roast-950 bg-roast-950 text-cream' : 'border-oat-400 bg-paper hover:border-espresso'}`}>{s.title}</a>
          ))}
        </nav>
      </div>

      <div className="px-5 sm:px-8">
        <details className="group mt-4 rounded-[16px] border border-oat-200 bg-paper" open={initialAvoid.length > 0}>
          <summary className="flex min-h-[48px] list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2 font-semibold"><SlidersHorizontal size={18} aria-hidden />I avoid…</span>
            <span className="text-[14px] text-mocha">{avoid.length ? `${avoid.length} selected` : 'Filter by allergen'}</span>
          </summary>
          <form method="get" className="border-t border-oat-200 px-4 pb-4 pt-3" onSubmit={(e) => hydrated && e.preventDefault()}>
            <fieldset>
              <legend className="mb-3 text-[14px] text-mocha">Hide dishes that contain or may contain:</legend>
              <div className="grid grid-cols-2 gap-2">
                {ALLERGENS.filter((a) => present.has(a.id) || avoid.includes(a.id)).map((a) => {
                  const on = avoid.includes(a.id);
                  return (
                    <label key={a.id} className={`flex min-h-[44px] items-center gap-2 rounded-[10px] border px-3 text-[15px] font-medium transition-colors ${on ? 'border-saffron-800 bg-saffron-50 text-saffron-800' : 'border-oat-200 hover:border-oat-400'}`}>
                      <input type="checkbox" name="avoid" value={a.id} checked={on} onChange={() => toggle(a.id)} className="size-4 accent-[#7A4E00]" />
                      <AllergenIcon id={a.id} size={16} />{a.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {!hydrated && <button className="btn btn-primary mt-3 w-full">Apply</button>}
          </form>
        </details>

        <div aria-live="polite">
          {avoid.length > 0 && (
            <p className="notice notice-attention mt-3 flex items-center justify-between gap-3">
              <span>Hiding {hiddenCount} {hiddenCount === 1 ? 'dish' : 'dishes'} with {avoid.map((a) => allergenLabel(a).toLowerCase()).join(', ')}.</span>
              {hydrated
                ? <button type="button" className="btn btn-ghost btn-sm shrink-0 !text-saffron-800" onClick={() => setAvoid([])}><X size={16} aria-hidden />Clear</button>
                : <a className="shrink-0 font-semibold underline" href="?">Clear</a>}
            </p>
          )}
        </div>

        {snapshot.sections.map((section, i) => {
          const shown = section.dishes.filter(visible);
          return (
            <section key={section.id} id={sectionId(section.title, i)} aria-labelledby={`${sectionId(section.title, i)}-h`} className="scroll-mt-20 pt-7">
              <h2 id={`${sectionId(section.title, i)}-h`} className="display flex items-baseline justify-between border-b-2 border-espresso pb-2 text-[26px]">{section.title}{' '}<span className="font-sans text-[13px] font-medium text-mocha">{shown.length} {shown.length === 1 ? 'dish' : 'dishes'}</span></h2>
              {shown.length ? (
                <ul className="divide-y divide-oat-200">{shown.map((dish) => <li key={dish.recipeId} className="rise-in"><DishRow dish={dish} currency={snapshot.currency} /></li>)}</ul>
              ) : (
                <p className="py-4 text-[15px] text-mocha">Nothing in {section.title.toLowerCase()} without {avoid.map((a) => allergenLabel(a).toLowerCase()).join(', ')}.</p>
              )}
            </section>
          );
        })}

        <aside className="mt-8 rounded-[16px] bg-saffron-50 p-4 text-[14px] leading-relaxed text-saffron-800">
          <p><strong>Allergen labels come from the café’s recipes.</strong> If you have an allergy, please tell the staff before ordering.</p>
        </aside>
        <footer className="flex flex-wrap items-center justify-between gap-2 py-8 text-[13px] text-mocha">
          <span>Version {versionNo} · Updated {date} · <span className="font-mono" title={`SHA-256 ${sha}`}>#{sha.slice(0, 8)}</span></span>
          <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-espresso hover:underline"><Mark size={16} />Made with MenuMint</Link>
        </footer>
      </div>
    </div>
  );
}
