import { createElement } from 'react';

import { cleanup, fireEvent, render } from '@testing-library/react';
import { stubMatchMedia } from 'test-utils/stubMatchMedia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Layout, type LayoutProps } from 'src/components/layout/Layout';
import { SidebarTrigger } from 'src/components/ui/sidebar';

/* `.ts` with `createElement`: vitest only collects `**\/*.test.ts` */
const renderLayout = (props: Partial<LayoutProps> = {}) => {
  const { container } = render(
    createElement(Layout, {
      children: 'Page',
      cookiePrefix: false,
      sidebar: 'Nav',
      ...props,
    }),
  );
  const find = (slot: string) =>
    container.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
  return { container, find };
};

describe('Layout', () => {
  beforeEach(() => stubMatchMedia(false));

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('collapses to icons with a resize rail by default', () => {
    const { find } = renderLayout();
    expect(find('sidebar-rail')).not.toBeNull();

    fireEvent.keyDown(window, { ctrlKey: true, key: 'b' });
    expect(find('sidebar')?.dataset.collapsible).toBe('icon');
  });

  it('stays open with no rail or shortcut when collapsible is none', () => {
    const onOpenChange = vi.fn();
    const { find } = renderLayout({
      collapsible: 'none',
      defaultOpen: false,
      onOpenChange,
    });
    expect(find('sidebar-rail')).toBeNull();
    expect(find('sidebar-wrapper')?.dataset.state).toBe('expanded');

    fireEvent.keyDown(window, { ctrlKey: true, key: 'b' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("doesn't save a collapsed state from a trigger when collapsible is none", () => {
    const { container } = render(
      createElement(Layout, {
        children: 'Page',
        collapsible: 'none',
        headerContent: createElement(SidebarTrigger),
        sidebar: 'Nav',
      }),
    );
    const trigger = container.querySelector<HTMLElement>(
      '[data-slot="sidebar-trigger"]',
    );
    expect(trigger).not.toBeNull();
    fireEvent.click(trigger as HTMLElement);
    expect(document.cookie).not.toContain('sidebar_state');
  });

  it('pins the app bar to the top of the main area', () => {
    const { find } = renderLayout({ headerContent: 'App bar' });
    const header = find('sidebar-inset')?.querySelector('header');
    expect(header?.textContent).toBe('App bar');
    expect(header?.className).toContain('sticky');
  });

  it('pads the main area unless noPaddingContent is set', () => {
    const content = (props: Partial<LayoutProps> = {}) =>
      renderLayout(props).find('sidebar-inset')?.lastElementChild?.className;
    expect(content()).toContain('p-amino-32');
    cleanup();
    expect(content({ noPaddingContent: true })).not.toContain('p-amino-32');
  });
});
