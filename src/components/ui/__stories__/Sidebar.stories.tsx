import type { Meta, StoryObj } from '@storybook/react-webpack5';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuCollapsible,
  SidebarMenuItem,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  type SidebarProps,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from 'src/components/ui/sidebar';
import { BoxesIcon } from 'src/icons/BoxesIcon';
import { ChartIcon } from 'src/icons/ChartIcon';
import { HomeIcon } from 'src/icons/HomeIcon';
import { SettingsIcon } from 'src/icons/SettingsIcon';
import { TruckIcon } from 'src/icons/TruckIcon';
import { UserIcon } from 'src/icons/UserIcon';

type DemoArgs = {
  /** Href of the current page; marks the matching item active. */
  activeHref?: string;
  /** Adds a full-width app bar above the sidebar and content. */
  appBar: boolean;
  collapsible: SidebarProps['collapsible'];
  defaultOpen: boolean;
  /** Opens the nested groups on first render. */
  groupsOpen: boolean;
};

const topLevel = [
  { href: '/home', icon: <HomeIcon />, label: 'Home' },
  { href: '/reports', icon: <ChartIcon />, label: 'Reports' },
];

const groups = [
  {
    icon: <BoxesIcon />,
    items: [
      { href: '/orders/all', label: 'All orders' },
      { href: '/orders/drafts', label: 'Drafts' },
      { href: '/orders/returns', label: 'Returns' },
    ],
    label: 'Orders',
    /* Like the dashboard's groups: the row itself is a link */
    link: '/orders',
  },
  {
    icon: <TruckIcon />,
    items: [
      { href: '/shipping/labels', label: 'Labels' },
      { href: '/shipping/manifests', label: 'Manifests' },
      {
        href: '/shipping/carrier-accounts',
        label: 'Carrier accounts and negotiated rates',
      },
    ],
    label: 'Shipping and fulfillment',
  },
  {
    icon: <SettingsIcon />,
    items: [
      { href: '/settings/profile', label: 'Profile' },
      { href: '/settings/billing', label: 'Billing' },
    ],
    label: 'Settings',
  },
];

