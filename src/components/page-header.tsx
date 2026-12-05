import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export function PageHeader({ title, description, back, actions, eyebrow }: { title: string; description?: React.ReactNode; back?: { href: string; label: string }; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-[14px] font-medium text-mocha hover:text-espresso"><ChevronLeft size={16} aria-hidden />{back.label}</Link>}
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="display text-[26px] leading-tight sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 max-w-[680px] text-[15px] text-mocha [overflow-wrap:anywhere]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="card grid place-items-center px-6 py-14 text-center">
      <h2 className="display text-[20px]">{title}</h2>
      <p className="mt-2 max-w-[440px] text-mocha">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
