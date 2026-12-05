'use client';

import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

/** A number that tweens to its new value. Screen readers and tests always get the final text. */
export function CountUp({ value, decimals = 0, prefix = '', suffix = '', duration = 0.9, className = '' }: { value: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const from = useRef(0);
  const format = (n: number) => `${prefix}${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) { el.textContent = format(value); from.current = value; return; }
    const controls = animate(from.current, value, {
      duration, ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (n) => { el.textContent = format(n); },
      onComplete: () => { el.textContent = format(value); },
    });
    from.current = value;
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);
  return <span ref={ref} className={`tabular-nums ${className}`}>{format(value)}</span>;
}

/**
 * Shows a formatted value and briefly highlights it when it changes, so live recalculation is
 * visible without the text ever being wrong.
 */
export function LiveValue({ text, className = '' }: { text: string; className?: string }) {
  const [shown, setShown] = useState(text);
  const [tick, setTick] = useState(0);
  if (shown !== text) { setShown(text); setTick((t) => t + 1); }
  return <span key={tick} className={`inline-block ${tick ? 'value-bump' : ''} ${className}`}>{text}</span>;
}
