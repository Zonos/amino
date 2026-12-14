import { useCallback, useSyncExternalStore } from 'react';

import { deviceSizes } from 'src/styles/devices';

/**
 * Viewport width (px) below which `useIsMobile` reports `true`: `tabletS`
 * (768). Unlike `devices.tabletS`, a 768px viewport isn't mobile.
 */
export const MOBILE_BREAKPOINT = parseInt(deviceSizes.tabletS, 10);

/**
 * Returns `true` while the viewport is narrower than `breakpoint`.
 *
 * Always `false` during server rendering and hydration, then follows the
 * `(max-width: breakpoint - 1px)` media query.
 *
 * @param breakpoint - Width in px at which the layout stops being mobile.
 * Defaults to `MOBILE_BREAKPOINT` (768).
 */
export const useIsMobile = (breakpoint = MOBILE_BREAKPOINT): boolean => {
  const query = `(max-width: ${breakpoint - 1}px)`;

  const subscribe = useCallback(
    (onChange: () => void) => {
      /* Test environments such as jsdom have no matchMedia */
      if (typeof window.matchMedia !== 'function') {
        return () => {};
      }
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () =>
      typeof window.matchMedia === 'function' &&
      window.matchMedia(query).matches,
    () => false,
  );
};
