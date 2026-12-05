import { redirect } from 'next/navigation';

/** Old entry point: the sign-in screen now lives at the root. */
export default async function Start({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = new URLSearchParams(Object.entries(await searchParams).filter((e): e is [string, string] => typeof e[1] === 'string'));
  redirect(params.size ? `/?${params}` : '/');
}
