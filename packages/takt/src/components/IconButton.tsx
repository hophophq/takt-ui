"use client";
import { Button, type ButtonProps } from "./Button.js";
import { Tooltip } from "./Overlays.js";
import { renderIcon, type IconSource } from "./Icon.js";
export interface IconButtonProps extends Omit<
  ButtonProps,
  "children" | "icon" | "shape"
> {
  label: string;
  /** A HopHop icon's name, or a component for a mark Takt doesn't draw. */
  icon: IconSource;
  tooltip?: boolean | string;
}
export function IconButton({
  icon,
  label,
  tooltip = true,
  variant = "ghost",
  ...props
}: IconButtonProps) {
  const button = (
    <Button
      {...props}
      aria-label={label}
      variant={variant}
      shape="square"
      icon={renderIcon(icon)}
    />
  );
  return tooltip ? (
    <Tooltip content={typeof tooltip === "string" ? tooltip : label}>
      {button}
    </Tooltip>
  ) : (
    button
  );
}
