import type { Meta, StoryFn } from '@storybook/react-webpack5';

import { Card } from 'src/components/card/Card';
import { NavigationGroup as NavigationGroupStory } from 'src/components/layout/__stories__/NavigationGroup.stories';
import { UserMenu } from 'src/components/layout/__stories__/UserMenu';
import {
  LayoutLegacy,
  type LayoutLegacyProps,
} from 'src/components/layout/LayoutLegacy';
import {
  NavigationGroup,
  NavigationItem,
} from 'src/components/layout/NavigationGroup';
import { HStack } from 'src/components/stack/HStack';
import { ZonosIcon } from 'src/icons/custom/logo/ZonosIcon';

const LayoutLegacyMeta: Meta = {
  argTypes: {
    content: {
      table: {
        disable: true,
      },
    },
    footer: {
      table: {
        disable: true,
      },
    },
    headerContent: {
      table: {
        disable: true,
      },
    },
    logoSidebar: {
      description: 'Want to have logo on sidebar or not',
      mapping: {
        'Has Logo Sidebar': <ZonosIcon size={110} />,
        'No Logo Sidebar': null,
      },
      options: ['No Logo Sidebar', 'Has Logo Sidebar'],
    },
    searchInput: {
      mapping: {
        'Has Search Input': {
          onChange: () => {},
          value: '',
        },
        'No Search Input': null,
      },
      options: ['No Search Input', 'Has Search Input'],
    },
    sidebar: {
      table: {
        disable: true,
      },
    },
  },
  component: LayoutLegacy,
  parameters: {
    docs: { source: { type: 'code' } },
  },
  subcomponents: {
    NavigationGroup,
    NavigationItem,
  },
};

export default LayoutLegacyMeta;

const Template: StoryFn<LayoutLegacyProps> = ({
  content,
  headerContent,
  logoSidebar,
}: LayoutLegacyProps) => (
  <LayoutLegacy
    content={content}
    footer={<UserMenu />}
    headerContent={headerContent}
    logoSidebar={logoSidebar}
    sidebar={<NavigationGroupStory />}
  />
);

export const BasicLayout = Template.bind({});
BasicLayout.args = {
  content: (
    <HStack>
      <Card label="Content">Here is content description</Card>
    </HStack>
  ),
  headerContent: (
    <div className="gap-amino-24 px-amino-24 flex flex-row items-center">
      <ZonosIcon size={110} />
    </div>
  ),
};

export const LayoutWithoutHeader = Template.bind({});
LayoutWithoutHeader.args = {
  content: (
    <HStack>
      <Card label="Content">Here is content description</Card>
    </HStack>
  ),
  logoSidebar: <ZonosIcon size={110} />,
};
