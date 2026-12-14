import type { ReactNode } from 'react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  type SidebarProviderProps,
  SidebarRail,
} from 'src/components/ui/sidebar';
import type { BaseProps } from 'src/types/BaseProps';
import { cn } from 'src/utils/cn';

export type LayoutProps = BaseProps &
  Pick<
    SidebarProviderProps,
    | 'cookiePrefix'
    | 'defaultOpen'
    | 'defaultWidth'
    | 'keyboardShortcut'
    | 'maxWidth'
    | 'minWidth'
    | 'onOpenChange'
    | 'onWidthChange'
    | 'open'
  > & {
    /**
     * Rendered after the main content, inside the sidebar provider, for fixed
     * right-hand panels and floating cards. Offset them from the sidebar with
     * `left: var(--sidebar-width-current)`.
     */
    aside?: ReactNode;
    /** Page content, rendered in the scrolling main area. */
    children: ReactNode;
    /**
     * `icon` collapses the sidebar to an icon rail and adds the resize rail;
     * `none` keeps it expanded.
     * @default 'icon'
     */
    collapsible?: 'icon' | 'none';
    /** Classes for the scrolling main area (`SidebarInset`). */
    contentClassName?: string;
    /**
     * Full-width app bar above the sidebar and content. Left out, the sidebar
     * runs the full height of the screen.
     */
    headerContent?: ReactNode;
    /**
     * Removes the main area's padding.
     * @default false
     */
    noPaddingContent?: boolean;
    /** Navigation, rendered in `SidebarContent`. Build it from `SidebarGroup` and `SidebarMenu*`. */
    sidebar: ReactNode;
    /** Rendered in `SidebarFooter`, e.g. a user menu. */
    sidebarFooter?: ReactNode;
    /** Rendered in `SidebarHeader`, e.g. a logo. */
    sidebarHeader?: ReactNode;
  };

/**
 * Shared app shell: a collapsible, resizable sidebar, an optional full-width
 * app bar, and a scrolling main area. Built from the `ui/sidebar` parts, so
 * `useSidebar` and the sidebar CSS variables work anywhere inside it.
 *
 * @example
 * ```tsx
 * <Layout
 *   {...getSidebarCookieState((await cookies()).toString())}
 *   headerContent={<AppBar />}
 *   sidebar={
 *     <SidebarGroup>
 *       <SidebarMenu>…</SidebarMenu>
 *     </SidebarGroup>
 *   }
 *   sidebarFooter={<UserMenu />}
 * >
 *   <Page />
 * </Layout>
 * ```
 */
export const Layout = ({
  aside,
  children,
  className,
  collapsible = 'icon',
  contentClassName,
  headerContent,
  keyboardShortcut,
  noPaddingContent = false,
  sidebar,
  sidebarFooter,
  sidebarHeader,
  style,
  ...providerProps
}: LayoutProps): ReactNode => {
  const shell = (
    <>
      <Sidebar
        className={cn(!!headerContent && 'top-(--amino-appbar-height) h-auto')}
        collapsible={collapsible}
      >
        {!!sidebarHeader && <SidebarHeader>{sidebarHeader}</SidebarHeader>}
        <SidebarContent>{sidebar}</SidebarContent>
        {!!sidebarFooter && <SidebarFooter>{sidebarFooter}</SidebarFooter>}
        {collapsible === 'icon' && <SidebarRail />}
      </Sidebar>
      <SidebarInset
        className={cn(
          'overflow-y-auto',
          !noPaddingContent && 'p-amino-32',
          contentClassName,
        )}
      >
        {children}
      </SidebarInset>
    </>
  );

  return (
    <SidebarProvider
      {...providerProps}
      className={cn(
        'relative h-screen overflow-hidden',
        !!headerContent && 'flex-col',
        className,
      )}
      /* Nothing to toggle when the sidebar can't collapse */
      keyboardShortcut={collapsible === 'none' ? false : keyboardShortcut}
      style={style}
    >
      {headerContent ? (
        <>
          <header
            className="border-amino shadow-amino-base
              z-(--amino-appbar-elevation) box-border flex
              h-(--amino-appbar-height) shrink-0 border-b"
          >
            {headerContent}
          </header>
          <div className="flex min-h-0 flex-1">{shell}</div>
        </>
      ) : (
        shell
      )}
      {aside}
    </SidebarProvider>
  );
};
