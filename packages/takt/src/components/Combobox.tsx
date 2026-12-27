"use client";
import * as Popover from "@radix-ui/react-popover";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { Icon, renderIcon, type IconSource } from "./Icon.js";
import { Spinner } from "./Indicators.js";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string | null;
  tags?: ReactNode;
  icon?: IconSource;
  end?: ReactNode;
}
export interface ComboboxCreate {
  label: string;
  onSelect: (query: string) => void;
}
export type LoadComboboxOptions = (
  query: string,
  signal: AbortSignal,
) => Promise<ComboboxOption[]>;
type Side = "top" | "bottom" | "left" | "right";
type Placement = Side | `${Side}-${"start" | "end"}`;
export interface ComboboxProps {
  value: ComboboxOption | null;
  onChange: (option: ComboboxOption | null) => void;
  loadOptions: LoadComboboxOptions;
  defaultOptions?: readonly ComboboxOption[];
  defaultOptionsLabel?: string;
  minQueryLength?: number;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  clearable?: boolean;
  create?: ComboboxCreate;
  inputSize?: "sm" | "md";
  invalid?: boolean;
  disabled?: boolean;
  placement?: Placement;
  trigger?: ReactElement;
  id?: string;
  className?: string;
  "aria-label"?: string;
}

export function Combobox({
  trigger,
  placement = "bottom-start",
  inputSize = "md",
  invalid = false,
  disabled = false,
  id,
  className = "",
  placeholder = "Choose…",
  "aria-label": label,
  ...props
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [side, align = "center"] = placement.split("-") as [
    Side,
    ("start" | "end")?,
  ];
  return (
    <Popover.Root
      open={open && !disabled}
      onOpenChange={(next) => setOpen(next && !disabled)}
    >
      <Popover.Trigger asChild disabled={disabled}>
        {trigger ?? (
          <button
            id={id}
            type="button"
            aria-label={label}
            aria-invalid={invalid || undefined}
            className={"tk-control tk-picker tk-combobox " + className}
            data-size={inputSize}
            data-empty={!props.value}
          >
            {renderIcon(props.value?.icon)}
            <span>{props.value?.label ?? placeholder}</span>
            <Icon name="chevron-down" />
          </button>
        )}
      </Popover.Trigger>
      <Popover.Content
        side={side}
        align={align}
        sideOffset={4}
        collisionPadding={8}
        className="tk-menu tk-combo-panel"
        data-match={!trigger}
        aria-label={props.searchPlaceholder ?? "Search…"}
      >
        <SearchPanel {...props} close={() => setOpen(false)} />
      </Popover.Content>
    </Popover.Root>
  );
}

function SearchPanel({
  value,
  onChange,
  loadOptions,
  defaultOptions = [],
  defaultOptionsLabel,
  minQueryLength = 2,
  searchPlaceholder = "Search…",
  emptyText = "No matches",
  clearable = false,
  create,
  close,
}: ComboboxProps & { close: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [response, setResponse] = useState<{
    term: string;
    items: ComboboxOption[];
    failed?: boolean;
  }>();
  const list = useId();
  const loader = useRef(loadOptions);
  useEffect(() => {
    loader.current = loadOptions;
  }, [loadOptions]);
  const term = query.trim();
  const searching = term.length >= minQueryLength;
  const ready = searching && response?.term === term;
  const loading = searching && !ready;
  const options = searching ? (ready ? response.items : []) : defaultOptions;
  const count = options.length + Number(!!create);
  const current = active < count ? active : 0;
  const activeId = count ? list + "-" + current : undefined;
  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const items = await loader.current(term, controller.signal);
        if (!controller.signal.aborted) setResponse({ term, items });
      } catch {
        if (!controller.signal.aborted)
          setResponse({ term, items: [], failed: true });
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, searching]);
  useEffect(() => {
    if (activeId)
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeId, options.length]);
  function select(index: number) {
    if (options[index]) onChange(options[index]);
    else if (create && index === options.length) create.onSelect(term);
    else return;
    close();
  }
  function optionProps(index: number) {
    return {
      id: list + "-" + index,
      role: "option",
      "data-highlighted": current === index ? "" : undefined,
      onPointerMove: () => setActive(index),
      onClick: () => select(index),
    };
  }
  const message = loading
    ? "Searching…"
    : ready && response.failed
      ? "Search failed. Try again."
      : !searching
        ? "Type at least " + minQueryLength + " characters"
        : emptyText;
  return (
    <>
      <div className="tk-combo-search">
        <Icon name="magnifier" />
        <input
          role="combobox"
          aria-expanded
          aria-autocomplete="list"
          aria-controls={list}
          aria-activedescendant={activeId}
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(event) => {
            if (event.target.value.trim() !== term) setResponse(undefined);
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              if (count)
                setActive(
                  (current + (event.key === "ArrowDown" ? 1 : -1) + count) %
                    count,
                );
            } else if (event.key === "Enter") {
              event.preventDefault();
              select(current);
            }
          }}
        />
        {loading && <Spinner size="sm" />}
      </div>
      {!searching && !!options.length && defaultOptionsLabel && (
        <div className="tk-combo-label">{defaultOptionsLabel}</div>
      )}
      {!options.length && <div role="status">{message}</div>}
      <div
        role="listbox"
        id={list}
        aria-label={searchPlaceholder}
        aria-busy={loading}
      >
        {options.map(
          ({ value: key, icon, label, description, tags, end }, index) => (
            <div
              key={key}
              {...optionProps(index)}
              className="tk-item"
              aria-selected={key === value?.value}
            >
              {renderIcon(icon)}
              <div>
                {label}
                {description && <small>{description}</small>}
                {tags && <div>{tags}</div>}
              </div>
              {end}
              {key === value?.value && <Icon name="checkmark" />}
            </div>
          ),
        )}
        {create && (
          <div
            {...optionProps(options.length)}
            className="tk-item tk-combo-create"
            aria-selected={false}
          >
            <Icon name="plus" />
            {create.label}
          </div>
        )}
      </div>
      {clearable && value && (
        <button
          type="button"
          className="tk-item tk-combo-clear"
          onClick={() => {
            onChange(null);
            close();
          }}
        >
          Clear selection
        </button>
      )}
    </>
  );
}
