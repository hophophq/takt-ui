"use client";
import { renderIcon, type IconSource } from "./Icon.js";
import { CountBadge } from "./Indicators.js";
import * as Navigation from "@radix-ui/react-tabs";
import type { ComponentPropsWithRef, ReactNode } from "react";

export interface TabsProps extends Omit<
  ComponentPropsWithRef<typeof Navigation.Root>,
  "asChild" | "orientation"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: "underline" | "pills" | "contained";
  /** Use Up and Down instead of Left and Right for vertical navigation. */
  orientation?: "horizontal" | "vertical";
  activationMode?: "automatic" | "manual";
  children: ReactNode;
}
export function Tabs({
  variant = "underline",
  orientation = "horizontal",
  className = "",
  ...props
}: TabsProps) {
  return (
    <Navigation.Root
      data-variant={variant}
      orientation={orientation}
      {...props}
      className={`tk-tabs ${className}`}
    />
  );
}
export interface TabsListProps extends Omit<
  ComponentPropsWithRef<typeof Navigation.List>,
  "asChild"
> {
  "aria-label": string;
  children: ReactNode;
}
function List({ className = "", ...props }: TabsListProps) {
  return <Navigation.List {...props} className={`tk-tablist ${className}`} />;
}
export interface TabsTriggerProps extends Omit<
  ComponentPropsWithRef<typeof Navigation.Trigger>,
  "asChild"
> {
  value: string;
  disabled?: boolean;
  icon?: IconSource;
  /** Optional badge, including zero. */
  count?: number | string;
  children: ReactNode;
}
function Trigger({
  className = "",
  icon,
  count,
  children,
  ...props
}: TabsTriggerProps) {
  return (
    <Navigation.Trigger {...props} className={`tk-tab ${className}`}>
      {renderIcon(icon, 15)}
      {children}
      {count != null && <CountBadge>{count}</CountBadge>}
    </Navigation.Trigger>
  );
}
export interface TabsContentProps extends Omit<
  ComponentPropsWithRef<typeof Navigation.Content>,
  "asChild" | "forceMount"
> {
  value: string;
  children: ReactNode;
}
function Content({ className = "", ...props }: TabsContentProps) {
  return (
    <Navigation.Content {...props} className={`tk-tabpanel ${className}`} />
  );
}
Tabs.List = List;
Tabs.Trigger = Trigger;
Tabs.Content = Content;
