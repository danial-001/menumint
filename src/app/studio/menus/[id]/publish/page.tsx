import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CircleCheck, History, TriangleAlert } from 'lucide-react';
import { MenuView } from '@/components/menu-view';
import { PageHeader } from '@/components/page-header';
import { PublishButton } from '@/components/publish-button';
import type { ChangeGroup } from '@/domain/diff';
import { shortDate } from '@/lib/format';
import { requireActor } from '@/server/current';
import { listVersions, reviewMenu, sha256 } from '@/server/services/menus';

const GROUPS: { id: ChangeGroup; title: string; hint: string }[] = [
  { id: 'allergens', title: 'Allergens', hint: 'Check these with your team before guests see them.' },
  { id: 'prices', title: 'Prices', hint: '' },
  { id: 'dishes', title: 'Dishes', hint: '' },
  { id: 'text', title: 'Names and text', hint: '' },
];

export default async function PublishPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor();
  const { id } = await params;
  const review = await reviewMenu(actor, id);
  if (!review) notFound();
  const versions = await listVersions(actor, id);
  const next = (versions[0]?.versionNo ?? 0) + 1;
  const attention = review.changes.filter((c) => c.severity === 'attention').length;
  const empty = !review.draft.sections.some((s) => s.dishes.length);
  const nothing = review.identical || (!review.live && empty);

  return (
    <>
      <PageHeader back={{ href: `/studio/menus/${id}`, label: review.draft.menu.title }} eyebrow="Review & publish" title={nothing ? 'Nothing to publish' : `What guests will see in version ${next}`}
        description={review.live ? `Compared with version ${review.live.versionNo}, live since ${shortDate(review.live.publishedAt)}.` : 'This will be the first published version of this menu.'} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="grid content-start gap-6">
          {nothing ? (
            <div className="card flex items-start gap-3 p-6"><CircleCheck className="mt-0.5 text-mint-700" aria-hidden /><div><p className="font-semibold">{empty ? 'Add dishes to this menu first.' : 'The live menu is up to date.'}</p><p className="text-mocha">{empty ? 'A menu needs at least one dish before it can be published.' : 'Change a recipe, price or the menu itself and the differences appear here.'}</p><Link href={`/studio/menus/${id}`} className="btn btn-secondary mt-4">Edit menu</Link></div></div>
          ) : (
            GROUPS.map((g) => {
              const items = review.changes.filter((c) => c.group === g.id);
              if (!items.length) return null;
              return (
                <section key={g.id} className={`card p-0 ${g.id === 'allergens' && attention ? 'border-saffron-800/40' : ''}`} aria-labelledby={`g-${g.id}`}>
                  <div className={`flex items-baseline justify-between gap-3 border-b border-oat-200 px-6 py-4 ${g.id === 'allergens' && attention ? 'bg-saffron-50' : ''}`}>
                    <h2 id={`g-${g.id}`} className="display flex items-center gap-2 text-[20px]">{g.id === 'allergens' && attention > 0 && <TriangleAlert size={18} className="text-saffron-800" aria-hidden />}{g.title}<span className="font-sans text-[14px] font-normal text-mocha">{items.length}</span></h2>
                    {g.hint && attention > 0 && <p className="text-[13px] text-saffron-800">{g.hint}</p>}
                  </div>
                  <ul className="divide-y divide-oat-200">
                    {items.map((c, i) => (
                      <li key={i} className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5">
                        <span className={c.severity === 'attention' ? 'font-semibold text-saffron-800' : 'font-medium'}>{c.summary}</span>
                        {(c.before || c.after) && (
                          <span className="flex items-center gap-2 text-[14px]">
                            {c.before && <span className="text-mocha line-through decoration-oat-400">{c.before}</span>}
                            {c.before && c.after && <ArrowRight size={14} className="text-mocha" aria-label="to" />}
                            {c.after && <span className="font-semibold">{c.after}</span>}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })
          )}

          {!nothing && (
            <section className="card p-6" aria-label="Publish">
              <PublishButton menuId={id} next={next} attention={attention} />
              <p className="mt-3 text-[13px] text-mocha">Published versions can’t be edited or deleted. The database refuses it. Fingerprint of this draft: <span className="font-mono">{sha256(review.draft).slice(0, 12)}</span></p>
            </section>
          )}

          <section className="card p-6" aria-labelledby="hist-h">
            <h2 id="hist-h" className="display flex items-center gap-2 text-[20px]"><History size={18} aria-hidden />Version history</h2>
            {versions.length ? (
              <ol className="mt-3 divide-y divide-oat-200">
                {versions.map((v, i) => (
                  <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span><span className="font-semibold">Version {v.versionNo}</span>{i === 0 && <span className="band band-healthy ml-2">Live</span>}<br /><span className="text-[13px] text-mocha">{shortDate(v.publishedAt)} · <span className="font-mono">#{v.sha256.slice(0, 8)}</span></span></span>
                    <Link className="btn btn-ghost btn-sm" href={`/m/${review.draft.menu.slug}/v/${v.versionNo}`} target="_blank">View<span className="sr-only"> version {v.versionNo} (opens in a new tab)</span></Link>
                  </li>
                ))}
              </ol>
            ) : <p className="mt-2 text-mocha">No versions yet.</p>}
          </section>
        </div>

        {!empty && (
          <aside aria-label={`Preview of version ${next}`} className="xl:sticky xl:top-6 xl:self-start">
            <p className="eyebrow mb-3">Preview · version {next}</p>
            <div className="mx-auto max-w-[400px] rounded-[40px] bg-[#1E1712] p-3 shadow-[var(--shadow-lift)]">
              <div className="h-[720px] overflow-y-auto rounded-[30px] bg-cream" tabIndex={0} role="region" aria-label="Scrollable preview">
                <div inert><MenuView snapshot={review.draft} versionNo={next} publishedAt={new Date().toISOString()} sha={sha256(review.draft)} avoid={[]} embedded /></div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
