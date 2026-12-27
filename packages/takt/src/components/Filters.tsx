"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, type ButtonProps } from "./Button.js";
import { IconButton } from "./IconButton.js";
import { renderIcon, type IconSource } from "./Icon.js";
import {
  Checkbox,
  Input,
  position,
  type Placement,
  type SelectOption,
} from "./Fields.js";
import { Popover } from "./Overlays.js";
import { CountBadge } from "./Indicators.js";

export interface SearchToggleProps {
  value: string;
  /** Update the host's query on each keystroke. */
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  /** Collapse to an icon everywhere or only below 768px. */
  collapse?: "always" | "phone";
  fieldClassName?: string;
  className?: string;
}
export function SearchToggle({
  value,
  onChange,
  label = "Search",
  placeholder,
  collapse = "always",
  fieldClassName = "",
  className = "",
}: SearchToggleProps) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const restore = useRef(false);
  const expanded = open || !!value;
  useEffect(() => {
    if (open) input.current?.focus();
    else if (restore.current) {
      restore.current = false;
      button.current?.focus();
    }
  }, [open]);
  return (
    <div
      className={"tk-search-toggle " + className}
      data-expanded={expanded}
      data-collapse={collapse}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget) && !value)
          setOpen(false);
      }}
    >
      <IconButton
        ref={button}
        icon="magnifier"
        label={label}
        tooltip={false}
        variant="secondary"
        onClick={() => setOpen(true)}
      />
      <Input
        ref={input}
        type="search"
        aria-label={label}
        leadingIcon="magnifier"
        inputSize="sm"
        fieldClassName={fieldClassName}
        value={value}
        placeholder={placeholder ?? label}
        onFocus={() => setOpen(true)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          if (value) onChange("");
          else if (
            collapse === "always" ||
            window.matchMedia("(max-width:767px)").matches
          ) {
            restore.current = true;
            setOpen(false);
          }
        }}
        trailing={
          value ? (
            <IconButton
              label="Clear search"
              icon="close"
              size="xs"
              tooltip={false}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange("");
                input.current?.focus();
              }}
            />
          ) : undefined
        }
      />
    </div>
  );
}

