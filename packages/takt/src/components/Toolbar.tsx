"use client";
import type { ReactNode } from "react";
export interface ToolbarProps {
  label: string;
  variant?: "plain" | "floating";
  className?: string;
  children: ReactNode;
}

export function Toolbar({
  label,
  variant = "plain",
  children,
  className = "",
}: ToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      className={"tk-toolbar " + className}
      data-variant={variant}
      onKeyDown={(event) => {
        if (
          event.defaultPrevented ||
          !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
        )
          return;
        const target = event.target as HTMLElement;
        if (target.closest("input,textarea,select,[contenteditable=true]"))
          return;
        const controls = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            "button,input,select,[href],[tabindex]",
          ),
        ).filter(
          (el) =>
            !el.matches(':disabled,[aria-disabled=true],[tabindex="-1"]') &&
            el.getClientRects().length &&
            el.closest("[role=toolbar]") === event.currentTarget,
        );
        const index = controls.indexOf(target);
        if (index < 0) return;
        event.preventDefault();
        const n = controls.length;
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? n - 1
              : (index + n + (event.key === "ArrowRight" ? 1 : -1)) % n;
        controls[next].focus();
      }}
    >
      {children}
    </div>
  );
}
export interface ToolbarSeparatorProps {
  className?: string;
}
function Separator({ className = "" }: ToolbarSeparatorProps) {
  return (
    <span
      role="separator"
      aria-orientation="vertical"
      className={"tk-toolbar-separator " + className}
    />
  );
}
Toolbar.Separator = Separator;

export { Separator as ToolbarSeparator };