const SidebarDemo = ({
  activeHref,
  appBar,
  collapsible,
  defaultOpen,
  groupsOpen,
}: DemoArgs) => {
  const shell = (
    <>
      <Sidebar
        className={
          /* The panel is fixed; start it below the app bar */
          appBar ? 'top-(--amino-appbar-height) h-auto' : undefined
        }
        collapsible={collapsible}
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Test Store">
                <span
                  className="rounded-amino-6 text-amino-s bg-gray-1000
                    text-gray-0 flex size-8 shrink-0 items-center justify-center
                    font-semibold"
                >
                  TS
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate">Test Store International</span>
                  <span
                    className="text-amino-s truncate font-normal text-gray-600"
                  >
                    Store #1234
                  </span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {topLevel.map(item => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={activeHref === item.href}
                    tooltip={item.label}
                  >
                    <a href={`#${item.href}`}>
                      {item.icon}
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Operations</SidebarGroupLabel>
            <SidebarMenu>
              {groups.map(group => (
                <SidebarMenuCollapsible
                  key={group.label}
                  defaultOpen={
                    groupsOpen ||
                    group.items.some(item => item.href === activeHref)
                  }
                  icon={group.icon}
                  label={group.label}
                  link={group.link ? <a href={`#${group.link}`} /> : undefined}
                >
                  {group.items.map(item => (
                    <SidebarMenuSubItem key={item.href}>
                      <SidebarMenuSubButton
                        href={`#${item.href}`}
                        isActive={activeHref === item.href}
                      >
                        <span>{item.label}</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuCollapsible>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Jane Doe">
                <UserIcon />
                <span>Jane Doe</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="overflow-y-auto">
        <header
          className="gap-amino-8 border-amino-subtle px-amino-16 flex h-12
            items-center border-b"
        >
          <SidebarTrigger />
          <span className="text-amino-base font-medium">Page title</span>
        </header>
        <div className="p-amino-32 text-amino-base text-gray-800">
          Drag the sidebar's edge to resize it (220–360px); drag it below 110px
          to collapse to icons. Click the edge, the button or press ⌘/Ctrl+B to
          toggle.
        </div>
      </SidebarInset>
    </>
  );

  if (!appBar) {
    return (
      <SidebarProvider
        className="h-svh overflow-hidden"
        cookiePrefix={false}
        defaultOpen={defaultOpen}
      >
        {shell}
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider
      className="h-svh flex-col overflow-hidden"
      cookiePrefix={false}
      defaultOpen={defaultOpen}
    >
      <header
        className="gap-amino-8 border-amino-subtle px-amino-16 flex
          h-(--amino-appbar-height) shrink-0 items-center border-b"
      >
        <span className="text-amino-base font-semibold">App bar</span>
      </header>
      <div className="flex min-h-0 flex-1">{shell}</div>
    </SidebarProvider>
  );
};

const meta: Meta<DemoArgs> = {
  argTypes: {
    collapsible: {
      control: 'inline-radio',
      options: ['offcanvas', 'icon', 'none'],
    },
  },
  args: {
    appBar: false,
    collapsible: 'icon',
    defaultOpen: true,
    groupsOpen: false,
  },
  component: SidebarDemo,
  parameters: {
    docs: {
      description: {
        component: `Collapsible app sidebar (shadcn \`sidebar\`), mapped onto amino tokens.

Wrap the app shell in \`SidebarProvider\`, including any panel positioned against the sidebar. It sets these CSS variables (the names match shadcn's):

- \`--sidebar-width-current\`: the width the sidebar takes up right now (expanded, icon rail, or 0). Use it for \`left:\` offsets of fixed panels
- \`--sidebar-width\`: expanded width in px; follows resizing. Set the start value with \`defaultWidth\` (232), bounds with \`minWidth\` (220) and \`maxWidth\` (360)
- \`--sidebar-width-icon\`: icon-rail width, defaults to a 32px button plus padding (56px)
- \`--sidebar-padding\`: horizontal padding of header, groups and footer, defaults to 12px

The wrapper also carries \`data-state="expanded|collapsed"\`. For an app shell where only the main content scrolls (as here), pass \`className="h-svh overflow-hidden"\` to the provider and \`className="overflow-y-auto"\` to \`SidebarInset\`.

\`SidebarMenuCollapsible\` takes a \`link\` element (e.g. \`<Link href="/orders" />\`) when the group's row should navigate; the chevron then toggles the group on its own. Drive \`open\` from the route to keep the current section open.

The sidebar panel is \`position: fixed\`: render floating cards and popovers outside it or through a portal. Under a full-width app bar, make the provider a column, put the sidebar and \`SidebarInset\` in a \`flex min-h-0 flex-1\` row, and start the panel below the bar with \`className="top-(--amino-appbar-height) h-auto"\` on \`Sidebar\` (see With App Bar).

Drag \`SidebarRail\` (the sidebar's edge) to resize; dragging below half of \`minWidth\` collapses it, and a click toggles it.

The open state and width are saved in the \`sidebar_state\` and \`sidebar_width\` cookies (rename with \`cookiePrefix\`, or \`false\` to save nothing). Restore them with \`<SidebarProvider {...getSidebarCookieState(getDocumentCookie())}>\`. Cmd/Ctrl+B toggles; change or turn it off with \`keyboardShortcut\`.`,
      },
      source: { type: 'code' },
      story: { height: '520px', inline: false },
    },
    layout: 'fullscreen',
    padding: false,
  },
};

export default meta;

type Story = StoryObj<DemoArgs>;

export const Expanded: Story = {};

export const IconCollapsed: Story = {
  args: { defaultOpen: false },
};

export const NestedGroups: Story = {
  args: { groupsOpen: true },
};

export const ActiveItem: Story = {
  args: { activeHref: '/orders/drafts' },
};

export const WithAppBar: Story = {
  args: { appBar: true },
};
