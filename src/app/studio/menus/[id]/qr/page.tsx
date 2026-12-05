import Link from 'next/link';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { ArrowUpRight, Download, Printer } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { PageHeader } from '@/components/page-header';
import { env } from '@/lib/env';
import { requireActor } from '@/server/current';
import { getMenu, listVersions } from '@/server/services/menus';

export default async function QrPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor();
  const { id } = await params;
  const menu = await getMenu(actor, id);
  if (!menu) notFound();
  const versions = await listVersions(actor, id);
  const url = `${env.APP_URL}/m/${menu.slug}`;
  const svg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 1, color: { dark: '#2E211A', light: '#FFFFFF' } });
  return (
    <>
      <PageHeader back={{ href: '/studio/menus', label: 'Menus' }} eyebrow="QR code" title={menu.title} description="The code always opens the live version, so you never need to reprint it after publishing." />
      {!versions.length && <p className="notice notice-attention mb-6">This menu isn’t published yet. The code works as soon as you <Link className="font-semibold underline" href={`/studio/menus/${id}/publish`}>publish it</Link>.</p>}
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <figure className="card grid place-items-center p-8">
          <div className="w-full max-w-[280px] [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label={`QR code for ${url}`} dangerouslySetInnerHTML={{ __html: svg }} />
          <figcaption className="mt-4 break-all text-center font-mono text-[13px] text-mocha">{url.replace(/^https?:\/\//, '')}</figcaption>
        </figure>
        <div className="card grid content-start gap-5 p-6">
          <div>
            <h2 className="display text-[22px]">Put it on every table</h2>
            <p className="mt-1 text-mocha">Print the ready-made table card, or download the code for your own design. Keep it at least 2.5 cm wide.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/print/${id}`} target="_blank" className="btn btn-primary"><Printer size={18} aria-hidden />Print table cards</Link>
            <a href={`/api/qr/${menu.slug}?format=svg`} className="btn btn-secondary"><Download size={18} aria-hidden />SVG</a>
            <a href={`/api/qr/${menu.slug}?format=png`} className="btn btn-secondary"><Download size={18} aria-hidden />PNG</a>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-oat-200 pt-5">
            <CopyButton text={url} />
            <a href={url} target="_blank" rel="noreferrer" className="btn btn-ghost">Open live menu<ArrowUpRight size={16} aria-hidden /><span className="sr-only">(opens in a new tab)</span></a>
          </div>
        </div>
      </div>
    </>
  );
}
