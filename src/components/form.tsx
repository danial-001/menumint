'use client';

import { useFormStatus } from 'react-dom';

export function Field({ label, name, error, hint, children, className = '' }: { label: string; name?: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`field ${className}`}>
      <label className="field-label" htmlFor={name}>{label}</label>
      {children}
      {error ? <p className="field-error" id={name ? `${name}-error` : undefined}>{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

export function SubmitButton({ children, pending: label = 'Saving…', className = 'btn btn-primary', disabled }: { children: React.ReactNode; pending?: string; className?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending || disabled} aria-busy={pending}>{pending ? label : children}</button>;
}

export function FormMessage({ state }: { state: { ok?: boolean; message?: string } }) {
  if (!state.message) return <div aria-live="polite" className="sr-only" />;
  return <p role={state.ok ? 'status' : 'alert'} aria-live="polite" className={`notice ${state.ok ? 'notice-success' : 'notice-error'}`}>{state.message}</p>;
}
