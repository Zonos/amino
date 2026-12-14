/** Expires every cookie visible to `document.cookie` */
export const clearCookies = (): void => {
  document.cookie.split(';').forEach(part => {
    const name = part.split('=')[0]?.trim();
    if (name) {
      document.cookie = `${name}=; path=/; max-age=0`;
    }
  });
};
