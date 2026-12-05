import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Calculator, Carrot, Database, FileCheck2, History, Layers, QrCode, ShieldCheck, Smartphone, Sparkles, Wheat } from 'lucide-react';
import { Wordmark } from '@/components/brand';
import { HeroDemo } from '@/components/landing/hero-demo';
import { GithubIcon, REPO_URL, SiteNav } from '@/components/landing/site-nav';
import { MarginBars, ReviewDiff, TraceDiagram, VersionTimeline } from '@/components/landing/visuals';
import { Reveal } from '@/components/motion';
import { env } from '@/lib/env';
import { currentActor } from '@/server/current';

const steps = [
  { n: '01', Icon: Carrot, title: 'Add what you buy', text: 'Type the pack you buy and what you pay: “1 L for $2.40”. Tick its allergens once.', detail: ['Whole milk', '1 L · $2.40', '= $2.40 / L'] },
  { n: '02', Icon: Calculator, title: 'Build recipes', text: 'Quantities per serving. Cost, margin and allergens update as you type, to the cent.', detail: ['Latte', '3 lines', '$1.00 · 77.7%'] },
  { n: '03', Icon: QrCode, title: 'Review, then publish', text: 'See what guests will notice, allergen changes first. Publish a numbered version to a QR menu.', detail: ['Winter 2026', '2 changes', 'v2 live'] },
];

const facts = [
  ['14', 'allergens tracked, UK & EU list'],
  ['0', 'allergen labels typed by hand'],
  ['100%', 'of published versions kept, unchangeable'],
  ['320 px', 'guest menu, works without JavaScript'],
];

