'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BookOpen, Carrot, LayoutDashboard, LogOut, Menu as MenuIcon, ScrollText, Settings, X } from 'lucide-react';
import { signOut } from '@/app/actions';
import { Wordmark } from './brand';

const NAV = [
  { href: '/studio', label: 'Overview', Icon: LayoutDashboard },
  { href: '/studio/ingredients', label: 'Ingredients', Icon: Carrot },
  { href: '/studio/recipes', label: 'Recipes', Icon: BookOpen },
  { href: '/studio/menus', label: 'Menus', Icon: ScrollText },
  { href: '/studio/settings', label: 'Settings', Icon: Settings },
];

function Links({ pending, onNavigate }: { pending: number; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <ul className="grid gap-1">
      {NAV.map(({ href, label, Icon }) => {
        const active = href === '/studio' ? path === href : path.startsWith(href);
        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[42px] items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium transition-colors ${active ? 'bg-paper text-espresso shadow-[var(--shadow-card)]' : 'text-mocha hover:bg-oat-200/50 hover:text-espresso'}`}>
              {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-mint-700" aria-hidden />}
              <Icon size={18} aria-hidden className={active ? 'text-mint-700' : ''} />
              {label}
              {href === '/studio/menus' && pending > 0 && (
                <span className="ml-auto rounded-full bg-saffron-50 px-2 py-0.5 text-[12px] font-semibold text-saffron-800" title="Menus with unpublished changes">
                  {pending}<span className="sr-only"> menus with unpublished changes</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Footer({ cafe, name }: { cafe: string; name: string }) {
  return (
    <div className="border-t border-oat-200 pt-4">
      <p className="truncate text-[15px] font-semibold">{cafe}</p>
      <p className="truncate text-[13px] text-mocha">{name}</p>
      <form action={signOut} className="mt-3">
        <button className="btn btn-ghost btn-sm -ml-2.5 text-mocha"><LogOut size={16} aria-hidden />Sign out</button>
      </form>
    </div>
  );
}

export function StudioNav({ cafe, name, pending }: { cafe: string; name: string; pending: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col justify-between border-r border-oat-200 px-4 py-6 lg:flex">
        <div>
          <Link href="/studio" className="block px-2" aria-label="MenuMint studio home"><Wordmark size={20} /></Link>
          <nav aria-label="Studio" className="mt-8"><Links pending={pending} /></nav>
        </div>
        <Footer cafe={cafe} name={name} />
      </aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-oat-200 bg-cream/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <Link href="/studio" aria-label="MenuMint studio home"><Wordmark size={18} /></Link>
        <button className="btn btn-ghost btn-icon" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <MenuIcon size={20} aria-hidden />}<span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>
      {open && (
        <div id="mobile-nav" className="fixed inset-x-0 top-[61px] z-20 border-b border-oat-200 bg-cream px-4 pb-4 pt-2 shadow-[var(--shadow-lift)] lg:hidden" style={{ animation: 'fade-in 150ms' }}>
          <nav aria-label="Studio"><Links pending={pending} onNavigate={() => setOpen(false)} /></nav>
          <div className="mt-4"><Footer cafe={cafe} name={name} /></div>
        </div>
      )}
    </>
  );
}
