import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Wordmark } from '../brand';

export const REPO_URL = 'https://github.com/danial-001/menumint';

export function SiteNav({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-cream/[0.06] bg-roast-950">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" aria-label="MenuMint home"><Wordmark size={20} dark /></Link>
        <nav aria-label="Site" className="hidden items-center gap-1 text-[14px] text-latte md:flex">
          <a href="#how" className="rounded-lg px-3 py-2 transition-colors hover:text-cream">How it works</a>
          <a href="#features" className="rounded-lg px-3 py-2 transition-colors hover:text-cream">Features</a>
          <a href="#trust" className="rounded-lg px-3 py-2 transition-colors hover:text-cream">Under the hood</a>
          <a href={REPO_URL} className="rounded-lg px-3 py-2 transition-colors hover:text-cream">GitHub</a>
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

export function GithubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}
