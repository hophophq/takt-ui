"use client";
import { type ReactNode } from "react";
import { Button } from "./Button.js";
import { Calendar } from "./Dates.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Input, Select, Switch } from "./Fields.js";
import { ToggleGroup } from "./ActionControls.js";
import { SectionHeader } from "./Sections.js";
export interface TimeWindow {
  start: string;
  end: string;
}
export interface WorkDay {
  label: string;
  hours: TimeWindow[];
}

export interface TimePickerProps {
  value: string;
  onChange: (time: string) => void;
  label?: string;
  step?: number;
  min?: string;
  max?: string;
  disabled?: boolean;
}
export function TimePicker({
  value,
  onChange,
  label = "Time",
  step = 15,
  min,
  max,
  disabled = false,
}: TimePickerProps) {
  return (
    <Input
      type="time"
      label={label}
      value={value}
      min={min}
      max={max}
      step={Math.max(1, step) * 60}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export interface TimeRangePickerProps {
  value: TimeWindow;
  onChange: (value: TimeWindow) => void;
  disabled?: boolean;
}
export function TimeRangePicker({
  value,
  onChange,
  disabled = false,
}: TimeRangePickerProps) {
  return (
    <div className="tk-pile">
      <div className="tk-matrix">
        <TimePicker
          label="From"
          value={value.start}
          disabled={disabled}
          onChange={(start) => onChange({ ...value, start })}
        />
        <TimePicker
          label="Until"
          min={value.start}
          disabled={disabled}
          value={value.end}
          onChange={(end) => onChange({ ...value, end })}
        />
      </div>
      {value.start && value.end && value.end <= value.start && (
        <span role="alert" className="tk-alert">
          End must follow start.
        </span>
      )}
    </div>
  );
}

export interface DateTimeRangeFieldProps {
  value: TimeWindow & { allDay: boolean };
  onChange: (next: DateTimeRangeFieldProps["value"]) => void;
  disabled?: boolean;
}
export function DateTimeRangeField({
  value,
  onChange,
  disabled = false,
}: DateTimeRangeFieldProps) {
  const len = value.allDay ? 10 : 16;
  return (
    <div className="tk-pile">
      <Switch
        label="All day"
        checked={value.allDay}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, allDay: e.target.checked })}
      />
      {(["start", "end"] as const).map((key) => (
        <Input
          key={key}
          type={value.allDay ? "date" : "datetime-local"}
          label={key === "start" ? "Start" : "End"}
          disabled={disabled}
          value={value[key].slice(0, len)}
          onChange={(e) =>
            onChange({
              ...value,
              [key]:
                value.allDay && e.target.value
                  ? e.target.value + (value[key].slice(10) || "T00:00")
                  : e.target.value,
            })
          }
        />
      ))}
      {value.end && value.end.slice(0, len) < value.start.slice(0, len) && (
        <span role="alert">End precedes start.</span>
      )}
    </div>
  );
}

