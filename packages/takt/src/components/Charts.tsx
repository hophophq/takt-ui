"use client";
import { type ReactNode, type ReactElement } from "react";
import { Tag, type TagProps } from "./Tag.js";
import { Table } from "./Table.js";
import { Tooltip } from "./Tooltip.js";

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}
function money(n: number, currency: string) {
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(
    n / 100,
  );
}

export interface ChartContainerProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  config?: Record<string, { color: string }>;
}
export function ChartContainer({
  title,
  children,
  footer,
  config,
}: ChartContainerProps) {
  const style = Object.fromEntries(
    Object.entries(config ?? {}).map(([k, v]) => ["--color-" + k, v.color]),
  );
  return (
    <figure className="tk-slab" style={{ ...style, margin: 0 }}>
      <figcaption>{title}</figcaption>
      {children}
      {footer}
    </figure>
  );
}

export interface ChartDataTableProps {
  items: readonly ChartDatum[];
  label?: string;
}
export function ChartDataTable({
  items,
  label = "Values",
}: ChartDataTableProps) {
  return (
    <div className="tk-window">
      <table aria-label={label}>
        <tbody>
          {items.map((i) => (
            <tr key={i.label}>
              <th scope="row">{i.label}</th>
              <td>{i.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface ChartLegendContentProps {
  items: readonly ChartDatum[];
  showValues?: boolean;
}
export function ChartLegendContent({
  items,
  showValues = false,
}: ChartLegendContentProps) {
  return (
    <div className="tk-lineup">
      {items.map((i, index) => (
        <span key={i.label}>
          <span
            style={{
              color: i.color ?? "var(--tk-chart-" + ((index % 8) + 1) + ")",
            }}
            aria-hidden
          >
            ●{" "}
          </span>
          {i.label}
          {showValues && " " + i.value}
        </span>
      ))}
    </div>
  );
}

export interface ChartLegendProps {
  items: readonly ChartDatum[];
  label?: string;
  showValues?: boolean;
  content?: ReactNode;
}
export function ChartLegend({
  items,
  label = "Legend",
  showValues = false,
  content,
}: ChartLegendProps) {
  return (
    <div role="group" aria-label={label}>
      {content ?? <ChartLegendContent items={items} showValues={showValues} />}
    </div>
  );
}

export interface ChartTooltipContentProps {
  items: readonly ChartDatum[];
  title: string;
}
export function ChartTooltipContent({
  items,
  title,
}: ChartTooltipContentProps) {
  return (
    <div className="tk-pile">
      <strong>{title}</strong>
      {items.map((i) => (
        <div className="tk-between" key={i.label}>
          <span className="tk-subtext">{i.label}</span>
          <b>{i.value}</b>
        </div>
      ))}
    </div>
  );
}

export interface ChartTooltipProps {
  items: readonly ChartDatum[];
  title: string;
  children: ReactElement;
  content?: ReactNode;
}
export function ChartTooltip({
  items,
  title,
  children,
  content,
}: ChartTooltipProps) {
  return (
    <Tooltip
      content={content ?? <ChartTooltipContent items={items} title={title} />}
    >
      {children}
    </Tooltip>
  );
}

export interface SparklineProps {
  values: readonly number[];
  label?: string;
  height?: number;
  color?: string;
}
export function Sparkline({
  values,
  label = "Trend",
  height = 46,
  color = "var(--tk-chart-1)",
}: SparklineProps) {
  const data = values.filter(Number.isFinite);
  const min = Math.min(...data),
    max = Math.max(...data);
  return (
    <svg
      className="tk-visual"
      width="180"
      height={height}
      viewBox={"0 0 180 " + height}
      role="img"
      aria-label={label + " " + data.join(", ")}
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={data
          .map(
            (n, i) =>
              3 +
              (i * 174) / Math.max(1, data.length - 1) +
              "," +
              (max === min
                ? height / 2
                : 3 + ((max - n) * (height - 6)) / (max - min)),
          )
          .join(" ")}
      />
      {data.length === 1 && (
        <circle cx="3" cy={height / 2} r="3" fill={color} />
      )}
    </svg>
  );
}

export interface FunnelChartProps {
  items: readonly ChartDatum[];
  label?: string;
}
export function FunnelChart({ items, label = "Conversion" }: FunnelChartProps) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="tk-pile" role="group" aria-label={label}>
      {items.map((i, index) => (
        <div key={i.label}>
          <div className="tk-between">
            <span className="tk-subtext">{i.label}</span>
            {i.value}
          </div>
          <div
            style={{
              margin: "4px auto",
              width: (Math.max(0, i.value) * 100) / max + "%",
              height: 16,
              borderRadius: 4,
              background:
                i.color ?? "var(--tk-chart-" + ((index % 8) + 1) + ")",
            }}
          />
        </div>
      ))}
    </div>
  );
}

export interface MarginHintProps {
  priceCents: number;
  costCents: number;
  currency?: string;
  variant?: "text" | "tag";
}
function marginPercent(cost: number, price: number) {
  return price ? (((price - cost) * 100) / price).toFixed(1) + "%" : null;
}
export function MarginHint({
  priceCents,
  costCents,
  currency = "EUR",
  variant = "text",
}: MarginHintProps) {
  const diff = priceCents - costCents;
  const percent = marginPercent(costCents, priceCents);
  const text = money(diff, currency) + (percent ? " · " + percent : "");
  return variant === "tag" ? (
    <Tag hue={diff < 0 ? "red" : "green"}>{text}</Tag>
  ) : (
    <span className={diff < 0 ? "tk-alert" : "tk-subtext"}>Margin {text}</span>
  );
}

export interface CostBreakdownProps {
  rows: readonly { label: string; costCents: number; priceCents: number }[];
  currency?: string;
}
function CostRow({
  label,
  costCents,
  priceCents,
  currency,
}: CostBreakdownProps["rows"][number] & { currency: string }) {
  const percent = marginPercent(costCents, priceCents);
  const gain = priceCents - costCents;
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{money(costCents, currency)}</td>
      <td>{money(priceCents, currency)}</td>
      <td>
        {percent ? (
          <Tag hue={gain < 0 ? "red" : gain > 0 ? "green" : "gray"}>
            {percent}
          </Tag>
        ) : (
          "—"
        )}
      </td>
    </tr>
  );
}
export function CostBreakdown({ rows, currency = "EUR" }: CostBreakdownProps) {
  const total = rows.reduce(
    (t, r) => ({
      costCents: t.costCents + r.costCents,
      priceCents: t.priceCents + r.priceCents,
    }),
    { costCents: 0, priceCents: 0 },
  );
  return (
    <div className="tk-pile tk-cost-breakdown">
      <Table
        aria-label="Cost breakdown"
        density="compact"
        className="tk-outlined-table"
      >
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Cost</th>
            <th scope="col">Price</th>
            <th scope="col">Margin</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <CostRow key={i} {...row} currency={currency} />
          ))}
        </tbody>
        <tfoot>
          <CostRow label="Total" {...total} currency={currency} />
        </tfoot>
      </Table>
      <span
        className={
          total.priceCents < total.costCents ? "tk-alert" : "tk-subtext"
        }
      >
        Margin {money(total.priceCents - total.costCents, currency)}
      </span>
    </div>
  );
}

