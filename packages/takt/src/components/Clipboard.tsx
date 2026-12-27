"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Button, type ButtonProps } from "./Button.js";
import { IconButton } from "./IconButton.js";
import { Icon } from "./Icon.js";
import { Toast } from "./Toast.js";

export interface CopyButtonProps {
  value: string;
  label?: string;
  copiedMessage?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  children?: ReactNode;
}
export function CopyButton({
  value,
  label = "Copy",
  copiedMessage = "Copied",
  variant = "ghost",
  size = "sm",
  className,
  children,
}: CopyButtonProps) {
  const [result, setResult] = useState<{ ok: boolean }>();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    if (!result?.ok) return;
    const timer = setTimeout(() => setChecked(false), 1500);
    return () => clearTimeout(timer);
  }, [result]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setChecked(true);
      setResult({ ok: true });
    } catch {
      setChecked(false);
      setResult({ ok: false });
    }
  }
  const icon = checked ? "checkmark" : "copy";
  const props = { className, size, variant, onClick: copy };
  return (
    <>
      {children != null ? (
        <Button {...props} icon={<Icon name={icon} />}>
          {children}
        </Button>
      ) : (
        <IconButton {...props} icon={icon} label={label} />
      )}
      {result && (
        <Toast.Provider>
          <Toast
            open
            onOpenChange={(open) => {
              if (!open) {
                setChecked(false);
                setResult(undefined);
              }
            }}
            title={result.ok ? copiedMessage : "Could not copy"}
            variant={result.ok ? "success" : "error"}
            description={
              result.ok
                ? undefined
                : "Check clipboard permissions or copy the text manually."
            }
          />
        </Toast.Provider>
      )}
    </>
  );
}
export interface CodeBlockProps {
  code: string;
  language?: string;
  title?: ReactNode;
  wrap?: boolean;
  copyable?: boolean;
  actions?: ReactNode;
  className?: string;
}
export function CodeBlock({
  code,
  language,
  title,
  wrap = false,
  copyable = true,
  actions,
  className = "",
}: CodeBlockProps) {
  const heading = title ?? language;
  return (
    <div className={"tk-code " + className} data-wrap={wrap}>
      {(heading || copyable || actions) && (
        <div>
          <span>{heading}</span>
          {actions}
          {copyable && <CopyButton value={code} size="xs" label="Copy code" />}
        </div>
      )}
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
