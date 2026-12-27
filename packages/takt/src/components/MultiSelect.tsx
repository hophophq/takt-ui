"use client";
import { useEffect, useId, useRef, useState, Fragment } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Icon } from "./Icon.js";
import {
  position,
  OptionContent,
  type Placement,
  type SelectOption,
} from "./Fields.js";
import { Tag } from "./Tag.js";
export type LoadMultiSelectOptions<V extends string = string> = (
  query: string,
) => Promise<readonly SelectOption<V>[]>;
export interface MultiSelectProps<V extends string = string> {
  value: readonly V[];
  onChange: (value: V[]) => void;
  options?: readonly SelectOption<V>[];
  loadOptions?: LoadMultiSelectOptions<V>;
  debounce?: number;
  placeholder?: string;
  maxTags?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  inputSize?: "sm" | "md";
  disabled?: boolean;
  invalid?: boolean;
  placement?: Placement;
  groupToggle?: boolean;
  chosenFirst?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
}
export function MultiSelect<V extends string>({
  value,
  onChange,
  options = [],
  loadOptions,
  debounce = 250,
  placeholder = "Choose…",
  maxTags = 2,
  searchable = !!loadOptions || options.length > 8,
  searchPlaceholder = "Search…",
  emptyText = "No results",
  inputSize = "md",
  disabled = false,
  invalid = false,
  placement = "bottom-start",
  groupToggle = true,
  chosenFirst = false,
  id,
  className = "",
  "aria-label": label,
}: MultiSelectProps<V>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<V>();
  const [data, setData] = useState<readonly SelectOption<V>[]>([]);
  const [status, setStatus] = useState("");
  const [known, setKnown] = useState(new Map<V, string>());
  const list = useId();
  const loader = useRef(loadOptions);
  useEffect(() => {
    loader.current = loadOptions;
  }, [loadOptions]);
  const remote = !!loadOptions;
  useEffect(() => {
    if (!remote || !open) return;
    let cancelled = false;
    setData([]);
    setStatus("Searching…");
    const timer = setTimeout(async () => {
      try {
        const result = await loader.current?.(query);
        if (!cancelled && result) {
          setData(result);
          setStatus("");
          setKnown(
            (old) =>
              new Map([
                ...old,
                ...result.map((item) => [item.value, item.label] as const),
              ]),
          );
        }
      } catch {
        if (!cancelled) setStatus("Search failed. Try again.");
      }
    }, debounce);
    return () => {
      clearTimeout(timer);
      cancelled = true;
    };
  }, [open, remote, debounce, query]);
  const all = remote ? data : options;
  const visible = all.filter(
    (o) => remote || o.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (chosenFirst)
    visible.sort(
      (a, b) =>
        Number(value.includes(b.value)) - Number(value.includes(a.value)),
    );
  const enabled = visible.filter((o) => !o.disabled);
  const cursor = enabled.find((o) => o.value === active) ?? enabled[0];
  const activeId = cursor ? list + "-" + visible.indexOf(cursor) : undefined;
  useEffect(() => {
    if (open && activeId)
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [open, activeId]);
  function toggle(items: V[]) {
    const chosen = items.every((key) => value.includes(key));
    onChange(
      chosen
        ? value.filter((key) => !items.includes(key))
        : Array.from(new Set([...value, ...items])),
    );
  }
  return (
    <Popover.Root
      open={open && !disabled}
      onOpenChange={(next) => {
        setOpen(next);
        setQuery("");
        setActive(undefined);
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          className={"tk-control tk-picker tk-multiple " + className}
          disabled={disabled}
          id={id}
          aria-invalid={invalid || undefined}
          aria-label={label}
          data-size={inputSize}
        >
          <span>
            {value.length
              ? value
                  .slice(0, maxTags)
                  .map((key) => (
                    <Tag key={key}>
                      {options.find((o) => o.value === key)?.label ??
                        known.get(key) ??
                        key}
                    </Tag>
                  ))
              : placeholder}
            {value.length > maxTags && <Tag>+{value.length - maxTags}</Tag>}
          </span>
          <Icon name="chevron-down" />
        </button>
      </Popover.Trigger>
      <Popover.Content
        {...position(placement)}
        className="tk-menu tk-options"
        sideOffset={4}
        collisionPadding={8}
        aria-label={label ?? placeholder}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          document.getElementById(searchable ? list + "-q" : list)?.focus();
        }}
        onKeyDown={(e) => {
          if (
            e.nativeEvent.isComposing ||
            (e.target as HTMLElement).tagName === "BUTTON" ||
            !cursor
          )
            return;
          const i = enabled.indexOf(cursor),
            n = enabled.length;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setActive(
              enabled[(i + (e.key === "ArrowDown" ? 1 : -1) + n) % n].value,
            );
          }
          if (e.key === "Enter" || (!searchable && e.key === " ")) {
            e.preventDefault();
            toggle([cursor.value]);
          }
        }}
      >
        {searchable && (
          <input
            id={list + "-q"}
            role="combobox"
            aria-expanded
            aria-controls={list}
            aria-activedescendant={activeId}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(undefined);
            }}
          />
        )}
        <div
          role="listbox"
          aria-label={label ?? placeholder}
          id={list}
          aria-multiselectable
          tabIndex={searchable ? -1 : 0}
          aria-activedescendant={searchable ? undefined : activeId}
        >
          {visible.map((o, i) => {
            const group = o.group && visible[i - 1]?.group !== o.group;
            const keys = group
              ? enabled
                  .filter((item) => item.group === o.group)
                  .map((item) => item.value)
              : [];
            return (
              <Fragment key={o.value}>
                {group &&
                  (groupToggle ? (
                    <button
                      className="tk-option-group"
                      type="button"
                      aria-pressed={
                        keys.length > 0 && keys.every((k) => value.includes(k))
                      }
                      onClick={() => toggle(keys)}
                      disabled={!keys.length}
                    >
                      {o.group}
                    </button>
                  ) : (
                    <div className="tk-option-group">{o.group}</div>
                  ))}
                <div
                  role="option"
                  className="tk-item"
                  aria-selected={value.includes(o.value)}
                  aria-disabled={o.disabled}
                  data-disabled={o.disabled || undefined}
                  data-highlighted={cursor === o ? "" : undefined}
                  id={list + "-" + i}
                  onPointerMove={() => {
                    if (!o.disabled) setActive(o.value);
                  }}
                  onClick={() => {
                    if (!o.disabled) toggle([o.value]);
                  }}
                >
                  <OptionContent option={o} />
                  {value.includes(o.value) && (
                    <Icon name="checkmark" size={14} />
                  )}
                </div>
              </Fragment>
            );
          })}
        </div>
        {!visible.length && <div role="status">{status || emptyText}</div>}
      </Popover.Content>
    </Popover.Root>
  );
}
