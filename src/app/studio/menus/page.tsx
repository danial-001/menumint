import Link from 'next/link';
import { ArrowUpRight, PencilLine, QrCode, TriangleAlert } from 'lucide-react';
import { NewMenuForm } from '@/components/new-menu-form';
import { EmptyState, PageHeader } from '@/components/page-header';
import { formatMoney } from '@/domain/money';
import { slugify } from '@/domain/validation';
import { env } from '@/lib/env';
import { relativeDays } from '@/lib/format';
import { requireActor } from '@/server/current';
import { menuStatuses } from '@/server/services/overview';

export default async function MenusPage() {
  const actor = await requireActor();
  const menus = await menuStatuses(actor);
  return (
    <>
      <PageHeader eyebrow="Studio" title="Menus" description="Arrange dishes into sections, review what changed, then publish. Guests only ever see published versions." />
      {menus.length === 0 && <div className="mb-6"><EmptyState title="No menus yet" text="Create a menu, add sections and dishes, then publish it to get a QR code." /></div>}
      <ul className="grid gap-4 lg:grid-cols-2">
        {menus.map((m) => {
          const dishCount = m.review?.draft.sections.reduce((s, x) => s + x.dishes.length, 0) ?? 0;
          return (
            <li key={m.id} className="card card-hover rise-in flex min-w-0 flex-col overflow-hidden">
              <div className="roast grain relative isolate overflow-hidden px-6 pb-5 pt-6" aria-hidden>
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_100%_at_100%_0%,rgba(31,158,120,0.3),transparent_70%)]" />
                <div className="flex flex-wrap gap-1.5">
                  {(m.review?.draft.sections ?? []).slice(0, 5).map((sec) => <span key={sec.title} className="rounded-full border border-cream/15 bg-cream/[0.06] px-2.5 py-0.5 text-[12px] text-latte">{sec.title} · {sec.dishes.length}</span>)}
                </div>
                <div className="mt-4 grid gap-1.5">
                  {(m.review?.draft.sections[0]?.dishes ?? []).slice(0, 3).map((d) => (
                    <div key={d.recipeId} className="flex items-baseline gap-2 text-[13px]"><span className="display text-cream">{d.name}</span><span className="flex-1 border-b border-dotted border-roast-700" /><span className="font-mono text-latte">{formatMoney(d.price, actor.currency)}</span></div>
                  ))}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="display text-[24px] leading-tight">{m.title}</h2>
                  <p className="mt-1 truncate font-mono text-[13px] text-mocha">/m/{m.slug}</p>
                </div>
                {m.liveVersion
                  ? <span className="band band-healthy shrink-0">Live · v{m.liveVersion}</span>
                  : <span className="chip chip-neutral shrink-0">Not published</span>}
              </div>
              <p className="mt-3 text-[15px] text-mocha">{m.review?.draft.sections.length ?? 0} sections · {dishCount} dishes{m.publishedAt ? ` · published ${relativeDays(m.publishedAt)}` : ''}</p>
              {m.pending > 0 && (
                <p className="notice notice-attention mt-4 flex items-center gap-2"><TriangleAlert size={16} aria-hidden />{m.pending} unpublished {m.pending === 1 ? 'change' : 'changes'}{m.attention ? `, ${m.attention} about allergens` : ''}</p>
              )}
              <div className="mt-5 flex flex-wrap gap-2 pt-1">
                <Link href={`/studio/menus/${m.id}`} className="btn btn-secondary btn-sm"><PencilLine size={16} aria-hidden />Edit</Link>
                <Link href={`/studio/menus/${m.id}/publish`} className={`btn btn-sm ${m.pending ? 'btn-primary' : 'btn-secondary'}`}>Review &amp; publish</Link>
                {m.liveVersion && <>
                  <Link href={`/studio/menus/${m.id}/qr`} className="btn btn-ghost btn-sm"><QrCode size={16} aria-hidden />QR code</Link>
                  <a href={`${env.APP_URL}/m/${m.slug}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">Open live menu<ArrowUpRight size={16} aria-hidden /><span className="sr-only">(opens in a new tab)</span></a>
                </>}
              </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-6"><NewMenuForm cafeSlug={slugify(actor.cafeName).slice(0, 30)} /></div>
    </>
  );
}
