import { BarChart3, LogOut, Mail, Store, Target, TriangleAlert, UserRound } from 'lucide-react';
import { signOut } from '@/app/actions';
import { PageHeader } from '@/components/page-header';
import { DeleteCafeForm, SettingsForm } from '@/components/settings-forms';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog } from '@/server/services/catalog';
import { LIMITS } from '@/server/services/ingredients';
import { listMenus } from '@/server/services/menus';

const SECTIONS = [
  ['#cafe', 'Restaurant', Store],
  ['#margins', 'Profit target', Target],
  ['#account', 'Account', UserRound],
  ['#usage', 'Usage', BarChart3],
  ['#danger', 'Delete restaurant', TriangleAlert],
] as const;

export default async function SettingsPage() {
  const actor = await requireActor();
  const [catalog, menus] = await Promise.all([loadCatalog(db, actor.cafeId), listMenus(actor)]);
  const usage = [
    ['Ingredients', catalog.ingredients.length, LIMITS.ingredients],
    ['Recipes', catalog.recipes.length, LIMITS.recipes],
    ['Menus', menus.length, LIMITS.menus],
  ] as const;
  return (
    <>
      <PageHeader eyebrow="Restaurant" title="Settings" description="Your restaurant, your profit target and your account." />
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Settings sections" className="hidden lg:block">
          <ul className="sticky top-12 grid gap-1">
            {SECTIONS.map(([href, label, Icon]) => (
              <li key={href}><a href={href} className={`flex min-h-[40px] items-center gap-3 rounded-[8px] px-3 text-[14px] font-medium transition-colors hover:bg-cream ${href === '#danger' ? 'text-tomato-800' : 'text-mocha hover:text-espresso'}`}><Icon size={16} aria-hidden />{label}</a></li>
            ))}
          </ul>
        </nav>

        <div className="grid min-w-0 max-w-[820px] gap-6">
          <SettingsForm name={actor.cafeName} currency={actor.currency} healthyFrom={Number(actor.healthyFrom)} thinFrom={Number(actor.thinFrom)} />

          <section id="account" className="card scroll-mt-24 p-6 sm:p-7" aria-labelledby="account-h">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-oat-200 bg-cream text-espresso"><UserRound size={19} aria-hidden /></span>
              <div><h2 id="account-h" className="text-[17px] font-semibold leading-tight">Account</h2><p className="mt-0.5 text-[14px] text-mocha">One owner per restaurant.</p></div>
            </div>
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-oat-200 p-4"><dt className="text-[13px] text-mocha">Name</dt><dd className="mt-1 font-semibold">{actor.name}</dd></div>
              <div className="min-w-0 rounded-xl border border-oat-200 p-4"><dt className="flex items-center gap-1.5 text-[13px] text-mocha"><Mail size={13} aria-hidden />Email</dt><dd className="mt-1 font-semibold [overflow-wrap:anywhere]">{actor.email}</dd></div>
            </dl>
            <form action={signOut} className="mt-5">
              <button className="btn btn-secondary btn-sm"><LogOut size={16} aria-hidden />Sign out</button>
            </form>
          </section>

          <section id="usage" className="card scroll-mt-24 p-6 sm:p-7" aria-labelledby="usage-h">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-oat-200 bg-cream text-espresso"><BarChart3 size={19} aria-hidden /></span>
              <div><h2 id="usage-h" className="text-[17px] font-semibold leading-tight">Usage</h2><p className="mt-0.5 text-[14px] text-mocha">Each restaurant can keep up to {LIMITS.versions} published versions per menu.</p></div>
            </div>
            <ul className="mt-6 grid gap-5">
              {usage.map(([label, used, limit], i) => (
                <li key={label}>
                  <div className="flex items-baseline justify-between text-[14px]"><span className="font-medium">{label}</span><span className="font-mono text-mocha"><span className="font-semibold text-espresso">{used}</span> of {limit}</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-oat-200/70" role="img" aria-label={`${used} of ${limit} ${label.toLowerCase()} used`}>
                    <span className="grow-x block h-full rounded-full bg-mint-500" style={{ width: `${Math.min(100, (used / limit) * 100)}%`, '--d': `${i * 100}ms` } as React.CSSProperties} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <DeleteCafeForm name={actor.cafeName} />
        </div>
      </div>
    </>
  );
}
