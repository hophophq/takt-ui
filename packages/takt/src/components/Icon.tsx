import {
  Suspense,
  useId,
  type ComponentPropsWithRef,
  type ComponentType,
} from "react";
import { brand, aliases } from "./IconArtwork.js";

// Web counterparts for controls drawn by the OS in the native app.
function line(d: string) {
  return () => (
    <path
      d={d}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
const controls = {
  "arrow-left": line("M14 8H2m5-5-5 5 5 5"),
  "arrow-right": line("M2 8h12m-5-5 5 5-5 5"),
  "arrow-up-right": line("M3.5 12.5 12.5 3.5M5.5 3.5h7v7"),
  checkmark: line("M2.5 8.5 6 12l7.5-8"),
  "chevron-down": line("m3.5 6 4.5 4.5L12.5 6"),
  "chevron-up": line("m3.5 10 4.5-4.5 4.5 4.5"),
  "chevron-left": line("M10 3.5 5.5 8l4.5 4.5"),
  "chevron-right": line("M6 3.5 10.5 8 6 12.5"),
  circle: () => (
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
  ),
  close: line("m3.5 3.5 9 9m0-9-9 9"),
  collapse: line("M14 2 9.5 6.5M9.5 3v3.5H13M2 14l4.5-4.5M3 9.5h3.5V13"),
  expand: line("M9.5 2h4.5v4.5M14 2 9.5 6.5M6.5 14H2V9.5M2 14l4.5-4.5"),
  grip: () => (
    <g fill="currentColor">
      {[3.5, 8, 12.5].map((y) => (
        <g key={y}>
          <circle cx="5.75" cy={y} r="1.3" />
          <circle cx="10.25" cy={y} r="1.3" />
        </g>
      ))}
    </g>
  ),
  menu: line("M2.5 4h11M2.5 8h11M2.5 12h11"),
  minus: line("M2.5 8h11"),
  more: () => (
    <g fill="currentColor">
      {[3, 8, 13].map((x) => (
        <circle key={x} cx={x} cy="8" r="1.35" />
      ))}
    </g>
  ),
  "pause-filled": () => (
    <g fill="currentColor">
      <rect x="3" y="2" width="3.75" height="12" rx="1" />
      <rect x="9.25" y="2" width="3.75" height="12" rx="1" />
    </g>
  ),
  "play-filled": () => (
    <path
      fill="currentColor"
      d="M3 2.8a1 1 0 0 1 1.5-.87l9 5.2a1 1 0 0 1 0 1.74l-9 5.2A1 1 0 0 1 3 13.2Z"
    />
  ),
  plus: line("M2.5 8h11M8 2.5v11"),
  redo: line("m10.5 2 4 4-4 4M14 6H6a4 4 0 0 0 0 8h2"),
  refresh: line("M13.5 6A5.85 5.85 0 1 0 13 11M13.5 2.5V6H10"),
  reset: line("M2.5 6A5.85 5.85 0 1 1 3 11M2.5 2.5V6H6"),
  send: line("M8 14V2M3 7l5-5 5 5"),
  "stop-filled": () => (
    <rect
      x="2.25"
      y="2.25"
      width="11.5"
      height="11.5"
      rx="2.25"
      fill="currentColor"
    />
  ),
  undo: line("m5.5 2-4 4 4 4M2 6h8a4 4 0 0 1 0 8H8"),
};

const icons = { ...brand, ...controls };
type Glyph = keyof typeof icons;
export type IconName = Glyph | keyof typeof aliases;

/** A component for a mark Takt doesn't draw, such as a brand logo. It gets the icon's size. */
export type IconComponent = ComponentType<{
  size?: number;
  "aria-hidden"?: boolean | "true";
}>;
/** What an icon prop takes: a HopHop icon's name or, for a mark Takt doesn't draw, a component. */
export type IconSource = IconName | IconComponent;

function glyphOf(name: string): Glyph | undefined {
  const key = Object.hasOwn(aliases, name)
    ? aliases[name as keyof typeof aliases]
    : name;
  return Object.hasOwn(icons, key) ? (key as Glyph) : undefined;
}

/** Whether `name` is an icon's name or alias. */
export function isIconName(name: unknown): name is IconName {
  return typeof name === "string" && glyphOf(name) !== undefined;
}

/** Draws an icon prop at `size`, hidden from assistive technology. */
export function renderIcon(icon: IconSource | null | undefined, size = 16) {
  if (!icon) return null;
  if (typeof icon === "string") return <Icon name={icon} size={size} />;
  const Mark = icon;
  return <Mark size={size} aria-hidden />;
}

export interface IconProps extends Omit<
  ComponentPropsWithRef<"svg">,
  "name" | "children" | "color" | "dangerouslySetInnerHTML"
> {
  /** Icon name or mobile alias. Icon.names lists the distinct drawings. */
  name: IconName;
  /** Width and height in pixels. */
  size?: number;
  /** CSS color. Inherits the surrounding text color by default. */
  color?: string;
  /** Accessible name. Leave out for decoration next to text. */
  label?: string;
}

export function Icon({ name, size = 16, color, label, ...props }: IconProps) {
  const id = useId();
  const key = glyphOf(name);
  if (!key) return null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      color={color}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      {Object.hasOwn(controls, key) ? (
        icons[key](id)
      ) : (
        <Suspense fallback={null}>{icons[key](id)}</Suspense>
      )}
    </svg>
  );
}
Icon.names = Object.freeze((Object.keys(icons) as Glyph[]).sort());
Icon.aliases = Object.freeze(aliases);
