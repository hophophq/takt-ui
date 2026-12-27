"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ReactElement,
} from "react";
import { Input, Select, Textarea, type SelectOption } from "./Fields.js";
import { Icon } from "./Icon.js";
import { Button } from "./Button.js";
import { Dialog } from "./Overlays.js";
import { Spinner } from "./Indicators.js";

function failure(e: unknown) {
  return e instanceof Error && e.message
    ? e.message
    : "Could not save. Try again.";
}

export interface InlineEditProps {
  /** Current saved text. Empty input saves null. */
  value: string | null;
  /** Persist an edit. Reject to keep the draft open with an error. */
  onSave: (value: string | null) => void | Promise<void>;
  "aria-label": string;
  type?: "text" | "email" | "tel" | "url";
  /** Use a textarea. Save with Command or Control and Enter. */
  multiline?: boolean;
  /** Offer a fixed set of values instead of free text. */
  options?: readonly SelectOption[];
  clearable?: boolean;
  placeholder?: string;
  /** Format the saved value inside the edit button. */
  renderValue?: (value: string) => ReactNode;
  variant?: "value" | "title";
  /** Maximum characters in a text draft. */
  maxLength?: number;
  disabled?: boolean;
  className?: string;
}
export function InlineEdit({
  value,
  onSave,
  "aria-label": label,
  type = "text",
  multiline = false,
  options,
  clearable = true,
  placeholder = "Add",
  renderValue,
  variant = "value",
  maxLength,
  disabled = false,
  className = "",
}: InlineEditProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const settled = useRef(false);
  const restore = useRef(false);
  useEffect(() => {
    if (draft === null && restore.current) {
      trigger.current?.focus();
      restore.current = false;
    }
  }, [draft]);
  function finish(focus: boolean) {
    settled.current = true;
    restore.current = focus;
    setError("");
    setDraft(null);
  }
  async function save(text: string, focus: boolean) {
    if (settled.current || disabled) return;
    const next = (options ? text : text.trim()) || null;
    if (next === value) {
      finish(focus);
      return;
    }
    settled.current = true;
    setSaving(true);
    setError("");
    try {
      await onSave(next);
      finish(focus);
    } catch (e) {
      settled.current = false;
      setError(failure(e));
    } finally {
      setSaving(false);
    }
  }
  const display = value
    ? (renderValue?.(value) ??
      options?.find((o) => o.value === value)?.label ??
      value)
    : placeholder;
  const textProps = {
    "aria-label": label,
    autoFocus: true,
    value: draft ?? "",
    readOnly: saving,
    disabled,
    placeholder,
    maxLength,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDraft(e.target.value),
    onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      e.target.select(),
    onBlur: () => void save(draft ?? "", false),
  };
  return (
    <div
      className={"tk-inline-edit " + className}
      data-variant={variant}
      aria-busy={saving}
      onBlur={(e) => {
        if (!options || draft === null || settled.current || error) return;
        // The listbox opens in a portal outside the inline field.
        if (
          e.currentTarget.contains(e.relatedTarget) ||
          e.relatedTarget?.closest?.(".tk-options")
        )
          return;
        finish(false);
      }}
      onKeyDown={(e) => {
        if (draft === null || saving || e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(true);
        }
        if (
          e.key === "Enter" &&
          !options &&
          (!multiline || e.metaKey || e.ctrlKey)
        ) {
          e.preventDefault();
          e.stopPropagation();
          void save(draft, true);
        }
      }}
    >
      {draft === null ? (
        <button
          ref={trigger}
          type="button"
          aria-label={label}
          disabled={disabled}
          onClick={() => {
            settled.current = false;
            setDraft(value ?? "");
          }}
        >
          <span>{display}</span>
          {!disabled && <Icon name="pencil" size={14} />}
        </button>
      ) : options ? (
        <Select
          aria-label={label}
          autoFocus
          disabled={saving || disabled}
          value={draft}
          placeholder={placeholder}
          options={
            clearable && !options.some((o) => o.value === "")
              ? [{ value: "", label: placeholder }, ...options]
              : options
          }
          onValueChange={(next) => {
            setDraft(next);
            void save(next, true);
          }}
        />
      ) : multiline ? (
        <Textarea {...textProps} />
      ) : (
        <Input {...textProps} type={type} />
      )}
      {saving && <Spinner size="sm" label="Saving" />}
      {error && <div role="alert">{error}</div>}
    </div>
  );
}

export interface ConfirmDialogProps {
  /** A single focusable control that opens the dialog. */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description?: string;
  /** Run only after confirmation. A rejected promise leaves the dialog open. */
  onConfirm: () => void | Promise<void>;
  /** Label of the action that commits the change. */
  confirmLabel?: string;
  /** Label of the action that dismisses the dialog. */
  cancelLabel?: string;
  tone?: "default" | "danger";
  container?: HTMLElement;
  className?: string;
}
export function ConfirmDialog({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  container,
  className = "",
}: ConfirmDialogProps) {
  const [local, setLocal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function change(next: boolean) {
    if (open === undefined) setLocal(next);
    setError("");
    onOpenChange?.(next);
  }
  async function confirm() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      change(false);
    } catch (e) {
      setError(failure(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open={open ?? local}
      onOpenChange={(next) => {
        if (!busy) change(next);
      }}
    >
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Content
        title={title}
        description={description}
        container={container}
        className={"tk-confirm " + className}
        role="alertdialog"
      >
        {error && <div role="alert">{error}</div>}
        <div className="tk-confirm-actions">
          <Dialog.Close>
            <Button disabled={busy}>{cancelLabel}</Button>
          </Dialog.Close>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            onClick={confirm}
            loading={busy}
          >
            {confirmLabel}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog>
  );
}
