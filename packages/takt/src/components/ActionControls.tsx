"use client";
import { type ReactNode, useState, useEffect, useId } from "react";
import { Button, ButtonGroup } from "./Button.js";
import { Icon, type IconProps } from "./Icon.js";
import { Input } from "./Fields.js";
import { Menu } from "./Menu.js";
import { Tag, type TagProps } from "./Tag.js";

interface TileContentProps {
  children: ReactNode;
  icon: IconProps["name"];
}
function TileContent({ icon, children }: TileContentProps) {
  return (
    <>
      <Icon name={icon} size={20} />
      <span>{children}</span>
    </>
  );
}
export interface ActionTileProps extends TileContentProps {
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}
export function ActionTile({
  children,
  icon,
  onClick,
  disabled = false,
  loading = false,
}: ActionTileProps) {
  return (
    <Button
      className="tk-action-tile"
      disabled={disabled}
      onClick={onClick}
      loading={loading}
    >
      <TileContent icon={icon}>{children}</TileContent>
    </Button>
  );
}

export interface ActionTileLinkProps extends TileContentProps {
  href: string;
  external?: boolean;
}
export function ActionTileLink({
  children,
  icon,
  href,
  external = false,
}: ActionTileLinkProps) {
  return (
    <a
      className="tk-action-tile"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
    >
      <TileContent icon={icon}>{children}</TileContent>
    </a>
  );
}

export interface ActionTilesProps {
  label: string;
  children: ReactNode;
  columns?: number;
}
export function ActionTiles({
  label,
  children,
  columns = 4,
}: ActionTilesProps) {
  return (
    <div
      className="tk-tile-grid"
      role="group"
      aria-label={label}
      style={{
        gridTemplateColumns:
          "repeat(" +
          Math.max(1, Math.min(6, Math.floor(columns))) +
          ",minmax(0,1fr))",
      }}
    >
      {children}
    </div>
  );
}

export interface SplitButtonProps {
  children: ReactNode;
  onClick: () => void;
  menu: ReactNode;
  label?: string;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
}
export function SplitButton({
  children,
  onClick,
  menu,
  label = "More actions",
  variant = "primary",
  disabled = false,
  loading = false,
}: SplitButtonProps) {
  return (
    <ButtonGroup label={label} variant={variant}>
      <Button
        variant={variant}
        onClick={onClick}
        disabled={disabled}
        loading={loading}
      >
        {children}
      </Button>
      <Menu>
        <Menu.Trigger
          render={
            <Button
              disabled={disabled || loading}
              aria-label={label}
              variant={variant}
              icon="chevron-down"
            />
          }
        />
        <Menu.Content align="end">{menu}</Menu.Content>
      </Menu>
    </ButtonGroup>
  );
}

export interface ChipProps {
  children: ReactNode;
  pressed?: boolean;
  onClick?: () => void;
  leading?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
  tone?: "default" | "warning";
}
export function Chip({
  children,
  pressed,
  onClick,
  leading,
  trailing,
  disabled = false,
  tone = "default",
}: ChipProps) {
  return (
    <Button
      className="tk-chip"
      size="xs"
      data-tone={tone}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
    >
      {leading}
      {children}
      {trailing}
    </Button>
  );
}

export interface ToggleGroupProps {
  label: string;
  options: readonly { label: string; value: string; disabled?: boolean }[];
  value: readonly string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}
