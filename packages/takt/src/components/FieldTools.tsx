"use client";
import { type ReactNode, useState, useRef, useEffect, useId } from "react";
import { Button } from "./Button.js";
import { Checkbox, Input, Textarea } from "./Fields.js";
import { Combobox, type ComboboxProps } from "./Combobox.js";
import { IconButton } from "./IconButton.js";
import { RadioGroup, type RadioGroupProps } from "./Choices.js";
import { StatusLine } from "./Indicators.js";

export interface OptionalFieldsProps {
  fields: readonly {
    id: string;
    label: string;
    hidden?: boolean;
    control: ReactNode;
    onAdd?: () => void;
  }[];
  label?: string;
}
export function OptionalFields({
  fields,
  label = "Optional fields",
}: OptionalFieldsProps) {
  const [shown, set] = useState<string[]>([]);
  return (
    <div className="tk-pile" role="group" aria-label={label}>
      {fields
        .filter((f) => !f.hidden || shown.includes(f.id))
        .map((f) => (
          <div key={f.id}>{f.control}</div>
        ))}
      <div className="tk-lineup">
        {fields
          .filter((f) => f.hidden && !shown.includes(f.id))
          .map((f) => (
            <Button
              variant="dashed"
              icon="plus"
              key={f.id}
              onClick={() => {
                set([...shown, f.id]);
                f.onAdd?.();
              }}
            >
              {f.label}
            </Button>
          ))}
      </div>
    </div>
  );
}

export interface FieldRowsProps {
  rows: readonly { id: string; fields: ReactNode }[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  min?: number;
  max?: number;
  label?: string;
}
export function FieldRows({
  rows,
  onAdd,
  onRemove,
  min = 0,
  max,
  label = "Add row",
}: FieldRowsProps) {
  const root = useRef<HTMLDivElement>(null);
  const adding = useRef(false);
  useEffect(() => {
    if (adding.current)
      root.current
        ?.querySelector<HTMLElement>(
          "[data-field-row]:last-child :is(input,textarea,select)",
        )
        ?.focus();
    adding.current = false;
  }, [rows.length]);
  return (
    <div className="tk-pile">
      <div className="tk-pile" ref={root}>
        {rows.map((r, i) => (
          <div data-field-row key={r.id} className="tk-lineup">
            <div className="tk-spread">{r.fields}</div>
            <IconButton
              icon="trash"
              label={"Remove row " + (i + 1)}
              disabled={rows.length <= min}
              onClick={() => onRemove(r.id)}
            />
          </div>
        ))}
      </div>
      <Button
        icon="plus"
        disabled={max !== undefined && rows.length >= max}
        onClick={() => {
          adding.current = true;
          onAdd();
        }}
      >
        {label}
      </Button>
    </div>
  );
}

export interface TokenInputProps {
  value: readonly string[];
  onChange: (values: string[]) => void;
  label: string;
  disabled?: boolean;
  placeholder?: string;
}
export function TokenInput({
  value,
  onChange,
  label,
  disabled = false,
  placeholder = "Add a value",
}: TokenInputProps) {
  const [draft, set] = useState("");
  function add(raw: string) {
    const items = raw
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length) onChange([...new Set([...value, ...items])]);
    set("");
  }
  return (
    <div className="tk-pile">
      <div className="tk-lineup">
        {value.map((v) => (
          <Button
            size="xs"
            key={v}
            iconRight="close"
            disabled={disabled}
            aria-label={"Remove " + v}
            onClick={() => onChange(value.filter((x) => x !== v))}
          >
            {v}
          </Button>
        ))}
      </div>
      <Input
        label={label}
        disabled={disabled}
        placeholder={placeholder}
        value={draft}
        onChange={(e) => set(e.target.value)}
        onBlur={() => add(draft)}
        onPaste={(e) => {
          const s = e.clipboardData.getData("text");
          if (/[,;\n]/.test(s)) {
            e.preventDefault();
            add(draft + s);
          }
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (["Enter", ",", ";"].includes(e.key)) {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft)
            onChange(value.slice(0, -1));
        }}
      />
    </div>
  );
}

export interface SuggestInputProps {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}
export function SuggestInput({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: SuggestInputProps) {
  const id = useId();
  return (
    <>
      <Input
        label={label}
        list={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
      <datalist id={id}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </>
  );
}

export interface SaveBarProps {
  visible: boolean;
  onSave: () => void;
  onDiscard: () => void;
  message?: string;
  saving?: boolean;
  warnOnLeave?: boolean;
}
export function SaveBar({
  visible,
  onSave,
  onDiscard,
  message = "Unsaved changes",
  saving = false,
  warnOnLeave = false,
}: SaveBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!visible) return;
    function save(e: globalThis.KeyboardEvent) {
      const form = ref.current?.closest("form");
      if (
        (form
          ? form.contains(e.target as Node)
          : ref.current?.contains(e.target as Node)) &&
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "s"
      ) {
        e.preventDefault();
        if (!saving) onSave();
      }
    }
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    document.addEventListener("keydown", save);
    if (warnOnLeave) window.addEventListener("beforeunload", warn);
    return () => {
      document.removeEventListener("keydown", save);
      window.removeEventListener("beforeunload", warn);
    };
  }, [visible, onSave, saving, warnOnLeave]);
  return visible ? (
    <div
      className="tk-between tk-inset tk-save-bar"
      data-bottom-bar=""
      ref={ref}
    >
      {message}
      <div className="tk-lineup">
        <Button variant="ghost" disabled={saving} onClick={onDiscard}>
          Discard
        </Button>
        <Button variant="primary" loading={saving} onClick={onSave}>
          Save
        </Button>
      </div>
    </div>
  ) : null;
}

