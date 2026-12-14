import { createElement } from 'react';

import { cleanup, fireEvent, render } from '@testing-library/react';
import { stubMatchMedia } from 'test-utils/stubMatchMedia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Layout, type LayoutProps } from 'src/components/layout/Layout';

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

  it('has no rail or shortcut when collapsible is none', () => {
    const onOpenChange = vi.fn();
    const { find } = renderLayout({ collapsible: 'none', onOpenChange });
    expect(find('sidebar-rail')).toBeNull();

    fireEvent.keyDown(window, { ctrlKey: true, key: 'b' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('starts the sidebar below the app bar when there is one', () => {
    const { container, find } = renderLayout({ headerContent: 'App bar' });
    expect(container.querySelector('header')?.textContent).toBe('App bar');
    expect(find('sidebar-container')?.className).toContain(
      'top-(--amino-appbar-height)',
    );
  });

  it('pads the main area unless noPaddingContent is set', () => {
    expect(renderLayout().find('sidebar-inset')?.className).toContain(
      'p-amino-32',
    );
    cleanup();
    expect(
      renderLayout({ noPaddingContent: true }).find('sidebar-inset')?.className,
    ).not.toContain('p-amino-32');
  });
});
