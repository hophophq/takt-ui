"use client";
import { type ReactNode, useState, useEffect } from "react";
import { Button } from "./Button.js";
import { Icon, type IconProps } from "./Icon.js";
const mark =
  "M108.4 39 H143 C148.2 39 153.1 41.3 156.5 45.1 L186.9 79.9 C190.6 84.1 195.9 86.5 201.6 86.5 H222.2 C232.7 86.5 241.2 95 241.2 105.5 V144 C241.2 154.5 232.7 163 222.2 163 H199.2 C190.3 163 181.9 159.3 176.1 152.7 C164.4 139.3 155.2 133.6 139.3 129.1 L64.6 108.1 C56.7 105.9 51.3 98.7 51.3 90.5 C51.3 80.4 59.4 72.4 69.5 72.4 H81.2 C86.3 72.4 90.6 73.6 95.1 76 L155.8 107.5 C159.1 109.2 163.2 107.9 164.9 104.6 C166.6 101.3 165.3 97.2 162 95.5 L102 65.2 C97.3 62.8 94.4 58.2 94.4 53 C94.4 45.3 100.7 39 108.4 39 Z M55.2 188.2 H62.3 C78.5 188.2 87.6 178.6 102.6 161.5 C113.6 148.8 122.8 142.5 134.3 142.5 C146.4 142.5 155.2 148 164.8 157.1 C183.9 175.2 198.9 188.2 219.8 188.2 H227.2 C234.9 188.2 241.2 194.5 241.2 202.2 V224.2 C241.2 231.9 234.9 238.2 227.2 238.2 H204.4 C197 238.2 191.8 233.4 190.6 226.4 C187.3 206.8 170.4 188.9 150.4 188.9 C128.4 188.9 108.3 204 96.5 229.5 C94 235 89 238.2 82.9 238.2 H55.2 C47.5 238.2 41.2 231.9 41.2 224.2 V202.2 C41.2 194.5 47.5 188.2 55.2 188.2 Z";

export interface LogoProps {
  variant?: "mark" | "wordmark" | "lockup" | "icon";
  height?: number;
  alt?: string;
  tone?: "auto" | "color" | "inverse" | "ink" | "white";
}
export function Logo({
  variant = "lockup",
  height = 32,
  alt = "HopHop",
  tone = "auto",
}: LogoProps) {
  return (
    <span
      role={alt ? "img" : undefined}
      aria-hidden={!alt}
      aria-label={alt}
      className="tk-lineup tk-logo"
      data-tone={tone}
      style={{
        fontWeight: 650,
        fontSize: height * 0.76,
        letterSpacing: "-.055em",
      }}
    >
      {variant !== "wordmark" && (
        <svg width={height} height={height} viewBox="0 0 284 278">
          <rect
            width="284"
            height="278"
            rx={variant === "icon" ? 0 : 139}
            fill="var(--logo-disc)"
          />
          <path d={mark} fill="var(--logo-mark)" />
        </svg>
      )}
      {(variant === "wordmark" || variant === "lockup") && "HopHop"}
    </span>
  );
}

/** A named Icon that inherits the surrounding text color. */
export interface BrandIconProps extends Pick<
  IconProps,
  "name" | "size" | "label"
> {}
export function BrandIcon({ name, size, label }: BrandIconProps) {
  return <Icon name={name} size={size} label={label} />;
}

export interface IllustrationProps {
  icon?: IconProps["name"];
  label?: string;
  size?: number;
}
export function Illustration({
  icon = "bolt",
  label = "Site",
  size = 132,
}: IllustrationProps) {
  return (
    <svg
      className="tk-visual"
      role="img"
      aria-label={label}
      width={size}
      viewBox="0 0 132 108"
      fill="none"
    >
      <circle cx="66" cy="55" r="50" fill="var(--tk-accent-soft)" />
      <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path fill="var(--tk-surface)" d="M22 51L66 13 110 51V92H22Z" />
        <path d="M12 49 66 4 120 49M10 92H122M42 92V60H61V92M77 60H95V78H77Z" />
        <path stroke="var(--tk-accent)" d="M86 60V78M77 69H95" />
      </g>
      <g transform="translate(55 29)" color="var(--tk-accent)">
        <Icon name={icon} size={22} />
      </g>
    </svg>
  );
}

export interface OrbitProps {
  children: ReactNode;
  animated?: boolean;
  size?: number;
}
export function Orbit({ children, animated = true, size = 100 }: OrbitProps) {
  return (
    <div
      className="tk-orbit"
      data-animated={animated}
      style={{ width: size, height: size }}
    >
      {children}
    </div>
  );
}

export interface NotFoundPageProps {
  title?: string;
  description?: string;
  action: ReactNode;
  footer?: ReactNode;
  logo?: boolean;
  game?: ReactNode;
}
export function NotFoundPage({
  title = "Page not found",
  description,
  action,
  footer,
  logo = true,
  game,
}: NotFoundPageProps) {
  return (
    <section className="tk-pile tk-center">
      {game ?? (
        <>
          {logo && <Logo variant="mark" />}
          <strong>404</strong>
        </>
      )}
      <strong>{title}</strong>
      {description}
      {action}
      {footer}
    </section>
  );
}

export interface HopGameProps {
  label?: string;
  targetSize?: number;
}
export function HopGame({
  label = "Hold to charge",
  targetSize = 22,
}: HopGameProps) {
  const [power, set] = useState(0);
  const [score, points] = useState(0);
  const [status, say] = useState("");
  const [charging, charge] = useState(false);
  const target = 25 + ((score * 37) % 60);
  useEffect(() => {
    if (!charging) return;
    const start = performance.now();
    const t = setInterval(
      () =>
        set(100 - Math.abs(100 - (((performance.now() - start) / 12) % 200))),
      16,
    );
    return () => clearInterval(t);
  }, [charging]);
  function launch() {
    if (!charging) return;
    charge(false);
    const hit = Math.abs(power - target) <= targetSize / 2;
    points(hit ? score + 1 : 0);
    say(hit ? "Charged!" : "Missed. Try again.");
  }
  function begin() {
    set(0);
    charge(true);
  }
  return (
    <div className="tk-slab">
      <div className="tk-between">
        <b>Score {score}</b>
        <span role="status">{status}</span>
      </div>
      <div className="tk-screen" style={{ height: 32 }}>
        <span
          style={{
            position: "absolute",
            insetBlock: 0,
            left: target - targetSize / 2 + "%",
            width: targetSize + "%",
            background: "var(--tk-tag-green-solid)",
          }}
        />
        <span
          style={{
            position: "absolute",
            top: 6,
            left: power + "%",
            transform: "translateX(-50%)",
          }}
        >
          <Icon name="bolt" size={20} />
        </span>
      </div>
      <Button
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          begin();
        }}
        onPointerUp={launch}
        onPointerCancel={() => charge(false)}
        onBlur={() => charge(false)}
        onKeyDown={(e) => {
          if ([" ", "Enter", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            if (!e.repeat) begin();
          }
        }}
        onKeyUp={(e) => {
          if ([" ", "Enter", "ArrowUp"].includes(e.key)) launch();
        }}
      >
        {charging ? "Release in green" : label}
      </Button>
    </div>
  );
}
