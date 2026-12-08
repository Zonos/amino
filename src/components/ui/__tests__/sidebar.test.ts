import { createElement } from 'react';

import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  Sidebar,
  SidebarProvider,
  type SidebarProviderProps,
  SidebarRail,
} from 'src/components/ui/sidebar';

/**
 * Written in `.ts` with `createElement` rather than `.tsx` because vitest only
 * collects `**\/*.test.ts`. jsdom reports zero-sized rects, so the sidebar's
 * outer edge is at x = 0 and a pointer's clientX is the dragged width.
 */
const renderSidebar = (props: Partial<SidebarProviderProps> = {}) => {
  const view = render(
    createElement(
      SidebarProvider,
      props,
      createElement(
        Sidebar,
        { collapsible: 'icon' },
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

const clearCookies = () => {
  for (const name of ['sidebar_state', 'sidebar_width']) {
    document.cookie = `${name}=; path=/; max-age=0`;
  }
};

describe('Sidebar', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      (query: string) =>
        ({
          addEventListener: () => {},
          matches: false,
          media: query,
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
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

  it('starts from defaultOpen and defaultWidth', () => {
    const { state, width } = renderSidebar({
      defaultOpen: false,
      defaultWidth: 280,
    });

    expect(state()).toBe('collapsed');
    expect(width()).toBe('280px');
  });
});
