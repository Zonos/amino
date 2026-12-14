import { deleteCookie } from 'src/utils/cookie';

/** Expires every cookie visible to `document.cookie` */
export const clearCookies = (): void => {
  document.cookie.split(';').forEach(part => {
    const name = part.split('=')[0]?.trim();
    if (name) {
      deleteCookie({ name: decodeURIComponent(name) });
    }
  });
};
