"use client";
import {
  useRef,
  useEffect,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ActionMenu,
  SelectionBar,
  type SelectionBarProps,
} from "./SelectionBar.js";

export interface TableProps extends ComponentPropsWithRef<"table"> {
  "aria-label": string;
  children: ReactNode;
  density?: "compact" | "standard";
  striped?: boolean;
  hoverable?: boolean;
  layout?: "auto" | "fixed";
  compactHeader?: boolean;
  stickyHeader?: boolean;
  maxHeight?: CSSProperties["maxHeight"];
  minWidth?: CSSProperties["minWidth"];
  /** Show a floating SelectionBar for the current selection, outside the scrolling columns. */
  bulkActions?: SelectionBarProps;
}
export function Table({
  density = "standard",
  striped = false,
  hoverable = false,
  layout = "auto",
  compactHeader,
  stickyHeader,
  maxHeight,
  minWidth,
  bulkActions,
  style,
  className = "",
  ...props
}: TableProps) {
  const region = useRef<HTMLDivElement>(null);
  const lastCheck = useRef<HTMLInputElement | null>(null);
  const active = !!bulkActions && bulkActions.count > 0;
  const wasActive = useRef(active);
  useEffect(() => {
    // A successful action may remove its own trigger, or even the selected rows.
    if (
      wasActive.current &&
      !active &&
      document.activeElement === document.body
    ) {
      const check = lastCheck.current;
      (check?.isConnected && !check.disabled ? check : region.current)?.focus({
        preventScroll: true,
      });
    }
    wasActive.current = active;
  }, [active]);
  const grid = (
    <div
      ref={region}
      className="tk-table-scroll"
      tabIndex={0}
      role="region"
      aria-label={props["aria-label"]}
      style={{ maxHeight }}
    >
      <table
        {...props}
        className={("tk-table " + className).trim()}
        style={{ minWidth, ...style }}
        data-layout={layout}
        data-striped={striped}
        data-density={density}
        data-hoverable={hoverable || undefined}
        data-compact-header={compactHeader || undefined}
        data-sticky-header={stickyHeader || undefined}
      />
    </div>
  );
  if (!bulkActions) return grid;
  return (
    <div
      className="tk-table-frame"
      onFocusCapture={(e) => {
        if (
          e.target instanceof HTMLInputElement &&
          e.target.matches(".tk-table-check input")
        )
          lastCheck.current = e.target;
      }}
      onKeyDown={(e) => {
        if (!active || e.key !== "Escape" || e.defaultPrevented) return;
        if (
          e.target === region.current ||
          (e.target as HTMLElement).matches(".tk-table-check input")
        ) {
          e.preventDefault();
          e.stopPropagation();
          bulkActions.onClear();
        }
      }}
    >
      {grid}
      <SelectionBar {...bulkActions} />
    </div>
  );
}
export interface TableHeaderProps extends ComponentPropsWithRef<"thead"> {
  sticky?: boolean;
  compact?: boolean;
}
function Header({ sticky, compact, ...props }: TableHeaderProps) {
  return (
    <thead
      {...props}
      data-sticky={sticky || undefined}
      data-compact={compact || undefined}
    />
  );
}
function Body(props: ComponentPropsWithRef<"tbody">) {
  return <tbody {...props} />;
}
function Footer(props: ComponentPropsWithRef<"tfoot">) {
  return <tfoot {...props} />;
}
function Caption(props: ComponentPropsWithRef<"caption">) {
  return <caption {...props} />;
}
export interface TableRowProps extends ComponentPropsWithRef<"tr"> {
  variant?: "default" | "selected";
  selected?: boolean;
}
function Row({
  variant = "default",
  selected = variant === "selected",
  ...props
}: TableRowProps) {
  return <tr {...props} data-selected={selected || undefined} />;
}
interface Column {
  sticky?: "left" | "right";
  offset?: number;
  align?: "start" | "center" | "end" | "left" | "right";
  truncate?: boolean;
}
function column({
  sticky,
  offset = 0,
  align,
  truncate,
  style,
}: Column & { style?: CSSProperties }) {
  return {
    "data-sticky": sticky,
    "data-align": align,
    "data-truncate": truncate || undefined,
    style: sticky ? { [sticky]: offset, ...style } : style,
  };
}
export interface TableHeadProps
  extends Omit<ComponentPropsWithRef<"th">, "align">, Column {
  width?: CSSProperties["width"];
  sort?: "ascending" | "descending" | "none";
  onSort?: () => void;
}
function Head({
  sticky,
  offset,
  align,
  truncate,
  style,
  width,
  scope = "col",
  sort,
  onSort,
  children,
  ...props
}: TableHeadProps) {
  return (
    <th
      scope={scope}
      aria-sort={sort}
      {...props}
      {...column({
        sticky,
        offset,
        align,
        truncate,
        style: { width, ...style },
      })}
    >
      {onSort ? (
        <button type="button" className="tk-sort" onClick={onSort}>
          {children}
          <span aria-hidden="true">
            {sort === "ascending" ? "↑" : sort === "descending" ? "↓" : "↕"}
          </span>
        </button>
      ) : (
        children
      )}
    </th>
  );
}
export interface TableCellProps
  extends Omit<ComponentPropsWithRef<"td">, "align">, Column {}
