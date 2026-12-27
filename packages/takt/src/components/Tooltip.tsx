"use client";
import type { ReactNode, ReactElement } from "react";
import * as Tip from "@radix-ui/react-tooltip";
export interface Visibility {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export interface Position {
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  container?: HTMLElement;
}

export interface TooltipProps extends Visibility, Position {
  children: ReactElement;
  content: ReactNode;
  delayDuration?: number;
}

export function Tooltip({
  children,
  content,
  delayDuration = 350,
  side = "top",
  align = "center",
  sideOffset = 6,
  container,
  ...props
}: TooltipProps) {
  const label = (
    <Tip.Content
      className="tk-tooltip"
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={8}
    >
      {content}
    </Tip.Content>
  );
  return (
    <Tip.Provider delayDuration={delayDuration}>
      <Tip.Root {...props}>
        <Tip.Trigger asChild>{children}</Tip.Trigger>
        {container ? (
          <Tip.Portal container={container}>{label}</Tip.Portal>
        ) : (
          label
        )}
      </Tip.Root>
    </Tip.Provider>
  );
}
