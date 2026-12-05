/** Re-mounts on every studio navigation, so each page eases in. Reduced motion turns this into a plain fade. */
export default function StudioTemplate({ children }: { children: React.ReactNode }) {
  return <div className="[animation:page-in_320ms_var(--ease-brand)_both]">{children}</div>;
}
