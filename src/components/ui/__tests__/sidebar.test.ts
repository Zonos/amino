import { createElement, type ReactNode } from 'react';

import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { clearCookies } from 'test-utils/clearCookies';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  getSidebarCookieState,
  Sidebar,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuCollapsible,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  type SidebarProviderProps,
  SidebarRail,
} from 'src/components/ui/sidebar';

import { theme } from '../../../../build-utils/css/constants/theme';

/**
 * Written in `.ts` with `createElement` rather than `.tsx` because vitest only
 * collects `**\/*.test.ts`. jsdom reports zero-sized rects, so the sidebar's
 * outer edge is at x = 0 and a pointer's clientX is the dragged width.
 */
const renderSidebar = (
  props: Partial<SidebarProviderProps> = {},
  content: ReactNode = null,
) => {
  const view = render(
    createElement(
      SidebarProvider,
      props,
      createElement(
        Sidebar,
        { collapsible: 'icon' },
        content,
        createElement(SidebarRail),
      ),
    ),
  );
  const wrapper = view.container.querySelector<HTMLElement>(
    '[data-slot="sidebar-wrapper"]',
  )!;
  const sidebar = view.container.querySelector<HTMLElement>(
    '[data-slot="sidebar"]',
  )!;
  const rail = view.container.querySelector<HTMLElement>(
    '[data-slot="sidebar-rail"]',
  )!;
  return {
    container: view.container,
    rail,
    state: () => sidebar.dataset.state,
    width: () => wrapper.style.getPropertyValue('--sidebar-width'),
  };
};

const drag = (rail: HTMLElement, fromX: number, toX: number) => {
  fireEvent.pointerDown(rail, { button: 0, clientX: fromX });
  fireEvent.pointerMove(window, { clientX: toX });
  fireEvent.pointerUp(window, { clientX: toX });
};

const stubMatchMedia = (matches: boolean) =>
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        addEventListener: () => {},
        matches,
        media: query,
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );

