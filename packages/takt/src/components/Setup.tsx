"use client";
import { type ReactNode, useState, Children, Fragment } from "react";
import { Checkbox } from "./Fields.js";
import { Icon, type IconProps } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Progress, Spinner, type SpinnerProps } from "./Indicators.js";

import { SectionHeader } from "./Sections.js";

export interface ShimmerTextProps {
  text: string;
  animated?: boolean;
}
export function ShimmerText({ text, animated = true }: ShimmerTextProps) {
  return <span className={animated ? "tk-pulse" : undefined}>{text}</span>;
}

export interface LoadingStateProps {
  label?: string;
  size?: SpinnerProps["size"];
}
export function LoadingState({
  label = "Loading…",
  size = "md",
}: LoadingStateProps) {
  return (
    <div role="status" className="tk-lineup">
      <Spinner size={size} />
      <ShimmerText text={label} />
    </div>
  );
}

export interface ProgressRingProps {
  /** Percentage complete, or completed steps when steps is set. */
  value: number;
  size?: number;
  label?: string;
  /** Number of distinct steps around the ring, from 2 to 100. */
  steps?: number;
  /** Color of the completed portion. */
  tone?: "accent" | "success";
  /** Show a HopHop icon in place of the percentage or step count. */
  icon?: IconProps["name"];
}
export function ProgressRing({
  value,
  size = 64,
  label = "Progress",
  steps,
  tone = "accent",
  icon,
}: ProgressRingProps) {
  const count =
    steps && Number.isInteger(steps) && steps >= 2 && steps <= 100 ? steps : 0;
  const max = count || 100;
  const progress = Number.isFinite(value)
    ? Math.min(max, Math.max(0, value))
    : 0;
  const n = count ? Math.floor(progress) : progress;
  const color =
    tone === "success" ? "var(--tk-success)" : "var(--tk-accent-fill)";
  const angle = count ? 360 / count : 0;
  const gap = Math.min(15, angle * 0.4);
  return (
    <svg
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={n}
      aria-valuetext={count ? n + " of " + count + " steps" : undefined}
      width={size}
      height={size}
      viewBox="0 0 64 64"
    >
      {count ? (
        <g fill="none" strokeLinecap="round" strokeWidth={Math.min(4, gap / 3)}>
          {Array.from({ length: count }, (_, i) => (
            <circle
              key={i}
              cx="32"
              cy="32"
              r="28"
              pathLength="360"
              stroke={i < n ? color : "var(--tk-line)"}
              strokeDasharray={angle - gap + " 360"}
              transform={"rotate(" + (i * angle + gap / 2 - 90) + " 32 32)"}
            />
          ))}
        </g>
      ) : (
        <>
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="var(--tk-line)"
            strokeWidth="5"
          />
          {n > 0 && (
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke={color}
              strokeWidth="5"
              strokeLinecap="round"
              transform="rotate(-90 32 32)"
              pathLength="100"
              strokeDasharray={n + " 100"}
            />
          )}
        </>
      )}
      {icon ? (
        <Icon name={icon} x={19} y={19} size={26} color="var(--tk-ink)" />
      ) : (
        <text
          x="32"
          y="36"
          fontSize="13"
          textAnchor="middle"
          fill="currentColor"
        >
          {count ? n + "/" + count : Math.round(n) + "%"}
        </text>
      )}
    </svg>
  );
}

export interface ProgressPillProps {
  value: number;
  max: number;
  label?: string;
  detail?: string;
  /** Open the checklist. The indicator stays non-interactive when omitted. */
  onClick?: () => void;
}
export function ProgressPill({
  value,
  max,
  label = "Completed",
  detail,
  onClick,
}: ProgressPillProps) {
  const complete = max > 0 && value >= max;
  const body = (
    <>
      {complete && <Icon name="checkmark" />}
      {label}
      <span>{detail ?? value + "/" + max}</span>
    </>
  );
  return (
    <span className="tk-progress-pill" data-complete={complete}>
      {onClick ? (
        <button type="button" onClick={onClick}>
          {body}
        </button>
      ) : (
        <span>{body}</span>
      )}
    </span>
  );
}

