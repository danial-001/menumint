import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MenuView } from '@/components/menu-view';
import { parseAvoid } from '@/server/public-menu';
import { publicMenu } from '@/server/services/menus';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ avoid?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const menu = await publicMenu((await params).slug);
  if (!menu) return { title: 'Menu not found' };
  return { title: `${menu.snapshot.cafe.name} · ${menu.snapshot.menu.title}`, description: `The ${menu.snapshot.menu.title} menu at ${menu.snapshot.cafe.name}, with allergen labels.` };
}

export default async function PublicMenuPage({ params, searchParams }: Props) {
  const menu = await publicMenu((await params).slug);
  if (!menu) notFound();
  return (
    <main className="min-h-dvh sm:bg-roast-950 sm:bg-[radial-gradient(60%_50%_at_50%_0%,rgba(31,158,120,0.22),transparent_70%)] sm:py-px">
      <MenuView snapshot={menu.snapshot} versionNo={menu.versionNo} publishedAt={menu.publishedAt.toISOString()} sha={menu.sha256} avoid={parseAvoid((await searchParams).avoid)} />
    </main>
  );
}
