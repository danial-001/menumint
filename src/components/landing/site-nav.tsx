import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Wordmark } from '../brand';

export const SITE_LINKS = [
  ['#how', 'How it works'],
  ['#dishes', 'Your dishes'],
  ['#features', 'Features'],
  ['#trust', 'Why it’s safe'],
] as const;

export function SiteNav({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-cream/[0.06] bg-roast-950">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="MenuMint home"><Wordmark size={20} dark /></Link>
        <nav aria-label="Site" className="hidden items-center gap-1 text-[14px] text-latte md:flex">
          {SITE_LINKS.map(([href, label]) => <a key={href} href={href} className="rounded-lg px-3 py-2 transition-colors duration-200 hover:text-cream">{label}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          {signedIn ? (
            <Link href="/studio" className="btn btn-light btn-sm !min-h-[36px] !px-4">Open studio<ArrowRight size={15} aria-hidden /></Link>
          ) : (
            <>
              <Link href="/start?signin=1" className="btn btn-sm !min-h-[36px] text-latte hover:text-cream">Sign in</Link>
              <Link href="/start" className="btn btn-light btn-sm !min-h-[36px] !px-4">Start free</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