export interface EnergyMixRingProps {
  direct: number;
  battery: number;
  grid: number;
  label?: string;
}
export function EnergyMixRing({
  direct,
  battery,
  grid,
  label = "Energy mix",
}: EnergyMixRingProps) {
  const items = [direct, battery, grid].map((value, i) => ({
    label: ["Solar", "Battery", "Grid"][i],
    color: [
      "var(--tk-accent-fill)",
      "var(--tk-tag-green-solid)",
      "var(--tk-tag-gray-solid)",
    ][i],
    value: Math.max(0, value),
  }));
  const total = items.reduce((s, i) => s + i.value, 0);
  let offset = 0;
  return (
    <div className="tk-pile tk-center">
      <svg
        width="132"
        height="132"
        viewBox="0 0 132 132"
        role="img"
        aria-label={label}
      >
        <circle
          cx="66"
          cy="66"
          r="56"
          stroke="var(--tk-line)"
          strokeWidth="14"
          fill="none"
        />
        {items.map((i) => {
          const start = offset;
          const percent = (i.value * 100) / (total || 1);
          offset += percent;
          return (
            <circle
              key={i.label}
              cx="66"
              cy="66"
              r="56"
              pathLength={100}
              fill="none"
              transform="rotate(-90 66 66)"
              stroke={i.color}
              strokeWidth="14"
              strokeDasharray={percent + " 100"}
              strokeDashoffset={-start}
            />
          );
        })}
        <text
          x="66"
          y="71"
          fill="currentColor"
          textAnchor="middle"
          fontSize="13"
        >
          {total} kWh
        </text>
      </svg>
      <ChartLegend items={items} showValues />
    </div>
  );
}

export interface StringSummaryProps {
  name: string;
  input: string;
  count: number;
  watts: number;
  hue?: TagProps["hue"];
}
export function StringSummary({
  name,
  input,
  count,
  watts,
  hue = "blue",
}: StringSummaryProps) {
  return (
    <div className="tk-pile">
      <div className="tk-lineup">
        <Tag hue={hue}>{name}</Tag>
        {input}
      </div>
      {count} × {watts} W · {(count * watts) / 1000} kWp
    </div>
  );
}
