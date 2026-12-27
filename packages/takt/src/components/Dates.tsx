"use client";
import { useState, useRef, useEffect, useId, type ReactElement } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Icon } from "./Icon.js";
import { position, type Placement } from "./Fields.js";
import { Button } from "./Button.js";
import { IconButton } from "./IconButton.js";
export type IsoDate = string;
export interface DateRange {
  from: IsoDate;
  to: IsoDate;
}
export interface DateRangePreset {
  label: string;
  range: DateRange;
}
const fmt = (d: Date) => d.toISOString().slice(0, 10);
const today = () => {
  const d = new Date();
  return fmt(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
};
const shift = (day: string, n: number) =>
  fmt(new Date(Date.parse(day) + n * 86400000));
const first = (day: string) => day.slice(0, 7) + "-01";
function month(day: string, n: number) {
  const d = new Date(first(day));
  d.setUTCMonth(d.getUTCMonth() + n);
  return fmt(d);
}
function moveMonth(day: string, n: number) {
  return shift(
    month(day, n),
    Math.min(
      Number(day.slice(-2)),
      Number(shift(month(day, n + 1), -1).slice(-2)),
    ) - 1,
  );
}
const weekday = (day: string) => (new Date(day).getUTCDay() + 6) % 7;
function pretty(day: string, style: "long" | "short" | "month" = "short") {
  return new Date(day).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    month: style === "short" ? "short" : "long",
    day: style === "month" ? undefined : "numeric",
    year: "numeric",
  });
}
const ordered = (a: string, b: string) =>
  a > b ? { from: b, to: a } : { from: a, to: b };
interface Bounds {
  min?: IsoDate;
  max?: IsoDate;
}
const within = (day: string, { min, max }: Bounds) =>
  (!min || day >= min) && (!max || day <= max);
