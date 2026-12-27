"use client";
import { useId, type CSSProperties, type ReactNode } from "react";
import { Icon, renderIcon, type IconSource } from "./Icon.js";
import { Button } from "./Button.js";
import type { TagProps } from "./Tag.js";

export interface FieldProps {
  label: ReactNode;
  htmlFor?: string;
  description?: ReactNode;
  error?: ReactNode;
  optional?: boolean;
  layout?: "stacked" | "horizontal";
  labelWidth?: string;
  className?: string;
  children: ReactNode;
}
export function Field({
  label,
  htmlFor,
  description,
  error,
  optional = false,
  layout = "stacked",
  labelWidth = "10rem",
  className = "",
  children,
}: FieldProps) {
  return (
    <div
      className={"tk-field tk-field-wrapper " + className}
      data-layout={layout}
      style={
        layout === "horizontal"
          ? ({ "--tk-field-label": labelWidth } as CSSProperties)
          : undefined
      }
    >
      <label htmlFor={htmlFor}>
        {label}
        {optional && <span>optional</span>}
      </label>
      {children}
      {error ? (
        <small role="alert">{error}</small>
      ) : (
        description && <small>{description}</small>
      )}
    </div>
  );
}
export interface FieldSetProps {
  legend: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Disable the controls in this fieldset together. */
  disabled?: boolean;
  /** Use a section layout. Two columns collapse to one below 32rem. */
  columns?: 1 | 2;
}
export function FieldSet({
  legend,
  description,
  children,
  className = "",
  disabled = false,
  columns,
}: FieldSetProps) {
  const id = useId();
  const Description = columns ? "div" : "p";
  return (
    <fieldset
      className={(columns ? "tk-form-section " : "tk-field-set ") + className}
      disabled={disabled}
      aria-describedby={description ? id : undefined}
    >
      <legend>{legend}</legend>
      {description && <Description id={id}>{description}</Description>}
      <div data-columns={columns}>{children}</div>
    </fieldset>
  );
}

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  actions?: ReactNode;
  back?: { href: string; label: string };
  align?: "start" | "center";
  size?: "md" | "lg";
  className?: string;
  as?: "h1" | "h2" | "h3";
}
export function PageHeader({
  title,
  description,
  icon,
  actions,
  back,
  align = "start",
  size = "md",
  className = "",
  as: Heading = "h1",
}: PageHeaderProps) {
  return (
    <header
      className={"tk-page-head " + className}
      data-align={align}
      data-size={size}
    >
      {back && (
        <div className="tk-back">
          <a href={back.href}>
            <Icon name="arrow-left" size={14} />
            <span>{back.label}</span>
          </a>
        </div>
      )}
      <div className="tk-page-copy">
        <Heading>
          {renderIcon(icon, 20)}
          <span>{title}</span>
        </Heading>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="tk-page-actions">{actions}</div>}
    </header>
  );
}
export interface EmptyStateProps {
  icon: IconSource;
  title: ReactNode;
  description?: ReactNode;
  action?: { label: string; onClick: () => void; icon?: IconSource };
  secondary?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}
export function EmptyState({
  icon,
  title,
  description,
  action,
  secondary,
  size = "md",
  className = "",
}: EmptyStateProps) {
  return (
    <div className={"tk-empty " + className} data-size={size}>
      {size !== "sm" && (
        <div className="tk-empty-art" aria-hidden="true">
          {size === "lg" &&
            [0, 1, 2, 3].map((key) => <Icon key={key} name="plus" size={10} />)}
          <span>{renderIcon(icon, size === "lg" ? 56 : 20)}</span>
        </div>
      )}
      <p>{title}</p>
      {description && <p>{description}</p>}
      {(action || secondary) && (
        <div className="tk-empty-actions">
          {action && (
            <Button
              size="md"
              variant="primary"
              icon={action.icon ?? "plus"}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}
          {secondary}
        </div>
      )}
    </div>
  );
}

export interface StageMeterProps {
  steps: readonly string[];
  current: number;
  hue?: TagProps["hue"];
  layout?: "bars" | "track";
  className?: string;
}
export function StageMeter({
  steps,
  current,
  hue = "blue",
  layout = "bars",
  className = "",
}: StageMeterProps) {
  const theme = {
    "--tk-stage-solid": "var(--tk-tag-" + hue + "-solid)",
    "--tk-stage-ring":
      hue === "gray" ? "var(--tk-line)" : "var(--tk-tag-" + hue + "-ring)",
  } as CSSProperties;
  return (
    <span
      aria-hidden="true"
      className={"tk-stage " + className}
      data-layout={layout}
      style={theme}
    >
      {steps.map((step, index) => (
        <span
          key={index}
          title={step}
          data-state={
            index < current ? "done" : index === current ? "current" : "next"
          }
        />
      ))}
    </span>
  );
}
