'use client';

import { useHydrated } from '@/lib/use-hydrated';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Plus, Trash2, X } from 'lucide-react';
import { deleteMenuAction, saveMenuAction } from '@/app/actions';
import type { FormState } from '@/domain/errors';
import { formatMoney, type Currency } from '@/domain/money';
import { Field, FormMessage, SubmitButton } from './form';

type Section = { key: string; title: string; dishes: string[] };
let n = 0;
const k = () => `s${++n}`;

export function MenuEditor({ menu, dishes, currency, appUrl, published }: {
  menu: { id: string; title: string; subtitle: string; slug: string; sections: { title: string; dishes: string[] }[] };
  dishes: { id: string; name: string; price: string }[]; currency: Currency; appUrl: string; published: boolean;
}) {
  const hydrated = useHydrated();
  const [state, action] = useActionState<FormState, FormData>(saveMenuAction.bind(null, menu.id), {});
  const [delState, del] = useActionState<FormState>(deleteMenuAction.bind(null, menu.id), {});
  const [title, setTitle] = useState(menu.title);
  const [subtitle, setSubtitle] = useState(menu.subtitle);
  const [slug, setSlug] = useState(menu.slug);
  const [sections, setSections] = useState<Section[]>(menu.sections.map((s) => ({ key: k(), ...s })));
  const [confirm, setConfirm] = useState(false);
  const f = state.fields ?? {};
  const byId = new Map(dishes.map((d) => [d.id, d]));
  const used = new Set(sections.flatMap((s) => s.dishes));
  const set = (key: string, patch: Partial<Section>) => setSections((all) => all.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const moveIn = <T,>(list: T[], i: number, d: number) => { const next = [...list]; const [x] = next.splice(i, 1); next.splice(i + d, 0, x); return next; };
  const payload = JSON.stringify({ title, subtitle, slug, sections: sections.map(({ title: t, dishes: ds }) => ({ title: t, dishes: ds })) });

  return (
    <form data-hydrated={hydrated} action={action} className="grid gap-6" noValidate>
      <input type="hidden" name="payload" value={payload} />
      <section className="card grid gap-5 p-6 md:grid-cols-2" aria-label="Menu details">
        <Field label="Menu name" name="m-title" error={f.title}><input id="m-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!f.title} /></Field>
        <Field label="Note under the name" name="m-sub" error={f.subtitle} hint="Optional, e.g. opening hours."><input id="m-sub" className="input" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={120} /></Field>
        <Field label="Web address" name="m-slug" error={f.slug} hint={published ? 'Changing it breaks QR codes you already printed.' : 'Lowercase letters, numbers and hyphens.'} className="md:col-span-2">
          <div className="flex items-stretch overflow-hidden rounded-[10px] border-[1.5px] border-oat-400 bg-paper focus-within:border-mint-700">
            <span className="hidden items-center bg-cream px-3 font-mono text-[14px] text-mocha sm:flex">{appUrl.replace(/^https?:\/\//, '')}/m/</span>
            <input id="m-slug" className="min-h-[42px] flex-1 bg-transparent px-3 font-mono text-[15px] outline-none" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} aria-invalid={!!f.slug} />
          </div>
        </Field>
      </section>

      {f.sections && <p className="notice notice-error" role="alert">{f.sections}</p>}

      {sections.map((section, si) => {
        const available = dishes.filter((d) => !used.has(d.id));
        return (
          <section key={section.key} className="card p-0" aria-label={`Section ${section.title || si + 1}`}>
            <div className="flex flex-wrap items-center gap-3 border-b border-oat-200 px-5 py-4">
              <label className="min-w-[200px] flex-1">
                <span className="sr-only">Section name</span>
                <input className="input display !text-[20px]" value={section.title} onChange={(e) => set(section.key, { title: e.target.value })} placeholder="Section name" aria-invalid={!!f[`sections.${si}.title`]} />
              </label>
              <div className="flex items-center">
                <button type="button" className="btn btn-ghost btn-icon" disabled={si === 0} onClick={() => setSections((all) => moveIn(all, si, -1))} aria-label={`Move section ${section.title} up`}><ChevronDown size={16} className="rotate-180" aria-hidden /></button>
                <button type="button" className="btn btn-ghost btn-icon" disabled={si === sections.length - 1} onClick={() => setSections((all) => moveIn(all, si, 1))} aria-label={`Move section ${section.title} down`}><ChevronDown size={16} aria-hidden /></button>
                <button type="button" className="btn btn-ghost btn-icon text-tomato-800" onClick={() => setSections((all) => all.filter((s) => s.key !== section.key))} aria-label={`Remove section ${section.title}`}><Trash2 size={16} aria-hidden /></button>
              </div>
            </div>
            <ol className="divide-y divide-oat-200">
              {section.dishes.map((id, di) => {
                const dish = byId.get(id);
                return (
                  <li key={id} className="flex items-center gap-3 px-5 py-2.5">
                    <span className="w-6 text-[13px] text-mocha">{di + 1}</span>
                    <span className="display flex-1 text-[17px]">{dish?.name ?? 'Removed dish'}</span>
                    <span className="text-[15px] font-medium">{dish ? formatMoney(dish.price, currency) : ''}</span>
                    <span className="flex">
                      <button type="button" className="btn btn-ghost btn-icon" disabled={di === 0} onClick={() => set(section.key, { dishes: moveIn(section.dishes, di, -1) })} aria-label={`Move ${dish?.name} up`}><ChevronDown size={16} className="rotate-180" aria-hidden /></button>
                      <button type="button" className="btn btn-ghost btn-icon" disabled={di === section.dishes.length - 1} onClick={() => set(section.key, { dishes: moveIn(section.dishes, di, 1) })} aria-label={`Move ${dish?.name} down`}><ChevronDown size={16} aria-hidden /></button>
                      <button type="button" className="btn btn-ghost btn-icon text-tomato-800" onClick={() => set(section.key, { dishes: section.dishes.filter((x) => x !== id) })} aria-label={`Remove ${dish?.name}`}><X size={16} aria-hidden /></button>
                    </span>
                  </li>
                );
              })}
            </ol>
            <div className="border-t border-oat-200 px-5 py-3">
              <label className="relative inline-block">
                <span className="sr-only">Add a dish to {section.title}</span>
                <Plus size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mint-700" aria-hidden />
                <select className="input min-w-[240px] !pl-9 font-semibold text-mint-700" value="" disabled={!available.length} onChange={(e) => e.target.value && set(section.key, { dishes: [...section.dishes, e.target.value] })}>
                  <option value="">{available.length ? 'Add a dish…' : 'Every dish is on this menu'}</option>
                  {available.map((d) => <option key={d.id} value={d.id}>{d.name} · {formatMoney(d.price, currency)}</option>)}
                </select>
              </label>
            </div>
          </section>
        );
      })}

      <button type="button" className="btn btn-secondary justify-self-start" onClick={() => setSections((all) => [...all, { key: k(), title: '', dishes: [] }])}><Plus size={18} aria-hidden />Add section</button>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-oat-200 bg-cream px-4 py-3 sm:-mx-8 sm:px-8">
        <div className="flex items-center gap-2">
          {!published && (confirm
            ? <><button type="submit" formAction={del} className="btn btn-danger btn-sm">Delete menu</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm(false)}>Keep</button></>
            : <button type="button" className="btn btn-ghost btn-sm text-tomato-800" onClick={() => setConfirm(true)}><Trash2 size={16} aria-hidden />Delete</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FormMessage state={delState.message ? delState : state} />
          <SubmitButton className="btn btn-secondary">Save draft</SubmitButton>
          <Link href={`/studio/menus/${menu.id}/publish`} className="btn btn-primary">Review &amp; publish<ArrowRight size={16} aria-hidden /></Link>
        </div>
      </div>
    </form>
  );
}