export interface SaveStatusProps {
  state: "saved" | "pending" | "saving" | "failed" | "conflict" | "invalid";
  message?: string;
  onRetry?: () => void;
}
export function SaveStatus({ state, message, onRetry }: SaveStatusProps) {
  const error = ["failed", "conflict", "invalid"].includes(state);
  return (
    <StatusLine
      busy={state === "saving"}
      size="xs"
      hue={error ? "red" : state === "saved" ? "green" : "amber"}
    >
      {message ??
        {
          saved: "Saved",
          pending: "Pending",
          saving: "Saving…",
          failed: "Save failed",
          conflict: "Changes conflict",
          invalid: "Check your entries",
        }[state]}
      {error && onRetry && (
        <Button size="xs" onClick={onRetry}>
          Retry
        </Button>
      )}
    </StatusLine>
  );
}

export interface ErrorSummaryProps {
  errors: readonly { id: string; message: string }[];
  title?: string;
}
export function ErrorSummary({
  errors,
  title = "Check the following fields",
}: ErrorSummaryProps) {
  if (!errors.length) return null;
  return (
    <div className="tk-pile" role="alert">
      <strong className="tk-alert">{title}</strong>
      {errors.map((e) => (
        <a
          key={e.id}
          className="tk-back-link"
          href={"#" + e.id}
          onClick={() => document.getElementById(e.id)?.focus()}
        >
          {e.message}
        </a>
      ))}
    </div>
  );
}

export interface AddressFieldsProps {
  value: { street: string; postalCode: string; city: string; country: string };
  onChange: (address: AddressFieldsProps["value"]) => void;
  disabled?: boolean;
}
export function AddressFields({
  value,
  onChange,
  disabled = false,
}: AddressFieldsProps) {
  return (
    <div className="tk-pile">
      {(["street", "postalCode", "city", "country"] as const).map(
        (field, i) => (
          <Input
            key={field}
            label={["Street", "Postal code", "City", "Country"][i]}
            autoComplete={
              [
                "street-address",
                "postal-code",
                "address-level2",
                "country-name",
              ][i]
            }
            disabled={disabled}
            value={value[field]}
            onChange={(e) => onChange({ ...value, [field]: e.target.value })}
          />
        ),
      )}
    </div>
  );
}

export interface AddressSearchInputProps {
  value: ComboboxProps["value"];
  onChange: ComboboxProps["onChange"];
  loadOptions: ComboboxProps["loadOptions"];
  placeholder?: string;
  disabled?: boolean;
}
export function AddressSearchInput({
  value,
  onChange,
  loadOptions,
  placeholder = "Find address",
  disabled = false,
}: AddressSearchInputProps) {
  return (
    <Combobox
      aria-label={placeholder}
      value={value}
      onChange={onChange}
      loadOptions={loadOptions}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
}

export interface OfferListProps {
  options: RadioGroupProps["options"];
  value: string | null;
  onChange: (id: string) => void;
  label?: string;
}
export function OfferList({
  options,
  value,
  onChange,
  label = "Offers",
}: OfferListProps) {
  return (
    <RadioGroup
      aria-label={label}
      variant="cards"
      options={options}
      value={value}
      onChange={onChange}
    />
  );
}

export interface AccessMatrixProps {
  rows: readonly string[];
  columns: readonly string[];
  value: readonly (readonly boolean[])[];
  onChange: (row: number, column: number, checked: boolean) => void;
  disabled?: boolean;
}
export function AccessMatrix({
  rows,
  columns,
  value,
  onChange,
  disabled = false,
}: AccessMatrixProps) {
  return (
    <div className="tk-window">
      <table>
        <thead>
          <tr>
            <th>Resource</th>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r}>
              <th scope="row">{r}</th>
              {columns.map((c, j) => (
                <td key={c}>
                  <Checkbox
                    label=""
                    disabled={disabled}
                    aria-label={r + " " + c}
                    checked={value[i]?.[j] ?? false}
                    onChange={(e) => onChange(i, j, e.target.checked)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface TitleInputProps {
  size?: "md" | "lg";
  value: string;
  onChange: (text: string) => void;
  label?: string;
  multiline?: boolean;
  disabled?: boolean;
}
export function TitleInput({
  value,
  onChange,
  label = "Title",
  size = "md",
  multiline = false,
  disabled = false,
}: TitleInputProps) {
  const props = {
    "aria-label": label,
    value,
    disabled,
    className: "tk-title-entry",
    "data-title-size": size,
    variant: "plain" as const,
  };
  return multiline ? (
    <Textarea
      {...props}
      rows={1}
      autoResize
      onChange={(e) => onChange(e.target.value.replace(/[\r\n]+/g, " "))}
    />
  ) : (
    <Input {...props} onChange={(e) => onChange(e.target.value)} />
  );
}
