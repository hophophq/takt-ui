"use client";
import { type ReactNode, type PointerEvent, useState, useRef } from "react";
import { Button } from "./Button.js";
import { Input } from "./Fields.js";
export interface PenPoint {
  x: number;
  y: number;
}

export interface SignaturePadProps {
  value: readonly PenPoint[][];
  onChange: (strokes: PenPoint[][]) => void;
  label?: string;
  disabled?: boolean;
}
export function SignaturePad({
  value,
  onChange,
  label = "Sign here",
  disabled = false,
}: SignaturePadProps) {
  const active = useRef<number | null>(null);
  function point(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(400, Math.max(0, (400 * (e.clientX - r.left)) / r.width)),
      y: Math.min(140, Math.max(0, (140 * (e.clientY - r.top)) / r.height)),
    };
  }
  return (
    <div className="tk-pile">
      <svg
        role="img"
        aria-label={label}
        className="tk-screen tk-signature"
        preserveAspectRatio="none"
        viewBox="0 0 400 140"
        width={400}
        style={{ touchAction: disabled ? "auto" : "none", maxWidth: "100%" }}
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          active.current = e.pointerId;
          const p = point(e);
          onChange([...value, [p, p]]);
        }}
        onPointerMove={(e) => {
          if (!disabled && active.current === e.pointerId && value.length)
            onChange([
              ...value.slice(0, -1),
              [...value[value.length - 1], point(e)],
            ]);
        }}
        onLostPointerCapture={() => (active.current = null)}
        onPointerUp={() => (active.current = null)}
      >
        <path d="M20 110H380" stroke="var(--tk-line-strong)" />
        {value.map((stroke, i) => (
          <polyline
            key={i}
            points={stroke.map((p) => p.x + "," + p.y).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div className="tk-between tk-signature-tools">
        <span>{label}</span>
        <Button
          size="xs"
          variant="ghost"
          icon="trash"
          disabled={!value.length || disabled}
          onClick={() => onChange([])}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}

export interface DocumentSignatureProps {
  title: string;
  onConfirm: (name: string, strokes: readonly PenPoint[][]) => void;
  disabled?: boolean;
  children?: ReactNode;
}
export function DocumentSignature({
  title,
  onConfirm,
  disabled = false,
  children,
}: DocumentSignatureProps) {
  const [name, set] = useState("");
  const [strokes, draw] = useState<PenPoint[][]>([]);
  return (
    <section className="tk-slab">
      <strong>{title}</strong>
      {children}
      <Input
        label="Full name"
        value={name}
        disabled={disabled}
        onChange={(e) => set(e.target.value)}
      />
      <SignaturePad value={strokes} onChange={draw} disabled={disabled} />
      <Button
        disabled={disabled || !name.trim() || !strokes.length}
        onClick={() => onConfirm(name.trim(), strokes)}
      >
        Confirm signature
      </Button>
    </section>
  );
}
