"use client";
import { type ReactNode, type CSSProperties } from "react";
import { Button } from "./Button.js";
import { CountBadge } from "./Indicators.js";
import { Divider } from "./Display.js";
import { Icon } from "./Icon.js";
import { Input } from "./Fields.js";
import { Tag } from "./Tag.js";
import { FieldRows } from "./FieldTools.js";

export interface BrandThemeProps {
  color: string;
  foreground?: string;
  children: ReactNode;
}
export function BrandTheme({
  color,
  foreground = "white",
  children,
}: BrandThemeProps) {
  return (
    <div
      className="tk-pile tk-inset"
      style={
        {
          "--tk-accent": color,
          "--tk-accent-soft":
            "color-mix(in srgb, " + color + " 12%, var(--tk-surface))",
          "--tk-accent-ring":
            "color-mix(in srgb, " + color + " 20%, var(--tk-surface))",
          "--tk-accent-fill": color,
          "--tk-accent-fill-hover":
            "color-mix(in srgb, " + color + " 88%, black)",
          "--tk-on-accent": foreground,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

export interface VerificationBadgeProps {
  verified: boolean;
  label?: string;
}
export function VerificationBadge({ verified, label }: VerificationBadgeProps) {
  return (
    <Tag hue={verified ? "green" : "gray"}>
      <Icon name={verified ? "shield-check" : "clock"} size={14} />
      {label ?? (verified ? "Verified" : "Pending")}
    </Tag>
  );
}

export interface IntakeFormIntroProps {
  title: string;
  description: string;
  onStart: () => void;
  label?: string;
  logo?: ReactNode;
}
export function IntakeFormIntro({
  title,
  description,
  onStart,
  label = "Start",
  logo,
}: IntakeFormIntroProps) {
  return (
    <section className="tk-slab tk-center">
      {logo}
      <strong>{title}</strong>
      {description}
      <Button variant="primary" onClick={onStart}>
        {label}
      </Button>
    </section>
  );
}

export interface IntakeFormStepProps {
  title: string;
  children: ReactNode;
  onNext: () => void;
  onBack?: () => void;
  label?: string;
  disabled?: boolean;
}
export function IntakeFormStep({
  title,
  children,
  onNext,
  onBack,
  label = "Continue",
  disabled = false,
}: IntakeFormStepProps) {
  return (
    <form
      className="tk-slab"
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled) onNext();
      }}
    >
      <strong>{title}</strong>
      {children}
      <div className="tk-between">
        {onBack && <Button onClick={onBack}>Back</Button>}
        <Button type="submit" variant="primary" disabled={disabled}>
          {label}
        </Button>
      </div>
    </form>
  );
}

export interface IntakeFormEndingProps {
  title: string;
  description: string;
  actions?: ReactNode;
}
export function IntakeFormEnding({
  title,
  description,
  actions,
}: IntakeFormEndingProps) {
  return (
    <div className="tk-slab tk-center" role="status">
      <Icon name="circle-check" size={32} color="var(--tk-success)" />
      <strong>{title}</strong>
      {description}
      {actions}
    </div>
  );
}

export interface FormOutlineProps {
  steps: readonly string[];
  current: number;
  onSelect: (index: number) => void;
  label?: string;
}
export function FormOutline({
  steps,
  current,
  onSelect,
  label = "Form outline",
}: FormOutlineProps) {
  return (
    <nav aria-label={label}>
      {steps.map((s, i) => (
        <button
          type="button"
          className="tk-row-button"
          key={i}
          aria-current={current === i}
          onClick={() => onSelect(i)}
        >
          <CountBadge>{i + 1}</CountBadge>
          {s}
        </button>
      ))}
    </nav>
  );
}

export interface ChoiceListEditorProps {
  value: readonly string[];
  onChange: (options: string[]) => void;
  min?: number;
  label?: string;
}
export function ChoiceListEditor({
  value,
  onChange,
  min = 1,
  label = "Add option",
}: ChoiceListEditorProps) {
  return (
    <FieldRows
      label={label}
      min={min}
      rows={value.map((v, i) => ({
        id: String(i),
        fields: (
          <Input
            aria-label={"Option " + (i + 1)}
            value={v}
            onChange={(e) =>
              onChange(value.map((x, j) => (j === i ? e.target.value : x)))
            }
          />
        ),
      }))}
      onAdd={() => onChange([...value, ""])}
      onRemove={(id) => onChange(value.filter((_, i) => String(i) !== id))}
    />
  );
}

export interface DevicePreviewProps {
  device?: "phone" | "tablet" | "desktop";
  children: ReactNode;
}
export function DevicePreview({
  device = "phone",
  children,
}: DevicePreviewProps) {
  return (
    <div
      className="tk-window"
      style={{
        width: { phone: 375, tablet: 768, desktop: 1280 }[device],
        containerType: "inline-size",
        marginInline: "auto",
        borderWidth: device === "phone" ? 5 : 1,
        borderRadius: device === "phone" ? 22 : 8,
      }}
    >
      <div className="tk-inset">{children}</div>
    </div>
  );
}

export interface SitePreviewProps {
  address: string;
  children: ReactNode;
}
export function SitePreview({ address, children }: SitePreviewProps) {
  return (
    <div className="tk-window">
      <div className="tk-lineup tk-inset">
        <Icon name="globe" />
        {address}
      </div>
      <Divider />
      <div className="tk-inset">{children}</div>
    </div>
  );
}
