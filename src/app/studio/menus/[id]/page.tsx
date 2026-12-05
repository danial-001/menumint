import { notFound } from 'next/navigation';
import { MenuEditor } from '@/components/menu-editor';
import { PageHeader } from '@/components/page-header';
import { env } from '@/lib/env';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog } from '@/server/services/catalog';
import { getMenu, listVersions } from '@/server/services/menus';
import Link from 'next/link';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ published?: string }> };

export default async function MenuPage({ params, searchParams }: Props) {
  const actor = await requireActor();
  const { id } = await params;
  const menu = await getMenu(actor, id);
  if (!menu) notFound();
  const [catalog, versions] = await Promise.all([loadCatalog(db, actor.cafeId), listVersions(actor, id)]);
  const { published } = await searchParams;
  const dishes = catalog.recipes.filter((r) => r.kind === 'dish').map((r) => ({ id: r.id, name: r.name, price: r.sellPrice! }));
  return (
    <>
      <PageHeader back={{ href: '/studio/menus', label: 'Menus' }} title={menu.title}
        description={versions.length ? <>Editing the draft. Guests see <Link className="underline" href={`/m/${menu.slug}`} target="_blank">version {versions[0].versionNo}</Link> until you publish again.</> : 'This menu has not been published yet.'} />
      {published && (
        <div role="status" className="notice notice-success mb-6 flex flex-wrap items-center justify-between gap-3 !p-4">
          <span><strong className="font-semibold">Version {published} is live.</strong> Your QR code already points to it.</span>
          <span className="flex gap-2"><Link className="btn btn-secondary btn-sm" href={`/m/${menu.slug}`} target="_blank">Open live menu</Link><Link className="btn btn-primary btn-sm" href={`/studio/menus/${id}/qr`}>QR code</Link></span>
        </div>
      )}
      <MenuEditor key={menu.id} menu={menu} dishes={dishes} currency={actor.currency} appUrl={env.APP_URL} published={versions.length > 0} />
    </>
  );
}
