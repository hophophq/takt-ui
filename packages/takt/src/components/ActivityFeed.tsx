"use client";
import { useState, type ReactNode } from "react";
import { Timeline, type TimelineItem } from "./Workflow.js";
import { Textarea } from "./Fields.js";
import { Button } from "./Button.js";

export interface ActivityFeedProps {
  /** Notes, events and status changes. Timeline sorts the newest first. */
  items: readonly TimelineItem[];
  /** Save a note and update items in the caller. Reject to retain the draft. */
  onAddNote?: (text: string) => void | Promise<void>;
  /** Extra controls, such as a filter or a link to older activity. */
  children?: ReactNode;
  grouped?: boolean;
  label?: string;
  placeholder?: string;
  emptyText?: string;
  className?: string;
}
export function ActivityFeed({
  items,
  onAddNote,
  children,
  grouped = true,
  label = "Activity",
  placeholder = "Add a note…",
  emptyText = "No activity yet",
  className = "",
}: ActivityFeedProps) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function post() {
    if (!onAddNote || !text.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await onAddNote(text.trim());
      setText("");
    } catch (reason) {
      setError(
        (reason instanceof Error && reason.message) ||
          "Could not add note. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={"tk-activity " + className}>
      {onAddNote && (
        <div className="tk-composer">
          <Textarea
            aria-label="Note"
            rows={2}
            placeholder={placeholder}
            value={text}
            readOnly={busy}
            invalid={!!error}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                (e.metaKey || e.ctrlKey) &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void post();
              }
            }}
          />
          <div>
            {error && <span role="alert">{error}</span>}
            <Button
              icon="plus"
              loading={busy}
              disabled={!text.trim()}
              onClick={post}
            >
              Add note
            </Button>
          </div>
        </div>
      )}
      {items.length ? (
        <Timeline items={items} label={label} grouped={grouped} />
      ) : (
        <div role="status">{emptyText}</div>
      )}
      {children}
    </div>
  );
}