export interface ChecklistProps {
  /** Supply a labelled control for an inspection row instead of a checkbox. */
  items: readonly {
    id: string;
    label: string;
    disabled?: boolean;
    control?: ReactNode;
  }[];
  /** Completed IDs, including any answered inspection rows. */
  value: readonly string[];
  onChange: (ids: string[]) => void;
  title?: string;
  disabled?: boolean;
}
export function Checklist({
  items,
  value,
  onChange,
  title = "Checklist",
  disabled = false,
}: ChecklistProps) {
  return (
    <ChecklistRows
      title={title}
      items={items}
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
  );
}

export function ChecklistRows({
  items,
  value,
  title,
  disabled,
  onChange,
}: Omit<ChecklistProps, "onChange"> & {
  onChange?: ChecklistProps["onChange"];
}) {
  const count = items.filter((item) => value.includes(item.id)).length;
  return (
    <section className="tk-slab tk-checklist">
      <strong>{title}</strong>
      <Progress value={count} max={items.length || 1} label={title} />
      {items.map((item) =>
        item.control != null ? (
          <div
            key={item.id}
            className="tk-between"
            inert={disabled || item.disabled}
          >
            {item.label}
            {item.control}
          </div>
        ) : (
          <Checkbox
            key={item.id}
            label={item.label}
            checked={value.includes(item.id)}
            disabled={disabled || item.disabled}
            onChange={(e) =>
              onChange?.(
                e.target.checked
                  ? [...value, item.id]
                  : value.filter((id) => id !== item.id),
              )
            }
          />
        ),
      )}
    </section>
  );
}

export interface CarouselProps {
  children: ReactNode;
  label?: string;
  loop?: boolean;
}
export function Carousel({
  children,
  label = "Slides",
  loop = true,
}: CarouselProps) {
  const all = Children.toArray(children);
  const [index, set] = useState(0);
  const i = Math.min(index, all.length - 1);
  if (!all.length) return null;
  function go(n: number) {
    set(
      loop
        ? (i + n + all.length) % all.length
        : Math.max(0, Math.min(all.length - 1, i + n)),
    );
  }
  return (
    <section
      className="tk-pile"
      aria-label={label}
      aria-roledescription="carousel"
    >
      <div aria-live="polite">{all[i]}</div>
      <div
        className="tk-between"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            go(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <IconButton
          icon="chevron-left"
          label="Previous slide"
          disabled={!loop && i === 0}
          onClick={() => go(-1)}
        />
        <span>
          {i + 1} / {all.length}
        </span>
        <IconButton
          icon="chevron-right"
          label="Next slide"
          disabled={!loop && i === all.length - 1}
          onClick={() => go(1)}
        />
      </div>
    </section>
  );
}

export interface FlowShowcaseProps {
  steps: readonly { title: string; description: string; preview: ReactNode }[];
  label?: string;
}
export function FlowShowcase({
  steps,
  label = "Getting started",
}: FlowShowcaseProps) {
  return (
    <Carousel label={label} loop={false}>
      {steps.map((s) => (
        <section className="tk-pile" key={s.title}>
          {s.preview}
          <SectionHeader title={s.title} description={s.description} />
        </section>
      ))}
    </Carousel>
  );
}

export interface AssemblyCardProps {
  title: string;
  icon: IconProps["name"];
  description?: string;
  active?: boolean;
}
export function AssemblyCard({
  title,
  icon,
  description,
  active = false,
}: AssemblyCardProps) {
  return (
    <div
      className="tk-slab tk-center"
      style={active ? { borderColor: "var(--tk-accent)" } : undefined}
    >
      <Icon name={icon} size={26} />
      <strong>{title}</strong>
      {description}
    </div>
  );
}

export interface ConnectionPulseProps {
  active?: boolean;
  label?: string;
}
export function ConnectionPulse({
  active = true,
  label = "Connected",
}: ConnectionPulseProps) {
  return (
    <span className={active ? "tk-pulse" : undefined}>
      <Icon
        name={active ? "pulse" : "minus"}
        label={label}
        color={active ? "var(--tk-accent)" : "currentColor"}
        size={24}
      />
    </span>
  );
}

export interface AssemblyCanvasProps {
  steps: readonly { title: string; icon: IconProps["name"] }[];
  current: number;
}
export function AssemblyCanvas({ steps, current }: AssemblyCanvasProps) {
  return (
    <div className="tk-lineup tk-center">
      {steps.map((s, i) => (
        <Fragment key={i}>
          {i > 0 && <ConnectionPulse active={i <= current} />}
          <div>
            <AssemblyCard
              title={s.title}
              icon={s.icon}
              active={i === current}
            />
          </div>
        </Fragment>
      ))}
    </div>
  );
}
