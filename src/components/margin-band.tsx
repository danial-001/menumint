import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { MarginBand as Band } from '@/domain/costing';

const META = {
  healthy: { word: 'Good', Icon: TrendingUp },
  thin: { word: 'Watch', Icon: Minus },
  low: { word: 'Too low', Icon: TrendingDown },
} as const;

export function MarginBand({ band, value, showWord = true }: { band: Band | null; value?: string; showWord?: boolean }) {
  if (!band) return <span className="text-sm text-mocha">—</span>;
  const { word, Icon } = META[band];
  return (
    <span className={`band band-${band}`}>
      <Icon size={14} strokeWidth={2.4} aria-hidden />
      {value && <span className="font-mono">{value}</span>}
      {showWord ? <span>{word}</span> : <span className="sr-only">{word} profit</span>}
    </span>
  );
}
