"use client";
import { type ReactNode, type ReactElement, useState, useRef } from "react";
import { Avatar } from "./Avatar.js";
import { Button } from "./Button.js";
import { Icon } from "./Icon.js";
import { Input, Switch } from "./Fields.js";
import { StatusDot } from "./Indicators.js";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import * as Hover from "@radix-ui/react-hover-card";
import * as Context from "@radix-ui/react-context-menu";

export interface MenuSubProps {
  label: string;
  children: ReactNode;
  disabled?: boolean;
}
export function MenuSub({ label, children, disabled = false }: MenuSubProps) {
  return (
    <Dropdown.Sub>
      <Dropdown.SubTrigger className="tk-item" disabled={disabled}>
        {label}
        <Icon name="chevron-right" />
      </Dropdown.SubTrigger>
      <Dropdown.SubContent className="tk-menu" sideOffset={4}>
        {children}
      </Dropdown.SubContent>
    </Dropdown.Sub>
  );
}

export interface MenuCheckboxItemProps {
  children: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}
export function MenuCheckboxItem({
  children,
  checked,
  onCheckedChange,
  disabled = false,
}: MenuCheckboxItemProps) {
  return (
    <Dropdown.CheckboxItem
      className="tk-item"
      disabled={disabled}
      checked={checked}
      onCheckedChange={onCheckedChange}
      onSelect={(e) => e.preventDefault()}
    >
      {children}
      <Dropdown.ItemIndicator>
        <Icon name="checkmark" />
      </Dropdown.ItemIndicator>
    </Dropdown.CheckboxItem>
  );
}

export interface MenuRadioItemProps {
  children: ReactNode;
  checked: boolean;
  onSelect: () => void;
  disabled?: boolean;
}
export function MenuRadioItem({
  children,
  checked,
  onSelect,
  disabled = false,
}: MenuRadioItemProps) {
  return (
    <Dropdown.Item
      className="tk-item"
      role="menuitemradio"
      aria-checked={checked}
      disabled={disabled}
      onSelect={onSelect}
    >
      {children}
      {checked && <Icon name="circle-dot" />}
    </Dropdown.Item>
  );
}

export interface MenuLabelProps {
  label: string;
}
export function MenuLabel({ label }: MenuLabelProps) {
  return <Dropdown.Label className="tk-caption">{label}</Dropdown.Label>;
}

export interface MenuFooterProps {
  children: ReactNode;
  muted?: boolean;
}
export function MenuFooter({ children, muted = true }: MenuFooterProps) {
  return (
    <div className="tk-tail" data-muted={muted}>
      {children}
    </div>
  );
}

export interface MenuAccountProps {
  name: string;
  description?: string;
  image?: string;
}
export function MenuAccount({ name, description, image }: MenuAccountProps) {
  return (
    <div className="tk-lineup tk-inset">
      <Avatar name={name} image={image} />
      <span>
        <strong>{name}</strong>
        <small className="tk-subtext">{description}</small>
      </span>
    </div>
  );
}

export interface HoverCardProps {
  trigger: ReactElement;
  children: ReactNode;
  delayDuration?: number;
}
export function HoverCard({
  trigger,
  children,
  delayDuration = 300,
}: HoverCardProps) {
  return (
    <Hover.Root openDelay={delayDuration}>
      <Hover.Trigger asChild>{trigger}</Hover.Trigger>
      <Hover.Content className="tk-popover" sideOffset={5} collisionPadding={8}>
        {children}
      </Hover.Content>
    </Hover.Root>
  );
}

export interface ContextMenuProps {
  children: ReactNode;
  items: readonly { label: string; onSelect: () => void; disabled?: boolean }[];
  disabled?: boolean;
}
export function ContextMenu({
  children,
  items,
  disabled = false,
}: ContextMenuProps) {
  return (
    <Context.Root>
      <Context.Trigger
        disabled={disabled}
        className="tk-inset"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.dispatchEvent(
              new MouseEvent("contextmenu", {
                bubbles: true,
                cancelable: true,
                clientX: r.left,
                clientY: r.bottom,
              }),
            );
          }
        }}
      >
        {children}
      </Context.Trigger>
      <Context.Content className="tk-menu">
        {items.map((i) => (
          <Context.Item
            key={i.label}
            className="tk-item"
            disabled={i.disabled}
            onSelect={i.onSelect}
          >
            {i.label}
          </Context.Item>
        ))}
      </Context.Content>
    </Context.Root>
  );
}

export interface OptionListProps {
  options: readonly {
    value: string;
    label: string;
    disabled?: boolean;
    description?: string;
  }[];
  value: readonly string[];
  onChange: (value: string[]) => void;
  multiple?: boolean;
  placeholder?: string;
  emptyText?: string;
}
export function OptionList({
  options,
  value,
  onChange,
  multiple = false,
  placeholder = "Search…",
  emptyText = "No results",
}: OptionListProps) {
  const [q, set] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const items = options.filter((o) =>
    o.label.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div
      className="tk-pile"
      ref={list}
      onKeyDown={(e) => {
        const buttons = Array.from(
          list.current!.querySelectorAll<HTMLButtonElement>(
            "button[data-option]:enabled",
          ),
        );
        const i = buttons.indexOf(e.target as HTMLButtonElement);
        if (e.key === "Enter" && i === -1) {
          e.preventDefault();
          buttons[0]?.click();
        }
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          buttons[
            i < 0 && e.key === "ArrowUp"
              ? buttons.length - 1
              : (i + (e.key === "ArrowUp" ? -1 : 1) + buttons.length) %
                buttons.length
          ]?.focus();
        }
      }}
    >
      <Input
        aria-label={placeholder}
        placeholder={placeholder}
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {!items.length && <span role="status">{emptyText}</span>}
      {items.map((o) => (
        <Button
          data-option
          key={o.value}
          variant="ghost"
          aria-pressed={value.includes(o.value)}
          disabled={o.disabled}
          onClick={() =>
            onChange(
              !multiple
                ? [o.value]
                : value.includes(o.value)
                  ? value.filter((v) => v !== o.value)
                  : [...value, o.value],
            )
          }
        >
          {o.label} {o.description}
        </Button>
      ))}
    </div>
  );
}

export interface NotificationInboxProps {
  items: readonly {
    id: string;
    title: string;
    description?: string;
    unread?: boolean;
  }[];
  onSelect: (id: string) => void;
  title?: string;
  emptyText?: string;
}
export function NotificationInbox({
  items,
  onSelect,
  title = "Inbox",
  emptyText = "No updates",
}: NotificationInboxProps) {
  const [unread, set] = useState(false);
  const shown = items.filter((i) => !unread || i.unread);
  return (
    <section className="tk-pile">
      <div className="tk-between">
        <strong>{title}</strong>
        <Switch
          label="Unread"
          checked={unread}
          onChange={(e) => set(e.target.checked)}
        />
      </div>
      {!shown.length && emptyText}
      {shown.map((i) => (
        <button
          type="button"
          className="tk-row-button"
          key={i.id}
          onClick={() => onSelect(i.id)}
        >
          {i.unread && <StatusDot hue="blue" />}
          <span>
            {i.title}
            <small className="tk-subtext">{i.description}</small>
          </span>
        </button>
      ))}
    </section>
  );
}
