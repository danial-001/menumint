import { PageHeader } from '@/components/page-header';
import { DeleteCafeForm, SettingsForm } from '@/components/settings-forms';
import { requireActor } from '@/server/current';
import { LIMITS } from '@/server/services/ingredients';

export default async function SettingsPage() {
  const actor = await requireActor();
  return (
    <>
      <PageHeader eyebrow="Studio" title="Settings" description={`Signed in as ${actor.email}.`} />
      <div className="grid max-w-[760px] gap-6">
        <SettingsForm name={actor.cafeName} currency={actor.currency} healthyFrom={Number(actor.healthyFrom)} thinFrom={Number(actor.thinFrom)} />
        <section className="card p-6" aria-labelledby="limits-h">
          <h2 id="limits-h" className="display text-[22px]">Demo limits</h2>
          <p className="mt-1 text-mocha">This is a portfolio demo, so each café has fixed limits.</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['Ingredients', LIMITS.ingredients], ['Recipes', LIMITS.recipes], ['Menus', LIMITS.menus], ['Versions per menu', LIMITS.versions]].map(([k, v]) => (
              <div key={k} className="rounded-[12px] bg-cream p-3"><dt className="text-[13px] text-mocha">{k}</dt><dd className="text-[20px] font-semibold">{v}</dd></div>
            ))}
          </dl>
        </section>
        <DeleteCafeForm name={actor.cafeName} />
      </div>
    </>
  );
}