function Cell({
  sticky,
  offset,
  align,
  truncate,
  style,
  ...props
}: TableCellProps) {
  return (
    <td {...props} {...column({ sticky, offset, align, truncate, style })} />
  );
}
export interface TableCheckProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "children" | "size" | "onChange" | "checked"
> {
  label: string;
  checked: boolean | "indeterminate";
  onCheckedChange: (checked: boolean) => void;
  /** Handle a Shift-click or Shift+Space separately from a single toggle. */
  onRangeChange?: (checked: boolean) => void;
  sticky?: "left" | "right";
  offset?: number;
}
function checkCell(
  tag: "th" | "td",
  {
    label,
    checked,
    onCheckedChange,
    onRangeChange,
    sticky,
    offset,
    ...props
  }: TableCheckProps,
) {
  const Element = tag;
  return (
    <Element
      className="tk-table-check"
      scope={tag === "th" ? "col" : undefined}
      {...column({ sticky, offset })}
    >
      <label className="tk-choice">
        <input
          {...props}
          type="checkbox"
          className={("tk-check " + (props.className ?? "")).trim()}
          aria-label={label}
          checked={checked === true}
          onKeyDown={(event) => {
            props.onKeyDown?.(event);
            if (
              onRangeChange &&
              event.shiftKey &&
              event.key === " " &&
              !event.defaultPrevented
            ) {
              event.preventDefault();
              if (!event.repeat) onRangeChange(!event.currentTarget.checked);
            }
          }}
          onChange={(event) => {
            const change =
              onRangeChange && (event.nativeEvent as MouseEvent).shiftKey
                ? onRangeChange
                : onCheckedChange;
            change(event.currentTarget.checked);
          }}
          ref={(node) => {
            if (node) node.indeterminate = checked === "indeterminate";
            if (typeof props.ref === "function") return props.ref(node);
            if (props.ref) props.ref.current = node;
          }}
        />
      </label>
    </Element>
  );
}
function CheckHead(props: TableCheckProps) {
  return checkCell("th", props);
}
function CheckCell(props: TableCheckProps) {
  return checkCell("td", props);
}
export interface TableActionsProps {
  /** Name the menu for the record, for example "Actions for Q-014". */
  label: string;
  /** Menu.Item and Menu.Separator elements for this record. */
  children: ReactNode;
  /** Direct controls displayed before the menu. */
  quickActions?: ReactNode;
  /** Pin the action cell to the right edge. Match the header position. */
  sticky?: boolean;
  disabled?: boolean;
  className?: string;
}
function Actions({
  label,
  children,
  quickActions,
  sticky = true,
  disabled = false,
  className = "",
}: TableActionsProps) {
  return (
    <Cell
      className={"tk-table-actions " + className}
      align="end"
      sticky={sticky ? "right" : undefined}
      onClick={(event) => event.stopPropagation()}
    >
      <div>
        {quickActions}
        <ActionMenu compact label={label} disabled={disabled}>
          {children}
        </ActionMenu>
      </div>
    </Cell>
  );
}

