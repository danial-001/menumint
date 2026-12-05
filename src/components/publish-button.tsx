'use client';

import { useActionState } from 'react';
import { publishMenuAction } from '@/app/actions';
import type { FormState } from '@/domain/errors';
import { FormMessage, SubmitButton } from './form';

export function PublishButton({ menuId, next, attention }: { menuId: string; next: number; attention: number }) {
  const [state, action] = useActionState<FormState>(publishMenuAction.bind(null, menuId), {});
  return (
    <form action={action} className="grid gap-3">
      {attention > 0 && (
        <label className="flex items-start gap-3 rounded-[12px] bg-saffron-50 p-3.5 text-[14px] text-saffron-800">
          <input type="checkbox" required className="mt-0.5 size-4 accent-[#7A4E00]" />
          <span>I’ve checked the {attention === 1 ? 'allergen change' : `${attention} allergen changes`} above. Staff know about them.</span>
        </label>
      )}
      <SubmitButton className="btn btn-primary !min-h-[46px] w-full" pending="Publishing…">Publish version {next}</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
