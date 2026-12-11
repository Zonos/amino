import type { ReactElement, ReactNode } from 'react';

import type { NavigationGroupProps } from 'src/components/layout/NavigationGroup';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarProvider,
  type SidebarProviderProps,
  SidebarRail,
} from 'src/components/ui/sidebar';
import { theme } from 'src/styles/constants/theme';
import type { BaseProps } from 'src/types/BaseProps';
import { cn } from 'src/utils/cn';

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
   * Cmd/Ctrl+B). The open state and width are saved in cookies.
   *
   * Pass `true`, or `SidebarProvider` options such as `cookiePrefix`,
   * `defaultOpen` and `defaultWidth`. Without it the sidebar renders exactly
   * as before.
   *
   * In the icon rail, `NavigationItem`s show only their icon with a tooltip
   * and `NavigationGroup` children are hidden. `logoSidebar` and `footer` are
   * clipped to the rail: adapt them with `group-data-[collapsible=icon]:`
   * classes. Anything in `content` can use `useSidebar()` and
   * `<SidebarTrigger />`.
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

const appbarClassName = `border-amino shadow-amino-base sticky top-0
  z-(--amino-appbar-elevation) box-border flex h-(--amino-appbar-height)
  border-b`;

const CollapsibleLayout = ({
  className,
  content,
  footer,
  headerContent,
  logoSidebar,
  noPaddingContent,
  options,
  sidebar,
  style,
}: Omit<LayoutProps, 'collapsible'> & { options: LayoutSidebarOptions }) => (
  <SidebarProvider
    {...options}
    className={cn('h-screen min-h-0 flex-col overflow-hidden', className)}
    style={{
      /* The legacy sidebar's 16px padding; the icon rail is 32px + padding */
      '--sidebar-padding': 'var(--amino-space-16)',
      ...style,
      '--amino-layout-height': headerContent
        ? `calc(100vh - ${theme.appbarHeight})`
        : '100vh',
    }}
  >
    {!!headerContent && (
      <header className={appbarClassName}>{headerContent}</header>
    )}
    <div className="flex h-(--amino-layout-height) min-h-0">
      <Sidebar
        className={
          headerContent ? 'top-(--amino-appbar-height) h-auto' : undefined
        }
        collapsible="icon"
      >
        <SidebarContent
          className="block overflow-x-hidden p-(--sidebar-padding)"
        >
          {!!logoSidebar && <div className="mb-amino-24">{logoSidebar}</div>}
          {sidebar}
        </SidebarContent>
        <SidebarFooter className="block overflow-hidden p-0">
          {footer}
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset
        className={cn(
          'box-border block h-full overflow-y-auto',
          noPaddingContent ? 'p-0' : 'p-amino-32',
        )}
      >
        {content}
      </SidebarInset>
    </div>
  </SidebarProvider>
);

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
export const Layout = ({
  className,
  collapsible = false,
  content,
  footer,
  headerContent,
  logoSidebar,
  noPaddingContent,
  sidebar,
  style,
}: LayoutProps) => {
  if (collapsible) {
    return (
      <CollapsibleLayout
        className={className}
        content={content}
        footer={footer}
        headerContent={headerContent}
        logoSidebar={logoSidebar}
        noPaddingContent={noPaddingContent}
        options={collapsible === true ? {} : collapsible}
        sidebar={sidebar}
        style={style}
      />
    );
  }

  return (
    <main
      className={cn('h-screen overflow-hidden', className)}
      style={{
        ...style,
        '--amino-layout-height': headerContent
          ? `calc(100vh - ${theme.appbarHeight})`
          : '100vh',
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
