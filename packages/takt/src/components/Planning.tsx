"use client";
import { type ReactNode } from "react";
import { Button } from "./Button.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Menu } from "./Menu.js";
import { StatusDot } from "./Indicators.js";
import { Tag, type TagProps } from "./Tag.js";
import { MenuSub } from "./MenuExtras.js";
import { LoadingState } from "./Setup.js";
export interface ScheduledEvent {
  id: string;
  date: string;
  title: string;
  start: string;
  end: string;
  hue?: TagProps["hue"];
}
function isoDay(start: string, n: number) {
  const d = new Date(start + "T12:00Z");
  if (!Number.isFinite(+d)) return "";
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function EventEntry({
  event,
  onSelect,
}: {
  event: ScheduledEvent;
  onSelect?: (id: string) => void;
}) {
  const line = (
    <>
      <StatusDot hue={event.hue ?? "blue"} />
      {event.start}–{event.end} {event.title}
    </>
  );
  return onSelect ? (
    <button
      type="button"
      className="tk-row-button"
      onClick={() => onSelect(event.id)}
    >
      {line}
    </button>
  ) : (
    <span className="tk-lineup">{line}</span>
  );
}

export interface CalendarToolbarProps {
  title: string;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  actions?: ReactNode;
}
export function CalendarToolbar({
  title,
  onPrevious,
  onNext,
  onToday,
  actions,
}: CalendarToolbarProps) {
  return (
    <div className="tk-between">
      <b>{title}</b>
      <div className="tk-lineup">
        <IconButton
          icon="chevron-left"
          label="Previous period"
          onClick={onPrevious}
        />
        <Button onClick={onToday}>Today</Button>
        <IconButton icon="chevron-right" label="Next period" onClick={onNext} />
        {actions}
      </div>
    </div>
  );
}

export interface WeekCalendarProps {
  startDate: string;
  events: readonly ScheduledEvent[];
  days?: number;
  onSelect?: (id: string) => void;
  onSlot?: (date: string, hour: number) => void;
  start?: number;
  end?: number;
}
export function WeekCalendar({
  startDate,
  events,
  days = 7,
  onSelect,
  onSlot,
  start = 8,
  end = 18,
}: WeekCalendarProps) {
  const dates = Array.from({ length: Math.min(7, days) }, (_, i) =>
    isoDay(startDate, i),
  );
  return (
    <div className="tk-window">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            {dates.map((d) => (
              <th key={d}>{d.slice(5)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from(
            { length: Math.min(24, end - start) },
            (_, i) => i + start,
          ).map((h) => (
            <tr key={h}>
              <th>{h}:00</th>
              {dates.map((d) => {
                const list = events.filter(
                  (e) => e.date === d && Number(e.start.split(":")[0]) === h,
                );
                return (
                  <td key={d}>
                    {list.map((e) => (
                      <EventEntry key={e.id} event={e} onSelect={onSelect} />
                    ))}
                    {!list.length && onSlot && (
                      <IconButton
                        label={"Add at " + d + " " + h}
                        icon="plus"
                        onClick={() => onSlot(d, h)}
                      />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface MonthCalendarProps {
  month: string;
  events: readonly ScheduledEvent[];
  onSelect?: (date: string) => void;
  value?: string;
  locale?: string;
}
export function MonthCalendar({
  month,
  events,
  onSelect,
  value,
  locale = "en",
}: MonthCalendarProps) {
  const first = month.slice(0, 7) + "-01";
  const offset = (new Date(first + "T12:00Z").getUTCDay() + 6) % 7;
  if (!Number.isFinite(offset)) return null;
  return (
    <div className="tk-window">
      <table className="tk-month">
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, i) => (
              <th key={i}>
                {new Date(isoDay(first, i - offset)).toLocaleDateString(
                  locale,
                  { timeZone: "UTC", weekday: "narrow" },
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, r) => (
            <tr key={r}>
              {Array.from({ length: 7 }, (_, c) => {
                const d = isoDay(first, r * 7 + c - offset);
                const list = events.filter((e) => e.date === d);
                return (
                  <td key={d}>
                    <button
                      type="button"
                      className="tk-row-button"
                      aria-label={[d, ...list.map((e) => e.title)].join(" ")}
                      title={list.map((e) => e.title).join(", ")}
                      aria-pressed={value === d}
                      onClick={() => onSelect?.(d)}
                      style={{
                        opacity: d.slice(0, 7) === first.slice(0, 7) ? 1 : 0.55,
                      }}
                    >
                      {Number(d.slice(8))}
                      {list.length > 0 && (
                        <StatusDot hue={list[0].hue ?? "blue"} />
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface EventStatusLegendProps {
  statuses: readonly { label: string; hue: NonNullable<TagProps["hue"]> }[];
  label?: string;
}
export function EventStatusLegend({
  statuses,
  label = "Event status",
}: EventStatusLegendProps) {
  return (
    <div className="tk-lineup" role="group" aria-label={label}>
      {statuses.map((s) => (
        <Tag key={s.label} hue={s.hue} dot>
          {s.label}
        </Tag>
      ))}
    </div>
  );
}

export interface SuggestionListProps {
  items: readonly { id: string; title: string; description?: string }[];
  onSelect: (id: string) => void;
  loading?: boolean;
}
export function SuggestionList({
  items,
  onSelect,
  loading = false,
}: SuggestionListProps) {
  if (loading) return <LoadingState />;
  return (
    <div className="tk-pile">
      {items.map((i) => (
        <button
          type="button"
          className="tk-row-button"
          key={i.id}
          onClick={() => onSelect(i.id)}
        >
          <Icon name="lightbulb" />
          <span>
            {i.title}
            <small className="tk-subtext">{i.description}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

function clockTime(hours: number) {
  const minutes = Math.round(hours * 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return pad(Math.floor(minutes / 60)) + ":" + pad(minutes % 60);
}

export interface DayStripProps {
  events: readonly { id: string; start: number; end: number; title: string }[];
  start?: number;
  end?: number;
  onSelect?: (id: string) => void;
  compact?: boolean;
}
export function DayStrip({
  events,
  start = 8,
  end = 18,
  onSelect,
  compact = false,
}: DayStripProps) {
  const span = end - start;
  if (!Number.isFinite(span) || span <= 0) return null;
  const row = compact ? 26 : 42;
  // Place visible intervals in time order. Adjacent events can share a row.
  const ends: number[] = [];
  const visible = events
    .filter(
      (e) =>
        Number.isFinite(e.start) &&
        Number.isFinite(e.end) &&
        e.start < e.end &&
        e.start < end &&
        e.end > start,
    )
    .sort((a, b) => a.start - b.start)
    .map((event) => {
      const free = ends.findIndex((until) => until <= event.start);
      const lane = free === -1 ? ends.length : free;
      ends[lane] = event.end;
      return { event, lane };
    });
  return (
    <div
      className="tk-strip"
      style={{
        height: row * Math.max(1, ends.length),
        backgroundSize: 100 / span + "% 100%",
      }}
    >
      {visible.map(({ event: e, lane }) => {
        const left = Math.max(start, e.start),
          right = Math.min(end, e.end);
        const inset = compact ? 1 : 2;
        const style = {
          top: lane * row + inset,
          height: row - inset * 2,
          left: (100 * (left - start)) / span + "%",
          width: (100 * (right - left)) / span + "%",
        };
        const label =
          e.title + " " + clockTime(e.start) + "–" + clockTime(e.end);
        return onSelect ? (
          <button
            key={e.id}
            type="button"
            aria-label={label}
            title={label}
            style={style}
            onClick={() => onSelect(e.id)}
          >
            {e.title}
          </button>
        ) : (
          <span key={e.id} title={label} style={style}>
            {e.title}
          </span>
        );
      })}
    </div>
  );
}

export interface ResourceTimelineProps {
  resources: readonly { id: string; label: string }[];
  events: readonly {
    id: string;
    resourceId: string;
    start: number;
    end: number;
    title: string;
  }[];
  start?: number;
  end?: number;
  onSelect?: (id: string) => void;
  onAssign?: (id: string, resource: string) => void;
  compact?: boolean;
}
export function ResourceTimeline({
  resources,
  events,
  start = 8,
  end = 18,
  onSelect,
  onAssign,
  compact = false,
}: ResourceTimelineProps) {
  if (!Number.isFinite(end - start) || end <= start) return null;
  return (
    <div className="tk-slab">
      <div className="tk-between">
        <b>{clockTime(start)}</b>
        <span>{clockTime(end)}</span>
      </div>
      {resources.map((r) => {
        const list = events.filter((e) => e.resourceId === r.id);
        return (
          <div className="tk-pile" key={r.id}>
            <div className="tk-between">
              {r.label}
              {onAssign && list.length > 0 && (
                <Menu>
                  <Menu.Trigger
                    render={
                      <Button aria-label={"Move job from " + r.label}>
                        Move
                      </Button>
                    }
                  />
                  <Menu.Content>
                    {list.map((e) => (
                      <MenuSub key={e.id} label={e.title}>
                        {resources
                          .filter((o) => o.id !== r.id)
                          .map((o) => (
                            <Menu.Item
                              key={o.id}
                              onSelect={() => onAssign(e.id, o.id)}
                            >
                              {o.label}
                            </Menu.Item>
                          ))}
                      </MenuSub>
                    ))}
                  </Menu.Content>
                </Menu>
              )}
            </div>
            <DayStrip
              start={start}
              end={end}
              events={list}
              compact={compact}
              onSelect={onSelect}
            />
          </div>
        );
      })}
    </div>
  );
}

/** ResourceTimeline at compact density. */
export interface ResourceGanttProps extends Omit<
  ResourceTimelineProps,
  "compact"
> {}
export function ResourceGantt(props: ResourceGanttProps) {
  return <ResourceTimeline {...props} compact />;
}
