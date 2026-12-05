import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calculator, Carrot, FileCheck2, History, Layers, Milk, Nut, QrCode, ShieldCheck, Smartphone, Sparkles, Wheat } from 'lucide-react';
import { Wordmark } from '@/components/brand';
import { DishPhotos } from '@/components/landing/dish-photos';
import { HeroDemo } from '@/components/landing/hero-demo';
import { SITE_LINKS, SiteNav } from '@/components/landing/site-nav';
import { MarginBars, ReviewDiff, TraceDiagram, VersionTimeline } from '@/components/landing/visuals';
import { Reveal } from '@/components/motion';
import { env } from '@/lib/env';
import { currentActor } from '@/server/current';

const steps = [
  { n: '01', Icon: Carrot, title: 'Add what you buy', text: 'Type the pack you buy and what you pay: “1 L for $2.40”. Tick its allergens once.', detail: ['Whole milk', '1 L · $2.40', '= $2.40 / L'] },
  { n: '02', Icon: Calculator, title: 'Build your recipes', text: 'Quantities per serving. Cost, margin and allergens update as you type, to the cent.', detail: ['Latte', '3 ingredients', '$1.00 · 77.7%'] },
  { n: '03', Icon: QrCode, title: 'Review, then publish', text: 'See exactly what guests will notice, allergen changes first. Then publish to your QR menu.', detail: ['Winter menu', '2 changes', 'Published'] },
];

const facts = [
  ['14', 'allergens tracked, UK & EU list'],
  ['0', 'allergen labels typed by hand'],
  ['1¢', 'cost accuracy on every dish'],
  ['Any', 'phone can read your QR menu'],
];

