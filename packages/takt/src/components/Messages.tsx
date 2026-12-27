"use client";
import { type ReactNode, useState } from "react";
import { Avatar } from "./Avatar.js";
import { Button } from "./Button.js";
import { Input, Textarea } from "./Fields.js";
import { Popover } from "./Overlays.js";
import { Tag } from "./Tag.js";
import { FileList } from "./Media.js";

export interface EmojiPickerProps {
  onSelect: (symbol: string) => void;
  placeholder?: string;
  items?: readonly { name: string; symbol: string }[];
}
export function EmojiPicker({
  onSelect,
  placeholder = "Find emoji",
  items,
}: EmojiPickerProps) {
  const [q, set] = useState("");
  const list = items ?? [
    { name: "Smile", symbol: "🙂" },
    { name: "Thanks", symbol: "🙏" },
    { name: "Heart", symbol: "❤️" },
    { name: "Done", symbol: "✅" },
    { name: "Thumbs up", symbol: "👍" },
    { name: "Celebrate", symbol: "🎉" },
  ];
  return (
    <div className="tk-pile">
      <Input
        aria-label={placeholder}
        placeholder={placeholder}
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <div className="tk-lineup">
        {list
          .filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
          .map((i) => (
            <Button
              key={i.symbol}
              aria-label={i.name}
              onClick={() => onSelect(i.symbol)}
            >
              {i.symbol}
            </Button>
          ))}
      </div>
    </div>
  );
}

export interface EmojiButtonProps {
  onSelect: (symbol: string) => void;
  disabled?: boolean;
  label?: string;
}
export function EmojiButton({
  onSelect,
  disabled = false,
  label = "Add emoji",
}: EmojiButtonProps) {
  const [open, set] = useState(false);
  return (
    <Popover open={open} onOpenChange={set}>
      <Popover.Trigger
        render={
          <Button disabled={disabled} aria-label={label}>
            ☺
          </Button>
        }
      />
      <Popover.Content aria-label={label}>
        <EmojiPicker
          onSelect={(s) => {
            onSelect(s);
            set(false);
          }}
        />
      </Popover.Content>
    </Popover>
  );
}

export interface MessageProps {
  author: string;
  children: ReactNode;
  time?: string;
  actions?: ReactNode;
  own?: boolean;
  layout?: "channel" | "bubble";
  reactions?: ReactNode;
}
export function Message({
  author,
  children,
  time,
  actions,
  own = false,
  layout = "channel",
  reactions,
}: MessageProps) {
  const bubble = layout === "bubble";
  return (
    <article
      className="tk-lineup tk-message"
      data-layout={layout}
      data-own={own}
    >
      {(!bubble || !own) && (
        <Avatar name={author} size={bubble ? 28 : 32} colorful />
      )}
      <div className="tk-message-copy">
        <div className="tk-message-author">
          <strong>{author}</strong>
          {!bubble && time && <time>{time}</time>}
          {actions}
        </div>
        <div className="tk-message-body">{children}</div>
        {bubble && time && <time>{time}</time>}
        {reactions}
      </div>
    </article>
  );
}

export interface MessageListProps {
  children: ReactNode;
  label?: string;
  maxHeight?: number;
}
export function MessageList({
  children,
  label = "Messages",
  maxHeight = 360,
}: MessageListProps) {
  return (
    <div
      className="tk-pile tk-inset"
      role="log"
      tabIndex={0}
      aria-label={label}
      style={{ maxHeight, overflowY: "auto" }}
    >
      {children}
    </div>
  );
}

export interface NewItemsPillProps {
  count: number;
  onClick: () => void;
  label?: string;
}
export function NewItemsPill({
  count,
  onClick,
  label = "New messages",
}: NewItemsPillProps) {
  if (count <= 0) return null;
  return (
    <Button
      className="tk-chip"
      variant="primary"
      icon="chevron-down"
      onClick={onClick}
    >
      {label} · {count}
    </Button>
  );
}

export interface ComposerFileListProps {
  files: readonly { name: string; size: number }[];
  onRemove: (index: number) => void;
  emptyText?: string;
}
export function ComposerFileList({
  files,
  onRemove,
  emptyText = "No attachments",
}: ComposerFileListProps) {
  return (
    <FileList
      emptyText={emptyText}
      items={files.map((f, i) => ({
        id: String(i),
        name: f.name,
        meta: Math.ceil(f.size / 1024) + " KB",
      }))}
      onRemove={(id) => onRemove(Number(id))}
    />
  );
}

export interface MessageComposerProps {
  onSend: (value: string) => void | Promise<void>;
  placeholder?: string;
  disabled?: boolean;
  children?: ReactNode;
  label?: string;
  multiline?: boolean;
}
export function MessageComposer({
  onSend,
  placeholder = "Write a message",
  disabled = false,
  children,
  label = "Send",
  multiline = false,
}: MessageComposerProps) {
  const [draft, set] = useState("");
  const [sending, busy] = useState(false);
  const [failed, fail] = useState(false);
  async function send() {
    if (!draft.trim() || sending || disabled) return;
    busy(true);
    fail(false);
    try {
      await onSend(draft.trim());
      set("");
    } catch {
      fail(true);
    } finally {
      busy(false);
    }
  }
  return (
    <div className="tk-slab">
      <Textarea
        autoResize
        aria-label={placeholder}
        placeholder={placeholder}
        value={draft}
        disabled={disabled || sending}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (
            !e.nativeEvent.isComposing &&
            e.key === "Enter" &&
            !e.shiftKey &&
            (!multiline || e.metaKey || e.ctrlKey)
          ) {
            e.preventDefault();
            void send();
          }
        }}
      />
      {children}
      {failed && <span role="alert">Could not send. Try again.</span>}
      <div className="tk-between">
        <EmojiButton
          disabled={disabled || sending}
          onSelect={(s) => set(draft + s)}
        />
        <Button
          icon="send"
          variant="primary"
          loading={sending}
          disabled={disabled || !draft.trim()}
          onClick={send}
        >
          {label}
        </Button>
      </div>
    </div>
  );
}

export interface MentionProps {
  name: string;
  href?: string;
  channel?: boolean;
}
export function Mention({ name, href, channel = false }: MentionProps) {
  const label = (
    <Tag hue="blue">
      {channel ? "#" : "@"}
      {name}
    </Tag>
  );
  return href ? <a href={href}>{label}</a> : label;
}
