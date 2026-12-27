"use client";
import { isValidElement, useId } from "react";
import { isIconName, renderIcon, type IconSource } from "./Icon.js";
import { Tooltip } from "./Tooltip.js";
import { Shortcut, Spinner } from "./Indicators.js";
import type { ComponentPropsWithRef, ReactNode } from "react";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "destructive"
    | "danger"
    | "danger-ghost"
    | "dashed";
  size?: "xs" | "sm" | "base" | "md" | "lg";
  shape?: "default" | "square" | "circle";
  /** A HopHop icon's name, a component for another mark, or a node. */
  icon?: ReactNode | IconSource;
  iconRight?: ReactNode | IconSource;
  shortcut?: string | readonly string[];
  collapsible?: boolean | "phone" | "narrow";
  disabledReason?: ReactNode;
  loading?: boolean;
}

function glyph(icon: ReactNode | IconSource) {
  if (!icon) return null;
  if (
    isIconName(icon) ||
    typeof icon === "function" ||
    (typeof icon === "object" && !isValidElement(icon) && "render" in icon)
  )
    return renderIcon(icon as IconSource);
  return icon as ReactNode;
}

export function Button({
  variant = "secondary",
  size = "sm",
  shape = "default",
  type = "button",
  loading = false,
  disabled,
  icon,
  iconRight,
  shortcut,
  collapsible = false,
  disabledReason,
  onClick,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const reasonId = useId();
  const explained = Boolean(disabled && !loading && disabledReason);
  const collapse =
    icon && children != null && collapsible ? collapsible : undefined;
  const button = (
    <button
      type={explained ? "button" : type}
      disabled={loading || (disabled && !explained)}
      aria-disabled={explained || undefined}
      data-collapse={collapse || undefined}
      onClick={
        explained
          ? (event) => {
              event.preventDefault();
              event.stopPropagation();
            }
          : onClick
      }
      aria-busy={loading || undefined}
      {...props}
      aria-describedby={
        explained
          ? [props["aria-describedby"], reasonId].filter(Boolean).join(" ")
          : props["aria-describedby"]
      }
      className={`tk-button ${className}`}
      data-variant={variant === "destructive" ? "danger" : variant}
      data-size={size === "base" ? "md" : size}
      data-shape={
        shape === "default" && icon && children == null ? "square" : shape
      }
    >
      {loading ? (
        <Spinner size={size === "xs" ? "sm" : "md"} />
      ) : (
        icon && (
          <span className="tk-icon" aria-hidden="true">
            {glyph(icon)}
          </span>
        )
      )}
      {collapse ? (
        <span className="tk-button-label">{children}</span>
      ) : (
        children
      )}
      {iconRight && !loading && (
        <span className="tk-icon" aria-hidden>
          {glyph(iconRight)}
        </span>
      )}
      {shortcut && (
        <Shortcut
          keys={shortcut}
          tone={
            variant === "primary" || variant === "danger"
              ? "inverted"
              : "default"
          }
        />
      )}
    </button>
  );
  return explained ? (
    <>
      <Tooltip content={disabledReason}>{button}</Tooltip>
      <span hidden id={reasonId}>
        {disabledReason}
      </span>
    </>
  ) : collapse ? (
    <Tooltip content={children}>{button}</Tooltip>
  ) : (
    button
  );
}

export interface ButtonGroupProps extends ComponentPropsWithRef<"div"> {
  label?: string;
  variant?: "primary" | "secondary";
  children: ReactNode;
}

export function ButtonGroup({
  label,
  variant,
  className = "",
  ...props
}: ButtonGroupProps) {
  return (
    <div
      aria-label={label}
      data-variant={variant}
      {...props}
      role="group"
      className={`tk-button-group ${className}`}
    />
  );
}