describe('Sidebar', () => {
  beforeEach(() => {
    stubMatchMedia(false);
    clearCookies();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('resizes to the dragged width and saves it in a cookie', () => {
    const onWidthChange = vi.fn();
    const { rail, width } = renderSidebar({ onWidthChange });
    expect(width()).toBe('232px');

    drag(rail, 232, 300);

    expect(width()).toBe('300px');
    expect(document.cookie).toContain('sidebar_width=300');
    expect(onWidthChange).toHaveBeenCalledWith(300);
  });

  it('clamps the width to the default 220–360px range', () => {
    const { rail, width } = renderSidebar();

    drag(rail, 232, 900);
    expect(width()).toBe('360px');

    drag(rail, 360, 150);
    expect(width()).toBe('220px');
  });

  it('clamps the width to custom minWidth and maxWidth', () => {
    const { rail, width } = renderSidebar({ maxWidth: 320, minWidth: 240 });

    drag(rail, 232, 900);
    expect(width()).toBe('320px');

    drag(rail, 320, 150);
    expect(width()).toBe('240px');
  });

  it('collapses when dragged below half of minWidth and reopens when dragged back out', () => {
    const { rail, state } = renderSidebar();

    drag(rail, 232, 60);
    expect(state()).toBe('collapsed');
    expect(document.cookie).toContain('sidebar_state=false');

    drag(rail, 56, 250);
    expect(state()).toBe('expanded');
  });

  it('keeps the pre-drag width when a drag collapses it', () => {
    const { rail, state, width } = renderSidebar({ defaultWidth: 300 });

    fireEvent.pointerDown(rail, { button: 0, clientX: 300 });
    fireEvent.pointerMove(window, { clientX: 150 });
    fireEvent.pointerMove(window, { clientX: 60 });
    fireEvent.pointerUp(window, { clientX: 60 });

    expect(state()).toBe('collapsed');
    expect(width()).toBe('300px');
  });

  it('defaults to the theme sidebar width', () => {
    expect(renderSidebar().width()).toBe(theme['sidebar-width']);
  });

  it('measures from the outer edge of the sidebar container', () => {
    const { rail, width } = renderSidebar();
    const container = rail.closest('[data-slot="sidebar-container"]')!;
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
      left: 16,
      right: 248,
    } as DOMRect);

    drag(rail, 248, 316);

    expect(width()).toBe('300px');
  });

  it('toggles on a click without dragging', () => {
    const { rail, state } = renderSidebar();

    drag(rail, 232, 233);

    expect(state()).toBe('collapsed');
  });

  it('toggles with Ctrl+B', () => {
    const { state } = renderSidebar();

    act(() => {
      fireEvent.keyDown(window, { ctrlKey: true, key: 'b' });
    });

    expect(state()).toBe('collapsed');
  });

  it('ignores keydown events without a key, as Chrome autofill sends', () => {
    const { state } = renderSidebar();

    const event = new KeyboardEvent('keydown', { ctrlKey: true });
    Object.defineProperty(event, 'key', { value: undefined });
    const onError = vi.fn();
    window.addEventListener('error', onError);
    act(() => {
      window.dispatchEvent(event);
    });
    window.removeEventListener('error', onError);

    expect(onError).not.toHaveBeenCalled();

    expect(state()).toBe('expanded');
  });

  it('ignores the shortcut with Shift or Alt', () => {
    const { state } = renderSidebar();

    act(() => {
      fireEvent.keyDown(window, { ctrlKey: true, key: 'B', shiftKey: true });
      fireEvent.keyDown(window, { altKey: true, ctrlKey: true, key: 'b' });
    });

    expect(state()).toBe('expanded');
  });

  it('keeps its own state when only onOpenChange is passed', () => {
    const onOpenChange = vi.fn();
    const { state } = renderSidebar({ onOpenChange });

    act(() => {
      fireEvent.keyDown(window, { ctrlKey: true, key: 'b' });
    });

    expect(state()).toBe('collapsed');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('starts from defaultOpen and defaultWidth', () => {
    const { state, width } = renderSidebar({
      defaultOpen: false,
      defaultWidth: 280,
    });

    expect(state()).toBe('collapsed');
    expect(width()).toBe('280px');
  });
  it('saves under a custom cookie prefix, or not at all with false', () => {
    const custom = renderSidebar({ cookiePrefix: 'left' });
    drag(custom.rail, 232, 300);
    expect(document.cookie).toContain('left_width=300');
    expect(document.cookie).not.toContain('sidebar_width');
    cleanup();
    clearCookies();

    const off = renderSidebar({ cookiePrefix: false });
    drag(off.rail, 232, 60);
    expect(off.state()).toBe('collapsed');
    expect(document.cookie).toBe('');
  });

  it('ignores the shortcut in text fields and when turned off', () => {
    const { container, state } = renderSidebar(
      {},
      createElement('input', { 'data-testid': 'field' }),
    );
    const field = container.querySelector('input')!;

    fireEvent.keyDown(field, { ctrlKey: true, key: 'b' });
    expect(state()).toBe('expanded');
    cleanup();

    const off = renderSidebar({ keyboardShortcut: false });
    fireEvent.keyDown(window, { ctrlKey: true, key: 'b' });
    expect(off.state()).toBe('expanded');
  });

  it('reads the saved state and width from a cookie string', () => {
    expect(
      getSidebarCookieState('a=1; sidebar_state=false; sidebar_width=280'),
    ).toEqual({ defaultOpen: false, defaultWidth: 280 });
    expect(getSidebarCookieState('left_state=true', 'left')).toEqual({
      defaultOpen: true,
      defaultWidth: undefined,
    });
    expect(getSidebarCookieState('sidebar_width=abc')).toEqual({
      defaultOpen: undefined,
      defaultWidth: undefined,
    });
  });

  it('renders and toggles the same way on small screens', () => {
    stubMatchMedia(true);
    const { container, rail, state } = renderSidebar(
      {},
      createElement(
        SidebarMenu,
        null,
        createElement(SidebarMenuButton, { tooltip: 'Home' }, 'Home'),
      ),
    );

    expect(container.textContent).toContain('Home');
    drag(rail, 232, 232);
    expect(state()).toBe('collapsed');
  });

  describe('SidebarMenuCollapsible', () => {
    const group = (extra: Record<string, unknown> = {}) =>
      createElement(
        SidebarMenu,
        null,
        createElement(SidebarMenuCollapsible, {
          children: createElement(
            SidebarMenuSubItem,
            null,
            createElement(SidebarMenuSubButton, { href: '/quotes/new' }, 'New'),
          ),
          label: 'Quotes',
          ...extra,
        }),
      );

    it('renders a link row with a separate chevron button that toggles the group', () => {
      const { container } = renderSidebar(
        {},
        group({ link: createElement('a', { href: '/quotes' }) }),
      );
      const row = container.querySelector('[data-sidebar="menu-button"]')!;
      const chevron = container.querySelector<HTMLElement>(
        '[data-sidebar="menu-action"]',
      )!;

      expect(row.tagName).toBe('A');
      expect(row.getAttribute('href')).toBe('/quotes');
      expect(row.textContent).toBe('Quotes');
      expect(chevron.getAttribute('aria-label')).toBe('Quotes');
      expect(chevron.getAttribute('aria-expanded')).toBe('false');

      fireEvent.click(chevron);
      expect(chevron.getAttribute('aria-expanded')).toBe('true');
    });

    it('expands the sidebar instead of toggling when clicked in the icon rail', () => {
      const { container, state } = renderSidebar(
        { defaultOpen: false },
        group(),
      );
      const row = container.querySelector<HTMLElement>(
        '[data-sidebar="menu-button"]',
      )!;

      fireEvent.click(row);

      expect(state()).toBe('expanded');
      expect(row.getAttribute('aria-expanded')).toBe('false');
    });
  });
});
