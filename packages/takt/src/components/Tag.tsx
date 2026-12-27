import type { ComponentPropsWithRef } from "react";

export interface TagProps extends ComponentPropsWithRef<"span"> {
  variant?: "neutral" | "info" | "success" | "warning" | "danger";
  dot?: boolean;
  size?: "sm" | "md";
  hue?:
    | "gray"
    | "red"
    | "orange"
    | "amber"
    | "yellow"
    | "lime"
    | "green"
    | "cyan"
    | "blue"
    | "purple"
    | "fuchsia"
    | "pink";
}

export function Tag({
  variant = "neutral",
  dot = false,
  size = "sm",
  hue,
  style,
  className = "",
  children,
  ...props
}: TagProps) {
  const color =
    hue ??
    {
      neutral: "gray",
      info: "blue",
      success: "green",
      warning: "amber",
      danger: "red",
    }[variant];
  const token = (part: string) => "var(--tk-tag-" + color + "-" + part + ")";
  return (
    <span
      {...props}
      className={`tk-badge ${className}`}
      data-size={size}
      style={{
        color: token("fg"),
        backgroundColor: token("bg"),
        boxShadow: "inset 0 0 0 1px " + token("ring"),
        ...style,
      }}
    >
      {dot && (
        <span
          className="tk-dot"
          style={{ backgroundColor: token("solid") }}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
