'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import {
  appbarClassName,
  getContentClassName,
  getLayoutHeight,
} from 'src/components/layout/_layoutShared';
import type {
  LayoutProps,
  LayoutSidebarOptions,
} from 'src/components/layout/Layout';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  sidebarTooltipClassName,
  useSidebar,
} from 'src/components/ui/sidebar';
import { cn } from 'src/utils/cn';

type Tip = { label: string; left: number; top: number };

const ITEM_SELECTOR = '[data-slot="navigation-item"]';

/** Gap in px between a rail item and its tooltip */
const TIP_OFFSET = 8;

const findItem = (
  event: Pick<Event, 'target' | 'type'>,
  container: HTMLElement,
) => {
  const { target } = event;
  if (!(target instanceof Element)) {
    return null;
  }
  /*
   * The pointer is over the item itself; focus lands on the link or button
   * wrapping it, so look inside the focused element too.
   */
  const item =
    target.closest(ITEM_SELECTOR) ??
    (event.type === 'focusin' ? target.querySelector(ITEM_SELECTOR) : null);
  /* Skip items the rail hides (`checkVisibility` is missing in old browsers) */
  const visible =
    typeof item?.checkVisibility !== 'function' || item.checkVisibility();
  return item && visible && container.contains(item) ? item : null;
};

/**
 * One tooltip for every `NavigationItem` in the icon rail, shown on hover and
 * on keyboard focus. It lives here, not in `NavigationItem`, so that
 * component stays free of hooks and context.
 */
const RailTooltip = ({
  containerRef,
}: {
  containerRef: RefObject<HTMLElement | null>;
}) => {
  const { state } = useSidebar();
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    setTip(null);
    if (!container || state !== 'collapsed') {
      return undefined;
    }
    const showFor = (item: Element | null) => {
      const label = item?.textContent?.trim();
      if (!item || !label) {
        setTip(null);
        return;
      }
      const rect = item.getBoundingClientRect();
      setTip({
        label,
        left: rect.right + TIP_OFFSET,
        top: rect.top + rect.height / 2,
      });
    };
    const show = (event: Event) => showFor(findItem(event, container));
    const hide = () => setTip(null);

    /*
     * An item already keyboard-focused or hovered when the rail collapses. A
     * mouse click also leaves focus on its link, so focus counts only when
     * it's visible and on an item; otherwise the tip would stay with the
     * pointer gone.
     */
    const { activeElement } = document;
    const focused =
      activeElement &&
      container.contains(activeElement) &&
      activeElement.matches(':focus-visible')
        ? findItem({ target: activeElement, type: 'focusin' }, container)
        : null;
    const hovered = [...container.querySelectorAll(':hover')].pop();
    if (focused) {
      showFor(focused);
    } else if (hovered) {
      showFor(findItem({ target: hovered, type: 'pointerover' }, container));
    }

    container.addEventListener('pointerover', show);
    container.addEventListener('focusin', show);
    container.addEventListener('pointerleave', hide);
    container.addEventListener('focusout', hide);
    /* Scroll doesn't bubble; capture it from the content and the footer */
    container.addEventListener('scroll', hide, true);
    return () => {
      container.removeEventListener('pointerover', show);
      container.removeEventListener('focusin', show);
      container.removeEventListener('pointerleave', hide);
      container.removeEventListener('focusout', hide);
      container.removeEventListener('scroll', hide, true);
    };
  }, [containerRef, state]);

  if (!tip) {
    return null;
  }

  return createPortal(
    /* The label is already the item's accessible name */
    <div
      aria-hidden
      className={cn(
        sidebarTooltipClassName,
        'pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap',
      )}
      data-slot="sidebar-rail-tooltip"
      data-theme="night"
      style={{ left: tip.left, top: tip.top }}
    >
      {tip.label}
    </div>,
    document.body,
  );
};

export type CollapsibleLayoutProps = Omit<LayoutProps, 'collapsible'> & {
  options: LayoutSidebarOptions;
};

/** `Layout` with `collapsible`, loaded only when that prop is set */
export const CollapsibleLayout = ({
  className,
  content,
  footer,
  headerContent,
  logoSidebar,
  noPaddingContent,
  options,
  sidebar,
  style,
}: CollapsibleLayoutProps) => {
  const navRef = useRef<HTMLElement>(null);

  return (
    <SidebarProvider
      {...options}
      className={cn('h-screen min-h-0 flex-col overflow-hidden', className)}
      style={{
        /* The legacy sidebar's 16px padding; the icon rail is 32px + padding */
        '--sidebar-padding': 'var(--amino-space-16)',
        ...style,
        '--amino-layout-height': getLayoutHeight(!!headerContent),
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
          <nav ref={navRef} className="flex min-h-0 flex-1 flex-col">
            <SidebarContent
              className="block overflow-x-hidden p-(--sidebar-padding)
                group-data-[collapsible=icon]:[scrollbar-width:none]
                group-data-[collapsible=icon]:overflow-y-auto"
            >
              {!!logoSidebar && (
                <div
                  className="mb-amino-24 group-data-[collapsible=icon]:hidden"
                >
                  {logoSidebar}
                </div>
              )}
              {sidebar}
            </SidebarContent>
            <SidebarFooter
              className="block p-0
                group-data-[collapsible=icon]:overflow-hidden"
            >
              {footer}
            </SidebarFooter>
          </nav>
          <SidebarRail />
          <RailTooltip containerRef={navRef} />
        </Sidebar>
        <SidebarInset
          className={cn('block', getContentClassName(noPaddingContent))}
        >
          {content}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};
