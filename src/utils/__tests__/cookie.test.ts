import { clearCookies } from 'test-utils/clearCookies';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { deleteCookie, getCookie, setCookie } from 'src/utils/cookie';

describe('cookie', () => {
  afterEach(() => {
    clearCookies();
    vi.restoreAllMocks();
  });

  it('reads a cookie from a given cookie string', () => {
    const cookieString = 'theme=night; sidebar_state=false; sidebar=x';

    expect(getCookie({ cookieString, name: 'sidebar_state' })).toBe('false');
    expect(getCookie({ cookieString, name: 'sidebar' })).toBe('x');
    expect(getCookie({ cookieString, name: 'missing' })).toBeUndefined();
  });

  it('sets, reads and deletes a cookie in the browser', () => {
    setCookie({ name: 'sidebar_width', value: 260 });
    expect(getCookie({ name: 'sidebar_width' })).toBe('260');

    deleteCookie({ name: 'sidebar_width' });
    expect(getCookie({ name: 'sidebar_width' })).toBeUndefined();
  });

  it('encodes names and values so they cannot add attributes', () => {
    setCookie({ name: 'a; path=/x', value: 'b; max-age=0' });

    expect(getCookie({ name: 'a; path=/x' })).toBe('b; max-age=0');
  });

  it('writes the given attributes and Secure on https', () => {
    const writes: string[] = [];
    vi.spyOn(document, 'cookie', 'set').mockImplementation(value => {
      writes.push(value);
    });
    vi.spyOn(window, 'location', 'get').mockReturnValue({
      ...window.location,
      protocol: 'https:',
    });

    setCookie({ maxAge: 60, name: 'n', sameSite: 'Strict', value: 'v' });

    expect(writes).toEqual([
      'n=v; path=/; max-age=60; SameSite=Strict; Secure',
    ]);
  });
});
