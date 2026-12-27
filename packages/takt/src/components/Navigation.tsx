"use client";
import { useId, useState, type ReactNode } from "react";
import { Icon, renderIcon, type IconSource } from "./Icon.js";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { CountBadge } from "./Indicators.js";
import { Menu } from "./Menu.js";

export interface TextLinkProps {
  href: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
}
export function TextLink({
  href,
  external = false,
  className = "",
  children,
}: TextLinkProps) {
  return (
    <a
      className={"tk-text-link " + className}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: IconSource;
  className?: string;
}
export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  current?: ReactNode;
  maxItems?: number;
  label?: string;
  className?: string;
}
export function Breadcrumbs({
  items,
  current,
  maxItems = 4,
  label = "Breadcrumbs",
  className = "",
}: BreadcrumbsProps) {
  const total = items.length + Number(current !== undefined);
  const limit = Math.max(3, Math.floor(maxItems));
  const hidden = total > limit ? items.slice(1, 2 + total - limit) : [];
  const divider = <Icon name="chevron-right" size={14} />;
  return (
    <nav aria-label={label} className={"tk-crumbs " + className}>
      <ol>
        {items.map(({ label, href, icon, className }, index) => {
          if (index === 1 && hidden.length)
            return (
              <li key="more" className="tk-crumb-more">
                <Menu>
                  <Menu.Trigger
                    render={
                      <button
                        aria-label={"Show " + hidden.length + " more levels"}
                        type="button"
                      >
                        <Icon name="more" />
                      </button>
                    }
                  />
                  <Menu.Content aria-label="More levels">
                    {hidden.map(({ label, href, icon }, i) => (
                      <Dropdown.Item
                        key={i}
                        asChild
                        disabled={!href}
                        className="tk-item"
                      >
                        {href ? (
                          <a href={href}>
                            {renderIcon(icon)}
                            {label}
                          </a>
                        ) : (
                          <span>{label}</span>
                        )}
                      </Dropdown.Item>
                    ))}
                  </Menu.Content>
                </Menu>
                {divider}
              </li>
            );
          if (index > 0 && index <= hidden.length) return null;
          const last = index === total - 1;
          const content = (
            <>
              {renderIcon(icon)}
              <span>{label}</span>
            </>
          );
          return (
            <li key={index} className={className}>
              {href && !last ? (
                <a href={href}>{content}</a>
              ) : (
                <span aria-current={last ? "page" : undefined}>{content}</span>
              )}
              {!last && divider}
            </li>
          );
        })}
        {current !== undefined && <li aria-current="page">{current}</li>}
      </ol>
    </nav>
  );
}
export interface CollapsibleProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  count?: number;
  actions?: ReactNode;
  tone?: "default" | "warning";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
}
export function Collapsible({
  title,
  description,
  icon,
  count,
  actions,
  tone = "default",
  open,
  defaultOpen = false,
  onOpenChange,
  className = "",
  children,
}: CollapsibleProps) {
  const [local, setLocal] = useState(defaultOpen);
  const shown = open ?? local;
  const id = useId();
  function toggle() {
    if (open === undefined) setLocal(!shown);
    onOpenChange?.(!shown);
  }
  return (
    <div className={"tk-fold " + className} data-tone={tone}>
      <div>
        <button
          type="button"
          aria-expanded={shown}
          aria-controls={id}
          onClick={toggle}
        >
          <Icon name="chevron-right" />
          {renderIcon(icon)}
          <span>{title}</span>
          {count != null && <CountBadge>{count}</CountBadge>}
          {description && (
            <span className="tk-fold-description">{description}</span>
          )}
        </button>
        {actions && <div>{actions}</div>}
      </div>
      <div id={id} hidden={!shown}>
        {children}
      </div>
    </div>
  );
}
