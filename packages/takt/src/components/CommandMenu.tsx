"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon, renderIcon, type IconSource } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Shortcut } from "./Indicators.js";

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: IconSource;
  group?: string;
  keywords?: string;
  leading?: ReactNode;
  end?: ReactNode;
  shortcut?: string | readonly string[];
  onSelect: () => void;
}
export type LoadCommandItems = (
  query: string,
  signal: AbortSignal,
) => Promise<readonly CommandItem[]>;
export interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Local destinations and commands. Include stable IDs, labels and onSelect callbacks. */
  items: readonly CommandItem[];
  /** Optional remote lookup. A new search or closing the menu aborts the previous request. */
  loadItems?: LoadCommandItems;
  minQueryLength?: number;
  /** Register Command+K and Control+K once at the app shell. */
  hotkey?: boolean;
  label?: string;
  placeholder?: string;
  emptyText?: string;
  className?: string;
}

export function CommandMenu({
  open,
  onOpenChange,
  items,
  loadItems,
  minQueryLength = 2,
  hotkey = false,
  label = "Command menu",
  placeholder = "Search commands…",
  emptyText = "No matches",
  className = "",
}: CommandMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);
  useEffect(() => {
    if (!hotkey) return;
    function key(e: KeyboardEvent) {
      if (
        !e.defaultPrevented &&
        !e.repeat &&
        !e.isComposing &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        onOpenChange(!open);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, onOpenChange, hotkey]);
  return (
    <dialog
      ref={dialog}
      className={"tk-command " + className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      {open && (
        <Results
          items={items}
          loadItems={loadItems}
          minQueryLength={minQueryLength}
          placeholder={placeholder}
          emptyText={emptyText}
          close={() => {
            dialog.current?.close();
            onOpenChange(false);
          }}
        />
      )}
    </dialog>
  );
}

function Results({
  items,
  loadItems,
  minQueryLength,
  placeholder,
  emptyText,
  close,
}: Pick<
  CommandMenuProps,
  "items" | "loadItems" | "placeholder" | "emptyText"
> & { minQueryLength: number; close: () => void }) {
  const list = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [remote, setRemote] = useState<{
    query: string;
    items: readonly CommandItem[];
    failed?: boolean;
  }>();
  const text = query.trim();
  const search = loadItems && text.length >= minQueryLength;
  useEffect(() => {
    setRemote(undefined);
    if (!search || !loadItems) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const found = await loadItems(text, controller.signal);
        if (!controller.signal.aborted)
          setRemote({ query: text, items: found });
      } catch {
        if (!controller.signal.aborted)
          setRemote({ query: text, items: [], failed: true });
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, search, loadItems]);
  const terms = text.toLowerCase().split(/\s+/);
  const shown = items.filter((item) => {
    const tokens = [item.label, item.description, item.keywords, item.group]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => tokens.includes(t));
  });
  const result = search && remote?.query === text ? remote : undefined;
  const waiting = search && !result;
  if (result) shown.push(...result.items);
  const index = Math.min(active, shown.length - 1);
  const current = shown[index];
  const selected = current ? list + "-" + index : undefined;
  useEffect(() => {
    if (selected)
      document.getElementById(selected)?.scrollIntoView({ block: "nearest" });
  }, [selected]);
  function run(item: CommandItem) {
    close();
    item.onSelect();
  }
  return (
    <div>
      <div className="tk-command-input">
        <Icon name="magnifier" size={18} />
        <input
          autoFocus
          role="combobox"
          aria-label={placeholder}
          aria-controls={list}
          aria-expanded="true"
          aria-activedescendant={selected}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter") {
              e.preventDefault();
              if (current) run(current);
            } else if (
              current &&
              (e.key === "ArrowDown" || e.key === "ArrowUp")
            ) {
              e.preventDefault();
              setActive(
                (index + shown.length + (e.key === "ArrowDown" ? 1 : -1)) %
                  shown.length,
              );
            }
          }}
        />
        <IconButton
          label="Close"
          icon="close"
          tooltip={false}
          onClick={close}
        />
      </div>
      <div id={list} role="listbox" aria-label="Results" aria-busy={!!waiting}>
        {shown.map((item, i) => (
          <div key={item.id} role="presentation">
            {item.group && shown[i - 1]?.group !== item.group && (
              <div aria-hidden="true" className="tk-command-group">
                {item.group}
              </div>
            )}
            <div
              id={list + "-" + i}
              role="option"
              aria-selected={i === index}
              onMouseMove={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run(item)}
            >
              {item.leading ?? renderIcon(item.icon, 18)}
              <div>
                {item.label}
                {item.description && <small>{item.description}</small>}
              </div>
              {item.end}
              {item.shortcut && <Shortcut keys={item.shortcut} />}
            </div>
          </div>
        ))}
      </div>
      {(waiting || result?.failed || !shown.length) && (
        <div role="status">
          {waiting
            ? "Searching…"
            : result?.failed
              ? "Search failed. Try again."
              : emptyText}
        </div>
      )}
    </div>
  );
}
