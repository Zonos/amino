import { lazy, type ReactElement, type ReactNode } from 'react';

import {
  appbarClassName,
  getLayoutHeight,
} from 'src/components/layout/_layoutShared';
import type { NavigationGroupProps } from 'src/components/layout/NavigationGroup';
import type { SidebarProviderProps } from 'src/components/ui/sidebar';
import { theme } from 'src/styles/constants/theme';
import type { BaseProps } from 'src/types/BaseProps';
import { cn } from 'src/utils/cn';

/*
 * Loaded only when `collapsible` is set, so the default Layout stays free of
 * the sidebar's client-only code (React context, Radix) and still renders
 * from a server component.
 */
const CollapsibleLayout = lazy(() =>
  import('src/components/layout/_CollapsibleLayout').then(module => ({
    default: module.CollapsibleLayout,
  })),
);

/** `SidebarProvider` options for a `Layout` with `collapsible` */
export type LayoutSidebarOptions = Pick<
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
>;

export type LayoutProps = BaseProps & {
  /**
   * Opt in to a sidebar that can be resized by dragging its edge and
   * collapsed to an icon rail (drag it narrow, click the edge, or press
   * Cmd/Ctrl+B). Without it the sidebar renders exactly as before.
   *
   * Pass `true`, or `SidebarProvider` options such as `cookiePrefix`,
   * `defaultOpen` and `defaultWidth`. The open state and width are saved in
   * cookies and restored after mount; pass `defaultOpen`/`defaultWidth` read
   * on the server with `getSidebarCookieState` to skip the restore animation.
   * Render a collapsible Layout from a client component. Its first render
   * suspends until that code loads, so the app's nearest `<Suspense>`
   * boundary (e.g. a Next.js `loading.tsx`) shows meanwhile; Layout adds
   * none of its own, so suspensions in `content` reach the app's boundary
   * as they do without `collapsible`.
   *
   * In the icon rail, `NavigationItem`s show only their icon, with a tooltip
   * on hover and focus, items without an icon and `NavigationGroup` children
   * are hidden, and `logoSidebar` is hidden. `footer` is clipped to the rail:
   * adapt it with `group-data-[collapsible=icon]:` classes. Anything in
   * `content` can use `useSidebar()` and `<SidebarTrigger />`.
   *
   * The markup differs from the default: `className` and `style` go on a
   * `<div>`, and `content` is wrapped in a `<main>` (`position: relative`,
   * page background).
   * @default false
   */
  collapsible?: boolean | LayoutSidebarOptions;
  /**
   * Main content to display in the layout's content area
   */
  content: ReactNode;
  /**
   * Content to display in the footer of the sidebar
   * Typically contains user menu or authentication controls
   */
  footer: ReactNode;
  /**
   * Optional content for the header section above the main layout
   * If not provided, the header section won't be rendered
   */
  headerContent?: ReactNode;
  /**
   * Optional logo to display at the top of the sidebar
   */
  logoSidebar?: ReactNode;
  /**
   * Whether to remove default padding from the content area
   * @default false
   */
  noPaddingContent?: boolean;
  /**
   * Navigation elements to render in the sidebar
   * Should be NavigationGroup or NavigationItem components
   */
  sidebar: ReactElement<NavigationGroupProps[] | NavigationGroupProps>;
};

/**
 * Layout component provides the main application layout structure with
 * configurable header, sidebar navigation, content area, and footer.
 *
 * @example Basic usage with header
 * ```tsx
 * <Layout
 *   headerContent={<div className="header">Header Content</div>}
 *   sidebar={<NavigationGroup content={<NavigationItem content="Home" />} />}
 *   content={<div className="content">Main content area</div>}
 *   footer={<div className="footer">Footer content</div>}
 * />
 * ```
 *
 * @example Without header, with logo in sidebar
 * ```tsx
 * <Layout
 *   logoSidebar={<img src="logo.png" alt="Logo" />}
 *   sidebar={
 *     <>
 *       <NavigationItem content="Dashboard" icon={<DashboardIcon />} />
 *       <NavigationGroup
 *         content={<NavigationItem content="Settings" icon={<SettingsIcon />} />}
 *       >
 *         <NavigationItem content="Profile" />
 *         <NavigationItem content="Preferences" />
 *       </NavigationGroup>
 *     </>
 *   }
 *   content={<MainContent />}
 *   footer={<UserMenu />}
 * />
 * ```
 *
 * @example With no content padding
 * ```tsx
 * <Layout
 *   noPaddingContent
 *   sidebar={<Navigation />}
 *   content={<FullWidthDashboard />}
 *   footer={<Footer />}
 * />
 * ```
 *
 * @example With search in header
 * ```tsx
 * <Layout
 *   headerContent={
 *     <div className="header">
 *       <Logo />
 *       <Input
 *         placeholder="Search..."
 *         onChange={handleSearch}
 *         value={searchQuery}
 *       />
 *       <UserControls />
 *     </div>
 *   }
 *   sidebar={<SideNavigation />}
 *   content={<PageContent />}
 *   footer={<VersionInfo />}
 * />
 * ```
 */
export const Layout = ({ collapsible = false, ...props }: LayoutProps) => {
  if (collapsible) {
    return (
      <CollapsibleLayout
        // oxlint-disable-next-line react/jsx-props-no-spreading
        {...props}
        options={collapsible === true ? {} : collapsible}
      />
    );
  }

  const {
    className,
    content,
    footer,
    headerContent,
    logoSidebar,
    noPaddingContent,
    sidebar,
    style,
  } = props;

  return (
    <main
      className={cn('h-screen overflow-hidden', className)}
      style={{
        ...style,
        '--amino-layout-height': getLayoutHeight(!!headerContent),
      }}
    >
      {!!headerContent && (
        <header className={appbarClassName}>{headerContent}</header>
      )}
      <div
        className="grid h-(--amino-layout-height)"
        style={{
          gridTemplateColumns: `${theme.sidebarWidth} 1fr`,
        }}
      >
        <nav
          className="border-amino-subtle bg-sidebar box-border grid h-screen
            w-(--amino-sidebar-width) grid-rows-[1fr_auto] border-r"
        >
          <div className="p-amino-16 box-border h-full w-full overflow-y-auto">
            {!!logoSidebar && <div className="mb-amino-24">{logoSidebar}</div>}
            {sidebar}
          </div>

          <div className="box-border w-(--amino-sidebar-width)">{footer}</div>
        </nav>
        <div
          className={cn(
            'box-border h-full overflow-y-auto',
            noPaddingContent ? 'p-0' : 'p-amino-32',
          )}
        >
          {content}
        </div>
      </div>
    </main>
  );
};
