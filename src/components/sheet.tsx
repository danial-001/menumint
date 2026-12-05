'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';

/** A right-hand sheet whose open state lives in the URL, so it is linkable and the back button closes it. */
export function UrlSheet({ title, description, closeHref, children, wide = false }: { title: string; description?: string; closeHref: string; children: React.ReactNode; wide?: boolean }) {
  const router = useRouter();
  return (
    <Dialog.Root open onOpenChange={(open) => !open && router.push(closeHref, { scroll: false })}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-espresso/30" style={{ animation: 'fade-in 150ms' }} />
        <Dialog.Content className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-cream shadow-[var(--shadow-lift)] ${wide ? 'max-w-[620px]' : 'max-w-[520px]'}`} style={{ animation: 'sheet-in 200ms var(--ease-brand)' }}>
          <div className="flex items-start justify-between gap-4 border-b border-oat-200 px-6 py-5">
            <div>
              <Dialog.Title className="display text-[24px] leading-tight">{title}</Dialog.Title>
              {description ? <Dialog.Description className="mt-1 text-[14px] text-mocha">{description}</Dialog.Description> : <Dialog.Description className="sr-only">{title}</Dialog.Description>}
            </div>
            <Dialog.Close className="btn btn-ghost btn-icon -mr-2" aria-label="Close"><X size={20} aria-hidden /></Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
