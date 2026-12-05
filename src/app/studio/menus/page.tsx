import Link from 'next/link';
import { ArrowUpRight, PencilLine, QrCode, TriangleAlert } from 'lucide-react';
import { NewMenuForm } from '@/components/new-menu-form';
import { EmptyState, PageHeader } from '@/components/page-header';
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
            <li key={m.id} className="card flex min-w-0 flex-col p-6">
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
            </li>
          );
        })}
      </ul>
      <div className="mt-6"><NewMenuForm cafeSlug={slugify(actor.cafeName).slice(0, 30)} /></div>
    </>
  );
}
