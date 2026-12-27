"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { renderIcon, type IconSource } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { CountBadge } from "./Indicators.js";

export interface PageProps {
  /** Center the content at 48, 64 or 80 rem, or use the available width. */
  width?: "narrow" | "default" | "wide" | "full";
  children: ReactNode;
  className?: string;
}
export function Page({
  width = "default",
  className = "",
  children,
}: PageProps) {
  return (
    <div className={"tk-page " + className} data-width={width}>
      {children}
    </div>
  );
}

export interface StatProps {
  label: ReactNode;
  value: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  /** Semantic emphasis for the figure. */
  tone?: "default" | "success" | "warning" | "danger" | "info";
  /** Link the entire figure to the underlying records. */
  href?: string;
  className?: string;
}
export function Stat({
  label,
  value,
  description,
  icon,
  tone = "default",
  href,
  className = "",
}: StatProps) {
  const Element = href ? "a" : "div";
  return (
    <Element href={href} className={"tk-stat " + className} data-tone={tone}>
      <span>
        {renderIcon(icon, 14)}
        {label}
      </span>
      <strong>{value}</strong>
      {description != null && <div>{description}</div>}
    </Element>
  );
}

export interface AppShellProps {
  /** Main navigation. Collapses behind a toggle in narrow containers. */
  sidebar: ReactNode;
  /** Supply a MobileNav to replace the sidebar toggle below 760px without remounting the page. */
  mobileNav?: ReactNode;
  /** Shared context or actions above the current screen. */
  header?: ReactNode;
  /** Accessible name of the narrow navigation toggle. */
  navigationLabel?: string;
  /** Set the sidebar width in pixels. */
  sidebarWidth?: number;
  children: ReactNode;
  className?: string;
}
export function AppShell({
  sidebar,
  mobileNav,
  header,
  navigationLabel = "Navigation",
  sidebarWidth = 240,
  children,
  className = "",
}: AppShellProps) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setExpanded(false);
    trigger.current?.focus();
  }
  return (
    <div className={"tk-shell " + className}>
      <div
        className="tk-frame"
        data-open={expanded}
        data-mobile-nav={!!mobileNav || undefined}
        onKeyDown={(e) => {
          if (
            !mobileNav &&
            expanded &&
            e.key === "Escape" &&
            !e.defaultPrevented
          ) {
            e.preventDefault();
            close();
          }
        }}
        style={{
          gridTemplateColumns:
            "min(" + Math.max(0, sidebarWidth) + "px, 45%) minmax(0,1fr)",
        }}
      >
        <div className="tk-shell-header" data-empty={!header}>
          {!mobileNav && (
            <IconButton
              ref={trigger}
              label={navigationLabel}
              tooltip={false}
              aria-expanded={expanded}
              aria-controls={id}
              icon={expanded ? "close" : "menu"}
              onClick={() => setExpanded(!expanded)}
            />
          )}
          {header}
        </div>
        <div
          className="tk-shell-sidebar"
          id={id}
          onClick={(e) => {
            if (
              expanded &&
              (e.target as Element).closest("a[href], [data-tk-destination]")
            )
              close();
          }}
        >
          {sidebar}
        </div>
        <div className="tk-shell-body">{children}</div>
        {mobileNav && <div className="tk-shell-mobile">{mobileNav}</div>}
      </div>
    </div>
  );
}

export interface FolderNavItem {
  id: string;
  label: string;
  icon?: IconSource;
  href?: string;
  onClick?: () => void;
  count?: number;
  end?: ReactNode;
  disabled?: boolean;
}
export interface NavFolder {
  id: string;
  label: string;
  items: readonly string[];
  collapsed?: boolean;
  icon?: IconSource;
}
export type NavLayout = readonly (string | NavFolder)[];
export interface FolderNavProps {
  /** Destinations keyed by stable IDs. Unplaced items follow the layout. */
  items: readonly FolderNavItem[];
  /** Ordered IDs and one level of folders. Supply onLayoutChange when controlling the layout. */
  layout?: NavLayout;
  /** Initial order and folder expansion for an uncontrolled sidebar. */
  defaultLayout?: NavLayout;
  /** Receives the updated layout when a folder is toggled. */
  onLayoutChange?: (layout: NavLayout) => void;
  /** Mark the current destination without owning routing. */
  activeId?: string | null;
  /** Runs after an enabled destination is chosen. */
  onNavigate?: () => void;
  label?: string;
  density?: "default" | "relaxed";
  className?: string;
}
export function FolderNav({
  items,
  layout,
  defaultLayout = [],
  onLayoutChange,
  activeId,
  onNavigate,
  label = "Workspace",
  density = "default",
  className = "",
}: FolderNavProps) {
  const [local, setLocal] = useState(defaultLayout);
  const order = layout ?? local;
  const remaining = new Map(items.map((item) => [item.id, item]));
  function take(id: string) {
    const item = remaining.get(id);
    remaining.delete(id);
    return item;
  }
  function destination(item: FolderNavItem) {
    const { id, label, href, icon, count, end, onClick, disabled } = item;
    const content = (
      <>
        {renderIcon(icon)}
        <span>{label}</span>
        {count != null && <CountBadge>{count}</CountBadge>}
        {end}
      </>
    );
    const attrs = {
      "data-tk-destination": "",
      "aria-current": id === activeId ? ("page" as const) : undefined,
      onClick: () => {
        onClick?.();
        onNavigate?.();
      },
    };
    return (
      <li key={id}>
        {href && !disabled ? (
          <a href={href} {...attrs}>
            {content}
          </a>
        ) : (
          <button type="button" disabled={disabled} {...attrs}>
            {content}
          </button>
        )}
      </li>
    );
  }
  const rows = order.map((entry, index) => {
    if (typeof entry === "string") {
      const item = take(entry);
      return item && destination(item);
    }
    const members = entry.items
      .map(take)
      .filter((item): item is FolderNavItem => !!item);
    if (!members.length) return null;
    const count = members.reduce((n, i) => n + (i.count ?? 0), 0);
    return (
      <li key={"folder:" + entry.id}>
        <button
          type="button"
          aria-expanded={!entry.collapsed}
          onClick={() => {
            const next = order.map((row, i) =>
              i === index ? { ...entry, collapsed: !entry.collapsed } : row,
            );
            if (!layout) setLocal(next);
            onLayoutChange?.(next);
          }}
        >
          {renderIcon(entry.icon ?? "folder")}
          <span>{entry.label}</span>
          {entry.collapsed && count > 0 && <CountBadge>{count}</CountBadge>}
          {renderIcon(entry.collapsed ? "chevron-right" : "chevron-down", 14)}
        </button>
        {!entry.collapsed && <ul>{members.map(destination)}</ul>}
      </li>
    );
  });
  return (
    <nav
      className={"tk-folders " + className}
      aria-label={label}
      data-density={density}
    >
      <ul>
        {rows}
        {Array.from(remaining.values(), destination)}
      </ul>
    </nav>
  );
}

