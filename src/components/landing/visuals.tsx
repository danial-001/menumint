import { Egg, Lock, Milk, Nut, Wheat } from 'lucide-react';

/** Ingredients → prep → dish → menu, with the allergen flowing along the edges. Decorative; the section text says the same. */
export function TraceDiagram() {
  const sources = [
    { y: 34, name: 'Plain flour', chip: 'Gluten', Icon: Wheat },
    { y: 96, name: 'Free-range eggs', chip: 'Eggs', Icon: Egg },
    { y: 158, name: 'Butter', chip: 'Milk', Icon: Milk },
    { y: 220, name: 'Walnuts', chip: 'Tree nuts', Icon: Nut, isNew: true },
  ];
  return (
    <div className="relative" aria-hidden>
      <svg viewBox="0 0 640 260" className="w-full" fill="none">
        <defs>
          <linearGradient id="flow" x1="0" x2="1"><stop offset="0" stopColor="#8FD9BD" stopOpacity=".2" /><stop offset="1" stopColor="#1F9E78" /></linearGradient>
          <linearGradient id="flowNew" x1="0" x2="1"><stop offset="0" stopColor="#E0A93B" stopOpacity=".3" /><stop offset="1" stopColor="#E0A93B" /></linearGradient>
        </defs>
        {sources.map((s) => (
          <path key={s.name} d={`M190 ${s.y} C 250 ${s.y}, 250 127, 300 127`} stroke={s.isNew ? 'url(#flowNew)' : 'url(#flow)'} strokeWidth="2" className="flow-line" />
        ))}
        <path d="M430 127 H 470" stroke="url(#flow)" strokeWidth="2" className="flow-line" />
      </svg>
      <div className="absolute inset-0">
        {sources.map(({ y, name, chip, Icon, isNew }) => (
          <div key={name} className="absolute left-0 flex w-[29.5%] -translate-y-1/2 items-center justify-between gap-2 rounded-xl border border-oat-200 bg-paper px-3 py-2 shadow-[var(--shadow-card)]" style={{ top: `${(y / 260) * 100}%` }}>
            <span className="truncate text-[13px] font-medium">{name}</span>
            <span className={`hidden shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold sm:inline-flex ${isNew ? 'bg-saffron-400 text-roast-950' : 'bg-saffron-50 text-saffron-800'}`}><Icon size={11} />{chip}</span>
          </div>
        ))}
        <div className="absolute left-[47%] top-1/2 w-[20%] -translate-y-1/2 rounded-xl border border-mint-500/40 bg-mint-50 px-3 py-2.5 text-center shadow-[var(--shadow-card)]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mint-900">Prep</p>
          <p className="text-[13px] font-semibold text-mint-900">Banana bread loaf</p>
        </div>
        <div className="absolute right-0 top-1/2 w-[25%] -translate-y-1/2 rounded-2xl bg-roast-950 p-3 text-cream shadow-[var(--shadow-lift)]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-foam">On the menu</p>
          <p className="display mt-0.5 text-[15px]">Banana bread</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {[['Gluten', Wheat], ['Eggs', Egg], ['Milk', Milk]].map(([n, I]) => { const C = I as typeof Wheat; return <span key={n as string} className="inline-flex items-center gap-0.5 rounded-full bg-saffron-50 px-1.5 py-0.5 text-[10px] font-semibold text-saffron-800"><C size={9} />{n as string}</span>; })}
            <span className="inline-flex items-center gap-0.5 rounded-full bg-saffron-400 px-1.5 py-0.5 text-[10px] font-bold text-roast-950"><Nut size={9} />Tree nuts</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Margin per dish, as bars against the healthy line. Values are the example café's. */
export function MarginBars() {
  const rows: [string, number][] = [['Latte', 79.5], ['Banana bread', 88.0], ['Avocado toast', 71.2], ['Tomato & mozzarella', 60.0], ['Smoked salmon', 59.7], ['Fresh orange juice', 45.5]];
  return (
    <ul className="grid gap-2.5" aria-hidden>
      {rows.map(([name, m], i) => {
        const band = m >= 65 ? 'bg-mint-500' : m >= 50 ? 'bg-saffron-400' : 'bg-tomato-700';
        return (
          <li key={name} className="grid grid-cols-[120px_1fr_44px] items-center gap-3 text-[12px]">
            <span className="truncate text-mocha">{name}</span>
            <span className="relative h-2.5 rounded-full bg-oat-200/70">
              <span className={`grow-x absolute inset-y-0 left-0 rounded-full ${band}`} style={{ width: `${m}%`, '--d': `${i * 90}ms` } as React.CSSProperties} />
              <span className="absolute -inset-y-1 left-[65%] w-px bg-espresso/40" />
            </span>
            <span className="text-right font-mono font-semibold">{m.toFixed(1)}%</span>
          </li>
        );
      })}
      <li className="pl-[132px] text-[11px] text-mocha">│ healthy from 65%</li>
    </ul>
  );
}

export function ReviewDiff() {
  return (
    <div className="grid gap-2 text-[13px]" aria-hidden>
      <div className="flex items-center gap-3 rounded-xl border-l-4 border-saffron-400 bg-saffron-50 px-3 py-2.5 text-saffron-800"><Nut size={15} /><span><strong>Banana bread</strong> now contains Tree nuts</span><span className="ml-auto rounded-full bg-saffron-800 px-2 py-0.5 text-[10px] font-bold text-white">Allergen</span></div>
      <div className="flex items-center gap-3 rounded-xl border-l-4 border-oat-400 bg-cream px-3 py-2.5"><span className="font-mono text-mocha">$</span><span><strong>Hot chocolate</strong> price changed</span><span className="ml-auto font-mono text-mocha"><s>$4.40</s> → <span className="text-espresso">$4.60</span></span></div>
    </div>
  );
}

export function VersionTimeline() {
  return (
    <ol className="relative grid gap-3 pl-6 text-[13px]" aria-hidden>
      <span className="absolute bottom-2 left-[7px] top-2 w-px bg-oat-400/60" />
      {[
        ['v3', 'Spring 2027 · draft', false, false],
        ['v2', 'Winter 2026 · live', true, false],
        ['v1', 'Winter 2026 · kept', false, true],
      ].map(([v, label, live, locked]) => (
        <li key={v as string} className="relative flex items-center gap-3">
          <span className={`absolute -left-6 top-1/2 size-3.5 -translate-y-1/2 rounded-full border-2 ${live ? 'pulse-dot border-mint-700 bg-mint-500 text-mint-500' : 'border-oat-400 bg-paper'}`} />
          <span className="font-mono font-semibold">{v as string}</span>
          <span className="text-mocha">{label as string}</span>
          {(live || locked) && <Lock size={12} className="ml-auto text-mocha" />}
        </li>
      ))}
    </ol>
  );
}
