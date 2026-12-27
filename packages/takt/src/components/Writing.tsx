"use client";
import { type ReactNode, useRef } from "react";
import { Button } from "./Button.js";
import { Icon, type IconProps } from "./Icon.js";
import { Textarea } from "./Fields.js";
import { TitleInput } from "./FieldTools.js";
import Render from "react-markdown";

export interface MarkdownProps {
  text: string;
  allowImages?: boolean;
}
export function Markdown({ text, allowImages = false }: MarkdownProps) {
  return (
    <div className="tk-markdown">
      <Render skipHtml disallowedElements={allowImages ? [] : ["img"]}>
        {text}
      </Render>
    </div>
  );
}

export interface MarkdownInlineProps {
  text: string;
}
export function MarkdownInline({ text }: MarkdownInlineProps) {
  return (
    <span className="tk-markdown">
      <Render
        skipHtml
        allowedElements={["strong", "em", "a", "code", "br"]}
        unwrapDisallowed
      >
        {text}
      </Render>
    </span>
  );
}

export interface RichTextToolbarProps {
  onSelect: (mark: "bold" | "italic" | "code") => void;
  disabled?: boolean;
  label?: string;
}
export function RichTextToolbar({
  onSelect,
  disabled = false,
  label = "Formatting",
}: RichTextToolbarProps) {
  return (
    <div className="tk-lineup" role="group" aria-label={label}>
      {(["bold", "italic", "code"] as const).map((mark) => (
        <Button
          key={mark}
          size="xs"
          aria-label={mark}
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onSelect(mark)}
        >
          {mark === "bold" ? (
            <b>B</b>
          ) : mark === "italic" ? (
            <em>I</em>
          ) : (
            <Icon name="code" />
          )}
        </Button>
      ))}
    </div>
  );
}

export interface RichTextEditorProps {
  value: string;
  onChange: (text: string) => void;
  label?: string;
  disabled?: boolean;
  preview?: boolean;
}
export function RichTextEditor({
  value,
  onChange,
  label = "Body",
  disabled = false,
  preview = true,
}: RichTextEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  return (
    <div className="tk-slab">
      <RichTextToolbar
        disabled={disabled}
        onSelect={(mark) => {
          const el = ref.current!;
          const start = el.selectionStart,
            end = el.selectionEnd;
          const token =
            mark === "bold"
              ? "**"
              : mark === "italic"
                ? "*"
                : String.fromCharCode(96);
          onChange(
            value.slice(0, start) +
              token +
              value.slice(start, end) +
              token +
              value.slice(end),
          );
          requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(start + token.length, end + token.length);
          });
        }}
      />
      <Textarea
        ref={ref}
        aria-label={label}
        disabled={disabled}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {preview && <Markdown text={value} />}
    </div>
  );
}

export interface HtmlEditorProps {
  value: string;
  onChange: (html: string) => void;
  label?: string;
  preview?: boolean;
}
export function HtmlEditor({
  value,
  onChange,
  label = "HTML",
  preview = true,
}: HtmlEditorProps) {
  return (
    <div className="tk-pile">
      <Textarea
        aria-label={label}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {preview && (
        <iframe
          sandbox=""
          title={label + " preview"}
          style={{ width: "100%", border: 0, background: "white" }}
          srcDoc={
            "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'\">" +
            value
          }
        />
      )}
    </div>
  );
}

export interface DocumentEditorProps {
  value: { title: string; body: string };
  onChange: (next: DocumentEditorProps["value"]) => void;
  disabled?: boolean;
}
export function DocumentEditor({
  value,
  onChange,
  disabled = false,
}: DocumentEditorProps) {
  return (
    <div className="tk-pile">
      <TitleInput
        value={value.title}
        disabled={disabled}
        onChange={(title) => onChange({ ...value, title })}
      />
      <RichTextEditor
        value={value.body}
        disabled={disabled}
        onChange={(body) => onChange({ ...value, body })}
      />
    </div>
  );
}

export interface TextDiffProps {
  before: string;
  after: string;
}
export function TextDiff({ before, after }: TextDiffProps) {
  const a = Array.from(before),
    b = Array.from(after);
  let i = 0,
    j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (
    j < Math.min(a.length, b.length) - i &&
    a[a.length - 1 - j] === b[b.length - 1 - j]
  )
    j++;
  return (
    <span style={{ whiteSpace: "pre-wrap" }}>
      {a.slice(0, i)}
      <del className="tk-alert">{a.slice(i, a.length - j)}</del>
      <ins className="tk-good">{b.slice(i, b.length - j)}</ins>
      {a.slice(a.length - j)}
    </span>
  );
}

export interface PaletteGroupProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}
export function PaletteGroup({
  title,
  children,
  defaultOpen = true,
}: PaletteGroupProps) {
  return (
    <details open={defaultOpen}>
      <summary>{title}</summary>
      <div className="tk-pile">{children}</div>
    </details>
  );
}

export interface PaletteItemProps {
  icon: IconProps["name"];
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
}
export function PaletteItem({
  icon,
  label,
  onSelect,
  disabled = false,
}: PaletteItemProps) {
  return (
    <button
      type="button"
      className="tk-row-button"
      draggable={!disabled}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", label)}
      onClick={onSelect}
      disabled={disabled}
    >
      <Icon name={icon} />
      {label}
      <Icon name="grip" />
    </button>
  );
}
