import { renderHook } from '@testing-library/react';
import { stubMatchMedia } from 'test-utils/stubMatchMedia';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MOBILE_BREAKPOINT, useIsMobile } from 'src/utils/hooks/useIsMobile';

describe('useIsMobile', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('follows the media query below the breakpoint', () => {
    const matchMedia = vi.fn((query: string) => ({
      addEventListener: () => {},
      matches: true,
      media: query,
      removeEventListener: () => {},
    }));
    vi.stubGlobal('matchMedia', matchMedia);

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith(
      `(max-width: ${MOBILE_BREAKPOINT - 1}px)`,
    );
  });

  it('is false on wide viewports', () => {
    stubMatchMedia(false);

    expect(renderHook(() => useIsMobile()).result.current).toBe(false);
  });

  it('is false without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined);

    expect(renderHook(() => useIsMobile()).result.current).toBe(false);
  });
});
