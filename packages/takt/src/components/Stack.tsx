import type { HTMLAttributes, ReactNode } from "react";

export type StackGap = "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface StackProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  as?:
    | "div"
    | "section"
    | "header"
    | "footer"
    | "nav"
    | "aside"
    | "article"
    | "ul"
    | "ol";
  direction?: "row" | "column";
  gap?: StackGap;
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
}

export function Stack({
  as: Element = "div",
  direction = "column",
  gap = "lg",
  align = direction === "row" ? "center" : "stretch",
  justify = "start",
  wrap,
  className = "",
  ...props
}: StackProps) {
  return (
    <Element
      {...props}
      className={`tk-stack ${className}`.trim()}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={(direction === "row" && wrap) || undefined}
    />
  );
}
