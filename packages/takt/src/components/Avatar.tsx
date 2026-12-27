"use client";
import {
  Children,
  cloneElement,
  isValidElement,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

export interface AvatarProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children"
> {
  name: string | null;
  image?: string | null;
  src?: string;
  fallback?: ReactNode;
  size?: number | "sm" | "base" | "lg";
  shape?: "circle" | "square";
  colorful?: boolean;
  tone?: "blue" | "violet" | "green" | "amber" | "neutral";
}

const palette = [
  "orange",
  "blue",
  "green",
  "purple",
  "pink",
  "amber",
  "red",
  "cyan",
  "fuchsia",
  "lime",
];
function swatch(name: string) {
  const key = Array.from(name).reduce(
    (n, c) => (Math.imul(n, 31) + c.codePointAt(0)!) >>> 0,
    0,
  );
  return palette[key % palette.length];
}
function initials(name: string) {
  const words = name.includes("@")
    ? name.split("@")[0].split(/[._+-]+/)
    : name.trim().split(/\s+/);
  return (
    words
      .flatMap((word) => word.match(/[\p{L}\p{N}]/u)?.[0] ?? [])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}
function Portrait({ src }: { src: string }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  if (status === "failed") return null;
  return (
    <img
      alt=""
      src={src}
      hidden={status !== "ready"}
      onLoad={() => setStatus("ready")}
      onError={() => setStatus("failed")}
    />
  );
}

export function Avatar({
  name: displayName,
  image,
  src = image ?? undefined,
  fallback,
  size = 24,
  shape = "circle",
  colorful = false,
  style,
  tone,
  className = "",
  ...props
}: AvatarProps) {
  const name = displayName ?? "";
  const px =
    typeof size === "number" ? size : { sm: 20, base: 24, lg: 32 }[size];
  const square = shape === "square";
  const hue =
    tone === "violet"
      ? "purple"
      : (tone ?? (colorful && name ? swatch(name) : "neutral"));
  return (
    <span
      title={name || undefined}
      role="img"
      aria-label={name.trim() || "Unknown user"}
      {...props}
      data-shape={shape}
      data-tone={hue}
      style={{
        width: px,
        height: px,
        fontSize: Math.max(
          square ? 8 : 9,
          Math.round(px * (square ? 0.4 : 0.42)),
        ),
        borderRadius: square ? Math.round(px * 0.28) : "50%",
        backgroundColor:
          hue !== "neutral" ? "var(--tk-tag-" + hue + "-solid)" : undefined,
        ...style,
      }}
      className={`tk-avatar ${className}`}
    >
      <span aria-hidden="true">{fallback ?? initials(name)}</span>
      {src && <Portrait key={src} src={src} />}
    </span>
  );
}

export interface AvatarGroupProps extends ComponentPropsWithRef<"div"> {
  people?: readonly {
    name: string;
    image?: string | null;
    detail?: string | null;
  }[];
  children?: ReactNode;
  max?: number;
  size?: number;
  colorful?: boolean;
}

export function AvatarGroup({
  people: members,
  children,
  max = 3,
  size = 24,
  colorful = true,
  className = "",
  ...props
}: AvatarGroupProps) {
  const people =
    members?.map(({ name, image }, index) => (
      <Avatar key={index} name={name} image={image} />
    )) ?? Children.toArray(children);
  const limit = Math.max(1, Math.floor(max));
  const visible = people
    .slice(0, people.length > limit ? Math.max(1, limit - 1) : limit)
    .map((child) =>
      isValidElement<AvatarProps>(child) && child.type === Avatar
        ? cloneElement(child, {
            size: child.props.size ?? size,
            colorful: child.props.colorful ?? colorful,
          })
        : child,
    );
  const hidden = people.length - visible.length;
  return (
    <div
      aria-label={members
        ?.map(({ name, detail }) => (detail ? name + " " + detail : name))
        .join(", ")}
      {...props}
      className={`tk-avatar-group ${className}`}
      role="group"
    >
      {visible}
      {hidden > 0 && (
        <span
          className="tk-avatar"
          data-tone="count"
          style={{
            width: size,
            height: size,
            fontSize: Math.max(9, Math.round(size * 0.4)),
          }}
          title={people
            .slice(visible.length)
            .map((p) => (isValidElement<AvatarProps>(p) ? p.props.name : ""))
            .filter(Boolean)
            .join(", ")}
        >
          +{hidden}
        </span>
      )}
    </div>
  );
}
