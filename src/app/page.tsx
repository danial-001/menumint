import Link from 'next/link';
import { ArrowRight, Calculator, History, ShieldCheck } from 'lucide-react';
import { AllergenList } from '@/components/allergen-chip';
import { AuthPanel } from '@/components/auth-panel';
import { Wordmark } from '@/components/brand';
import { MarginBand } from '@/components/margin-band';
import { currentActor } from '@/server/current';

const proof = [
  { Icon: Calculator, title: 'Exact recipe costs', text: 'Enter what you pay once. Every dish shows its cost and margin, to the cent.' },
  { Icon: ShieldCheck, title: 'Allergens that can’t drift', text: 'Labels come from ingredients, never typed by hand, so nothing gets forgotten.' },
  { Icon: History, title: 'Review, then publish', text: 'Guests only see versions you approved. Every version is kept.' },
];

export default async function Home({ searchParams }: { searchParams: Promise<{ signin?: string; deleted?: string }> }) {
  const actor = await currentActor();
  const { signin, deleted } = await searchParams;
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark />
        {actor && <Link href="/studio" className="btn btn-secondary">Open studio<ArrowRight size={16} aria-hidden /></Link>}
      </header>
      <main className="mx-auto grid max-w-[1240px] gap-12 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pt-12">
        <section aria-labelledby="hero">
          <p className="eyebrow">For small cafés</p>
          <h1 id="hero" className="display mt-4 text-[40px] leading-[1.04] sm:text-[56px]">Know what every dish costs. Publish a menu you can trust.</h1>
          <p className="mt-5 max-w-[540px] text-[18px] text-mocha">MenuMint turns your recipes into exact costs and margins, then publishes a QR menu whose allergen labels come straight from the ingredients.</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {proof.map(({ Icon, title, text }) => (
              <li key={title}>
                <span className="grid size-10 place-items-center rounded-[12px] bg-mint-50 text-mint-700"><Icon size={20} aria-hidden /></span>
                <h2 className="mt-3 font-semibold">{title}</h2>
                <p className="mt-1 text-[15px] text-mocha">{text}</p>
              </li>
            ))}
          </ul>
          <figure className="mt-10 hidden overflow-hidden rounded-[24px] border border-oat-200 bg-paper shadow-[var(--shadow-card)] sm:block" aria-label="Example: a latte's cost and its menu label">
            <div className="grid grid-cols-[1.2fr_1fr]">
              <div className="p-6">
                <p className="eyebrow">Latte · recipe</p>
                <dl className="mt-4 grid grid-cols-3 gap-3">
                  {[['Cost', '$0.92'], ['Price', '$4.50'], ['Margin', '79.5%']].map(([k, v]) => (
                    <div key={k} className="rounded-[12px] bg-cream p-3"><dt className="text-[12px] text-mocha">{k}</dt><dd className={`text-[22px] font-semibold ${k === 'Margin' ? 'text-mint-700' : ''}`}>{v}</dd></div>
                  ))}
                </dl>
                <ul className="mt-4 divide-y divide-oat-200 text-[14px]">
                  {[['Espresso beans', '18 g', '$0.43'], ['Whole milk', '200 ml', '$0.40'], ['Paper cup + lid', '1 pc', '$0.09']].map(([n, q, c]) => (
                    <li key={n} className="flex justify-between py-2"><span>{n}</span><span className="font-mono text-mocha">{q}</span><span className="w-14 text-right">{c}</span></li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-center bg-mint-50 p-6">
                <div className="w-full max-w-[240px] rounded-[26px] bg-[#1E1712] p-2 shadow-[var(--shadow-lift)]">
                  <div className="overflow-hidden rounded-[20px] bg-cream">
                    <div className="bg-espresso px-4 py-3"><p className="display text-[16px] text-cream">Corner Bean Café</p><p className="text-[11px] text-foam">Winter 2026</p></div>
                    <div className="px-4 py-3">
                      <div className="flex justify-between"><span className="display text-[16px]">Latte</span><span className="text-[14px] font-semibold">$4.50</span></div>
                      <p className="text-[12px] text-mocha">Double espresso, steamed milk</p>
                      <div className="mt-2"><AllergenList contains={['milk']} size="sm" /></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <figcaption className="flex items-center justify-between border-t border-oat-200 px-6 py-3 text-[13px] text-mocha">
              <span>The label comes from “Whole milk”. Nothing to tick by hand.</span><MarginBand band="healthy" />
            </figcaption>
          </figure>
        </section>
        <section aria-label="Get started" className="lg:pt-4">
          {deleted && <p className="notice notice-success mb-4" role="status">Your café and all its data were deleted.</p>}
          <AuthPanel initial={signin ? 'signin' : 'signup'} />
          <p className="mt-4 text-center text-[13px] text-mocha">A portfolio project: example data is illustrative. No card, no emails.</p>
        </section>
      </main>
    </div>
  );
}
