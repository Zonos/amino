import type { Meta, StoryObj } from '@storybook/react-webpack5';

import { Card } from 'src/components/card/Card';
import { Layout } from 'src/components/layout/Layout';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from 'src/components/ui/sidebar';
import { BoxesIcon } from 'src/icons/BoxesIcon';
import { ChartIcon } from 'src/icons/ChartIcon';
import { ZonosIcon } from 'src/icons/custom/logo/ZonosIcon';
import { HomeIcon } from 'src/icons/HomeIcon';
import { SettingsIcon } from 'src/icons/SettingsIcon';
import { UserIcon } from 'src/icons/UserIcon';

type DemoArgs = {
  /** Adds a full-width app bar above the sidebar and content. */
  appBar: boolean;
  collapsible: 'icon' | 'none';
  defaultOpen: boolean;
};

const items = [
  { icon: <HomeIcon />, label: 'Home' },
  { icon: <BoxesIcon />, label: 'Orders' },
  { icon: <ChartIcon />, label: 'Reports' },
  { icon: <SettingsIcon />, label: 'Settings' },
];

const LayoutDemo = ({ appBar, collapsible, defaultOpen }: DemoArgs) => (
  <Layout
    collapsible={collapsible}
    cookiePrefix={false}
    defaultOpen={defaultOpen}
    headerContent={
      appBar ? (
        <div className="px-amino-24 flex items-center">
          <ZonosIcon size={110} />
        </div>
      ) : undefined
    }
    sidebar={
      <SidebarGroup>
        <SidebarMenu>
          {items.map((item, index) => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton isActive={index === 0} tooltip={item.label}>
                {item.icon}
                <span>{item.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    }
    sidebarFooter={
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton tooltip="Jane Doe">
            <UserIcon />
            <span>Jane Doe</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    }
  >
    <Card label="Content">
      Drag the sidebar's edge to resize it, or press ⌘/Ctrl+B to collapse it to
      icons.
    </Card>
  </Layout>
);

const meta: Meta<DemoArgs> = {
  argTypes: {
    collapsible: {
      control: 'inline-radio',
      options: ['icon', 'none'],
    },
  },
  args: {
    appBar: false,
    collapsible: 'icon',
    defaultOpen: true,
  },
  component: LayoutDemo,
  parameters: {
    docs: {
      description: {
        component: `Shared app shell built from the \`ui/sidebar\` parts: a collapsible, resizable sidebar, an optional full-width app bar (\`headerContent\`), and a scrolling main area (\`children\`).

Build \`sidebar\` from \`SidebarGroup\` and \`SidebarMenu*\`. \`sidebarHeader\` and \`sidebarFooter\` hold a logo and a user menu. \`aside\` renders after the main area for fixed right-hand panels; offset them with \`left: var(--sidebar-width-current)\`.

The sidebar props (\`defaultOpen\`, \`open\`, \`defaultWidth\`, \`cookiePrefix\` and the rest) pass straight to \`SidebarProvider\`; see Sidebar. Replaces \`LayoutLegacy\`.`,
      },
      source: { type: 'code' },
      story: { height: '520px', inline: false },
    },
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<DemoArgs>;

export const Default: Story = {};

export const WithAppBar: Story = {
  args: { appBar: true },
};

export const Collapsed: Story = {
  args: { defaultOpen: false },
};

export const CollapsedWithAppBar: Story = {
  args: { appBar: true, defaultOpen: false },
};
