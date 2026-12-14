/** Breakpoint widths behind `devices`. */
export const deviceSizes = {
  desktop: '1300px',
  desktopMax: '1400px',
  desktopS: '1080px',
  mobileL: '525px',
  mobileM: '375px',
  mobileS: '320px',
  tablet: '960px',
  tabletS: '768px',
} as const;

export const devices = {
  desktop: `(max-width: ${deviceSizes.desktop})`,
  desktopMax: `(max-width: ${deviceSizes.desktopMax})`,
  desktopS: `(max-width: ${deviceSizes.desktopS})`,
  mobileL: `(max-width: ${deviceSizes.mobileL})`,
  mobileM: `(max-width: ${deviceSizes.mobileM})`,
  mobileS: `(max-width: ${deviceSizes.mobileS})`,
  tablet: `(max-width: ${deviceSizes.tablet})`,
  tabletS: `(max-width: ${deviceSizes.tabletS})`,
} as const;
