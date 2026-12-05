import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MenuView } from '@/components/menu-view';
import { parseAvoid } from '@/server/public-menu';
import { publicMenu } from '@/server/services/menus';

type Props = { params: Promise<{ slug: string; n: string }>; searchParams: Promise<{ avoid?: string | string[] }> };

export const metadata: Metadata = { robots: { index: false } };

export default async function VersionPage({ params, searchParams }: Props) {
  const { slug, n } = await params;
  if (!/^\d{1,4}$/.test(n)) notFound();
  const menu = await publicMenu(slug, Number(n));
  if (!menu) notFound();
  return (
    <main className="min-h-dvh sm:dot-grid sm:bg-cream sm:py-px">
      <MenuView snapshot={menu.snapshot} versionNo={menu.versionNo} publishedAt={menu.publishedAt.toISOString()} sha={menu.sha256} isLive={menu.isLive} avoid={parseAvoid((await searchParams).avoid)} />
    </main>
  );
}
