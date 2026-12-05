import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpenCheck, Carrot, QrCode } from 'lucide-react';
import { AuthPanel } from '@/components/auth-panel';
import { AuthStory } from '@/components/auth-story';
import { Wordmark } from '@/components/brand';
import { currentActor } from '@/server/current';

const STEPS = [
  { Icon: Carrot, title: 'Add what you buy', text: 'Each ingredient once, with the price you pay and what it contains.' },
  { Icon: BookOpenCheck, title: 'Build your dishes', text: 'Cost, profit and allergens work themselves out as you type.' },
  { Icon: QrCode, title: 'Publish a QR menu', text: 'Guests filter by allergy. Nothing changes until you publish.' },
];

export default async function Home({ searchParams }: { searchParams: Promise<{ signin?: string; deleted?: string }> }) {
  if (await currentActor()) redirect('/studio');
  const { signin, deleted } = await searchParams;
  return (
    <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:overflow-hidden">
      <main className="flex min-h-dvh flex-col px-5 py-6 sm:px-10 lg:min-h-0 lg:overflow-y-auto lg:px-14 lg:[scrollbar-width:thin]">
        <Link href="/" aria-label="MenuMint" className="self-start"><Wordmark size={19} /></Link>
        <div className="rise-in mx-auto my-auto w-full max-w-[400px] py-10">
          <h1 className="display text-[30px] leading-tight">{signin ? 'Welcome back' : 'Know what every dish earns'}</h1>
          <p className="mt-2 text-[15px] text-mocha">{signin ? 'Sign in to your restaurant.' : 'Food prices change every month. MenuMint re-costs every dish for you and shows exactly where profit is slipping.'}</p>
          {deleted && <p className="notice notice-success mt-5" role="status">Your restaurant and all its data were deleted.</p>}
          <div className="mt-7"><AuthPanel initial={signin ? 'signin' : 'signup'} /></div>
        </div>
        <p className="text-[12.5px] text-mocha">© 2026 MenuMint</p>
      </main>

      <aside aria-labelledby="why-h" className="dot-grid relative hidden overflow-hidden border-l border-oat-200 bg-cream lg:flex lg:flex-col lg:justify-center lg:px-14 xl:px-20">
        <div className="mx-auto w-full max-w-[560px]">
          <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-oat-200 bg-paper px-3 py-1 shadow-[var(--shadow-card)]"><span className="size-1.5 rounded-full bg-tomato-700" aria-hidden />The problem</p>
          <h2 id="why-h" className="display mt-4 text-[34px] leading-[1.1]">Your suppliers raised prices.<br /><span className="text-mocha">Your menu didn’t notice.</span></h2>
          <p className="mt-3 max-w-[480px] text-[15px] text-mocha">Beef, cheese and oil creep up a little every month. Nobody re-costs forty dishes by hand, so profit leaks quietly, and allergen questions get a guess.</p>
          <div className="mt-8"><AuthStory /></div>
          <ol className="mt-8 grid grid-cols-3 gap-3">
            {STEPS.map(({ Icon, title, text }, i) => (
              <li key={title} className="rise-in rounded-xl border border-oat-200 bg-paper p-4 shadow-[var(--shadow-card)]" style={{ '--d': `${300 + i * 90}ms` } as React.CSSProperties}>
                <span className="flex items-center gap-2 text-[13px] font-medium"><span className="grid size-6 place-items-center rounded-md bg-espresso text-[11px] font-semibold text-white">{i + 1}</span><Icon size={15} className="text-mocha" aria-hidden /></span>
                <p className="mt-3 text-[14px] font-semibold">{title}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-mocha">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