export default async function Home() {
  const actor = await currentActor();
  const demo = env.DEMO_MENU_SLUG;
  return (
    <div className="min-h-dvh bg-cream">
      <SiteNav signedIn={!!actor} />

      {/* ───────────── Hero ───────────── */}
      <section aria-labelledby="hero-h" className="glow-hero grain relative isolate overflow-hidden text-cream">
        <div className="grid-lines absolute inset-0 -z-10" aria-hidden />
        <div className="mx-auto max-w-[1200px] px-5 pb-28 pt-14 text-center sm:px-8 sm:pt-20 lg:pb-36">
          <p className="rise-in pill-dark mx-auto">
            <span className="rounded-full bg-mint-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">New</span>
            Allergens traced from every ingredient
          </p>
          <h1 id="hero-h" className="rise-in display mx-auto mt-7 max-w-[920px] text-[44px] leading-[1.02] tracking-[-0.02em] sm:text-[68px] lg:text-[80px]" style={{ '--d': '80ms' } as React.CSSProperties}>
            Every dish costed.<br /><em className="text-gradient font-medium">Every allergen traced.</em>
          </h1>
          <p className="rise-in mx-auto mt-6 max-w-[620px] text-[18px] leading-relaxed text-latte sm:text-[19px]" style={{ '--d': '160ms' } as React.CSSProperties}>
            MenuMint is the menu studio for small cafés. Enter what you pay once, see the exact cost and margin of every recipe,
            and publish a QR menu whose allergen labels come straight from the ingredients.
          </p>
          <div className="rise-in mt-9 flex flex-wrap items-center justify-center gap-3" style={{ '--d': '240ms' } as React.CSSProperties}>
            <Link href="/start" className="btn btn-primary btn-lg shine">Explore the example café<ArrowRight size={18} aria-hidden /></Link>
            {demo ? (
              <Link href={`/m/${demo}`} className="btn btn-outline-dark btn-lg"><Smartphone size={18} aria-hidden />Open a live guest menu</Link>
            ) : (
              <a href="#how" className="btn btn-outline-dark btn-lg">See how it works</a>
            )}
          </div>
          <p className="rise-in mt-4 text-[13px] text-latte/80" style={{ '--d': '300ms' } as React.CSSProperties}>Free portfolio project · no card · no emails</p>

          <div className="rise-in mt-14 sm:mt-16" style={{ '--d': '380ms' } as React.CSSProperties}><HeroDemo /></div>
        </div>
      </section>

      {/* ───────────── Facts ───────────── */}
      <section aria-label="MenuMint in numbers" className="border-b border-oat-200 bg-paper">
        <dl className="mx-auto grid max-w-[1200px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4">
          {facts.map(([k, v], i) => (
            <Reveal key={v} delay={i * 80} className={`py-8 lg:py-10 ${i ? 'lg:border-l' : ''} ${i % 2 ? 'border-l' : ''} hairline px-4 sm:px-6`}>
              <dt className="sr-only">{v}</dt>
              <dd className="display text-[34px] leading-none text-mint-700 sm:text-[40px]">{k}</dd>
              <dd className="mt-2 text-[14px] text-mocha">{v}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* ───────────── How it works ───────────── */}
      <section id="how" aria-labelledby="how-h" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
        <Reveal className="mx-auto max-w-[680px] text-center">
          <p className="eyebrow">How it works</p>
          <h2 id="how-h" className="display mt-3 text-[36px] leading-[1.08] sm:text-[48px]">From supplier invoice to the guest’s phone in <span className="text-gradient-mint">three steps</span>.</h2>
        </Reveal>
        <ol className="relative mt-16 grid gap-6 lg:grid-cols-3">
          <span className="absolute left-[16%] right-[16%] top-[52px] hidden h-px bg-[linear-gradient(90deg,transparent,var(--color-oat-400),transparent)] lg:block" aria-hidden />
          {steps.map(({ n, Icon, title, text, detail }, i) => (
            <Reveal as="li" key={n} delay={i * 120} className="card card-hover relative p-7">
              <div className="flex items-center justify-between">
                <span className="grid size-[52px] place-items-center rounded-2xl bg-roast-950 text-foam shadow-[var(--shadow-lift)]"><Icon size={24} aria-hidden /></span>
                <span className="font-mono text-[13px] text-oat-400">{n}</span>
              </div>
              <h3 className="display mt-6 text-[24px]">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mocha">{text}</p>
              <div className="mt-6 flex items-center justify-between rounded-xl bg-cream px-4 py-3 text-[13px]" aria-hidden>
                <span className="font-semibold">{detail[0]}</span><span className="text-mocha">{detail[1]}</span><span className="font-mono font-semibold text-mint-700">{detail[2]}</span>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ───────────── Feature bento ───────────── */}
      <section id="features" aria-labelledby="features-h" className="scroll-mt-20 border-y border-oat-200 bg-[linear-gradient(180deg,var(--color-paper),var(--color-cream))]">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 lg:py-32">
          <Reveal className="max-w-[640px]">
            <p className="eyebrow">Features</p>
            <h2 id="features-h" className="display mt-3 text-[36px] leading-[1.08] sm:text-[48px]">The numbers a café owner actually decides with.</h2>
          </Reveal>
          <div className="mt-14 grid gap-5 lg:grid-cols-6">
            <Reveal className="card card-hover overflow-hidden p-7 lg:col-span-4">
              <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-saffron-50 text-saffron-800"><Wheat size={20} aria-hidden /></span>
                <div><h3 className="text-[19px] font-semibold">Allergens follow the recipe, through every prep</h3><p className="mt-1 text-[15px] text-mocha">Add walnuts to the banana bread loaf and every dish that uses the loaf now says “Tree nuts”. Nobody has to remember.</p></div></div>
              <div className="mt-8"><TraceDiagram /></div>
            </Reveal>
            <Reveal delay={100} className="card card-hover p-7 lg:col-span-2">
              <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint-50 text-mint-700"><Calculator size={20} aria-hidden /></span>
                <div><h3 className="text-[19px] font-semibold">Margins at a glance</h3><p className="mt-1 text-[15px] text-mocha">Healthy, thin or low, against your own targets.</p></div></div>
              <div className="mt-7"><MarginBars /></div>
            </Reveal>
            <Reveal className="card card-hover p-7 lg:col-span-3">
              <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-saffron-50 text-saffron-800"><FileCheck2 size={20} aria-hidden /></span>
                <div><h3 className="text-[19px] font-semibold">A review screen that puts allergens first</h3><p className="mt-1 text-[15px] text-mocha">Before publishing, see exactly what guests will notice. Allergen changes need an explicit tick.</p></div></div>
              <div className="mt-7"><ReviewDiff /></div>
            </Reveal>
            <Reveal delay={100} className="card card-hover p-7 lg:col-span-3">
              <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint-50 text-mint-700"><History size={20} aria-hidden /></span>
                <div><h3 className="text-[19px] font-semibold">Every published version is kept, unchangeable</h3><p className="mt-1 text-[15px] text-mocha">Guests only ever see what you approved. Older versions stay readable at their own link.</p></div></div>
              <div className="mt-7"><VersionTimeline /></div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── Under the hood ───────────── */}
      <section id="trust" aria-labelledby="trust-h" className="roast grain relative isolate scroll-mt-16 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_80%_20%,rgba(31,158,120,0.18),transparent_70%)]" aria-hidden />
        <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:py-32">
          <Reveal>
            <p className="eyebrow !text-foam">Under the hood</p>
            <h2 id="trust-h" className="display mt-3 text-[36px] leading-[1.08] sm:text-[48px]">The menu can’t lie about allergens. <span className="text-latte">The database won’t let it.</span></h2>
            <ul className="mt-10 grid gap-6">
              {[
                [Layers, 'Derived, never typed', 'A recursive SQL query walks every ingredient and prep. The browser preview uses the same rules, and a test checks they agree.'],
                [ShieldCheck, 'Published means frozen', 'Each version is a hashed snapshot. A Postgres trigger refuses any edit to it, even from raw SQL.'],
                [Database, 'Money to the cent', 'Postgres numeric and decimal maths. ml is never turned into grams without a density.'],
              ].map(([I, t, d]) => { const Icon = I as typeof Layers; return (
                <li key={t as string} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-roast-700 bg-roast-800 text-foam"><Icon size={19} aria-hidden /></span>
                  <div><h3 className="font-semibold text-cream">{t as string}</h3><p className="mt-1 text-[15px] leading-relaxed text-latte">{d as string}</p></div>
                </li>
              ); })}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <figure className="glass-dark border-gradient overflow-hidden rounded-[20px]">
              <div className="flex items-center gap-2 border-b border-roast-700 px-4 py-3"><span className="size-2.5 rounded-full bg-roast-700" /><span className="size-2.5 rounded-full bg-roast-700" /><span className="size-2.5 rounded-full bg-roast-700" /><span className="ml-2 font-mono text-[12px] text-latte">psql · menumint</span></div>
              <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-[1.9] text-latte"><code>
<span className="text-oat-400">-- try to quietly edit a published menu</span>{'\n'}
<span className="text-foam">UPDATE</span> menu_versions{'\n'}
<span className="text-foam">   SET</span> snapshot = <span className="text-saffron-400">{"'{}'"}</span>{'\n'}
<span className="text-foam"> WHERE</span> version_no = <span className="text-saffron-400">1</span>;{'\n\n'}
<span className="text-[#F08C78]">ERROR:  published menu versions are immutable</span>{'\n'}
<span className="text-cream">HINT:   Publish a new version instead</span>
              </code></pre>
              <figcaption className="border-t border-roast-700 px-6 py-3 text-[13px] text-latte">Guarded in PostgreSQL, tested on every commit.</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ───────────── CTA ───────────── */}
      <section aria-labelledby="cta-h" className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 lg:py-28">
        <Reveal className="glow-hero grain relative isolate overflow-hidden rounded-[28px] px-6 py-16 text-center text-cream sm:px-12 sm:py-20">
          <Sparkles size={28} className="mx-auto text-foam" aria-hidden />
          <h2 id="cta-h" className="display mx-auto mt-5 max-w-[720px] text-[34px] leading-[1.1] sm:text-[48px]">Open a real café and try it in under a minute.</h2>
          <p className="mx-auto mt-4 max-w-[540px] text-[17px] text-latte">Corner Bean Café comes with 29 ingredients, 15 dishes and a menu with two edits waiting for review.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/start" className="btn btn-light btn-lg">Explore the example café<ArrowRight size={18} aria-hidden /></Link>
            <a href={REPO_URL} className="btn btn-outline-dark btn-lg"><GithubIcon />Read the code</a>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-oat-200">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[14px] text-mocha sm:px-8">
          <Wordmark size={18} />
          <p>Project 04 of the 50 Projects Challenge · built by Danial Wajahat</p>
          <a href={REPO_URL} className="inline-flex items-center gap-1 font-medium text-espresso hover:underline">Source on GitHub<ArrowUpRight size={15} aria-hidden /></a>
        </div>
      </footer>
    </div>
  );
}
