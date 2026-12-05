import type { Metadata, Viewport } from 'next';
import { Fraunces, Geist, Geist_Mono } from 'next/font/google';
import { HydrationMark } from '@/components/hydration-mark';
import { env } from '@/lib/env';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['opsz'], display: 'swap' });
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(env.APP_URL),
  title: { default: 'MenuMint · Know your costs. Publish a menu you can trust.', template: '%s · MenuMint' },
  description: 'A menu studio for small cafés: exact recipe costs, margins, and a QR menu whose allergen labels come straight from the recipes.',
  applicationName: 'MenuMint',
  openGraph: { type: 'website', siteName: 'MenuMint', images: ['/og.png'] },
  icons: { icon: '/brand/favicon.svg', apple: '/brand/apple-touch-icon.png' },
};

export const viewport: Viewport = { themeColor: '#FBF6EE', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geist.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh bg-cream text-espresso">
        {children}
        <HydrationMark />
      </body>
    </html>
  );
}
