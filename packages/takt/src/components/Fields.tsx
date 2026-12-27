"use client";
import { Icon, renderIcon, type IconSource } from "./Icon.js";
import * as Floating from "@radix-ui/react-popover";
import {
  Children,
  Fragment,
  isValidElement,
  useId,
  useState,
  useRef,
  useEffect,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

interface FieldProps {
  label?: string;
  invalid?: boolean;
  error?: string;
  hint?: string;
  inputSize?: "sm" | "md" | "lg";
}

function useField({
  id,
  label,
  error,
  hint,
  "aria-describedby": describedBy,
  invalid,
  "aria-invalid": ariaInvalid,
}: FieldProps & {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: ComponentPropsWithRef<"input">["aria-invalid"];
}) {
  const generated = useId();
  const control = id ?? generated;
  const message = error || hint;
  const descriptionId = control + "-description";
  return {
    label: label != null && <label htmlFor={control}>{label}</label>,
    attributes: {
      id: control,
      "aria-invalid": error || invalid ? true : ariaInvalid,
      "aria-describedby":
        [describedBy, message && descriptionId].filter(Boolean).join(" ") ||
        undefined,
    },
    description: message && (
      <small id={descriptionId} role={error ? "alert" : undefined}>
        {message}
      </small>
    ),
  };
}

export interface InputProps
  extends
    FieldProps,
    Omit<ComponentPropsWithRef<"input">, "children" | "type"> {
  variant?: "default" | "plain";
  leadingIcon?: IconSource;
  leading?: ReactNode;
  trailing?: ReactNode;
  leadingAddon?: ReactNode;
  trailingAddon?: ReactNode;
  fieldClassName?: string;
  type?:
    | "text"
    | "email"
    | "number"
    | "password"
    | "search"
    | "tel"
    | "url"
    | "date"
    | "datetime-local"
    | "time";
}

export function Input({
  variant = "default",
  leadingIcon,
  leading,
  trailing,
  leadingAddon,
  trailingAddon,
  invalid,
  fieldClassName = "",
  label,
  error,
  hint,
  inputSize = "md",
  className = "",
  ...props
}: InputProps) {
  const field = useField({ ...props, label, error, hint, invalid });
  const decorated = [
    leadingIcon,
    leading,
    trailing,
    leadingAddon,
    trailingAddon,
  ].some((x) => x != null);
  const input = (
    <input
      {...props}
      {...field.attributes}
      data-size={inputSize}
      data-variant={variant}
      className={`tk-control ${className}`}
    />
  );
  return (
    <div className={"tk-field " + fieldClassName}>
      {field.label}
      {decorated ? (
        <div className="tk-affix" data-variant={variant} data-size={inputSize}>
          {leadingAddon != null && (
            <span className="tk-addon">{leadingAddon}</span>
          )}
          {renderIcon(leadingIcon)}
          {leading}
          {input}
          {trailing}
          {trailingAddon != null && (
            <span className="tk-addon">{trailingAddon}</span>
          )}
        </div>
      ) : (
        input
      )}
      {field.description}
    </div>
  );
}

type Side = "top" | "bottom" | "left" | "right";
export type Placement = Side | `${Side}-${"start" | "end"}`;
export function position(placement: Placement) {
  const [side, align = "center"] = placement.split("-");
  return { side: side as Side, align: align as "start" | "center" | "end" };
}

export interface SelectOption<V extends string = string> {
  group?: string;
  icon?: IconSource;
  leading?: ReactNode;
  hint?: string;
  description?: string;
  label: string;
  value: V;
  disabled?: boolean;
}

export interface SelectProps
  extends
    FieldProps,
    Omit<ComponentPropsWithRef<"select">, "multiple" | "size"> {
  children?: ReactNode;
  options?: readonly SelectOption[];
  searchable?: boolean;
  showHint?: boolean;
  placement?: Placement;
  searchPlaceholder?: string;
  emptyText?: string;
  placeholder?: string;
  onValueChange?: (value: string) => void;
}

export function OptionContent({ option }: { option: SelectOption }) {
  return (
    <>
      {option.leading ?? renderIcon(option.icon)}
      <div className="tk-option-title">
        {option.label}
        {option.hint && <small> {option.hint}</small>}
        {option.description && (
          <small data-description="">{option.description}</small>
        )}
      </div>
    </>
  );
}
// JSX options and data options share the same visible picker. Keep values
// as strings, including zero and the empty option used by required fields.
function childOptions(children: ReactNode, group?: string, disabled = false) {
  const options: SelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<ComponentPropsWithRef<"option">>(child)) return;
    const props = child.props;
    if (child.type === Fragment || child.type === "optgroup") {
      options.push(
        ...childOptions(
          props.children,
          props.label ?? group,
          disabled || props.disabled,
        ),
      );
    } else if (child.type === "option") {
      const text = Children.toArray(props.children).join("");
      options.push({
        label: props.label ?? text,
        value: String(props.value ?? text),
        disabled: disabled || props.disabled,
        group,
      });
    }
  });
  return options;
}