export default async function Home() {
  const actor = await currentActor();
  const demo = env.DEMO_MENU_SLUG;
  return (
    <div className="min-h-dvh bg-cream">
      <SiteNav signedIn={!!actor} />

      {/* ───────────── Hero ───────────── */}
      <section aria-labelledby="hero-h" className="glow-hero grain relative isolate overflow-hidden text-cream">
        <div className="wrap pb-28 pt-16 text-center sm:pt-20 lg:pb-36">
          {/* real food, floating behind the product */}
          <figure className="float-slower absolute left-[3%] top-[150px] hidden w-[190px] -rotate-6 overflow-hidden rounded-[22px] shadow-[0_40px_80px_-20px_rgba(0,0,0,.7)] ring-1 ring-cream/10 min-[1360px]:block" aria-hidden>
            <Image src="/photos/latte.webp" alt="" width={460} height={307} className="h-[140px] w-full object-cover" priority />
            <figcaption className="flex items-center justify-between bg-roast-800 px-4 py-3 text-left text-[12px]"><span className="display text-[15px] text-cream">Latte</span><span className="inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2 py-0.5 font-semibold text-saffron-800"><Milk size={11} />Milk</span></figcaption>
          </figure>
          <figure className="float-slow absolute right-[3%] top-[300px] hidden w-[190px] rotate-[5deg] overflow-hidden rounded-[22px] shadow-[0_40px_80px_-20px_rgba(0,0,0,.7)] ring-1 ring-cream/10 min-[1360px]:block" aria-hidden>
            <Image src="/photos/banana-bread.webp" alt="" width={440} height={294} className="h-[140px] w-full object-cover" priority />
            <figcaption className="flex items-center justify-between bg-roast-800 px-4 py-3 text-left text-[12px]"><span className="display text-[15px] text-cream">Banana bread</span><span className="inline-flex items-center gap-1 rounded-full bg-saffron-400 px-2 py-0.5 font-bold text-roast-950"><Nut size={11} />Tree nuts</span></figcaption>
          </figure>

          <p className="rise-in eyebrow !text-foam">The menu studio for small cafés</p>
          <h1 id="hero-h" className="rise-in display mx-auto mt-6 max-w-[920px] text-[44px] leading-[1.02] tracking-[-0.02em] sm:text-[68px] lg:text-[80px]" style={{ '--d': '80ms' } as React.CSSProperties}>
            Every dish costed.<br /><em className="text-gradient font-medium">Every allergen traced.</em>
          </h1>
          <p className="rise-in mx-auto mt-6 max-w-[620px] text-[18px] leading-relaxed text-latte sm:text-[19px]" style={{ '--d': '160ms' } as React.CSSProperties}>
            Enter what you pay once. See the exact cost and margin of every recipe, and publish a QR menu whose allergen labels come straight from your ingredients.
          </p>
          <div className="rise-in mt-9 flex flex-wrap items-center justify-center gap-3" style={{ '--d': '240ms' } as React.CSSProperties}>
            <Link href="/start" className="btn btn-primary btn-lg shine">Try it with an example café<ArrowRight size={18} aria-hidden /></Link>
            {demo
              ? <Link href={`/m/${demo}`} className="btn btn-outline-dark btn-lg"><Smartphone size={18} aria-hidden />See a guest menu</Link>
              : <a href="#how" className="btn btn-outline-dark btn-lg">See how it works</a>}
          </div>
          <p className="rise-in mt-4 text-[13px] text-latte/80" style={{ '--d': '300ms' } as React.CSSProperties}>Free to try · no card needed</p>

          <div className="relative mt-14 sm:mt-16">
            <div className="rise-in" style={{ '--d': '380ms' } as React.CSSProperties}><HeroDemo /></div>
          </div>
        </div>
      </section>

      {/* ───────────── Facts ───────────── */}
      <section aria-label="MenuMint in numbers" className="border-b border-oat-200 bg-paper">
        <dl className="wrap grid grid-cols-2 lg:grid-cols-4">
          {facts.map(([k, v], i) => (
            <Reveal key={v} delay={i * 80} className={`hairline px-4 py-8 sm:px-6 lg:py-10 ${i ? 'lg:border-l' : ''} ${i % 2 ? 'border-l' : ''}`}>
              <dt className="sr-only">{v}</dt>
              <dd className="display text-[34px] leading-none text-mint-700 sm:text-[40px]">{k}</dd>
              <dd className="mt-2 text-[14px] text-mocha">{v}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* ───────────── How it works ───────────── */}
      <section id="how" aria-labelledby="how-h" className="wrap section">
        <Reveal className="mx-auto max-w-[680px] text-center">
          <p className="eyebrow">How it works</p>
          <h2 id="how-h" className="display mt-3 text-[36px] leading-[1.08] sm:text-[48px]">From the supplier’s invoice to the guest’s phone in <span className="text-gradient-mint">three steps</span>.</h2>
        </Reveal>
        <ol className="relative mt-14 grid gap-6 lg:grid-cols-3">
          <span className="absolute left-[16%] right-[16%] top-[52px] hidden h-px bg-[linear-gradient(90deg,transparent,var(--color-oat-400),transparent)] lg:block" aria-hidden />
          {steps.map(({ n, Icon, title, text, detail }, i) => (
            <Reveal as="li" key={n} delay={i * 120} className="card card-hover relative p-7">
              <div className="flex items-center justify-between">
                <span className="grid size-[52px] place-items-center rounded-2xl bg-roast-950 text-foam shadow-[var(--shadow-lift)]"><Icon size={24} aria-hidden /></span>
                <span className="font-mono text-[13px] text-mocha">{n}</span>
              </div>
              <h3 className="display mt-6 text-[24px]">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mocha">{text}</p>
              <div className="mt-6 flex items-center justify-between gap-2 rounded-xl bg-cream px-4 py-3 text-[13px]" aria-hidden>
                <span className="font-semibold">{detail[0]}</span><span className="text-mocha">{detail[1]}</span><span className="font-mono font-semibold text-mint-700">{detail[2]}</span>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ───────────── Dishes (photography) ───────────── */}
      <section id="dishes" aria-labelledby="dishes-h" className="roast grain relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_50%_at_15%_0%,rgba(31,158,120,0.2),transparent_70%),radial-gradient(40%_50%_at_100%_100%,rgba(224,169,59,0.14),transparent_70%)]" aria-hidden />
        <div className="wrap section">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[620px]">
              <p className="eyebrow !text-foam">Your dishes</p>
              <h2 id="dishes-h" className="display mt-3 text-[36px] leading-[1.08] sm:text-[48px]">Know what every plate earns, and exactly what’s in it.</h2>
            </div>
            <p className="max-w-[400px] text-[16px] leading-relaxed text-latte">Each dish carries its true cost, its margin and its allergens, worked out from the ingredients you already buy.</p>
          </Reveal>
          <div className="mt-12"><DishPhotos /></div>
        </div>
      </section>

      {/* ───────────── Feature bento ───────────── */}
      <section id="features" aria-labelledby="features-h" className="border-b border-oat-200 bg-[linear-gradient(180deg,var(--color-paper),var(--color-cream))]">
        <div className="wrap section">
          <Reveal className="max-w-[640px]">
            <p className="eyebrow">Features</p>
            <h2 id="features-h" className="display mt-3 text-[36px] leading-[1.08] sm:text-[48px]">The numbers a café owner actually decides with.</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 lg:grid-cols-6">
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
                <div><h3 className="text-[19px] font-semibold">Every published menu is kept</h3><p className="mt-1 text-[15px] text-mocha">Guests only ever see what you approved, and you can always look back at what was on the table.</p></div></div>
              <div className="mt-7"><VersionTimeline /></div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── Trust ───────────── */}
      <section id="trust" aria-labelledby="trust-h" className="wrap section">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <Reveal className="relative">
            <div className="photo-card aspect-[4/3.4]">
              <Image src="/photos/barista.webp" alt="A barista pouring steamed milk into a latte" fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover" />
            </div>
            <div className="float-slow absolute -bottom-6 right-4 z-10 w-[260px] rounded-2xl border border-oat-200 bg-paper p-4 shadow-[var(--shadow-lift)] sm:-right-6" aria-hidden>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mocha">Before publishing</p>
              <p className="mt-2 flex items-start gap-2 text-[14px] text-saffron-800"><Nut size={16} className="mt-0.5 shrink-0" /><span><strong>Banana bread</strong> now contains Tree nuts</span></p>
              <p className="mt-3 flex items-center gap-2 rounded-lg bg-mint-50 px-3 py-2 text-[13px] font-semibold text-mint-900"><ShieldCheck size={15} />Checked with the team</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="eyebrow">Why it’s safe</p>
            <h2 id="trust-h" className="display mt-3 text-[36px] leading-[1.08] sm:text-[48px]">A menu your guests can trust, even on a busy morning.</h2>
            <ul className="mt-10 grid gap-7">
              {[
                [Layers, 'Labels come from the recipe', 'Allergens are stored once, on each ingredient. Every dish, and every prep inside it, picks them up automatically.'],
                [ShieldCheck, 'Nothing changes by accident', 'Guests see only the version you approved. A half-finished edit never reaches a table, and published menus can’t be altered.'],
                [Calculator, 'Money to the cent', 'Costs are exact, units are explicit, and millilitres are never guessed into grams.'],
              ].map(([I, t, d]) => { const Icon = I as typeof Layers; return (
                <li key={t as string} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-roast-950 text-foam"><Icon size={20} aria-hidden /></span>
                  <div><h3 className="text-[17px] font-semibold">{t as string}</h3><p className="mt-1 text-[15px] leading-relaxed text-mocha">{d as string}</p></div>
                </li>
              ); })}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ───────────── CTA ───────────── */}
      <section aria-labelledby="cta-h" className="wrap pb-24 lg:pb-28">
        <Reveal className="photo-card !rounded-[28px] px-6 py-16 text-center text-cream sm:px-12 sm:py-24">
          <Image src="/photos/cafe-counter.webp" alt="" fill sizes="(min-width: 1200px) 1120px, 100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-roast-950/80" aria-hidden />
          <div className="relative z-10">
            <Sparkles size={28} className="mx-auto text-foam" aria-hidden />
            <h2 id="cta-h" className="display mx-auto mt-5 max-w-[720px] text-[34px] leading-[1.1] sm:text-[48px]">Open your café and try it in under a minute.</h2>
            <p className="mx-auto mt-4 max-w-[560px] text-[17px] text-latte">Start from Corner Bean Café: 29 ingredients, 15 dishes and a menu with two edits waiting for your review.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/start" className="btn btn-light btn-lg">Try it with an example café<ArrowRight size={18} aria-hidden /></Link>
              <Link href="/start?signin=1" className="btn btn-outline-dark btn-lg">Sign in</Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-oat-200 bg-paper">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-10 text-[14px] text-mocha">
          <Wordmark size={18} />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            {SITE_LINKS.map(([href, label]) => <a key={href} href={href} className="transition-colors hover:text-espresso">{label}</a>)}
          </nav>
          <p>© 2026 MenuMint</p>
        </div>
      </footer>
    </div>
  );
}
