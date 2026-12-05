'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, Minus, QrCode, Sparkles, TrendingUp } from 'lucide-react';

/*
 * The example restaurant's Classic beef burger, to the cent (see services/example.ts):
 * beef mince goes from $12.00 to $14.00 / kg, so the plate cost rises $0.30 and the margin
 * slips under the 70% target. MenuMint suggests $11.40, the lowest 10-cent price back above it.
 */
const PHASES = [
  { price: '$10.50', cost: '$3.11', profit: '$7.39', margin: 70.4, band: 'good' },
  { price: '$10.50', cost: '$3.41', profit: '$7.09', margin: 67.5, band: 'watch' },
  { price: '$10.50', cost: '$3.41', profit: '$7.09', margin: 67.5, band: 'watch' },
  { price: '$11.40', cost: '$3.41', profit: '$7.99', margin: 70.1, band: 'good' },
] as const;
const CAPTIONS = ['Today', 'Two days later: beef mince costs 17% more', 'MenuMint spots it and suggests a fix', 'Fixed. Profit is back on target'];
const SPRING = { type: 'spring', stiffness: 260, damping: 30 } as const;

function Value({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`relative inline-grid overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={text} initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '-110%' }} transition={SPRING}>{text}</motion.span>
      </AnimatePresence>
    </span>
  );
}

export function AuthStory() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setStep((p) => (p + 1) % PHASES.length), 2800);
    return () => clearInterval(t);
  }, [reduce]);
  const phase = reduce ? 3 : step; // reduced motion: show the resolved state, no loop
  const p = PHASES[phase];
  const watch = p.band === 'watch';

  return (
    <figure className="relative" aria-label="Example: when beef mince rises 17%, the classic beef burger's margin falls from 70.4% to 67.5%. MenuMint suggests $11.40, which brings it back to 70.1%.">
      <div aria-hidden className="rounded-2xl border border-oat-200 bg-paper p-2 shadow-[var(--shadow-float)]">
        <div className="flex gap-4 p-3">
          <div className="relative size-[104px] shrink-0 overflow-hidden rounded-xl">
            <Image src="/photos/dishes/classic-beef-burger.webp" alt="" fill sizes="104px" className="object-cover" priority />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[16px] font-semibold tracking-tight">Classic beef burger</p>
                <p className="text-[12.5px] text-mocha">Beef patty, cheddar, lettuce, house sauce</p>
              </div>
              <p className="font-mono text-[16px] font-semibold"><Value text={p.price} /></p>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
              <div className="rounded-lg bg-cream px-2.5 py-1.5"><p className="text-mocha">Costs you</p><p className="font-mono text-[14px] font-semibold"><Value text={p.cost} /></p></div>
              <div className="rounded-lg bg-cream px-2.5 py-1.5"><p className="text-mocha">You keep</p><p className="font-mono text-[14px] font-semibold"><Value text={p.profit} /></p></div>
              <div className={`rounded-lg px-2.5 py-1.5 transition-colors duration-500 ${watch ? 'bg-saffron-50 text-saffron-800' : 'bg-mint-50 text-mint-900'}`}>
                <p className="flex items-center gap-1">{watch ? <Minus size={12} /> : <TrendingUp size={12} />}{watch ? 'Watch' : 'Good'}</p>
                <p className="font-mono text-[14px] font-semibold"><Value text={`${p.margin.toFixed(1)}%`} /></p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-3 pb-2">
          <div className="relative h-2 overflow-hidden rounded-full bg-oat-200/70">
            <motion.div className={`h-full rounded-full ${watch ? 'bg-saffron-400' : 'bg-mint-500'}`} animate={{ width: `${p.margin}%` }} transition={SPRING} />
            <span className="absolute inset-y-[-3px] left-[70%] w-0.5 rounded bg-espresso" />
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-mocha"><span>Profit margin</span><span className="mr-[24%]">70% target</span></div>
        </div>

        <div className="relative min-h-[54px] overflow-hidden px-1 pb-1">
          <AnimatePresence mode="wait" initial={false}>
            {phase === 1 && (
              <motion.div key="rise" initial={{ y: '115%' }} animate={{ y: 0 }} exit={{ y: '-115%' }} transition={SPRING} className="flex items-center gap-3 rounded-xl border border-tomato-700/20 bg-tomato-50 px-3 py-2.5 text-[13px] text-tomato-800">
                <TrendingUp size={16} className="shrink-0" />
                <span><strong className="font-semibold">Beef mince</strong> $12.00 → $14.00 / kg <span className="font-mono">(+17%)</span>. 4 burgers now earn less.</span>
              </motion.div>
            )}
            {phase === 2 && (
              <motion.div key="fix" initial={{ y: '115%' }} animate={{ y: 0 }} exit={{ y: '-115%' }} transition={SPRING} className="flex items-center justify-between gap-3 rounded-xl border border-oat-200 bg-cream px-3 py-2 text-[13px]">
                <span className="flex items-center gap-2"><Sparkles size={16} className="shrink-0 text-mint-700" />Charge <strong className="font-mono">$11.40</strong> to get back to 70%</span>
                <span className="pulse-dot inline-flex items-center gap-1 rounded-lg bg-espresso px-2.5 py-1.5 text-[12px] font-medium text-white">Use price<ArrowRight size={13} /></span>
              </motion.div>
            )}
            {(phase === 0 || phase === 3) && (
              <motion.div key={`ok-${phase}`} initial={{ y: '115%' }} animate={{ y: 0 }} exit={{ y: '-115%' }} transition={SPRING} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-mocha">
                {phase === 3 ? <><span className="grid size-5 place-items-center rounded-full bg-mint-700 text-white"><Check size={12} /></span><span><strong className="font-semibold text-espresso">Published.</strong> Guests see $11.40 on your QR menu.</span><QrCode size={16} className="ml-auto" /></>
                  : <><span className="grid size-5 place-items-center rounded-full bg-mint-50 text-mint-900"><Check size={12} /></span><span>Allergens traced from the recipe: <strong className="font-medium text-espresso">gluten, eggs, milk, mustard, sesame</strong></span></>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <figcaption className="mt-3 flex items-center gap-2 overflow-hidden text-[13px] text-mocha" aria-hidden>
        <span className="flex gap-1">{PHASES.map((_, i) => <span key={i} className={`h-1 rounded-full transition-all duration-500 ${i === phase ? 'w-5 bg-espresso' : 'w-1.5 bg-oat-400/60'}`} />)}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={phase} initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '-110%' }} transition={SPRING}>{CAPTIONS[phase]}</motion.span>
        </AnimatePresence>
      </figcaption>
    </figure>
  );
}
