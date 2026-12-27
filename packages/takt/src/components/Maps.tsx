"use client";
import { type ReactNode, useId } from "react";
import { CountBadge, Progress } from "./Indicators.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { SegmentedControl } from "./SegmentedControl.js";
export interface MapPoint {
  id: string;
  label: string;
  x: number;
  y: number;
}
export interface PanelPosition {
  id: string;
  x: number;
  y: number;
  rotation?: number;
}

export interface MapViewProps {
  markers: readonly MapPoint[];
  background?: ReactNode;
  route?: boolean;
  value?: string;
  onSelect?: (id: string) => void;
  label?: string;
}
export function MapView({
  markers,
  background,
  route = false,
  value,
  onSelect,
  label = "Map",
}: MapViewProps) {
  return (
    <div className="tk-screen tk-map-frame" role="group" aria-label={label}>
      {background}
      {route && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
        >
          <polyline
            points={markers.map((m) => m.x + "," + m.y).join(" ")}
            fill="none"
            stroke="var(--tk-accent)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {markers.map((m, i) => (
        <button
          type="button"
          className="tk-pin"
          style={{ left: m.x + "%", top: m.y + "%" }}
          aria-label={m.label}
          title={m.label}
          aria-pressed={value === m.id}
          disabled={!onSelect}
          key={m.id}
          onClick={() => onSelect?.(m.id)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}

export interface RouteListProps {
  items: readonly MapPoint[];
  value?: string;
  onSelect: (id: string) => void;
  title?: string;
}
export function RouteList({
  items,
  value,
  onSelect,
  title = "Route",
}: RouteListProps) {
  return (
    <div className="tk-pile">
      <strong>{title}</strong>
      {items.map((s, i) => (
        <button
          key={s.id}
          type="button"
          className="tk-row-button"
          aria-pressed={s.id === value}
          onClick={() => onSelect(s.id)}
        >
          <CountBadge>{i + 1}</CountBadge>
          {s.label}
        </button>
      ))}
    </div>
  );
}

export interface RouteMapProps {
  items: readonly MapPoint[];
  value?: string;
  onSelect: (id: string) => void;
  background?: ReactNode;
  title?: string;
}
export function RouteMap({
  items,
  value,
  onSelect,
  background,
  title = "Route",
}: RouteMapProps) {
  return (
    <div className="tk-matrix">
      <MapView
        markers={items}
        route
        background={background}
        value={value}
        onSelect={onSelect}
      />
      <RouteList
        items={items}
        value={value}
        title={title}
        onSelect={onSelect}
      />
    </div>
  );
}

export interface MapSourcePickerProps {
  options: readonly { label: string; value: string }[];
  value: string;
  onChange: (source: string) => void;
  label?: string;
}
export function MapSourcePicker({
  options,
  value,
  onChange,
  label = "Map source",
}: MapSourcePickerProps) {
  return (
    <SegmentedControl
      aria-label={label}
      items={options}
      value={value}
      onChange={onChange}
    />
  );
}

export interface SolarModuleImageProps {
  rows?: number;
  columns?: number;
  width?: number;
  label?: string;
}
export function SolarModuleImage({
  rows = 10,
  columns = 6,
  width = 90,
  label = "PV module",
}: SolarModuleImageProps) {
  const id = useId();
  return (
    <svg
      className="tk-visual"
      role="img"
      aria-label={label}
      width={width}
      viewBox="0 0 100 160"
    >
      <defs>
        <pattern
          id={id}
          patternUnits="userSpaceOnUse"
          width={100 / Math.max(1, columns)}
          height={160 / Math.max(1, rows)}
        >
          <rect
            width={100 / Math.max(1, columns)}
            height={160 / Math.max(1, rows)}
            fill="var(--tk-pv-cell)"
            stroke="var(--tk-pv-backsheet)"
            strokeWidth="1.2"
            rx="2"
          />
        </pattern>
      </defs>
      <rect
        x="1"
        y="1"
        width="98"
        height="158"
        fill={"url(#" + id + ")"}
        stroke="var(--tk-pv-frame)"
        strokeWidth="2"
      />
    </svg>
  );
}

export interface SolarPanelMapProps {
  panels: readonly PanelPosition[];
  selected: readonly string[];
  onPanelClick: (id: string) => void;
  background?: ReactNode;
  disabled?: boolean;
}
export function SolarPanelMap({
  panels,
  selected,
  onPanelClick,
  background,
  disabled = false,
}: SolarPanelMapProps) {
  return (
    <div className="tk-screen tk-map-frame">
      {background}
      {panels.map((p) => (
        <button
          type="button"
          key={p.id}
          style={{
            left: p.x + "%",
            top: p.y + "%",
            rotate: (p.rotation ?? 0) + "deg",
          }}
          className="tk-map-module"
          aria-label={"Panel " + p.id}
          disabled={disabled}
          aria-pressed={selected.includes(p.id)}
          onClick={() => onPanelClick(p.id)}
        >
          <SolarModuleImage width={100} />
        </button>
      ))}
    </div>
  );
}

export interface SolarPanelMap3DProps {
  panels: readonly PanelPosition[];
  selected: readonly string[];
  onPanelClick: (id: string) => void;
  tilt?: number;
  heading?: number;
  background?: ReactNode;
}
export function SolarPanelMap3D({
  panels,
  selected,
  onPanelClick,
  tilt = 38,
  heading = 12,
  background,
}: SolarPanelMap3DProps) {
  return (
    <div className="tk-screen tk-inset" style={{ perspective: 900 }}>
      <div
        style={{
          transform:
            "scale(.8) rotateX(" + tilt + "deg) rotateZ(" + heading + "deg)",
          boxShadow: "0 6px var(--tk-line-strong)",
        }}
      >
        <SolarPanelMap
          panels={panels}
          selected={selected}
          onPanelClick={onPanelClick}
          background={background}
        />
      </div>
    </div>
  );
}

export interface SunMeterProps {
  value: number;
  label?: string;
}
export function SunMeter({ value, label = "Sun exposure" }: SunMeterProps) {
  const percent = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="tk-lineup">
      <Icon name="sun" />
      <div className="tk-spread">
        <Progress label={label} value={percent} tone="warning" />
      </div>
      {percent}%
    </div>
  );
}

export interface AppleLookAroundProps {
  at: { lat: number; lng: number };
  renderScene?: (at: { lat: number; lng: number }) => ReactNode;
  missing?: string;
  onClose?: () => void;
}
export function AppleLookAround({
  at,
  renderScene,
  missing = "Street imagery unavailable",
  onClose,
}: AppleLookAroundProps) {
  return (
    <div className="tk-window">
      <div className="tk-between tk-inset">
        Look Around
        {onClose && <IconButton icon="close" label="Close" onClick={onClose} />}
      </div>
      {renderScene?.(at) ?? (
        <div role="status" className="tk-inset">
          {missing}
        </div>
      )}
    </div>
  );
}

export interface AppleSolarMapProps {
  panels: readonly PanelPosition[];
  selected: readonly string[];
  onPanelClick: (id: string) => void;
  map: ReactNode;
  disabled?: boolean;
}
export function AppleSolarMap({
  panels,
  selected,
  onPanelClick,
  map,
  disabled = false,
}: AppleSolarMapProps) {
  return (
    <SolarPanelMap
      background={map}
      panels={panels}
      selected={selected}
      onPanelClick={onPanelClick}
      disabled={disabled}
    />
  );
}
