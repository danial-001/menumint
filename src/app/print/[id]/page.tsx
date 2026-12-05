import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { Mark } from '@/components/brand';
import { PrintButton } from '@/components/print-button';
import { env } from '@/lib/env';
import { requireActor } from '@/server/current';
import { getMenu } from '@/server/services/menus';

export const metadata = { title: 'Table cards', robots: { index: false } };

export default async function TableCard({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor();
  const menu = await getMenu(actor, (await params).id);
  if (!menu) notFound();
  const url = `${env.APP_URL}/m/${menu.slug}`;
  const svg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#18181B', light: '#FFFFFF' } });
  const card = (
    <div className="flex h-[148mm] w-[105mm] flex-col items-center justify-between bg-cream p-[10mm] text-center [break-inside:avoid]">
      <div>
        <p className="display text-[26px] leading-tight">{actor.cafeName}</p>
        <p className="mt-1 text-[14px] font-semibold text-mint-700">{menu.title}</p>
      </div>
      <div className="rounded-[18px] bg-paper p-[6mm] shadow-[var(--shadow-card)]">
        <div className="size-[52mm] [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <div>
        <p className="display text-[20px]">Scan for the menu</p>
        <p className="mt-1 text-[12px] leading-snug text-mocha">Filter by allergen on your phone.<br />Please tell staff about any allergy.</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-mocha"><Mark size={14} />MenuMint</p>
      </div>
    </div>
  );
  return (
    <div className="min-h-dvh bg-oat-200/40 py-8 print:bg-white print:py-0">
      <style>{'@page { size: A4; margin: 0 } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact } }'}</style>
      <div className="no-print mx-auto mb-6 flex max-w-[210mm] items-center justify-between px-4">
        <p className="text-mocha">Four A6 cards per A4 sheet. Cut along the edges.</p>
        <PrintButton />
      </div>
      <div className="mx-auto grid w-[210mm] grid-cols-2 gap-0 bg-white shadow-[var(--shadow-card)] print:shadow-none">{card}{card}{card}{card}</div>
    </div>
  );
}
