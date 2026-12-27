"use client";
import { NumberInput } from "./Numbers.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { Table } from "./Table.js";
import { Tag } from "./Tag.js";
import { ChecklistRows } from "./Setup.js";
const answers = [
  { value: "ok", label: "OK" },
  { value: "defect", label: "Defect" },
  { value: "na", label: "N/A" },
] as const;
export type CheckAnswer = (typeof answers)[number]["value"];
function within(value: number, min?: number, max?: number) {
  return (
    (min === undefined || value >= min) && (max === undefined || value <= max)
  );
}

/** SegmentedControl with the inspection answer set and an unanswered state. */
export interface CheckAnswerControlProps {
  value: CheckAnswer | null;
  onChange: (value: CheckAnswer) => void;
  label: string;
}
export function CheckAnswerControl({
  value,
  onChange,
  label,
}: CheckAnswerControlProps) {
  return (
    <SegmentedControl
      aria-label={label}
      items={answers}
      value={value ?? ""}
      onChange={(v) => {
        if (v) onChange(v);
      }}
    />
  );
}

export interface CheckAnswerTagProps {
  value: CheckAnswer | null;
}
export function CheckAnswerTag({ value }: CheckAnswerTagProps) {
  return (
    <Tag hue={value === "ok" ? "green" : value === "defect" ? "red" : "gray"}>
      {answers.find((a) => a.value === value)?.label ?? "—"}
    </Tag>
  );
}

export interface InspectionChecklistProps {
  items: readonly { id: string; label: string }[];
  value: Record<string, CheckAnswer | null>;
  onChange: (next: Record<string, CheckAnswer | null>) => void;
  title?: string;
}
export function InspectionChecklist({
  items,
  value,
  onChange,
  title = "Inspection",
}: InspectionChecklistProps) {
  return (
    <ChecklistRows
      title={title}
      value={items.filter((i) => value[i.id]).map((i) => i.id)}
      items={items.map((i) => ({
        id: i.id,
        label: i.label,
        control: (
          <CheckAnswerControl
            label={i.label}
            value={value[i.id] ?? null}
            onChange={(v) => onChange({ ...value, [i.id]: v })}
          />
        ),
      }))}
    />
  );
}

export interface LimitHintProps {
  value: number | null;
  min?: number;
  max?: number;
  unit?: string;
}
export function LimitHint({ value, min, max, unit }: LimitHintProps) {
  const bad = value !== null && !within(value, min, max);
  return (
    <span role="status" className={bad ? "tk-alert" : "tk-subtext"}>
      {min != null && "≥ " + min + " "}
      {max != null && "≤ " + max + " "}
      {unit}
      {bad && " · Outside range"}
    </span>
  );
}

export interface ResultBadgeProps {
  result: "pass" | "fail" | null;
}
export function ResultBadge({ result }: ResultBadgeProps) {
  return (
    <Tag
      dot
      hue={result === "pass" ? "green" : result === "fail" ? "red" : "gray"}
    >
      {result === "pass" ? "Pass" : result === "fail" ? "Fail" : "Pending"}
    </Tag>
  );
}

export interface MeasurementGridProps {
  columns: readonly {
    label: string;
    min?: number;
    max?: number;
    unit?: string;
  }[];
  rows: readonly { label: string; values: (number | null)[] }[];
  onChange: (row: number, column: number, value: number | null) => void;
  disabled?: boolean;
}
export function MeasurementGrid({
  columns,
  rows,
  onChange,
  disabled = false,
}: MeasurementGridProps) {
  return (
    <Table
      aria-label="Measurements"
      className="tk-outlined-table tk-measurements"
      density="compact"
    >
      <thead>
        <tr>
          <th scope="col">Item</th>
          {columns.map((c) => (
            <th scope="col" key={c.label}>
              {c.label}
            </th>
          ))}
          <th scope="col">Result</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const failed = columns.some(
            (c, j) =>
              r.values[j] != null && !within(r.values[j]!, c.min, c.max),
          );
          return (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              {columns.map((c, j) => (
                <td key={c.label}>
                  <NumberInput
                    disabled={disabled}
                    aria-label={r.label + " " + c.label}
                    value={r.values[j] ?? null}
                    onValueChange={(v) => onChange(i, j, v)}
                  />
                  <LimitHint
                    value={r.values[j] ?? null}
                    min={c.min}
                    max={c.max}
                    unit={c.unit}
                  />
                </td>
              ))}
              <td>
                <ResultBadge
                  result={
                    failed
                      ? "fail"
                      : columns.every((_, j) => r.values[j] != null)
                        ? "pass"
                        : null
                  }
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
