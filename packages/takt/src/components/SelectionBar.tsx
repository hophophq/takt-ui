"use client";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "./Button.js";
import { Icon } from "./Icon.js";
import { Menu } from "./Menu.js";
import { Toolbar } from "./Toolbar.js";

// A menu inside a scrolling table would be clipped by the sticky column.
// Keep the nearest Takt theme when moving it outside the scroll area.
export function ActionMenu({
  label,
  children,
  compact = false,
  disabled = false,
}: {
  label: string;
  children: ReactNode;
  compact?: boolean;
  disabled?: boolean;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [container, setContainer] = useState<HTMLElement>();
  return (
    <Menu
      onOpenChange={(open) => {
        if (open)
          setContainer(
            trigger.current?.closest<HTMLElement>(".takt") ?? undefined,
          );
      }}
    >
      <Menu.Trigger
        disabled={disabled}
        render={
          compact ? (
            <Button
              ref={trigger}
              aria-label={label}
              icon="more"
              variant="ghost"
            />
          ) : (
            <Button ref={trigger} iconRight="chevron-down">
              {label}
            </Button>
          )
        }
      />
      <Menu.Content
        container={container}
        side={compact ? "bottom" : "top"}
        align="end"
        aria-label={label}
      >
        {children}
      </Menu.Content>
    </Menu>
  );
}

export interface SelectionBarProps {
  /** Number of selected records. Zero hides the entire bar. */
  count: number;
  /** Clear the selection when the count is pressed or Escape is used. */
  onClear: () => void;
  /** Offer a larger selection, such as every matching record across pages. */
  selectAll?: { count: number; onSelect: () => void };
  /** Extra Menu.Item and Menu.Separator children under More. */
  more?: ReactNode;
  /** Text on the overflow menu trigger. */
  moreLabel?: string;
  /** Accessible name of the floating toolbar. */
  label?: string;
  /** Frequently used actions, normally Buttons. */
  children?: ReactNode;
  className?: string;
}

export function SelectionBar({
  count,
  onClear,
  selectAll,
  more,
  moreLabel = "More",
  label = "Selection",
  children,
  className = "",
}: SelectionBarProps) {
  if (count <= 0) return null;
  const offer = selectAll && selectAll.count > count;
  return (
    <div
      className={"tk-selection-bar " + className}
      onKeyDown={(e) => {
        if (
          e.key === "Escape" &&
          !e.defaultPrevented &&
          e.currentTarget.contains(e.target as Node)
        ) {
          e.preventDefault();
          e.stopPropagation();
          onClear();
        }
      }}
    >
      <Toolbar label={label} variant="floating">
        <button
          type="button"
          className="tk-selection-count"
          aria-label={"Clear selection, " + count + " selected"}
          onClick={onClear}
        >
          <span aria-live="polite" aria-atomic="true">
            {count} selected
          </span>
          <Icon name="close" size={14} />
        </button>
        {(offer || children || more) && <Toolbar.Separator />}
        {(offer || children) && (
          <div className="tk-selection-actions">
            {offer && (
              <Button variant="ghost" onClick={selectAll.onSelect}>
                Select all {selectAll.count}
              </Button>
            )}
            {children}
          </div>
        )}
        {more && <ActionMenu label={moreLabel}>{more}</ActionMenu>}
      </Toolbar>
    </div>
  );
}
