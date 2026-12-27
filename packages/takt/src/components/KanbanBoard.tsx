"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import { CountBadge, StatusDot } from "./Indicators.js";
import { ActionMenu } from "./SelectionBar.js";
import { Menu } from "./Menu.js";
import { Button } from "./Button.js";
import type { TagProps } from "./Tag.js";

export interface KanbanColumn {
  id: string;
  label: string;
  hue?: TagProps["hue"];
}
export interface KanbanCard {
  id: string;
  /** ID of the current stage. */
  columnId: string;
  title: string;
  description?: ReactNode;
  meta?: ReactNode;
  /** Prevent stage changes for this record. */
  locked?: boolean;
}
export interface KanbanBoardProps {
  /** Stages in workflow order. */
  columns: readonly KanbanColumn[];
  /** Records in display order with stable IDs. */
  items: readonly KanbanCard[];
  /** Enable drag and the keyboard and touch move menu. Update the record in the caller. */
  onMove?: (id: string, columnId: string) => void;
  /** Open a record when its title is pressed. */
  onOpen?: (id: string) => void;
  /** Offer creation within a specific stage. */
  onAdd?: (columnId: string) => void;
  label?: string;
  emptyText?: string;
  className?: string;
}

export function KanbanBoard({
  columns,
  items,
  onMove,
  onOpen,
  onAdd,
  label = "Board",
  emptyText = "No items",
  className = "",
}: KanbanBoardProps) {
  const prefix = useId();
  const root = useRef<HTMLDivElement>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const source = items.find((item) => item.id === dragged);
  function reset() {
    setDragged(null);
    setOver(null);
  }
  function move(item: KanbanCard, column: KanbanColumn) {
    if (item.locked || !onMove || item.columnId === column.id) return;
    onMove(item.id, column.id);
    // When the move remounts the card, follow it into the destination column.
    requestAnimationFrame(() => {
      const card = Array.from(
        root.current?.querySelectorAll<HTMLElement>("[data-board-id]") ?? [],
      ).find((el) => el.dataset.boardId === item.id);
      (card ?? root.current)?.focus();
    });
  }
  return (
    <div
      ref={root}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={"tk-board " + className}
    >
      {columns.map((col, i) => {
        const rows = items.filter((item) => item.columnId === col.id);
        const heading = prefix + "-" + i;
        return (
          <section
            key={col.id}
            aria-labelledby={heading}
            data-over={over === col.id}
            onDragOver={(e) => {
              if (source) {
                e.preventDefault();
                e.dataTransfer.dropEffect =
                  source.columnId === col.id ? "none" : "move";
                setOver(source.columnId === col.id ? null : col.id);
              }
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                setOver(null);
            }}
            onDrop={(e) => {
              if (source) {
                e.preventDefault();
                move(source, col);
                reset();
              }
            }}
          >
            <div className="tk-board-head">
              {col.hue && <StatusDot hue={col.hue} />}
              <strong id={heading}>{col.label}</strong>
              <CountBadge>{rows.length}</CountBadge>
              {onAdd && (
                <Button
                  variant="ghost"
                  icon="plus"
                  aria-label={"Add to " + col.label}
                  onClick={() => onAdd(col.id)}
                />
              )}
            </div>
            {rows.length === 0 && (
              <div className="tk-board-empty">{emptyText}</div>
            )}
            {rows.map((item) => {
              const movable = !!onMove && !item.locked && columns.length > 1;
              return (
                <article
                  key={item.id}
                  tabIndex={-1}
                  aria-label={item.title}
                  data-board-id={item.id}
                  draggable={movable}
                  onDragStart={(e) => {
                    if (!movable) {
                      e.preventDefault();
                      return;
                    }
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("application/x-takt-card", item.id);
                    setDragged(item.id);
                  }}
                  onDragEnd={reset}
                >
                  <div className="tk-board-title">
                    {onOpen ? (
                      <button type="button" onClick={() => onOpen(item.id)}>
                        {item.title}
                      </button>
                    ) : (
                      <strong>{item.title}</strong>
                    )}
                    {movable && (
                      <ActionMenu compact label={"Move " + item.title}>
                        {columns
                          .filter((other) => other.id !== col.id)
                          .map((other) => (
                            <Menu.Item
                              key={other.id}
                              onSelect={() => move(item, other)}
                            >
                              Move to {other.label}
                            </Menu.Item>
                          ))}
                      </ActionMenu>
                    )}
                  </div>
                  {item.description != null && (
                    <div className="tk-board-summary">{item.description}</div>
                  )}
                  {item.meta != null && (
                    <div className="tk-board-meta">{item.meta}</div>
                  )}
                </article>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
