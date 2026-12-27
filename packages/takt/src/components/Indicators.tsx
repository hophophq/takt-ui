import type { ComponentPropsWithRef, ReactNode } from "react";
import type { TagProps } from "./Tag.js";

export interface CountBadgeProps extends ComponentPropsWithRef<"span"> {
  tone?: "neutral" | "accent";
  children: ReactNode;
}
export function CountBadge({
  tone = "neutral",
  className = "",
  ...props
}: CountBadgeProps) {
  return (
    <span {...props} className={`tk-count ${className}`} data-tone={tone} />
  );
}
export interface StatusDotProps {
  hue: NonNullable<TagProps["hue"]>;
  className?: string;
}
export function StatusDot({ hue, className = "" }: StatusDotProps) {
  return (
    <span
      aria-hidden="true"
      className={`tk-dot tk-status-dot ${className}`}
      style={{ backgroundColor: "var(--tk-tag-" + hue + "-solid)" }}
    />
  );
}
// The host chooses the state vocabulary and actions.
export function StatusLine({
  busy,
  hue,
  size,
  children,
}: {
  busy: boolean;
  hue: StatusDotProps["hue"];
  size?: SpinnerProps["size"];
  children: ReactNode;
}) {
  return (
    <div className="tk-lineup" role="status">
      {busy ? <Spinner size={size} /> : <StatusDot hue={hue} />}
      {children}
    </div>
  );
}

export interface KbdProps extends ComponentPropsWithRef<"kbd"> {
  children: ReactNode;
  size?: "sm" | "md";
  tone?: "default" | "inverted";
}
export function Kbd({
  size = "md",
  tone = "default",
  className = "",
  ...props
}: KbdProps) {
  return (
    <kbd
      {...props}
      className={`tk-kbd ${className}`}
      data-size={size}
      data-tone={tone}
    />
  );
}
export interface ShortcutProps extends Omit<KbdProps, "children"> {
  keys: string | readonly string[];
}
export function Shortcut({
  keys,
  size = "sm",
  tone,
  className = "",
  ...props
}: ShortcutProps) {
  const list = typeof keys === "string" ? [keys] : keys;
  return (
    <span {...props} className={`tk-shortcut ${className}`}>
      {list.map((key, i) => (
        <Kbd key={i} size={size} tone={tone}>
          {key}
        </Kbd>
      ))}
    </span>
  );
}
export interface SpinnerProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "ring" | "dots";
  label?: string;
  className?: string;
}
export function Spinner({
  size = "md",
  variant = "ring",
  label,
  className = "",
}: SpinnerProps) {
  const pixels = { xs: 12, sm: 14, md: 16, lg: 20, xl: 32 }[size];
  const dots = variant === "dots";
  return (
    <svg
      className={`tk-spinner ${className}`}
      data-variant={variant}
      width={pixels}
      height={pixels}
      viewBox="0 0 24 24"
      fill={dots ? "currentColor" : "none"}
      stroke={dots ? "none" : "currentColor"}
      strokeWidth="2.5"
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={!label || undefined}
    >
      {dots ? (
        <>
          <circle cx="3" cy="12" r="3" opacity=".45" />
          <circle cx="12" cy="12" r="3" opacity=".7" />
          <circle cx="21" cy="12" r="3" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" opacity=".18" />
          <circle
            cx="12"
            cy="12"
            r="9"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="30 100"
          />
        </>
      )}
    </svg>
  );
}
export interface ProgressProps {
  label?: string;
  value?: number;
  max?: number;
  tone?: "accent" | "soft" | "success" | "warning" | "danger" | "ink";
  segments?: readonly ProgressSegment[];
  indeterminate?: boolean;
  valueText?: string;
  className?: string;
}
export interface ProgressSegment {
  value: number;
  tone?: ProgressProps["tone"];
  label?: string;
}
export function Progress({
  label,
  value = 0,
  max = 100,
  tone = "accent",
  segments,
  indeterminate = false,
  valueText,
  className = "",
}: ProgressProps) {
  const limit = max > 0 && Number.isFinite(max) ? max : 100;
  const parts = (segments ?? [{ value, tone }]).map((p) => ({
    ...p,
    value: Number.isFinite(p.value) ? Math.max(p.value, 0) : 0,
  }));
  const sum = parts.reduce((n, p) => n + p.value, 0);
  const total = Math.max(limit, sum);
  let remaining = limit;
  const pieces = parts.flatMap((p) => {
    const inside = Math.min(p.value, remaining);
    remaining -= inside;
    return [
      { value: inside, tone: p.tone ?? tone, label: p.label },
      { value: p.value - inside, tone: "danger", label: p.label },
    ].filter((p) => p.value > 0);
  });
  return (
    <div
      className={`tk-progress ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuetext={
        valueText ??
        (!indeterminate && sum > limit ? sum + " of " + limit : undefined)
      }
      aria-valuenow={indeterminate ? undefined : Math.min(sum, limit)}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : limit}
      data-busy={indeterminate || undefined}
    >
      {indeterminate ? (
        <span data-tone={tone} />
      ) : (
        <>
          {pieces.map((p, i) => (
            <span
              key={i}
              title={p.label}
              data-tone={p.tone}
              style={{ width: (p.value / total) * 100 + "%" }}
            />
          ))}
          {sum > limit && (
            <i
              aria-hidden="true"
              style={{ left: (limit / total) * 100 + "%" }}
            />
          )}
        </>
      )}
    </div>
  );
}