function clamp(day: string, { min, max }: Bounds) {
  return min && day < min ? min : max && day > max ? max : day;
}
export interface CalendarProps extends Bounds {
  value?: IsoDate | null;
  onChange?: (value: IsoDate) => void;
  range?: DateRange | null;
  onRangeChange?: (range: DateRange) => void;
  months?: 1 | 2;
  isDateAvailable?: (date: IsoDate) => boolean;
  variant?: "default" | "booking";
  className?: string;
}
export function Calendar({
  value = null,
  onChange,
  range = null,
  onRangeChange,
  months = 1,
  min,
  max,
  isDateAvailable,
  variant = "default",
  className = "",
}: CalendarProps) {
  const selected = range?.from ?? value;
  const now = today();
  const start = clamp(selected ?? now, { min, max });
  const [cursor, setCursor] = useState(start);
  const [view, setView] = useState(first(start));
  const [anchor, setAnchor] = useState<string>();
  const [hover, setHover] = useState<string>();
  const focus = useRef(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setCursor(start);
    setView(first(start));
    setAnchor(undefined);
    setHover(undefined);
  }, [start, min, max, months]);
  useEffect(() => {
    if (focus.current) {
      ref.current
        ?.querySelector<HTMLButtonElement>('[data-day="' + cursor + '"]')
        ?.focus();
      focus.current = false;
    }
  }, [cursor, view]);
  function go(date: string, keyboard = true) {
    const next = clamp(date, { min, max });
    if (keyboard && next === cursor) return;
    focus.current = keyboard;
    setCursor(next);
    if (anchor) setHover(next);
    if (next < view) setView(first(next));
    else if (next >= month(view, months)) setView(month(next, 1 - months));
  }
  const shown = anchor ? ordered(anchor, hover ?? anchor) : range;
  function choose(day: string) {
    setCursor(day);
    if (!onRangeChange) {
      onChange?.(day);
      return;
    }
    if (!anchor) {
      setAnchor(day);
      setHover(day);
      return;
    }
    onRangeChange(ordered(anchor, day));
    setAnchor(undefined);
    setHover(undefined);
  }
  function page(n: number) {
    const target = month(view, n);
    setView(target);
    setCursor(clamp(moveMonth(cursor, n), { min, max }));
    setHover(undefined);
  }
  return (
    <div
      ref={ref}
      className={"tk-calendar " + className}
      data-variant={variant}
    >
      <div className="tk-calendar-nav">
        <IconButton
          icon="chevron-left"
          label="Previous month"
          disabled={!!min && first(min) >= view}
          onClick={() => page(-1)}
          tooltip={false}
        />
        <span aria-live="polite">
          {pretty(view, "month")}
          {months === 2 && " – " + pretty(month(view, 1), "month")}
        </span>
        <IconButton
          icon="chevron-right"
          label="Next month"
          disabled={!!max && max < month(view, months)}
          onClick={() => page(1)}
          tooltip={false}
        />
      </div>
      <div className="tk-months">
        {Array.from({ length: months }, (_, i) => {
          const start = month(view, i);
          const padding = weekday(start);
          const length = Number(shift(month(start, 1), -1).slice(-2));
          return (
            <div
              key={start}
              role="group"
              aria-label={pretty(start, "month")}
              className="tk-days"
            >
              {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
                <span key={day} aria-hidden>
                  {day}
                </span>
              ))}
              {Array.from({ length: padding }, (_, n) => (
                <span key={n} />
              ))}
              {Array.from({ length }, (_, index) => {
                const day = shift(start, index);
                const unavailable =
                  !within(day, { min, max }) ||
                  isDateAvailable?.(day) === false;
                const chosen = shown
                  ? day === shown.from || day === shown.to
                  : day === value;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-label={pretty(day, "long")}
                    aria-current={day === now ? "date" : undefined}
                    aria-pressed={chosen}
                    data-day={day}
                    tabIndex={cursor === day ? 0 : -1}
                    aria-disabled={unavailable || undefined}
                    data-range={
                      (shown && day > shown.from && day < shown.to) || undefined
                    }
                    onPointerEnter={() => {
                      if (anchor && !unavailable) setHover(day);
                    }}
                    onClick={() => {
                      if (!unavailable) choose(day);
                    }}
                    onKeyDown={(e) => {
                      const delta = (
                        {
                          ArrowUp: -7,
                          ArrowDown: 7,
                          ArrowLeft: -1,
                          ArrowRight: 1,
                          Home: -weekday(day),
                          End: 6 - weekday(day),
                        } as Record<string, number>
                      )[e.key];
                      if (e.key === "PageUp" || e.key === "PageDown") {
                        e.preventDefault();
                        go(
                          moveMonth(
                            day,
                            (e.key === "PageUp" ? -1 : 1) *
                              (e.shiftKey ? 12 : 1),
                          ),
                        );
                      } else if (typeof delta === "number") {
                        e.preventDefault();
                        go(shift(day, delta));
                      } else if (e.key === "Escape" && anchor) {
                        e.preventDefault();
                        setAnchor(undefined);
                        setHover(undefined);
                      }
                    }}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      {onRangeChange && (
        <span className="tk-sr" role="status">
          {anchor ? "Choose the end date" : "Choose the start date"}
        </span>
      )}
    </div>
  );
}
interface PickerBase extends Bounds {
  placeholder?: string;
  clearable?: boolean;
  inputSize?: "sm" | "md";
  invalid?: boolean;
  disabled?: boolean;
  placement?: Placement;
  trigger?: ReactElement;
  id?: string;
  className?: string;
  "aria-label"?: string;
}
export interface DatePickerProps extends PickerBase {
  value: IsoDate | null;
  onChange: (value: IsoDate | null) => void;
  quickPicks?: boolean;
  allowTyping?: boolean;
  name?: string;
}
export interface DateRangePickerProps extends PickerBase {
  value: DateRange | null;
  onChange: (value: DateRange | null) => void;
  presets?: readonly DateRangePreset[];
}
function defaults(now: string) {
  const monday = shift(now, -weekday(now));
  return ["This week", "Next week", "This month", "Next month"].map(
    (label, i) => {
      const from = i < 2 ? shift(monday, 7 * i) : month(now, i - 2);
      return {
        label,
        range: { from, to: i < 2 ? shift(from, 6) : shift(month(from, 1), -1) },
      };
    },
  );
}
function Picker(
  props:
    | (DatePickerProps & { mode: "day" })
    | (DateRangePickerProps & { mode: "range" }),
) {
  const {
    trigger,
    id,
    disabled = false,
    invalid = false,
    placement = "bottom-start",
    inputSize = "md",
    className = "",
    clearable = false,
    min,
    max,
  } = props;
  const [open, setOpen] = useState(false);
  const day = today();
  const typed = props.mode === "day" && props.allowTyping && !trigger;
  const text = props.value
    ? typeof props.value === "string"
      ? pretty(props.value)
      : pretty(props.value.from) + " – " + pretty(props.value.to)
    : (props.placeholder ??
      (props.mode === "day" ? "Choose date" : "Choose dates"));
  const label = props["aria-label"] ?? text;
  const generated = useId();
  const choose = (v: string) => {
    if (props.mode === "day") {
      props.onChange(v);
      setOpen(false);
    }
  };
  const span = (v: DateRange) => {
    if (props.mode === "range") {
      props.onChange(v);
      setOpen(false);
    }
  };
  const clear = () => {
    props.onChange(null);
    setOpen(false);
  };
  return (
    <Popover.Root open={open && !disabled} onOpenChange={setOpen}>
      {props.mode === "day" && props.name && !typed && (
        <input
          type="hidden"
          name={props.name}
          value={props.value ?? ""}
          disabled={disabled}
        />
      )}
      <div className={"tk-date " + className}>
        {typed && (
          <input
            type="date"
            id={id ?? generated}
            name={props.name}
            min={min}
            max={max}
            value={props.value ?? ""}
            disabled={disabled}
            aria-label={label}
            aria-invalid={invalid || undefined}
            data-size={inputSize}
            className="tk-control"
            onChange={(e) => {
              const day = e.target.value;
              if (!day) clear();
              else if (within(day, props)) choose(day);
            }}
          />
        )}
        <Popover.Trigger asChild disabled={disabled}>
          {trigger ?? (
            <button
              id={typed ? undefined : id}
              className="tk-control tk-picker"
              type="button"
              data-size={inputSize}
              aria-label={typed ? "Open calendar" : props["aria-label"]}
              aria-invalid={invalid || undefined}
              disabled={disabled}
            >
              <Icon name="calendar" />
              {!typed && <span>{text}</span>}
            </button>
          )}
        </Popover.Trigger>
      </div>
      <Popover.Content
        {...position(placement)}
        className="tk-date-popup"
        sideOffset={4}
        collisionPadding={8}
        aria-label={props.mode === "day" ? "Choose date" : "Choose dates"}
      >
        <Calendar
          min={min}
          max={max}
          {...(props.mode === "day"
            ? { value: props.value, onChange: choose }
            : { range: props.value, onRangeChange: span, months: 2 as const })}
        />
        <div className="tk-date-presets">
          {props.mode === "day" &&
            props.quickPicks !== false &&
            [day, shift(day, 1), shift(day, 7 - weekday(day))].map(
              (v, i, days) =>
                days.indexOf(v) === i &&
                within(v, props) && (
                  <Button
                    key={v}
                    variant="ghost"
                    size="xs"
                    onClick={() => choose(v)}
                  >
                    {["Today", "Tomorrow", "Next Monday"][i]}
                  </Button>
                ),
            )}
          {props.mode === "range" &&
            (props.presets ?? defaults(day)).map(
              ({ label, range }) =>
                within(range.from, props) &&
                within(range.to, props) && (
                  <Button
                    key={label}
                    size="xs"
                    variant="ghost"
                    onClick={() => span(range)}
                  >
                    {label}
                  </Button>
                ),
            )}
          {clearable && props.value && (
            <Button size="xs" variant="ghost" onClick={clear}>
              Clear date
            </Button>
          )}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
}
export function DatePicker(props: DatePickerProps) {
  return <Picker {...props} mode="day" />;
}
export function DateRangePicker(props: DateRangePickerProps) {
  return <Picker {...props} mode="range" />;
}
