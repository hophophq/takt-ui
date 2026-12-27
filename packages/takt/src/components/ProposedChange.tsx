"use client";
import { useId, type ReactNode } from "react";
import { Button } from "./Button.js";
import { Tag } from "./Tag.js";
import { renderIcon, type IconSource } from "./Icon.js";
export interface ProposedChangeField {
  label: string;
  value: ReactNode;
  before?: ReactNode;
}
export interface ProposedChangeProps {
  title: ReactNode;
  icon?: IconSource;
  target?: { label: string; href?: string; icon?: IconSource };
  fields?: readonly ProposedChangeField[];
  status?: "open" | "applying" | "applied" | "dismissed" | "failed" | "expired";
  error?: ReactNode;
  editing?: boolean;
  applyLabel?: string;
  onApply?: () => void;
  onDismiss?: () => void;
  onEdit?: () => void;
  result?: { href: string; label?: string };
  size?: "md" | "lg";
  children?: ReactNode;
  className?: string;
}
export function ProposedChange({
  title,
  icon,
  target,
  fields,
  status = "open",
  error,
  editing,
  applyLabel = "Apply",
  onApply,
  onEdit,
  onDismiss,
  result,
  size = "md",
  children,
  className = "",
}: ProposedChangeProps) {
  const id = useId();
  const pending = status === "applying";
  const review = status === "open" || pending || status === "failed";
  const buttonSize = size === "lg" ? "lg" : "sm";
  return (
    <section
      className={`tk-proposal ${className}`}
      aria-labelledby={id}
      data-size={size}
      data-status={status}
      aria-busy={pending || undefined}
    >
      <div className="tk-proposal-head">
        <span aria-hidden="true" className="tk-proposal-icon">
          {renderIcon(icon ?? "sparkles")}
        </span>
        <div>
          <div id={id}>{title}</div>
          {target && (
            <div className="tk-target">
              {renderIcon(target.icon)}
              {target.href ? (
                <a href={target.href}>{target.label}</a>
              ) : (
                target.label
              )}
            </div>
          )}
        </div>
        {!review && (
          <Tag hue={status === "applied" ? "green" : "gray"}>
            {status === "applied"
              ? "Applied"
              : status === "expired"
                ? "Expired"
                : "Dismissed"}
          </Tag>
        )}
      </div>
      <div className="tk-proposal-body">
        {editing || !fields ? (
          children
        ) : (
          <dl>
            {fields.map(({ label, before, value }, i) => (
              <div key={i}>
                <dt>{label}</dt>
                <dd>
                  {before != null && (
                    <>
                      <del>{before}</del> →{" "}
                    </>
                  )}
                  <ins>{value}</ins>
                </dd>
              </div>
            ))}
          </dl>
        )}
        {status === "failed" && (
          <div role="alert">{error ?? "Could not save this change."}</div>
        )}
      </div>
      {review && (onApply || onDismiss || onEdit) && (
        <div className="tk-proposal-actions">
          {onApply && (
            <Button
              variant="primary"
              loading={pending}
              size={buttonSize}
              onClick={onApply}
              icon="checkmark"
            >
              {applyLabel}
            </Button>
          )}
          {onEdit && !editing && (
            <Button disabled={pending} size={buttonSize} onClick={onEdit}>
              Edit
            </Button>
          )}
          {onDismiss && (
            <Button
              variant="ghost"
              disabled={pending}
              size={buttonSize}
              onClick={onDismiss}
            >
              Dismiss
            </Button>
          )}
        </div>
      )}
      {status === "applied" && result && (
        <div className="tk-proposal-actions">
          <a href={result.href}>{result.label ?? "Open"}</a>
        </div>
      )}
    </section>
  );
}
