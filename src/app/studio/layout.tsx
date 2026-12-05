import type { Metadata } from 'next';
import { StudioNav } from '@/components/studio-nav';
import { requireActor } from '@/server/current';
import { menuStatuses } from '@/server/services/overview';

export const metadata: Metadata = { title: 'Studio', robots: { index: false } };

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor();
  const pending = (await menuStatuses(actor)).filter((m) => m.pending > 0).length;
  return (
    <div className="lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-paper focus:px-4 focus:py-2 focus:shadow-[var(--shadow-lift)]">Skip to content</a>
      <StudioNav cafe={actor.cafeName} name={actor.name} pending={pending} />
      <main id="main" className="min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-8 lg:pt-10">
        <div className="mx-auto max-w-[1240px]">{children}</div>
      </main>
    </div>
  );
}
