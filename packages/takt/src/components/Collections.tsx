"use client";
import { useRef, useEffect, type ReactNode } from "react";
import { Button } from "./Button.js";
import { CountBadge } from "./Indicators.js";
import { Checkbox, Input, Select, type SelectOption } from "./Fields.js";
import { FilterChips, FilterMenu, type FilterField } from "./Filters.js";
import { Popover } from "./Overlays.js";
import { renderIcon, type IconSource } from "./Icon.js";

export interface DataToolbarProps {
  /** Search text applied by the host to the entire collection. */
  query: string;
  onQueryChange: (query: string) => void;
  searchLabel?: string;
  /** Use the same controlled fields for the picker and active chips. */
  filters?: readonly FilterField[];
  /** A controlled ordering such as newest first or name ascending. */
  sort?: {
    value: string;
    options: readonly SelectOption[];
    onChange: (value: string) => void;
    label?: string;
  };
  /** View controls such as ColumnVisibility or SegmentedControl. */
  children?: ReactNode;
  label?: string;
  className?: string;
}
export function DataToolbar({
  query,
  onQueryChange,
  searchLabel = "Search",
  filters,
  sort,
  children,
  label = "Results controls",
  className = "",
}: DataToolbarProps) {
  return (
    <div
      className={"tk-data-tools " + className}
      role="group"
      aria-label={label}
    >
      <div>
        <Input
          type="search"
          inputSize="sm"
          aria-label={searchLabel}
          leadingIcon="magnifier"
          placeholder={searchLabel}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && query) {
              e.preventDefault();
              e.stopPropagation();
              onQueryChange("");
            }
          }}
        />
        {filters?.length ? <FilterMenu fields={filters} /> : null}
        {sort && (
          <Select
            inputSize="sm"
            aria-label={sort.label ?? "Sort by"}
            value={sort.value}
            onValueChange={sort.onChange}
            options={sort.options}
          />
        )}
        {children}
      </div>
      {filters && (
        <FilterChips
          fields={filters}
          onClear={() =>
            filters.forEach((field) => {
              if (field.value.length) field.onChange([]);
            })
          }
        />
      )}
    </div>
  );
}

export interface PaginationProps {
  /** Current page, starting at one. */
  page: number;
  /** Number of matching records across all pages. */
  total: number;
  /** Records per page. */
  pageSize: number;
  onPageChange: (page: number) => void;
  /** Provide a callback to enable the page size picker. */
  onPageSizeChange?: (size: number) => void;
  pageSizes?: readonly number[];
  label?: string;
  disabled?: boolean;
  className?: string;
}
export function Pagination({
  page,
  total,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizes = [10, 25, 50, 100],
  label = "Pagination",
  disabled = false,
  className = "",
}: PaginationProps) {
  const size = Math.max(1, Math.floor(pageSize));
  const last = Math.max(1, Math.ceil(total / size));
  const current = Math.max(1, Math.min(last, Math.floor(page)));
  const start = Math.max(2, Math.min(current - 1, last - 3));
  const pages =
    last <= 7
      ? Array.from({ length: last }, (_, i) => i + 1)
      : [1, start, start + 1, start + 2, last];
  return (
    <nav className={"tk-pagination " + className} aria-label={label}>
      <span aria-live="polite">
        {total > 0
          ? (current - 1) * size +
            1 +
            "–" +
            Math.min(current * size, total) +
            " of " +
            total
          : "0 results"}
      </span>
      {onPageSizeChange && (
        <Select
          aria-label="Rows per page"
          inputSize="sm"
          value={size}
          disabled={disabled}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {[
            ...new Set([
              size,
              ...pageSizes.filter((n) => Number.isInteger(n) && n > 0),
            ]),
          ]
            .sort((a, b) => a - b)
            .map((n) => (
              <option key={n} value={n}>
                {n} per page
              </option>
            ))}
        </Select>
      )}
      <div>
        <Button
          variant="ghost"
          icon="chevron-left"
          aria-label="Previous page"
          disabled={disabled || current === 1}
          onClick={() => onPageChange(current - 1)}
        />
        <span className="tk-page-numbers">
          {pages.map((n, i) => (
            <span key={n}>
              {n - pages[i - 1] > 1 && <span aria-hidden="true">…</span>}
              <Button
                variant="ghost"
                aria-label={"Page " + n}
                aria-current={current === n ? "page" : undefined}
                disabled={disabled || total <= 0}
                onClick={() => {
                  if (n !== current) onPageChange(n);
                }}
              >
                {n}
              </Button>
            </span>
          ))}
        </span>
        <span className="tk-page-position" aria-current="page">
          {current} / {last}
        </span>
        <Button
          variant="ghost"
          icon="chevron-right"
          aria-label="Next page"
          disabled={disabled || current === last}
          onClick={() => onPageChange(current + 1)}
        />
      </div>
    </nav>
  );
}

