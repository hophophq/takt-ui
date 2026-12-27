"use client";
import * as Primitive from "@radix-ui/react-dropdown-menu";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { Button } from "./Button.js";

export interface MenuProps {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}

export function Menu(props: MenuProps) {
  return <Primitive.Root {...props} />;
}

export interface MenuTriggerProps {
  render?: ReactElement;
  children?: ReactNode;
  disabled?: boolean;
}

function Trigger({ render, children, disabled }: MenuTriggerProps) {
  return (
    <Primitive.Trigger asChild disabled={disabled}>
      {render ?? <Button variant="secondary">{children}</Button>}
    </Primitive.Trigger>
  );
}

export interface MenuContentProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Content>,
  "asChild"
> {
  align?: "start" | "center" | "end";
  sideOffset?: number;
  container?: HTMLElement;
}

function Content({
  align = "start",
  sideOffset = 5,
  container,
  className = "",
  ...props
}: MenuContentProps) {
  // Inline content inherits the nearest Takt theme. A scoped portal can escape clipping.
  const content = (
    <Primitive.Content
      align={align}
      sideOffset={sideOffset}
      collisionPadding={8}
      {...props}
      className={`tk-menu ${className}`}
    />
  );
  return container ? (
    <Primitive.Portal container={container}>{content}</Primitive.Portal>
  ) : (
    content
  );
}

export interface MenuItemProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Item>,
  "asChild"
> {
  variant?: "default" | "danger";
  icon?: ReactNode;
  disabled?: boolean;
  onSelect?: (event: Event) => void;
}

function Item({
  variant = "default",
  icon,
  children,
  className = "",
  ...props
}: MenuItemProps) {
  return (
    <Primitive.Item
      {...props}
      className={`tk-item ${className}`}
      data-variant={variant}
    >
      {icon && (
        <span aria-hidden="true" className="tk-icon">
          {icon}
        </span>
      )}
      {children}
    </Primitive.Item>
  );
}

function Separator() {
  return <Primitive.Separator className="tk-separator" />;
}

Menu.Trigger = Trigger;
Menu.Content = Content;
Menu.Item = Item;
Menu.Separator = Separator;

export { Item as MenuItem, Separator as MenuSeparator };
