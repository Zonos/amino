/*
 * Plain functions with no hooks, so they load in server and client code. On
 * the server, pass the request's cookie header (in Next.js,
 * `(await cookies()).toString()`) as `cookieString`.
 */

export type GetCookieParams = {
  /**
   * Cookie string to read, in `document.cookie` format.
   * @default getDocumentCookie()
   */
  cookieString?: string;
  name: string;
};

export type SetCookieParams = {
  /** Lifetime in seconds. Leave out for a session cookie. */
  maxAge?: number;
  name: string;
  /** @default '/' */
  path?: string;
  /** @default 'Lax' */
  sameSite?: 'Lax' | 'None' | 'Strict';
  value: string | number | boolean;
};

export type DeleteCookieParams = Pick<SetCookieParams, 'name' | 'path'>;

const isClientSide = typeof document !== 'undefined';

/**
 * Returns `document.cookie`, or an empty string on the server or where the
 * browser blocks cookies (reading it throws a `SecurityError` in a sandboxed
 * iframe without `allow-same-origin`).
 */
export const getDocumentCookie = (): string => {
  if (!isClientSide) return '';

  try {
    return document.cookie;
  } catch {
    return '';
  }
};

const decode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/**
 * Reads a cookie's value, or `undefined` when it isn't set.
 *
 * @example Client
 * ```ts
 * getCookie({ name: 'sidebar_state' });
 * ```
 *
 * @example Next.js server component
 * ```ts
 * getCookie({ cookieString: (await cookies()).toString(), name: 'sidebar_state' });
 * ```
 */
export const getCookie = ({
  cookieString = getDocumentCookie(),
  name,
}: GetCookieParams): string | undefined => {
  const key = `${encodeURIComponent(name)}=`;
  const part = cookieString
    .split(';')
    .map(entry => entry.trim())
    .find(entry => entry.startsWith(key));
  return part === undefined ? undefined : decode(part.slice(key.length));
};

/**
 * Sets a cookie in the browser; does nothing on the server or where the
 * browser blocks cookies. The name and value are encoded and an unsafe `path`
 * is refused, so none of them can add cookie attributes, and `Secure` is added
 * on https pages.
 */
export const setCookie = ({
  maxAge,
  name,
  path = '/',
  sameSite = 'Lax',
  value,
}: SetCookieParams): void => {
  /* `;`, `,`, whitespace or control characters in `path` would add attributes */
  const unsafePath =
    /[;,\s]/.test(path) || [...path].some(char => char.charCodeAt(0) < 0x20);
  if (!isClientSide || unsafePath) return;

  const attributes = [
    `path=${path}`,
    maxAge === undefined ? null : `max-age=${maxAge}`,
    `SameSite=${sameSite}`,
    window.location.protocol === 'https:' || sameSite === 'None'
      ? 'Secure'
      : null,
  ].filter(Boolean);
  try {
    document.cookie = [
      `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`,
      ...attributes,
    ].join('; ');
  } catch {
    /* Blocked cookies; the value just isn't saved */
  }
};

/** Deletes a cookie in the browser. Pass the `path` it was set with. */
export const deleteCookie = ({ name, path = '/' }: DeleteCookieParams): void =>
  setCookie({ maxAge: 0, name, path, value: '' });
