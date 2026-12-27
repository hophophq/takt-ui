"use client";
import { type ReactNode, useState } from "react";
import { Avatar } from "./Avatar.js";
import { Button } from "./Button.js";
import { LogRow } from "./LogRow.js";
import { Dialog } from "./Overlays.js";
import { Icon, type IconProps } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Input } from "./Fields.js";
import { RelativeTime } from "./Workflow.js";
import { Spinner } from "./Indicators.js";
import { Tag, type TagProps } from "./Tag.js";
export type ConnectionState =
  | "connected"
  | "connecting"
  | "syncing"
  | "disconnected"
  | "error";

export interface AppLogoProps {
  name: string;
  src?: string;
  icon?: IconProps["name"];
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  label?: string;
  state?: ConnectionState;
  hue?: TagProps["hue"];
  /** Put the icon on a solid tile instead of a soft tint. */
  solid?: boolean;
}

function ConnectionDot({ state }: { state: ConnectionState }) {
  return <span aria-hidden className="tk-connection-dot" data-state={state} />;
}
export function AppLogo({
  name,
  src,
  icon,
  size = "md",
  label,
  hue = "blue",
  solid = false,
  state,
}: AppLogoProps) {
  const [failed, setFailed] = useState<string>();
  const [px, radius, content] = {
    xs: [20, 5, 16],
    sm: [28, 6, 20],
    md: [36, 8, 24],
    lg: [48, 12, 32],
    xl: [64, 16, 40],
  }[size];
  const image = src && failed !== src;
  const background = image
    ? "var(--tk-paper)"
    : "var(--tk-tag-" + hue + (solid ? "-solid)" : "-bg)");
  const color = solid ? "var(--tk-paper)" : "var(--tk-tag-" + hue + "-fg)";
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={!label}
      className="tk-app-logo"
      style={{ width: px, height: px, borderRadius: radius, background, color }}
    >
      {image ? (
        <img
          src={src}
          width={content}
          height={content}
          alt=""
          onError={() => setFailed(src)}
        />
      ) : icon ? (
        <Icon name={icon} size={content} />
      ) : (
        <Avatar
          aria-hidden="true"
          name={name}
          size={px}
          shape="square"
          style={{
            borderRadius: radius,
            background: "transparent",
            color: "inherit",
          }}
        />
      )}
      {state && <ConnectionDot state={state} />}
    </span>
  );
}

export interface ConnectionStatusProps {
  state: ConnectionState;
  detail?: string;
  lastSyncAt?: string;
  variant?: "inline" | "tag";
}
export function ConnectionStatus({
  state,
  detail,
  lastSyncAt,
  variant = "inline",
}: ConnectionStatusProps) {
  const label = state[0].toUpperCase() + state.slice(1);
  const hue =
    state === "connected"
      ? "green"
      : state === "error"
        ? "red"
        : state === "disconnected"
          ? "gray"
          : "blue";
  return (
    <span className="tk-lineup tk-connection" data-state={state} role="status">
      {variant === "tag" ? (
        <Tag dot hue={hue}>
          {label}
        </Tag>
      ) : (
        <>
          <ConnectionDot state={state} />
          {label}
        </>
      )}
      {lastSyncAt && (
        <span>
          · Synced <RelativeTime value={lastSyncAt} />
        </span>
      )}
      {detail && <span>· {detail}</span>}
    </span>
  );
}

export interface IntegrationHeaderProps {
  name: string;
  state: ConnectionState;
  publisher?: string;
  description?: string;
  logo?: ReactNode;
  actions?: ReactNode;
}
export function IntegrationHeader({
  name,
  state,
  publisher,
  description,
  logo,
  actions,
}: IntegrationHeaderProps) {
  return (
    <header className="tk-pile">
      <div className="tk-between">
        {logo ?? <AppLogo name={name} size="lg" />}
        <div className="tk-spread">
          <strong>{name}</strong>
          <small className="tk-subtext">{publisher}</small>
        </div>
        {actions}
      </div>
      {description}
      <ConnectionStatus state={state} />
    </header>
  );
}

