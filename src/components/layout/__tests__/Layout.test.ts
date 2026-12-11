import { createElement } from 'react';

import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Layout, type LayoutProps } from 'src/components/layout/Layout';
import {
  NavigationGroup,
  NavigationItem,
} from 'src/components/layout/NavigationGroup';

/* Written in `.ts` with `createElement` because vitest only collects `**\/*.test.ts` */
const renderLayout = (props: Partial<LayoutProps> = {}) =>
  render(
    createElement(Layout, {
      content: 'Page',
      footer: 'Footer',
      sidebar: createElement(NavigationGroup, {
        children: createElement(NavigationItem, { content: 'Returns' }),
        content: createElement(NavigationItem, {
          content: 'Orders',
          icon: createElement('svg'),
        }),
      }),
      ...props,
    }),
  );

describe('Layout', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        addEventListener: vi.fn(),
        matches: false,
        removeEventListener: vi.fn(),
      })),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('renders the fixed sidebar without collapsible', () => {
    const { container, getByText } = renderLayout();

    expect(container.querySelector('nav')).not.toBeNull();
    expect(container.querySelector('[data-slot="sidebar-wrapper"]')).toBeNull();
    /* The label is not wrapped, so existing NavigationItem markup is unchanged */
    expect(getByText('Orders').tagName).toBe('DIV');
  });

  it('renders a resizable sidebar that collapses to icons with collapsible', () => {
    const { container, getByText } = renderLayout({
      collapsible: { cookiePrefix: false },
    });
    const sidebar = container.querySelector<HTMLElement>(
      '[data-slot="sidebar"]',
    )!;

    expect(sidebar.dataset.state).toBe('expanded');
    expect(
      container.querySelector('[data-slot="sidebar-rail"]'),
    ).not.toBeNull();
    expect(getByText('Page').closest('[data-slot="sidebar-inset"]')).not.toBe(
      null,
    );

    act(() => {
      fireEvent.keyDown(window, { key: 'b', metaKey: true });
    });

    expect(sidebar.dataset.state).toBe('collapsed');
    expect(sidebar.dataset.collapsible).toBe('icon');
    /* The label stays in the DOM (visually hidden) as the item's name */
    expect(getByText('Orders').tagName).toBe('SPAN');
  });

  it('passes SidebarProvider options through', () => {
    const { container } = renderLayout({
      collapsible: {
        cookiePrefix: false,
        defaultOpen: false,
        defaultWidth: 300,
      },
    });
    const wrapper = container.querySelector<HTMLElement>(
      '[data-slot="sidebar-wrapper"]',
    )!;

    expect(wrapper.dataset.state).toBe('collapsed');
    expect(wrapper.style.getPropertyValue('--sidebar-width')).toBe('300px');
  });
});
