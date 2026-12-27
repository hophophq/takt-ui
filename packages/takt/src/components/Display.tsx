import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";

export interface DividerProps extends Omit<
  ComponentPropsWithRef<"div">,
  "role" | "children"
> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
  label?: ReactNode;
}
export function Divider({
  orientation = "horizontal",
  label,
  decorative = label == null,
  className = "",
  ...props
}: DividerProps) {
  return (
    <div
      aria-label={!decorative && typeof label === "string" ? label : undefined}
      {...props}
      data-labelled={label != null || undefined}
      className={`tk-separator-line ${className}`}
      data-orientation={orientation}
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
    >
      {label}
    </div>
  );
}

export interface SkeletonProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children"
> {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  shape?: "line" | "block" | "circle";
  animated?: boolean;
}
export function Skeleton({
  width,
  height,
  shape = "line",
  animated = true,
  className = "",
  style,
  ...props
}: SkeletonProps) {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={`tk-skeleton ${className}`}
      data-shape={shape}
      data-animated={animated}
      style={{
        width: width ?? (shape === "circle" ? (height ?? 36) : "100%"),
        height:
          height ?? (shape === "circle" ? "auto" : shape === "block" ? 84 : 12),
        ...style,
      }}
    />
  );
}
