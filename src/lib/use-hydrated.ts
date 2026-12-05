import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
/** False during server render and hydration's first pass, true once this component is interactive. */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