export interface FilterField {
  id: string;
  label: string;
  icon?: IconSource;
  options: readonly SelectOption[];
  value: readonly string[];
  onChange: (value: string[]) => void;
  searchPlaceholder?: string;
}
type Fields = {
  /** Controlled choices. Each field supplies id, label, options, value and onChange. */
  fields: readonly FilterField[];
};
export interface FilterMenuProps extends Fields {
  label?: string;
  placement?: Placement;
  variant?: ButtonProps["variant"];
  className?: string;
}
function Choices({ field, back }: { field: FilterField; back?: () => void }) {
  const [term, setTerm] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const options = field.options.filter((o) =>
    [o.label, o.description]
      .join(" ")
      .toLowerCase()
      .includes(term.trim().toLowerCase()),
  );
  useEffect(() => {
    ref.current
      ?.querySelector<HTMLInputElement>("input:enabled")
      ?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="tk-filter-values" ref={ref}>
      {back ? (
        <Button
          variant="ghost"
          icon="chevron-left"
          aria-label={"Back from " + field.label}
          onClick={back}
        >
          {field.label}
        </Button>
      ) : (
        <strong>{field.label}</strong>
      )}
      {(field.searchPlaceholder || field.options.length > 8) && (
        <Input
          type="search"
          inputSize="sm"
          leadingIcon="magnifier"
          aria-label={"Search " + field.label}
          placeholder={field.searchPlaceholder ?? "Search…"}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
      )}
      <div role="group" aria-label={field.label}>
        {options.map((o) => (
          <Checkbox
            key={o.value}
            label={o.label}
            disabled={o.disabled}
            checked={field.value.includes(o.value)}
            onChange={(e) =>
              field.onChange(
                e.target.checked
                  ? [...field.value, o.value]
                  : field.value.filter((v) => v !== o.value),
              )
            }
          />
        ))}
        {!options.length && <div role="status">No matches</div>}
      </div>
      <Button
        variant="ghost"
        disabled={!field.value.length}
        onClick={() => field.onChange([])}
      >
        Clear {field.label}
      </Button>
    </div>
  );
}

export function FilterMenu({
  fields,
  label = "Filter",
  placement = "bottom-end",
  variant = "secondary",
  className = "",
}: FilterMenuProps) {
  const [id, setId] = useState<string | null>(null);
  const active = fields.filter((f) => f.value.length).length;
  const shown =
    fields.length === 1 ? fields[0] : fields.find((f) => f.id === id);
  const [previous, setPrevious] = useState<string | null>(null);
  return (
    <Popover
      onOpenChange={(open) => {
        if (!open) {
          setPrevious(null);
          setId(null);
        }
      }}
    >
      <Popover.Trigger
        render={
          <Button
            disabled={!fields.length}
            icon="filter"
            variant={variant}
            aria-label={active ? label + " (" + active + " active)" : label}
            className={className}
          >
            {active > 0 ? (
              <CountBadge tone="accent">{active}</CountBadge>
            ) : null}
          </Button>
        }
      />
      <Popover.Content
        {...position(placement)}
        className="tk-filter-panel"
        aria-label={label}
      >
        {shown ? (
          <Choices
            field={shown}
            key={shown.id}
            back={
              fields.length > 1
                ? () => {
                    setPrevious(shown.id);
                    setId(null);
                  }
                : undefined
            }
          />
        ) : (
          fields.map((f) => (
            <Button
              key={f.id}
              autoFocus={previous === f.id}
              icon={f.icon}
              iconRight="chevron-right"
              variant="ghost"
              onClick={() => setId(f.id)}
            >
              <span>{f.label}</span>
              {f.value.length > 0 && <CountBadge>{f.value.length}</CountBadge>}
            </Button>
          ))
        )}
      </Popover.Content>
    </Popover>
  );
}

export interface FilterChipProps {
  label: string;
  icon?: IconSource;
  /** Remove this criterion from the host query. */
  onRemove: () => void;
  className?: string;
}
function Chip({
  label,
  icon,
  onRemove,
  className = "",
  children,
}: FilterChipProps & { children?: ReactNode }) {
  return (
    <span
      role="group"
      aria-label={label}
      className={"tk-filter-chip " + className}
    >
      <span>
        {renderIcon(icon, 14)}
        {label}
      </span>
      {children}
      <IconButton
        label={"Remove " + label}
        size="xs"
        icon="close"
        tooltip={false}
        onClick={onRemove}
      />
    </span>
  );
}
export function FilterChip(props: FilterChipProps) {
  return <Chip {...props} />;
}
export interface FilterChipsProps extends Fields {
  /** Clear all active fields and any extra chips. Omit to hide Reset. */
  onClear?: () => void;
  /** Text for the action that clears every filter. */
  resetLabel?: string;
  children?: ReactNode;
  className?: string;
}
export function FilterChips({
  fields,
  onClear,
  resetLabel = "Reset",
  children,
  className = "",
}: FilterChipsProps) {
  const active = fields.filter((f) => f.value.length);
  if (!active.length && !children) return null;
  return (
    <div className={"tk-filter-chips " + className}>
      {active.map((field) => {
        const values = field.value.map(
          (v) => field.options.find((o) => o.value === v)?.label ?? v,
        );
        return (
          <Chip
            key={field.id}
            label={field.label}
            icon={field.icon}
            onRemove={() => field.onChange([])}
          >
            <Popover>
              <Popover.Trigger
                render={
                  <button
                    type="button"
                    aria-label={
                      "Edit " + field.label + ", " + values.join(", ")
                    }
                    title={values.join(", ")}
                  >
                    <span>{values[0]}</span>
                    {values.length > 1 && " +" + (values.length - 1)}
                  </button>
                }
              />
              <Popover.Content
                className="tk-filter-panel"
                align="start"
                aria-label={field.label}
              >
                <Choices field={field} />
              </Popover.Content>
            </Popover>
          </Chip>
        );
      })}
      {children}
      {onClear && (
        <Button variant="ghost" onClick={onClear}>
          {resetLabel}
        </Button>
      )}
    </div>
  );
}