function usePanelResize(
  root: React.RefObject<HTMLDivElement | null>,
  {
    label,
    defaultWidth,
    minWidth,
    maxWidth,
    storageKey,
    side,
  }: {
    label: string;
    defaultWidth: number;
    minWidth: number;
    maxWidth: number;
    storageKey?: string;
    side: "left" | "right";
  },
) {
  const sign = side === "right" ? -1 : 1;
  const drag = useRef<{ x: number; width: number } | null>(null);
  const [preferred, setPreferred] = useState(defaultWidth);
  const [space, setSpace] = useState(Infinity);
  const key = storageKey && "takt:resizable-panel:" + storageKey;
  useEffect(() => {
    let saved = 0;
    try {
      if (key) saved = Number(localStorage.getItem(key));
    } catch {
      /* Storage is optional. */
    }
    setPreferred(Number.isFinite(saved) && saved > 0 ? saved : defaultWidth);
  }, [defaultWidth, key]);
  useEffect(() => {
    const el = root.current!;
    const observer = new ResizeObserver(([entry]) =>
      setSpace(entry.contentRect.width),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const high = Math.max(1, Math.min(maxWidth, space - 256));
  const low = Math.min(high, Math.max(1, minWidth));
  const clamp = (w: number) => Math.min(high, Math.max(low, w));
  const width = clamp(preferred);

  function resize(w: number, save = true) {
    const value = clamp(w);
    setPreferred(value);
    if (save && key)
      try {
        localStorage.setItem(key, String(value));
      } catch {
        /* Keep the in-memory width. */
      }
  }

  return {
    width,
    space,
    handle: (
      <div
        className="tk-split-handle"
        role="separator"
        aria-label={label}
        aria-orientation="vertical"
        aria-valuenow={Math.round(width)}
        aria-valuemin={Math.round(low)}
        aria-valuemax={Math.round(high)}
        tabIndex={0}
        onKeyDown={(e) => {
          const sizes: Record<string, number> = {
            ArrowLeft: width - sign * 16,
            ArrowRight: width + sign * 16,
            Home: low,
            End: high,
          };
          if (Object.hasOwn(sizes, e.key)) {
            e.preventDefault();
            resize(sizes[e.key]);
          }
        }}
        onDoubleClick={() => resize(defaultWidth)}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, width };
        }}
        onPointerMove={(e) => {
          if (drag.current)
            resize(
              drag.current.width + sign * (e.clientX - drag.current.x),
              false,
            );
        }}
        onPointerUp={(e) => {
          if (drag.current)
            resize(drag.current.width + sign * (e.clientX - drag.current.x));
          drag.current = null;
        }}
        onPointerCancel={() => {
          if (drag.current) resize(drag.current.width, false);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      />
    ),
  };
}

export interface ResizablePanelProps {
  /** Main workspace. Both regions remain available when stacked on small screens. */
  children: ReactNode;
  /** Tools or details displayed beside the main area. */
  panel: ReactNode;
  /** Name for the panel and keyboard resize control. */
  label: string;
  side?: "left" | "right";
  /** Preferred width in pixels. Double-click the divider to reset. */
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  /** Stack the regions below this container width in pixels. */
  stackBelow?: number;
  /** Optional device-local preference key. */
  storageKey?: string;
  className?: string;
}
export function ResizablePanel({
  children,
  panel,
  label,
  side = "right",
  defaultWidth = 320,
  minWidth = 200,
  maxWidth = 640,
  stackBelow = 560,
  storageKey,
  className = "",
}: ResizablePanelProps) {
  const root = useRef<HTMLDivElement>(null);
  const { width, space, handle } = usePanelResize(root, {
    label,
    defaultWidth,
    minWidth,
    maxWidth,
    storageKey,
    side,
  });
  const stacked = space < Math.max(stackBelow, minWidth + 257);
  const tools = (
    <aside aria-label={label} style={{ width: stacked ? "100%" : width }}>
      {panel}
    </aside>
  );
  return (
    <div
      ref={root}
      className={"tk-split tk-resizable " + className}
      data-stacked={stacked}
    >
      {side === "left" && tools}
      {side === "left" && !stacked && handle}
      <div className="tk-split-list">{children}</div>
      {side === "right" && !stacked && handle}
      {side === "right" && tools}
    </div>
  );
}
