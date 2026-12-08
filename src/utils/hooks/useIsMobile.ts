import { useCallback, useSyncExternalStore } from 'react';

/** Viewport width (px) below which `useIsMobile` reports `true`. */
export const MOBILE_BREAKPOINT = 768;

/**
 * Returns `true` while the viewport is narrower than `breakpoint`.
 *
 * Always `false` during server rendering and hydration, then follows the
 * `(max-width: breakpoint - 1px)` media query.
 *
 * @param breakpoint - Width in px at which the layout stops being mobile.
 * @default 768
 */
export const useIsMobile = (breakpoint = MOBILE_BREAKPOINT): boolean => {
  const query = `(max-width: ${breakpoint - 1}px)`;

  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
};
