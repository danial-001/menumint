'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Carrot, LayoutDashboard, LogOut, Menu as MenuIcon, ScrollText, Settings, X } from 'lucide-react';
import { signOut } from '@/app/actions';
import { Wordmark } from './brand';

const NAV = [
  { href: '/studio', label: 'Overview', Icon: LayoutDashboard },
  { href: '/studio/ingredients', label: 'Ingredients', Icon: Carrot },
  { href: '/studio/recipes', label: 'Dishes', Icon: BookOpen },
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
              className={`relative flex min-h-[36px] items-center gap-2.5 rounded-[8px] px-2.5 text-[14px] font-medium transition-colors ${active ? 'text-espresso' : 'text-mocha hover:bg-oat-200/50 hover:text-espresso'}`}>
              {active && (
                <motion.span layoutId={onNavigate ? 'nav-pill-m' : 'nav-pill'} transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-[8px] border border-oat-200 bg-paper shadow-[0_1px_2px_rgba(9,9,11,.06)]" aria-hidden />
              )}
              <Icon size={16} aria-hidden className={`relative ${active ? 'text-espresso' : ''}`} />
              <span className="relative">{label}</span>
              {href === '/studio/menus' && pending > 0 && (
                <span className="relative ml-auto grid min-w-5 place-items-center rounded-full bg-saffron-400 px-1.5 text-[11px] font-semibold leading-5 text-espresso" title="Menus with unpublished changes">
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
    <div className="flex items-center gap-2.5 border-t border-oat-200 pt-4">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-espresso text-[13px] font-semibold text-white" aria-hidden>{cafe.trim().charAt(0).toUpperCase()}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{cafe}</p>
        <p className="truncate text-[12px] text-mocha">{name}</p>
      </div>
      <form action={signOut}>
        <button className="btn btn-ghost btn-icon !size-8 !min-h-8 text-mocha" title="Sign out"><LogOut size={16} aria-hidden /><span className="sr-only">Sign out</span></button>
      </form>
    </div>
  );
}

export function StudioNav({ cafe, name, pending }: { cafe: string; name: string; pending: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-[240px] shrink-0 flex-col justify-between border-r border-oat-200 bg-cream px-3 py-5 lg:flex">
        <div>
          <Link href="/studio" className="block px-2.5" aria-label="MenuMint studio home"><Wordmark size={17} /></Link>
          <p className="mt-7 px-2.5 text-[12px] font-medium text-mocha">Restaurant</p>
          <nav aria-label="Studio" className="mt-2"><Links pending={pending} /></nav>
        </div>
        <Footer cafe={cafe} name={name} />
      </aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-oat-200 bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/studio" aria-label="MenuMint studio home"><Wordmark size={17} /></Link>
        <button className="btn btn-ghost btn-icon" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <MenuIcon size={20} aria-hidden />}<span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>
      {open && (
        <div id="mobile-nav" className="fixed inset-x-0 top-[61px] z-20 border-b border-oat-200 bg-paper px-4 pb-4 pt-2 shadow-[var(--shadow-lift)] lg:hidden" style={{ animation: 'fade-in 150ms' }}>
          <nav aria-label="Studio"><Links pending={pending} onNavigate={() => setOpen(false)} /></nav>
          <div className="mt-4"><Footer cafe={cafe} name={name} /></div>
        </div>
      )}
    </>
  );
}
