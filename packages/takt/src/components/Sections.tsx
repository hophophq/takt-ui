"use client";
import { type ReactNode, useState } from "react";
import { Button } from "./Button.js";
import { Icon, renderIcon, type IconProps, type IconSource } from "./Icon.js";
import { IconButton } from "./IconButton.js";
export interface TreeNode {
  id: string;
  label: string;
  icon?: IconSource;
  defaultOpen?: boolean;
  children?: readonly TreeNode[];
}

export interface SectionHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}
export function SectionHeader({
  title,
  description,
  actions,
}: SectionHeaderProps) {
  return (
    <header className="tk-between">
      <div className="tk-spread">
        <strong>{title}</strong>
        {description && <div className="tk-subtext">{description}</div>}
      </div>
      {actions}
    </header>
  );
}

export interface SectionCardProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}
export function SectionCard({
  title,
  description,
  actions,
  children,
  footer,
}: SectionCardProps) {
  return (
    <section className="tk-slab">
      <SectionHeader
        title={title}
        description={description}
        actions={actions}
      />
      {children}
      {footer && <footer className="tk-tail">{footer}</footer>}
    </section>
  );
}

export interface SettingsSectionProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  tone?: "default" | "danger";
  aside?: ReactNode;
}
export function SettingsSection({
  title,
  description,
  children,
  tone = "default",
  aside,
}: SettingsSectionProps) {
  return (
    <section className="tk-pile">
      <SectionHeader title={title} description={description} actions={aside} />
      <div
        className="tk-slab"
        style={
          tone === "danger" ? { borderColor: "var(--tk-danger)" } : undefined
        }
      >
        {children}
      </div>
    </section>
  );
}

export interface OptionCardProps {
  children: ReactNode;
  label: string;
  compact?: boolean;
}
export function OptionCard({
  children,
  label,
  compact = false,
}: OptionCardProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={compact ? "tk-window" : "tk-slab"}
    >
      {children}
    </div>
  );
}

export interface OptionRowProps {
  title: string;
  description?: string;
  control: ReactNode;
  htmlFor?: string;
  icon?: IconProps["name"];
}
export function OptionRow({
  title,
  description,
  control,
  htmlFor,
  icon,
}: OptionRowProps) {
  return (
    <div className="tk-lineup tk-inset">
      {icon && <Icon name={icon} />}
      <div className="tk-spread">
        <label htmlFor={htmlFor}>{title}</label>
        <small
          className="tk-subtext"
          id={htmlFor ? htmlFor + "-description" : undefined}
        >
          {description}
        </small>
      </div>
      {control}
    </div>
  );
}

export interface SidePanelProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  side?: "right" | "left";
}
export function SidePanel({
  title,
  children,
  onClose,
  side = "right",
}: SidePanelProps) {
  return (
    <aside
      className="tk-slab"
      aria-label={title}
      style={{
        borderInlineStartWidth: side === "right" ? 3 : 1,
        borderInlineEndWidth: side === "left" ? 3 : 1,
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) onClose();
      }}
    >
      <SectionHeader
        title={title}
        actions={
          <IconButton label="Close panel" icon="close" onClick={onClose} />
        }
      />
      {children}
    </aside>
  );
}

export interface DockedPanelProps {
  title: string;
  children: ReactNode;
  panel: ReactNode;
  defaultOpen?: boolean;
}
export function DockedPanel({
  title,
  children,
  panel,
  defaultOpen = true,
}: DockedPanelProps) {
  const [open, set] = useState(defaultOpen);
  return (
    <div className="tk-matrix">
      <div className="tk-pile">
        {children}
        <Button
          aria-expanded={open}
          onClick={() => set(!open)}
          icon="panel-right"
        >
          {title}
        </Button>
      </div>
      {open && (
        <SidePanel title={title} onClose={() => set(false)}>
          {panel}
        </SidePanel>
      )}
    </div>
  );
}

export interface DateTileProps {
  date: string;
  locale?: string;
  active?: boolean;
}
export function DateTile({
  date,
  locale = "en",
  active = false,
}: DateTileProps) {
  const d = new Date(date + "T12:00:00Z");
  if (!Number.isFinite(+d)) return <span>—</span>;
  return (
    <time
      className="tk-pile tk-center tk-inset"
      dateTime={date}
      style={{
        borderRadius: "var(--tk-radius)",
        color: active ? "var(--tk-accent)" : undefined,
        background: active ? "var(--tk-accent-soft)" : "var(--tk-fill)",
        gap: 0,
      }}
    >
      {d.toLocaleDateString(locale, { month: "short", timeZone: "UTC" })}
      <strong>{d.getUTCDate()}</strong>
    </time>
  );
}

export interface TreeProps {
  items: readonly TreeNode[];
  value?: string;
  onSelect: (id: string) => void;
  label?: string;
}
export function Tree({ items, value, onSelect, label = "Folders" }: TreeProps) {
  function branch(nodes: readonly TreeNode[]): ReactNode {
    return (
      <ul className="tk-tree">
        {nodes.map((n) => (
          <li key={n.id}>
            {n.children?.length ? (
              <details open={n.defaultOpen}>
                <summary className="tk-row-button">
                  <Icon
                    name="chevron-right"
                    className="tk-tree-toggle"
                    size={12}
                  />
                  {renderIcon(n.icon)}
                  <span>{n.label}</span>
                </summary>
                {branch(n.children)}
              </details>
            ) : (
              <button
                className="tk-row-button"
                type="button"
                aria-current={value === n.id}
                onClick={() => onSelect(n.id)}
              >
                {renderIcon(n.icon)}
                <span>{n.label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    );
  }
  return <nav aria-label={label}>{branch(items)}</nav>;
}