export function ToggleGroup({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: ToggleGroupProps) {
  return (
    <div role="group" aria-label={label} className="tk-lineup tk-toggles">
      {options.map((o) => (
        <Button
          key={o.value}
          aria-pressed={value.includes(o.value)}
          disabled={disabled || o.disabled}
          onClick={() =>
            onChange(
              value.includes(o.value)
                ? value.filter((v) => v !== o.value)
                : [...value, o.value],
            )
          }
        >
          {o.label}
        </Button>
      ))}
    </div>
  );
}

export interface TagSelectProps {
  label: string;
  options: readonly {
    label: string;
    value: string;
    hue?: TagProps["hue"];
    disabled?: boolean;
  }[];
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  busy?: boolean;
}
export function TagSelect({
  label,
  options,
  value,
  onChange,
  readOnly = false,
  busy = false,
}: TagSelectProps) {
  const current = options.find((o) => o.value === value);
  const tag = (
    <Tag dot hue={current?.hue}>
      {current?.label ?? value}
    </Tag>
  );
  if (readOnly || !options.some((o) => !o.disabled && o.value !== value))
    return tag;
  return (
    <Menu>
      <Menu.Trigger
        render={
          <Button
            variant="ghost"
            className="tk-tag-select"
            aria-label={label + " · " + (current?.label ?? value)}
            loading={busy}
          >
            {tag}
          </Button>
        }
      />
      <Menu.Content>
        {options.map((o) => (
          <Menu.Item
            key={o.value}
            disabled={o.disabled}
            onSelect={() => onChange(o.value)}
          >
            <Tag dot hue={o.hue}>
              {o.label}
            </Tag>
            {value === o.value && <Icon name="checkmark" />}
          </Menu.Item>
        ))}
      </Menu.Content>
    </Menu>
  );
}

export interface BackLinkProps {
  href: string;
  label: string;
}
export function BackLink({ href, label }: BackLinkProps) {
  return (
    <a href={href} className="tk-lineup tk-back-link">
      <Icon name="arrow-left" />
      {label}
    </a>
  );
}

export interface HuePickerProps {
  label: string;
  value: TagProps["hue"] | null;
  onChange: (value: NonNullable<TagProps["hue"]> | null) => void;
  clearable?: boolean;
  disabled?: boolean;
}
export function HuePicker({
  label,
  value,
  onChange,
  clearable = false,
  disabled = false,
}: HuePickerProps) {
  const name = useId();
  return (
    <div className="tk-lineup tk-swatches" role="radiogroup" aria-label={label}>
      {clearable && (
        <input
          type="radio"
          name={name}
          className="tk-hue"
          aria-label="No color"
          title="No color"
          disabled={disabled}
          checked={value == null}
          onChange={() => onChange(null)}
        />
      )}
      {(
        [
          "gray",
          "red",
          "orange",
          "amber",
          "yellow",
          "lime",
          "green",
          "cyan",
          "blue",
          "purple",
          "fuchsia",
          "pink",
        ] as const
      ).map((h) => (
        <input
          key={h}
          name={name}
          type="radio"
          className="tk-hue"
          style={{ background: "var(--tk-tag-" + h + "-solid)" }}
          aria-label={h}
          title={h}
          disabled={disabled}
          checked={value === h}
          onChange={() => onChange(h)}
        />
      ))}
    </div>
  );
}

export interface PrintColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}
export function PrintColorField({
  label,
  value,
  onChange,
  disabled = false,
}: PrintColorFieldProps) {
  const [draft, set] = useState(value);
  useEffect(() => set(value), [value]);
  const valid = /^#[0-9a-f]{6}$/i.test(draft);
  return (
    <Input
      label={label}
      value={draft}
      invalid={!valid}
      disabled={disabled}
      onBlur={() => {
        if (!valid) set(value);
      }}
      onChange={(e) => {
        const v = e.target.value;
        set(v);
        if (/^#[0-9a-f]{6}$/i.test(v)) onChange(v.toLowerCase());
      }}
      leading={
        <input
          type="color"
          aria-label={label + " picker"}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      }
    />
  );
}

export interface DragHandleProps {
  label: string;
  onMove: (offset: number) => void;
  disabled?: boolean;
  onDragStart?: (event: React.DragEvent<HTMLButtonElement>) => void;
}
export function DragHandle({
  label,
  onMove,
  disabled = false,
  onDragStart,
}: DragHandleProps) {
  return (
    <Button
      aria-label={label}
      disabled={disabled}
      draggable={!disabled}
      onDragStart={onDragStart}
      icon="grip"
      variant="ghost"
      aria-keyshortcuts="ArrowUp ArrowDown"
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          onMove(e.key === "ArrowUp" ? -1 : 1);
        }
      }}
    />
  );
}
