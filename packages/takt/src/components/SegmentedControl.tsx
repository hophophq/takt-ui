"use client";
import type { ReactNode } from "react";
import { renderIcon, type IconSource } from "./Icon.js";
import { Tooltip } from "./Overlays.js";
export interface SegmentedItem<V extends string = string> {
  value: V;
  label?: ReactNode;
  icon?: IconSource;
  ariaLabel?: string;
}
export interface SegmentedControlProps<V extends string = string> {
  value: V;
  onChange: (value: V) => void;
  items: readonly SegmentedItem<V>[];
  "aria-label": string;
  size?: "sm" | "lg";
  className?: string;
}
export function SegmentedControl<V extends string>({
  value,
  onChange,
  items,
  "aria-label": name,
  size = "sm",
  className = "",
}: SegmentedControlProps<V>) {
  const active = items.findIndex((i) => i.value === value);
  return (
    <div
      role="radiogroup"
      aria-label={name}
      data-size={size}
      className={"tk-segmented " + className}
    >
      {items.map(({ label, icon, value: key, ariaLabel }, index) => {
        const iconOnly = label == null;
        const button = (
          <button
            key={key}
            role="radio"
            type="button"
            aria-checked={active === index}
            aria-label={iconOnly ? ariaLabel : undefined}
            tabIndex={index === Math.max(0, active) ? 0 : -1}
            onClick={() => onChange(key)}
            onKeyDown={(event) => {
              const forward =
                event.key === "ArrowRight" || event.key === "ArrowDown";
              if (
                !forward &&
                event.key !== "ArrowLeft" &&
                event.key !== "ArrowUp"
              )
                return;
              event.preventDefault();
              const next =
                (index + items.length + (forward ? 1 : -1)) % items.length;
              event.currentTarget
                .closest('[role="radiogroup"]')
                ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
                [next]?.focus();
              onChange(items[next].value);
            }}
          >
            {renderIcon(icon)}
            {!iconOnly && <span>{label}</span>}
          </button>
        );
        return iconOnly && ariaLabel ? (
          <Tooltip key={key} content={ariaLabel}>
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </div>
  );
}
