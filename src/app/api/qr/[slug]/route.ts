import QRCode from 'qrcode';
import { env } from '@/lib/env';
import { currentActor } from '@/server/current';
import { listMenus } from '@/server/services/menus';

/** QR code for one of the signed-in café's menus, as SVG or PNG. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const actor = await currentActor();
  if (!actor) return new Response('Sign in to download QR codes', { status: 401 });
  const { slug } = await params;
  const menu = (await listMenus(actor)).find((m) => m.slug === slug);
  if (!menu) return new Response('Not found', { status: 404 });
  const url = `${env.APP_URL}/m/${menu.slug}`;
  const format = new URL(request.url).searchParams.get('format') === 'png' ? 'png' : 'svg';
  const options = { errorCorrectionLevel: 'M' as const, margin: 2, color: { dark: '#2E211A', light: '#FFFFFF' } };
  const headers = { 'Cache-Control': 'private, no-store', 'Content-Disposition': `attachment; filename="${menu.slug}-qr.${format}"` };
  if (format === 'png') {
    const png = await QRCode.toBuffer(url, { ...options, width: 1200 });
    return new Response(new Uint8Array(png), { headers: { ...headers, 'Content-Type': 'image/png' } });
  }
  return new Response(await QRCode.toString(url, { ...options, type: 'svg' }), { headers: { ...headers, 'Content-Type': 'image/svg+xml' } });
}
