import type { Metadata } from 'next';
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
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="glow-hero grain relative isolate hidden overflow-hidden p-10 text-cream lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="grid-lines absolute inset-0 -z-10" aria-hidden />
        <Link href="/" aria-label="MenuMint home"><Wordmark size={22} dark /></Link>
        <div>
          <h2 className="display max-w-[460px] text-[44px] leading-[1.05]">Your menu, costed to the cent.<br /><em className="text-gradient font-medium">Labelled from the recipe.</em></h2>
          <ul className="mt-8 grid gap-3 text-[15px] text-latte">
            {['A real café to explore: 29 ingredients, 15 dishes', 'Two unpublished edits waiting for your review', 'Delete the café and all its data any time'].map((t) => (
              <li key={t} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-mint-500/20 text-foam"><Check size={14} aria-hidden /></span>{t}</li>
            ))}
          </ul>
          <div className="float-slow mt-12 max-w-[380px] rounded-2xl glass-dark p-5" aria-hidden>
            <div className="flex items-baseline justify-between"><p className="display text-[20px]">Banana bread</p><p className="font-mono text-[14px]">$4.20</p></div>
            <p className="text-[13px] text-latte">Toasted, with salted butter</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[['Gluten', Wheat], ['Milk', Milk]].map(([n, I]) => { const C = I as typeof Wheat; return <span key={n as string} className="inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2 py-0.5 text-[12px] font-semibold text-saffron-800"><C size={12} />{n as string}</span>; })}
              <span className="inline-flex items-center gap-1 rounded-full bg-saffron-400 px-2 py-0.5 text-[12px] font-bold text-roast-950"><Nut size={12} />Tree nuts · new</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-roast-700 pt-3 text-[12px]"><span className="text-latte">Margin</span><span className="font-mono font-semibold text-foam">88.0% · Healthy</span></div>
          </div>
        </div>
        <p className="text-[13px] text-latte/80">Project 04 of the 50 Projects Challenge</p>
      </aside>
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-mocha hover:text-espresso"><ArrowLeft size={16} aria-hidden />Home</Link>
          <span className="lg:hidden"><Wordmark size={18} /></span>
        </div>
        <div className="mx-auto my-auto w-full max-w-[480px] py-10">
          <h1 className="display text-[34px] leading-tight">{signin ? 'Welcome back' : 'Open your café'}</h1>
          <p className="mt-2 text-mocha">{signin ? 'Sign in to your studio.' : 'Takes under a minute. Start from the Corner Bean example or from scratch.'}</p>
          {deleted && <p className="notice notice-success mt-5" role="status">Your café and all its data were deleted.</p>}
          <div className="mt-7"><AuthPanel initial={signin ? 'signin' : 'signup'} /></div>
          <p className="mt-4 text-center text-[13px] text-mocha">A portfolio project: example data is illustrative. No card, no emails.</p>
        </div>
      </main>
    </div>
  );
}