export function Select({
  invalid,
  showHint = false,
  placement = "bottom-start",
  searchPlaceholder = "Search…",
  emptyText = "No results",
  options: supplied,
  children,
  searchable: search,
  placeholder = "Select…",
  onValueChange,
  label: fieldLabel,
  error,
  hint,
  inputSize = "md",
  className = "",
  autoFocus,
  ...native
}: SelectProps) {
  const field = useField({
    ...native,
    label: fieldLabel,
    error,
    hint,
    invalid,
  });
  const label = fieldLabel ?? native["aria-label"] ?? placeholder;
  const options = supplied ?? childOptions(children);
  const searchable = search ?? options.length > 8;
  const initial =
    native.defaultValue ??
    (supplied ? "" : (options.find((o) => !o.disabled)?.value ?? ""));
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [local, setLocal] = useState<string>();
  const select = useRef<HTMLSelectElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const value = String(native.value ?? local ?? initial);
  const selected = options.find((option) => option.value === value);
  const visible = options.filter((option) =>
    option.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const list = useId();
  const current = visible[active];
  const activeId = current ? list + "-" + active : undefined;
  function revealActive() {
    if (activeId)
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }
  useEffect(() => {
    if (open) revealActive();
  }, [open, activeId, query]);
  useEffect(() => {
    const form = select.current?.form;
    function reset() {
      setLocal(undefined);
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [native.form]);
  function toggle(next: boolean) {
    if (next) {
      // Escape clipped tables and previews while inheriting the local theme.
      setContainer(
        trigger.current?.closest<HTMLElement>(
          ".takt, .tk-dialog, .tk-sheet, dialog",
        ) ?? null,
      );
    }
    setOpen(next);
    setQuery("");
    const index = options.findIndex((o) => o.value === value && !o.disabled);
    setActive(index >= 0 ? index : options.findIndex((o) => !o.disabled));
  }
  function choose(option: SelectOption) {
    if (option.disabled) return;
    const element = select.current;
    if (element && option.value !== value) {
      element.value = option.value;
      element.dispatchEvent(new Event("change", { bubbles: true }));
    }
    toggle(false);
  }
  function move(step: number) {
    for (let i = 1; i <= visible.length; i++) {
      const index = (active + i * step + visible.length) % visible.length;
      if (!visible[index].disabled) {
        setActive(index);
        return;
      }
    }
  }
  const listProps = { "aria-activedescendant": activeId, "aria-label": label };
  return (
    <div className="tk-field">
      {field.label}
      <select
        {...native}
        hidden
        aria-hidden="true"
        aria-label={undefined}
        aria-labelledby={undefined}
        tabIndex={-1}
        id={undefined}
        defaultValue={undefined}
        value={value}
        ref={(node) => {
          select.current = node;
          const ref = native.ref;
          if (typeof ref === "function") return ref(node);
          if (ref) ref.current = node;
        }}
        onChange={(e) => {
          setLocal(e.target.value);
          onValueChange?.(e.target.value);
          native.onChange?.(e);
        }}
        onInvalid={(e) => {
          native.onInvalid?.(e);
          e.preventDefault();
          trigger.current?.focus();
          toggle(true);
        }}
      >
        {supplied && !options.some((o) => o.value === "") && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {supplied
          ? options.map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </option>
            ))
          : children}
      </select>
      <Floating.Root open={open} onOpenChange={toggle}>
        <Floating.Trigger asChild>
          <button
            {...field.attributes}
            type="button"
            ref={trigger}
            autoFocus={autoFocus}
            tabIndex={native.tabIndex}
            title={native.title}
            aria-label={native["aria-label"]}
            aria-labelledby={native["aria-labelledby"]}
            disabled={native.disabled}
            aria-haspopup="listbox"
            aria-controls={open ? list : undefined}
            data-size={inputSize}
            className={`tk-control tk-picker ${className}`}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                toggle(true);
              }
            }}
          >
            {selected?.leading ?? renderIcon(selected?.icon)}
            <span>
              {selected?.label ?? placeholder}
              {showHint && selected?.hint && <small> {selected.hint}</small>}
            </span>
            <Icon name="chevron-down" />
          </button>
        </Floating.Trigger>
        <Floating.Portal container={container}>
          <Floating.Content
            className="tk-menu tk-options"
            sideOffset={4}
            collisionPadding={8}
            {...position(placement)}
            aria-label={label}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              document
                .getElementById(searchable ? list + "-search" : list)
                ?.focus({ preventScroll: true });
              revealActive();
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                move(e.key === "ArrowDown" ? 1 : -1);
              }
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter" || (!searchable && e.key === " ")) {
                e.preventDefault();
                if (current) choose(current);
              }
              if (!searchable && e.key === "Home") {
                e.preventDefault();
                setActive(visible.findIndex((o) => !o.disabled));
              }
              if (!searchable && e.key === "End") {
                e.preventDefault();
                setActive(
                  visible.length -
                    1 -
                    [...visible].reverse().findIndex((o) => !o.disabled),
                );
              }
            }}
          >
            {searchable && (
              <input
                type="search"
                role="combobox"
                aria-expanded="true"
                aria-controls={list}
                {...listProps}
                id={list + "-search"}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => {
                  const next = e.currentTarget.value;
                  setQuery(next);
                  setActive(visibleIndex(options, next));
                }}
              />
            )}
            <div
              id={list}
              role="listbox"
              aria-label={label}
              aria-required={native.required}
              tabIndex={searchable ? -1 : 0}
              aria-activedescendant={searchable ? undefined : activeId}
            >
              {visible.map((opt, index) => (
                <Fragment key={opt.value}>
                  {opt.group && opt.group !== visible[index - 1]?.group && (
                    <div className="tk-option-group">{opt.group}</div>
                  )}
                  <div
                    id={list + "-" + index}
                    key={opt.value}
                    className="tk-item"
                    role="option"
                    aria-selected={value === opt.value}
                    aria-disabled={opt.disabled}
                    data-disabled={opt.disabled || undefined}
                    data-highlighted={index === active ? "" : undefined}
                    onPointerMove={() => {
                      if (!opt.disabled) setActive(index);
                    }}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(opt)}
                  >
                    <OptionContent option={opt} />
                    {value === opt.value && <span aria-hidden="true">✓</span>}
                  </div>
                </Fragment>
              ))}
            </div>
            {!visible.length && <div role="status">{emptyText}</div>}
          </Floating.Content>
        </Floating.Portal>
      </Floating.Root>
      {field.description}
    </div>
  );
}
function visibleIndex(options: readonly SelectOption[], query: string) {
  return options
    .filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))
    .findIndex((o) => !o.disabled);
}

export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "children" | "role"
> {
  label: string;
  shape?: "square" | "round";
}

export function Checkbox({
  label,
  shape = "square",
  className = "",
  ...props
}: CheckboxProps) {
  return (
    <label className="tk-choice">
      <input
        {...props}
        type="checkbox"
        data-shape={shape}
        className={`tk-check ${className}`}
      />
      {label}
    </label>
  );
}

export interface SwitchProps extends Omit<CheckboxProps, "shape"> {}

export function Switch({ label, className = "", ...props }: SwitchProps) {
  return (
    <label className="tk-choice">
      <input
        {...props}
        type="checkbox"
        role="switch"
        className={`tk-switch ${className}`}
      />
      {label}
    </label>
  );
}

export interface TextareaProps extends ComponentPropsWithRef<"textarea"> {
  variant?: "default" | "plain";
  autoResize?: boolean;
  invalid?: boolean;
}
export function Textarea({
  variant = "default",
  autoResize = false,
  invalid = false,
  className = "",
  ...props
}: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      {...props}
      className={`tk-control tk-textarea ${className}`}
      data-variant={variant}
      data-auto={autoResize || undefined}
    />
  );
}
