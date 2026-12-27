"use client";
import type { ReactNode } from "react";
import { Icon, renderIcon, type IconSource } from "./Icon.js";
const icons = {
  neutral: "info",
  info: "info",
  success: "checkmark",
  warning: "warning",
  danger: "circle-alert",
  ai: "sparkles",
} satisfies Record<string, IconSource>;
export type CalloutTone = keyof typeof icons;
export interface CalloutProps {
  tone?: CalloutTone;
  title?: ReactNode;
  children?: ReactNode;
  icon?: IconSource | null;
  action?: ReactNode;
  summary?: ReactNode;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onOpen?: () => void;
  className?: string;
}
export function Callout({
  tone = "info",
  title,
  children,
  icon = icons[tone],
  action,
  summary,
  expanded = false,
  onExpandedChange,
  onOpen,
  className = "",
}: CalloutProps) {
  const badge = icon && (
    <span className="tk-callout-icon">{renderIcon(icon, 14)}</span>
  );
  const line = summary ?? (typeof children === "string" ? children : null);
  const open = !onOpen && expanded;

  return (
    <div
      className={"tk-callout " + className}
      data-tone={tone}
      role={tone === "danger" ? "alert" : undefined}
    >
      {onExpandedChange || onOpen ? (
        <>
          <button
            type="button"
            aria-expanded={onOpen ? undefined : expanded}
            aria-haspopup={onOpen ? "dialog" : undefined}
            onClick={() => (onOpen ? onOpen() : onExpandedChange?.(!open))}
          >
            {badge}
            <span className="tk-callout-copy">
              {title && <strong>{title}</strong>}
              {!open && line && <span>{line}</span>}
            </span>
            <Icon name={onOpen ? "chevron-right" : "chevron-down"} />
          </button>
          {open && (children || action) && (
            <div className="tk-callout-body">
              {children}
              {action && <div className="tk-callout-actions">{action}</div>}
            </div>
          )}
        </>
      ) : (
        <div className="tk-callout-row">
          {badge}
          <div className="tk-callout-copy">
            {title && <strong>{title}</strong>}
            {children && <div>{children}</div>}
          </div>
          {action}
        </div>
      )}
    </div>
  );
}
