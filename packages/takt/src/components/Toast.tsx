"use client";
import * as Notice from "@radix-ui/react-toast";
import type { ReactNode } from "react";
import { Button } from "./Button.js";
import { Icon } from "./Icon.js";

export interface ToastProviderProps {
  children: ReactNode;
  duration?: number;
  label?: string;
  viewportLabel?: string;
}
function Provider({
  children,
  duration = 4000,
  label,
  viewportLabel,
}: ToastProviderProps) {
  return (
    <Notice.Provider duration={duration} label={label}>
      {children}
      <Notice.Viewport label={viewportLabel} className="tk-toast-list" />
    </Notice.Provider>
  );
}

export interface ToastProps {
  title: string;
  description?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  duration?: number;
  variant?: "info" | "success" | "danger" | "error" | "warning";
  type?: "foreground" | "background";
  closeLabel?: string;
}
export function Toast({
  title,
  description,
  variant = "info",
  closeLabel = "Dismiss notification",
  ...props
}: ToastProps) {
  const tone = variant === "error" ? "danger" : variant;
  const urgent = tone === "danger" || tone === "warning";
  return (
    <Notice.Root
      duration={urgent ? 6000 : undefined}
      {...props}
      className="tk-toast"
      data-variant={tone}
    >
      <span className="tk-toast-icon" aria-hidden="true">
        <Icon
          name={
            tone === "success"
              ? "checkmark"
              : tone === "warning"
                ? "warning"
                : tone === "danger"
                  ? "circle-alert"
                  : "info"
          }
          size={14}
        />
      </span>
      <div>
        <Notice.Title className="tk-toast-title">{title}</Notice.Title>
        {description && (
          <Notice.Description className="tk-description">
            {description}
          </Notice.Description>
        )}
      </div>
      <Notice.Close asChild>
        <Button
          variant="ghost"
          shape="square"
          size="xs"
          aria-label={closeLabel}
        >
          ×
        </Button>
      </Notice.Close>
    </Notice.Root>
  );
}
Toast.Provider = Provider;