export interface WeeklyHoursEditorProps {
  value: readonly WorkDay[];
  onChange: (days: WorkDay[]) => void;
  disabled?: boolean;
}
export function WeeklyHoursEditor({
  value,
  onChange,
  disabled = false,
}: WeeklyHoursEditorProps) {
  const initial = { start: "09:00", end: "17:00" };
  return (
    <div className="tk-pile">
      {value.map((day, i) => {
        const change = (hours: TimeWindow[]) =>
          onChange(value.map((d, j) => (i === j ? { ...d, hours } : d)));
        return (
          <section className="tk-pile" key={day.label}>
            <div className="tk-between">
              <Switch
                label={day.label}
                checked={!!day.hours.length}
                disabled={disabled}
                onChange={(e) => change(e.target.checked ? [initial] : [])}
              />
              {day.hours.length > 0 && (
                <Button
                  size="xs"
                  disabled={disabled}
                  onClick={() => change([...day.hours, initial])}
                >
                  Add interval
                </Button>
              )}
            </div>
            {day.hours.map((r, j) => (
              <div className="tk-lineup" key={j}>
                <div className="tk-spread">
                  <TimeRangePicker
                    value={r}
                    disabled={disabled}
                    onChange={(v) =>
                      change(day.hours.map((old, k) => (j === k ? v : old)))
                    }
                  />
                </div>
                <IconButton
                  label="Remove interval"
                  icon="minus"
                  disabled={disabled}
                  onClick={() => change(day.hours.filter((_, k) => j !== k))}
                />
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export interface RecurrenceEditorProps {
  value: { frequency: string; interval: number; days: string[] };
  onChange: (value: RecurrenceEditorProps["value"]) => void;
  label?: string;
}
export function RecurrenceEditor({
  value,
  onChange,
  label = "Repeat",
}: RecurrenceEditorProps) {
  return (
    <div className="tk-pile">
      <div className="tk-matrix">
        <Input
          type="number"
          min={1}
          label="Every"
          value={value.interval}
          onChange={(e) =>
            onChange({
              ...value,
              interval: Math.max(1, Number(e.target.value)),
            })
          }
        />
        <Select
          label={label}
          value={value.frequency}
          onChange={(e) => onChange({ ...value, frequency: e.target.value })}
        >
          {["day", "week", "month", "year"].map((f) => (
            <option key={f}>{f}</option>
          ))}
        </Select>
      </div>
      {value.frequency === "week" && (
        <ToggleGroup
          label="Weekdays"
          options={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
            (label) => ({ label, value: label }),
          )}
          value={value.days}
          onChange={(days) => onChange({ ...value, days })}
        />
      )}
    </div>
  );
}

export interface SlotPickerProps {
  slots: readonly string[];
  value?: string;
  onChange: (time: string) => void;
  disabled?: boolean;
  emptyText?: string;
}
export function SlotPicker({
  slots,
  value,
  onChange,
  disabled = false,
  emptyText = "No available times",
}: SlotPickerProps) {
  return (
    <div className="tk-lineup">
      {!slots.length && emptyText}
      {slots.map((t) => (
        <Button
          aria-pressed={t === value}
          disabled={disabled}
          key={t}
          onClick={() => onChange(t)}
        >
          {t}
        </Button>
      ))}
    </div>
  );
}

export interface BookingSchedulerProps {
  days: readonly { date: string; slots: string[] }[];
  value: { date: string; time?: string };
  onChange: (slot: BookingSchedulerProps["value"]) => void;
  emptyText?: string;
}
export function BookingScheduler({
  days,
  value,
  onChange,
  emptyText = "No times available",
}: BookingSchedulerProps) {
  const available = days.filter((day) => day.slots.length);
  if (!available.length) return <span role="status">{emptyText}</span>;
  const dates = available.map((day) => day.date).sort();
  const date = value.date || available[0].date;
  const slots = available.find((day) => day.date === date)?.slots ?? [];
  const heading = new Date(date).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  return (
    <div className="tk-booking">
      <div className="tk-booking-grid">
        <Calendar
          variant="booking"
          value={date}
          min={dates[0]}
          max={dates[dates.length - 1]}
          isDateAvailable={(day) => dates.includes(day)}
          onChange={(date) => onChange({ date })}
        />
        <div
          className="tk-booking-times"
          role="group"
          aria-label={"Available times on " + heading}
          onKeyDown={(event) => {
            const steps: Record<string, number> = {
              ArrowLeft: -1,
              ArrowRight: 1,
              ArrowUp: -2,
              ArrowDown: 2,
            };
            const step = steps[event.key];
            if (!step || !(event.target instanceof HTMLButtonElement)) return;
            event.preventDefault();
            const buttons = Array.from(
              event.currentTarget.querySelectorAll("button"),
            );
            const next = buttons.indexOf(event.target) + step;
            if (buttons[next]) {
              buttons[next].focus();
              onChange({ date, time: slots[next] });
            }
          }}
        >
          <time dateTime={date}>{heading}</time>
          <SlotPicker
            slots={slots}
            value={value.time}
            emptyText={emptyText}
            onChange={(time) => onChange({ date, time })}
          />
        </div>
      </div>
    </div>
  );
}

export interface TimeZoneSelectProps {
  value: string;
  onChange: (zone: string) => void;
  zones?: readonly string[];
  label?: string;
  disabled?: boolean;
}
export function TimeZoneSelect({
  value,
  onChange,
  zones,
  label = "Time zone",
  disabled = false,
}: TimeZoneSelectProps) {
  const options = zones ?? Intl.supportedValuesOf("timeZone");
  return (
    <Select
      label={label}
      disabled={disabled}
      searchable
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={[...new Set([value, ...options])].map((zone) => ({
        label: zone.replaceAll("_", " "),
        value: zone,
      }))}
    />
  );
}

export interface BookingSummaryProps {
  title: string;
  organization?: string;
  description?: string;
  details?: ReactNode;
  logo?: ReactNode;
}
export function BookingSummary({
  title,
  organization,
  description,
  details,
  logo,
}: BookingSummaryProps) {
  return (
    <div className="tk-slab">
      <div className="tk-lineup">
        {logo}
        {organization}
      </div>
      <SectionHeader title={title} description={description} />
      {details}
    </div>
  );
}

export interface BookingConfirmationProps {
  title?: string;
  description?: string;
  details: ReactNode;
  actions?: ReactNode;
}
export function BookingConfirmation({
  title = "Booking confirmed",
  description,
  details,
  actions,
}: BookingConfirmationProps) {
  return (
    <div role="status" className="tk-pile tk-center">
      <Icon name="circle-check" size={32} color="var(--tk-success)" />
      <strong>{title}</strong>
      {description}
      <div className="tk-slab">{details}</div>
      {actions}
    </div>
  );
}
