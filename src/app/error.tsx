'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[60dvh] place-items-center px-6 text-center">
      <div>
        <h1 className="display text-[32px]">Something went wrong on our side</h1>
        <p className="mx-auto mt-2 max-w-[420px] text-mocha">Nothing you saved was lost. Try again, and if it keeps happening, reload the page.</p>
        <button className="btn btn-primary mt-6" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
