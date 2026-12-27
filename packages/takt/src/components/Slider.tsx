"use client";
import type { CSSProperties } from "react";
export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  valueLabel?: (value: number) => string;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
}
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  valueLabel,
  disabled = false,
  id,
  className = "",
  "aria-label": label,
}: SliderProps) {
  const percent =
    max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) * 100 : 0;
  const text = valueLabel?.(value);
  return (
    <div className={"tk-slider " + className}>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        value={value}
        aria-label={label}
        aria-valuetext={text}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        style={{ "--tk-slider-fill": percent + "%" } as CSSProperties}
      />
      {valueLabel && <span>{text}</span>}
    </div>
  );
}
