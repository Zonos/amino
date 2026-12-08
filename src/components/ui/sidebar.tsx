'use client';

import * as React from 'react';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { Button, type ButtonProps } from 'src/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'src/components/ui/collapsible';
import { Input } from 'src/components/ui/input';
import { Separator } from 'src/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from 'src/components/ui/sheet';
import { Skeleton } from 'src/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'src/components/ui/tooltip';
import { ChevronRightIcon } from 'src/icons/ChevronRightIcon';
import { LeftPanelClosedIcon } from 'src/icons/LeftPanelClosedIcon';
import { LeftPanelOpenIcon } from 'src/icons/LeftPanelOpenIcon';
import { cn } from 'src/utils/cn';
import { useIsMobile } from 'src/utils/hooks/useIsMobile';
import { translateAminoText } from 'src/utils/translations/__amino__/translateAminoText';
import { useAminoTranslationStore } from 'src/utils/translations/AminoTranslationStore';

/**
 * Cookie holding the desktop open state (`'true'` / `'false'`).
 * Read it on the server and pass it to `SidebarProvider`'s `defaultOpen` to
 * render the right state on first paint.
 */
export const SIDEBAR_COOKIE_NAME = 'sidebar_state';
/**
 * Cookie holding the desktop width in px, written when a resize ends.
 * Pass it to `SidebarProvider`'s `defaultWidth`.
 */
export const SIDEBAR_WIDTH_COOKIE_NAME = 'sidebar_width';
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
/** Toggles the sidebar with Cmd+key (macOS) or Ctrl+key. */
export const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

/*
 * CSS variables set on the `SidebarProvider` wrapper. Anything rendered inside
 * the provider can use them to position itself against the sidebar, e.g.
 * `left: var(--sidebar-width)`.
 *
 * --sidebar-width       expanded width in px (desktop); follows resizing
 * --sidebar-width-icon  width of the icon rail when `collapsible="icon"`
 * --sidebar-padding     horizontal padding of header, content groups and footer
 *
 * Override `--sidebar-width-icon` and `--sidebar-padding` through the
 * provider's `style` prop; set the width with `defaultWidth`.
 */
/* Matches `--amino-sidebar-width`, the legacy Layout's sidebar */
const SIDEBAR_DEFAULT_WIDTH = 232;
/*
 * Room for the 12px padding, 20px icon, a ~18-character label and a group
 * chevron, so ordinary nav labels fit without truncating.
 */
const SIDEBAR_MIN_WIDTH = 220;
const SIDEBAR_MAX_WIDTH = 360;
const SIDEBAR_WIDTH_MOBILE = '288px';
const SIDEBAR_PADDING = 'var(--amino-space-12)';
/* A 32px menu button plus the padding on each side */
const SIDEBAR_WIDTH_ICON =
  'calc(var(--amino-space-32) + 2 * var(--sidebar-padding))';

