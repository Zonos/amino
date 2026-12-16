import { getCookie, setCookie } from 'src/utils/cookie';

/*
 * The sidebar's cookie helpers, kept apart from `sidebar.tsx` so server code
 * can import them: that module uses hooks and `createContext`, which React's
 * server build doesn't provide.
 */

/** Default cookie prefix: the open state is `sidebar_state`, the width `sidebar_width`. */
const SIDEBAR_COOKIE_PREFIX = 'sidebar';
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

type SidebarCookieKey = 'state' | 'width';

export type SidebarCookieState = {
  defaultOpen?: boolean;
  defaultWidth?: number;
};

const sidebarCookieName = (prefix: string, key: SidebarCookieKey): string =>
  `${prefix}_${key}`;

/** Saves the open state or width in the browser. */
const saveSidebarCookie = (
  prefix: string,
  key: SidebarCookieKey,
  value: boolean | number,
): void =>
  setCookie({
    maxAge: SIDEBAR_COOKIE_MAX_AGE,
    name: sidebarCookieName(prefix, key),
    value,
  });

/**
 * Reads the saved open state and width from a cookie string, for
 * `SidebarProvider`'s (or `Layout`'s) `defaultOpen` and `defaultWidth`.
 * Values that are missing or invalid come back `undefined`, so the defaults
 * apply. Safe to call in server code.
 *
 * @example Client-rendered app
 * ```tsx
 * <SidebarProvider {...getSidebarCookieState(getDocumentCookie())}>
 * ```
 *
 * @example Next.js server component
 * ```tsx
 * const saved = getSidebarCookieState((await cookies()).toString());
 * ```
 */
const getSidebarCookieState = (
  cookieString: string,
  cookiePrefix: string = SIDEBAR_COOKIE_PREFIX,
): SidebarCookieState => {
  const read = (key: SidebarCookieKey) =>
    getCookie({ cookieString, name: sidebarCookieName(cookiePrefix, key) });

  const state = read('state');
  const width = Number(read('width'));
  return {
    defaultOpen:
      state === 'true' ? true : state === 'false' ? false : undefined,
    defaultWidth: Number.isFinite(width) && width > 0 ? width : undefined,
  };
};

export {
  getSidebarCookieState,
  saveSidebarCookie,
  SIDEBAR_COOKIE_MAX_AGE,
  SIDEBAR_COOKIE_PREFIX,
};
