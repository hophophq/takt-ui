"use client";
import type { ReactNode } from "react";
import {
  FieldSet,
  type FieldSetProps,
  PageHeader,
  type PageHeaderProps,
} from "./Structure.js";
import { renderIcon, type IconSource } from "./Icon.js";
import { CountBadge } from "./Indicators.js";

export interface RecordHeaderProps extends Omit<
  PageHeaderProps,
  "align" | "description"
> {
  /** Short public identifier, such as WO-1048. */
  identifier?: ReactNode;
  /** Usually a Tag with the current workflow stage. */
  status?: ReactNode;
  /** Secondary facts such as a customer link and site address. */
  metadata?: ReactNode;
}
export function RecordHeader({
  title,
  identifier,
  status,
  metadata,
  actions,
  icon,
  back,
  as = "h1",
  size = "md",
  className = "",
}: RecordHeaderProps) {
  return (
    <PageHeader
      className={"tk-record-head " + className}
      as={as}
      size={size}
      icon={icon}
      back={back}
      actions={actions}
      title={
        <span className="tk-record-identity">
          <span>{title}</span>
          {status}
        </span>
      }
      description={
        identifier != null || metadata != null ? (
          <span className="tk-record-meta">
            {identifier != null && <span>{identifier}</span>}
            {metadata != null && <span>{metadata}</span>}
          </span>
        ) : undefined
      }
    />
  );
}

export interface FormSectionProps extends Omit<FieldSetProps, "legend"> {
  title: ReactNode;
}
export function FormSection({
  title,
  columns = 1,
  disabled = false,
  ...props
}: FormSectionProps) {
  return (
    <FieldSet {...props} legend={title} columns={columns} disabled={disabled} />
  );
}

export interface ActionBarProps {
  /** Save, cancel or other actions for this screen. */
  children: ReactNode;
  /** Context such as unsaved changes or a validation error. */
  message?: ReactNode;
  label?: string;
  sticky?: boolean;
  className?: string;
}
export function ActionBar({
  children,
  message,
  label = "Page actions",
  sticky = true,
  className = "",
}: ActionBarProps) {
  return (
    <div
      className={"tk-action-bar " + className}
      role="group"
      aria-label={label}
      data-sticky={sticky}
    >
      {message != null && <div role="status">{message}</div>}
      <div>{children}</div>
    </div>
  );
}

export interface MobileNavItem {
  id: string;
  label: string;
  icon: IconSource;
  count?: number;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}
export interface MobileNavProps {
  /** Three to five primary destinations. Supply an href or onClick for each. */
  items: readonly MobileNavItem[];
  /** ID of the current route. */
  activeId: string;
  label?: string;
  sticky?: boolean;
  className?: string;
}
export function MobileNav({
  items,
  activeId,
  label = "Main navigation",
  sticky = true,
  className = "",
}: MobileNavProps) {
  return (
    <nav
      className={"tk-mobile-nav " + className}
      aria-label={label}
      data-sticky={sticky}
    >
      {items.map(({ id, href, onClick, disabled, icon, label, count }) => {
        const content = (
          <>
            <span>
              {renderIcon(icon, 20)}
              {count != null && count > 0 && (
                <CountBadge tone="accent">{count}</CountBadge>
              )}
            </span>
            <span>{label}</span>
          </>
        );
        const current = id === activeId ? "page" : undefined;
        return href && !disabled ? (
          <a key={id} href={href} aria-current={current} onClick={onClick}>
            {content}
          </a>
        ) : (
          <button
            key={id}
            type="button"
            aria-current={current}
            disabled={disabled}
            onClick={onClick}
          >
            {content}
          </button>
        );
      })}
    </nav>
  );
}
