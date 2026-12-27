"use client";
import { useEffect, useRef, useState, useId, type ReactNode } from "react";
import { renderIcon, type IconSource } from "./Icon.js";
import { IconButton } from "./IconButton.js";
export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  children?: ReactNode;
  footer?: ReactNode;
  headerActions?: ReactNode;
  onConfirm?: () => void;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  side?: "right" | "left" | "bottom";
  mobile?: "side" | "bottom" | "full";
  flush?: boolean;
  className?: string;
}
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  icon,
  children,
  footer,
  headerActions,
  onConfirm,
  size = "md",
  side = "right",
  mobile = "side",
  flush = false,
  className = "",
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={"tk-sheet " + className}
      aria-labelledby={id}
      aria-describedby={description ? id + "-desc" : undefined}
      data-size={size}
      data-side={side}
      data-mobile={mobile}
      data-flush={flush}
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const b = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < b.left ||
          e.clientX > b.right ||
          e.clientY < b.top ||
          e.clientY > b.bottom
        )
          onOpenChange(false);
      }}
      onKeyDown={(e) => {
        if (
          !e.defaultPrevented &&
          onConfirm &&
          e.key === "Enter" &&
          (e.metaKey || e.ctrlKey)
        ) {
          e.preventDefault();
          onConfirm();
        }
      }}
    >
      {open && (
        <>
          <div
            className="tk-handle"
            aria-hidden
            onPointerDown={(e) => {
              drag.current = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerCancel={() => (drag.current = null)}
            onPointerUp={(e) => {
              if (drag.current != null && e.clientY - drag.current > 60)
                onOpenChange(false);
              drag.current = null;
            }}
          />
          <div className="tk-sheet-head">
            {renderIcon(icon, 18)}
            <div>
              <h2 id={id}>{title}</h2>
              {description && (
                <div className="tk-detail" id={id + "-desc"}>
                  {description}
                </div>
              )}
            </div>
            {headerActions}
            <IconButton
              label="Close panel"
              icon="close"
              tooltip={false}
              onClick={() => onOpenChange(false)}
            />
          </div>
          <div className="tk-sheet-body">{children}</div>
          {footer && <div className="tk-sheet-foot">{footer}</div>}
        </>
      )}
    </dialog>
  );
}

export interface FileDropzoneProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  onSelect: (files: File[]) => void;
  title?: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}
function matches(file: File, pattern: string) {
  const type = file.type.toLowerCase();
  if (pattern.startsWith(".")) return file.name.toLowerCase().endsWith(pattern);
  return pattern.endsWith("/*")
    ? type.startsWith(pattern.slice(0, -1))
    : type === pattern;
}
export function FileDropzone({
  accept,
  multiple = false,
  maxSize,
  onSelect,
  title,
  description,
  icon = "upload",
  size = "md",
  disabled = false,
  className = "",
}: FileDropzoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  function receive(list: FileList) {
    if (disabled || !list.length) return;
    const allowed = accept
      ?.toLowerCase()
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const issues: string[] = [];
    const files = Array.from(list).filter((f) => {
      if (allowed?.length && !allowed.some((rule) => matches(f, rule))) {
        issues.push(f.name + " has an unsupported file type.");
        return false;
      }
      if (maxSize != null && f.size > maxSize) {
        issues.push(f.name + " is too large.");
        return false;
      }
      return true;
    });
    if (!multiple && files.length > 1)
      issues.push("Only the first file was selected.");
    setError(issues.join(" "));
    if (files.length) onSelect(multiple ? files : [files[0]]);
  }
  return (
    <div className={"tk-drop " + className} data-size={size}>
      <input
        hidden
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.files) receive(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled}
        data-dragging={dragging}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            e.dataTransfer.dropEffect = disabled ? "none" : "copy";
            setDragging(!disabled);
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(false);
          receive(e.dataTransfer.files);
        }}
        onPaste={(e) => {
          if (
            !e.clipboardData.getData("text/plain") &&
            e.clipboardData.files.length
          ) {
            e.preventDefault();
            receive(e.clipboardData.files);
          }
        }}
      >
        {renderIcon(icon, 20)}
        <span>
          {title ??
            (multiple ? "Choose or drop files" : "Choose or drop a file")}
          {description && <span className="tk-detail">{description}</span>}
        </span>
      </button>
      {error && <div role="alert">{error}</div>}
    </div>
  );
}
