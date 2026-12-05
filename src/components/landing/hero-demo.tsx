'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Check, Milk, QrCode, TrendingUp } from 'lucide-react';
import { Mark } from '../brand';

/*
 * The hero plays the product's core loop with real numbers from the example café:
 * a latte costs 18 g espresso ($0.432) + 200 ml milk + a cup ($0.09).
 * Phase 0: milk at $2.00/L → cost $0.92, margin 79.5%.
 * Phase 1: milk rises to $2.40/L → the line re-costs to $0.48, cost $1.00, margin 77.7%.
 * Phase 2: the owner publishes version 2; the guest's phone updates.
 */
const PHASES = [
  { milk: '$0.40', milkPrice: '$2.00 / L', cost: '$0.92', margin: 79.5, version: 1, toast: null },
  { milk: '$0.48', milkPrice: '$2.40 / L', cost: '$1.00', margin: 77.7, version: 1, toast: 'Whole milk now $2.40 / L · 6 recipes re-costed' },
  { milk: '$0.48', milkPrice: '$2.40 / L', cost: '$1.00', margin: 77.7, version: 2, toast: 'Version 2 published · guests see it now' },
] as const;

function Ring({ value }: { value: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 76 76" className="size-[76px] -rotate-90" aria-hidden>
      <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(251,246,238,0.08)" strokeWidth="7" />
      <circle cx="38" cy="38" r={r} fill="none" stroke="url(#ring)" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(.2,.7,.2,1)' }} />
      <defs><linearGradient id="ring" x1="0" x2="1"><stop offset="0" stopColor="#1F9E78" /><stop offset="1" stopColor="#8FD9BD" /></linearGradient></defs>
    </svg>
  );
}