export interface TableSelectionOptions<Id extends string | number> {
  /** Selectable row IDs in the current display order. Omit unavailable rows. */
  rowIds: readonly Id[];
  /** Controlled IDs, including selected rows on other pages. */
  selectedIds: readonly Id[];
  /** Receive unique IDs after a toggle, range selection or clear. */
  onSelectionChange: (ids: Id[]) => void;
}

/** Bind controlled IDs to CheckHead and CheckCell. The range anchor survives sorting by ID. */
function useSelection<Id extends string | number>({
  rowIds,
  selectedIds,
  onSelectionChange,
}: TableSelectionOptions<Id>) {
  const anchor = useRef<Id | null>(null);
  useEffect(() => {
    if (!selectedIds.length) anchor.current = null;
  }, [selectedIds.length]);
  const selected = new Set(selectedIds);
  const available = new Set(rowIds);
  let visibleCount = 0;
  for (const id of available) if (selected.has(id)) visibleCount++;
  const checked: TableCheckProps["checked"] =
    visibleCount === 0
      ? false
      : visibleCount === available.size
        ? true
        : "indeterminate";
  function update(ids: Iterable<Id>, added: boolean) {
    const next = new Set(selected);
    for (const id of ids) {
      if (added) next.add(id);
      else next.delete(id);
    }
    onSelectionChange([...next]);
  }
  function selectVisible(next: boolean) {
    anchor.current = null;
    update(available, next);
  }
  function clear() {
    anchor.current = null;
    onSelectionChange([]);
  }
  function cell(id: Id) {
    function toggle(next: boolean, range: boolean) {
      if (!available.has(id)) return;
      const start =
        range && anchor.current !== null ? rowIds.indexOf(anchor.current) : -1;
      if (start < 0) {
        anchor.current = id;
        update([id], next);
      } else {
        const end = rowIds.indexOf(id);
        update(
          rowIds.slice(Math.min(start, end), Math.max(start, end) + 1),
          next,
        );
      }
    }
    return {
      checked: selected.has(id),
      disabled: !available.has(id),
      onCheckedChange: (next: boolean) => toggle(next, false),
      onRangeChange: (next: boolean) => toggle(next, true),
    };
  }
  return {
    count: selected.size,
    isSelected: (id: Id) => selected.has(id),
    clear,
    head: {
      checked,
      disabled: !available.size,
      onCheckedChange: selectVisible,
    } as const,
    cell,
  };
}

export interface TableResizeHandleProps {
  label: string;
  width: number;
  min?: number;
  max?: number;
  onWidthChange: (width: number) => void;
}
function ResizeHandle({
  label,
  width,
  min = 64,
  max = 640,
  onWidthChange,
}: TableResizeHandleProps) {
  const drag = useRef<{ x: number; width: number; id: number } | null>(null);
  const resize = (n: number) =>
    onWidthChange(Math.min(max, Math.max(min, Math.round(n))));
  return (
    <span
      role="separator"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      aria-valuetext={width + " px"}
      tabIndex={0}
      className="tk-resize"
      onPointerDown={(e) => {
        if (e.button !== 0 || drag.current) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, width, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        const start = drag.current;
        if (start && start.id === e.pointerId)
          resize(start.width + e.clientX - start.x);
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 1 : 8;
        if (e.key === "ArrowLeft") resize(width - step);
        else if (e.key === "ArrowRight") resize(width + step);
        else if (e.key === "Home") resize(min);
        else if (e.key === "End") resize(max);
        else return;
        e.preventDefault();
      }}
    />
  );
}
Table.Header = Header;
Table.Body = Body;
Table.Footer = Footer;
Table.Caption = Caption;
Table.Row = Row;
Table.Head = Head;
Table.Cell = Cell;
Table.CheckHead = CheckHead;
Table.CheckCell = CheckCell;
Table.ResizeHandle = ResizeHandle;

Table.Actions = Actions;
Table.useSelection = useSelection;
