import { theme } from 'src/styles/constants/theme';

/** Shared by both `Layout` modes */
export const appbarClassName = `border-amino shadow-amino-base sticky top-0
  z-(--amino-appbar-elevation) box-border flex h-(--amino-appbar-height)
  border-b`;

/** Value of `--amino-layout-height`: the viewport minus the app bar, if any */
export const getLayoutHeight = (hasHeader: boolean): string =>
  hasHeader ? `calc(100vh - ${theme.appbarHeight})` : '100vh';