export interface IntegrationCardProps {
  name: string;
  state: ConnectionState;
  description: string;
  logo?: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
}
export function IntegrationCard({
  name,
  state,
  description,
  logo,
  onSelect,
  disabled = false,
}: IntegrationCardProps) {
  return (
    <section className="tk-slab">
      <IntegrationHeader
        logo={logo}
        name={name}
        state={state}
        description={description}
      />
      <Button disabled={disabled || state === "connecting"} onClick={onSelect}>
        {state === "disconnected" ? "Connect" : "Manage"}
      </Button>
    </section>
  );
}

export interface PermissionListProps {
  items: readonly {
    label: string;
    description?: string;
    access: "read" | "write" | "read_write" | "none";
  }[];
  title?: string;
}
export function PermissionList({
  items,
  title = "Permissions",
}: PermissionListProps) {
  return (
    <section className="tk-pile">
      <strong>{title}</strong>
      {items.map((i) => (
        <div key={i.label} className="tk-between">
          <div>
            {i.label}
            <small className="tk-subtext">{i.description}</small>
          </div>
          <Tag>{i.access.replace("_", " and ")}</Tag>
        </div>
      ))}
    </section>
  );
}

export interface ConnectDialogProps {
  name: string;
  permissions: PermissionListProps["items"];
  onConnect: () => void | Promise<void>;
  disabled?: boolean;
  children?: ReactNode;
}
export function ConnectDialog({
  name,
  permissions,
  onConnect,
  disabled = false,
  children,
}: ConnectDialogProps) {
  const [open, set] = useState(false);
  const [busy, wait] = useState(false);
  const [error, fail] = useState(false);
  async function connect() {
    wait(true);
    fail(false);
    try {
      await onConnect();
      set(false);
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!busy) {
          set(v);
          fail(false);
        }
      }}
    >
      <Dialog.Trigger
        render={<Button disabled={disabled}>Connect {name}</Button>}
      />
      <Dialog.Content title={"Connect " + name}>
        <div className="tk-pile">
          <PermissionList items={permissions} />
          {children}
          {error && <span role="alert">Could not connect. Try again.</span>}
          <Button variant="primary" loading={busy} onClick={connect}>
            Allow access
          </Button>
        </div>
      </Dialog.Content>
    </Dialog>
  );
}

export interface SecretInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  stored?: boolean;
  disabled?: boolean;
}
export function SecretInput({
  value,
  onChange,
  label,
  stored = false,
  disabled = false,
}: SecretInputProps) {
  const [shown, set] = useState(false);
  return (
    <Input
      type={shown ? "text" : "password"}
      autoComplete="new-password"
      spellCheck={false}
      disabled={disabled}
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={stored ? "Stored · type to replace" : undefined}
      trailing={
        <IconButton
          label={shown ? "Hide value" : "Show value"}
          icon={shown ? "eye-off" : "eye"}
          disabled={disabled}
          onClick={() => set(!shown)}
        />
      }
    />
  );
}

export interface ConnectionChecksProps {
  items: readonly {
    label: string;
    state: "pending" | "running" | "passed" | "warning" | "failed" | "skipped";
    detail?: string;
  }[];
  title?: string;
}
export function ConnectionChecks({
  items,
  title = "Checks",
}: ConnectionChecksProps) {
  return (
    <section className="tk-pile" aria-live="polite">
      <b>{title}</b>
      {items.map((i) => (
        <div className="tk-between" key={i.label}>
          <span>
            {i.label}
            <small className="tk-subtext">{i.detail}</small>
          </span>
          {i.state === "running" ? (
            <Spinner label="Running" />
          ) : (
            <Tag
              hue={
                i.state === "passed"
                  ? "green"
                  : i.state === "failed"
                    ? "red"
                    : i.state === "warning"
                      ? "amber"
                      : "gray"
              }
            >
              {i.state}
            </Tag>
          )}
        </div>
      ))}
    </section>
  );
}

export interface EventLogProps {
  items: readonly {
    id: string;
    title: string;
    at: string;
    state: "succeeded" | "failed" | "pending" | "retrying";
    onRetry?: () => void;
  }[];
  emptyText?: string;
}
export function EventLog({ items, emptyText = "No events" }: EventLogProps) {
  return (
    <div className="tk-pile">
      {!items.length && emptyText}
      {[...items]
        .sort((a, b) => b.at.localeCompare(a.at))
        .map((i) => (
          <LogRow
            key={i.id}
            title={i.title}
            at={i.at}
            state={i.state}
            onRetry={i.onRetry}
          />
        ))}
    </div>
  );
}