export interface SavedView {
  id: string;
  label: string;
  count?: number;
  icon?: IconSource;
  disabled?: boolean;
}
export interface SavedViewsProps {
  /** Named queries. Keep their filters, sorting and persistence in the app. */
  items: readonly SavedView[];
  value: string;
  onChange: (id: string) => void;
  /** Open the host's Save view form with the current query. */
  onSave?: () => void;
  saveLabel?: string;
  label?: string;
  className?: string;
}
export function SavedViews({
  items,
  value,
  onChange,
  onSave,
  saveLabel = "Save view",
  label = "Saved views",
  className = "",
}: SavedViewsProps) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = strip.current;
    const active = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !active) return;
    const { left, right } = row.getBoundingClientRect();
    const target = active.getBoundingClientRect();
    if (target.left < left) row.scrollLeft += target.left - left;
    else if (target.right > right) row.scrollLeft += target.right - right;
  }, [value]);

  return (
    <div
      role="group"
      aria-label={label}
      className={"tk-saved-views " + className}
    >
      <div ref={strip}>
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={value === item.id}
            disabled={item.disabled}
            onClick={() => onChange(item.id)}
          >
            {renderIcon(item.icon, 15)}
            {item.label}
            {item.count != null && <CountBadge>{item.count}</CountBadge>}
          </button>
        ))}
      </div>
      {onSave && (
        <Button variant="ghost" icon="plus" onClick={onSave}>
          {saveLabel}
        </Button>
      )}
    </div>
  );
}

export interface VisibilityColumn {
  id: string;
  label: string;
  /** Always displayed, for example the record identifier. */
  required?: boolean;
}
export interface ColumnVisibilityProps {
  /** Supply columns in display order. */
  columns: readonly VisibilityColumn[];
  /** IDs of visible columns, including required IDs. */
  value: readonly string[];
  /** Render the same ordered set of header and body cells. */
  onChange: (ids: string[]) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}
export function ColumnVisibility({
  columns,
  value,
  onChange,
  label = "Columns",
  disabled = false,
  className = "",
}: ColumnVisibilityProps) {
  const visible = columns.filter((c) => c.required || value.includes(c.id));
  return (
    <Popover>
      <Popover.Trigger
        render={
          <Button
            className={className}
            icon="columns"
            disabled={disabled || !columns.length}
            collapsible="phone"
          >
            {label}
          </Button>
        }
      />
      <Popover.Content
        aria-label={label}
        className="tk-filter-panel"
        align="end"
      >
        <div className="tk-filter-values">
          <strong>{label}</strong>
          <div role="group" aria-label="Visible columns">
            {columns.map((c) => {
              const checked = visible.includes(c);
              return (
                <Checkbox
                  key={c.id}
                  label={c.label}
                  checked={checked}
                  disabled={c.required || (checked && visible.length === 1)}
                  onChange={() =>
                    onChange(
                      columns
                        .filter((other) =>
                          other === c ? !checked : visible.includes(other),
                        )
                        .map((other) => other.id),
                    )
                  }
                />
              );
            })}
          </div>
          <Button
            variant="ghost"
            disabled={visible.length === columns.length}
            onClick={() => onChange(columns.map((c) => c.id))}
          >
            Show all
          </Button>
        </div>
      </Popover.Content>
    </Popover>
  );
}
