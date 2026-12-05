import Image from 'next/image';
import { Reveal } from '../motion';
import { Egg, Milk, Nut, Sprout, TrendingUp, Wheat, type LucideIcon } from 'lucide-react';

type Dish = { src: string; alt: string; name: string; note: string; cost: string; price: string; margin: string; allergens: [string, LucideIcon][]; className: string; sizes: string };

/* Numbers are the Corner Bean example café's, so the photos and the product agree. */
const DISHES: Dish[] = [
  { src: '/photos/latte.webp', alt: 'A latte with heart latte art on a wooden table', name: 'Latte', note: 'Double espresso, steamed milk', cost: '$0.92', price: '$4.50', margin: '79.5%', allergens: [['Milk', Milk]], className: 'min-h-[360px] lg:min-h-[420px]', sizes: '(min-width: 1024px) 560px, 100vw' },
  { src: '/photos/banana-bread.webp', alt: 'Sliced banana bread with nuts on a cooling rack', name: 'Banana bread', note: 'Toasted, with salted butter', cost: '$0.50', price: '$4.20', margin: '88.0%', allergens: [['Gluten', Wheat], ['Eggs', Egg], ['Milk', Milk], ['Tree nuts', Nut]], className: 'min-h-[360px] lg:min-h-[420px]', sizes: '(min-width: 1024px) 560px, 100vw' },
  { src: '/photos/avocado-toast.webp', alt: 'Avocado toast with boiled eggs on a white plate', name: 'Avocado toast', note: 'Smashed avocado, chilli, toasted sesame', cost: '$1.83', price: '$9.20', margin: '80.1%', allergens: [['Gluten', Wheat], ['Sesame', Sprout]], className: 'min-h-[360px] lg:min-h-[420px]', sizes: '(min-width: 1024px) 560px, 100vw' },
  { src: '/photos/coffee-pastries.webp', alt: 'A coffee in a ceramic mug surrounded by pastries and a croissant', name: 'Butter croissant', note: 'Baked fresh every morning', cost: '$0.65', price: '$3.20', margin: '79.7%', allergens: [['Gluten', Wheat], ['Eggs', Egg], ['Milk', Milk]], className: 'min-h-[360px] lg:min-h-[420px]', sizes: '(min-width: 1024px) 560px, 100vw' },
];

export function DishPhotos() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2">
      {DISHES.map((d, i) => (
        <Reveal as="li" key={d.name} delay={i * 90} className={`photo-card group ${d.className}`}>
          <Image src={d.src} alt={d.alt} fill sizes={d.sizes} className="object-cover" />
          <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-cream sm:p-6">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h3 className="display text-[26px] leading-tight sm:text-[30px]">{d.name}</h3>
                <p className="mt-0.5 truncate text-[14px] text-latte">{d.note}</p>
              </div>
              <p className="shrink-0 font-mono text-[18px] font-semibold">{d.price}</p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {d.allergens.map(([label, Icon]) => <span key={label} className="inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2 py-0.5 text-[12px] font-semibold text-saffron-800"><Icon size={12} aria-hidden />{label}</span>)}
            </div>
            <dl className="mt-4 grid max-w-[340px] grid-cols-2 gap-2 rounded-2xl border border-cream/15 bg-roast-950/70 p-3 text-[12px]">
              <div><dt className="text-latte">Cost to make</dt><dd className="font-mono text-[15px] font-semibold">{d.cost}</dd></div>
              <div><dt className="text-latte">Margin</dt><dd className="inline-flex items-center gap-1 font-mono text-[15px] font-semibold text-foam"><TrendingUp size={13} aria-hidden />{d.margin}</dd></div>
            </dl>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