type SidebarContextProps = {
  isMobile: boolean;
  /** True while the rail is being dragged. */
  isResizing: boolean;
  maxWidth: number;
  minWidth: number;
  open: boolean;
  openMobile: boolean;
  setIsResizing: (isResizing: boolean) => void;
  setOpen: (open: boolean) => void;
  setOpenMobile: (open: boolean) => void;
  /** Sets the expanded width, clamped to `minWidth`–`maxWidth`. */
  setWidth: (width: number) => void;
  state: 'expanded' | 'collapsed';
  toggleSidebar: () => void;
  /** Expanded width in px. */
  width: number;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

/**
 * Reads the nearest `SidebarProvider`'s state: `state`, `open`, `setOpen`,
 * `toggleSidebar`, `width`, `setWidth`, `isResizing`, `isMobile`,
 * `openMobile` and `setOpenMobile`.
 */
const useSidebar = (): SidebarContextProps => {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
};

const useSidebarText = () => {
  const languageCode = useAminoTranslationStore(s => s.currentLanguage);
  return {
    navigation: translateAminoText({ languageCode, text: 'Navigation' }),
    toggle: translateAminoText({ languageCode, text: 'Toggle sidebar' }),
  };
};

export type SidebarProviderProps = React.ComponentProps<'div'> & {
  /**
   * Initial desktop open state when uncontrolled. Pass the value of the
   * `sidebar_state` cookie here to keep the state across reloads.
   * @default true
   */
  defaultOpen?: boolean;
  /**
   * Initial expanded width in px. Pass the value of the `sidebar_width`
   * cookie here to keep the width across reloads.
   * @default 232
   */
  defaultWidth?: number;
  /**
   * Largest width, in px, the rail can be dragged to.
   * @default 360
   */
  maxWidth?: number;
  /**
   * Smallest expanded width in px. Dragging the rail well below it collapses
   * the sidebar.
   * @default 220
   */
  minWidth?: number;
  /** Called with the new desktop open state. */
  onOpenChange?: (open: boolean) => void;
  /** Called with the new width when a resize ends. */
  onWidthChange?: (width: number) => void;
  /** Controlled desktop open state. */
  open?: boolean;
};

/**
 * Holds the sidebar's open state and sets the sidebar CSS variables.
 * Wrap the whole app shell (sidebar and main content) in it.
 *
 * @example
 * ```tsx
 * <SidebarProvider
 *   defaultOpen={cookies().get('sidebar_state')?.value !== 'false'}
 *   defaultWidth={Number(cookies().get('sidebar_width')?.value) || undefined}
 * >
 *   <Sidebar collapsible="icon">…</Sidebar>
 *   <SidebarInset>…</SidebarInset>
 * </SidebarProvider>
 * ```
 */
const SidebarProvider = React.forwardRef<HTMLDivElement, SidebarProviderProps>(
  (
    {
      children,
      className,
      defaultOpen = true,
      defaultWidth = SIDEBAR_DEFAULT_WIDTH,
      maxWidth = SIDEBAR_MAX_WIDTH,
      minWidth = SIDEBAR_MIN_WIDTH,
      onOpenChange: setOpenProp,
      onWidthChange,
      open: openProp,
      style,
      ...props
    },
    ref,
  ) => {
    const isMobile = useIsMobile();
    const [openMobile, setOpenMobile] = React.useState(false);

    const [_open, _setOpen] = React.useState(defaultOpen);
    const open = openProp ?? _open;
    const setOpen = React.useCallback(
      (value: boolean | ((value: boolean) => boolean)) => {
        const openState = typeof value === 'function' ? value(open) : value;
        if (setOpenProp) {
          setOpenProp(openState);
        } else {
          _setOpen(openState);
        }
        document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
      },
      [setOpenProp, open],
    );

    const clampWidth = React.useCallback(
      (value: number) => Math.min(maxWidth, Math.max(minWidth, value)),
      [minWidth, maxWidth],
    );
    const [_width, _setWidth] = React.useState(defaultWidth);
    const width = clampWidth(_width);
    const setWidth = React.useCallback(
      (value: number) => _setWidth(clampWidth(value)),
      [clampWidth],
    );

    const [isResizing, _setIsResizing] = React.useState(false);
    const widthRef = React.useRef(width);
    widthRef.current = width;
    const setIsResizing = React.useCallback(
      (value: boolean) => {
        _setIsResizing(value);
        if (!value) {
          document.cookie = `${SIDEBAR_WIDTH_COOKIE_NAME}=${widthRef.current}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
          onWidthChange?.(widthRef.current);
        }
      },
      [onWidthChange],
    );

    const toggleSidebar = React.useCallback(() => {
      if (isMobile) {
        setOpenMobile(prev => !prev);
      } else {
        setOpen(prev => !prev);
      }
    }, [isMobile, setOpen]);

    React.useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (
          event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
          (event.metaKey || event.ctrlKey)
        ) {
          event.preventDefault();
          toggleSidebar();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toggleSidebar]);

    const state = open ? 'expanded' : 'collapsed';

    const contextValue = React.useMemo<SidebarContextProps>(
      () => ({
        isMobile,
        isResizing,
        maxWidth,
        minWidth,
        open,
        openMobile,
        setIsResizing,
        setOpen,
        setOpenMobile,
        setWidth,
        state,
        toggleSidebar,
        width,
      }),
      [
        isMobile,
        isResizing,
        maxWidth,
        minWidth,
        open,
        openMobile,
        setIsResizing,
        setOpen,
        setWidth,
        state,
        toggleSidebar,
        width,
      ],
    );

    return (
      <SidebarContext.Provider value={contextValue}>
        <TooltipProvider delayDuration={0}>
          <div
            ref={ref}
            className={cn(
              `group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex
              min-h-svh w-full data-resizing:cursor-col-resize
              data-resizing:select-none`,
              className,
            )}
            data-resizing={isResizing || undefined}
            data-slot="sidebar-wrapper"
            style={{
              '--sidebar-padding': SIDEBAR_PADDING,
              '--sidebar-width': `${width}px`,
              '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
              ...style,
            }}
            {...props}
          >
            {children}
          </div>
        </TooltipProvider>
      </SidebarContext.Provider>
    );
  },
);
SidebarProvider.displayName = 'SidebarProvider';

export type SidebarProps = React.ComponentProps<'div'> & {
  /**
   * How the sidebar collapses on desktop.
   * - `offcanvas`: slides fully out of view
   * - `icon`: shrinks to an icon rail of width `--sidebar-width-icon`
   * - `none`: always expanded
   * @default 'offcanvas'
   */
  collapsible?: 'offcanvas' | 'icon' | 'none';
  /** @default 'left' */
  side?: 'left' | 'right';
  /**
   * - `sidebar`: flush with the page, separated by a border
   * - `floating`: rounded, raised panel
   * - `inset`: like floating, with the main content (`SidebarInset`) raised instead
   * @default 'sidebar'
   */
  variant?: 'sidebar' | 'floating' | 'inset';
};

/**
 * The sidebar panel. On mobile (below 768px) it renders inside a `Sheet`
 * opened by `SidebarTrigger`.
 */
const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      children,
      className,
      collapsible = 'offcanvas',
      side = 'left',
      variant = 'sidebar',
      ...props
    },
    ref,
  ) => {
    const { isMobile, openMobile, setOpenMobile, state } = useSidebar();
    const text = useSidebarText();

    if (collapsible === 'none') {
      return (
        <div
          ref={ref}
          className={cn(
            'bg-sidebar flex h-full w-(--sidebar-width) flex-col text-gray-800',
            className,
          )}
          data-slot="sidebar"
          {...props}
        >
          {children}
        </div>
      );
    }

    if (isMobile) {
      return (
        <Sheet onOpenChange={setOpenMobile} open={openMobile}>
          <SheetContent
            aria-describedby={undefined}
            className="bg-sidebar w-(--sidebar-width) p-0 text-gray-800
              [&>button]:hidden"
            data-mobile="true"
            data-sidebar="sidebar"
            data-slot="sidebar"
            side={side}
            style={{ '--sidebar-width': SIDEBAR_WIDTH_MOBILE }}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{text.navigation}</SheetTitle>
            </SheetHeader>
            <div className="flex h-full w-full flex-col">{children}</div>
          </SheetContent>
        </Sheet>
      );
    }

    return (
      <div
        ref={ref}
        className="group peer hidden text-gray-800 md:block"
        data-collapsible={state === 'collapsed' ? collapsible : ''}
        data-side={side}
        data-slot="sidebar"
        data-state={state}
        data-variant={variant}
      >
        {/* Reserves the sidebar's width in the page flow */}
        <div
          className={cn(
            `relative w-(--sidebar-width) bg-transparent transition-[width]
            duration-200 ease-linear in-data-resizing:transition-none`,
            'group-data-[collapsible=offcanvas]:w-0',
            'group-data-[side=right]:rotate-180',
            variant === 'floating' || variant === 'inset'
              ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
              : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
          )}
          data-slot="sidebar-gap"
        />
        <div
          className={cn(
            `fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width)
            transition-[left,right,width] duration-200 ease-linear
            in-data-resizing:transition-none md:flex`,
            side === 'left'
              ? `left-0
                group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]`
              : `right-0
                group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]`,
            variant === 'floating' || variant === 'inset'
              ? `p-amino-8
                group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]`
              : `border-amino-subtle
                group-data-[collapsible=icon]:w-(--sidebar-width-icon)
                group-data-[side=left]:border-r
                group-data-[side=right]:border-l`,
            className,
          )}
          data-slot="sidebar-container"
          {...props}
        >
          <div
            className="bg-sidebar
              group-data-[variant=floating]:border-amino-subtle
              group-data-[variant=floating]:rounded-amino-8
              group-data-[variant=floating]:shadow-amino-base flex h-full w-full
              flex-col group-data-[variant=floating]:border"
            data-sidebar="sidebar"
            data-slot="sidebar-inner"
          >
            {children}
          </div>
        </div>
      </div>
    );
  },
);
Sidebar.displayName = 'Sidebar';

/** Button that toggles the sidebar (desktop collapse, mobile sheet). */
const SidebarTrigger = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, onClick, ...props }, ref) => {
    const { isMobile, openMobile, state, toggleSidebar } = useSidebar();
    const text = useSidebarText();
    const isOpen = isMobile ? openMobile : state === 'expanded';

    return (
      <Button
        ref={ref}
        className={cn('size-8 text-gray-600 [&_svg]:size-5', className)}
        data-sidebar="trigger"
        data-slot="sidebar-trigger"
        onClick={event => {
          onClick?.(event);
          toggleSidebar();
        }}
        size="icon"
        variant="ghost"
        {...props}
      >
        {isOpen ? <LeftPanelOpenIcon /> : <LeftPanelClosedIcon />}
        <span className="sr-only">{text.toggle}</span>
      </Button>
    );
  },
);
SidebarTrigger.displayName = 'SidebarTrigger';

/* Pointer travel (px) before a press on the rail counts as a drag */
const RAIL_DRAG_THRESHOLD = 3;

/**
 * Handle on the sidebar's edge. Drag it to resize the sidebar between
 * `minWidth` and `maxWidth`; dragging below half of `minWidth` collapses it
 * (to the icon rail with `collapsible="icon"`), and dragging back out expands
 * it. A click without dragging toggles the sidebar.
 */
const SidebarRail = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'>
>(({ className, onPointerDown, ...props }, ref) => {
  const { minWidth, open, setIsResizing, setOpen, setWidth, toggleSidebar } =
    useSidebar();
  const text = useSidebarText();

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) {
      return;
    }
    event.preventDefault();

    const rail = event.currentTarget;
    const sidebar = rail.closest<HTMLElement>('[data-slot="sidebar"]');
    const container = rail.closest('[data-slot="sidebar-container"]');
    const isRight = sidebar?.dataset.side === 'right';
    /* Off-canvas, the collapsed container sits just outside the screen edge */
    const isOffscreen = sidebar?.dataset.collapsible === 'offcanvas';
    const bounds = (container ?? sidebar ?? rail).getBoundingClientRect();
    /* Screen x of the sidebar's outer edge, which stays put while resizing */
    const anchor = isRight !== isOffscreen ? bounds.right : bounds.left;
    const startX = event.clientX;
    let isOpen = open;
    let dragging = false;

    const handleMove = (moveEvent: PointerEvent) => {
      if (
        !dragging &&
        Math.abs(moveEvent.clientX - startX) < RAIL_DRAG_THRESHOLD
      ) {
        return;
      }
      if (!dragging) {
        dragging = true;
        setIsResizing(true);
      }
      const next = isRight
        ? anchor - moveEvent.clientX
        : moveEvent.clientX - anchor;
      const shouldOpen = next >= minWidth / 2;
      if (shouldOpen !== isOpen) {
        isOpen = shouldOpen;
        setOpen(shouldOpen);
      }
      if (shouldOpen) {
        setWidth(next);
      }
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (dragging) {
        setIsResizing(false);
      } else {
        toggleSidebar();
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  return (
    <button
      ref={ref}
      aria-label={text.toggle}
      className={cn(
        `absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 cursor-col-resize
        touch-none ease-linear group-data-[side=left]:-right-4
        group-data-[side=right]:left-0 after:absolute after:inset-y-0
        after:left-1/2 after:w-[2px] after:transition-colors
        hover:after:bg-gray-200 in-data-resizing:after:bg-gray-300 sm:flex`,
        `[[data-side=left][data-state=collapsed]_&]:cursor-e-resize
        [[data-side=right][data-state=collapsed]_&]:cursor-w-resize`,
        `hover:group-data-[collapsible=offcanvas]:bg-sidebar
        group-data-[collapsible=offcanvas]:translate-x-0
        group-data-[collapsible=offcanvas]:after:left-full`,
        '[[data-side=left][data-collapsible=offcanvas]_&]:-right-2',
        '[[data-side=right][data-collapsible=offcanvas]_&]:-left-2',
        className,
      )}
      data-sidebar="rail"
      data-slot="sidebar-rail"
      onPointerDown={handlePointerDown}
      tabIndex={-1}
      title={text.toggle}
      type="button"
      {...props}
    />
  );
});
SidebarRail.displayName = 'SidebarRail';

/** Main content area next to the sidebar. Renders a `<main>`. */
const SidebarInset = React.forwardRef<
  HTMLElement,
  React.ComponentProps<'main'>
>(({ className, ...props }, ref) => (
  <main
    ref={ref}
    className={cn(
      'bg-background relative flex w-full min-w-0 flex-1 flex-col',
      `md:peer-data-[variant=inset]:m-amino-8
      md:peer-data-[variant=inset]:rounded-amino-12
      md:peer-data-[variant=inset]:shadow-amino-base
      md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-amino-8
      md:peer-data-[variant=inset]:ml-0`,
      className,
    )}
    data-slot="sidebar-inset"
    {...props}
  />
));
SidebarInset.displayName = 'SidebarInset';

const SidebarInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<typeof Input>
>(({ className, ...props }, ref) => (
  <Input
    ref={ref}
    className={cn('bg-background h-8 w-full shadow-none', className)}
    data-sidebar="input"
    data-slot="sidebar-input"
    {...props}
  />
));
SidebarInput.displayName = 'SidebarInput';

const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'gap-amino-8 py-amino-8 flex flex-col px-(--sidebar-padding)',
      className,
    )}
    data-sidebar="header"
    data-slot="sidebar-header"
    {...props}
  />
));
SidebarHeader.displayName = 'SidebarHeader';

const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'gap-amino-8 py-amino-8 flex flex-col px-(--sidebar-padding)',
      className,
    )}
    data-sidebar="footer"
    data-slot="sidebar-footer"
    {...props}
  />
));
SidebarFooter.displayName = 'SidebarFooter';

const SidebarSeparator = React.forwardRef<
  React.ComponentRef<typeof Separator>,
  React.ComponentProps<typeof Separator>
>(({ className, ...props }, ref) => (
  <Separator
    ref={ref}
    className={cn('mx-(--sidebar-padding) w-auto bg-gray-100', className)}
    data-sidebar="separator"
    data-slot="sidebar-separator"
    {...props}
  />
));
SidebarSeparator.displayName = 'SidebarSeparator';

/** Scrollable middle section holding `SidebarGroup`s. */
const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      `gap-amino-8 flex min-h-0 flex-1 flex-col overflow-auto
      group-data-[collapsible=icon]:overflow-hidden`,
      className,
    )}
    data-sidebar="content"
    data-slot="sidebar-content"
    {...props}
  />
));
SidebarContent.displayName = 'SidebarContent';

const SidebarGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'py-amino-8 relative flex w-full min-w-0 flex-col px-(--sidebar-padding)',
      className,
    )}
    data-sidebar="group"
    data-slot="sidebar-group"
    {...props}
  />
));
SidebarGroup.displayName = 'SidebarGroup';

const SidebarGroupLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & { asChild?: boolean }
>(({ asChild = false, className, ...props }, ref) => {
  const Comp = asChild ? Slot : 'div';

  return (
    <Comp
      ref={ref}
      className={cn(
        `rounded-amino-6 px-amino-8 text-amino-s ring-ring [&>svg]:mr-amino-8
        block h-8 shrink-0 truncate leading-8 font-medium text-gray-600
        outline-hidden transition-[margin,opacity] duration-200 ease-linear
        focus-visible:ring-2 [&>svg]:inline-block [&>svg]:size-4
        [&>svg]:align-[-3px]`,
        `group-data-[collapsible=icon]:-mt-8
        group-data-[collapsible=icon]:opacity-0`,
        className,
      )}
      data-sidebar="group-label"
      data-slot="sidebar-group-label"
      {...props}
    />
  );
});
SidebarGroupLabel.displayName = 'SidebarGroupLabel';

const SidebarGroupAction = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'> & { asChild?: boolean }
>(({ asChild = false, className, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      ref={ref}
      className={cn(
        `rounded-amino-6 ring-ring hover:bg-hover hover:text-gray-1000 absolute
        top-3.5 right-[calc(var(--sidebar-padding)+--spacing(1))] flex
        aspect-square w-5 items-center justify-center p-0 text-gray-600
        outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4
        [&>svg]:shrink-0`,
        /* Increases the hit area of the button on mobile */
        'after:absolute after:-inset-2 md:after:hidden',
        'group-data-[collapsible=icon]:hidden',
        className,
      )}
      data-sidebar="group-action"
      data-slot="sidebar-group-action"
      {...props}
    />
  );
});
SidebarGroupAction.displayName = 'SidebarGroupAction';

const SidebarGroupContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('text-amino-base w-full', className)}
    data-sidebar="group-content"
    data-slot="sidebar-group-content"
    {...props}
  />
));
SidebarGroupContent.displayName = 'SidebarGroupContent';

const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn('flex w-full min-w-0 flex-col gap-[2px]', className)}
    data-sidebar="menu"
    data-slot="sidebar-menu"
    {...props}
  />
));
SidebarMenu.displayName = 'SidebarMenu';

const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<'li'>
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn('group/menu-item relative', className)}
    data-sidebar="menu-item"
    data-slot="sidebar-menu-item"
    {...props}
  />
));
SidebarMenuItem.displayName = 'SidebarMenuItem';

/*
 * Colours follow the legacy `NavigationItem`: gray-800 text, gray-600 icons,
 * `hover` background on hover and gray-100 with gray-1000 text when active.
 * Icons are 20px.
 *
 * Rows never wrap. Put labels in a `<span>`: direct child spans shrink and
 * end in an ellipsis when the sidebar is too narrow (bare text is clipped).
 */
const sidebarMenuButtonVariants = cva(
  `peer/menu-button flex w-full items-center gap-amino-8 overflow-hidden
  rounded-amino-6 px-amino-8 text-left font-medium text-gray-800 outline-hidden
  ring-ring transition-[width,height,padding] hover:bg-hover hover:text-gray-1000
  focus-visible:ring-2 active:bg-hover disabled:pointer-events-none
  disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8
  aria-disabled:pointer-events-none aria-disabled:opacity-50
  data-[active=true]:bg-gray-100 data-[active=true]:text-gray-1000
  group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-1.5!
  whitespace-nowrap [&>span]:min-w-0 [&>span]:truncate [&>svg]:size-5
  [&>svg]:shrink-0
  [&>svg]:text-gray-600 hover:[&>svg]:text-gray-800
  data-[active=true]:[&>svg]:text-gray-1000`,
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default: 'h-8 text-amino-base',
        lg: 'h-12 text-amino-base group-data-[collapsible=icon]:p-0!',
        sm: 'h-7 text-amino-s',
      },
      variant: {
        default: '',
        outline:
          'bg-background shadow-[0_0_0_1px_var(--amino-border-color)] hover:shadow-[0_0_0_1px_var(--amino-gray-200)]',
      },
    },
  },
);

export type SidebarMenuButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof sidebarMenuButtonVariants> & {
    /** Render the child element (e.g. a link) instead of a `<button>`. */
    asChild?: boolean;
    /** Marks the current page. */
    isActive?: boolean;
    /**
     * Shown to the right of the button while the sidebar is collapsed to
     * icons. Usually the button's label.
     */
    tooltip?: string | React.ComponentProps<typeof TooltipContent>;
  };

const SidebarMenuButton = React.forwardRef<
  HTMLButtonElement,
  SidebarMenuButtonProps
>(
  (
    {
      asChild = false,
      className,
      isActive = false,
      size = 'default',
      tooltip,
      variant = 'default',
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const { isMobile, state } = useSidebar();

    const button = (
      <Comp
        ref={ref}
        className={cn(sidebarMenuButtonVariants({ size, variant }), className)}
        data-active={isActive}
        data-sidebar="menu-button"
        data-size={size}
        data-slot="sidebar-menu-button"
        {...props}
      />
    );

    if (!tooltip) {
      return button;
    }

    const tooltipProps =
      typeof tooltip === 'string' ? { children: tooltip } : tooltip;

    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent
          align="center"
          data-theme="night"
          hidden={state !== 'collapsed' || isMobile}
          side="right"
          {...tooltipProps}
          className={cn(
            `rounded-amino-6 bg-gray-0 px-amino-8 py-amino-4 text-amino-s
            shadow-amino-large text-gray-1000 font-medium dark:bg-gray-50`,
            tooltipProps.className,
          )}
        />
      </Tooltip>
    );
  },
);
SidebarMenuButton.displayName = 'SidebarMenuButton';

const SidebarMenuAction = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'> & {
    asChild?: boolean;
    /** Only show the action while its menu item is hovered or focused. */
    showOnHover?: boolean;
  }
>(({ asChild = false, className, showOnHover = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      ref={ref}
      className={cn(
        `rounded-amino-6 ring-ring hover:bg-hover hover:text-gray-1000 absolute
        top-1.5 right-1 flex aspect-square w-5 items-center justify-center p-0
        text-gray-600 outline-hidden transition-transform focus-visible:ring-2
        [&>svg]:size-4 [&>svg]:shrink-0`,
        /* Increases the hit area of the button on mobile */
        'after:absolute after:-inset-2 md:after:hidden',
        'peer-data-[size=sm]/menu-button:top-1',
        'peer-data-[size=default]/menu-button:top-1.5',
        'peer-data-[size=lg]/menu-button:top-2.5',
        'group-data-[collapsible=icon]:hidden',
        showOnHover &&
          `peer-data-[active=true]/menu-button:text-gray-1000
          group-focus-within/menu-item:opacity-100
          group-hover/menu-item:opacity-100 data-[state=open]:opacity-100
          md:opacity-0`,
        className,
      )}
      data-sidebar="menu-action"
      data-slot="sidebar-menu-action"
      {...props}
    />
  );
});
SidebarMenuAction.displayName = 'SidebarMenuAction';

const SidebarMenuBadge = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      `px-amino-4 text-amino-xs rounded-amino-4 pointer-events-none absolute
      right-1 flex h-5 min-w-5 items-center justify-center font-medium
      text-gray-600 tabular-nums select-none`,
      'peer-data-[active=true]/menu-button:text-gray-1000',
      'peer-data-[size=sm]/menu-button:top-1',
      'peer-data-[size=default]/menu-button:top-1.5',
      'peer-data-[size=lg]/menu-button:top-3.5',
      'group-data-[collapsible=icon]:hidden',
      className,
    )}
    data-sidebar="menu-badge"
    data-slot="sidebar-menu-badge"
    {...props}
  />
));
SidebarMenuBadge.displayName = 'SidebarMenuBadge';

const SidebarMenuSkeleton = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & { showIcon?: boolean }
>(({ className, showIcon = false, ...props }, ref) => {
  // Random width between 50 to 90%, fixed for the component's lifetime.
  const [width] = React.useState(
    () => `${Math.floor(Math.random() * 40) + 50}%`,
  );

  return (
    <div
      ref={ref}
      className={cn(
        'gap-amino-8 rounded-amino-6 px-amino-8 flex h-8 items-center',
        className,
      )}
      data-sidebar="menu-skeleton"
      data-slot="sidebar-menu-skeleton"
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="rounded-amino-6 size-5"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={{ '--skeleton-width': width }}
      />
    </div>
  );
});
SidebarMenuSkeleton.displayName = 'SidebarMenuSkeleton';

/*
 * The guide line sits under the centre of the parent's 20px icon
 * (8px button padding + 10px), and the 10px left padding lines sub-item
 * labels up with the parent's label.
 */
const SidebarMenuSub = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn(
      `border-amino-subtle mt-[2px] ml-[17px] flex min-w-0 flex-col gap-[2px]
      border-l pl-[10px]`,
      'group-data-[collapsible=icon]:hidden',
      className,
    )}
    data-sidebar="menu-sub"
    data-slot="sidebar-menu-sub"
    {...props}
  />
));
SidebarMenuSub.displayName = 'SidebarMenuSub';

const SidebarMenuSubItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<'li'>
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn('group/menu-sub-item relative', className)}
    data-sidebar="menu-sub-item"
    data-slot="sidebar-menu-sub-item"
    {...props}
  />
));
SidebarMenuSubItem.displayName = 'SidebarMenuSubItem';

const SidebarMenuSubButton = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentProps<'a'> & {
    asChild?: boolean;
    isActive?: boolean;
    /** @default 'md' */
    size?: 'sm' | 'md';
  }
>(
  (
    { asChild = false, className, isActive = false, size = 'md', ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'a';

    return (
      <Comp
        ref={ref}
        className={cn(
          `gap-amino-8 rounded-amino-6 px-amino-8 ring-ring hover:bg-hover
          active:bg-hover hover:text-gray-1000 flex h-7 min-w-0 items-center
          overflow-hidden font-medium whitespace-nowrap text-gray-800
          outline-hidden focus-visible:ring-2 disabled:pointer-events-none
          disabled:opacity-50 aria-disabled:pointer-events-none
          aria-disabled:opacity-50 [&>span]:min-w-0 [&>span]:truncate
          [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-gray-600`,
          'data-[active=true]:text-gray-1000 data-[active=true]:bg-gray-100',
          size === 'sm' && 'text-amino-s',
          size === 'md' && 'text-amino-base',
          'group-data-[collapsible=icon]:hidden',
          className,
        )}
        data-active={isActive}
        data-sidebar="menu-sub-button"
        data-size={size}
        data-slot="sidebar-menu-sub-button"
        {...props}
      />
    );
  },
);
SidebarMenuSubButton.displayName = 'SidebarMenuSubButton';

export type SidebarMenuCollapsibleProps = Omit<
  React.ComponentProps<typeof Collapsible>,
  'asChild' | 'title'
> & {
  /** `SidebarMenuSubItem`s shown when the group is open. */
  children: React.ReactNode;
  /** Icon shown before the label; stays visible in the icon rail. */
  icon?: React.ReactNode;
  /** Highlights the parent row, e.g. when one of its sub-items is the current page. */
  isActive?: boolean;
  /** Parent row label. Also used as the icon-rail tooltip. */
  label: string;
};

/**
 * A menu item that opens a `SidebarMenuSub`. The chevron sits at the right of
 * the row and rotates when the group opens. Accepts `Collapsible` props:
 * `defaultOpen`, or `open` with `onOpenChange`.
 *
 * In the icon rail only the parent's icon shows; its sub-items are hidden.
 *
 * @example
 * ```tsx
 * <SidebarMenu>
 *   <SidebarMenuCollapsible defaultOpen icon={<SettingsIcon />} label="Settings">
 *     <SidebarMenuSubItem>
 *       <SidebarMenuSubButton href="/settings/profile">Profile</SidebarMenuSubButton>
 *     </SidebarMenuSubItem>
 *   </SidebarMenuCollapsible>
 * </SidebarMenu>
 * ```
 */
const SidebarMenuCollapsible = React.forwardRef<
  HTMLLIElement,
  SidebarMenuCollapsibleProps
>(({ children, className, icon, isActive, label, ...props }, ref) => (
  <Collapsible
    asChild
    className={cn('group/collapsible', className)}
    {...props}
  >
    <SidebarMenuItem ref={ref}>
      <CollapsibleTrigger asChild>
        <SidebarMenuButton isActive={isActive} tooltip={label}>
          {icon}
          <span>{label}</span>
          <ChevronRightIcon
            className="ml-auto size-4! transition-transform duration-200
              group-data-[collapsible=icon]:hidden
              group-data-[state=open]/collapsible:rotate-90"
          />
        </SidebarMenuButton>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>{children}</SidebarMenuSub>
      </CollapsibleContent>
    </SidebarMenuItem>
  </Collapsible>
));
SidebarMenuCollapsible.displayName = 'SidebarMenuCollapsible';

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  sidebarMenuButtonVariants,
  SidebarMenuCollapsible,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
