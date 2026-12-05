import { Bean, Carrot, Droplets, Egg, Fish, Flower2, Milk, Nut, Shell, Shrimp, Sprout, Wheat, Wine, Leaf, type LucideIcon } from 'lucide-react';
import { allergenLabel, allergenSentence, sortAllergens } from '@/domain/allergens';

const ICONS: Record<string, LucideIcon> = {
  celery: Carrot, gluten: Wheat, crustaceans: Shrimp, eggs: Egg, fish: Fish, lupin: Flower2, milk: Milk,
  molluscs: Shell, mustard: Droplets, 'tree-nuts': Nut, peanuts: Bean, sesame: Sprout, soya: Leaf, sulphites: Wine,
};

export function AllergenIcon({ id, size = 14 }: { id: string; size?: number }) {
  const Icon = ICONS[id] ?? Leaf;
  return <Icon size={size} strokeWidth={2} aria-hidden />;
}

export function AllergenChip({ id, may = false, size = 'md' }: { id: string; may?: boolean; size?: 'sm' | 'md' }) {
  return (
    <span className={`chip ${may ? 'chip-may' : ''} ${size === 'sm' ? '!text-xs !py-0.5' : ''}`}>
      <AllergenIcon id={id} size={size === 'sm' ? 12 : 14} />
      {may ? `May contain ${allergenLabel(id).toLowerCase()}` : allergenLabel(id)}
    </span>
  );
}

/** Visible chips plus one sentence for screen readers (brand guidelines §6). */
export function AllergenList({ contains, mayContain = [], size = 'md', emptyText = 'No listed allergens' }: { contains: readonly string[]; mayContain?: readonly string[]; size?: 'sm' | 'md'; emptyText?: string }) {
  const list = sortAllergens(contains);
  const may = sortAllergens(mayContain).filter((a) => !list.includes(a));
  if (!list.length && !may.length) return <p className="text-[13px] text-mocha">{emptyText}</p>;
  return (
    <div className="relative">
      <p className="sr-only">{allergenSentence(list)}{may.length ? `. May contain ${may.map((a) => allergenLabel(a).toLowerCase()).join(', ')}` : ''}.</p>
      <ul className="flex flex-wrap gap-1.5" aria-hidden>
        {list.map((a) => <li key={a} className="pop-in"><AllergenChip id={a} size={size} /></li>)}
        {may.map((a) => <li key={`may-${a}`}><AllergenChip id={a} may size={size} /></li>)}
      </ul>
    </div>
  );
}
