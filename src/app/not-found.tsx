import Link from 'next/link';
import { Wordmark } from '@/components/brand';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Wordmark />
        <h1 className="display mt-10 text-[36px]">We couldn’t find that page</h1>
        <p className="mx-auto mt-2 max-w-[420px] text-mocha">If you scanned a table code, the restaurant may have renamed this menu. Ask the staff for the current one.</p>
        <Link href="/" className="btn btn-primary mt-6">Go to MenuMint</Link>
      </div>
    </main>
  );
}