export function HeroDemo() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setPhase((p) => (p + 1) % PHASES.length), 3200);
    return () => clearInterval(t);
  }, [reduce]);
  const p = PHASES[reduce ? 1 : phase];
  const changed = p.milk !== PHASES[0].milk;

  return (
    <div className="relative mx-auto w-full max-w-[1060px]" role="img" aria-label="MenuMint recipe editor: a latte costs $0.92 with a 79.5% margin. When milk rises to $2.40 a litre the cost becomes $1.00 and the margin 77.7%, then version 2 of the menu is published to guests' phones.">
      <div aria-hidden>
        {/* glow under the window */}
        <div className="absolute inset-x-[10%] -bottom-10 top-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(31,158,120,0.35),transparent)] blur-2xl" />

        <div className="glass-dark border-gradient relative overflow-hidden rounded-[22px] text-left">
          <div className="flex items-center gap-2 border-b border-roast-700 px-4 py-3">
            <span className="size-2.5 rounded-full bg-[#E5674F]" /><span className="size-2.5 rounded-full bg-saffron-400" /><span className="size-2.5 rounded-full bg-mint-500" />
            <span className="mx-auto rounded-md bg-roast-950/70 px-3 py-1 font-mono text-[11px] text-latte">menumint · studio / recipes / latte</span>
          </div>
          <div className="grid gap-0 md:grid-cols-[200px_1fr_250px]">
            {/* mini sidebar */}
            <div className="hidden border-r border-roast-700 p-4 md:block">
              <div className="flex items-center gap-2"><Mark size={22} /><span className="display text-[15px] text-cream">MenuMint</span></div>
              <ul className="mt-6 grid gap-1 text-[13px] text-latte">
                {['Overview', 'Ingredients', 'Recipes', 'Menus'].map((n) => (
                  <li key={n} className={`rounded-lg px-3 py-2 ${n === 'Recipes' ? 'bg-cream/10 text-cream' : ''}`}>{n}{n === 'Menus' && p.version === 1 && changed && <span className="float-right rounded-full bg-saffron-400 px-1.5 text-[10px] font-bold text-roast-950">1</span>}</li>
                ))}
              </ul>
            </div>
            {/* recipe */}
            <div className="p-5 text-left sm:p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foam">Dish</p>
              <div className="mt-1 flex items-baseline justify-between"><p className="display text-[26px] text-cream">Latte</p><p className="font-mono text-[14px] text-latte">sells for <span className="text-cream">$4.50</span></p></div>
              <div className="mt-4 overflow-hidden rounded-xl border border-roast-700">
                {[
                  ['Espresso beans', '18 g', '$0.43', false],
                  ['Whole milk', '200 ml', p.milk, true],
                  ['Paper cup + lid', '1 pc', '$0.09', false],
                ].map(([name, qty, cost, isMilk]) => (
                  <div key={name as string} className={`flex items-center justify-between gap-3 border-b border-roast-700 px-4 py-3 text-[14px] transition-colors duration-500 ${isMilk && changed && p.version === 1 ? 'bg-saffron-400/12' : ''}`}>
                    <span className="flex items-center gap-2 text-cream">{name}{isMilk && <span className={`hidden whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] sm:inline transition-colors duration-500 ${changed ? 'bg-saffron-400/20 text-saffron-400' : 'bg-cream/8 text-latte'}`}>{p.milkPrice}</span>}</span>
                    <span className="flex items-center gap-6"><span className="whitespace-nowrap font-mono text-latte">{qty}</span><span key={cost as string} className="value-bump w-12 text-right font-mono text-cream">{cost}</span></span>
                  </div>
                ))}
                <div className="flex items-center justify-between bg-cream/[0.03] px-4 py-3 text-[14px] font-semibold text-cream"><span>Cost per serving</span><span key={p.cost} className="value-bump font-mono">{p.cost}</span></div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px]">
                <span className="text-latte">Allergens, from ingredients:</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2.5 py-1 font-semibold text-saffron-800"><Milk size={12} />Milk</span>
                <span className="text-latte">from Whole milk</span>
              </div>
            </div>
            {/* live result */}
            <div className="border-t border-roast-700 p-5 md:border-l md:border-t-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-latte">Per serving</p>
              <div className="mt-3 flex items-center gap-4">
                <div className="relative grid place-items-center"><Ring value={p.margin} /><span key={p.margin} className="value-bump absolute text-[15px] font-semibold text-cream">{p.margin}%</span></div>
                <div>
                  <p className="text-[12px] text-latte">Margin</p>
                  <p className="inline-flex items-center gap-1 rounded-full bg-mint-500/15 px-2 py-0.5 text-[12px] font-semibold text-foam"><TrendingUp size={12} />Healthy</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-cream/[0.05] p-3"><p className="text-[11px] text-latte">Cost</p><p key={p.cost} className="value-bump font-mono text-[18px] text-cream">{p.cost}</p></div>
                <div className="rounded-xl bg-cream/[0.05] p-3"><p className="text-[11px] text-latte">Price</p><p className="font-mono text-[18px] text-cream">$4.50</p></div>
              </div>
              <div className={`mt-4 flex items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold transition-all duration-500 ${p.version === 2 ? 'bg-mint-500 text-white shadow-[var(--shadow-glow)]' : changed ? 'bg-cream text-roast-950' : 'bg-cream/10 text-latte'}`}>
                {p.version === 2 ? <><Check size={14} />Version 2 is live</> : 'Review & publish'}
              </div>
            </div>
          </div>
        </div>

        {/* toast */}
        <div className="pointer-events-none absolute -top-5 left-1/2 z-10 -translate-x-1/2 md:left-[34%]">
          {p.toast && (
            <div key={p.toast} className="rise-in flex items-center gap-2 whitespace-nowrap rounded-full border border-foam/30 bg-roast-800 px-4 py-2 text-[12px] font-medium text-cream shadow-[var(--shadow-float)] sm:text-[13px]">
              <span className="pulse-dot size-2 rounded-full bg-foam text-foam" />{p.toast}
            </div>
          )}
        </div>

        {/* guest phone */}
        <div className="float-slow absolute -bottom-16 hidden w-[200px] lg:-right-24 lg:block xl:-right-32">
          <div className="rounded-[30px] bg-[#0E0A08] p-2 shadow-[0_40px_80px_-20px_rgba(0,0,0,.7),0_0_0_1px_rgba(255,255,255,.08)]">
            <div className="overflow-hidden rounded-[24px] bg-cream text-left">
              <div className="bg-roast-950 px-4 pb-3 pt-5">
                <p className="display text-[15px] text-cream">Corner Bean Café</p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-foam"><span className="size-1.5 rounded-full bg-foam" />Version {p.version} · live</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-mocha">Coffee</p>
                <div className="mt-1.5 flex justify-between"><span className="display text-[14px] text-espresso">Latte</span><span className="text-[12px] font-semibold text-espresso">$4.50</span></div>
                <p className="text-[10px] text-mocha">Double espresso, steamed milk</p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2 py-0.5 text-[10px] font-semibold text-saffron-800"><Milk size={10} />Milk</span>
                <div className="mt-3 flex justify-between border-t border-oat-200 pt-2.5"><span className="display text-[14px] text-espresso">Flat white</span><span className="text-[12px] font-semibold text-espresso">$4.20</span></div>
                <div className="mt-2 flex justify-between"><span className="display text-[14px] text-espresso">Hot chocolate</span><span key={p.version} className="value-bump text-[12px] font-semibold text-espresso">{p.version === 2 ? '$4.60' : '$4.40'}</span></div>
              </div>
              <div className="flex items-center justify-center gap-1.5 bg-oat-200/50 py-2 text-[9px] text-mocha"><QrCode size={10} />Scanned at table 4</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
