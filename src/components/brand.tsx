export function Mark({ size = 32, className = '', title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect width="64" height="64" rx="14" fill="#059669" />
      <path d="M17 47C14 31 24 17 47 15c2 21-9 33-30 32z" fill="#fff" />
      <path d="M19 45L39 24M27 37v-8M33 31h7" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Wordmark({ size = 22, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark size={Math.round(size * 1.35)} />
      <span className="display leading-none" style={{ fontSize: size }}>
        <span className={dark ? 'text-cream' : 'text-espresso'}>Menu</span>
        <span className={dark ? 'text-foam' : 'text-mint-700'}>Mint</span>
      </span>
    </span>
  );
}
