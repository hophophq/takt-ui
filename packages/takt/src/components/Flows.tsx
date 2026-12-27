"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "./Button.js";
import { renderIcon, type IconSource } from "./Icon.js";
import { Spinner } from "./Indicators.js";

export interface FlowLayoutProps {
  /** Brand mark at the start of the header. */
  logo?: ReactNode;
  /** Stepper or position in the flow. */
  progress?: ReactNode;
  /** Supporting content hidden in narrow containers. */
  aside?: ReactNode;
  /** Place supporting content before or after the form. */
  asidePlacement?: "start" | "end";
  /** Choose an 18rem rail or a larger illustration panel. */
  asideSize?: "sm" | "lg";
  footer?: ReactNode;
  /** Limit the form to 25, 35, 45 or 72 rem. */
  width?: "sm" | "md" | "lg" | "xl";
  /** Use the available content height instead of filling the viewport. */
  embedded?: boolean;
  children: ReactNode;
  className?: string;
}
export function FlowLayout({
  logo,
  progress,
  aside,
  asidePlacement = "end",
  asideSize = "lg",
  footer,
  width = "md",
  embedded = false,
  children,
  className = "",
}: FlowLayoutProps) {
  const side = aside && <aside data-size={asideSize}>{aside}</aside>;
  return (
    <div className={"tk-flow " + className} data-embedded={embedded}>
      {asidePlacement === "start" && side}
      <div className="tk-flow-column" data-width={width}>
        {(logo || progress) && (
          <header>
            <div>{logo}</div>
            {progress}
          </header>
        )}
        <div className="tk-flow-content">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
      {asidePlacement === "end" && side}
    </div>
  );
}

export interface FlowHeaderProps {
  icon?: IconSource;
  /** Replaces the icon in the tile above the heading. */
  media?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}
export function FlowHeader({
  icon,
  media,
  title,
  description,
  className = "",
}: FlowHeaderProps) {
  return (
    <div className={"tk-flow-head " + className}>
      {(media || icon) && (
        <div className="tk-flow-tile">{media ?? renderIcon(icon, 20)}</div>
      )}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

export interface FlowActionsProps {
  /** Show a back button that returns to the previous step. */
  onBack?: () => void;
  /** Text for the back button. */
  backLabel?: string;
  /** Secondary action before the primary controls. */
  start?: ReactNode;
  /** Stretch the forward actions across the row at all sizes. */
  fill?: boolean;
  children?: ReactNode;
  className?: string;
}
export function FlowActions({
  onBack,
  backLabel = "Back",
  start,
  fill = false,
  children,
  className = "",
}: FlowActionsProps) {
  return (
    <div className={"tk-flow-actions " + className} data-fill={fill}>
      {onBack && (
        <Button variant="ghost" size="lg" icon="arrow-left" onClick={onBack}>
          {backLabel}
        </Button>
      )}
      {start}
      <div>{children}</div>
    </div>
  );
}

export type WorkingStatus = "working" | "done" | "failed";
export interface WorkingStateProps {
  title: ReactNode;
  /** The host decides when the operation succeeds or fails. */
  status?: WorkingStatus;
  /** Progress messages shown in order while waiting. */
  steps?: readonly string[];
  /** Milliseconds per progress message. */
  interval?: number;
  /** Static detail, including error or success feedback. */
  message?: ReactNode;
  action?: ReactNode;
  icon?: IconSource;
  /** Replaces the busy icon with a custom mark. */
  media?: ReactNode;
  className?: string;
}
export function WorkingState({
  title,
  status = "working",
  steps,
  interval = 2400,
  message,
  action,
  icon,
  media,
  className = "",
}: WorkingStateProps) {
  const [step, setStep] = useState(0);
  const count = steps?.length ?? 0;
  useEffect(() => {
    setStep(0);
    if (status !== "working" || count < 2) return;
    let next = 0;
    const timer = setInterval(
      () => {
        setStep(++next);
        if (next >= count - 1) clearInterval(timer);
      },
      Math.max(1, interval),
    );
    return () => clearInterval(timer);
  }, [count, status, interval]);
  const detail = status === "working" ? (steps?.[step] ?? message) : message;
  return (
    <div className={"tk-working " + className} data-status={status}>
      <div className="tk-flow-tile">
        {status === "working"
          ? (media ?? renderIcon(icon, 22) ?? <Spinner />)
          : renderIcon(status === "done" ? "circle-check" : "circle-alert", 24)}
      </div>
      <div role={status === "failed" ? "alert" : "status"}>
        <strong>{title}</strong>
        {detail && <div>{detail}</div>}
      </div>
      {action}
    </div>
  );
}
