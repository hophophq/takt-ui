"use client";
import {
  createContext,
  useContext,
  useId,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { Icon, renderIcon, type IconSource } from "./Icon.js";
import { Avatar } from "./Avatar.js";
import type { TagProps } from "./Tag.js";
export interface AccordionProps {
  multiple?: boolean;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  headingLevel?: 2 | 3 | 4;
  className?: string;
  children: ReactNode;
}
const Group = createContext<{
  items: readonly string[];
  toggle: (id: string) => void;
  level: 2 | 3 | 4;
} | null>(null);
export function Accordion({
  multiple = false,
  value,
  defaultValue = [],
  onValueChange,
  headingLevel = 3,
  className = "",
  children,
}: AccordionProps) {
  const [local, set] = useState(defaultValue);
  const items = value ?? local;
  function toggle(id: string) {
    const next = items.includes(id)
      ? items.filter((v) => v !== id)
      : [...(multiple ? items : []), id];
    if (value === undefined) set(next);
    onValueChange?.(next);
  }
  return (
    <Group.Provider value={{ items, toggle, level: headingLevel }}>
      <div
        className={"tk-accordion " + className}
        onKeyDown={(e) => {
          const target = e.target as HTMLElement;
          if (
            !target.matches(".tk-summary") ||
            target.closest(".tk-accordion") !== e.currentTarget
          )
            return;
          const controls = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>(
              ".tk-summary:enabled",
            ),
          ).filter((el) => el.closest(".tk-accordion") === e.currentTarget);
          const n = controls.length;
          const i = controls.indexOf(target as HTMLButtonElement);
          const next = (
            {
              ArrowDown: (i + 1) % n,
              ArrowUp: (i + n - 1) % n,
              Home: 0,
              End: n - 1,
            } as Record<string, number>
          )[e.key];
          if (controls[next]) {
            e.preventDefault();
            controls[next].focus();
          }
        }}
      >
        {children}
      </div>
    </Group.Provider>
  );
}
export interface AccordionItemProps {
  value: string;
  title: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  step?: number;
  done?: boolean;
  count?: number;
  actions?: ReactNode;
  disabled?: boolean;
  padded?: boolean;
  className?: string;
  children: ReactNode;
}
function Item({
  value,
  title,
  description,
  icon,
  step,
  done = false,
  count,
  actions,
  disabled = false,
  padded = true,
  className = "",
  children,
}: AccordionItemProps) {
  const group = useContext(Group);
  const id = useId();
  if (!group) throw Error("Wrap Accordion.Item in Accordion");
  const open = group.items.includes(value);
  const Heading = `h${group.level}` as const;
  return (
    <div className={"tk-accordion-item " + className}>
      <div>
        <Heading>
          <button
            className="tk-summary"
            type="button"
            id={id}
            aria-expanded={open}
            aria-controls={id + "-body"}
            disabled={disabled}
            onClick={() => group.toggle(value)}
          >
            {step != null ? (
              <span
                className="tk-step-index"
                data-state={done ? "done" : open ? "active" : undefined}
              >
                {done ? <Icon name="checkmark" size={14} /> : step}
              </span>
            ) : (
              renderIcon(icon)
            )}
            <span>
              {title}
              {description && <span className="tk-detail">{description}</span>}
            </span>
            {count != null && <small>{count}</small>}
            <Icon name="chevron-down" />
          </button>
        </Heading>
        {actions}
      </div>
      <div
        role="region"
        id={id + "-body"}
        aria-labelledby={id}
        hidden={!open}
        data-padded={padded}
      >
        {children}
      </div>
    </div>
  );
}
Accordion.Item = Item;

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
  summary?: ReactNode;
  meta?: ReactNode;
  progress?: { done: number; total: number };
  control?: ReactNode;
  steps?: readonly StepperStep[];
}
export interface StepperProps {
  steps: readonly StepperStep[];
  current: string;
  completed?: readonly string[];
  skipped?: readonly string[];
  orientation?: "horizontal" | "vertical";
  variant?: "default" | "compact";
  collapse?: "phone" | "narrow" | "always";
  navigation?: "done" | "any";
  onStepClick?: (id: string) => void;
  label?: string;
  className?: string;
}
function flatten(steps: readonly StepperStep[]): string[] {
  return steps.flatMap((s) => [s.id, ...flatten(s.steps ?? [])]);
}
export function Stepper({
  steps,
  current,
  completed,
  skipped = [],
  orientation = "horizontal",
  variant = "default",
  collapse = "phone",
  navigation = "done",
  onStepClick,
  label = "Steps",
  className = "",
}: StepperProps) {
  const ids = flatten(steps);
  const finished = completed ?? ids.slice(0, Math.max(0, ids.indexOf(current)));
  const vertical = orientation === "vertical" && variant !== "compact";
  function complete(step: StepperStep): boolean {
    return (
      (finished.includes(step.id) && !step.steps?.length) ||
      (!!step.steps?.length && step.steps.every(complete))
    );
  }
  function rows(list: readonly StepperStep[]): ReactNode {
    return (
      <ol>
        {list.map((step, i) => {
          const active =
            step.id === current ||
            (!vertical && flatten(step.steps ?? []).includes(current));
          const done = complete(step);
          const skip = skipped.includes(step.id);
          const state = active
            ? "active"
            : skip
              ? "skipped"
              : done
                ? "done"
                : "next";
          const clickable =
            !!onStepClick && (navigation === "any" || done) && !active;
          const element = (
            <>
              <span aria-hidden className="tk-step-index" data-state={state}>
                {state === "done" ? (
                  <Icon name="checkmark" size={13} />
                ) : skip ? (
                  <Icon name="minus" size={13} />
                ) : (
                  i + 1
                )}
              </span>
              <span className="tk-step-name">{step.label}</span>
            </>
          );
          const name = `Step ${i + 1} of ${list.length}, ${step.label}${skip ? ", skipped" : done && !active ? ", complete" : ""}`;
          return (
            <li key={step.id} data-state={state}>
              {clickable ? (
                <button
                  aria-label={name}
                  type="button"
                  onClick={() => onStepClick(step.id)}
                >
                  {element}
                </button>
              ) : (
                <span
                  aria-current={active ? "step" : undefined}
                  aria-label={name}
                  role="group"
                >
                  {element}
                </span>
              )}
              {vertical && (
                <>
                  {step.meta}
                  {step.description && (
                    <div className="tk-detail">{step.description}</div>
                  )}
                  {step.summary}
                  {step.progress && (
                    <progress
                      aria-label={step.label}
                      value={step.progress.done}
                      max={step.progress.total}
                    />
                  )}
                  {step.control}
                  {step.steps && rows(step.steps)}
                </>
              )}
            </li>
          );
        })}
      </ol>
    );
  }
  return (
    <div
      className={"tk-steps " + className}
      role="group"
      aria-label={label}
      data-collapse={collapse}
      data-mode={variant === "compact" ? "compact" : orientation}
    >
      {rows(steps)}
    </div>
  );
}
export interface RelativeTimeProps {
  value: Date | string;
  timeZone?: string;
  className?: string;
}
function relative(date: Date, now: number) {
  const delta = (date.getTime() - now) / 1000;
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ] as const;
  const [unit, span] =
    units.find(([, seconds]) => Math.abs(delta) >= seconds) ?? units[6];
  return new Intl.RelativeTimeFormat("en", {
    numeric: "auto",
    style: "short",
  }).format(Math.round(delta / span), unit);
}
export function RelativeTime({
  value,
  timeZone,
  className,
}: RelativeTimeProps) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return (
    <time
      suppressHydrationWarning
      className={className}
      dateTime={date.toISOString()}
      title={date.toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone,
      })}
    >
      {relative(date, now)}
    </time>
  );
}
export interface TimelineItem {
  id: string;
  at: Date | string;
  actor?: { name: string | null; image?: string | null } | null;
  icon?: IconSource;
  hue?: TagProps["hue"];
  title: ReactNode;
  children?: ReactNode;
}
export interface TimelineProps {
  items: readonly TimelineItem[];
  grouped?: boolean;
  years?: boolean;
  now?: Date;
  label?: string;
  className?: string;
}
function day(d: Date) {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
export function Timeline({
  items,
  grouped = true,
  years = true,
  now = new Date(),
  label = "Activity",
  className = "",
}: TimelineProps) {
  const groups = new Map<string, TimelineItem[]>();
  for (const item of [...items].sort(
    (a, b) => +new Date(b.at) - +new Date(a.at),
  )) {
    const date = new Date(item.at);
    if (!Number.isFinite(+date)) continue;
    const days = day(now) - day(date);
    const key = !grouped
      ? ""
      : days === 0
        ? "Today"
        : days === 1
          ? "Yesterday"
          : days > 1 && days <= (now.getDay() + 6) % 7
            ? "This week"
            : date.toLocaleDateString("en-GB", {
                month: "long",
                year: years ? "numeric" : undefined,
              });
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return (
    <div className={"tk-history " + className} role="group" aria-label={label}>
      {Array.from(groups, ([key, events]) => {
        const content = (
          <ol key={key}>
            {events.map(
              ({
                id,
                actor,
                at,
                title,
                children,
                icon = "clock",
                hue = "gray",
              }) => {
                const date = new Date(at);
                return (
                  <li key={id}>
                    {actor ? (
                      <Avatar name={actor.name} image={actor.image} size={24} />
                    ) : (
                      <span
                        className="tk-event-icon"
                        style={{
                          backgroundColor: `var(--tk-tag-${hue}-bg)`,
                          color: `var(--tk-tag-${hue}-fg)`,
                        }}
                      >
                        {renderIcon(icon, 14)}
                      </span>
                    )}
                    <div>
                      <div>
                        {actor?.name && <strong>{actor.name} </strong>}
                        {title}
                      </div>
                      {children}
                    </div>
                    <time
                      dateTime={date.toISOString()}
                      title={date.toLocaleString("en-GB")}
                    >
                      {date.toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </li>
                );
              },
            )}
          </ol>
        );
        return key ? (
          <details key={key} open>
            <summary className="tk-history-period">
              {key} <span>{events.length}</span>
            </summary>
            {content}
          </details>
        ) : (
          content
        );
      })}
    </div>
  );
}

export { Item as AccordionItem };
