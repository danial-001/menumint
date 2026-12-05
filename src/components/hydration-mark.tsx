'use client';

import { useEffect } from 'react';

/** Marks the document once React has hydrated, so browser tests never type into a page that is still static. */
export function HydrationMark() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = '1';
  }, []);
  return null;
}
