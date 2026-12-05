import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { HydrationMark } from '@/components/hydration-mark';
import { env } from '@/lib/env';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(env.APP_URL),
  title: { default: 'MenuMint · Know what every dish earns', template: '%s · MenuMint' },
  description: 'Know what every dish really costs and earns, see when rising prices eat your profit, and publish a QR menu with allergens traced from the recipes.',
  applicationName: 'MenuMint',
  openGraph: { type: 'website', siteName: 'MenuMint', images: ['/og.png'] },
  icons: { icon: '/brand/favicon.svg', apple: '/brand/apple-touch-icon.png' },
};

export const viewport: Viewport = { themeColor: '#FAFAFA', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh bg-cream text-espresso">
        {children}
        <HydrationMark />
      </body>
    </html>
  );
}
