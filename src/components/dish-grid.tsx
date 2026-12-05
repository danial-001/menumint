'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { ArrowRight, CakeSlice, CupSoda, Hamburger, Minus, Sparkles, TrendingDown, TrendingUp, UtensilsCrossed, Wheat } from 'lucide-react';
import type { DishTone } from '@/lib/dish-photos';

export type DishCardData = {
  id: string; name: string; description: string; price: string; cost: string; keep: string;
  margin: number | null; band: 'healthy' | 'thin' | 'low' | null; allergens: string[]; suggested: string | null;
  photo: string | null; tone: DishTone; hasErrors: boolean;
};
type Filter = 'all' | 'below' | 'healthy';

const BAND = {
  healthy: { word: 'Good', Icon: TrendingUp, cls: 'band-healthy', bar: 'bg-mint-500' },
  thin: { word: 'Watch', Icon: Minus, cls: 'band-thin', bar: 'bg-saffron-400' },
  low: { word: 'Too low', Icon: TrendingDown, cls: 'band-low', bar: 'bg-tomato-700' },
} as const;
const TONE: Record<DishTone, { bg: string; Icon: typeof Hamburger }> = {
  burger: { bg: 'bg-[linear-gradient(135deg,#FDE68A,#F59E0B)]', Icon: Hamburger },
  side: { bg: 'bg-[linear-gradient(135deg,#FEF3C7,#FCD34D)]', Icon: Wheat },
  drink: { bg: 'bg-[linear-gradient(135deg,#CFFAFE,#67E8F9)]', Icon: CupSoda },
  sweet: { bg: 'bg-[linear-gradient(135deg,#FCE7F3,#F9A8D4)]', Icon: CakeSlice },
  other: { bg: 'bg-[linear-gradient(135deg,#F4F4F5,#D4D4D8)]', Icon: UtensilsCrossed },
};
const SPRING = { type: 'spring', stiffness: 320, damping: 32 } as const;

function DishCard({ d, target, index }: { d: DishCardData; target: number; index: number }) {
  const reduce = useReducedMotion();
  const band = d.band ? BAND[d.band] : null;
  const { bg, Icon } = TONE[d.tone];
  return (
    <motion.li layout={!reduce} initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ ...SPRING, delay: reduce ? 0 : Math.min(index, 8) * 0.035 }} className="min-w-0">
      <Link href={`/studio/recipes/${d.id}`} className="group card card-hover flex h-full flex-col overflow-hidden focus-visible:outline-offset-4">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-oat-200">
          {d.photo
            ? <Image src={d.photo} alt="" fill sizes="(min-width: 1536px) 320px, (min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.05]" />
            : <div className={`grid size-full place-items-center ${bg}`}><Icon size={40} strokeWidth={1.5} className="text-espresso/70 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" aria-hidden /></div>}
          {band && <span className={`band ${band.cls} absolute left-3 top-3 !bg-paper/95 backdrop-blur`}><band.Icon size={13} aria-hidden />{band.word}</span>}
          <span className="absolute right-3 top-3 rounded-full bg-espresso/85 px-2.5 py-1 font-mono text-[13px] font-semibold text-white backdrop-blur">{d.price}</span>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="truncate text-[15px] font-semibold tracking-tight">{d.name}</h3>
          <p className="truncate text-[13px] text-mocha">{d.description || 'No description yet'}</p>

          {d.hasErrors ? <p className="mt-3 text-[13px] font-medium text-tomato-800">Some lines can’t be costed. Open to fix.</p> : (
            <>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-lg bg-cream px-2.5 py-1.5"><dt className="text-mocha">Costs you</dt><dd className="font-mono text-[14px] font-semibold">{d.cost}</dd></div>
                <div className="rounded-lg bg-cream px-2.5 py-1.5"><dt className="text-mocha">You keep</dt><dd className="font-mono text-[14px] font-semibold">{d.keep}</dd></div>
              </dl>
              {d.margin != null && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[12px]"><span className="text-mocha">Profit margin</span><span className="font-mono font-semibold">{d.margin.toFixed(1)}%</span></div>
                  <div className="relative mt-1.5 h-1.5 rounded-full bg-oat-200/70" aria-hidden>
                    <motion.span className={`absolute inset-y-0 left-0 rounded-full ${band?.bar ?? 'bg-oat-400'}`} initial={reduce ? false : { width: 0 }} animate={{ width: `${Math.max(0, Math.min(100, d.margin))}%` }} transition={{ ...SPRING, delay: reduce ? 0 : 0.15 + Math.min(index, 8) * 0.035 }} />
                    <span className="absolute -inset-y-1 w-0.5 rounded bg-espresso/60" style={{ left: `${target}%` }} />
                  </div>
                </div>
              )}
            </>
          )}

          <div className="mt-3 flex min-h-[22px] flex-wrap gap-1">
            {d.allergens.slice(0, 3).map((a) => <span key={a} className="chip">{a}</span>)}
            {d.allergens.length > 3 && <span className="chip chip-neutral" title={d.allergens.slice(3).join(', ')}>+{d.allergens.length - 3}</span>}
            {!d.allergens.length && <span className="text-[12px] text-mocha">No listed allergens</span>}
          </div>

          {d.suggested && (
            <p className="mt-auto pt-3">
              <span className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-oat-400/70 px-2.5 py-2 text-[12.5px] transition-colors group-hover:border-espresso/40 group-hover:bg-cream">
                <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-mint-700" aria-hidden />Charge <strong className="font-mono">{d.suggested}</strong> to reach {target}%</span>
                <ArrowRight size={14} className="text-mocha transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </p>
          )}
        </div>
      </Link>
    </motion.li>
  );
}

export function DishGrid({ dishes, target, initial = 'all' }: { dishes: DishCardData[]; target: number; initial?: Filter }) {
  const [filter, setFilter] = useState<Filter>(initial);
  const match = (f: Filter, d: DishCardData) => f === 'all' || (f === 'healthy' ? d.band === 'healthy' : d.band === 'thin' || d.band === 'low');
  const count = (f: Filter) => dishes.filter((d) => match(f, d)).length;
  const tabs: [Filter, string][] = [['all', 'All dishes'], ['below', 'Below target'], ['healthy', 'On target']];
  const shown = dishes.filter((d) => match(filter, d));
  return (
    <LayoutGroup>
      <div role="tablist" aria-label="Filter dishes by profit" className="inline-flex flex-wrap gap-1 rounded-[10px] border border-oat-200 bg-cream p-1">
        {tabs.map(([f, label]) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}
            className={`relative rounded-[7px] px-3 py-1.5 text-[13px] font-medium transition-colors ${filter === f ? 'text-espresso' : 'text-mocha hover:text-espresso'}`}>
            {filter === f && <motion.span layoutId="dish-filter" transition={SPRING} className="absolute inset-0 rounded-[7px] bg-paper shadow-[0_1px_3px_rgba(9,9,11,.12)]" aria-hidden />}
            <span className="relative">{label} <span className="font-mono text-mocha">{count(f)}</span></span>
          </button>
        ))}
      </div>
      <motion.ul layout className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((d, i) => <DishCard key={d.id} d={d} target={target} index={i} />)}
        </AnimatePresence>
      </motion.ul>
      {!shown.length && <p className="mt-6 text-[14px] text-mocha">No dishes here. {filter !== 'all' && 'Nice.'}</p>}
    </LayoutGroup>
  );
}
