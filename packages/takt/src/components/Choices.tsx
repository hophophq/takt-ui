"use client";
import { useId, type ReactNode } from "react";
import { Icon, renderIcon, type IconSource } from "./Icon.js";

export type ChoiceVariant = "list" | "cards" | "tiles" | "pictures" | "pills";
export type ChoiceSize = "md" | "lg";
export interface RadioOption<V extends string = string> {
  value: V;
  label: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  media?: ReactNode;
  meta?: ReactNode;
  disabled?: boolean;
}
export type CheckboxOption<V extends string = string> = RadioOption<V>;
interface BaseChoices<V extends string> {
  options: readonly RadioOption<V>[];
  name?: string;
  variant?: ChoiceVariant;
  size?: ChoiceSize;
  "aria-label"?: string;
  className?: string;
}
export interface RadioGroupProps<
  V extends string = string,
> extends BaseChoices<V> {
  value: V | null;
  onChange: (value: V) => void;
}
export interface CheckboxGroupProps<
  V extends string = string,
> extends BaseChoices<V> {
  options: readonly CheckboxOption<V>[];
  value: readonly V[];
  onChange: (value: V[]) => void;
}

function Choices<V extends string>({
  options,
  name,
  variant = "list",
  size = "md",
  className = "",
  "aria-label": label,
  multiple,
  selected,
  toggle,
}: BaseChoices<V> & {
  multiple: boolean;
  selected: (v: V) => boolean;
  toggle: (v: V) => void;
}) {
  const generated = useId();
  return (
    <div
      className={"tk-choices " + className}
      role={multiple ? "group" : "radiogroup"}
      aria-label={label}
      data-variant={variant}
      data-size={size}
    >
      {options.map(
        ({ value, label, icon, description, disabled, meta, media }) => {
          const checked = selected(value);
          return (
            <label key={value}>
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name ?? (multiple ? undefined : generated)}
                value={value}
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(value)}
              />
              {variant !== "pills" && (variant !== "tiles" || multiple) && (
                <span className="tk-choice-mark" aria-hidden="true">
                  {multiple && checked && <Icon name="checkmark" size={12} />}
                </span>
              )}
              {(media != null || icon || variant === "pictures") && (
                <span className="tk-choice-media" aria-hidden="true">
                  {media ??
                    renderIcon(
                      icon,
                      variant === "pictures" ||
                        (variant === "tiles" && size === "lg")
                        ? 24
                        : 16,
                    )}
                </span>
              )}
              <span className="tk-choice-text">
                {label}
                {variant !== "pills" && description != null && (
                  <span>{description}</span>
                )}
                {variant !== "cards" && variant !== "pills" && meta != null && (
                  <span className="tk-choice-meta">{meta}</span>
                )}
              </span>
              {variant === "cards" && meta != null && (
                <span className="tk-choice-meta">{meta}</span>
              )}
            </label>
          );
        },
      )}
    </div>
  );
}
export function RadioGroup<V extends string>({
  value,
  onChange,
  ...props
}: RadioGroupProps<V>) {
  return (
    <Choices
      {...props}
      multiple={false}
      selected={(v) => v === value}
      toggle={onChange}
    />
  );
}
export function CheckboxGroup<V extends string>({
  value,
  onChange,
  ...props
}: CheckboxGroupProps<V>) {
  function toggle(v: V) {
    const next = new Set(value);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    onChange(props.options.map((o) => o.value).filter((key) => next.has(key)));
  }
  return (
    <Choices
      {...props}
      multiple
      selected={(v) => value.includes(v)}
      toggle={toggle}
    />
  );
}
