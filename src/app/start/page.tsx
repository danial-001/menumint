import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Check, Milk, Nut, Wheat } from 'lucide-react';
import { AuthPanel } from '@/components/auth-panel';
import { Wordmark } from '@/components/brand';
import { currentActor } from '@/server/current';

export const metadata: Metadata = { title: 'Start' };

export default async function Start({ searchParams }: { searchParams: Promise<{ signin?: string; deleted?: string }> }) {
  if (await currentActor()) redirect('/studio');
  const { signin, deleted } = await searchParams;
  return (
    <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:overflow-hidden">
      <aside className="relative isolate hidden overflow-hidden text-cream lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        <Image src="/photos/coffee-pastries.webp" alt="" fill priority sizes="50vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(22,16,12,0.55)_0%,rgba(22,16,12,0.78)_55%,rgba(22,16,12,0.95)_100%)]" aria-hidden />
        <Link href="/" aria-label="MenuMint home" className="self-start"><Wordmark size={22} dark /></Link>
        <div>
          <h2 className="display max-w-[480px] text-[44px] leading-[1.05]">Your menu, costed to the cent.<br /><em className="text-gradient font-medium">Labelled from the recipe.</em></h2>
          <ul className="mt-8 grid gap-3 text-[15px] text-cream/90">
            {['Explore a real café: 29 ingredients and 15 dishes', 'Two menu edits waiting for your review', 'Delete the café and all its data any time'].map((t) => (
              <li key={t} className="flex items-center gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-mint-500 text-white"><Check size={14} aria-hidden /></span>{t}</li>
            ))}
          </ul>
          <div className="mt-10 max-w-[380px] rounded-2xl border border-cream/15 bg-roast-950/80 p-5" aria-hidden>
            <div className="flex items-baseline justify-between"><p className="display text-[20px]">Banana bread</p><p className="font-mono text-[14px]">$4.20</p></div>
            <p className="text-[13px] text-latte">Toasted, with salted butter</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[['Gluten', Wheat], ['Milk', Milk]].map(([n, I]) => { const C = I as typeof Wheat; return <span key={n as string} className="inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2 py-0.5 text-[12px] font-semibold text-saffron-800"><C size={12} />{n as string}</span>; })}
              <span className="inline-flex items-center gap-1 rounded-full bg-saffron-400 px-2 py-0.5 text-[12px] font-bold text-roast-950"><Nut size={12} />Tree nuts</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-roast-700 pt-3 text-[12px]"><span className="text-latte">Margin</span><span className="font-mono font-semibold text-foam">88.0% · Healthy</span></div>
          </div>
        </div>
      </aside>
      <main className="flex min-h-dvh flex-col px-5 py-6 sm:px-10 lg:min-h-0 lg:overflow-y-auto lg:[scrollbar-width:thin]">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-mocha transition-colors hover:text-espresso"><ArrowLeft size={16} aria-hidden />Home</Link>
          <span className="lg:hidden"><Wordmark size={18} /></span>
        </div>
        <div className="rise-in mx-auto my-auto w-full max-w-[460px] py-8">
          <h1 className="display text-[34px] leading-tight">{signin ? 'Welcome back' : 'Open your café'}</h1>
          <p className="mt-2 text-mocha">{signin ? 'Sign in to your studio.' : 'Takes under a minute. Start from the Corner Bean example or from scratch.'}</p>
          {deleted && <p className="notice notice-success mt-5" role="status">Your café and all its data were deleted.</p>}
          <div className="mt-7"><AuthPanel initial={signin ? 'signin' : 'signup'} /></div>
        </div>
      </main>
    </div>
  );
}
