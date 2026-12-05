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
              className={`relative flex min-h-[42px] items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium transition-colors ${active ? 'text-cream' : 'text-latte hover:bg-cream/[0.06] hover:text-cream'}`}>
              {active && (
                <motion.span layoutId={onNavigate ? 'nav-pill-m' : 'nav-pill'} transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-[10px] border border-cream/10 bg-[linear-gradient(90deg,rgba(31,158,120,0.22),rgba(251,246,238,0.06))]" aria-hidden>
                  <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-foam" />
                </motion.span>
              )}
              <Icon size={18} aria-hidden className={`relative ${active ? 'text-foam' : ''}`} />
              <span className="relative">{label}</span>
              {href === '/studio/menus' && pending > 0 && (
                <span className="relative ml-auto rounded-full bg-saffron-400 px-2 py-0.5 text-[12px] font-bold text-roast-950" title="Menus with unpublished changes">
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
    <div className="rounded-2xl border border-roast-700 bg-roast-800/70 p-3">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#1F9E78,#E0A93B)] text-[14px] font-bold text-roast-950" aria-hidden>{cafe.trim().charAt(0).toUpperCase()}</span>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-cream">{cafe}</p>
          <p className="truncate text-[12px] text-latte">{name}</p>
        </div>
      </div>
      <form action={signOut} className="mt-2">
        <button className="btn btn-sm w-full justify-start !px-2 text-latte hover:bg-cream/[0.06] hover:text-cream"><LogOut size={16} aria-hidden />Sign out</button>
      </form>
    </div>
  );
}

export function StudioNav({ cafe, name, pending }: { cafe: string; name: string; pending: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className="roast grain sticky top-0 isolate hidden h-dvh w-[256px] shrink-0 flex-col justify-between overflow-hidden px-4 py-6 lg:flex">
        <div className="absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(80%_100%_at_0%_0%,rgba(31,158,120,0.22),transparent_70%)]" aria-hidden />
        <div>
          <Link href="/studio" className="block px-2" aria-label="MenuMint studio home"><Wordmark size={20} dark /></Link>
          <p className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-latte/70">Studio</p>
          <nav aria-label="Studio" className="mt-2"><Links pending={pending} /></nav>
        </div>
        <Footer cafe={cafe} name={name} />
      </aside>
      <div className="roast sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden">
        <Link href="/studio" aria-label="MenuMint studio home"><Wordmark size={18} dark /></Link>
        <button className="btn btn-icon text-cream hover:bg-cream/10" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <MenuIcon size={20} aria-hidden />}<span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>
      {open && (
        <div id="mobile-nav" className="roast fixed inset-x-0 top-[61px] z-20 border-t border-roast-700 px-4 pb-4 pt-2 shadow-[var(--shadow-lift)] lg:hidden" style={{ animation: 'fade-in 150ms' }}>
          <nav aria-label="Studio"><Links pending={pending} onNavigate={() => setOpen(false)} /></nav>
          <div className="mt-4"><Footer cafe={cafe} name={name} /></div>
        </div>
      )}
    </>
  );
}
