import { vi } from 'vitest';

/** Stubs `window.matchMedia` so every query reports `matches` */
export const stubMatchMedia = (matches: boolean): void => {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        addEventListener: () => {},
        matches,
        media: query,
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
};
