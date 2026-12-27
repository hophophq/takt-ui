"use client";
import { useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { Icon } from "./Icon.js";
import { Input, Select } from "./Fields.js";
export interface NumberInputProps extends Omit<
  ComponentPropsWithRef<"input">,
  | "value"
  | "defaultValue"
  | "onChange"
  | "type"
  | "size"
  | "min"
  | "max"
  | "step"
  | "inputMode"
  | "prefix"
  | "children"
> {
  value: number | null;
  onValueChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  minFractionDigits?: number;
  maxFractionDigits?: number;
  grouping?: boolean;
  prefix?: string;
  unit?: string;
  trailingAddon?: ReactNode;
  stepper?: boolean;
  locale?: string;
  inputSize?: "sm" | "md";
  invalid?: boolean;
  fieldClassName?: string;
}
function parse(text: string, locale: string) {
  const format = new Intl.NumberFormat(locale);
  const parts = format.formatToParts(-12345.6);
  const symbol = (kind: string) => parts.find((p) => p.type === kind)?.value;
  let raw = text.replace(/[\s\u061c\u200e\u200f]/g, "");
  if (!raw) return null;
  for (let i = 0; i < 10; i++)
    raw = raw.replaceAll(format.format(i), String(i));
  const group = symbol("group");
  if (group && !/\s/.test(group) && raw.includes(group)) {
    const [integer, fraction] = raw.split(symbol("decimal") ?? ".");
    if (fraction?.includes(group)) return NaN;
    const chunks = integer.split(group);
    if (!/^[+-]?\d+$/.test(chunks[0])) return NaN;
    if (chunks.slice(1).some((c) => !/^\d{3}$/.test(c))) return NaN;
    raw = raw.replaceAll(group, "");
  }
  raw = raw
    .replace(symbol("minusSign") ?? "-", "-")
    .replace(symbol("decimal") ?? ".", ".");
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw) ? Number(raw) : NaN;
}
export function NumberInput({
  value,
  onValueChange,
  min,
  max,
  step = 1,
  minFractionDigits = 0,
  maxFractionDigits = 2,
  grouping = true,
  prefix,
  unit,
  trailingAddon,
  stepper = false,
  locale = "de-DE",
  invalid = false,
  name,
  onBlur,
  onFocus,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const digits = Math.max(minFractionDigits, maxFractionDigits);
  const format = (n: number | null, edit = false) =>
    n == null
      ? ""
      : new Intl.NumberFormat(locale, {
          useGrouping: !edit && grouping,
          minimumFractionDigits: minFractionDigits,
          maximumFractionDigits: digits,
        }).format(n);
  const current = draft === null ? value : parse(draft, locale);
  const limited = (n: number) =>
    Math.max(
      min ?? -Infinity,
      Math.min(
        max ?? Infinity,
        Number(
          new Intl.NumberFormat("en-US", {
            useGrouping: false,
            maximumFractionDigits: digits,
          }).format(n),
        ),
      ),
    );
  const locked = props.disabled || props.readOnly;
  function bump(direction: number) {
    if (locked) return;
    const start = current != null && Number.isFinite(current) ? current : null;
    const next = limited(
      start === null ? (min ?? 0) : start + direction * step,
    );
    if (draft !== null) setDraft(format(next, true));
    onValueChange(next);
  }
  return (
    <>
      <Input
        {...props}
        inputMode={digits ? "decimal" : "numeric"}
        invalid={invalid || Number.isNaN(current)}
        value={draft ?? format(value)}
        leading={prefix}
        trailingAddon={trailingAddon}
        trailing={
          unit || stepper ? (
            <>
              {unit}
              {stepper && (
                <span className="tk-num-steps">
                  {[1, -1].map((n) => {
                    return (
                      <button
                        key={n}
                        type="button"
                        aria-label={n > 0 ? "Increase" : "Decrease"}
                        disabled={
                          locked ||
                          (current != null &&
                            (n > 0
                              ? current >= (max ?? Infinity)
                              : current <= (min ?? -Infinity)))
                        }
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => bump(n)}
                      >
                        <Icon
                          name={n > 0 ? "chevron-up" : "chevron-down"}
                          size={12}
                        />
                      </button>
                    );
                  })}
                </span>
              )}
            </>
          ) : undefined
        }
        onFocus={(e) => {
          if (!locked) setDraft(format(value, true));
          onFocus?.(e);
        }}
        onChange={(e) => {
          const text = e.target.value;
          setDraft(text);
          const next = parse(text, locale);
          if (next === null || Number.isFinite(next)) onValueChange(next);
        }}
        onBlur={(e) => {
          if (!locked && draft !== null) {
            const n =
              current != null && Number.isFinite(current) ? current : value;
            if (n != null && limited(n) !== value) onValueChange(limited(n));
          }
          setDraft(null);
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (
            !locked &&
            !e.defaultPrevented &&
            ["ArrowUp", "ArrowDown"].includes(e.key)
          ) {
            e.preventDefault();
            bump((e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1));
          }
        }}
      />
      {name && (
        <input
          type="hidden"
          name={name}
          form={props.form}
          disabled={props.disabled}
          value={value ?? ""}
        />
      )}
    </>
  );
}
export interface MoneyInputProps extends Omit<
  NumberInputProps,
  | "value"
  | "onValueChange"
  | "minFractionDigits"
  | "maxFractionDigits"
  | "prefix"
  | "unit"
> {
  valueCents: number | null;
  onValueChange: (cents: number | null) => void;
  currency: string;
}
export function MoneyInput({
  valueCents,
  onValueChange,
  currency,
  locale = "de-DE",
  name,
  ...props
}: MoneyInputProps) {
  const format = new Intl.NumberFormat(locale, { style: "currency", currency });
  const parts = format.formatToParts(1);
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  const scale = 10 ** digits;
  const decimal = new Intl.NumberFormat("en-US", {
    useGrouping: false,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const symbol = parts.find((p) => p.type === "currency")?.value;
  const before =
    parts.findIndex((p) => p.type === "currency") <
    parts.findIndex((p) => p.type === "integer");
  return (
    <>
      <NumberInput
        {...props}
        locale={locale}
        prefix={before ? symbol : undefined}
        unit={before ? undefined : symbol}
        minFractionDigits={digits}
        maxFractionDigits={digits}
        value={valueCents == null ? null : valueCents / scale}
        onValueChange={(n) =>
          onValueChange(
            n == null ? null : Number(decimal.format(n).replace(".", "")),
          )
        }
      />
      {name && (
        <input
          type="hidden"
          name={name}
          form={props.form}
          disabled={props.disabled}
          value={valueCents ?? ""}
        />
      )}
    </>
  );
}
export interface UnitOption {
  value: string;
  label: string;
}
export interface QuantityInputProps extends Omit<
  NumberInputProps,
  "unit" | "trailingAddon"
> {
  unit: string | null;
  units: readonly UnitOption[];
  onUnitChange?: (unit: string) => void;
}
export function QuantityInput({
  unit,
  units,
  onUnitChange,
  maxFractionDigits = 3,
  ...props
}: QuantityInputProps) {
  const label = units.find((o) => o.value === unit)?.label ?? unit ?? "–";
  return (
    <NumberInput
      {...props}
      maxFractionDigits={maxFractionDigits}
      trailingAddon={
        onUnitChange ? (
          <Select
            aria-label="Unit"
            value={unit ?? ""}
            placeholder="–"
            disabled={props.disabled || props.readOnly}
            options={units}
            onValueChange={onUnitChange}
          />
        ) : (
          label
        )
      }
    />
  );
}
