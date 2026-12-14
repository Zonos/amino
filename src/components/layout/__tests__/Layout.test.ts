import { createElement, Suspense, use } from 'react';

import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { clearCookies } from 'test-utils/clearCookies';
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

/* The collapsible path is lazy-loaded, so wait for it to render and settle */
const renderCollapsible = async (props: Partial<LayoutProps> = {}) => {
  const view = renderLayout(props);
  await view.findByText('Page');
  /* The DOM can commit before passive effects (the shortcut listener) run */
  await act(async () => {});
  const query = (slot: string) =>
    view.container.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
  return { ...view, query };
};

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
    clearCookies();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the fixed sidebar without collapsible', () => {
    const { container, getByText } = renderLayout();

    expect(container.querySelector('nav')).not.toBeNull();
    expect(container.querySelector('[data-slot="sidebar-wrapper"]')).toBeNull();
    /* NavigationItem markup is unchanged: the label is not wrapped */
    expect(getByText('Orders').dataset.slot).toBe('navigation-item');
  });

  it('renders a resizable sidebar that collapses to icons with collapsible', async () => {
    const { container, getByText, query } = await renderCollapsible({
      collapsible: { cookiePrefix: false },
    });
    const sidebar = query('sidebar');

    expect(sidebar.dataset.state).toBe('expanded');
    expect(query('sidebar-rail')).not.toBeNull();
    expect(query('sidebar-content').closest('nav')).not.toBeNull();
    expect(getByText('Page').closest('[data-slot="sidebar-inset"]')).not.toBe(
      null,
    );

    act(() => {
      fireEvent.keyDown(window, { key: 'B', metaKey: true });
    });

    expect(sidebar.dataset.state).toBe('collapsed');
    expect(sidebar.dataset.collapsible).toBe('icon');
    expect(container.textContent).toContain('Orders');
  });

  it('shows a rail tooltip on hover and focus only while collapsed', async () => {
    const { getByText, query } = await renderCollapsible({
      collapsible: { cookiePrefix: false },
    });
    const tooltip = () =>
      document.querySelector('[data-slot="sidebar-rail-tooltip"]');

    fireEvent.pointerOver(getByText('Orders'));
    expect(tooltip()).toBeNull();

    act(() => {
      fireEvent.keyDown(window, { key: 'b', metaKey: true });
    });
    fireEvent.pointerOver(getByText('Orders'));
    expect(tooltip()?.textContent).toBe('Orders');

    fireEvent.pointerLeave(query('sidebar').querySelector('nav')!);
    expect(tooltip()).toBeNull();

    fireEvent.focusIn(getByText('Orders'));
    expect(tooltip()?.textContent).toBe('Orders');
  });

  it('labels footer items and the item focused when the rail collapses', async () => {
    const { getByText } = await renderCollapsible({
      collapsible: { cookiePrefix: false },
      footer: createElement(
        'a',
        { href: '#help' },
        createElement(NavigationItem, {
          content: 'Help',
          icon: createElement('svg'),
        }),
      ),
    });
    const tooltip = () =>
      document.querySelector('[data-slot="sidebar-rail-tooltip"]');

    /* jsdom never matches :focus-visible, so stand in for keyboard focus */
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
      this: Element,
      selector: string,
    ) {
      return selector === ':focus-visible' || matches.call(this, selector);
    });

    act(() => {
      getByText('Help').closest('a')!.focus();
      fireEvent.keyDown(window, { key: 'b', metaKey: true });
    });
    expect(tooltip()?.textContent).toBe('Help');
  });

  it('shows no tip on collapse for a link focused by a mouse click', async () => {
    const { getByText } = await renderCollapsible({
      collapsible: { cookiePrefix: false },
      footer: createElement(
        'a',
        { href: '#help' },
        createElement(NavigationItem, { content: 'Help' }),
      ),
    });

    act(() => {
      getByText('Help').closest('a')!.focus();
      fireEvent.keyDown(window, { key: 'b', metaKey: true });
    });
    expect(
      document.querySelector('[data-slot="sidebar-rail-tooltip"]'),
    ).toBeNull();
  });

  it("leaves content suspensions to the app's Suspense boundary", async () => {
    const never = new Promise<never>(() => {});
    const Suspends = () => use(never);
    const view = render(
      createElement(
        Suspense,
        { fallback: 'Loading' },
        createElement(Layout, {
          collapsible: { cookiePrefix: false },
          content: createElement(Suspends),
          footer: null,
          sidebar: createElement(NavigationGroup, {
            children: null,
            content: createElement(NavigationItem, { content: 'Orders' }),
          }),
        }),
      ),
    );

    expect(await view.findByText('Loading')).toBeTruthy();
  });

  it('passes SidebarProvider options through', async () => {
    const { query } = await renderCollapsible({
      collapsible: {
        cookiePrefix: false,
        defaultOpen: false,
        defaultWidth: 300,
      },
    });
    const wrapper = query('sidebar-wrapper');

    expect(wrapper.dataset.state).toBe('collapsed');
    expect(wrapper.style.getPropertyValue('--sidebar-width')).toBe('300px');
  });

  it('restores the saved state from cookies after mount', async () => {
    document.cookie = 'sidebar_state=false; path=/';
    document.cookie = 'sidebar_width=300; path=/';

    const { query } = await renderCollapsible({ collapsible: true });
    const wrapper = query('sidebar-wrapper');

    expect(wrapper.dataset.state).toBe('collapsed');
    expect(wrapper.style.getPropertyValue('--sidebar-width')).toBe('300px');
  });

  it('reports the restored state to onOpenChange and onWidthChange', async () => {
    document.cookie = 'sidebar_state=false; path=/';
    document.cookie = 'sidebar_width=300; path=/';
    const onOpenChange = vi.fn();
    const onWidthChange = vi.fn();

    await renderCollapsible({ collapsible: { onOpenChange, onWidthChange } });

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onWidthChange).toHaveBeenCalledWith(300);
  });
});
