"use client";
import type { ReactNode, ReactElement, ComponentPropsWithRef } from "react";
import * as Modal from "@radix-ui/react-dialog";
import * as Floating from "@radix-ui/react-popover";
import type { Visibility, Position } from "./Tooltip.js";
export { Tooltip, type TooltipProps } from "./Tooltip.js";
import { Button } from "./Button.js";

export interface DialogProps extends Visibility {
  children: ReactNode;
}
export function Dialog(props: DialogProps) {
  return <Modal.Root {...props} />;
}

export interface DialogTriggerProps {
  render: ReactElement;
}
function DialogTrigger({ render }: DialogTriggerProps) {
  return <Modal.Trigger asChild>{render}</Modal.Trigger>;
}
export interface DialogCloseProps {
  children: ReactElement;
}
function DialogClose({ children }: DialogCloseProps) {
  return <Modal.Close asChild>{children}</Modal.Close>;
}

export interface DialogContentProps extends Omit<
  ComponentPropsWithRef<typeof Modal.Content>,
  "asChild" | "title" | "forceMount"
> {
  title: string;
  description?: string;
  closeLabel?: string;
  container?: HTMLElement;
  children: ReactNode;
}
function DialogContent({
  title,
  description,
  closeLabel = "Close dialog",
  container,
  className = "",
  children,
  ...props
}: DialogContentProps) {
  const overlay = <Modal.Overlay className="tk-backdrop" />;
  const panel = (
    <Modal.Content
      {...(!description && { "aria-describedby": undefined })}
      {...props}
      className={`tk-dialog ${className}`}
    >
      <Modal.Title className="tk-dialog-title">{title}</Modal.Title>
      {description && (
        <Modal.Description className="tk-description">
          {description}
        </Modal.Description>
      )}
      <div className="tk-dialog-body">{children}</div>
      <Modal.Close asChild>
        <Button
          variant="ghost"
          size="sm"
          shape="square"
          className="tk-dismiss"
          aria-label={closeLabel}
        >
          ×
        </Button>
      </Modal.Close>
    </Modal.Content>
  );
  return container ? (
    <Modal.Portal container={container}>
      {overlay}
      {panel}
    </Modal.Portal>
  ) : (
    <>
      {overlay}
      {panel}
    </>
  );
}
Dialog.Trigger = DialogTrigger;
Dialog.Content = DialogContent;
Dialog.Close = DialogClose;

export interface PopoverProps extends Visibility {
  children: ReactNode;
}
export function Popover(props: PopoverProps) {
  return <Floating.Root {...props} />;
}
export interface PopoverTriggerProps {
  render: ReactElement;
}
function PopoverTrigger({ render }: PopoverTriggerProps) {
  return <Floating.Trigger asChild>{render}</Floating.Trigger>;
}
export interface PopoverCloseProps {
  children: ReactElement;
}
function PopoverClose({ children }: PopoverCloseProps) {
  return <Floating.Close asChild>{children}</Floating.Close>;
}

export interface PopoverContentProps
  extends
    Position,
    Omit<
      ComponentPropsWithRef<typeof Floating.Content>,
      keyof Position | "asChild" | "forceMount"
    > {
  "aria-label": string;
  children: ReactNode;
}
function PopoverContent({
  container,
  className = "",
  sideOffset = 6,
  ...props
}: PopoverContentProps) {
  const panel = (
    <Floating.Content
      sideOffset={sideOffset}
      collisionPadding={8}
      {...props}
      className={`tk-popover ${className}`}
    />
  );
  return container ? (
    <Floating.Portal container={container}>{panel}</Floating.Portal>
  ) : (
    panel
  );
}
Popover.Trigger = PopoverTrigger;
Popover.Content = PopoverContent;
Popover.Close = PopoverClose;
